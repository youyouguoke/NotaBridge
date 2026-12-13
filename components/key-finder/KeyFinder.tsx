"use client";

import { useCallback, useRef, useState } from "react";

export interface KeyFinderLocale {
  title: string;
  subtitle: string;
  dropHint: string;
  choose: string;
  analyzing: string;
  keyLabel: string;
  relativeLabel: string;
  camelotLabel: string;
  runnerUpLabel: string;
  confidenceLabel: string;
  previewLabel: string;
  reset: string;
  privacy: string;
  errorDecode: string;
  lowConfidence: string;
  highConfidence: string;
  mediumConfidence: string;
  major: string;
  minor: string;
}

const EN: KeyFinderLocale = {
  title: "Find the Key of an Audio File",
  subtitle: "Drop in an audio file and we'll detect its key right in your browser — nothing is ever uploaded.",
  dropHint: "Drag & drop an audio file here, or",
  choose: "choose a file",
  analyzing: "Analyzing…",
  keyLabel: "Most likely key",
  relativeLabel: "Relative key",
  camelotLabel: "Camelot code",
  runnerUpLabel: "Runner-up key",
  confidenceLabel: "Confidence",
  previewLabel: "Preview",
  reset: "Analyze another file",
  privacy: "Your file is decoded and analyzed locally in your browser. It never leaves your device.",
  errorDecode: "Sorry, this file could not be decoded. Please try another audio format.",
  lowConfidence: "Low",
  highConfidence: "High",
  mediumConfidence: "Medium",
  major: "Major",
  minor: "Minor",
};

const ZH: KeyFinderLocale = {
  title: "音频文件调性查找",
  subtitle: "拖入音频文件，在浏览器内直接分析调性——文件不会上传到任何服务器。",
  dropHint: "把音频文件拖到这里，或",
  choose: "选择文件",
  analyzing: "分析中…",
  keyLabel: "最可能的调",
  relativeLabel: "相对调",
  camelotLabel: "Camelot 码",
  runnerUpLabel: "次可能的调",
  confidenceLabel: "置信度",
  previewLabel: "试听",
  reset: "分析另一个文件",
  privacy: "文件仅在浏览器本地解码与分析，不会离开你的设备。",
  errorDecode: "抱歉，无法解码该文件，请尝试其他音频格式。",
  lowConfidence: "低",
  highConfidence: "高",
  mediumConfidence: "中",
  major: "大调",
  minor: "小调",
};

const PITCH_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const KRUMHANSL_MAJOR = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88];
const KRUMHANSL_MINOR = [6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17];

// Camelot number for major tonic index (0 = C) and minor tonic index (0 = A).
function camelot(tonic: number, minor: boolean): string {
  // Major: C=8B, C#=9B, ... index offset 8. Minor: A=8A with tonic measured from C.
  const idx = minor ? (tonic + 9) % 12 : tonic; // shift minor tonic so A -> 0
  const num = ((8 - 1 + idx) % 12) + 1;
  return `${num}${minor ? "A" : "B"}`;
}

interface KeyGuess {
  tonic: number; // 0..11, index into PITCH_NAMES (C-based)
  minor: boolean;
  score: number;
  camelot: string;
  label(guess: KeyGuess, locale: KeyFinderLocale): string;
}

function guessLabel(g: KeyGuess, t: KeyFinderLocale): string {
  return `${PITCH_NAMES[g.tonic]} ${g.minor ? t.minor : t.major}`;
}

function correlation(a: number[], b: number[]): number {
  const n = a.length;
  const ma = a.reduce((x, y) => x + y, 0) / n;
  const mb = b.reduce((x, y) => x + y, 0) / n;
  let num = 0;
  let da = 0;
  let db = 0;
  for (let i = 0; i < n; i++) {
    const x = a[i] - ma;
    const y = b[i] - mb;
    num += x * y;
    da += x * x;
    db += y * y;
  }
  const den = Math.sqrt(da * db);
  return den > 0 ? num / den : 0;
}

// Goertzel magnitude of one frequency over a frame.
function goertzel(data: Float32Array, start: number, len: number, freq: number, sampleRate: number): number {
  const k = (2 * Math.PI * freq) / sampleRate;
  const coeff = 2 * Math.cos(k);
  let s1 = 0;
  let s2 = 0;
  const step = Math.max(1, Math.floor(len / 2048));
  let count = 0;
  for (let i = start; i < start + len && count < 2048; i += step, count++) {
    const s0 = data[i] + coeff * s1 - s2;
    s2 = s1;
    s1 = s0;
  }
  return s1 * s1 + s2 * s2 - coeff * s1 * s2;
}

// Chromagram via Goertzel filters at 3 octaves per pitch class, then Krumhansl matching.
async function analyzeKey(buffer: AudioBuffer): Promise<KeyGuess[]> {
  const data = buffer.getChannelData(0);
  const sampleRate = buffer.sampleRate;
  const frameLen = 8192;
  const hop = 32768;
  const maxFrames = 180;

  const chroma = new Array<number>(12).fill(0);
  let frames = 0;
  const limit = Math.min(data.length - frameLen, maxFrames * hop);
  for (let start = 0; start < limit; start += hop, frames++) {
    for (let pc = 0; pc < 12; pc++) {
      let sum = 0;
      for (let oct = 3; oct <= 5; oct++) {
        const freq = 440 * Math.pow(2, (pc - 9) / 12 + (oct - 4));
        sum += goertzel(data, start, frameLen, freq, sampleRate);
      }
      chroma[pc] += Math.sqrt(sum);
    }
  }

  if (frames === 0) return [];
  const total = chroma.reduce((a, b) => a + b, 0);
  if (total <= 0) return [];
  const normalized = chroma.map((v) => v / total);

  const guesses: KeyGuess[] = [];
  for (let tonic = 0; tonic < 12; tonic++) {
    const rotated = normalized.map((_, i) => normalized[(i + tonic) % 12]);
    const maj = correlation(rotated, KRUMHANSL_MAJOR);
    const min = correlation(rotated, KRUMHANSL_MINOR);
    guesses.push({
      tonic,
      minor: false,
      score: maj,
      camelot: camelot(tonic, false),
      label: guessLabel,
    });
    guesses.push({
      tonic,
      minor: true,
      score: min,
      camelot: camelot(tonic, true),
      label: guessLabel,
    });
  }
  guesses.sort((a, b) => b.score - a.score);
  return guesses;
}

export default function KeyFinder({ locale = "en" }: { locale?: "en" | "zh" }) {
  const t = locale === "zh" ? ZH : EN;
  const [fileName, setFileName] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "analyzing" | "done" | "error">("idle");
  const [result, setResult] = useState<KeyGuess[] | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const handleFile = useCallback(async (file: File) => {
    setFileName(file.name);
    setStatus("analyzing");
    setResult(null);
    const url = URL.createObjectURL(file);
    setPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return url;
    });
    try {
      const arrayBuffer = await file.arrayBuffer();
      const AudioCtx: typeof AudioContext =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      try {
        const buffer = await ctx.decodeAudioData(arrayBuffer);
        const guesses = await analyzeKey(buffer);
        if (guesses.length === 0) {
          setStatus("error");
        } else {
          setResult(guesses);
          setStatus("done");
        }
      } finally {
        void ctx.close();
      }
    } catch {
      setStatus("error");
    }
  }, []);

  const reset = () => {
    setFileName(null);
    setResult(null);
    setStatus("idle");
    setPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    if (inputRef.current) inputRef.current.value = "";
  };

  const confidenceText = (c: number) =>
    c >= 0.85 ? t.highConfidence : c >= 0.7 ? t.mediumConfidence : t.lowConfidence;
  const confidenceClass = (c: number) =>
    c >= 0.85 ? "text-[#00873A]" : c >= 0.7 ? "text-[#B45309]" : "text-error";

  const best = result?.[0];
  const relative = best
    ? result?.find((g) => g.minor !== best.minor && g.tonic === (best.tonic + (best.minor ? 3 : 9)) % 12)
    : undefined;
  const runnerUp = result?.find((g) => g !== best && g !== relative);

  return (
    <section className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)] flex flex-col gap-4">
      <header>
        <h2 className="text-2xl font-semibold text-on-surface">{t.title}</h2>
        <p className="text-base text-on-surface-variant mt-1">{t.subtitle}</p>
      </header>

      {status !== "done" ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragEnter={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={(e) => {
            e.preventDefault();
            setDragging(false);
          }}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            const file = e.dataTransfer.files?.[0];
            if (file) void handleFile(file);
          }}
          onClick={() => {
            if (status !== "analyzing") inputRef.current?.click();
          }}
          role="button"
          aria-disabled={status === "analyzing"}
          className={`flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed p-8 text-center transition-colors cursor-pointer select-none focus:outline-none focus:ring-2 focus:ring-[#2563EB]/40 ${
            status === "error"
              ? "border-error bg-[#ffdad6]/40"
              : dragging
                ? "border-[#2563EB] bg-[#eff4ff] ring-2 ring-[#2563EB]/30"
                : "border-outline-variant bg-[#FAF7F2] hover:border-[#2563EB]/60 hover:bg-[#eff4ff]/60"
          }`}
        >
          {status === "analyzing" ? (
            <div className="flex flex-col items-center gap-3" aria-live="polite">
              <span
                className="w-8 h-8 rounded-full border-[3px] border-[#c2c6d6] border-t-[#2563EB] animate-spin"
                aria-hidden="true"
              />
              <p className="text-base text-primary font-medium">{t.analyzing}</p>
              {fileName && <p className="text-xs text-on-surface-variant truncate">{fileName}</p>}
            </div>
          ) : (
            <>
              <svg className="w-8 h-8 text-on-surface-variant" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 16.5V9m0 0l-3 3m3-3l3 3M4 20h16" />
              </svg>
              <p className="text-sm text-on-surface-variant">
                {t.dropHint}{" "}
                <button
                  onClick={() => inputRef.current?.click()}
                  className="text-primary font-medium hover:underline"
                >
                  {t.choose}
                </button>
              </p>
              <input
                ref={inputRef}
                type="file"
                accept="audio/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void handleFile(file);
                }}
              />
              {status === "error" && (
                <p
                  className="text-sm text-error bg-error-container text-on-error-container rounded-lg px-3 py-2 border border-error/30"
                  role="alert"
                >
                  {t.errorDecode}
                </p>
              )}
              {fileName && status === "idle" && (
                <p className="text-xs text-on-surface-variant">{fileName}</p>
              )}
            </>
          )}
        </div>
      ) : (
        best && (
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-[#FAF7F2] rounded-lg border border-outline-variant/30 p-6 text-center">
                <div className="text-4xl font-bold text-primary">{best.label(best, t)}</div>
                <div className="text-sm text-on-surface-variant mt-1">{t.keyLabel}</div>
                <div className={`text-sm font-medium mt-2 ${confidenceClass(best.score)}`}>
                  {t.confidenceLabel}: {confidenceText(best.score)}
                </div>
                {fileName && (
                  <div className="text-xs text-on-surface-variant mt-2 truncate">{fileName}</div>
                )}
              </div>
              <div className="flex flex-col gap-4">
                {relative && (
                  <div className="bg-[#FAF7F2] rounded-lg border border-outline-variant/30 p-4 text-center">
                    <div className="text-2xl font-semibold text-on-surface">{relative.label(relative, t)}</div>
                    <div className="text-sm text-on-surface-variant mt-1">{t.relativeLabel}</div>
                  </div>
                )}
                <div className="bg-[#FAF7F2] rounded-lg border border-outline-variant/30 p-4 text-center">
                  <div className="text-2xl font-semibold text-on-surface tabular-nums">{best.camelot}</div>
                  <div className="text-sm text-on-surface-variant mt-1">{t.camelotLabel}</div>
                </div>
                {runnerUp && (
                  <div className="bg-[#FAF7F2] rounded-lg border border-outline-variant/30 p-4 text-center">
                    <div className="text-2xl font-semibold text-on-surface">{runnerUp.label(runnerUp, t)}</div>
                    <div className="text-sm text-on-surface-variant mt-1">{t.runnerUpLabel}</div>
                  </div>
                )}
              </div>
            </div>
            {previewUrl && (
              <div className="flex flex-col gap-2">
                <div className="text-sm font-medium text-on-surface">{t.previewLabel}</div>
                <audio controls src={previewUrl} className="w-full" preload="metadata" />
              </div>
            )}
          </div>
        )
      )}

      <div className="flex items-center justify-between gap-4">
        <p className="text-xs text-on-surface-variant">{t.privacy}</p>
        {status === "done" && (
          <button
            onClick={reset}
            className="text-sm font-medium text-primary border border-primary rounded-lg px-4 py-2 hover:bg-primary/5 transition-colors shrink-0"
          >
            {t.reset}
          </button>
        )}
      </div>
    </section>
  );
}
