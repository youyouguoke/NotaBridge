"use client";

import { useEffect, useMemo, useRef, useImperativeHandle, forwardRef } from "react";
import { OpenSheetMusicDisplay } from "opensheetmusicdisplay";
import { ScoreAST } from "@/lib/music-engine/ast/types";
import { generateMusicXML, lineMusicXMLDocuments } from "@/lib/music-engine/render/musicxml";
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
  /** Explicit measure-to-row groups. Used only when `source` is omitted
   *  (library / static examples). Converter passes `source` so each non-empty
   *  input line is its own engraving and OSMD cannot reflow the line. */
  rowGroups?: number[][];
  /** Notation textarea text. When set, one OpenSheetMusicDisplay instance is
   *  engraved per non-empty line and stacked to match the jianpu row count. */
  source?: string;
  hoveredNoteId?: string | null;
  onHover?: (id: string | null) => void;
}

// OSMD engraves with the Bravura glyphs bundled in VexFlow. Do not fetch
// /fonts/Bravura.woff2 — it is not published and surfaces a console 404.

interface StaffRowModel {
  key: string;
  xml: string;
  measureCount: number;
  lineIndex: number;
  measureIndices: string;
  sourceLine: string;
  noteCount: number;
  singleSystem: boolean;
}

interface LoadedSvg {
  img: HTMLImageElement;
  url: string;
  width: number;
  height: number;
}

function lockRowBox(el: HTMLElement) {
  el.style.width = "100%";
  el.style.maxWidth = "100%";
  el.style.minWidth = "0";
  el.style.overflow = "hidden";
  el.style.contain = "inline-size";
}

function fitSvg(container: HTMLElement) {
  lockRowBox(container);
  container.querySelectorAll("svg, div").forEach((node) => {
    if (node instanceof SVGSVGElement) {
      node.setAttribute("preserveAspectRatio", "xMinYMin meet");
      node.setAttribute("width", "100%");
      node.removeAttribute("height");
      node.style.width = "100%";
      node.style.maxWidth = "100%";
      node.style.minWidth = "0";
      node.style.height = "auto";
      node.style.display = "block";
      node.style.overflow = "hidden";
      return;
    }
    if (node instanceof HTMLElement) {
      node.style.maxWidth = "100%";
      node.style.minWidth = "0";
      node.style.overflow = "hidden";
    }
  });
}

function countSystems(osmd: OpenSheetMusicDisplay, container: HTMLElement): number {
  const sheet = osmd as unknown as {
    GraphicSheet?: { MusicPages?: Array<{ MusicSystems?: unknown[] }> };
    graphic?: { MusicPages?: Array<{ MusicSystems?: unknown[] }> };
  };
  const pages = sheet.GraphicSheet?.MusicPages ?? sheet.graphic?.MusicPages;
  const fromModel = pages?.[0]?.MusicSystems?.length;
  if (typeof fromModel === "number" && fromModel > 0) return fromModel;
  const marked = container.querySelectorAll("[data-osmd-system], g.vf-system, g.osmd-system").length;
  return marked > 0 ? marked : 1;
}

function applyStaffRules(
  osmd: OpenSheetMusicDisplay,
  pageWidth: number,
  singleSystem: boolean,
  measureCount: number
) {
  const rules = osmd.EngravingRules as unknown as Record<string, unknown>;
  // PageWidth is pixels. A too-small value wraps every measure into its own system.
  rules.PageWidth = pageWidth;
  if (singleSystem) {
    // One input line must stay one system. MusicXML new-system hints were
    // ignored before; these rules plus the width retry are what stop the extra row.
    rules.RenderSingleHorizontalStaffline = true;
    rules.RenderXMeasuresPerLineAkaSystem = Math.max(1, measureCount);
    rules.NewSystemAtXMLNewSystemAttribute = false;
    rules.NewPageAtXMLNewPageAttribute = false;
    rules.StretchLastSystemLine = true;
    rules.MinMeasureWidth = 1;
  }
  osmd.EngravingRules.PageLeftMargin = LEFT_MARGIN / 10;
  osmd.EngravingRules.PageRightMargin = RIGHT_MARGIN / 10;
  osmd.EngravingRules.SystemLeftMargin = 0;
  osmd.EngravingRules.SystemRightMargin = 0;
  osmd.EngravingRules.PageTopMargin = 0;
  osmd.EngravingRules.PageBottomMargin = 0;
  osmd.EngravingRules.TitleTopDistance = 0;
  osmd.EngravingRules.TitleBottomDistance = 0;
  osmd.EngravingRules.LyricsHeight = 3;
  osmd.EngravingRules.BetweenStaffDistance = 3.5;
}

function loadSvgImage(svg: SVGSVGElement): Promise<LoadedSvg | null> {
  const serializer = new XMLSerializer();
  const vb = svg.viewBox?.baseVal;
  const width = vb && vb.width > 0 ? vb.width : svg.getBoundingClientRect().width || 1;
  const height = vb && vb.height > 0 ? vb.height : svg.getBoundingClientRect().height || 1;
  const clone = svg.cloneNode(true) as SVGSVGElement;
  clone.setAttribute("width", String(width));
  clone.setAttribute("height", String(height));
  clone.setAttribute("viewBox", `${vb?.x || 0} ${vb?.y || 0} ${width} ${height}`);
  const url = URL.createObjectURL(
    new Blob([serializer.serializeToString(clone)], { type: "image/svg+xml;charset=utf-8" })
  );
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve({ img, url, width, height });
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(null);
    };
    img.src = url;
  });
}

async function engraveRow(
  el: HTMLElement,
  xml: string,
  pageWidth: number,
  singleSystem: boolean,
  measureCount: number,
  isCancelled: () => boolean
) {
  lockRowBox(el);
  el.innerHTML = "";
  const osmd = new OpenSheetMusicDisplay(el, {
    backend: "svg",
    disableCursor: true,
    drawingParameters: "default",
    autoResize: false,
    pageBackgroundColor: "#FFFFFF",
    drawTitle: false,
    drawPartNames: false,
    pageFormat: "Endless",
  });
  applyStaffRules(osmd, pageWidth, singleSystem, measureCount);
  await osmd.load(xml);
  if (isCancelled()) return;
  osmd.render();
  if (singleSystem && countSystems(osmd, el) > 1) {
    applyStaffRules(osmd, Math.max(pageWidth * 4, measureCount * 480, 4000), true, measureCount);
    if (isCancelled()) return;
    osmd.render();
  }
  if (singleSystem && countSystems(osmd, el) > 1) {
    applyStaffRules(osmd, Math.max(measureCount * 960, 20000), true, measureCount);
    if (isCancelled()) return;
    osmd.render();
  }
  lockRowBox(el);
  fitSvg(el);
  el.setAttribute("data-systems", String(countSystems(osmd, el)));
}

const StaffRenderer = forwardRef<StaffRendererRef, StaffRendererProps>(function StaffRendererInner(
  { score, width = 720, measuresPerRow, rowGroups, source, hoveredNoteId: _hoveredNoteId, onHover: _onHover },
  ref
) {
  const containerRef = useRef<HTMLDivElement>(null);
  const drawWidth = width;

  useImperativeHandle(ref, () => ({
    exportPng: async () => {
      const svgs = Array.from(containerRef.current?.querySelectorAll("svg") ?? []);
      if (svgs.length === 0) return null;
      const loaded = (await Promise.all(svgs.map((svg) => loadSvgImage(svg)))).filter(
        (item): item is LoadedSvg => item != null
      );
      if (loaded.length === 0) return null;
      const scale = 2;
      const targetWidth = Math.max(...loaded.map((item) => item.width), 1);
      const targetHeight = loaded.reduce((sum, item) => sum + item.height * (targetWidth / item.width), 0);
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.floor(targetWidth * scale));
      canvas.height = Math.max(1, Math.floor(targetHeight * scale));
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        loaded.forEach((item) => URL.revokeObjectURL(item.url));
        return null;
      }
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      let y = 0;
      for (const item of loaded) {
        const drawHeight = item.height * (targetWidth / item.width);
        ctx.drawImage(
          item.img,
          0,
          Math.round(y * scale),
          Math.round(targetWidth * scale),
          Math.round(drawHeight * scale)
        );
        y += drawHeight;
        URL.revokeObjectURL(item.url);
      }
      return canvas.toDataURL("image/png");
    },
  }));

  const rows = useMemo<StaffRowModel[]>(() => {
    if (!score.measures || score.measures.length === 0) return [];
    if (source != null) {
      const docs = lineMusicXMLDocuments(score, source);
      if (docs.length > 0) {
        return docs.map((doc) => ({
          key: `line-${doc.lineIndex}`,
          xml: doc.musicXml,
          measureCount: doc.score.measures.length,
          lineIndex: doc.lineIndex,
          measureIndices: doc.measureIndices.join(","),
          sourceLine: doc.sourceLine,
          noteCount: doc.score.measures.reduce((sum, measure) => sum + measure.notes.length, 0),
          singleSystem: true,
        }));
      }
    }
    const perRow = Math.max(1, Math.floor(measuresPerRow || DEFAULT_MEASURES_PER_ROW));
    const layout = computeScoreLayout(score, drawWidth, false, rowGroups ?? perRow);
    const rowAssignments = layout.rows.map((row) => row.measureIndices);
    const widths = layout.rows.flatMap((row) => row.measures.map((measure) => measure.width));
    return [
      {
        key: "score",
        xml: generateMusicXML(score, widths, rowAssignments),
        measureCount: score.measures.length,
        lineIndex: 0,
        measureIndices: score.measures.map((_, index) => index).join(","),
        sourceLine: "",
        noteCount: score.measures.reduce((sum, measure) => sum + measure.notes.length, 0),
        singleSystem: false,
      },
    ];
  }, [score, source, drawWidth, measuresPerRow, rowGroups]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    let cancelled = false;
    const isCancelled = () => cancelled;
    const nodes = Array.from(container.querySelectorAll<HTMLDivElement>("[data-staff-row]"));
    nodes.forEach((node) => {
      node.innerHTML = "";
    });

    const render = async () => {
      for (let i = 0; i < rows.length; i++) {
        if (cancelled) return;
        const el = nodes[i];
        if (!el) continue;
        const row = rows[i];
        try {
          await engraveRow(
            el,
            row.xml,
            drawWidth,
            row.singleSystem,
            Math.max(1, row.measureCount),
            isCancelled
          );
        } catch {
          // Invalid notation must not surface console noise from OSMD.
        }
      }
    };
    void render();

    return () => {
      cancelled = true;
      nodes.forEach((node) => {
        node.innerHTML = "";
      });
    };
  }, [rows, drawWidth]);

  return (
    <div
      ref={containerRef}
      style={{ width: "100%", maxWidth: "100%", minWidth: 0, contain: "inline-size" }}
      className="bg-white rounded-lg border border-outline-variant/20 w-full min-w-0 max-w-full overflow-hidden"
      data-testid="staff-osmd"
      data-staff-rows={rows.length}
    >
      <div className="flex w-full min-w-0 max-w-full flex-col gap-1">
        {rows.map((row) => (
          <div
            key={row.key}
            data-testid="staff-row"
            data-staff-row={row.lineIndex}
            data-measure-indices={row.measureIndices}
            data-source-line={row.sourceLine}
            data-note-count={row.noteCount}
            className="w-full min-w-0 max-w-full overflow-hidden"
            style={{ width: "100%", maxWidth: "100%", minWidth: 0, contain: "inline-size" }}
          />
        ))}
      </div>
    </div>
  );
});

export default StaffRenderer;
