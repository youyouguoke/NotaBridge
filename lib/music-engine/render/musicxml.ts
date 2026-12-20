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
