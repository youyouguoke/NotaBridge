"use client";

import { useEffect, useRef, useImperativeHandle, forwardRef } from "react";
import { OpenSheetMusicDisplay } from "opensheetmusicdisplay";
import { ScoreAST } from "@/lib/music-engine/ast/types";
import { generateMusicXML } from "@/lib/music-engine/render/musicxml";
import {
  computeScoreLayout,
  computeRowAssignments,
  LEFT_MARGIN,
  RIGHT_MARGIN,
  STAFF_PX_PER_TENTH,
} from "@/lib/music-engine/render/layout";

export interface StaffRendererRef {
  exportPng: () => Promise<string | null>;
}

export interface StaffRendererProps {
  score: ScoreAST;
  width?: number;
  measuresPerRow?: number;
  hoveredNoteId?: string | null;
  onHover?: (id: string | null) => void;
}

// Note: no webfont fetch for Bravura here. OSMD engraves with the Bravura
// glyphs bundled inside its VexFlow dependency, so an extra FontFace load of
// /fonts/Bravura.woff2 is unnecessary and would surface a 403/404 console
// error when the file is not published.

const StaffRenderer = forwardRef<StaffRendererRef, StaffRendererProps>(function StaffRendererInner(
  { score, width = 720, measuresPerRow, hoveredNoteId: _hoveredNoteId, onHover: _onHover },
  ref
) {
  const containerRef = useRef<HTMLDivElement>(null);
  const osmdRef = useRef<OpenSheetMusicDisplay | null>(null);
  // The drawing width is the caller-measured width — in Compare view this is
  // the same实测 width the jianpu panel renders at (SongComparison passes the
  // identical scoreWidth to both renderers), so both engravings share one
  // horizontal grid. Self-measuring this (narrower) container previously let
  // the staff shrink to ~73% of the jianpu width and masked the real bug:
  // OSMD auto-wrapping one measure per system.
  const drawWidth = width;

  useImperativeHandle(ref, () => ({
    exportPng: async () => {
      const container = containerRef.current;
      const svg = container?.querySelector("svg");
      if (!container || !svg) return null;
      const serializer = new XMLSerializer();
      const svgString = serializer.serializeToString(svg);
      const svgBlob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
      const url = URL.createObjectURL(svgBlob);

      const img = new Image();
      const scale = 2;

      // Use the SVG's engraved natural size (viewBox) so the exported PNG is
      // pixel-identical to what the page shows, including any fit-to-width
      // zoom applied to keep the engraving inside the container.
      const vb = svg.viewBox?.baseVal;
      const naturalWidth = vb && vb.width > 0 ? vb.width : svg.getBoundingClientRect().width;
      const naturalHeight = vb && vb.height > 0 ? vb.height : svg.getBoundingClientRect().height;

      return new Promise<string | null>((resolve) => {
        img.onload = () => {
          const canvas = document.createElement("canvas");
          canvas.width = Math.max(1, Math.floor(naturalWidth * scale));
          canvas.height = Math.max(1, Math.floor(naturalHeight * scale));
          const ctx = canvas.getContext("2d");
          if (!ctx) {
            resolve(null);
            return;
          }
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          URL.revokeObjectURL(url);
          resolve(canvas.toDataURL("image/png"));
        };
        img.onerror = () => {
          URL.revokeObjectURL(url);
          resolve(null);
        };
        img.src = url;
      });
    },
  }));

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Empty or invalid input: clear the container and skip OSMD entirely so
    // no console errors are produced.
    if (!score.measures || score.measures.length === 0) {
      container.innerHTML = "";
      return;
    }

    let cancelled = false;
    let osmd: OpenSheetMusicDisplay;
    try {
      osmd = new OpenSheetMusicDisplay(container, {
        backend: "svg",
        disableCursor: true,
        drawingParameters: "default",
        // Hard-disable OSMD's own resize-driven relayout: the engraving must
        // never re-wrap when the container changes size, otherwise the shared
        // jianpu row assignment silently drifts.
        autoResize: false,
        pageBackgroundColor: "#FFFFFF",
        // Never draw the MusicXML title in the score view; the page already
        // shows the song name and OSMD would otherwise fall back to a default
        // "Untitled Score" heading when the XML has no work-title.
        drawTitle: false,
        // Do not render part names (e.g. an 'Untitled' placeholder from the
        // MusicXML part-list): the header squeezes note layout and overlaps
        // lyrics, and the page already labels the staff view.
        drawPartNames: false,
        // Endless page: no fixed page height, so each system gets its own
        // vertical space and systems stretch across the full container width.
        pageFormat: "Endless",
      });
    } catch {
      return;
    }
    osmdRef.current = osmd;

    // Share JianpuRenderer's row assignment and proportional measure widths.
    // Explicit system breaks prevent OSMD from independently wrapping a narrow
    // container into one measure per system. Widths are passed in pixels;
    // generateMusicXML converts them to MusicXML tenths (px /
    // STAFF_PX_PER_TENTH, i.e. px / 10) because OSMD reads <measure width> in
    // tenths whose sampling unit at zoom=1 is 10px — raw pixel values made
    // OSMD wrap every measure onto its own system. Any residual overflow is
    // compensated below by the measured fit-to-container zoom. No OSMD option
    // here forces per-measure wrapping, and the container stays as wide as the
    // jianpu renderer in Compare mode.
    const layout = computeScoreLayout(score, drawWidth, false, measuresPerRow);
    // Pass the exact row assignment from computeScoreLayout so the generated
    // <print new-system="yes"/> marks correspond one-to-one with the jianpu
    // rows (no re-derivation inside generateMusicXML can drift from layout).
    const rowAssignments = computeRowAssignments(
      score.measures.length,
      measuresPerRow
    );
    const measureWidths = layout.rows.flatMap((row) =>
      row.measures.map((measure) => measure.width)
    );
    const xml = generateMusicXML(score, measureWidths, rowAssignments);

    // Match the jianpu horizontal extents so per-measure widths (and thus
    // barlines) align closely between the two views.
    // OSMD EngravingRules distances use a unit of 10px: passing the pixel
    // constants directly made LEFT_MARGIN=24 reserve 240px of blank space at
    // the left edge. Divide by 10 to convert pixels into engraving units.
    osmd.EngravingRules.PageLeftMargin = LEFT_MARGIN / 10;
    osmd.EngravingRules.PageRightMargin = RIGHT_MARGIN / 10;
    osmd.EngravingRules.SystemLeftMargin = 0;
    osmd.EngravingRules.SystemRightMargin = 0;
    // Preserve proportional widths on a partial final row instead of stretching
    // its remaining measures to fill the whole system.
    osmd.EngravingRules.StretchLastSystemLine = false;

    // Disable the engine's own automatic line wrapping entirely. Line
    // splitting is driven only by the explicit system breaks in the generated
    // MusicXML, which mirror the jianpu renderer's computeRowAssignments rows
    // (one break after the last measure of each jianpu row), so the staff
    // shows exactly the same measures per line and barlines align vertically.
    // Giving the engraver a page far wider than the container means no
    // automatic break can ever trigger; the fit-to-container zoom below keeps
    // the engraved width inside the visible box.
    // PageWidth is in engraving units (1 unit = 10px, matching
    // STAFF_PX_PER_TENTH). Size it to exactly one row's width plus the page
    // margins (with small headroom) instead of an arbitrarily huge value: a
    // 40000-unit page meant OSMD never stretched the explicitly broken
    // systems to the visible container width, so the per-measure width hints
    // dominated and the engraver wrapped one measure per system, discarding
    // the shared jianpu rows. With a one-row page, each explicit
    // new-system break starts a new system that stretches to the container
    // width, giving 4 measures per line and vertically aligned barlines.
    const pageWidthUnits =
      ((drawWidth + LEFT_MARGIN + RIGHT_MARGIN) / STAFF_PX_PER_TENTH) * 1.05;
    (osmd.EngravingRules as unknown as Record<string, unknown>).PageWidth =
      pageWidthUnits;

    // OSMD EngravingRules distances are in 10px units: a PageTopMargin of 20
    // reserved a 200px blank title band above the first system. Zero out the
    // top margin and title distances entirely — no title band is drawn.
    osmd.EngravingRules.PageTopMargin = 0;
    osmd.EngravingRules.TitleTopDistance = 0;
    osmd.EngravingRules.TitleBottomDistance = 0;
    // Give lyrics room below the staff instead of squeezing them against it.
    // All values are in 10px units: 3 units = 30px reserved per lyric line,
    // 3.5 units = 35px minimum gap between staves, so lyric syllables sit
    // clearly below the notes without overlapping them or each other.
    osmd.EngravingRules.LyricsHeight = 3;
    osmd.EngravingRules.BetweenStaffDistance = 3.5;

    // Render, then verify the engraved system actually fits the container.
    // The MusicXML <measure width> values are proportional hints, but OSMD's
    // own staff-space scaling can still engrave the system wider than the
    // container, producing a horizontal scrollbar in Compare view and fewer
    // visible measures than the jianpu's 4-per-row layout. Measuring the
    // rendered SVG and applying a compensating osmd.Zoom keeps the explicit
    // new-system breaks (4 measures per row) while shrinking the engraving to
    // exactly the container's inner width — the same width the jianpu uses —
    // so barlines align vertically between the two views. Because the export
    // serializes this same on-screen SVG, the PNG matches the page layout.
    // Explicit check + fixed-width fallback: OSMD honors <print new-system/>
    // only when the page is wide enough for its minimum measure widths. If the
    // engraved system count is larger than the jianpu row assignment (each
    // system holding one measure), grow the engraving page width step by step
    // and re-render until the system count matches the shared rows; the
    // fit-to-container zoom below then scales the engraving back to exactly
    // the jianpu panel width without changing the row distribution.
    // OSMD exposes the engraved systems as `graphic.measureList` (lowercase).
    // The previous code only probed `graphic.MeasureList`, which never exists,
    // so this always returned null, the page-width grow loop below never ran,
    // and the comparison view kept engraving at the ~720px default width.
    const measureListLength = (): number | null => {
      const graphic = (osmd as unknown as { graphic?: Record<string, unknown> }).graphic;
      if (!graphic) return null;
      for (const key of ["measureList", "MeasureList"]) {
        const list = graphic[key];
        if (Array.isArray(list)) return list.length;
      }
      return null;
    };

    const renderScore = () => {
      try {
        osmd.render();
        const expectedRows = rowAssignments.length;
        let systems = measureListLength();
        let guard = 0;
        const rules = osmd.EngravingRules as unknown as Record<string, unknown>;
        while (
          systems !== null &&
          systems > expectedRows &&
          guard < 4
        ) {
          rules.PageWidth = (rules.PageWidth as number) * 1.5;
          osmd.render();
          systems = measureListLength();
          guard += 1;
        }
        // Measure the engraved size from the SVG's viewBox, not
        // getBoundingClientRect: inside the overflow-x-auto wrapper the rect
        // can be reported at the container-clamped width, which silently
        // skipped the rescale and left the staff at the 720px engraving
        // width in the /convert comparison view. The viewBox is the exact
        // engraved pixel size, so the zoom math is deterministic.
        const svgEl = container.querySelector("svg");
        if (!svgEl) return;
        const available = container.clientWidth;
        const naturalWidthOf = (el: SVGSVGElement): number => {
          const vb = el.viewBox?.baseVal;
          return vb && vb.width > 0 ? vb.width : el.getBoundingClientRect().width;
        };
        if (available > 0 && naturalWidthOf(svgEl) > available + 1) {
          const zoom = Math.max(0.1, Math.min(1, available / naturalWidthOf(svgEl)));
          osmd.Zoom = zoom;
          osmd.render();
          // Second recheck (二次复检): re-measure after the zoomed render and
          // refine once more if the engraving still overflows the container.
          const refit = container.querySelector("svg");
          if (refit) {
            const still = naturalWidthOf(refit);
            if (still > available + 1) {
              osmd.Zoom = Math.max(0.1, (osmd.Zoom * available) / still);
              osmd.render();
            }
          }
        }
        // Hard-fit: pin the on-screen SVG to exactly the container width so
        // the staff measures the same pixel width as the jianpu panel in
        // Compare view (no horizontal scrollbar, aligned barlines) while the
        // viewBox aspect ratio keeps the vertical scale proportional.
        const pinned = container.querySelector("svg");
        if (pinned) {
          pinned.style.width = "100%";
          pinned.style.height = "auto";
        }
      } catch {
        // Swallow rendering errors for edge-case input; the component must
        // never surface console noise from invalid user notation.
      }
    };

    osmd
      .load(xml)
      .then(() => {
        if (cancelled) return;
        renderScore();
      })
      .catch(() => {
        // Ignore malformed MusicXML load failures.
      });

    // No resize-driven re-layout: autoResize is off and the drawing width is
    // fixed to the shared jianpu width, so the row assignment can never drift
    // after the initial render.
    return () => {
      cancelled = true;
      osmdRef.current = null;
      container.innerHTML = "";
    };
  }, [score, width, measuresPerRow]);

  return (
    <div
      ref={containerRef}
      style={{ width: "100%", maxWidth: width }}
      className="bg-white rounded-lg border border-outline-variant/20 overflow-x-auto"
      data-testid="staff-osmd"
    />
  );
});

export default StaffRenderer;
