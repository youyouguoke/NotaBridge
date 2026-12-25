"use client";

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import type { OpenSheetMusicDisplay } from "opensheetmusicdisplay";
import { ScoreAST } from "@/lib/music-engine/ast/types";
import {
  DEFAULT_MEASURES_PER_ROW,
  equalMeasureWidths,
  nonEmptySourceLines,
  splitScoreBySourceLines,
} from "@/lib/music-engine/render/layout";
import {
  generateMusicXML,
  lineMusicXMLDocuments,
} from "@/lib/music-engine/render/musicxml";

export interface AlignedStaffRendererRef {
  exportPng: () => Promise<string | null>;
  getSvgElement: () => SVGSVGElement | null;
}

export interface AlignedStaffRendererProps {
  score: ScoreAST;
  /** Measured notation-panel content width in px. */
  width?: number;
  measuresPerRow?: number;
  /** Explicit measure-to-row groups used by the library comparison path. */
  rowGroups?: number[][];
  /** One independently engraved horizontal system per non-empty input line. */
  source?: string;
  hoveredNoteId?: string | null;
  onHover?: (id: string | null) => void;
}

interface StaffDocument {
  key: string;
  lineIndex?: number;
  sourceLine?: string;
  measureIndices: number[];
  noteCount: number;
  musicXml: string;
}

interface LoadedSvg {
  img: HTMLImageElement;
  url: string;
  width: number;
  height: number;
}

function noteCount(score: ScoreAST): number {
  return (score.measures ?? []).reduce(
    (sum, measure) => sum + (measure.notes?.length ?? 0),
    0
  );
}

/**
 * Make OSMD's SVG responsive without changing its engraved geometry. The
 * viewBox remains the authoritative export size, while CSS only scales the
 * complete system into the preview card. No per-note SVG is drawn here.
 */
function fitOsmdSvg(svg: SVGSVGElement): void {
  const viewBox = svg.viewBox?.baseVal;
  let x = viewBox?.x ?? 0;
  let y = viewBox?.y ?? 0;
  let naturalWidth = viewBox?.width ?? 0;
  let naturalHeight = viewBox?.height ?? 0;

  if (naturalWidth <= 0 || naturalHeight <= 0) {
    naturalWidth = Number.parseFloat(svg.getAttribute("width") ?? "") || 0;
    naturalHeight = Number.parseFloat(svg.getAttribute("height") ?? "") || 0;
  }
  if (naturalWidth <= 0 || naturalHeight <= 0) {
    try {
      const bounds = svg.getBBox();
      x = bounds.x;
      y = bounds.y;
      naturalWidth = bounds.width;
      naturalHeight = bounds.height;
    } catch {
      return;
    }
  }
  if (naturalWidth <= 0 || naturalHeight <= 0) return;

  svg.setAttribute(
    "viewBox",
    `${x} ${y} ${naturalWidth} ${naturalHeight}`
  );
  svg.setAttribute("width", "100%");
  svg.removeAttribute("height");
  svg.setAttribute("preserveAspectRatio", "xMidYMin meet");
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", "Engraved staff notation");
  svg.dataset.naturalWidth = String(naturalWidth);
  svg.dataset.naturalHeight = String(naturalHeight);
  svg.style.display = "block";
  svg.style.width = "100%";
  svg.style.maxWidth = "100%";
  svg.style.minWidth = "0";
  svg.style.height = "auto";
  svg.style.aspectRatio = `${naturalWidth} / ${naturalHeight}`;
  svg.style.backgroundColor = "#ffffff";
}

function loadSvgImage(svg: SVGSVGElement): Promise<LoadedSvg | null> {
  const serializer = new XMLSerializer();
  const viewBox = svg.viewBox?.baseVal;
  const width =
    viewBox && viewBox.width > 0
      ? viewBox.width
      : Number.parseFloat(svg.dataset.naturalWidth ?? "") ||
        svg.getBoundingClientRect().width ||
        1;
  const height =
    viewBox && viewBox.height > 0
      ? viewBox.height
      : Number.parseFloat(svg.dataset.naturalHeight ?? "") ||
        svg.getBoundingClientRect().height ||
        1;
  const clone = svg.cloneNode(true) as SVGSVGElement;
  clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  clone.setAttribute("width", String(width));
  clone.setAttribute("height", String(height));
  clone.setAttribute(
    "viewBox",
    `${viewBox?.x || 0} ${viewBox?.y || 0} ${width} ${height}`
  );
  clone.style.width = `${width}px`;
  clone.style.height = `${height}px`;

  const url = URL.createObjectURL(
    new Blob([serializer.serializeToString(clone)], {
      type: "image/svg+xml;charset=utf-8",
    })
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

async function exportSvgStack(container: HTMLDivElement | null): Promise<string | null> {
  const svgs = Array.from(container?.querySelectorAll("svg") ?? []);
  if (svgs.length === 0) return null;
  const loaded = (await Promise.all(svgs.map(loadSvgImage))).filter(
    (item): item is LoadedSvg => item != null
  );
  if (loaded.length === 0) return null;

  const scale = 2;
  const targetWidth = Math.max(...loaded.map((item) => item.width), 1);
  const targetHeight = loaded.reduce(
    (sum, item) => sum + item.height * (targetWidth / item.width),
    0
  );
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.floor(targetWidth * scale));
  canvas.height = Math.max(1, Math.floor(targetHeight * scale));
  const context = canvas.getContext("2d");
  if (!context) {
    loaded.forEach((item) => URL.revokeObjectURL(item.url));
    return null;
  }

  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  let y = 0;
  for (const item of loaded) {
    const drawHeight = item.height * (targetWidth / item.width);
    context.drawImage(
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
}

interface OsmdStaffLineProps {
  staffDocument: StaffDocument;
  width: number;
}

/** One input line, one MusicXML document, one OSMD instance, one system. */
function OsmdStaffLine({ staffDocument, width }: OsmdStaffLineProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let cancelled = false;
    let osmd: OpenSheetMusicDisplay | null = null;
    host.replaceChildren();

    const engrave = async () => {
      try {
        // Dynamic loading keeps OSMD's browser-only engraving out of Next's
        // server prerender while retaining the same bundle for both tabs.
        const { OpenSheetMusicDisplay: Osmd } = await import(
          "opensheetmusicdisplay"
        );
        if (cancelled) return;
        setStatus("loading");

        osmd = new Osmd(host, {
          autoResize: false,
          backend: "svg",
          // Standard print spacing (default) instead of compacttight: notes
          // distribute evenly and beams/slurs/dynamics get professional
          // clearance. Line ownership below still forbids OSMD from adding
          // systems or moving measures between rows.
          drawingParameters: "default",
          drawTitle: false,
          drawSubtitle: false,
          drawComposer: false,
          drawLyricist: false,
          // No instrument/part-name label (e.g. "Instr. P1") left of the
          // staff: notation starts directly at the clef. Drawing part names
          // off here also covers OSMD's default part-name printing when a
          // MusicXML part-name is present.
          drawPartNames: false,
        });
        // Line ownership was already decided by sourceLineRowGroups. OSMD may
        // engrave and space that line, but may never move measures to another
        // system or change the number of visible input-line rows.
        osmd.EngravingRules.RenderSingleHorizontalStaffline = true;
        // The last system must not stretch past its engraved measure widths:
        // every measure keeps the equal width emitted above so barlines stay
        // evenly spaced instead of the final measure widening to fill the row.
        osmd.EngravingRules.StretchLastSystemLine = false;
        // Print-layout breathing room. Margins are small because each input
        // line is its own single-staff system; with drawingParameters "default"
        // OSMD's stock spacing rules already give notes, beams and articulations
        // their professional clearance, and they never change the number of
        // measures or systems, so equal measure widths and per-line row counts
        // hold. (Spacing tweaks must stay within the typed EngravingRules API —
        // untyped additions like BetweenMinDistanceConstraints broke the build.)
        osmd.EngravingRules.PageTopMargin = 1;
        osmd.EngravingRules.PageBottomMargin = 1;
        osmd.EngravingRules.PageLeftMargin = 1.5;
        osmd.EngravingRules.PageRightMargin = 1.5;
        await osmd.load(staffDocument.musicXml);
        if (cancelled) return;
        osmd.render();
        if (cancelled) return;

        const svg = host.querySelector("svg");
        if (!svg) throw new Error("OSMD did not produce an SVG score");
        fitOsmdSvg(svg);
        setStatus("ready");
      } catch {
        if (!cancelled) setStatus("error");
      }
    };

    void engrave();
    return () => {
      cancelled = true;
      osmd?.clear();
      host.replaceChildren();
    };
  }, [staffDocument.musicXml, width]);

  return (
    <div
      className="w-full min-w-0 max-w-full overflow-hidden bg-white"
      style={{ width: "100%", maxWidth: "100%", minWidth: 0, minHeight: 96 }}
      data-testid="osmd-staff-line"
      data-line-index={staffDocument.lineIndex}
      data-source-line={staffDocument.sourceLine}
      data-measure-indices={staffDocument.measureIndices.join(",")}
      data-note-count={staffDocument.noteCount}
      data-systems="1"
      aria-busy={status === "loading"}
    >
      <div
        ref={hostRef}
        className="w-full min-w-0 max-w-full overflow-hidden"
        style={{ width, maxWidth: "100%", minWidth: 0 }}
        data-testid="staff-osmd-instance"
      />
      {status === "error" && (
        <p role="alert" className="px-2 py-4 text-sm text-error">
          Staff notation could not be rendered.
        </p>
      )}
    </div>
  );
}

const AlignedStaffRenderer = forwardRef<
  AlignedStaffRendererRef,
  AlignedStaffRendererProps
>(function AlignedStaffRendererInner(
  { score, width = 720, measuresPerRow, rowGroups, source, hoveredNoteId, onHover },
  ref
) {
  const containerRef = useRef<HTMLDivElement>(null);

  const documents = useMemo<StaffDocument[]>(() => {
    const sourceLines =
      typeof source === "string" ? nonEmptySourceLines(source) : [];
    if (sourceLines.length > 0) {
      // Equal-width measures per line: every measure of a system row is
      // emitted with the same proportional MusicXML width, so OSMD draws
      // evenly spaced barlines and distributes notes uniformly inside each
      // measure. Same widths feed the single-score fallback below, so the
      // Staff tab and the Compare tab engrave identical geometry.
      const lines = splitScoreBySourceLines(score, source ?? "");
      const widthsByLine = lines.map((line) =>
        equalMeasureWidths(line.measureIndices.length)
      );
      return lineMusicXMLDocuments(score, source ?? "", widthsByLine).map((line) => ({
        key: `line-${line.lineIndex}`,
        lineIndex: line.lineIndex,
        sourceLine: line.sourceLine,
        measureIndices: line.measureIndices,
        noteCount: noteCount(line.score),
        musicXml: line.musicXml,
      }));
    }

    if (!score.measures || score.measures.length === 0) return [];
    return [
      {
        key: "score",
        measureIndices: score.measures.map((_, index) => index),
        noteCount: noteCount(score),
        musicXml: generateMusicXML(
          score,
          equalMeasureWidths(score.measures.length),
          rowGroups ?? measuresPerRow ?? DEFAULT_MEASURES_PER_ROW
        ),
      },
    ];
  }, [score, source, rowGroups, measuresPerRow]);

  useImperativeHandle(
    ref,
    () => ({
      getSvgElement: () => containerRef.current?.querySelector("svg") ?? null,
      exportPng: () => exportSvgStack(containerRef.current),
    }),
    []
  );

  return (
    <div
      ref={containerRef}
      className="flex w-full min-w-0 max-w-full flex-col gap-1 bg-white"
      style={{ width: "100%", maxWidth: "100%", minWidth: 0 }}
      data-testid="staff-aligned"
      data-staff-rows={documents.length}
      data-hovered-note={hoveredNoteId ?? ""}
      onMouseLeave={() => onHover?.(null)}
    >
      {documents.map((staffDocument) => (
        <OsmdStaffLine
          key={staffDocument.key}
          staffDocument={staffDocument}
          width={Math.max(1, width)}
        />
      ))}
    </div>
  );
});

export default AlignedStaffRenderer;
