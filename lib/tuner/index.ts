/**
 * Local, offline pitch detection for the online tuner.
 *
 * Pipeline: live mic stream -> Web Audio AnalyserNode (time-domain samples)
 * -> autocorrelation (normalized square-difference function with parabolic
 * peak interpolation) -> fundamental frequency in Hz -> nearest note name
 * with cents deviation.
 *
 * Pure TypeScript, zero dependencies, runs entirely in the browser.
 * No audio is ever uploaded; the mic stream stays on the device.
 */

export const NOTE_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"] as const;

export interface TuningNote {
  /** Note name with octave, e.g. "E4". */
  name: string;
  /** MIDI note number. */
  midi: number;
}

export interface Tuning {
  id: string;
  /** Display label, e.g. "Standard (E A D G B E)". */
  label: string;
  /** Instrument family. */
  instrument: "guitar" | "bass";
  /** Low string first. */
  notes: TuningNote[];
}

function n(name: string): TuningNote {
  const match = /^([A-G]#?)(-?\d)$/.exec(name);
  if (!match) throw new Error(`Invalid note: ${name}`);
  const pc = NOTE_NAMES.indexOf(match[1] as (typeof NOTE_NAMES)[number]);
  const octave = parseInt(match[2], 10);
  const midi = (octave + 1) * 12 + pc;
  return { name, midi };
}

export const TUNINGS: Tuning[] = [
  {
    id: "standard-e",
    label: "Standard (E A D G B E)",
    instrument: "guitar",
    notes: [n("E2"), n("A2"), n("D3"), n("G3"), n("B3"), n("E4")],
  },
  {
    id: "drop-d",
    label: "Drop D (D A D G B E)",
    instrument: "guitar",
    notes: [n("D2"), n("A2"), n("D3"), n("G3"), n("B3"), n("E4")],
  },
  {
    id: "half-step-down",
    label: "Half Step Down (Eb Ab Db Gb Bb Eb)",
    instrument: "guitar",
    notes: [n("D#2"), n("G#2"), n("C#3"), n("F#3"), n("A#3"), n("D#4")],
  },
  {
    id: "open-g",
    label: "Open G (D G D G B D)",
    instrument: "guitar",
    notes: [n("D2"), n("G2"), n("D3"), n("G3"), n("B3"), n("D4")],
  },
  {
    id: "dadgad",
    label: "DADGAD",
    instrument: "guitar",
    notes: [n("D2"), n("A2"), n("D3"), n("G3"), n("A3"), n("D4")],
  },
  {
    id: "bass-4-string",
    label: "Bass 4-string (E A D G)",
    instrument: "bass",
    notes: [n("E1"), n("A1"), n("D2"), n("G2")],
  },
];

export const DEFAULT_TUNING_ID = "standard-e";

export function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export interface NearestNote {
  /** Note name with octave, e.g. "A4". */
  name: string;
  midi: number;
  /** Target frequency in Hz. */
  freq: number;
  /** Deviation from the target in cents, -50..+50. */
  cents: number;
}

/** Find the nearest chromatic note (and cents offset) for a frequency. */
export function nearestNote(freq: number): NearestNote {
  const midiFloat = 12 * Math.log2(freq / 440) + 69;
  const midi = Math.round(midiFloat);
  const cents = Math.round((midiFloat - midi) * 100);
  const octave = Math.floor(midi / 12) - 1;
  const name = `${NOTE_NAMES[((midi % 12) + 12) % 12]}${octave}`;
  return { name, midi, freq: midiToFreq(midi), cents };
}

/**
 * Autocorrelation pitch detection over a time-domain frame.
 * Returns the fundamental in Hz, or null when the frame is too quiet
 * or no clear periodicity is found.
 */
export function detectPitch(buf: Float32Array, sampleRate: number): number | null {
  const SIZE = buf.length;
  let rms = 0;
  for (let i = 0; i < SIZE; i++) rms += buf[i] * buf[i];
  rms = Math.sqrt(rms / SIZE);
  if (rms < 0.008) return null; // silence / noise gate

  // Trim leading/trailing near-zero crossings to reduce edge artifacts.
  let start = 0;
  let end = SIZE - 1;
  const THRESH = 0.2;
  for (let i = 0; i < SIZE / 2; i++) {
    if (Math.abs(buf[i]) < THRESH) start++;
    else break;
  }
  for (let i = 1; i < SIZE / 2; i++) {
    if (Math.abs(buf[SIZE - i]) < THRESH) end--;
    else break;
  }
  const s = buf.slice(start, end);
  const N = s.length;
  if (N < 256) return null;

  const c = new Float32Array(N);
  for (let lag = 0; lag < N; lag++) {
    let sum = 0;
    for (let i = 0; i < N - lag; i++) sum += s[i] * s[i + lag];
    c[lag] = sum;
  }

  let d = 0;
  while (d < N - 1 && c[d] > c[d + 1]) d++;
  let maxVal = -1;
  let maxPos = -1;
  for (let i = d; i < N; i++) {
    if (c[i] > maxVal) {
      maxVal = c[i];
      maxPos = i;
    }
  }
  if (maxPos <= 0) return null;

  let T0 = maxPos;
  // Parabolic interpolation around the peak for sub-sample accuracy.
  const x1 = c[T0 - 1] ?? 0;
  const x2 = c[T0];
  const x3 = c[T0 + 1] ?? 0;
  const denom = x1 + 2 * x2 + x3;
  if (denom !== 0) T0 = T0 + (0.5 * (x1 - x3)) / denom;

  const freq = sampleRate / T0;
  if (!Number.isFinite(freq) || freq < 50 || freq > 2000) return null;
  return freq;
}
