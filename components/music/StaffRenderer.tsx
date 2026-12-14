"use client";

import { useEffect, useRef, useImperativeHandle, forwardRef } from "react";
import { OpenSheetMusicDisplay } from "opensheetmusicdisplay";
import { ScoreAST } from "@/lib/music-engine/ast/types";
import { generateMusicXML } from "@/lib/music-engine/render/musicxml";
import { computeRowAssignments, LEFT_MARGIN, RIGHT_MARGIN } from "@/lib/music-engine/render/layout";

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

let bravuraFontRequested = false;

function ensureBravuraFont(): void {
  if (typeof document === "undefined" || bravuraFontRequested) return;
  bravuraFontRequested = true;
  try {
    const font = new FontFace("Bravura", "url(/fonts/Bravura.woff2)");
    font
      .load()
      .then((loaded) => {
        document.fonts.add(loaded);
      })
      .catch(() => {
        // Font loading is best-effort; OSMD still renders with its built-in
        // engraving glyphs if the webfont is unavailable.
      });
  } catch {
    // Ignore environments without FontFace support.
  }
}

/**
 * Insert MusicXML system breaks (<print new-system="yes"/>) before the
 * measures listed in breakMeasureIndices (0-based), so OSMD breaks systems at
 * exactly the same measures as the jianpu renderer's measuresPerRow layout.
 */
function injectSystemBreaks(xml: string, breakMeasureIndices: Set<number>): string {
  if (breakMeasureIndices.size === 0) return xml;
  let measureIndex = 0;
  return xml.replace(/<measure\b/g, () => {
    const prefix = breakMeasureIndices.has(measureIndex) ? '<print new-system="yes"/>' : "";
    measureIndex += 1;
    return prefix + "<measure";
  });
}

const StaffRenderer = forwardRef<StaffRendererRef, StaffRendererProps>(function StaffRendererInner(
  { score, width = 720, measuresPerRow, hoveredNoteId: _hoveredNoteId, onHover: _onHover },
  ref
) {
  const containerRef = useRef<HTMLDivElement>(null);
  const osmdRef = useRef<OpenSheetMusicDisplay | null>(null);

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
      const rect = container.getBoundingClientRect();
      const scale = 2;

      return new Promise<string | null>((resolve) => {
        img.onload = () => {
          const canvas = document.createElement("canvas");
          canvas.width = Math.max(1, Math.floor(rect.width * scale));
          canvas.height = Math.max(1, Math.floor(rect.height * scale));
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

    ensureBravuraFont();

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
        pageBackgroundColor: "#FFFFFF",
      });
    } catch {
      return;
    }
    osmdRef.current = osmd;

    // Share the jianpu row assignment so both views break lines at the same
    // measures and no measure lands in a different row between views.
    const rowAssignments = computeRowAssignments(score.measures.length, measuresPerRow);
    const breakMeasureIndices = new Set<number>();
    for (const row of rowAssignments) {
      for (const measureIdx of row) {
        if (measureIdx > 0) breakMeasureIndices.add(measureIdx);
      }
    }
    const xml = injectSystemBreaks(generateMusicXML(score), breakMeasureIndices);

    // Match the jianpu horizontal extents so per-measure widths (and thus
    // barlines) align closely between the two views.
    osmd.EngravingRules.PageLeftMargin = LEFT_MARGIN;
    osmd.EngravingRules.PageRightMargin = RIGHT_MARGIN;
    osmd.EngravingRules.SystemLeftMargin = 0;
    osmd.EngravingRules.SystemRightMargin = 0;
    osmd.EngravingRules.StretchLastSystemLine = true;

    osmd
      .load(xml)
      .then(() => {
        if (cancelled) return;
        try {
          osmd.render();
        } catch {
          // Swallow rendering errors for edge-case input; the component must
          // never surface console noise from invalid user notation.
        }
      })
      .catch(() => {
        // Ignore malformed MusicXML load failures.
      });

    return () => {
      cancelled = true;
      osmdRef.current = null;
      container.innerHTML = "";
    };
  }, [score, measuresPerRow]);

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
