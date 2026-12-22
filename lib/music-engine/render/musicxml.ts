import {
  ScoreAST,
  Note,
  NoteOrRest,
  isNote,
  DurationType,
  KeySignature,
  TimeSignature,
  durationToQuarterValue,
} from "@/lib/music-engine/ast/types";
import { degreeToMidi, PITCH_NAMES_SHARP } from "@/lib/music-engine/parser/parser";
import {
  computeRowAssignments,
  DEFAULT_MEASURES_PER_ROW,
  STAFF_PX_PER_TENTH,
  nonEmptySourceLines,
  sourceLineRowGroups,
} from "@/lib/music-engine/render/layout";

// MusicXML <measure width> is expressed in tenths of a staff space, and OSMD
// reads each tenth with its own sampling unit (10px at zoom=1). The previous
// conversion divided by STAFF_LINE_SPACE/10 (≈1.1px per tenth), which shrank
// every emitted width by ~9x relative to OSMD's scale and broke the intended
// proportions inside each system. OSMD stretches each system (after our
// new-system breaks, DEFAULT_MEASURES_PER_ROW measures per system) to fill the
// container, so what matters is that the emitted tenths keep the same ratios
// as computeScoreLayout's pixel widths: dividing by STAFF_PX_PER_TENTH (=10)
// does exactly that, and the resulting system width matches the jianpu
// innerWidth (width - LEFT_MARGIN - RIGHT_MARGIN).
const PX_PER_TENTH = STAFF_PX_PER_TENTH;

const DURATION_MAP: Record<DurationType, { type: string; duration: number }> = {
  whole: { type: "whole", duration: 16 },
  half: { type: "half", duration: 8 },
  quarter: { type: "quarter", duration: 4 },
  eighth: { type: "eighth", duration: 2 },
  sixteenth: { type: "16th", duration: 1 },
};


function pitchNameAndOctave(midi: number): { step: string; alter: number; octave: number } {
  const octave = Math.floor(midi / 12) - 1;
  const pc = ((midi % 12) + 12) % 12;
  const name = PITCH_NAMES_SHARP[pc];
  let step = name[0];
  let alter = 0;
  if (name.length > 1) {
    alter = name[1] === "#" ? 1 : -1;
  }
  return { step, alter, octave };
}

function keyToFifths(key: KeySignature): number {
  const map: Record<string, number> = {
    C: 0,
    G: 1,
    D: 2,
    A: 3,
    E: 4,
    B: 5,
    "F#": 6,
    "C#": 7,
    F: -1,
    Bb: -2,
    Eb: -3,
    Ab: -4,
    Db: -5,
    Gb: -6,
    Cb: -7,
  };
  return map[key.tonic] ?? 0;
}

/**
 * Per-row measure assignment as produced by computeScoreLayout's
 * computeRowAssignments (e.g. [[0,1,2,3],[4,5,6,7]]): each inner array is the
 * ordered list of measure indices belonging to one system/row.
 */
export type RowAssignments = number[][];

/**
 * Generate MusicXML with system breaks that mirror the jianpu layout's row
 * distribution. Pass `rowAssignments` (from computeRowAssignments, as used by
 * computeScoreLayout) so OSMD renders exactly the same measures per system as
 * the jianpu SVG. When omitted, the original computeRowAssignments-based
 * behavior is preserved.
 *
 * Input-line breaks use sourceLineRowGroups: one group per non-empty line.
 * Pass `source`, or those groups, so each input line is one system. Bar lines
 * do not omit measures or notes. generateMusicXMLPerLine uses the same groups
 * and does not add a second break algorithm.
 */
export function generateMusicXML(
  score: ScoreAST,
  measureWidths?: number[],
  measuresPerRow: number | RowAssignments = DEFAULT_MEASURES_PER_ROW,
  source?: string
): string {
  const divisions = 4;
  const measureCount = score.measures?.length ?? 0;
  const fromSource =
    typeof source === "string" && source.trim().length > 0
      ? sourceLineRowGroups(source, measureCount)
      : null;
  const rowAssignments: number[][] =
    fromSource && fromSource.length > 0
      ? fromSource
      : Array.isArray(measuresPerRow)
        ? measuresPerRow
        : computeRowAssignments(measureCount, measuresPerRow);
  const rowStarts = new Set(
    rowAssignments
      .slice(1)
      .map((row) => row.find((index) => typeof index === "number"))
      .filter((index): index is number => typeof index === "number" && index > 0)
  );
  const parts = (score.measures ?? []).map((measure, mIdx) => {
    const notesXml = measureNotesXml(measure?.notes ?? [], mIdx, score, divisions);
    const measureWidth = measureWidths?.[mIdx];
    // Convert px to MusicXML tenths (divide by the px-per-tenth scale) so
    // OSMD honors the proportional widths instead of wrapping every measure.
    const widthAttr =
      measureWidth !== undefined && Number.isFinite(measureWidth) && measureWidth > 0
        ? ` width="${(measureWidth / PX_PER_TENTH).toFixed(1)}"`
        : "";
    // Emit the system break as a standalone <print new-system="yes"/> element
    // on its own line before <attributes>: this is the canonical MusicXML
    // form OSMD reads reliably, forcing a new system exactly at each jianpu
    // row's first measure while keeping the whole score one continuous
    // MusicXML stream (never sliced per row, never a <print new-page/>).
    const systemBreak = rowStarts.has(mIdx) ? "\n      <print new-system=\"yes\"/>" : "";
    return `    <measure number="${mIdx + 1}"${widthAttr}>${systemBreak}
      <attributes>
        <divisions>${divisions}</divisions>
        ${mIdx === 0 ? timeSignatureToXml(score.timeSignature) : ""}
        ${mIdx === 0 ? keySignatureToXml(score.keySignature) : ""}
        ${mIdx === 0 ? clefToXml() : ""}
      </attributes>
      ${notesXml}
    </measure>`;
  });

  // Deliberately emit no <work>/<movement-title>/credit elements: OSMD would
  // reserve a title band at the top of the engraving even when the title is
  // not drawn, leaving a large blank strip above the first system.
  return `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE score-partwise PUBLIC "-//Recordare//DTD MusicXML 4.0 Partwise//EN" "http://www.musicxml.org/dtds/partwise.dtd">
<score-partwise version="4.0">
  <part-list>
    <score-part id="P1">
      <part-name></part-name>
    </score-part>
  </part-list>
  <part id="P1">
${parts.join("\n")}
  </part>
</score-partwise>`;
}

export interface LineScore {
  /** 0-based index among non-empty source lines. */
  lineIndex: number;
  /** Trimmed text of that non-empty source line. */
  sourceLine: string;
  /**
   * Parent score.measures indexes this line drew notes from, first-seen order.
   * A measure the parser merged across a newline can appear on more than one line.
   */
  measureIndices: number[];
  /** Already-parsed measures and lyrics for this line only. */
  score: ScoreAST;
}

export interface LineMusicXMLDocument extends LineScore {
  /** Self-contained MusicXML for this line. No new-system breaks. */
  musicXml: string;
}

function lineScore(
  score: ScoreAST,
  lineIndex: number,
  sourceLine: string,
  measureIndices: number[],
  measures: { index: number; notes: NoteOrRest[] }[]
): LineScore {
  return {
    lineIndex,
    sourceLine,
    measureIndices,
    score: {
      metadata: { ...score.metadata },
      keySignature: { ...score.keySignature },
      timeSignature: { ...score.timeSignature },
      tempo: score.tempo,
      measures,
    },
  };
}

/**
 * Stable per-line score list for an already-parsed song. One entry per
 * non-empty source line, in order; empty lines are omitted and do not add a
 * score. Measures are the parser's own measures, sliced by sourceLineRowGroups,
 * so a bar line cannot drop notes or collapse every line into one empty staff.
 * Notation is not re-parsed.
 */
export function splitScoreBySourceLines(score: ScoreAST, source: string): LineScore[] {
  const lines = nonEmptySourceLines(source);
  if (lines.length === 0) return [];
  const groups = sourceLineRowGroups(source, score.measures?.length ?? 0);
  return lines.map((sourceLine, lineIndex) => {
    const measureIndices = groups[lineIndex] ?? [];
    return lineScore(
      score,
      lineIndex,
      sourceLine,
      measureIndices,
      measureIndices.map((globalIndex, index) => ({
        index,
        notes: (score.measures[globalIndex]?.notes ?? []).map((item) => ({
          ...item,
          duration: { ...item.duration },
        })),
      }))
    );
  });
}

function singleSystemMusicXML(score: ScoreAST, measureWidths?: number[]): string {
  // One system covering every measure of this line. The line split already
  // happened, so this document must not add another break. A line closed by
  // bar lines with no notes still gets a rest measure so OSMD draws a staff.
  const measures =
    score.measures && score.measures.length > 0
      ? score.measures
      : [{ index: 0, notes: [] as NoteOrRest[] }];
  return generateMusicXML(
    { ...score, measures },
    measureWidths,
    Math.max(1, measures.length)
  );
}

/**
 * Stable per-line render list the UI can engrave without re-parsing: one
 * self-contained MusicXML document per non-empty source line, plus that
 * line's already-parsed measures and lyrics. Empty lines do not add a document.
 */
export function lineMusicXMLDocuments(
  score: ScoreAST,
  source: string,
  measureWidthsByLine?: Array<number[] | undefined>
): LineMusicXMLDocument[] {
  return splitScoreBySourceLines(score, source).map((line, index) => ({
    ...line,
    musicXml: singleSystemMusicXML(line.score, measureWidthsByLine?.[index]),
  }));
}

/**
 * Render API: exactly N MusicXML documents for a score whose source has N
 * non-empty lines. Document i contains only source line i's measures and
 * their lyrics. Empty lines are omitted. No new-system / rowGroups hints.
 */
export function generateMusicXMLPerLine(
  score: ScoreAST,
  source: string,
  measureWidthsByLine?: Array<number[] | undefined>
): string[] {
  return lineMusicXMLDocuments(score, source, measureWidthsByLine).map((doc) => doc.musicXml);
}

function timeSignatureToXml(ts: TimeSignature): string {
  return `      <time>
        <beats>${ts.numerator}</beats>
        <beat-type>${ts.denominator}</beat-type>
      </time>`;
}

function keySignatureToXml(key: KeySignature): string {
  return `      <key>
        <fifths>${keyToFifths(key)}</fifths>
        <mode>${key.mode}</mode>
      </key>`;
}

function clefToXml(): string {
  return `      <clef>
        <sign>G</sign>
        <line>2</line>
      </clef>`;
}

function asDurationType(value: string | undefined): DurationType {
  if (
    value === "whole" ||
    value === "half" ||
    value === "quarter" ||
    value === "eighth" ||
    value === "sixteenth"
  ) {
    return value;
  }
  return "quarter";
}

function resolvedDuration(
  noteOrRest: NoteOrRest,
  divisions: number
): { xmlType: string; duration: number; dotted: boolean } {
  const type = asDurationType(noteOrRest?.duration?.type);
  const dotted = Boolean(noteOrRest?.duration?.dotted);
  const quarters = (durationToQuarterValue[type] ?? 1) * (dotted ? 1.5 : 1);
  return {
    xmlType: DURATION_MAP[type].type,
    duration: Math.max(1, Math.round(quarters * divisions)),
    dotted,
  };
}

function restNoteXml(
  type: DurationType,
  divisions: number,
  measureRest = false,
  quarters?: number
): string {
  const resolved = resolvedDuration({ duration: { type } }, divisions);
  const duration =
    quarters === undefined ? resolved.duration : Math.max(1, Math.round(quarters * divisions));
  const restTag = measureRest ? `<rest measure="yes"/>` : `<rest/>`;
  return `      <note>
        ${restTag}
        <duration>${duration}</duration>
        <voice>1</voice>
        <type>${resolved.xmlType}</type>
      </note>`;
}

function quartersPerMeasure(time: TimeSignature | undefined): number {
  const numerator = time?.numerator || 4;
  const denominator = time?.denominator || 4;
  return (numerator / denominator) * 4;
}

function paddingRestXml(gapQuarters: number, divisions: number): string {
  const steps: { type: DurationType; quarters: number }[] = [
    { type: "whole", quarters: 4 },
    { type: "half", quarters: 2 },
    { type: "quarter", quarters: 1 },
    { type: "eighth", quarters: 0.5 },
    { type: "sixteenth", quarters: 0.25 },
  ];
  let left = gapQuarters;
  const parts: string[] = [];
  for (const step of steps) {
    while (left + 1e-6 >= step.quarters) {
      parts.push(restNoteXml(step.type, divisions));
      left -= step.quarters;
    }
  }
  return parts.join("\n");
}

function measureNotesXml(
  notes: NoteOrRest[],
  measureIndex: number,
  score: ScoreAST,
  divisions: number
): string {
  const list = notes ?? [];
  const expected = quartersPerMeasure(score.timeSignature);
  if (list.length === 0) {
    return restNoteXml("whole", divisions, true, expected);
  }
  const body = list
    .map((note, noteIndex) => noteToXml(note, measureIndex, noteIndex, score, divisions))
    .join("\n");
  const used = list.reduce((sum, note) => {
    const type = asDurationType(note?.duration?.type);
    const dotted = Boolean(note?.duration?.dotted);
    return sum + (durationToQuarterValue[type] ?? 1) * (dotted ? 1.5 : 1);
  }, 0);
  if (expected - used > 0.001) {
    const pad = paddingRestXml(expected - used, divisions);
    return pad ? `${body}\n${pad}` : body;
  }
  return body;
}

function noteToXml(
  noteOrRest: NoteOrRest,
  measureIndex: number,
  noteIndex: number,
  score: ScoreAST,
  divisions: number
): string {
  if (!isNote(noteOrRest)) {
    const resolved = resolvedDuration(noteOrRest, divisions);
    const dotted = resolved.dotted ? `<dot/>` : "";
    return `      <note>
        <rest/>
        <duration>${resolved.duration}</duration>
        <voice>1</voice>
        <type>${resolved.xmlType}</type>
        ${dotted}
      </note>`;
  }

  const note = noteOrRest as Note;
  if (typeof note.degree !== "number" || note.degree < 1 || note.degree > 7) {
    return restNoteXml("quarter", divisions);
  }
  const key = score.keySignature ?? { tonic: "C", mode: "major" };
  const midi = degreeToMidi(note.degree, note.octave || 0, key);
  if (!Number.isFinite(midi)) {
    return restNoteXml("quarter", divisions);
  }
  const { step, alter, octave } = pitchNameAndOctave(midi);
  const resolved = resolvedDuration(note, divisions);
  const duration = resolved.duration;
  const dur = { type: resolved.xmlType };
  const dotted = resolved.dotted ? `<dot/>` : "";
  const alterXml = alter !== 0 ? `<alter>${alter}</alter>` : "";
  const accidentalXml = note.accidental === "#"
    ? `<accidental>sharp</accidental>`
    : note.accidental === "b"
      ? `<accidental>flat</accidental>`
      : "";
  const lyricXml = note.lyric
    ? `<lyric number="1">
          <text>${escapeXml(note.lyric)}</text>
        </lyric>`
    : "";

  return `      <note>
        <pitch>
          <step>${step}</step>
          ${alterXml}
          <octave>${octave}</octave>
        </pitch>
        <duration>${duration}</duration>
        <voice>1</voice>
        <type>${dur.type}</type>
        ${dotted}
        ${accidentalXml}
        ${lyricXml}
      </note>`;
}

function escapeXml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}
