/**
 * Local, offline key detection engine.
 *
 * Pipeline: AudioBuffer -> mono downsample -> STFT (built-in radix-2 FFT)
 * -> chromagram (12 pitch-class energies) -> Krumhansl-Schmuckler
 * correlation against 24 major/minor profiles -> ranked keys.
 *
 * Pure TypeScript, zero dependencies, runs entirely in the browser.
 * No network requests are made; the caller passes a decoded AudioBuffer.
 */

export type Mode = "major" | "minor";

export interface AlternativeKey {
  key: string;
  mode: Mode;
  camelot: string;
  confidence: number; // 0..1, normalized correlation strength
}

export interface KeyDetectionResult {
  key: string; // e.g. "A"
  mode: Mode;
  keyLabel: string; // e.g. "A Major"
  relativeKey: string; // e.g. "F# Minor"
  camelot: string; // e.g. "11B"
  confidence: number; // 0..1
  alternatives: AlternativeKey[]; // ranked, excludes the primary key
}

const PITCH_SHARP = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];

/** Camelot wheel codes indexed by pitch class, for [major, minor]. */
const CAMELOT_MAJOR = ["8B", "3B", "10B", "5B", "12B", "7B", "2B", "9B", "4B", "11B", "6B", "1B"];
const CAMELOT_MINOR = ["5A", "12A", "7A", "2A", "9A", "4A", "11A", "6A", "1A", "8A", "3A", "10A"];

/** Krumhansl-Kessler pitch-class profiles. */
const MAJOR_PROFILE = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88];
const MINOR_PROFILE = [6.33, 2.68, 3.52, 5.38, 2.60, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17];

function pearson(a: number[], b: number[], shift: number): number {
  const n = a.length;
  let sumA = 0;
  let sumB = 0;
  for (let i = 0; i < n; i++) {
    sumA += a[i];
    sumB += b[((i - shift) % n + n) % n];
  }
  const meanA = sumA / n;
  const meanB = sumB / n;
  let num = 0;
  let denA = 0;
  let denB = 0;
  for (let i = 0; i < n; i++) {
    const x = a[i] - meanA;
    const y = b[((i - shift) % n + n) % n] - meanB;
    num += x * y;
    denA += x * x;
    denB += y * y;
  }
  const den = Math.sqrt(denA * denB);
  return den > 0 ? num / den : 0;
}

/** In-place iterative radix-2 Cooley-Tukey FFT (real input, complex work buffers). */
function fft(re: Float64Array, im: Float64Array): void {
  const n = re.length;
  // Bit reversal permutation.
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) {
      j ^= bit;
    }
    j ^= bit;
    if (i < j) {
      const tr = re[i];
      re[i] = re[j];
      re[j] = tr;
      const ti = im[i];
      im[i] = im[j];
      im[j] = ti;
    }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = (-2 * Math.PI) / len;
    const wRe = Math.cos(ang);
    const wIm = Math.sin(ang);
    for (let start = 0; start < n; start += len) {
      let curRe = 1;
      let curIm = 0;
      for (let k = 0; k < len / 2; k++) {
        const uRe = re[start + k];
        const uIm = im[start + k];
        const vRe = re[start + k + len / 2] * curRe - im[start + k + len / 2] * curIm;
        const vIm = re[start + k + len / 2] * curIm + im[start + k + len / 2] * curRe;
        re[start + k] = uRe + vRe;
        im[start + k] = uIm + vIm;
        re[start + k + len / 2] = uRe - vRe;
        im[start + k + len / 2] = uIm - vIm;
        const nextRe = curRe * wRe - curIm * wIm;
        curIm = curRe * wIm + curIm * wRe;
        curRe = nextRe;
      }
    }
  }
}

const FFT_SIZE = 4096; // ~93ms at 44.1kHz
const HOP_RATIO = 0.5;
const MAX_FRAMES = 300; // cap total work for long tracks
const MIN_FREQ = 60; // B1-ish; below this chroma contribution is noisy
const MAX_FREQ = 2000;

/** Aggregate an AudioBuffer into a 12-bin chroma vector, fully offline. */
function computeChroma(buffer: AudioBuffer): number[] {
  const chroma = new Array<number>(12).fill(0);
  const sampleRate = buffer.sampleRate;
  const channels = Math.min(2, buffer.numberOfChannels);
  const left = buffer.getChannelData(0);
  const right = channels > 1 ? buffer.getChannelData(1) : null;
  const totalFrames = left.length;
  if (totalFrames < FFT_SIZE) return chroma;

  const hop = Math.floor(FFT_SIZE * HOP_RATIO);
  const numFrames = Math.floor((totalFrames - FFT_SIZE) / hop) + 1;
  const step = Math.max(1, Math.floor(numFrames / MAX_FRAMES));

  // Hann window precomputed once.
  const window = new Float64Array(FFT_SIZE);
  for (let i = 0; i < FFT_SIZE; i++) {
    window[i] = 0.5 * (1 - Math.cos((2 * Math.PI * i) / (FFT_SIZE - 1)));
  }

  const re = new Float64Array(FFT_SIZE);
  const im = new Float64Array(FFT_SIZE);
  const binHz = sampleRate / FFT_SIZE;
  const minBin = Math.max(1, Math.ceil(MIN_FREQ / binHz));
  const maxBin = Math.min(FFT_SIZE / 2 - 1, Math.floor(MAX_FREQ / binHz));
  // Precompute pitch-class index per bin.
  const binPc = new Int32Array(FFT_SIZE / 2);
  for (let bin = 0; bin < FFT_SIZE / 2; bin++) {
    const midi = 12 * Math.log2(bin * binHz / 440) + 69;
    binPc[bin] = Number.isFinite(midi) ? (((Math.round(midi) % 12) + 12) % 12) : -1;
  }

  for (let f = 0; f < numFrames; f += step) {
    const offset = f * hop;
    for (let i = 0; i < FFT_SIZE; i++) {
      const s = right ? (left[offset + i] + right[offset + i]) / 2 : left[offset + i];
      re[i] = s * window[i];
      im[i] = 0;
    }
    fft(re, im);
    for (let bin = minBin; bin <= maxBin; bin++) {
      const pc = binPc[bin];
      if (pc < 0) continue;
      const mag = Math.sqrt(re[bin] * re[bin] + im[bin] * im[bin]);
      chroma[pc] += mag;
    }
  }

  const sum = chroma.reduce((a, b) => a + b, 0);
  if (sum > 0) {
    for (let i = 0; i < 12; i++) chroma[i] /= sum;
  }
  return chroma;
}

interface ScoredKey {
  tonic: number;
  mode: Mode;
  score: number;
}

function labelOf(tonic: number, mode: Mode): string {
  return `${PITCH_SHARP[tonic]} ${mode === "major" ? "Major" : "Minor"}`;
}

function camelotOf(tonic: number, mode: Mode): string {
  return mode === "major" ? CAMELOT_MAJOR[tonic] : CAMELOT_MINOR[tonic];
}

function relativeOf(tonic: number, mode: Mode): string {
  const relTonic = mode === "major" ? (tonic + 9) % 12 : (tonic + 3) % 12;
  const relMode: Mode = mode === "major" ? "minor" : "major";
  return labelOf(relTonic, relMode);
}

/**
 * Detect the musical key of a decoded AudioBuffer entirely client-side.
 * No network requests, no uploads, no dependencies.
 */
export function detectKey(audioBuffer: AudioBuffer): KeyDetectionResult {
  const chroma = computeChroma(audioBuffer);

  const scored: ScoredKey[] = [];
  for (let tonic = 0; tonic < 12; tonic++) {
    scored.push({ tonic, mode: "major", score: pearson(chroma, MAJOR_PROFILE, tonic) });
    scored.push({ tonic, mode: "minor", score: pearson(chroma, MINOR_PROFILE, tonic) });
  }
  scored.sort((a, b) => b.score - a.score);

  const best = scored[0];
  const confidence = Math.max(0, Math.min(1, best.score));

  const alternatives: AlternativeKey[] = scored.slice(1, 5).map((s) => ({
    key: PITCH_SHARP[s.tonic],
    mode: s.mode,
    camelot: camelotOf(s.tonic, s.mode),
    confidence: Math.max(0, Math.min(1, s.score)),
  }));

  return {
    key: PITCH_SHARP[best.tonic],
    mode: best.mode,
    keyLabel: labelOf(best.tonic, best.mode),
    relativeKey: relativeOf(best.tonic, best.mode),
    camelot: camelotOf(best.tonic, best.mode),
    confidence,
    alternatives,
  };
}
