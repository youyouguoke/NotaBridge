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
  const osmdRef = useRef<OpenSheetMusicDisplay | null>(null);
  // The drawing width is the caller-measured width — in Compare view this is
  // the same measured width the jianpu panel renders at, so both engravings
  // share one horizontal grid and one pixel width.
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

    // Single-instance layout: the jianpu row groups are the only line-breaking
    // input. generateMusicXML receives them and emits <print new-system="yes"/>
    // at each row's first measure, so OSMD engraves exactly one system per
    // jianpu row inside one continuous MusicXML document.
    const perRow = Math.max(1, Math.floor(measuresPerRow || DEFAULT_MEASURES_PER_ROW));
    const layout = computeScoreLayout(score, drawWidth, false, rowGroups ?? perRow);
    const rowAssignments = layout.rows.map((row) => row.measureIndices);

    // Measure widths on the shared beat grid, in global measure order, keep
    // each system's internal measure proportions identical to the jianpu row.
    const widths = layout.rows.flatMap((row, rowIdx) =>
      row.measures.map((m) => m.width)
    );
    void rowAssignments;

    const xml = generateMusicXML(score, widths, rowAssignments);

    const render = async () => {
      let osmd = osmdRef.current;
      try {
        if (!osmd) {
          osmd = new OpenSheetMusicDisplay(container, {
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
          osmdRef.current = osmd;
        }
      } catch {
        return;
      }

      const rules = osmd.EngravingRules as unknown as Record<string, unknown>;
      // PageWidth is interpreted by OSMD in pixels: pass the real container
      // pixel width verbatim. The previous ((width+margin)/10)*3 conversion
      // produced a ~230px page, forcing OSMD to wrap every measure into its
      // own system.
      rules.PageWidth = drawWidth;
      // EngravingRules margin/distances use 10px units: divide pixel constants.
      osmd.EngravingRules.PageLeftMargin = LEFT_MARGIN / 10;
      osmd.EngravingRules.PageRightMargin = RIGHT_MARGIN / 10;
      osmd.EngravingRules.SystemLeftMargin = 0;
      osmd.EngravingRules.SystemRightMargin = 0;
      osmd.EngravingRules.PageTopMargin = 0;
      osmd.EngravingRules.PageBottomMargin = 0;
      osmd.EngravingRules.TitleTopDistance = 0;
      osmd.EngravingRules.TitleBottomDistance = 0;
      // Lyrics room below the staff (10px units).
      osmd.EngravingRules.LyricsHeight = 3;
      osmd.EngravingRules.BetweenStaffDistance = 3.5;

      try {
        await osmd.load(xml);
        if (cancelled) return;
        osmd.render();
        const svgEl = container.querySelector("svg");
        if (svgEl) {
          // Pin the on-screen SVG to exactly the shared width: same pixel
          // width as the jianpu panel, no horizontal scrollbar, and one
          // stretched system per jianpu row (line breaks come solely from the
          // new-system markers in the MusicXML).
          svgEl.style.width = "100%";
          svgEl.style.height = "auto";
          svgEl.style.display = "block";
        }
      } catch {
        // Swallow rendering errors for edge-case input; the component must
        // never surface console noise from invalid user notation.
      }
    };

    void render();

    // No resize-driven re-layout: the row assignment is fixed to the shared
    // jianpu rows and can never drift after the initial render.
    return () => {
      cancelled = true;
    };
  }, [score, width, measuresPerRow]);

  // Detach the single OSMD instance on unmount.
  useEffect(() => {
    return () => {
      osmdRef.current = null;
      if (containerRef.current) containerRef.current.innerHTML = "";
    };
  }, []);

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
