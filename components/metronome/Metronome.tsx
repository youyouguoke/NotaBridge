"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  MAX_BPM,
  MIN_BPM,
  TIME_SIGNATURES,
  TimeSignature,
  addTap,
  beatDurationMs,
  clampBpm,
  formatTimeSignature,
  tapsToBpm,
} from "@/lib/metronome";

export interface MetronomeLocale {
  title: string;
  subtitle: string;
  bpmLabel: string;
  timeSignatureLabel: string;
  start: string;
  stop: string;
  tap: string;
  reset: string;
  beatNames: string[]; // short labels per beat position
  measureLabel: string;
  privacy: string;
}

const EN: MetronomeLocale = {
  title: "Online Metronome",
  subtitle:
    "Set a tempo, pick a time signature, and practice with an accented click — right in your browser.",
  bpmLabel: "BPM",
  timeSignatureLabel: "Time signature",
  start: "Start",
  stop: "Stop",
  tap: "Tap tempo (or press Space)",
  reset: "Reset",
  beatNames: ["1", "2", "3", "4", "5", "6", "7"],
  measureLabel: "Measure",
  privacy:
    "Runs entirely in your browser with the Web Audio API. No audio or data leaves your device.",
};

const ZH: MetronomeLocale = {
  title: "在线节拍器",
  subtitle: "设置速度、选择拍号，跟着带重音的节拍声练习——全程在浏览器本地完成。",
  bpmLabel: "BPM",
  timeSignatureLabel: "拍号",
  start: "开始",
  stop: "停止",
  tap: "点击测速（或按空格键）",
  reset: "重置",
  beatNames: ["1", "2", "3", "4", "5", "6", "7"],
  measureLabel: "小节",
  privacy: "全部使用 Web Audio API 在浏览器本地运行，不会上传任何数据。",
};

const TEMPO_PRESETS = [
  { name: "Largo", zhName: "广板", bpm: 50, note: "very slow and broad" },
  { name: "Adagio", zhName: "慢板", bpm: 70, note: "slow, at ease" },
  { name: "Andante", zhName: "行板", bpm: 90, note: "at a walking pace" },
  { name: "Moderato", zhName: "中板", bpm: 110, note: "moderate" },
  { name: "Allegro", zhName: "快板", bpm: 140, note: "fast and cheerful" },
  { name: "Vivace", zhName: "活泼地", bpm: 170, note: "lively" },
  { name: "Presto", zhName: "急板", bpm: 190, note: "very fast" },
];

export default function Metronome({ locale = "en" }: { locale?: "en" | "zh" }) {
  const t = locale === "zh" ? ZH : EN;
  const [bpm, setBpm] = useState(120);
  const [ts, setTs] = useState<TimeSignature>(TIME_SIGNATURES[2]);
  const [running, setRunning] = useState(false);
  const [beatIndex, setBeatIndex] = useState(0); // flashed beat within measure
  const [taps, setTaps] = useState<number[]>([]);

  const ctxRef = useRef<AudioContext | null>(null);
  const timerRef = useRef<number | null>(null);
  const nextBeatTimeRef = useRef(0);
  const beatRef = useRef(0);
  const bpmRef = useRef(bpm);
  const tsRef = useRef(ts);

  bpmRef.current = bpm;
  tsRef.current = ts;

  const ensureCtx = useCallback((): AudioContext => {
    if (!ctxRef.current) {
      const AudioCtx: typeof AudioContext =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      ctxRef.current = new AudioCtx();
    }
    if (ctxRef.current.state === "suspended") void ctxRef.current.resume();
    return ctxRef.current;
  }, []);

  const playClick = useCallback(
    (ctx: AudioContext, when: number, accent: boolean) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = accent ? 1600 : 1000;
      gain.gain.setValueAtTime(accent ? 0.6 : 0.35, when);
      gain.gain.exponentialRampToValueAtTime(0.001, when + 0.05);
      osc.connect(gain).connect(ctx.destination);
      osc.start(when);
      osc.stop(when + 0.06);
    },
    []
  );

  const stop = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setRunning(false);
    setBeatIndex(0);
    beatRef.current = 0;
  }, []);

  const start = useCallback(() => {
    const ctx = ensureCtx();
    nextBeatTimeRef.current = ctx.currentTime + 0.1;
    beatRef.current = 0;
    setRunning(true);
    setBeatIndex(0);

    timerRef.current = window.setInterval(() => {
      const c = ctxRef.current;
      if (!c) return;
      const duration = beatDurationMs(bpmRef.current) / 1000;
      // Schedule any beats whose time has come while staying ahead slightly.
      while (nextBeatTimeRef.current < c.currentTime + 0.15) {
        const beat = beatRef.current % tsRef.current.beats;
        playClick(c, nextBeatTimeRef.current, beat === 0);
        // Visual flash is synced approximately to when the click sounds.
        const delay = Math.max(0, (nextBeatTimeRef.current - c.currentTime) * 1000);
        window.setTimeout(() => setBeatIndex(beat), delay);
        beatRef.current += 1;
        nextBeatTimeRef.current += duration;
      }
    }, 25);
  }, [ensureCtx, playClick]);

  useEffect(() => () => stop(), [stop]);

  const tapsRef = useRef<number[]>([]);
  const registerTap = useCallback(() => {
    const next = addTap(tapsRef.current, performance.now());
    tapsRef.current = next;
    setTaps(next);
    const detected = tapsToBpm(next);
    if (detected !== null) setBpm(detected);
  }, []);

  const resetTaps = useCallback(() => {
    tapsRef.current = [];
    setTaps([]);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        const target = e.target as HTMLElement | null;
        if (target && ["BUTTON", "A", "INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) {
          return;
        }
        e.preventDefault();
        registerTap();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [registerTap]);

  const handleBpmInput = (value: string) => {
    const n = Number(value);
    if (value === "" ) { setBpm(MIN_BPM); return; }
    if (Number.isFinite(n)) setBpm(clampBpm(n));
  };

  const changeTs = (index: number) => {
    setTs(TIME_SIGNATURES[index]);
    beatRef.current = 0;
    setBeatIndex(0);
  };

  const applyPreset = (bpm: number) => {
    const next = clampBpm(bpm);
    setBpm(next);
    changeTs(TIME_SIGNATURES.findIndex((x) => x.beats === 4 && x.unit === 4));
    bpmRef.current = next;
    // Immediate audible preview: one accented measure of four clicks.
    const ctx = ensureCtx();
    const t0 = ctx.currentTime + 0.05;
    const dur = beatDurationMs(next) / 1000;
    for (let i = 0; i < 4; i++) playClick(ctx, t0 + i * dur, i === 0);
  };

  return (
    <section className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)] flex flex-col gap-5">
      <header>
        <h2 className="text-2xl font-semibold text-on-surface">{t.title}</h2>
        <p className="text-base text-on-surface-variant mt-1">{t.subtitle}</p>
      </header>

      {/* Italian tempo-marking presets: one click sets BPM + time signature
          and plays a short preview of the click at that speed. */}
      <div className="flex flex-col gap-2">
        <p className="text-sm text-on-surface-variant">
          {locale === "zh"
            ? "速度术语预设：点一下即设定速度与拍号，并即时试听。"
            : "Tempo markings made easy: tap a term to set the speed (and time signature) and hear it instantly."}
        </p>
        <div className="flex flex-wrap gap-2">
          {TEMPO_PRESETS.map((p) => (
            <button
              key={p.name}
              type="button"
              onClick={() => applyPreset(p.bpm)}
              title={`${p.bpm} BPM — ${p.note}`}
              className="px-3 py-1.5 rounded-full bg-[#FAF7F2] border border-outline-variant/40 text-sm text-on-surface hover:bg-[#eff4ff] hover:border-[#2563EB]/60 transition-colors"
            >
              <span className="font-medium">{locale === "zh" ? p.zhName : p.name}</span>
              <span className="text-on-surface-variant tabular-nums"> {p.bpm}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Beat indicators */}
      <div className="flex items-center justify-center gap-3 py-2" aria-hidden="true">
        {Array.from({ length: ts.beats }).map((_, i) => {
          const active = running && beatIndex === i;
          return (
            <div
              key={i}
              className={`w-10 h-10 md:w-12 md:h-12 rounded-full flex items-center justify-center text-sm font-bold tabular-nums transition-all duration-75 ${
                active
                  ? i === 0
                    ? "bg-[#00873A] text-white scale-110 shadow-lg"
                    : "bg-[#2563EB] text-white scale-110 shadow-lg"
                  : i === 0
                    ? "bg-[#00873A]/10 text-[#006B2C] border-2 border-[#00873A]/40"
                    : "bg-[#FAF7F2] text-on-surface-variant border-2 border-outline-variant/40"
              }`}
            >
              {t.beatNames[i]}
            </div>
          );
        })}
      </div>

      {/* BPM control */}
      <div className="flex items-center justify-center gap-4">
        <button
          type="button"
          onClick={() => setBpm((b) => clampBpm(b - 1))}
          className="w-10 h-10 rounded-full bg-[#FAF7F2] border border-outline-variant/40 text-xl text-on-surface hover:bg-[#eff4ff] transition-colors"
          aria-label="-1 BPM"
        >
          −
        </button>
        <div className="text-center">
          <div className="text-5xl font-bold text-primary tabular-nums">{bpm}</div>
          <div className="text-sm text-on-surface-variant mt-1">{t.bpmLabel}</div>
        </div>
        <button
          type="button"
          onClick={() => setBpm((b) => clampBpm(b + 1))}
          className="w-10 h-10 rounded-full bg-[#FAF7F2] border border-outline-variant/40 text-xl text-on-surface hover:bg-[#eff4ff] transition-colors"
          aria-label="+1 BPM"
        >
          +
        </button>
      </div>

      <input
        type="range"
        min={MIN_BPM}
        max={MAX_BPM}
        value={bpm}
        onChange={(e) => setBpm(clampBpm(Number(e.target.value)))}
        className="w-full accent-[#2563EB]"
        aria-label={t.bpmLabel}
      />

      {/* Time signature + BPM number input */}
      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-1">
          <label htmlFor="met-ts" className="text-sm text-on-surface-variant">
            {t.timeSignatureLabel}
          </label>
          <select
            id="met-ts"
            value={TIME_SIGNATURES.findIndex((x) => x.beats === ts.beats && x.unit === ts.unit)}
            onChange={(e) => changeTs(Number(e.target.value))}
            className="bg-[#FAF7F2] border border-outline-variant/40 rounded-lg p-2 text-base text-on-surface focus:border-[#2563EB] outline-none"
          >
            {TIME_SIGNATURES.map((sig, i) => (
              <option key={formatTimeSignature(sig)} value={i}>
                {formatTimeSignature(sig)}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="met-bpm" className="text-sm text-on-surface-variant">
            {t.bpmLabel} ({MIN_BPM}–{MAX_BPM})
          </label>
          <input
            id="met-bpm"
            type="number"
            min={MIN_BPM}
            max={MAX_BPM}
            value={bpm}
            onChange={(e) => handleBpmInput(e.target.value)}
            className="bg-[#FAF7F2] border border-outline-variant/40 rounded-lg p-2 text-base text-on-surface tabular-nums focus:border-[#2563EB] outline-none"
          />
        </div>
      </div>

      {/* Transport + tap */}
      <div className="flex flex-col gap-3">
        <button
          onClick={() => (running ? stop() : start())}
          className={`w-full font-medium text-base py-4 rounded-lg transition-colors ${
            running
              ? "bg-[#ba1a1a] hover:bg-[#93000a] text-white"
              : "bg-[#2563EB] hover:bg-[#1D4ED8] active:bg-[#1D4ED8] text-white"
          }`}
        >
          {running ? t.stop : t.start}
        </button>
        <button
          onClick={registerTap}
          className="w-full font-medium text-base py-3 rounded-lg border border-[#2563EB] text-[#2563EB] hover:bg-[#eff4ff] transition-colors"
        >
          {t.tap}
        </button>
        <div className="flex items-center justify-between gap-4">
          <p className="text-xs text-on-surface-variant">{t.privacy}</p>
          <button
            onClick={() => {
              resetTaps();
              setBpm(120);
            }}
            className="text-sm font-medium text-on-surface-variant hover:text-primary transition-colors underline shrink-0"
          >
            {t.reset}
          </button>
        </div>
      </div>
    </section>
  );
}
