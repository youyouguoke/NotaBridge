import {
  ScoreAST,
  Note,
  NoteOrRest,
  isNote,
  DurationType,
  KeySignature,
  TimeSignature,
} from "@/lib/music-engine/ast/types";
import { degreeToMidi, PITCH_NAMES_SHARP } from "@/lib/music-engine/parser/parser";
import {
  computeRowAssignments,
  DEFAULT_MEASURES_PER_ROW,
  STAFF_PX_PER_TENTH,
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
 * Do not use new-system / rowGroups as the line-break mechanism for input
 * lines. generateMusicXMLPerLine returns one document per non-empty source
 * line and does not emit those hints.
 */
export function generateMusicXML(
  score: ScoreAST,
  measureWidths?: number[],
  measuresPerRow: number | RowAssignments = DEFAULT_MEASURES_PER_ROW
): string {
  const divisions = 4;
  const rowAssignments: number[][] = Array.isArray(measuresPerRow)
    ? measuresPerRow
    : computeRowAssignments(score.measures.length, measuresPerRow);
  const rowStarts = new Set(
    rowAssignments.slice(1).map((row) => row[0])
  );
  const parts = score.measures.map((measure, mIdx) => {
    const notesXml = measure.notes.map((n, nIdx) => noteToXml(n, mIdx, nIdx, score, divisions)).join("\n");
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

interface TaggedToken {
  lineIndex: number;
  token: string;
}

function isBarToken(token: string): boolean {
  return token === "|" || token === "||";
}

/**
 * Mirror parser tokenize bar/note boundaries and tag each token with the
 * non-empty source line it came from. Does not parse pitches. Empty lines
 * are omitted, matching the parser's trim + filter(Boolean) split.
 */
function tokenizeSourceLines(source: string): { lines: string[]; tokens: TaggedToken[] } {
  const lines: string[] = [];
  const rawTokens: TaggedToken[] = [];
  for (const raw of (source ?? "").split(/\n/)) {
    const line = raw.trim();
    if (!line) continue;
    const lineIndex = lines.length;
    lines.push(line);
    for (const token of line.split(/\s+/)) {
      if (!token) continue;
      rawTokens.push({ lineIndex, token });
    }
  }

  const collapsed: TaggedToken[] = [];
  for (const item of rawTokens) {
    if (/^-+$/.test(item.token) && collapsed.length > 0) {
      const prev = collapsed[collapsed.length - 1];
      if (!/^\|/.test(prev.token) && !/^-+$/.test(prev.token)) {
        prev.token += item.token;
        continue;
      }
    }
    collapsed.push({ lineIndex: item.lineIndex, token: item.token });
  }

  const expanded: TaggedToken[] = [];
  const groupRe = /([#b]?[1-7][',]*)(_?)(_?)/g;
  for (const item of collapsed) {
    if (isBarToken(item.token)) {
      expanded.push(item);
      continue;
    }
    const isSlur = item.token.startsWith("(") && item.token.endsWith(")");
    const innerToken = isSlur ? item.token.slice(1, -1) : item.token;
    if (!/_/.test(innerToken)) {
      expanded.push({
        lineIndex: item.lineIndex,
        token: isSlur ? `~${innerToken}` : innerToken,
      });
      continue;
    }
    const matches = Array.from(innerToken.matchAll(groupRe))
      .map((match) => match[0])
      .filter((match) => match.length > 0);
    if (matches.length > 1) {
      for (let i = 0; i < matches.length; i++) {
        const markSlur = isSlur && i < matches.length - 1;
        expanded.push({
          lineIndex: item.lineIndex,
          token: markSlur ? `~${matches[i]}` : matches[i],
        });
      }
    } else {
      expanded.push({
        lineIndex: item.lineIndex,
        token: isSlur ? `~${matches[0] || innerToken}` : matches[0] || innerToken,
      });
    }
  }

  return { lines, tokens: expanded };
}

function uniqueInOrder(values: number[]): number[] {
  const seen = new Set<number>();
  const unique: number[] = [];
  for (const value of values) {
    if (seen.has(value)) continue;
    seen.add(value);
    unique.push(value);
  }
  return unique;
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

function splitByParserMeasures(
  score: ScoreAST,
  lines: string[],
  tokens: TaggedToken[]
): LineScore[] {
  const counts = lines.map(() => 0);
  let openLine = -1;
  for (const token of tokens) {
    if (isBarToken(token.token)) {
      counts[token.lineIndex] += 1;
      openLine = -1;
    } else {
      openLine = token.lineIndex;
    }
  }
  if (openLine >= 0) counts[openLine] += 1;

  const measureCount = score.measures.length;
  const counted = counts.reduce((sum, count) => sum + count, 0);
  if (lines.length > 0 && counted !== measureCount) {
    if (counted > measureCount) {
      let remaining = measureCount;
      for (let i = 0; i < counts.length; i++) {
        const take = Math.min(counts[i], remaining);
        counts[i] = take;
        remaining -= take;
      }
    } else {
      counts[counts.length - 1] += measureCount - counted;
    }
  }

  let cursor = 0;
  return lines.map((sourceLine, lineIndex) => {
    const measureIndices: number[] = [];
    for (let i = 0; i < counts[lineIndex] && cursor < measureCount; i++) {
      measureIndices.push(cursor);
      cursor += 1;
    }
    return lineScore(
      score,
      lineIndex,
      sourceLine,
      measureIndices,
      measureIndices.map((globalIndex, index) => ({
        index,
        notes: score.measures[globalIndex].notes.slice(),
      }))
    );
  });
}

/**
 * Stable per-line score list for an already-parsed song. One entry per
 * non-empty source line, in order; empty lines are omitted and do not add a
 * score. Each score contains only that line's measures and the lyrics already
 * attached to those notes. Notation is not re-parsed.
 */
export function splitScoreBySourceLines(score: ScoreAST, source: string): LineScore[] {
  const { lines, tokens } = tokenizeSourceLines(source);
  if (lines.length === 0) return [];

  const flat: { note: NoteOrRest; measureIndex: number }[] = [];
  score.measures.forEach((measure, measureIndex) => {
    for (const note of measure.notes) flat.push({ note, measureIndex });
  });
  const noteTokenCount = tokens.reduce(
    (sum, token) => sum + (isBarToken(token.token) ? 0 : 1),
    0
  );
  if (noteTokenCount !== flat.length) {
    return splitByParserMeasures(score, lines, tokens);
  }

  const measuresByLine: NoteOrRest[][][] = lines.map(() => []);
  const openNotes: NoteOrRest[][] = lines.map(() => []);
  const parentIndices: number[][] = lines.map(() => []);
  let noteCursor = 0;

  for (const token of tokens) {
    const lineIndex = token.lineIndex;
    if (isBarToken(token.token)) {
      measuresByLine[lineIndex].push(openNotes[lineIndex]);
      openNotes[lineIndex] = [];
      continue;
    }
    const item = flat[noteCursor];
    noteCursor += 1;
    if (!item) continue;
    openNotes[lineIndex].push(item.note);
    parentIndices[lineIndex].push(item.measureIndex);
  }

  return lines.map((sourceLine, lineIndex) => {
    const measures = measuresByLine[lineIndex].slice();
    if (openNotes[lineIndex].length > 0) measures.push(openNotes[lineIndex]);
    return lineScore(
      score,
      lineIndex,
      sourceLine,
      uniqueInOrder(parentIndices[lineIndex]),
      measures.map((notes, index) => ({ index, notes }))
    );
  });
}

function singleSystemMusicXML(score: ScoreAST, measureWidths?: number[]): string {
  // One system covering every measure of this line, so generateMusicXML does
  // not emit <print new-system="yes"/> or any other rowGroups line break.
  return generateMusicXML(score, measureWidths, Math.max(1, score.measures.length));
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

function noteToXml(
  noteOrRest: NoteOrRest,
  measureIndex: number,
  noteIndex: number,
  score: ScoreAST,
  divisions: number
): string {
  if (!isNote(noteOrRest)) {
    const dur = DURATION_MAP[noteOrRest.duration.type];
    const duration = Math.floor(dur.duration * divisions);
    const dotted = noteOrRest.duration.dotted ? `<dot/>` : "";
    return `      <note>
        <rest/>
        <duration>${duration}</duration>
        <voice>1</voice>
        <type>${dur.type}</type>
        ${dotted}
      </note>`;
  }

  const note = noteOrRest as Note;
  const midi = degreeToMidi(note.degree, note.octave, score.keySignature);
  const { step, alter, octave } = pitchNameAndOctave(midi);
  const dur = DURATION_MAP[note.duration.type];
  const duration = Math.floor(dur.duration * divisions);
  const dotted = note.duration.dotted ? `<dot/>` : "";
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
