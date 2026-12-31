"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { parseJianpuWithErrors } from "@/lib/music-engine/parser/parser";
import { ScoreAST, RowGroups } from "@/lib/music-engine/ast/types";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import JianpuRenderer, { JianpuRendererRef } from "./JianpuRenderer";
import type { StaffRendererRef } from "./StaffRenderer";
import AlignedStaffRenderer from "./AlignedStaffRenderer";
import AlignedStaffComparison, {
  closeMeasuresOnNewlines,
  layoutStaffFromJianpu,
  CONVERTER_NOTATION_FRAME_CLASS,
  CONVERTER_NOTATION_FRAME_STYLE,
  CONVERTER_NOTATION_SECTION_CLASS,
  CONVERTER_STAFF_SHELL_CLASS,
  CONVERTER_STAFF_SHELL_STYLE,
} from "./AlignedStaffComparison";
import { Song } from "@/lib/songs";
import ExportToolbar from "./ExportToolbar";
import SyntaxGuide from "./SyntaxGuide";
import SymbolPanel from "./SymbolPanel";
import KeyHint from "./KeyHint";
import Link from "next/link";
import { trackEvent } from "@/app/Analytics";
import { DEFAULT_MEASURES_PER_ROW, computeRowAssignments } from "@/lib/music-engine/render/layout";

const KEYS = ["C", "G", "D", "F", "Bb"] as const;
const TIMES = ["4/4", "3/4", "2/4", "6/8"] as const;

export interface ConverterLocale {
  title: string;
  subtitle: string;
  keyLabel: string;
  timeLabel: string;
  tempoLabel: string;
  notationPlaceholder: string;
  lyricsPlaceholder: string;
  syntaxHint: string;
  resetExample: string;
  compareLibrary: string;
  tabNumbered: string;
  tabStaff: string;
  tabCompare: string;
  staffLabel: string;
  errorsTitle?: string;
}

const EN_LOCALE: ConverterLocale = {
  title: "Enter Numbered Notation",
  subtitle: "Type your music numbers below to generate staff notation instantly. Staff → Numbered is coming soon.",
  keyLabel: "Key",
  timeLabel: "Time",
  tempoLabel: "Tempo",
  notationPlaceholder: "Enter notation here...\nExample: 1 2 3 4 | 5 6 7 1' | 1, 2, 3, 4 | 5 - - -",
  lyricsPlaceholder: "Enter lyrics (optional)...",
  syntaxHint: "Use _ for shorter notes: 1_ = eighth note, 1__ = sixteenth note, 1- = half note, 1-- = whole note. 1' = high 1 (dot above), 1, = low 1 (dot below).",
  resetExample: "Reset Example",
  compareLibrary: "Compare Library",
  tabNumbered: "Numbered",
  tabStaff: "Staff",
  tabCompare: "Compare",
  staffLabel: "Staff Notation",
};

export const ZH_LOCALE: ConverterLocale = {
  title: "输入简谱",
  subtitle: "在下方输入数字简谱，即可自动生成五线谱。五线谱转简谱功能即将上线。",
  keyLabel: "调号",
  timeLabel: "拍号",
  tempoLabel: "速度",
  notationPlaceholder: "在此输入简谱...\n例如：1 2 3 4 | 5 6 7 1' | 1, 2, 3, 4 | 5 - - -",
  lyricsPlaceholder: "输入歌词（可选）...",
  syntaxHint: "节奏标记：1_ = 八分音符，1__ = 十六分音符，1- = 二分音符，1-- = 全音符。1' = 高音 1（上方加点），1, = 低音 1（下方加点）。",
  resetExample: "重置示例",
  compareLibrary: "谱例库",
  tabNumbered: "简谱",
  tabStaff: "五线谱",
  tabCompare: "对照",
  staffLabel: "五线谱",
};

interface ConverterProps {
  locale?: "en" | "zh";
}

export default function Converter({ locale = "en" }: ConverterProps) {
  const t = locale === "zh" ? ZH_LOCALE : EN_LOCALE;
  const [source, setSource] = useState("1 1 5 5 | 6 6 5 -\n4 4 3 3 | 2 2 1 -");
  const [lyrics, setLyrics] = useState("Twin kle twin kle | lit tle star | How I won der | what you are");
  const [key, setKey] = useState<string>("C");
  const [time, setTime] = useState<string>("4/4");
  const [tempo, setTempo] = useState(120);
  const [view, setView] = useState<"numbered" | "staff" | "compare">("numbered");
  const [errors, setErrors] = useState<string[]>([]);

  const notationRef = useRef<HTMLTextAreaElement | null>(null);
  const jianpuRef = useRef<JianpuRendererRef | null>(null);
  const staffRef = useRef<StaffRendererRef | null>(null);
  const staffFrameRef = useRef<HTMLDivElement | null>(null);
  const previewRef = useRef<HTMLDivElement | null>(null);
  // Safe fallback below the narrowest observed preview content width (~508px);
  // never seed the renderers with the old 720px default that overflowed.
  const [previewWidth, setPreviewWidth] = useState(480);
  const [staffFrameWidth, setStaffFrameWidth] = useState(0);

  const score: ScoreAST = useMemo(() => {
    const [numerator, denominator] = time.split("/").map(Number);
    const result = parseJianpuWithErrors(closeMeasuresOnNewlines(source), {
      metadata: { title: "Untitled" },
      keySignature: { tonic: key, mode: "major" },
      timeSignature: { numerator, denominator },
      tempo,
      lyrics,
    });
    if (result.success) {
      setErrors([]);
      return result.score;
    }
    setErrors(result.errors);
    // A duration overflow is a warning, not a reason to blank the page.
    // Keep the notes the parser already recognized so jianpu and staff still draw.
    if (result.score) {
      return result.score;
    }
    return {
      metadata: { title: "Untitled" },
      keySignature: { tonic: key, mode: "major" },
      timeSignature: { numerator, denominator },
      tempo,
      measures: [],
    };
  }, [source, lyrics, key, time, tempo]);

  // The shared comparison component takes a Song-shaped descriptor; build it
  // from the live converter state so the preview always mirrors user input.
  const compareSong = useMemo(
    () =>
      ({
        id: "converter-preview",
        title: score.metadata?.title ?? "Untitled",
        key,
        time,
        tempo,
        notation: source,
        lyrics,
        measuresPerRow: DEFAULT_MEASURES_PER_ROW,
      }) as unknown as Song,
    [score, key, time, tempo, source, lyrics]
  );

  // Line grouping derived from the user's input: each non-empty line of the
  // notation textarea becomes exactly one output row, holding as many
  // measures as that line has |-separated sections. This RowGroups array is
  // the single line-breaking source for both the jianpu and the staff
  // notation (computeScoreLayout uses explicit groups verbatim when given a
  // row-groups array as its measuresPerRow argument). When the line-derived
  // measure counts do not add up to the parsed measure count (unparsable or
  // trailing text), fall back to the default fixed grouping so the layout
  // never indexes past the parsed measures. Empty or all-whitespace input
  // yields zero measures and the renderers emit nothing, so no empty rows.
  const inputRowGroups: RowGroups = useMemo(() => {
    const counts = source
      .split(/\r?\n/)
      .map((line) => line.split("|").filter((seg) => seg.trim().length > 0).length)
      .filter((count) => count > 0);
    const total = counts.reduce((sum, count) => sum + count, 0);
    if (total === 0 || total !== score.measures.length) {
      return computeRowAssignments(score.measures.length, DEFAULT_MEASURES_PER_ROW);
    }
    let start = 0;
    return counts.map((count) => {
      const group: number[] = [];
      for (let i = 0; i < count; i++) group.push(start++);
      return group;
    });
  }, [source, score]);

  useEffect(() => {
    const el = previewRef.current;
    if (!el) return;
    const update = () => {
      setPreviewWidth(Math.max(1, Math.floor(el.clientWidth - 32)));
    };
    update();
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(update) : null;
    observer?.observe(el);
    return () => observer?.disconnect();
  }, []);

  useEffect(() => {
    if (view !== "staff") return;
    const el = staffFrameRef.current;
    if (!el) return;
    const update = () => {
      const next = Math.floor(el.clientWidth);
      if (next > 0) setStaffFrameWidth(next);
    };
    update();
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(update) : null;
    observer?.observe(el);
    return () => observer?.disconnect();
  }, [view]);

  // Render at the ResizeObserver-measured preview content width exactly —
  // no 480px floor: the floor squeezed the jianpu into a narrower panel than
  // the preview, forcing lyrics to overlap. Lyric font sizing in
  // JianpuRenderer adapts to the (possibly small) beat width instead.
  const renderWidth = previewWidth;
  // Same measured notation-frame width Compare uses for layoutStaffFromJianpu.
  const staffLayoutWidth = staffFrameWidth > 0 ? staffFrameWidth : Math.max(1, renderWidth);
  const staffLayout = useMemo(
    () => layoutStaffFromJianpu(score, staffLayoutWidth, source, inputRowGroups),
    [score, staffLayoutWidth, source, inputRowGroups]
  );

  const tabs: { key: "numbered" | "staff" | "compare"; label: string }[] = [
    { key: "numbered", label: t.tabNumbered },
    { key: "staff", label: t.tabStaff },
    { key: "compare", label: t.tabCompare },
  ];

  return (
    <>
      <Header />
      <main className="converter-workspace flex-grow min-w-0 max-w-[1280px] mx-auto w-full px-4 md:px-16 py-8">
        <div className="grid min-w-0 grid-cols-1 lg:grid-cols-[1fr_1.4fr] gap-8">
          {/* Input Panel */}
          <section className="bg-surface-container-lowest rounded-xl border border-outline-variant/50 p-6 flex flex-col gap-6 h-full">
            <header>
              <h1 className="text-2xl font-semibold text-on-surface">{t.title}</h1>
              <p className="text-base text-on-surface-variant mt-2">{t.subtitle}</p>
            </header>

            <div className="flex flex-wrap gap-4 bg-surface p-3 rounded-lg border border-outline-variant/30">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-on-surface-variant">{t.keyLabel}</span>
                <select
                  value={key}
                  onChange={(e) => setKey(e.target.value)}
                  className="bg-surface-container-lowest border border-outline-variant rounded p-1 text-base focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                >
                  {KEYS.map((k) => (
                    <option key={k} value={k}>
                      {k} Major
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-on-surface-variant">{t.timeLabel}</span>
                <select
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="bg-surface-container-lowest border border-outline-variant rounded p-1 text-base focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                >
                  {TIMES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-on-surface-variant">{t.tempoLabel}</span>
                <input
                  type="number"
                  value={tempo}
                  onChange={(e) => setTempo(Number(e.target.value))}
                  className="bg-surface-container-lowest border border-outline-variant rounded p-1 text-base w-20 focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                />
              </div>
            </div>

            <KeyHint keyTonic={key} locale={locale} />

            <div className="flex-grow flex flex-col gap-2">
              <SymbolPanel
                locale={locale}
                onInsert={(char) => {
                  const el = notationRef.current;
                  if (!el) {
                    setSource((prev) => prev + char);
                    return;
                  }
                  const start = el.selectionStart ?? source.length;
                  const end = el.selectionEnd ?? source.length;
                  const next = source.slice(0, start) + char + source.slice(end);
                  setSource(next);
                  const caret = start + char.length;
                  requestAnimationFrame(() => {
                    el.focus();
                    el.setSelectionRange(caret, caret);
                  });
                }}
              />
              <textarea
                ref={notationRef}
                value={source}
                onChange={(e) => setSource(e.target.value)}
                className="flex-grow min-h-[160px] w-full bg-surface-container-lowest border border-outline-variant rounded-lg p-4 font-mono text-lg resize-none focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                placeholder={t.notationPlaceholder}
              />
              <textarea
                value={lyrics}
                onChange={(e) => setLyrics(e.target.value)}
                className="min-h-[80px] w-full bg-surface-container-lowest border border-outline-variant rounded-lg p-4 font-mono text-base resize-none focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                placeholder={t.lyricsPlaceholder}
              />
              <p className="text-xs text-on-surface-variant">{t.syntaxHint}</p>
            </div>

            <SyntaxGuide locale={locale} />

            <div className="flex items-center justify-between pt-2">
              <button
                onClick={() => {
                  setSource("1 1 5 5 | 6 6 5 -\n4 4 3 3 | 2 2 1 -");
                  setLyrics("Twin kle twin kle | lit tle star | How I won der | what you are");
                }}
                className="text-sm font-medium text-on-surface-variant hover:text-primary transition-colors underline"
              >
                {t.resetExample}
              </button>
              <Link
                href={locale === "zh" ? "/zh/compare" : "/compare"}
                prefetch={false}
                className="text-sm font-medium text-primary border border-primary rounded-lg px-4 py-2 hover:bg-primary/5 transition-colors"
              >
                {t.compareLibrary}
              </Link>
            </div>
          </section>

          {/* Preview Panel */}
          <section className="min-w-0 max-w-full bg-surface-container-lowest rounded-xl border border-outline-variant/50 p-6 flex flex-col gap-6 h-full">
            <div className="flex border-b border-outline-variant/30">
              {tabs.map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setView(tab.key)}
                  className={`text-sm font-medium px-4 py-2 capitalize ${
                    view === tab.key
                      ? "text-primary border-b-2 border-primary font-bold"
                      : "text-on-surface-variant hover:text-primary transition-colors"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div ref={previewRef} className="converter-preview flex-grow w-full min-w-0 max-w-full min-h-0 bg-[#FAF7F2] rounded-lg border border-outline-variant/20 p-4 flex flex-col gap-4 aspect-[210/297] overflow-auto" style={{ contain: "inline-size", overflowY: "scroll" }}>
              {errors.length > 0 && (
                <div className="bg-error-container text-error rounded-lg p-3 text-sm space-y-1">
                  {errors.map((err, i) => (
                    <div key={i}>• {err}</div>
                  ))}
                </div>
              )}
              <div className="flex justify-end">
                <ExportToolbar
                  jianpuRef={view === "numbered" ? jianpuRef : undefined}
                  staffRef={view === "staff" ? staffRef : undefined}
                />
              </div>
              <div className="converter-score w-full min-w-0 max-w-full overflow-hidden">
                {/* source is the line-break authority: each non-empty input
                    line is one jianpu row and one staff row on the shared grid. */}
                {view === "numbered" && (
                  <JianpuRenderer ref={jianpuRef} score={score} width={renderWidth} source={source} measuresPerRow={inputRowGroups as unknown as number} />
                )}
                {view === "staff" && (
                  <div className={CONVERTER_STAFF_SHELL_CLASS} style={CONVERTER_STAFF_SHELL_STYLE}>
                    <section className={CONVERTER_NOTATION_SECTION_CLASS}>
                      <div
                        ref={staffFrameRef}
                        className={CONVERTER_NOTATION_FRAME_CLASS}
                        style={CONVERTER_NOTATION_FRAME_STYLE}
                      >
                        <AlignedStaffRenderer
                          ref={(node) => {
                            staffRef.current = node;
                          }}
                          score={score}
                          width={staffLayout.layoutWidth}
                          source={source}
                          rowGroups={staffLayout.grid.rows.map((row) => [...row.measureIndices])}
                        />
                      </div>
                    </section>
                  </div>
                )}
                {/* Same AlignedStaffRenderer and layoutStaffFromJianpu call as
                    the Staff tab. perInputLine keeps both notations inside the
                    preview width. */}
                {view === "compare" && (
                  <AlignedStaffComparison
                    song={compareSong}
                    preparedScore={score}
                    locale={locale}
                    width={renderWidth}
                    measuresPerRow={inputRowGroups as unknown as number}
                    perInputLine
                  />
                )}
              </div>
              <p className="text-xs text-on-surface-variant text-center">
                {locale === "zh" ? "提示：鼠标悬停在音符上可查看简谱与五线谱的对应关系。" : "Tip: hover over a note to see its match in the other notation."}
              </p>
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
