"use client";

import { useMemo, useRef, useImperativeHandle, forwardRef } from "react";
import { ScoreAST, Note, isNote, NoteOrRest } from "@/lib/music-engine/ast/types";
import {
  computeScoreLayout,
  DEFAULT_MEASURES_PER_ROW,
  LEFT_MARGIN,
  STAFF_LINE_SPACE,
  NoteSlot,
} from "@/lib/music-engine/render/layout";
import { degreeToMidi, PITCH_NAMES_SHARP } from "@/lib/music-engine/parser/parser";

export interface AlignedStaffRendererRef {
  exportPng: () => Promise<string | null>;
  getSvgElement: () => SVGSVGElement | null;
}

export interface AlignedStaffRendererProps {
  score: ScoreAST;
  /** Measured jianpu panel content width in px. The SVG is emitted at exactly
   *  this width (±0px, no scrollbar). */
  width?: number;
  measuresPerRow?: number;
  /** Explicit measure-to-row groups copied verbatim from the jianpu layout.
   *  Used when `source` is omitted. */
  rowGroups?: number[][];
  /** Notation text. One staff row per non-empty line, same engine as jianpu.
   *  Bar lines and duration do not clear the staff. */
  source?: string;
  hoveredNoteId?: string | null;
  onHover?: (id: string | null) => void;
}

// Shared visual scale with the jianpu renderer.
const SPACE = STAFF_LINE_SPACE; // 11px per staff space
const HALF_SPACE = SPACE / 2;
// One staff row: staff height (4 spaces) + lyric band + paddings. Kept small
// enough that one row (170px total) stays under 1.3x the jianpu panel height
// (172px) for the default 4-measure 4/4 example.
const STAFF_ROW_HEIGHT = 150;
const TOP_PAD = 20;
const STAFF_TOP_IN_ROW = 48; // y of the top staff line within a row
const LYRIC_Y_IN_ROW = STAFF_ROW_HEIGHT - 18;

// Diatonic index helper: C=0..B=6 per octave, middle C (C4) = 28.
const LETTER_INDEX: Record<string, number> = { C: 0, D: 1, E: 2, F: 3, G: 4, A: 5, B: 6 };
const E4_DIATONIC = 4 * 7 + LETTER_INDEX.E; // bottom staff line of treble clef

function pitchToDiatonic(note: Note, keyTonic: string, keyMode: "major" | "minor"):
  { diatonic: number; step: string; alter: number } {
  const midi = degreeToMidi(note.degree, note.octave, { tonic: keyTonic, mode: keyMode });
  const octave = Math.floor(midi / 12) - 1;
  const pc = ((midi % 12) + 12) % 12;
  const name = PITCH_NAMES_SHARP[pc];
  const step = name[0];
  const alter = name.length > 1 ? (name[1] === "#" ? 1 : -1) : 0;
  const diatonic = octave * 7 + (LETTER_INDEX[step] ?? 0);
  return { diatonic, step, alter };
}

function pitchNameAndOctave(midi: number): { step: string; octave: number } {
  const octave = Math.floor(midi / 12) - 1;
  const pc = ((midi % 12) + 12) % 12;
  return { step: PITCH_NAMES_SHARP[pc][0], octave };
}

// Key signature accidentals (order of sharps/flats) for display.
const SHARP_ORDER = ["F", "C", "G", "D", "A", "E", "B"];
const FLAT_ORDER = ["B", "E", "A", "D", "G", "C", "F"];
const KEY_FIFTHS: Record<string, number> = {
  C: 0, G: 1, D: 2, A: 3, E: 4, B: 5, "F#": 6, "C#": 7,
  F: -1, Bb: -2, Eb: -3, Ab: -4, Db: -5, Gb: -6, Cb: -7,
};

function keySignatureAccidentals(tonic: string): { step: string; y: number }[] {
  const fifths = KEY_FIFTHS[tonic] ?? 0;
  const order = fifths >= 0 ? SHARP_ORDER : FLAT_ORDER;
  const count = Math.abs(fifths);
  // Diatonic staff positions (relative to E4 = bottom line) for each letter
  // inside the treble staff, single octave.
  const letterDiatonic: Record<string, number> = { F: 33, C: 35, G: 34, D: 36, A: 30, E: 32, B: 31 };
  return order.slice(0, count).map((step, i) => {
    const base = letterDiatonic[step];
    const d = fifths >= 0 ? base : base - 1;
    return { step, y: d };
  }).map(({ step, y }, i) => ({ step, y, x: i } as never)).map(({ step, y }) => ({ step, y }));
}

const AlignedStaffRenderer = forwardRef<AlignedStaffRendererRef, AlignedStaffRendererProps>(
  function AlignedStaffRendererInner(
    { score, width = 720, measuresPerRow, rowGroups, source, hoveredNoteId: _hoveredNoteId, onHover },
    ref
  ) {
    const svgRef = useRef<SVGSVGElement>(null);

    useImperativeHandle(ref, () => ({
      getSvgElement: () => svgRef.current,
      exportPng: async () => {
        const svg = svgRef.current;
        if (!svg) return null;
        const serializer = new XMLSerializer();
        const svgString = serializer.serializeToString(svg);
        const svgBlob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
        const url = URL.createObjectURL(svgBlob);
        const img = new Image();
        const scale = 2;
        return new Promise<string | null>((resolve) => {
          img.onload = () => {
            const canvas = document.createElement("canvas");
            canvas.width = Math.max(1, Math.floor(svg.clientWidth * scale));
            canvas.height = Math.max(1, Math.floor(svg.clientHeight * scale));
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

    const sourceLines = useMemo(() => {
      if (typeof source !== "string") return [] as string[];
      return source
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter((line) => line.length > 0);
    }, [source]);
    const hasMeasures = Boolean(score.measures && score.measures.length > 0);
    const drawable = hasMeasures || sourceLines.length > 0;

    // Shared layout engine: the same computeScoreLayout the jianpu panel uses,
    // so measure widths, slot x positions and row grouping are pixel-identical.
    // When source is set, each non-empty line is one row even if it contains |.
    const layout = useMemo(() => {
      if (!drawable) return null;
      const perRow = Math.max(1, Math.floor(measuresPerRow || DEFAULT_MEASURES_PER_ROW));
      return computeScoreLayout(
        score,
        Math.max(1, width),
        false,
        rowGroups ?? perRow,
        sourceLines.length > 0 ? source : undefined
      );
    }, [score, width, measuresPerRow, rowGroups, source, sourceLines, drawable]);

    const svgHeight = layout && layout.rows.length > 0 ? layout.rows.length * STAFF_ROW_HEIGHT + TOP_PAD : STAFF_ROW_HEIGHT + TOP_PAD;
    const fifths = KEY_FIFTHS[score.keySignature?.tonic ?? "C"] ?? 0;

    if (!drawable || !layout || layout.rows.length === 0) {
      return (
        <div
          style={{ width: "100%", maxWidth: "100%", minWidth: 0 }}
          className="bg-white rounded-lg border border-outline-variant/20"
          data-testid="staff-aligned"
        />
      );
    }

    return (
      <svg
        ref={svgRef}
        width={Math.max(1, width)}
        height={svgHeight}
        viewBox={`0 0 ${Math.max(1, width)} ${svgHeight}`}
        className="bg-white rounded-lg border border-outline-variant/20 block w-full max-w-full min-w-0"
        style={{ width: "100%", maxWidth: "100%", minWidth: 0, height: svgHeight, minHeight: 96, display: "block", background: "#ffffff" }}
        preserveAspectRatio="xMidYMin meet"
        data-testid="staff-aligned"
      >
        {layout.rows.map((row, rowIndex) => (
          <g
            key={rowIndex}
            transform={`translate(${LEFT_MARGIN}, ${TOP_PAD + rowIndex * STAFF_ROW_HEIGHT})`}
          >
            {/* Five staff lines across the full row width (same width as the
                jianpu row baseline). Always present, even when a measure is
                empty or the line is only bar lines. */}
            <g data-testid="staff-lines">
              {[0, 1, 2, 3, 4].map((i) => (
                <line
                  key={`line-${i}`}
                  x1={0}
                  y1={STAFF_TOP_IN_ROW + i * SPACE}
                  x2={Math.max(row.width, 1)}
                  y2={STAFF_TOP_IN_ROW + i * SPACE}
                  stroke="#1F2937"
                  strokeWidth={1.5}
                />
              ))}
            </g>

            {/* Stylized G-clef inside the left margin (no x-shift of the grid) */}
            <text
              x={-14}
              y={STAFF_TOP_IN_ROW + 3.4 * SPACE + 8}
              textAnchor="middle"
              style={{ fontSize: 34, fontFamily: "serif" }}
              className="fill-on-surface"
            >
              𝄞
            </text>

            {/* Time signature on the staff, immediately after the clef */}
            <g transform={`translate(14, 0)`} className="fill-on-surface">
              <text x={0} y={STAFF_TOP_IN_ROW + 1.6 * SPACE} textAnchor="middle" style={{ fontSize: 17, fontWeight: 700 }}>
                {score.timeSignature.numerator}
              </text>
              <text x={0} y={STAFF_TOP_IN_ROW + 3.4 * SPACE} textAnchor="middle" style={{ fontSize: 17, fontWeight: 700 }}>
                {score.timeSignature.denominator}
              </text>
            </g>

            {/* Key signature accidentals */}
            {keySignatureAccidentals(score.keySignature.tonic).map(({ step, y }, i) => (
              <text
                key={`ks-${i}`}
                x={30 + i * 9}
                y={STAFF_TOP_IN_ROW + (E4_DIATONIC - y) * HALF_SPACE + 4}
                textAnchor="middle"
                className="fill-on-surface"
                style={{ fontSize: 14 }}
              >
                {fifths >= 0 ? "♯" : "♭"}
              </text>
            ))}

            {/* Measures: barlines and notes on the exact jianpu x-grid */}
            {row.measures.map((measure, mIdx) => (
              <g key={mIdx} transform={`translate(${measure.offsetX}, 0)`}>
                {measure.notes.map((slot, index) => (
                  <StaffNote
                    key={`sn-${mIdx}-${index}`}
                    slot={slot}
                    x={slot.x}
                    centerY={STAFF_TOP_IN_ROW + 2 * SPACE}
                    lyricY={LYRIC_Y_IN_ROW}
                    keyTonic={score.keySignature.tonic}
                    keyMode={score.keySignature.mode}
                    onHover={onHover}
                  />
                ))}
                {/* Barline at the measure's right edge — exactly where the
                    jianpu renderer draws its barline */}
                <line
                  x1={measure.width}
                  y1={STAFF_TOP_IN_ROW}
                  x2={measure.width}
                  y2={STAFF_TOP_IN_ROW + 4 * SPACE}
                  stroke="#1F2937"
                  strokeWidth={2}
                />
                {mIdx === row.measures.length - 1 && rowIndex === layout.rows.length - 1 && (
                  <line
                    x1={measure.width + 4}
                    y1={STAFF_TOP_IN_ROW}
                    x2={measure.width + 4}
                    y2={STAFF_TOP_IN_ROW + 4 * SPACE}
                    stroke="#1F2937"
                    strokeWidth={4}
                  />
                )}
              </g>
            ))}
          </g>
        ))}
      </svg>
    );
  }
);

interface StaffNoteProps {
  slot: NoteSlot;
  x: number;
  centerY: number;
  lyricY: number;
  keyTonic: string;
  keyMode: "major" | "minor";
  onHover?: (id: string | null) => void;
}

function StaffNote({ slot, x, centerY, lyricY, keyTonic, keyMode, onHover }: StaffNoteProps) {
  if (!isNote(slot.item)) {
    // Rest: whole/half hangs or sits on the middle line; shorter rests get a
    // small squiggle placeholder.
    const type = slot.item.duration?.type;
    if (type === "whole") {
      return <rect x={x - 8} y={centerY - SPACE - 5} width={16} height={5} className="fill-on-surface" />;
    }
    if (type === "half") {
      return <rect x={x - 8} y={centerY - SPACE} width={16} height={5} className="fill-on-surface" />;
    }
    return (
      <path
        d={`M ${x - 3} ${centerY - 10} q 8 8 -2 14 q 8 4 3 12`}
        fill="none"
        stroke="#1F2937"
        strokeWidth={2}
      />
    );
  }

  const note = slot.item;
  let diatonic = E4_DIATONIC;
  try {
    const resolved = pitchToDiatonic(note, keyTonic, keyMode).diatonic;
    if (Number.isFinite(resolved)) diatonic = resolved;
  } catch {
    diatonic = E4_DIATONIC;
  }
  const y = centerY + (E4_DIATONIC - diatonic) * HALF_SPACE;
  const isWhole = note.duration?.type === "whole";
  const isHalf = note.duration?.type === "half";
  const isEighth = note.duration?.type === "eighth";
  const isSixteenth = note.duration?.type === "sixteenth";
  const stemUp = y > centerY;
  const stemX = x + 6;
  const stemY2 = stemUp ? y - 3.2 * SPACE : y + 3.2 * SPACE;
  const noteId = isNote(note)
    ? `${note.degree}:${note.octave}:${note.accidental || ""}:${note.duration?.type ?? "quarter"}:${note.duration?.dotted ? 1 : 0}`
    : null;
  const handleEnter = () => noteId && onHover?.(noteId);
  const handleLeave = () => onHover?.(null);

  return (
    <g onMouseEnter={handleEnter} onMouseLeave={handleLeave} className={onHover ? "cursor-pointer" : undefined}>
      {/* Accidental printed before the notehead when user-marked */}
      {note.accidental === "#" && (
        <text x={x - 12} y={y + 5} textAnchor="middle" className="fill-on-surface" style={{ fontSize: 15 }}>♯</text>
      )}
      {note.accidental === "b" && (
        <text x={x - 12} y={y + 5} textAnchor="middle" className="fill-on-surface" style={{ fontSize: 15 }}>♭</text>
      )}

      {/* Notehead: solid for quarter and shorter, open for half/whole */}
      <ellipse
        cx={x}
        cy={y}
        rx={isWhole ? 7.5 : 6.5}
        ry={isWhole ? 4.5 : 4}
        transform={`rotate(-18 ${x} ${y})`}
        className={isWhole || isHalf ? "fill-white stroke-on-surface" : "fill-on-surface"}
        strokeWidth={isWhole || isHalf ? 1.6 : 0}
      />

      {/* Stem (none for whole notes) */}
      {!isWhole && <line x1={stemX} y1={y} x2={stemX} y2={stemY2} stroke="#1F2937" strokeWidth={1.5} />}

      {/* Flags for eighth / sixteenth */}
      {isEighth && (
        <path
          d={stemUp ? `M ${stemX} ${stemY2} q 9 4 7 13` : `M ${stemX} ${stemY2} q 9 -4 7 -13`}
          fill="none"
          stroke="#1F2937"
          strokeWidth={2}
        />
      )}
      {isSixteenth && (
        <g>
          <path d={stemUp ? `M ${stemX} ${stemY2} q 9 4 7 12` : `M ${stemX} ${stemY2} q 9 -4 7 -12`} fill="none" stroke="#1F2937" strokeWidth={2} />
          <path d={stemUp ? `M ${stemX} ${stemY2 + 7} q 9 4 7 12` : `M ${stemX} ${stemY2 - 7} q 9 -4 7 -12`} fill="none" stroke="#1F2937" strokeWidth={2} />
        </g>
      )}

      {/* Augmentation dot */}
      {note.duration?.dotted && <circle cx={x + 12} cy={y - HALF_SPACE} r={2} className="fill-on-surface" />}

      {/* Ledger lines for notes outside the staff */}
      {(() => {
        const lines: number[] = [];
        const top = E4_DIATONIC + 8;
        const bottom = E4_DIATONIC;
        if (diatonic > top) {
          for (let d = top + 1; d <= diatonic; d += 2) lines.push(d);
        } else if (diatonic < bottom) {
          for (let d = bottom - 1; d >= diatonic; d -= 2) lines.push(d);
        }
        return lines.map((d) => (
          <line
            key={`ledger-${d}`}
            x1={x - 11}
            x2={x + 11}
            y1={centerY + (E4_DIATONIC - d) * HALF_SPACE}
            y2={centerY + (E4_DIATONIC - d) * HALF_SPACE}
            stroke="#1F2937"
            strokeWidth={1}
          />
        ));
      })()}

      {/* Lyric, centered on the same x as the jianpu note */}
      {note.lyric && (
        <text x={x} y={lyricY} textAnchor="middle" className="fill-secondary" style={{ fontSize: 13 }}>
          {note.lyric}
        </text>
      )}
    </g>
  );
}

export default AlignedStaffRenderer;
