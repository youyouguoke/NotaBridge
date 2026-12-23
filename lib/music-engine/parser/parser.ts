import {
  Accidental,
  DEFAULT_KEY,
  DEFAULT_TEMPO,
  DEFAULT_TIME,
  Duration,
  DurationType,
  KeySignature,
  Measure,
  Note,
  NoteOrRest,
  Rest,
  ScoreAST,
  ScoreMetadata,
  TimeSignature,
} from "../ast/types";

const SEMITONES_MAJOR: number[] = [0, 2, 4, 5, 7, 9, 11];
const SEMITONES_MINOR: number[] = [0, 2, 3, 5, 7, 8, 10];
const KEY_SEMITONES: Record<string, number> = {
  C: 0,
  "C#": 1,
  Db: 1,
  D: 2,
  "D#": 3,
  Eb: 3,
  E: 4,
  F: 5,
  "F#": 6,
  Gb: 6,
  G: 7,
  "G#": 8,
  Ab: 8,
  A: 9,
  "A#": 10,
  Bb: 10,
  B: 11,
};

export const PITCH_NAMES_SHARP = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
export const PITCH_NAMES_FLAT = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"];

export function parseDuration(raw: string): {
  duration: Duration;
  consumed: number;
} {
  let type: DurationType = "quarter";
  let dotted = false;
  let consumed = 0;

  if (raw[consumed] === "-") {
    // Consume all leading dash tokens. In Jianpu, "1 -" = half note and
    // "1 - -" / "1 - - -" = whole note. Tokenization may collapse either form
    // to "1--" or "1---", so we treat any run of 2+ dashes as whole.
    while (consumed < raw.length && raw[consumed] === "-") {
      consumed += 1;
    }
    type = consumed >= 2 ? "whole" : "half";
  }

  if (raw[consumed] === ".") {
    dotted = true;
    consumed += 1;
  }

  if (raw[consumed] === "_") {
    if (raw.length >= consumed + 2 && raw[consumed + 1] === "_") {
      type = "sixteenth";
      consumed += 2;
    } else {
      type = "eighth";
      consumed += 1;
    }
  }

  // A dot may be typed after the underline as well as before it (`1_.` and
  // `1._` both mean a dotted eighth). Do not silently drop that dot while
  // expanding a compact underline group.
  if (!dotted && raw[consumed] === ".") {
    dotted = true;
    consumed += 1;
  }

  return { duration: { type, dotted }, consumed };
}

function parseNote(token: string, errors: string[]): Note | Rest {
  let slur = false;
  let workingToken = token;
  if (workingToken.startsWith("~")) {
    slur = true;
    workingToken = workingToken.slice(1);
  }

  if (workingToken.startsWith("0")) {
    const tail = workingToken.slice(1).replace(/\|+$/g, "");
    const { duration, consumed } = parseDuration(tail);
    if (consumed !== tail.length) {
      errors.push(`无法识别的休止符 "${workingToken}"`);
    }
    return { duration } as Rest;
  }

  let pos = 0;
  let accidental: Accidental | undefined;
  if (workingToken[pos] === "#") {
    accidental = "#";
    pos += 1;
  } else if (workingToken[pos] === "b") {
    accidental = "b";
    pos += 1;
  }

  const degreeChar = workingToken[pos];
  if (!degreeChar || !/[1-7]/.test(degreeChar)) {
    errors.push(`无法识别的音符 "${workingToken}"`);
    return { duration: { type: "quarter" } } as Rest;
  }
  const degree = parseInt(degreeChar, 10) as 1 | 2 | 3 | 4 | 5 | 6 | 7;
  pos += 1;

  let octave = 0;
  while (pos < workingToken.length && workingToken[pos] === "'") {
    octave += 1;
    pos += 1;
  }
  while (pos < workingToken.length && workingToken[pos] === ",") {
    octave -= 1;
    pos += 1;
  }

  const tail = workingToken.slice(pos).replace(/\|+$/g, "");
  const { duration, consumed } = parseDuration(tail);
  if (consumed !== tail.length) {
    errors.push(`无法识别的节奏标记 "${workingToken}"`);
  }

  return {
    degree,
    octave,
    duration,
    accidental,
    slur,
  };
}

function stripTornParens(part: string): string {
  if (part === "|" || part === "||") return part;
  let text = part;
  while (text.startsWith("(") && !text.endsWith(")")) text = text.slice(1);
  while (text.endsWith(")") && !text.startsWith("(")) text = text.slice(0, -1);
  return text;
}

// `|` is a barline token only. Split it off before dash-collapse so a glued
// bar ("1 -|" / "1-|") cannot hide duration dashes or swallow the next note.
// `||` stays one double-bar boundary. Parens torn open by that split are
// removed so the pitch text remains a note.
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

function tokenize(source: string): string[] {
  const raw: string[] = [];
  for (const token of source.split(/\s+/)) {
    const trimmed = token.trim();
    if (!trimmed) continue;
    for (const part of splitBarlines(trimmed)) raw.push(part);
  }

  // Collapse standalone "-" / "--" tokens into the preceding note or rest so
  // that "5 -" becomes "5-" (half note) and "5 - -" / "5 - - -" become whole
  // notes. parseDuration will consume all leading dashes correctly. Barlines
  // are already separate tokens, so they cannot block this attachment.
  const collapsed: string[] = [];
  for (const token of raw) {
    if (/^-+$/.test(token) && collapsed.length > 0) {
      const prev = collapsed[collapsed.length - 1];
      if (!/^\|/.test(prev) && !/^-+$/.test(prev)) {
        collapsed[collapsed.length - 1] = prev + token;
        continue;
      }
    }
    collapsed.push(token);
  }

  // Expand tokens like "3_5_" (two or more notes joined by underlines) into
  // separate tokens. Each underline indicates the previous note is an eighth
  // (single) or sixteenth (double underline). A trailing underline starts the
  // next note with the same duration: "3_5_" -> "3_" "5_", "3__5__" ->
  // "3__" "5__". This preserves the visual grouping while letting parseNote
  // handle each pitch independently.
  // Tokens wrapped in parentheses like "(6_1'_)" indicate a slur: every note
  // in the group except the last starts a slur to the following note.
  const expanded: string[] = [];
  const groupRe = /[#b]?[1-7][',]*(?:-+|__|_)?\.?(?:__|_)?/g;
  for (const token of collapsed) {
    if (token === "|" || token === "||") {
      expanded.push(token);
      continue;
    }

    const isSlur = token.startsWith("(") && token.endsWith(")");
    const innerToken = isSlur ? token.slice(1, -1) : token;

    if (!/_/.test(innerToken)) {
      expanded.push(isSlur ? `~${innerToken}` : innerToken);
      continue;
    }

    const matches = Array.from(innerToken.matchAll(groupRe))
      .map((m) => m[0])
      .filter((m) => m.length > 0);

    // Expand only when the matches account for the complete token. Otherwise
    // preserve the original text so dots, rests, and malformed suffixes remain
    // visible to parseNote instead of being silently discarded.
    if (matches.join("") !== innerToken) {
      expanded.push(isSlur ? `~${innerToken}` : innerToken);
      continue;
    }

    if (matches.length > 1) {
      for (let i = 0; i < matches.length; i++) {
        const markSlur = isSlur && i < matches.length - 1;
        expanded.push(markSlur ? `~${matches[i]}` : matches[i]);
      }
    } else {
      expanded.push(isSlur ? `~${matches[0] || innerToken}` : (matches[0] || innerToken));
    }
  }
  return expanded;
}

export interface ParseOptions {
  metadata?: ScoreMetadata;
  keySignature?: KeySignature;
  timeSignature?: TimeSignature;
  tempo?: number;
  lyrics?: string;
}

export interface ParseSuccess {
  success: true;
  score: ScoreAST;
}

export interface ParseFailure {
  success: false;
  errors: string[];
  score?: ScoreAST;
}

export type ParseResult = ParseSuccess | ParseFailure;

export function parseJianpu(source: string, options: ParseOptions = {}): ScoreAST {
  const result = parseJianpuWithErrors(source, options);
  if (result.success) {
    return result.score;
  }
  // Even if validation failed (e.g. measure duration mismatch), return the
  // partially parsed score so the renderer can still show the notes and the
  // user can see what needs fixing.
  if (result.score) {
    return result.score;
  }
  return {
    metadata: options.metadata ?? { title: "Untitled" },
    keySignature: options.keySignature ?? DEFAULT_KEY,
    timeSignature: options.timeSignature ?? DEFAULT_TIME,
    tempo: options.tempo ?? DEFAULT_TEMPO,
    measures: [],
  };
}

export function parseJianpuWithErrors(source: string, options: ParseOptions = {}): ParseResult {
  const errors: string[] = [];

  if (!source || !source.trim()) {
    errors.push("请输入简谱内容。");
    return { success: false, errors };
  }

  const lines = source.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  // Keep each non-empty line as its own sequence. Do not flatten lines into
  // one string: a newline already ends the open measure, and joining is what
  // let a trailing duration dash stick to a bar and get dropped.
  const lyricLine = options.lyrics ?? "";

  // Split lyrics by the same bar separators used in notation, so each measure
  // gets its own lyrics. Within a measure, skip hyphen placeholders (`-`)
  // and assign one lyric token per note (rests get none).
  const lyricsByMeasure = lyricLine
    .split("|")
    .map((segment) =>
      segment
        .split(/\s+/)
        .map((t) => t.trim())
        .filter(Boolean)
    );

  const measures: Measure[] = [];
  let measureIndex = 0;

  for (const line of lines) {
    const tokens = tokenize(line);
    let current: NoteOrRest[] = [];
    let lyricIndexInMeasure = 0;
    let skipNextLyric = false;

    const closeMeasure = (rightBarline?: "double") => {
      // A bar line or newline is only a boundary. Copy the notes with their
      // durations; never clear, zero, or drop them because a bar was seen.
      // Retain an explicit double bar as metadata for the MusicXML renderer;
      // ordinary barlines remain implicit measure boundaries.
      const measure: Measure & { rightBarline?: "double" } = {
        index: measureIndex,
        notes: current.map((item) => ({ ...item, duration: { ...item.duration } })),
      };
      if (rightBarline) measure.rightBarline = rightBarline;
      measures.push(measure);
      measureIndex += 1;
      current = [];
      lyricIndexInMeasure = 0;
      skipNextLyric = false;
    };

    for (const token of tokens) {
      if (token === "|" || token === "||") {
        closeMeasure(token === "||" ? "double" : undefined);
        continue;
      }

      const parsed = parseNote(token, errors);
      if ("degree" in parsed && parsed.degree >= 1 && parsed.degree <= 7) {
        const measureLyrics = lyricsByMeasure[measureIndex] ?? [];
        if (!skipNextLyric) {
          while (
            lyricIndexInMeasure < measureLyrics.length &&
            measureLyrics[lyricIndexInMeasure] === "-"
          ) {
            lyricIndexInMeasure += 1;
          }
          if (lyricIndexInMeasure < measureLyrics.length) {
            parsed.lyric = measureLyrics[lyricIndexInMeasure];
            lyricIndexInMeasure += 1;
          }
        }
        skipNextLyric = parsed.slur ?? false;
      }
      current.push(parsed);
    }

    if (current.length > 0) {
      closeMeasure();
    }
  }

  const [numerator, denominator] = options.timeSignature
    ? [options.timeSignature.numerator, options.timeSignature.denominator]
    : [DEFAULT_TIME.numerator, DEFAULT_TIME.denominator];

  const expectedQuartersPerMeasure = (numerator / denominator) * 4;

  measures.forEach((measure, idx) => {
    const duration = measureDuration(measure);
    const diff = Math.abs(duration - expectedQuartersPerMeasure);
    if (diff > 0.001) {
      const label = idx + 1;
      if (duration < expectedQuartersPerMeasure) {
        errors.push(
          `第 ${label} 小节时值不足 (当前 ${formatDuration(duration)}，需要 ${formatDuration(
            expectedQuartersPerMeasure
          )})`
        );
      } else {
        errors.push(
          `第 ${label} 小节时值超出 (当前 ${formatDuration(duration)}，需要 ${formatDuration(
            expectedQuartersPerMeasure
          )})`
        );
      }
    }
  });

  if (errors.length > 0) {
    return {
      success: false,
      errors,
      score: {
        metadata: options.metadata ?? { title: "Untitled" },
        keySignature: options.keySignature ?? DEFAULT_KEY,
        timeSignature: options.timeSignature ?? DEFAULT_TIME,
        tempo: options.tempo ?? DEFAULT_TEMPO,
        measures,
      },
    };
  }

  return {
    success: true,
    score: {
      metadata: options.metadata ?? { title: "Untitled" },
      keySignature: options.keySignature ?? DEFAULT_KEY,
      timeSignature: options.timeSignature ?? DEFAULT_TIME,
      tempo: options.tempo ?? DEFAULT_TEMPO,
      measures,
    },
  };
}

function formatDuration(quarters: number): string {
  return `${quarters.toFixed(2)} 拍`;
}

export function isNote(n: NoteOrRest): n is Note {
  return "degree" in n;
}

export function degreeToMidi(
  degree: number,
  octave: number,
  key: KeySignature,
  accidental?: Accidental
): number {
  const keyBase = KEY_SEMITONES[key.tonic] ?? 0;
  const semitones = key.mode === "minor" ? SEMITONES_MINOR : SEMITONES_MAJOR;
  const semitone = semitones[(degree - 1 + 7) % 7];
  const octaveOffset = octave * 12;
  const accidentalOffset = accidental === "#" ? 1 : accidental === "b" ? -1 : 0;
  return 60 + keyBase + semitone + octaveOffset + accidentalOffset;
}

export function midiToPitchName(midi: number, useSharps = true): string {
  const names = useSharps ? PITCH_NAMES_SHARP : PITCH_NAMES_FLAT;
  return names[((midi % 12) + 12) % 12];
}

export function noteToPitchName(note: Note, key: KeySignature, useSharps = true): string {
  const midi = degreeToMidi(note.degree, note.octave, key, note.accidental);
  return midiToPitchName(midi, useSharps);
}

export function noteToScientificPitch(note: Note, key: KeySignature): string {
  const midi = degreeToMidi(note.degree, note.octave, key, note.accidental);
  const octave = Math.floor(midi / 12) - 1;
  return `${midiToPitchName(midi)}${octave}`;
}

export const durationToQuarterValue: Record<DurationType, number> = {
  whole: 4,
  half: 2,
  quarter: 1,
  eighth: 0.5,
  sixteenth: 0.25,
};

export function measureDuration(measure: Measure): number {
  return measure.notes.reduce((sum: number, n: NoteOrRest) => {
    const base = durationToQuarterValue[n.duration.type];
    return sum + base * (n.duration.dotted ? 1.5 : 1);
  }, 0);
}
