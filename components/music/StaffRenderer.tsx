"use client";

import { useEffect, useRef, useImperativeHandle, forwardRef } from "react";
import { OpenSheetMusicDisplay } from "opensheetmusicdisplay";
import { ScoreAST } from "@/lib/music-engine/ast/types";
import { generateMusicXML } from "@/lib/music-engine/render/musicxml";
import {
  computeScoreLayout,
  DEFAULT_MEASURES_PER_ROW,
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
  /** Explicit measure-to-row groups (e.g. [[0,1,2,3]]) copied from the jianpu
   *  layout. When supplied it is the only line-breaking input: the engraving
   *  engine renders exactly these rows and never breaks lines on its own. */
  rowGroups?: number[][];
  hoveredNoteId?: string | null;
  onHover?: (id: string | null) => void;
}

// Note: no webfont fetch for Bravura here. OSMD engraves with the Bravura
// glyphs bundled inside its VexFlow dependency, so an extra FontFace load of
// /fonts/Bravura.woff2 is unnecessary and would surface a 403/404 console
// error when the file is not published.

const StaffRenderer = forwardRef<StaffRendererRef, StaffRendererProps>(function StaffRendererInner(
  { score, width = 720, measuresPerRow, rowGroups, hoveredNoteId: _hoveredNoteId, onHover: _onHover },
  ref
) {
  const containerRef = useRef<HTMLDivElement>(null);
  const osmdsRef = useRef<OpenSheetMusicDisplay[]>([]);
  // The drawing width is the caller-measured width — in Compare view this is
  // the same实测 width the jianpu panel renders at, so both engravings share
  // one horizontal grid and one pixel width.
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
      // pixel-identical to what the page shows.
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
    const created: OpenSheetMusicDisplay[] = [];

    // Manual per-row layout fallback made primary: engrave each jianpu row as
    // its own OSMD fragment (one child container per row, one system per
    // fragment). The number of engraved systems is then structurally equal to
    // computeRowAssignments' row count — the measureList probe can no longer
    // fail and OSMD can never re-break measures on its own. Each fragment's
    // single system stretches across the full renderWidth, so per-measure
    // widths (and therefore barlines) align with the jianpu panel above, and
    // the SVG measures exactly the same pixel width as the jianpu SVG.
    const perRow = Math.max(
      1,
      Math.floor(measuresPerRow || DEFAULT_MEASURES_PER_ROW)
    );
    // The jianpu row groups are the only line-breaking input. When the caller
    // passed explicit groups they are used verbatim; otherwise fall back to
    // the same shared layout the jianpu panel draws with, so the row count and
    // per-row measure distribution are always identical on both sides.
    const layout = computeScoreLayout(score, drawWidth, false, rowGroups ?? perRow);
    const rowAssignments = layout.rows.map((row) => row.measureIndices);

    // PageWidth is in engraving units (1 unit = 10px, matching
    // STAFF_PX_PER_TENTH). Size each fragment's page to exactly one row's
    // width plus the page margins (small headroom) so the single system
    // stretches to the shared renderWidth and never auto-wraps.
    // Generous headroom: each fragment holds exactly one jianpu row and OSMD
    // must never wrap it into a second system. The on-screen SVG is pinned to
    // the shared width via CSS, so extra page width only guarantees a single
    // stretched system per row (no engine-side line breaking), never a wider
    // visual result.
    const pageWidthUnits =
      ((drawWidth + LEFT_MARGIN + RIGHT_MARGIN) / STAFF_PX_PER_TENTH) * 3;

    container.innerHTML = "";

    const renderRows = async () => {
      for (let rowIdx = 0; rowIdx < rowAssignments.length; rowIdx++) {
        const row = rowAssignments[rowIdx];
        if (cancelled) return;
        const rowDiv = document.createElement("div");
        rowDiv.style.width = "100%";
        rowDiv.style.marginBottom = "8px";
        container.appendChild(rowDiv);

        let osmd: OpenSheetMusicDisplay;
        try {
          osmd = new OpenSheetMusicDisplay(rowDiv, {
            backend: "svg",
            disableCursor: true,
            drawingParameters: "default",
            // Hard-disable OSMD's own resize-driven relayout.
            autoResize: false,
            pageBackgroundColor: "#FFFFFF",
            drawTitle: false,
            drawPartNames: false,
            pageFormat: "Endless",
          });
        } catch {
          continue;
        }
        created.push(osmd);

        const rules = osmd.EngravingRules as unknown as Record<string, unknown>;
        rules.PageWidth = pageWidthUnits;
        // EngravingRules distances use 10px units: divide pixel constants.
        osmd.EngravingRules.PageLeftMargin = LEFT_MARGIN / 10;
        osmd.EngravingRules.PageRightMargin = RIGHT_MARGIN / 10;
        osmd.EngravingRules.SystemLeftMargin = 0;
        osmd.EngravingRules.SystemRightMargin = 0;
        osmd.EngravingRules.PageTopMargin = 0;
        osmd.EngravingRules.TitleTopDistance = 0;
        osmd.EngravingRules.TitleBottomDistance = 0;
        // Lyrics room below the staff (10px units).
        osmd.EngravingRules.LyricsHeight = 3;
        osmd.EngravingRules.BetweenStaffDistance = 3.5;

        // Build a sub-score containing only this row's measures. Proportions
        // come from computeScoreLayout, so each system's measure grid mirrors
        // the jianpu row exactly.
        const rowMeasures = row.map((idx) => score.measures[idx]);
        const rowScore: ScoreAST = {
          ...score,
          measures: rowMeasures,
        };
        // Widths must come from this row's own measures in order, and from the
        // shared layout (MeasureLayout.width), not from the Measure AST — the
        // AST carries no width. The layout rows mirror rowGroups exactly, so
        // layout.rows[rowIdx].measures[i] aligns 1:1 with rowMeasures[i] and
        // keeps per-measure proportions on the same beat grid as the jianpu
        // panel.
        const widths = rowMeasures.map(
          (_m, i) => layout.rows[rowIdx]?.measures[i]?.width
        );
        const xml = generateMusicXML(rowScore, widths);

        try {
          await osmd.load(xml);
          if (cancelled) return;
          osmd.render();
          const svgEl = rowDiv.querySelector("svg");
          if (svgEl) {
            // Pin the on-screen SVG to exactly the shared width: same pixel
            // width as the jianpu panel, no horizontal scrollbar, barlines
            // aligned. The viewBox keeps the vertical scale proportional.
            svgEl.style.width = "100%";
            svgEl.style.height = "auto";
            svgEl.style.display = "block";
          }
        } catch {
          // Swallow rendering errors for edge-case input; the component must
          // never surface console noise from invalid user notation.
        }
      }
    };

    void renderRows();

    osmdsRef.current = created;

    // No resize-driven re-layout: the row assignment is fixed to the shared
    // jianpu rows and can never drift after the initial render.
    return () => {
      cancelled = true;
      osmdsRef.current = [];
      container.innerHTML = "";
    };
  }, [score, width, measuresPerRow]);

  return (
    <div
      ref={containerRef}
      style={{ width: "100%", maxWidth: width }}
      className="bg-white rounded-lg border border-outline-variant/20"
      data-testid="staff-osmd"
    />
  );
});

export default StaffRenderer;
