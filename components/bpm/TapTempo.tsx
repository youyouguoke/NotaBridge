"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export interface TapTempoLocale {
  title: string;
  subtitle: string;
  tap: string;
  reset: string;
  bpmLabel: string;
  tapsLabel: string;
  hint: string;
  empty: string;
}

const EN: TapTempoLocale = {
  title: "Tap Tempo",
  subtitle: "Tap the space bar or the button in rhythm with the music to measure its BPM.",
  tap: "Tap here (or press Space)",
  reset: "Reset",
  bpmLabel: "BPM",
  tapsLabel: "Taps",
  hint: "Keep tapping for a few seconds — the reading stabilizes as you continue.",
  empty: "—",
};

const ZH: TapTempoLocale = {
  title: "点击测速",
  subtitle: "跟着音乐节奏按空格键或点击按钮，即可实时测出 BPM。",
  tap: "点这里打拍子（或按空格键）",
  reset: "重置",
  bpmLabel: "BPM",
  tapsLabel: "点击次数",
  hint: "连续打拍几秒钟，读数会越来越稳定。",
  empty: "—",
};

// Ignore taps that are too far apart (user stopped tapping).
const MAX_INTERVAL_MS = 2500;
// Use the last N intervals for a stable, responsive average.
const WINDOW = 8;

export default function TapTempo({ locale = "en" }: { locale?: "en" | "zh" }) {
  const t = locale === "zh" ? ZH : EN;
  const [taps, setTaps] = useState<number[]>([]);
  const tapsRef = useRef<number[]>([]);

  const registerTap = useCallback(() => {
    const now = performance.now();
    const next = [...tapsRef.current, now].filter(
      (ts) => now - ts <= MAX_INTERVAL_MS * (tapsRef.current.length ? 2 : 1)
    );
    tapsRef.current = next;
    setTaps(next);
  }, []);

  const reset = useCallback(() => {
    tapsRef.current = [];
    setTaps([]);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        // Avoid triggering while a button/link is focused (space activates it too).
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

  const count = taps.length;
  let bpm: number | null = null;
  if (count >= 2) {
    const recent = taps.slice(-(WINDOW + 1));
    const intervals: number[] = [];
    for (let i = 1; i < recent.length; i++) {
      intervals.push(recent[i] - recent[i - 1]);
    }
    const avg = intervals.reduce((a, b) => a + b, 0) / intervals.length;
    bpm = 60000 / avg;
  }

  return (
    <section className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)] flex flex-col gap-4">
      <header>
        <h2 className="text-2xl font-semibold text-on-surface">{t.title}</h2>
        <p className="text-base text-on-surface-variant mt-1">{t.subtitle}</p>
      </header>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-[#FAF7F2] rounded-lg border border-outline-variant/30 p-4 text-center">
          <div className="text-4xl font-bold text-primary tabular-nums">
            {bpm !== null ? Math.round(bpm) : t.empty}
          </div>
          <div className="text-sm text-on-surface-variant mt-1">{t.bpmLabel}</div>
        </div>
        <div className="bg-[#FAF7F2] rounded-lg border border-outline-variant/30 p-4 text-center">
          <div className="text-4xl font-bold text-on-surface tabular-nums">{count}</div>
          <div className="text-sm text-on-surface-variant mt-1">{t.tapsLabel}</div>
        </div>
      </div>

      <button
        onClick={registerTap}
        className="w-full bg-[#2563EB] hover:bg-[#1D4ED8] active:bg-[#1D4ED8] text-white font-medium text-base py-4 rounded-lg transition-colors"
      >
        {t.tap}
      </button>

      <div className="flex items-center justify-between gap-4">
        <p className="text-xs text-on-surface-variant">{t.hint}</p>
        <button
          onClick={reset}
          className="text-sm font-medium text-on-surface-variant hover:text-primary transition-colors underline shrink-0"
        >
          {t.reset}
        </button>
      </div>
    </section>
  );
}
