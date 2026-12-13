"use client";

import { useCallback, useRef, useState } from "react";

export interface AudioBpmLocale {
  title: string;
  subtitle: string;
  dropHint: string;
  choose: string;
  analyzing: string;
  bpmLabel: string;
  confidenceLabel: string;
  halfLabel: string;
  doubleLabel: string;
  reset: string;
  privacy: string;
  errorDecode: string;
  lowConfidence: string;
  highConfidence: string;
  mediumConfidence: string;
}

const EN: AudioBpmLocale = {
  title: "Find BPM from an Audio File",
  subtitle: "Drop in an audio file and we'll analyze the tempo right in your browser — nothing is ever uploaded.",
  dropHint: "Drag & drop an audio file here, or",
  choose: "choose a file",
  analyzing: "Analyzing…",
  bpmLabel: "BPM",
  confidenceLabel: "Confidence",
  halfLabel: "Half speed",
  doubleLabel: "Double speed",
  reset: "Analyze another file",
  privacy: "Your file is decoded and analyzed locally in your browser. It never leaves your device.",
  errorDecode: "Sorry, this file could not be decoded. Please try another audio format.",
  lowConfidence: "Low",
  highConfidence: "High",
  mediumConfidence: "Medium",
};

const ZH: AudioBpmLocale = {
  title: "音频文件测 BPM",
  subtitle: "拖入音频文件，在浏览器内直接分析速度——文件不会上传到任何服务器。",
  dropHint: "把音频文件拖到这里，或",
  choose: "选择文件",
  analyzing: "分析中…",
  bpmLabel: "BPM",
  confidenceLabel: "置信度",
  halfLabel: "半速",
  doubleLabel: "倍速",
  reset: "分析另一个文件",
  privacy: "文件仅在浏览器本地解码与分析，不会离开你的设备。",
  errorDecode: "抱歉，无法解码该文件，请尝试其他音频格式。",
  lowConfidence: "低",
  highConfidence: "高",
  mediumConfidence: "中",
};

interface BpmResult {
  bpm: number;
  confidence: number; // 0..1
}

// Rough energy-onset based tempo estimation, fully client-side.
async function analyzeBpm(buffer: AudioBuffer): Promise<BpmResult> {
  const data = buffer.getChannelData(0);
  const sampleRate = buffer.sampleRate;

  // 1. Onset detection via spectral-energy flux on small windows (~11.6ms).
  const hop = Math.max(1, Math.floor(sampleRate / 86));
  const win = hop * 2;
  const energies: number[] = [];
  for (let i = 0; i + win <= data.length; i += hop) {
    let sum = 0;
    for (let j = i; j < i + win; j += 4) {
      sum += data[j] * data[j];
    }
    energies.push(sum);
  }

  if (energies.length < 2) return { bpm: 120, confidence: 0.1 };

  // 2. Difference signal (positive flux) → onset strength envelope.
  const flux: number[] = [];
  for (let i = 1; i < energies.length; i++) {
    flux.push(Math.max(0, energies[i] - energies[i - 1]));
  }
  // Smooth envelope.
  const smoothed: number[] = [];
  for (let i = 0; i < flux.length; i++) {
    let sum = 0;
    let n = 0;
    for (let j = Math.max(0, i - 2); j <= Math.min(flux.length - 1, i + 2); j++) {
      sum += flux[j];
      n++;
    }
    smoothed.push(sum / n);
  }

  // 3. Autocorrelation of the onset envelope over 40–250 BPM lags.
  const secondsPerFrame = hop / sampleRate;
  const mean = smoothed.reduce((a, b) => a + b, 0) / smoothed.length;
  const centered = smoothed.map((v) => v - mean);
  let energy = 0;
  for (const v of centered) energy += v * v;
  if (energy <= 0) return { bpm: 120, confidence: 0.1 };

  const minLag = Math.floor(60 / 250 / secondsPerFrame);
  const maxLag = Math.ceil(60 / 40 / secondsPerFrame);
  const scores: { lag: number; score: number }[] = [];
  for (let lag = minLag; lag <= maxLag && lag < centered.length; lag++) {
    let sum = 0;
    for (let i = 0; i + lag < centered.length; i++) {
      sum += centered[i] * centered[i + lag];
    }
    scores.push({ lag, score: sum / energy });
  }
  if (scores.length === 0) return { bpm: 120, confidence: 0.1 };

  scores.sort((a, b) => b.score - a.score);
  const best = scores[0];
  let bpm = 60 / (best.lag * secondsPerFrame);
  let confidence = Math.min(1, Math.max(0, best.score * 4));

  // 4. Fold into a sensible 70–180 BPM range.
  while (bpm < 70) bpm *= 2;
  while (bpm > 180) bpm /= 2;

  // Peak sharpening for confidence: compare best to second best.
  if (scores.length > 1) {
    const ratio = best.score / Math.max(scores[1].score, 1e-9);
    confidence = Math.min(1, confidence * Math.min(1.5, ratio));
  }

  return { bpm, confidence };
}

export default function AudioBpm({ locale = "en" }: { locale?: "en" | "zh" }) {
  const t = locale === "zh" ? ZH : EN;
  const [fileName, setFileName] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "analyzing" | "done" | "error">("idle");
  const [result, setResult] = useState<BpmResult | null>(null);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const handleFile = useCallback(
    async (file: File) => {
      setFileName(file.name);
      setStatus("analyzing");
      setResult(null);
      try {
        const arrayBuffer = await file.arrayBuffer();
        const AudioCtx: typeof AudioContext =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const ctx = new AudioCtx();
        try {
          const buffer = await ctx.decodeAudioData(arrayBuffer);
          const r = await analyzeBpm(buffer);
          setResult(r);
          setStatus("done");
        } finally {
          void ctx.close();
        }
      } catch {
        setStatus("error");
      }
    },
    []
  );

  const reset = () => {
    setFileName(null);
    setResult(null);
    setStatus("idle");
    if (inputRef.current) inputRef.current.value = "";
  };

  const confidenceText = (c: number) =>
    c >= 0.6 ? t.highConfidence : c >= 0.35 ? t.mediumConfidence : t.lowConfidence;
  const confidenceClass = (c: number) =>
    c >= 0.6 ? "text-[#00873A]" : c >= 0.35 ? "text-[#B45309]" : "text-error";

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
        result && (
          <div className="flex flex-col gap-4">
            <div className="bg-[#FAF7F2] rounded-lg border border-outline-variant/30 p-6 text-center">
              <div className="text-5xl font-bold text-primary tabular-nums">
                {result.bpm.toFixed(1)}
              </div>
              <div className="text-sm text-on-surface-variant mt-1">{t.bpmLabel}</div>
              <div className={`text-sm font-medium mt-2 ${confidenceClass(result.confidence)}`}>
                {t.confidenceLabel}: {confidenceText(result.confidence)}
              </div>
              {fileName && (
                <div className="text-xs text-on-surface-variant mt-2 truncate">{fileName}</div>
              )}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-[#FAF7F2] rounded-lg border border-outline-variant/30 p-4 text-center">
                <div className="text-2xl font-semibold text-on-surface tabular-nums">
                  {(result.bpm / 2).toFixed(1)}
                </div>
                <div className="text-sm text-on-surface-variant mt-1">{t.halfLabel}</div>
              </div>
              <div className="bg-[#FAF7F2] rounded-lg border border-outline-variant/30 p-4 text-center">
                <div className="text-2xl font-semibold text-on-surface tabular-nums">
                  {(result.bpm * 2).toFixed(1)}
                </div>
                <div className="text-sm text-on-surface-variant mt-1">{t.doubleLabel}</div>
              </div>
            </div>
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
