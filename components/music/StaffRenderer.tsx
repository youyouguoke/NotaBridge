"use client";

import { useEffect, useRef, useImperativeHandle, forwardRef } from "react";
import { OpenSheetMusicDisplay } from "opensheetmusicdisplay";
import { ScoreAST } from "@/lib/music-engine/ast/types";
import { generateMusicXML } from "@/lib/music-engine/render/musicxml";
import { LEFT_MARGIN, RIGHT_MARGIN } from "@/lib/music-engine/render/layout";

export interface StaffRendererRef {
  exportPng: () => Promise<string | null>;
}

export interface StaffRendererProps {
  score: ScoreAST;
  width?: number;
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

const StaffRenderer = forwardRef<StaffRendererRef, StaffRendererProps>(function StaffRendererInner(
  { score, width = 720, hoveredNoteId: _hoveredNoteId, onHover: _onHover },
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

    // No forced system breaks: let OSMD lay out measures continuously within
    // the container width.
    const xml = generateMusicXML(score);

    // Match the jianpu horizontal extents so per-measure widths (and thus
    // barlines) align closely between the two views.
    osmd.EngravingRules.PageLeftMargin = LEFT_MARGIN;
    osmd.EngravingRules.PageRightMargin = RIGHT_MARGIN;
    osmd.EngravingRules.SystemLeftMargin = 0;
    osmd.EngravingRules.SystemRightMargin = 0;
    osmd.EngravingRules.StretchLastSystemLine = true;

    // OSMD EngravingRules distances are in 10px units: a PageTopMargin of 20
    // reserved a 200px blank title band above the first system. Zero out the
    // top margin and title distances entirely — no title band is drawn.
    osmd.EngravingRules.PageTopMargin = 0;
    osmd.EngravingRules.TitleTopDistance = 0;
    osmd.EngravingRules.TitleBottomDistance = 0;
    osmd.EngravingRules.NewPartTopDistance = 0;
    osmd.EngravingRules.NewSystemPageTopDistance = 0;
    // Give lyrics room below the staff instead of squeezing them against it.
    osmd.EngravingRules.LyricsHeight = 2;
    osmd.EngravingRules.BetweenStaffDistance = 2.5;

    const renderScore = () => {
      try {
        osmd.render();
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

    // Re-layout on container resize so systems keep filling the width evenly
    // (this also keeps the exported PNG layout in sync with the live view).
    let resizeTimer: ReturnType<typeof setTimeout> | undefined;
    const observer = new ResizeObserver(() => {
      if (cancelled) return;
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        if (!cancelled) renderScore();
      }, 150);
    });
    observer.observe(container);

    return () => {
      cancelled = true;
      observer.disconnect();
      if (resizeTimer) clearTimeout(resizeTimer);
      osmdRef.current = null;
      container.innerHTML = "";
    };
  }, [score]);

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
