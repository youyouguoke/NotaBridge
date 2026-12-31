"use client";

import { forwardRef, useImperativeHandle, useMemo, useRef } from "react";
import { isNote, NoteOrRest, ScoreAST } from "@/lib/music-engine/ast/types";
import {
  computeJianpuColumnGrid,
  DEFAULT_MEASURES_PER_ROW,
  JianpuColumnGrid,
  JianpuColumnNote,
  JianpuColumnRow,
  nonEmptySourceLines,
  StaffColumnEvent,
} from "@/lib/music-engine/render/layout";

export interface AlignedStaffRendererRef {
  exportPng: () => Promise<string | null>;
  getSvgElement: () => SVGSVGElement | null;
}

export interface AlignedStaffRendererProps {
  score: ScoreAST;
  /** Measured notation-panel content width in px. Same value JianpuRenderer lays out with. */
  width?: number;
  measuresPerRow?: number;
  /** Explicit measure-to-row groups used by the library comparison path. */
  rowGroups?: number[][];
  /** One staff system per non-empty input line, on the jianpu column grid. */
  source?: string;
  hoveredNoteId?: string | null;
  onHover?: (id: string | null) => void;
}

const STAFF_COLOR = "#1F2937";
const HOVER_COLOR = "#2563EB";
const LINE_GAP = 11;
const MIDDLE_OFFSET = 54;
const NOTEHEAD_RX = 6.2;
const NOTEHEAD_RY = 4.4;
const STEM_LENGTH = 32;
const BARLINE_EXTEND = 4;

const LETTER_STEP: Record<string, number> = {
  C: 0,
  D: 1,
  E: 2,
  F: 3,
  G: 4,
  A: 5,
  B: 6,
};

const DEGREE_STEP = [0, 0, 1, 2, 3, 4, 5, 6];

function tonicLetter(tonic: string | undefined): string {
  const match = /^([A-Ga-g])/.exec((tonic ?? "").trim());
  return (match?.[1] ?? "C").toUpperCase();
}

/** Treble staff steps above the middle line (B4). Octave 0 is the tonic's octave-4 letter. */
function staffPosition(degree: number, octave: number, tonic: string | undefined): number {
  const tonicStep = LETTER_STEP[tonicLetter(tonic)] ?? 0;
  const degreeStep = DEGREE_STEP[degree] ?? 0;
  return tonicStep + degreeStep + octave * 7 - 6;
}

function noteIdentity(item: NoteOrRest): string | null {
  if (!isNote(item)) return null;
  return `${item.degree}:${item.octave}:${item.accidental || ""}:${item.duration.type}:${item.duration.dotted ? 1 : 0}`;
}

function durationInfo(item: NoteOrRest): { type: string; dotted: boolean } {
  return {
    type: item.duration?.type ?? "quarter",
    dotted: Boolean(item.duration?.dotted),
  };
}

function flagCount(type: string, quarters: number): number {
  if (type === "eighth") return 1;
  if (type === "sixteenth") return 2;
  if (type === "32nd" || type === "thirtysecond") return 3;
  if (type === "quarter" || type === "half" || type === "whole" || type === "breve") {
    return 0;
  }
  if (quarters <= 0.25) return 2;
  if (quarters < 1) return 1;
  return 0;
}

function hasStem(type: string, quarters: number): boolean {
  if (type === "whole" || type === "breve") return false;
  if (type === "half") return true;
  return quarters < 4;
}

function isOpenHead(type: string, quarters: number): boolean {
  return type === "whole" || type === "half" || type === "breve" || quarters >= 2;
}

function accidentalText(value: string | undefined): string | null {
  if (!value) return null;
  if (value === "#" || value === "♯") return "♯";
  if (value === "b" || value === "♭") return "♭";
  if (value === "n" || value === "♮") return "♮";
  return null;
}

function gridForScore(
  score: ScoreAST,
  width: number,
  source: string | undefined,
  measuresPerRow: number | undefined,
  rowGroups: number[][] | undefined
): JianpuColumnGrid {
  if (typeof source === "string" && nonEmptySourceLines(source).length > 0) {
    return computeJianpuColumnGrid(score, width, source);
  }
  return computeJianpuColumnGrid(
    score,
    width,
    undefined,
    rowGroups ?? measuresPerRow ?? DEFAULT_MEASURES_PER_ROW
  );
}

function exportStaffPng(svg: SVGSVGElement | null): Promise<string | null> {
  if (!svg) return Promise.resolve(null);
  const viewBox = svg.viewBox?.baseVal;
  const width =
    viewBox && viewBox.width > 0
      ? viewBox.width
      : svg.getBoundingClientRect().width || 1;
  const height =
    viewBox && viewBox.height > 0
      ? viewBox.height
      : svg.getBoundingClientRect().height || 1;
  const clone = svg.cloneNode(true) as SVGSVGElement;
  clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  clone.setAttribute("width", String(width));
  clone.setAttribute("height", String(height));
  const url = URL.createObjectURL(
    new Blob([new XMLSerializer().serializeToString(clone)], {
      type: "image/svg+xml;charset=utf-8",
    })
  );
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const scale = 2;
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.floor(width * scale));
      canvas.height = Math.max(1, Math.floor(height * scale));
      const context = canvas.getContext("2d");
      if (!context) {
        URL.revokeObjectURL(url);
        resolve(null);
        return;
      }
      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/png"));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(null);
    };
    img.src = url;
  });
}

function ledgerPositions(position: number): number[] {
  const steps: number[] = [];
  if (position >= 6) {
    for (let step = 6; step <= position; step += 2) steps.push(step);
  } else if (position <= -6) {
    for (let step = -6; step >= position; step -= 2) steps.push(step);
  }
  return steps;
}

function Flags({
  x,
  y,
  up,
  count,
  color,
}: {
  x: number;
  y: number;
  up: boolean;
  count: number;
  color: string;
}) {
  const dir = up ? 1 : -1;
  return (
    <g pointerEvents="none">
      {Array.from({ length: count }, (_, index) => {
        const tip = y + dir * index * 7;
        return (
          <path
            key={index}
            d={`M ${x} ${tip} c 9 ${dir * 3} 12 ${dir * 12} 1 ${dir * 16}`}
            fill="none"
            stroke={color}
            strokeWidth={1.35}
            strokeLinecap="round"
          />
        );
      })}
    </g>
  );
}

function RestMark({
  x,
  middleY,
  type,
  dotted,
  color,
}: {
  x: number;
  middleY: number;
  type: string;
  dotted: boolean;
  color: string;
}) {
  const dot = dotted ? (
    <circle cx={x + 12} cy={middleY - LINE_GAP / 2} r={1.7} fill={color} />
  ) : null;
  if (type === "whole" || type === "breve") {
    return (
      <g pointerEvents="none">
        <rect x={x - 6} y={middleY - LINE_GAP - 4.5} width={12} height={4.5} fill={color} />
        {dot}
      </g>
    );
  }
  if (type === "half") {
    return (
      <g pointerEvents="none">
        <rect x={x - 6} y={middleY} width={12} height={4.5} fill={color} />
        {dot}
      </g>
    );
  }
  return (
    <g pointerEvents="none">
      <path
        d={`M ${x - 3.5} ${middleY - 12} L ${x + 4} ${middleY - 5} L ${x - 3} ${middleY + 1} L ${x + 3.5} ${middleY + 12}`}
        fill="none"
        stroke={color}
        strokeWidth={1.7}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {dot}
    </g>
  );
}

function StaffGlyph({
  note,
  middleY,
  tonic,
  hoveredNoteId,
  onHover,
}: {
  note: JianpuColumnNote;
  middleY: number;
  tonic: string | undefined;
  hoveredNoteId?: string | null;
  onHover?: (id: string | null) => void;
}) {
  const id = noteIdentity(note.item);
  const hovered = id != null && id === hoveredNoteId;
  const color = hovered ? HOVER_COLOR : STAFF_COLOR;
  const { type, dotted } = durationInfo(note.item);
  const x = note.x;

  if (!isNote(note.item)) {
    return (
      <g data-note-x={x} data-kind="rest">
        <RestMark x={x} middleY={middleY} type={type} dotted={dotted} color={color} />
      </g>
    );
  }

  const degree = Number(note.item.degree);
  const octave = Number(note.item.octave);
  const position = staffPosition(
    Number.isFinite(degree) ? degree : 1,
    Number.isFinite(octave) ? octave : 0,
    tonic
  );
  const y = middleY - position * (LINE_GAP / 2);
  const open = isOpenHead(type, note.duration);
  const stem = hasStem(type, note.duration);
  const flags = flagCount(type, note.duration);
  const stemUp = position < 0;
  const stemX = stemUp ? x + NOTEHEAD_RX - 0.7 : x - NOTEHEAD_RX + 0.7;
  const stemEnd = stemUp ? y - STEM_LENGTH : y + STEM_LENGTH;
  const accidental = accidentalText(note.item.accidental);
  const onLine = position % 2 === 0;

  return (
    <g
      data-note-x={x}
      data-kind="note"
      onMouseEnter={() => id && onHover?.(id)}
      onMouseLeave={() => onHover?.(null)}
      className={onHover ? "cursor-pointer" : undefined}
    >
      {hovered && (
        <circle cx={x} cy={y} r={14} fill={HOVER_COLOR} fillOpacity={0.12} pointerEvents="none" />
      )}
      {ledgerPositions(position).map((step) => (
        <line
          key={step}
          x1={x - NOTEHEAD_RX - 4}
          y1={middleY - step * (LINE_GAP / 2)}
          x2={x + NOTEHEAD_RX + 4}
          y2={middleY - step * (LINE_GAP / 2)}
          stroke={color}
          strokeWidth={1}
          pointerEvents="none"
        />
      ))}
      <ellipse
        cx={x}
        cy={y}
        rx={open && type === "whole" ? NOTEHEAD_RX + 1.4 : NOTEHEAD_RX}
        ry={NOTEHEAD_RY}
        transform={`rotate(-18 ${x} ${y})`}
        fill={open ? "#ffffff" : color}
        stroke={color}
        strokeWidth={1.4}
      />
      {stem && (
        <line
          x1={stemX}
          y1={y}
          x2={stemX}
          y2={stemEnd}
          stroke={color}
          strokeWidth={1.25}
          strokeLinecap="butt"
          pointerEvents="none"
        />
      )}
      {stem && flags > 0 && (
        <Flags x={stemX} y={stemEnd} up={stemUp} count={flags} color={color} />
      )}
      {dotted && (
        <circle
          cx={x + NOTEHEAD_RX + 6}
          cy={onLine ? y - LINE_GAP / 2 : y}
          r={1.7}
          fill={color}
          pointerEvents="none"
        />
      )}
      {accidental && (
        <text
          x={x - NOTEHEAD_RX - 8}
          y={y + 4}
          textAnchor="middle"
          fill={color}
          fontSize={16}
          fontFamily="Georgia, 'Times New Roman', serif"
          pointerEvents="none"
        >
          {accidental}
        </text>
      )}
      {note.item.lyric && (
        <text
          x={x}
          y={middleY + 2 * LINE_GAP + 18}
          textAnchor="middle"
          fill="#6B7280"
          fontSize={12}
          fontFamily="ui-sans-serif, system-ui, sans-serif"
          pointerEvents="none"
        >
          {note.item.lyric}
        </text>
      )}
    </g>
  );
}

function StaffSystem({
  row,
  barlines,
  isLastRow,
  tonic,
  hoveredNoteId,
  onHover,
  sourceLine,
}: {
  row: JianpuColumnRow;
  barlines: StaffColumnEvent[];
  isLastRow: boolean;
  tonic: string | undefined;
  hoveredNoteId?: string | null;
  onHover?: (id: string | null) => void;
  sourceLine?: string;
}) {
  const middleY = row.y + MIDDLE_OFFSET;
  const top = middleY - 2 * LINE_GAP;
  const bottom = middleY + 2 * LINE_GAP;
  const barTop = top - BARLINE_EXTEND;
  const barBottom = bottom + BARLINE_EXTEND;
  const lastColumn = row.barlineXs.length - 1;
  const ordered = barlines.slice().sort((a, b) => a.column - b.column);

  return (
    <g
      data-testid="staff-row"
      data-line-index={row.rowIndex}
      data-measure-indices={row.measureIndices.join(",")}
      data-note-count={row.notes.length}
      data-systems="1"
      data-source-line={sourceLine ?? ""}
      data-barline-xs={row.barlineXs.join(",")}
    >
      {row.right > row.left &&
        [0, 1, 2, 3, 4].map((line) => (
          <line
            key={line}
            x1={row.left}
            y1={top + line * LINE_GAP}
            x2={row.right}
            y2={top + line * LINE_GAP}
            stroke={STAFF_COLOR}
            strokeWidth={1}
            pointerEvents="none"
          />
        ))}
      {row.notes.map((note) => (
        <StaffGlyph
          key={`${note.measureIndex}-${note.noteIndex}-${note.column}`}
          note={note}
          middleY={middleY}
          tonic={tonic}
          hoveredNoteId={hoveredNoteId}
          onHover={onHover}
        />
      ))}
      {ordered.map((barline) => {
        const isFinal = isLastRow && barline.column === lastColumn;
        return (
          <g
            key={`bar-${barline.column}`}
            data-barline-role={barline.role ?? ""}
            data-barline-x={barline.x}
          >
            <line
              data-testid="staff-barline"
              x1={barline.x}
              y1={barTop}
              x2={barline.x}
              y2={barBottom}
              stroke={STAFF_COLOR}
              strokeWidth={2.5}
              strokeLinecap="butt"
              pointerEvents="none"
            />
            {isFinal && (
              <line
                data-testid="staff-final-barline"
                x1={barline.x + 5}
                y1={barTop}
                x2={barline.x + 5}
                y2={barBottom}
                stroke={STAFF_COLOR}
                strokeWidth={4.5}
                strokeLinecap="butt"
                pointerEvents="none"
              />
            )}
          </g>
        );
      })}
    </g>
  );
}

/**
 * Staff and Compare share this component. Each non-empty jianpu row is one
 * staff system. Notehead x and barline x come only from computeJianpuColumnGrid
 * (the jianpu digit and vertical columns). OSMD is not loaded, so it cannot
 * reflow measures or paint a part name.
 */
const AlignedStaffRenderer = forwardRef<
  AlignedStaffRendererRef,
  AlignedStaffRendererProps
>(function AlignedStaffRendererInner(
  { score, width = 720, measuresPerRow, rowGroups, source, hoveredNoteId, onHover },
  ref
) {
  const svgRef = useRef<SVGSVGElement>(null);
  const layoutWidth = Math.max(1, width);
  const grid = useMemo(
    () => gridForScore(score, layoutWidth, source, measuresPerRow, rowGroups),
    [score, layoutWidth, source, measuresPerRow, rowGroups]
  );
  const sourceLines = useMemo(
    () => (typeof source === "string" ? nonEmptySourceLines(source) : []),
    [source]
  );
  const tonic = score.keySignature?.tonic;

  useImperativeHandle(
    ref,
    () => ({
      getSvgElement: () => svgRef.current,
      exportPng: () => exportStaffPng(svgRef.current),
    }),
    []
  );

  const height = Math.max(grid.height, 1);

  return (
    <div
      className="flex w-full min-w-0 max-w-full flex-col gap-1 bg-white"
      style={{ width: "100%", maxWidth: "100%", minWidth: 0 }}
      data-testid="staff-aligned"
      data-staff-rows={grid.rows.length}
      data-hovered-note={hoveredNoteId ?? ""}
      onMouseLeave={() => onHover?.(null)}
    >
      {grid.rows.length > 0 && (
        <svg
          ref={svgRef}
          xmlns="http://www.w3.org/2000/svg"
          viewBox={`0 0 ${layoutWidth} ${height}`}
          preserveAspectRatio="xMinYMin meet"
          className="block h-auto w-full min-w-0 max-w-full bg-white"
          style={{
            width: "100%",
            maxWidth: "100%",
            minWidth: 0,
            height: "auto",
            aspectRatio: `${layoutWidth} / ${height}`,
            overflow: "hidden",
            color: STAFF_COLOR,
          }}
          role="img"
          aria-label="Staff notation"
          data-testid="staff-grid"
          data-staff-rows={grid.rows.length}
          data-layout-width={layoutWidth}
          data-coordinate-space="jianpu-column-grid"
        >
          {grid.rows.map((row) => (
            <StaffSystem
              key={row.rowIndex}
              row={row}
              barlines={grid.events.filter(
                (event) => event.type === "barline" && event.rowIndex === row.rowIndex
              )}
              isLastRow={row.rowIndex === grid.rows.length - 1}
              tonic={tonic}
              hoveredNoteId={hoveredNoteId}
              onHover={onHover}
              sourceLine={sourceLines[row.rowIndex]}
            />
          ))}
        </svg>
      )}
    </div>
  );
});

export default AlignedStaffRenderer;
