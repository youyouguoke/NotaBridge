"use client";

import { useMemo, useRef, useImperativeHandle, forwardRef, Component, type ReactNode } from "react";
import { ScoreAST } from "@/lib/music-engine/ast/types";
import {
  computeRowAssignments,
  DEFAULT_MEASURES_PER_ROW,
  nonEmptySourceLines,
} from "@/lib/music-engine/render/layout";
import { splitScoreBySourceLines } from "@/lib/music-engine/render/musicxml";
import AlignedStaffRenderer, { AlignedStaffRendererRef } from "@/components/music/AlignedStaffRenderer";

export interface StaffRendererRef {
  exportPng: () => Promise<string | null>;
}

export interface StaffRendererProps {
  score: ScoreAST;
  width?: number;
  measuresPerRow?: number;
  /** Library fallback only. Converter and compare pass `source`, which is the line-break authority. */
  rowGroups?: number[][];
  /** Notation textarea / song text. One staff row per non-empty line. */
  source?: string;
  hoveredNoteId?: string | null;
  onHover?: (id: string | null) => void;
}

// Visible staff comes from the shared line-aligned layout (the same engine as
// jianpu), not OpenSheetMusicDisplay. OSMD left this region blank when a line
// contained bar lines: it reflowed into an extremely wide system and the
// scaled SVG collapsed. Duration overflow must not clear the row either.

interface StaffSlice {
  key: string;
  lineIndex: number;
  sourceLine: string;
  measureIndices: string;
  noteCount: number;
  score: ScoreAST;
}

interface LoadedSvg {
  img: HTMLImageElement;
  url: string;
  width: number;
  height: number;
}

function ensureDrawable(score: ScoreAST): ScoreAST {
  if (score.measures && score.measures.length > 0) return score;
  return {
    ...score,
    measures: [{ index: 0, notes: [] }] as ScoreAST["measures"],
  };
}

function noteCountOf(score: ScoreAST): number {
  return (score.measures ?? []).reduce((sum, measure) => sum + (measure.notes?.length ?? 0), 0);
}

function buildSlices(
  score: ScoreAST,
  source: string | undefined,
  rowGroups: number[][] | undefined,
  measuresPerRow: number | undefined
): StaffSlice[] {
  const measureCount = score.measures?.length ?? 0;
  const lines = typeof source === "string" ? nonEmptySourceLines(source) : [];
  // Same split JianpuRenderer uses, so non-empty input lines, jianpu rows,
  // and staff rows stay equal. A bar line only chooses the row; it does not
  // drop the staff.
  if (lines.length > 0 && measureCount > 0) {
    try {
      const split = splitScoreBySourceLines(score, source ?? "");
      if (split.length > 0) {
        return split.map((line) => ({
          key: `line-${line.lineIndex}`,
          lineIndex: line.lineIndex,
          sourceLine: line.sourceLine,
          measureIndices: line.measureIndices.join(","),
          noteCount: noteCountOf(line.score),
          score: ensureDrawable(line.score),
        }));
      }
    } catch {
      // Splitter failed; still emit one visible staff per input line.
    }
    return lines.map((sourceLine, lineIndex) => ({
      key: `line-${lineIndex}`,
      lineIndex,
      sourceLine,
      measureIndices: lineIndex === 0 ? (score.measures ?? []).map((_, index) => index).join(",") : "",
      noteCount: lineIndex === 0 ? noteCountOf(score) : 0,
      score: ensureDrawable(lineIndex === 0 ? score : { ...score, measures: [] }),
    }));
  }
  if (measureCount === 0) return [];
  const groups =
    rowGroups && rowGroups.length > 0
      ? rowGroups
      : computeRowAssignments(measureCount, measuresPerRow || DEFAULT_MEASURES_PER_ROW);
  if (groups.length === 0) {
    return [
      {
        key: "score",
        lineIndex: 0,
        sourceLine: "",
        measureIndices: (score.measures ?? []).map((_, index) => index).join(","),
        noteCount: noteCountOf(score),
        score: ensureDrawable(score),
      },
    ];
  }
  return groups.map((indices, lineIndex) => {
    const rowMeasures = indices
      .filter((index) => index >= 0 && index < measureCount)
      .map((index, i) => ({ ...score.measures[index], index: i }));
    return {
      key: `row-${lineIndex}`,
      lineIndex,
      sourceLine: "",
      measureIndices: indices.join(","),
      noteCount: rowMeasures.reduce((sum, measure) => sum + (measure.notes?.length ?? 0), 0),
      score: ensureDrawable({ ...score, measures: rowMeasures }),
    };
  });
}

function VisibleStaffFallback() {
  const top = 32;
  const space = 11;
  const height = 120;
  return (
    <svg
      viewBox={`0 0 720 ${height}`}
      width="100%"
      height={height}
      preserveAspectRatio="none"
      role="img"
      aria-label="Staff notation"
      data-testid="staff-lines"
    >
      <text x={28} y={top + 3.4 * space} textAnchor="middle" fontSize={34} fontFamily="serif" fill="#1F2937">
        𝄞
      </text>
      {[0, 1, 2, 3, 4].map((i) => (
        <line
          key={i}
          x1={16}
          x2={704}
          y1={top + i * space}
          y2={top + i * space}
          stroke="#1F2937"
          strokeWidth={1.5}
        />
      ))}
    </svg>
  );
}

class StaffRowBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true };
  }

  render() {
    if (this.state.failed) return this.props.fallback;
    return this.props.children;
  }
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

const StaffRenderer = forwardRef<StaffRendererRef, StaffRendererProps>(function StaffRendererInner(
  { score, width = 720, measuresPerRow, rowGroups, source, hoveredNoteId, onHover },
  ref
) {
  const containerRef = useRef<HTMLDivElement>(null);
  const alignedRefs = useRef<Array<AlignedStaffRendererRef | null>>([]);

  const slices = useMemo(
    () => buildSlices(score, source, rowGroups, measuresPerRow),
    [score, source, rowGroups, measuresPerRow]
  );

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

  return (
    <div
      ref={containerRef}
      style={{ width: "100%", maxWidth: "100%", minWidth: 0, minHeight: slices.length > 0 ? 96 : 0, contain: "inline-size" }}
      className="bg-white rounded-lg border border-outline-variant/20 w-full min-w-0 max-w-full overflow-hidden"
      data-testid="staff-osmd"
      data-staff-rows={slices.length}
    >
      <div className="flex w-full min-w-0 max-w-full flex-col gap-1">
        {slices.map((slice, index) => (
          <div
            key={slice.key}
            data-testid="staff-row"
            data-staff-row={slice.lineIndex}
            data-line-index={slice.lineIndex}
            data-measure-indices={slice.measureIndices}
            data-source-line={slice.sourceLine}
            data-note-count={slice.noteCount}
            data-systems="1"
            className="w-full min-w-0 max-w-full"
            style={{ width: "100%", maxWidth: "100%", minWidth: 0, minHeight: 96 }}
          >
            <StaffRowBoundary fallback={<VisibleStaffFallback />}>
              <AlignedStaffRenderer
                ref={(node) => {
                  alignedRefs.current[index] = node;
                }}
                score={slice.score}
                width={Math.max(1, width)}
                measuresPerRow={Math.max(1, slice.score.measures.length)}
                hoveredNoteId={hoveredNoteId}
                onHover={onHover}
              />
            </StaffRowBoundary>
          </div>
        ))}
      </div>
    </div>
  );
});

export default StaffRenderer;
