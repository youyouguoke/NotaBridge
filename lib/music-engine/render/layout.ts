import { NoteOrRest, Measure, isNote, durationToQuarterValue, ScoreAST, RowGroups } from "@/lib/music-engine/ast/types";

export const ROW_HEIGHT = 120;
export const TOP_MARGIN = 20;
export const LEFT_MARGIN = 24;
export const RIGHT_MARGIN = 24;
export const DEFAULT_MEASURES_PER_ROW = 4;
export const FONT_SIZE = 22;
export const LYRIC_FONT_SIZE = 14;
export const TITLE_HEIGHT = 0; // page-level heading replaces SVG title
export const HEADER_INFO_HEIGHT = 24; // key/time/tempo line
export const STAFF_LINE_SPACE = 11; // shared visual scale
// MusicXML <measure width> is read by OSMD in tenths of a staff space, where
// OSMD's own sampling unit at zoom=1 is 10px (its SamplingUnit default). This
// is independent of the jianpu visual scale above: OSMD stretches each system
// to fill the container, so only the proportions of the emitted widths matter.
// Converting layout pixels with this factor reproduces computeScoreLayout's
// measure proportions exactly inside OSMD's engraving.
export const STAFF_PX_PER_TENTH = 10;
export const STAFF_SCALE = 1.15;
export const CLEF_WIDTH = 92 * STAFF_SCALE; // reserve horizontal space for treble clef

export interface NoteSlot {
  item: NoteOrRest;
  /** Rhythmic center, relative to the measure origin. */
  x: number;
  duration: number;
  /** Absolute SVG x of the jianpu digit. Staff noteheads must use this. */
  glyphX: number;
}

export interface MeasureLayout {
  measureIndex: number;
  notes: NoteSlot[];
  duration: number;
  width: number;
  offsetX: number;
  /** Absolute SVG x of this measure's left barline (jianpu column). */
  leftBarlineX: number;
  /** Absolute SVG x of this measure's right barline (jianpu column). */
  barlineX: number;
}

export interface RowLayout {
  measureIndices: number[];
  measures: MeasureLayout[];
  width: number;
  height: number;
  /**
   * Jianpu barline columns in order: row start, then each measure's right
   * barline. A two-measure row is [left, mid, right].
   */
  barlineXs: number[];
}

export interface ScoreLayout {
  rows: RowLayout[];
  width: number;
  height: number;
  innerWidth: number;
  beatWidth: number;
  clefOffset: number;
  /**
   * Shared Staff/Compare grid from this same pass. Do not lay out again.
   */
  columnGrid: JianpuColumnGrid;
}

export interface JianpuColumnNote {
  rowIndex: number;
  measureIndex: number;
  noteIndex: number;
  /** Index of this glyph within the row, left to right. */
  column: number;
  item: NoteOrRest;
  /** Absolute x of the matching jianpu digit or rest mark. */
  x: number;
  duration: number;
  kind: "note" | "rest";
}

export interface JianpuColumnRow {
  rowIndex: number;
  measureIndices: number[];
  /** Left-to-right jianpu barline x, including the row's left and right edges. */
  barlineXs: number[];
  left: number;
  mid: number;
  right: number;
  notes: JianpuColumnNote[];
  /** Same row origin JianpuRenderer translates by. */
  y: number;
}

export interface StaffColumnEvent {
  type: "barline" | "note" | "rest";
  role?: "left" | "mid" | "right" | "interior";
  rowIndex: number;
  column: number;
  measureIndex: number;
  noteIndex: number | null;
  /** Jianpu column x. Not an OSMD or MusicXML x. */
  x: number;
  duration?: number;
  item?: NoteOrRest;
}

/**
 * Shared row/column grid for Staff and Compare. Every x is taken from the
 * jianpu glyph or barline in the same SVG user space as JianpuRenderer.
 */
export interface JianpuColumnGrid {
  rows: JianpuColumnRow[];
  /** Per-row left/mid/right barline x taken from the jianpu columns. */
  barlines: { left: number; mid: number; right: number }[];
  /** Staff notes, rests, and barlines mapped onto those jianpu x values. */
  events: StaffColumnEvent[];
  width: number;
  height: number;
  innerWidth: number;
  beatWidth: number;
  leftMargin: number;
  rightMargin: number;
}

function barlineRole(
  index: number,
  count: number
): "left" | "mid" | "right" | "interior" {
  if (index <= 0) return "left";
  if (index >= count - 1) return "right";
  if (count === 3 || index === Math.floor((count - 1) / 2)) return "mid";
  return "interior";
}

/** Digit shift used by JianpuRenderer, relative to the measure origin. */
export function jianpuGlyphOffset(
  centerX: number,
  duration: number,
  beatWidth: number
): number {
  return duration > 1 ? centerX - ((duration - 1) * beatWidth) / 2 : centerX;
}

function buildJianpuColumnGrid(
  rowLayouts: RowLayout[],
  width: number,
  innerWidth: number,
  beatWidth: number
): JianpuColumnGrid {
  const rows: JianpuColumnRow[] = rowLayouts.map((row, rowIndex) => {
    const barlineXs = row.barlineXs.slice();
    const left = barlineXs[0] ?? LEFT_MARGIN;
    const right = barlineXs[barlineXs.length - 1] ?? left;
    const mid =
      barlineXs.length >= 3
        ? barlineXs[Math.floor((barlineXs.length - 1) / 2)]
        : (barlineXs[1] ?? left);
    const notes: JianpuColumnNote[] = [];
    let column = 0;
    for (const measure of row.measures) {
      for (let noteIndex = 0; noteIndex < measure.notes.length; noteIndex += 1) {
        const slot = measure.notes[noteIndex];
        notes.push({
          rowIndex,
          measureIndex: measure.measureIndex,
          noteIndex,
          column,
          item: slot.item,
          x: slot.glyphX,
          duration: slot.duration,
          kind: isNote(slot.item) ? "note" : "rest",
        });
        column += 1;
      }
    }
    return {
      rowIndex,
      measureIndices: row.measureIndices.slice(),
      barlineXs,
      left,
      mid,
      right,
      notes,
      y: HEADER_INFO_HEIGHT + rowIndex * ROW_HEIGHT,
    };
  });

  const events: StaffColumnEvent[] = [];
  for (const row of rows) {
    row.barlineXs.forEach((x, column) => {
      const measureIndex =
        column === 0
          ? (row.measureIndices[0] ?? -1)
          : (row.measureIndices[column - 1] ??
            row.measureIndices[row.measureIndices.length - 1] ??
            -1);
      events.push({
        type: "barline",
        role: barlineRole(column, row.barlineXs.length),
        rowIndex: row.rowIndex,
        column,
        measureIndex,
        noteIndex: null,
        x,
      });
    });
    for (const note of row.notes) {
      events.push({
        type: note.kind,
        rowIndex: note.rowIndex,
        column: note.column,
        measureIndex: note.measureIndex,
        noteIndex: note.noteIndex,
        x: note.x,
        duration: note.duration,
        item: note.item,
      });
    }
  }

  return {
    rows,
    barlines: rows.map((row) => ({
      left: row.left,
      mid: row.mid,
      right: row.right,
    })),
    events,
    width,
    height: rowLayouts.length * ROW_HEIGHT + TOP_MARGIN + HEADER_INFO_HEIGHT + 8,
    innerWidth,
    beatWidth,
    leftMargin: LEFT_MARGIN,
    rightMargin: RIGHT_MARGIN,
  };
}

/**
 * One shared row/column grid for Staff and Compare, from a single
 * computeScoreLayout pass. Each note x is the matching jianpu digit and
 * each barline x is the matching jianpu barline, not an OSMD or MusicXML
 * measure position. Callers that already have a ScoreLayout must read
 * columnGrid instead of laying the score out again.
 */
export function computeJianpuColumnGrid(
  score: ScoreAST,
  width: number,
  source?: string,
  measuresPerRow: number | RowGroups = DEFAULT_MEASURES_PER_ROW
): JianpuColumnGrid {
  return computeScoreLayout(score, width, false, measuresPerRow, source).columnGrid;
}

export function noteDuration(note: NoteOrRest): number {
  // A missing duration must not produce NaN positions or drop the note.
  const type = note.duration?.type;
  const base = type ? durationToQuarterValue[type] : 1;
  return base * (note.duration?.dotted ? 1.5 : 1);
}

export function measureDuration(notes: NoteOrRest[]): number {
  return notes.reduce((sum, n) => sum + noteDuration(n), 0);
}

export function beatsPerMeasure(time: { numerator: number; denominator: number }): number {
  // Convert the time signature to a quarter-note beat count.
  // 4/4 -> 4, 3/4 -> 3, 6/8 -> 3, 2/4 -> 2.
  return (time.numerator / time.denominator) * 4;
}

export function computeScoreLayout(
  score: ScoreAST,
  width: number,
  _hasClef = false,
  measuresPerRow: number | RowGroups = DEFAULT_MEASURES_PER_ROW,
  source?: string
): ScoreLayout {
  const innerWidth = Math.max(1, width - LEFT_MARGIN - RIGHT_MARGIN);
  // Single line-break algorithm. Explicit row groups are used as given.
  // When `source` is passed, each non-empty input line is one row, in order,
  // even if every line contains a bar line. Bar lines never collapse the
  // score into one row or drop a line.
  const measureCount = score.measures?.length ?? 0;
  const fromSource =
    typeof source === "string" && source.trim().length > 0
      ? sourceLineRowGroups(source, measureCount)
      : null;
  const rowGroups: RowGroups =
    fromSource && fromSource.length > 0
      ? fromSource
      : Array.isArray(measuresPerRow)
        ? measuresPerRow
        : computeRowAssignments(measureCount, measuresPerRow);
  // Both jianpu and staff must share this beat grid. Staff note and barline x
  // values are the jianpu digit and barline columns on columnGrid, not OSMD
  // or MusicXML measure layout. The clef stays in the left margin and does
  // not move those columns.
  const rowWidth = innerWidth;
  const beats = beatsPerMeasure(score.timeSignature);
  const maxMeasuresPerRow = Math.max(
    1,
    ...rowGroups.map((group) => Math.max(1, group.length))
  );
  const beatsPerRow = beats * maxMeasuresPerRow;
  const beatWidth = beatsPerRow > 0 ? rowWidth / beatsPerRow : 1;
  const measureWidth = beats * beatWidth;

  interface MeasureBlock {
    measureIndex: number;
    notes: NoteOrRest[];
    duration: number;
  }

  const rows: MeasureBlock[][] = rowGroups.map((measureIndices) =>
    measureIndices.map((measureIdx) => ({
      measureIndex: measureIdx,
      notes: (score.measures ?? [])[measureIdx]?.notes ?? [],
      duration: measureDuration((score.measures ?? [])[measureIdx]?.notes ?? []),
    }))
  );

  const rowLayouts: RowLayout[] = rows.map((row) => {
    const layouts = row.map((measure, mIdx) => {
      const offsetX = mIdx * measureWidth;
      const totalDuration = measure.duration;

      let elapsed = 0;
      const slots: NoteSlot[] = measure.notes.map((item) => {
        const d = noteDuration(item);
        // Rhythmic center keeps the shared beat grid. glyphX is the jianpu
        // digit; Staff and Compare place the notehead there, not at an
        // engraved x.
        const x = elapsed * beatWidth + (d / 2) * beatWidth;
        elapsed += d;
        const digitX = jianpuGlyphOffset(x, d, beatWidth);
        return {
          item,
          x,
          duration: d,
          glyphX: LEFT_MARGIN + offsetX + digitX,
        };
      });

      return {
        measureIndex: measure.measureIndex,
        notes: slots,
        duration: totalDuration,
        width: measureWidth,
        offsetX,
        leftBarlineX: LEFT_MARGIN + offsetX,
        barlineX: LEFT_MARGIN + offsetX + measureWidth,
      };
    });

    return {
      measureIndices: row.map((measure) => measure.measureIndex),
      measures: layouts,
      width: innerWidth,
      height: ROW_HEIGHT,
      barlineXs: [LEFT_MARGIN, ...layouts.map((measure) => measure.barlineX)],
    };
  });

  return {
    rows: rowLayouts,
    width,
    height: rows.length * ROW_HEIGHT + TOP_MARGIN + HEADER_INFO_HEIGHT + 8,
    innerWidth,
    beatWidth,
    clefOffset: _hasClef ? CLEF_WIDTH : 0,
    columnGrid: buildJianpuColumnGrid(rowLayouts, width, innerWidth, beatWidth),
  };
}

/**
 * Equal widths for `count` measures inside one system row. Both the jianpu
 * layout (which already divides the row evenly) and the staff MusicXML
 * exporter use this, so every measure in a row occupies the same content
 * width and the barlines sit at evenly spaced positions. The final measure
 * of a row gets exactly the same width as the others — it is never stretched.
 */
export function equalMeasureWidths(count: number): number[] {
  const n = Math.max(1, Math.floor(count || 0));
  return new Array(n).fill(1 / n);
}

/**
 * Shared measure-to-row assignment used by both the jianpu and staff
 * renderers so that a given measure always appears in the same row (and at
 * the same barline boundaries) in both notations.
 */
export function computeRowAssignments(
  measureCount: number,
  measuresPerRow = DEFAULT_MEASURES_PER_ROW
): number[][] {
  const perRow = Math.max(1, Math.floor(measuresPerRow || DEFAULT_MEASURES_PER_ROW));
  const rows: number[][] = [];
  for (let start = 0; start < measureCount; start += perRow) {
    const count = Math.min(perRow, measureCount - start);
    const row: number[] = [];
    for (let i = 0; i < count; i++) row.push(start + i);
    rows.push(row);
  }
  return rows;
}

function stripTornParens(part: string): string {
  if (part === "|" || part === "||") return part;
  let text = part;
  while (text.startsWith("(") && !text.endsWith(")")) text = text.slice(1);
  while (text.endsWith(")") && !text.startsWith("(")) text = text.slice(0, -1);
  return text;
}

// Same bar split as the parser, so a glued bar ("1|") closes a measure
// instead of hiding the bar and shifting every following line.
function splitBarlines(token: string): string[] {
  if (!token.includes("|")) return [token];
  const parts: string[] = [];
  let buf = "";
  for (let i = 0; i < token.length; i++) {
    if (token[i] !== "|") {
      buf += token[i];
      continue;
    }
    if (buf) {
      parts.push(buf);
      buf = "";
    }
    let bars = "|";
    while (i + 1 < token.length && token[i + 1] === "|") {
      bars += "|";
      i += 1;
    }
    let k = 0;
    while (k < bars.length) {
      if (k + 1 < bars.length) {
        parts.push("||");
        k += 2;
      } else {
        parts.push("|");
        k += 1;
      }
    }
  }
  if (buf) parts.push(buf);
  return parts.map(stripTornParens).filter((part) => part.length > 0);
}

/** Non-empty source lines, matching the parser's trim + filter. */
export function nonEmptySourceLines(source: string): string[] {
  return (source ?? "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

function measuresInSourceLine(line: string): number {
  let count = 0;
  let open = false;
  for (const raw of line.split(/\s+/)) {
    const token = raw.trim();
    if (!token) continue;
    for (const part of splitBarlines(token)) {
      if (part === "|" || part === "||") {
        count += 1;
        open = false;
      } else if (part.length > 0) {
        open = true;
      }
    }
  }
  if (open) count += 1;
  return count;
}

function assignMeasureIndices(counts: number[], measureCount: number): number[][] {
  if (counts.length === 0) return [];
  const adjusted = counts.map((count) => (count > 0 ? count : 0));
  const total = adjusted.reduce((sum, count) => sum + count, 0);
  if (total > measureCount) {
    let extra = total - measureCount;
    for (let i = adjusted.length - 1; i >= 0 && extra > 0; i--) {
      const drop = Math.min(adjusted[i], extra);
      adjusted[i] -= drop;
      extra -= drop;
    }
  } else if (total < measureCount) {
    adjusted[adjusted.length - 1] += measureCount - total;
  }
  const groups: number[][] = [];
  let cursor = 0;
  for (const count of adjusted) {
    const group: number[] = [];
    for (let i = 0; i < count && cursor < measureCount; i++) {
      group.push(cursor);
      cursor += 1;
    }
    groups.push(group);
  }
  while (groups.length > 0 && cursor < measureCount) {
    groups[groups.length - 1].push(cursor);
    cursor += 1;
  }
  return groups;
}

/**
 * The only line-break algorithm for jianpu, staff, and compare. One group per
 * non-empty source line, in order. Empty lines are ignored. Every parser
 * measure is kept; a bar line only chooses which line owns it.
 */
export function sourceLineRowGroups(source: string, measureCount: number): RowGroups {
  const lines = nonEmptySourceLines(source);
  if (lines.length === 0) return [];
  return assignMeasureIndices(
    lines.map(measuresInSourceLine),
    Math.max(0, measureCount || 0)
  );
}

export interface SourceLineScore {
  lineIndex: number;
  sourceLine: string;
  measureIndices: number[];
  score: ScoreAST;
}

/**
 * One parsed sub-score per non-empty source line, in order. Measure ownership
 * comes from sourceLineRowGroups, so this is the same line-break decision the
 * jianpu layout and the MusicXML exporter use. Each sub-score carries only
 * the measures its line owns; both staff renderers use it to engrave one
 * independently spaced system per input line with equal-width measures.
 */
export function splitScoreBySourceLines(
  score: ScoreAST,
  source: string
): SourceLineScore[] {
  const lines = nonEmptySourceLines(source);
  const groups = sourceLineRowGroups(source, score.measures?.length ?? 0);
  return lines.map((sourceLine, lineIndex) => {
    const measureIndices = groups[lineIndex] ?? [];
    const measures = measureIndices
      .map((idx) => (score.measures ?? [])[idx])
      .filter((measure): measure is Measure => measure != null);
    return {
      lineIndex,
      sourceLine,
      measureIndices,
      score: { ...score, measures },
    };
  });
}

/** Layout with one row per non-empty input line. Same groups as MusicXML. */
export function computeSourceLineLayout(
  score: ScoreAST,
  source: string,
  width: number,
  hasClef = false
): ScoreLayout {
  return computeScoreLayout(score, width, hasClef, DEFAULT_MEASURES_PER_ROW, source);
}
