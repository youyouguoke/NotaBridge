/**
 * Local, offline chord detection engine.
 *
 * Pipeline: AudioBuffer -> mono downsample -> STFT (built-in radix-2 FFT)
 * -> per-frame chromagram (12 pitch-class energies) -> template matching
 * against rotated chord templates (maj, min, 7, maj7, min7, dim, sus2,
 * sus4) -> temporal smoothing into a chord progression with confidence.
 *
 * Pure TypeScript, zero dependencies, runs entirely in the browser.
 * No network requests are made; the caller passes a decoded AudioBuffer
 * (or a Blob, decoded locally via the Web Audio API).
 */

export type ChordQuality = "maj" | "min" | "7" | "maj7" | "min7" | "dim" | "sus2" | "sus4";

export interface DetectedChord {
  /** Chord symbol, e.g. "C", "A#m", "G7", "F#maj7". */
  symbol: string;
  /** Root pitch class name with sharps, e.g. "C#". */
  root: string;
  quality: ChordQuality;
  /** 0..1 confidence from normalized template-match strength. */
  confidence: number;
  /** Segment start time in seconds (relative to analyzed audio). */
  start: number;
  /** Segment end time in seconds. */
  end: number;
  /** Duration in seconds. */
  duration: number;
}

export interface ChordDetectionResult {
  /** Time-ordered chord progression, merged and smoothed. */
  chords: DetectedChord[];
  /** Dominant tonic estimate, e.g. "A" (pitch-class name). */
  key: string;
  /** 0..1 overall detection confidence (mean of chord confidences). */
  confidence: number;
  /** Analysis duration in seconds. */
  duration: number;
}

const PITCH_SHARP = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];

/** Pitch-class intervals (relative to root) per chord quality. */
const QUALITY_INTERVALS: Record<ChordQuality, number[]> = {
  maj: [0, 4, 7],
  min: [0, 3, 7],
  "7": [0, 4, 7, 10],
  maj7: [0, 4, 7, 11],
  min7: [0, 3, 7, 10],
  dim: [0, 3, 6],
  sus2: [0, 2, 7],
  sus4: [0, 5, 7],
};

function symbolOf(root: number, quality: ChordQuality): string {
  const suffix = quality === "maj" ? "" : quality;
  return `${PITCH_SHARP[root]}${suffix}`;
}

/** In-place iterative radix-2 Cooley-Tukey FFT (real input, complex work buffers). */
function fft(re: Float64Array, im: Float64Array): void {
  const n = re.length;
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
const MAX_FRAMES = 600; // cap total work for long tracks
const MIN_FREQ = 60; // B1-ish; below this chroma contribution is noisy
const MAX_FREQ = 2000;

interface FrameAnalysis {
  /** Chroma per analysis frame, L1-normalized. */
  chromas: number[][];
  /** Timestamp (seconds) of each frame's center. */
  times: number[];
}

/** Compute a per-frame chromagram, fully offline. */
function computeChromagram(buffer: AudioBuffer): FrameAnalysis {
  const chromas: number[][] = [];
  const times: number[] = [];
  const sampleRate = buffer.sampleRate;
  const channels = Math.min(2, buffer.numberOfChannels);
  const left = buffer.getChannelData(0);
  const right = channels > 1 ? buffer.getChannelData(1) : null;
  const totalFrames = left.length;
  if (totalFrames < FFT_SIZE) return { chromas, times };

  const hop = Math.floor(FFT_SIZE * HOP_RATIO);
  const numFrames = Math.floor((totalFrames - FFT_SIZE) / hop) + 1;
  const step = Math.max(1, Math.floor(numFrames / MAX_FRAMES));

  const window = new Float64Array(FFT_SIZE);
  for (let i = 0; i < FFT_SIZE; i++) {
    window[i] = 0.5 * (1 - Math.cos((2 * Math.PI * i) / (FFT_SIZE - 1)));
  }

  const re = new Float64Array(FFT_SIZE);
  const im = new Float64Array(FFT_SIZE);
  const binHz = sampleRate / FFT_SIZE;
  const minBin = Math.max(1, Math.ceil(MIN_FREQ / binHz));
  const maxBin = Math.min(FFT_SIZE / 2 - 1, Math.floor(MAX_FREQ / binHz));
  const binPc = new Int32Array(FFT_SIZE / 2);
  for (let bin = 0; bin < FFT_SIZE / 2; bin++) {
    const midi = 12 * Math.log2((bin * binHz) / 440) + 69;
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
    const chroma = new Array<number>(12).fill(0);
    for (let bin = minBin; bin <= maxBin; bin++) {
      const pc = binPc[bin];
      if (pc < 0) continue;
      const mag = Math.sqrt(re[bin] * re[bin] + im[bin] * im[bin]);
      chroma[pc] += mag;
    }
    const sum = chroma.reduce((a, b) => a + b, 0);
    if (sum > 0) {
      for (let i = 0; i < 12; i++) chroma[i] /= sum;
      chromas.push(chroma);
      times.push((offset + FFT_SIZE / 2) / sampleRate);
    }
  }
  return { chromas, times };
}

interface ScoredChord {
  root: number;
  quality: ChordQuality;
  /** Template-match score, 0..1. */
  score: number;
}

/** Harmonic weighting: root and third get more weight than the fifth. */
const QUALITY_WEIGHTS: Record<ChordQuality, number[]> = {
  maj: [1.0, 0.9, 0.7],
  min: [1.0, 0.9, 0.7],
  "7": [1.0, 0.9, 0.7, 0.6],
  maj7: [1.0, 0.9, 0.7, 0.5],
  min7: [1.0, 0.9, 0.7, 0.6],
  dim: [1.0, 0.9, 0.8],
  sus2: [1.0, 0.8, 0.7],
  sus4: [1.0, 0.8, 0.7],
};

function scoreChord(chroma: number[], root: number, quality: ChordQuality): number {
  const intervals = QUALITY_INTERVALS[quality];
  const weights = QUALITY_WEIGHTS[quality];
  let inside = 0;
  let outside = 0;
  const covered = new Array<boolean>(12).fill(false);
  for (let k = 0; k < intervals.length; k++) {
    const pc = (root + intervals[k]) % 12;
    covered[pc] = true;
    inside += weights[k] * chroma[pc];
  }
  for (let pc = 0; pc < 12; pc++) {
    if (!covered[pc]) outside += chroma[pc];
  }
  const chromaSum = chroma.reduce((a, b) => a + b, 0);
  if (chromaSum <= 0) return 0;
  // Normalize: share of weighted energy inside the chord, penalized by
  // out-of-chrom energy; template-count balanced via interval count.
  const norm = inside / chromaSum;
  const penalty = outside / (intervals.length * chromaSum);
  return Math.max(0, norm - penalty);
}

function bestChordForFrame(chroma: number[]): ScoredChord {
  let best: ScoredChord = { root: 0, quality: "maj", score: -1 };
  for (let root = 0; root < 12; root++) {
    for (const quality of Object.keys(QUALITY_INTERVALS) as ChordQuality[]) {
      const score = scoreChord(chroma, root, quality);
      if (score > best.score) best = { root, quality, score };
    }
  }
  return best;
}

const QUALITY_RANK: Record<ChordQuality, number> = {
  maj: 0,
  min: 1,
  "7": 2,
  sus4: 3,
  sus2: 4,
  min7: 5,
  maj7: 6,
  dim: 7,
};

function betterChord(a: ScoredChord, b: ScoredChord): ScoredChord {
  if (Math.abs(a.score - b.score) > 0.02) return a.score > b.score ? a : b;
  return QUALITY_RANK[a.quality] <= QUALITY_RANK[b.quality] ? a : b;
}

/**
 * Detect the chord progression of a decoded AudioBuffer entirely
 * client-side. No network requests, no uploads, no dependencies.
 */
export function detectChords(audioBuffer: AudioBuffer): ChordDetectionResult {
  const { chromas, times } = computeChromagram(audioBuffer);
  const duration = audioBuffer.duration;
  if (chromas.length === 0) {
    return { chords: [], key: "", confidence: 0, duration };
  }

  // Per-frame best chord.
  const frameChords: ScoredChord[] = chromas.map(bestChordForFrame);

  // Median-filter smoothing over a small window (mode of neighbors).
  const smoothed: ScoredChord[] = frameChords.map((_, i) => {
    const from = Math.max(0, i - 2);
    const to = Math.min(frameChords.length - 1, i + 2);
    const counts = new Map<string, { chord: ScoredChord; n: number }>();
    for (let j = from; j <= to; j++) {
      const c = frameChords[j];
      const k = `${c.root}:${c.quality}`;
      const cur = counts.get(k);
      if (cur) cur.n++;
      else counts.set(k, { chord: c, n: 1 });
    }
    let winner: { chord: ScoredChord; n: number } | null = null;
    for (const v of counts.values()) {
      if (!winner || v.n > winner.n || (v.n === winner.n && v.chord.score > winner.chord.score)) {
        winner = v;
      }
    }
    return winner ? winner.chord : _;
  });

  // Aggregate consecutive identical chords into segments; track mean score.
  interface Segment {
    chord: ScoredChord;
    startIdx: number;
    endIdx: number; // inclusive
    scoreSum: number;
  }
  const segments: Segment[] = [];
  for (let i = 0; i < smoothed.length; i++) {
    const c = smoothed[i];
    const last = segments[segments.length - 1];
    if (last && last.chord.root === c.root && last.chord.quality === c.quality) {
      last.endIdx = i;
      last.scoreSum += c.score;
    } else {
      segments.push({ chord: c, startIdx: i, endIdx: i, scoreSum: c.score });
    }
  }

  // Drop very short segments (< ~0.35s) by merging into the longer neighbor.
  const minSegFrames = Math.max(2, Math.round(0.35 / ((times[1] ?? times[0]) - (times[0] ?? 0)) || 2));
  const kept = segments.filter((s) => s.endIdx - s.startIdx + 1 >= minSegFrames);
  const useSegs = kept.length > 0 ? kept : segments;

  const chords: DetectedChord[] = useSegs.map((s) => {
    const frames = s.endIdx - s.startIdx + 1;
    const meanScore = s.scoreSum / frames;
    const start = times[s.startIdx] - (times[1] - times[0]) / 2;
    const endIdx = Math.min(s.endIdx + 1, times.length - 1);
    const end = s.endIdx + 1 < times.length ? times[endIdx] - (times[1] - times[0]) / 2 : duration;
    return {
      symbol: symbolOf(s.chord.root, s.chord.quality),
      root: PITCH_SHARP[s.chord.root],
      quality: s.chord.quality,
      confidence: Math.max(0, Math.min(1, meanScore * 2)), // rescale heuristic
      start: Math.max(0, start),
      end: Math.min(duration, Math.max(0, end)),
      duration: 0,
    };
  });
  for (const c of chords) c.duration = Math.max(0, c.end - c.start);

  // Key estimate: most frequent chord root wins (ties -> earliest).
  const rootCounts = new Map<number, number>();
  let totalFramesKey = 0;
  for (const s of useSegs) {
    const frames = s.endIdx - s.startIdx + 1;
    rootCounts.set(s.chord.root, (rootCounts.get(s.chord.root) ?? 0) + frames);
    totalFramesKey += frames;
  }
  let keyRoot = 0;
  let keyBest = -1;
  for (const [root, n] of rootCounts) {
    if (n > keyBest) {
      keyBest = n;
      keyRoot = root;
    }
  }

  const confidence = chords.length > 0 ? chords.reduce((a, c) => a + c.confidence, 0) / chords.length : 0;
  return {
    chords,
    key: PITCH_SHARP[keyRoot],
    confidence,
    duration,
  };
}

/**
 * Decode a Blob/File locally via the Web Audio API and detect chords.
 * Decoding and analysis are entirely in-browser; nothing is uploaded.
 */
export async function detectChordsFromBlob(blob: Blob): Promise<ChordDetectionResult> {
  const arrayBuffer = await blob.arrayBuffer();
  const AudioCtx: typeof AudioContext =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ctx = new AudioCtx();
  try {
    const buffer = await ctx.decodeAudioData(arrayBuffer);
    return detectChords(buffer);
  } finally {
    void ctx.close();
  }
}
