"use client";

import { useMemo, useRef, useState, useEffect, useCallback } from "react";
import { Song } from "@/lib/songs";
import {
  computeScoreLayout,
  nonEmptySourceLines,
  sourceLineRowGroups,
} from "@/lib/music-engine/render/layout";
import { parseJianpu } from "@/lib/music-engine/parser/parser";
import JianpuRenderer from "@/components/music/JianpuRenderer";
import StaffRenderer from "@/components/music/StaffRenderer";

/**
 * Shared side-by-side numbered/staff comparison renderer.
 *
 * This is the rendering pipeline validated in production on the /compare
 * song pages: one parsed ScoreAST feeds both JianpuRenderer and
 * StaffRenderer; both renderers share computeRowAssignments /
 * computeScoreLayout from lib/music-engine/render/layout.ts, so a given
 * measure always sits in the same row at the same barline x-position in
 * both notations, and both SVGs are pinned to the same measured pixel
 * width.
 *
 * API:
 *  - width: measured container content width in px. When omitted, the
 *    component measures its own wrapper with a ResizeObserver (identical
 *    behaviour to the original SongComparison implementation).
 *  - measuresPerRow: measures per row shared by both notations. When
 *    omitted, falls back to song.measuresPerRow (the /compare default).
 */
export interface AlignedStaffComparisonProps {
  song: Song;
  locale?: "en" | "zh";
  width?: number;
  measuresPerRow?: number;
  /**
   * Converter Staff/Compare path: one jianpu row and one staff row per
   * non-empty notation line, kept inside the caller width (no pixel minWidth
   * that can widen the page).
   */
  perInputLine?: boolean;
}

export default function AlignedStaffComparison({
  song,
  locale = "en",
  width: fixedWidth,
  measuresPerRow,
  perInputLine = false,
}: AlignedStaffComparisonProps) {
  const isZh = locale === "zh";
  const activeLyrics = isZh ? song.lyrics : (song.lyricsEn ?? song.lyrics);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [measuredWidth, setMeasuredWidth] = useState(720);
  const [hoveredNoteId, setHoveredNoteId] = useState<string | null>(null);
  const lineBoxRef = useRef<HTMLDivElement>(null);
  const [lineBoxWidth, setLineBoxWidth] = useState(0);

  useEffect(() => {
    if (fixedWidth != null) return;
    if (!wrapperRef.current) return;
    const el = wrapperRef.current;
    const update = () => {
      const rect = el.getBoundingClientRect();
      // Both sections have p-6 padding; measure their actual content width.
      setMeasuredWidth(Math.max(320, Math.floor(rect.width) - 48));
    };
    update();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(update) : null;
    if (ro) ro.observe(el);
    return () => {
      if (ro) ro.disconnect();
    };
  }, [fixedWidth]);

  useEffect(() => {
    if (!perInputLine) return;
    const el = lineBoxRef.current;
    if (!el) return;
    const update = () => {
      const next = Math.floor(el.clientWidth);
      if (next > 0) setLineBoxWidth(next);
    };
    update();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(update) : null;
    if (ro) ro.observe(el);
    return () => {
      if (ro) ro.disconnect();
    };
  }, [perInputLine]);

  const score = useMemo(() => {
    const [numerator, denominator] = song.time.split("/").map(Number);
    return parseJianpu(song.notation, {
      metadata: { title: song.title },
      keySignature: { tonic: song.key, mode: "major" },
      timeSignature: { numerator, denominator },
      tempo: song.tempo,
      lyrics: activeLyrics,
    });
  }, [song, activeLyrics]);

  // Container width: caller-measured when provided, otherwise self-measured.
  const width = fixedWidth != null ? fixedWidth : measuredWidth;
  // When the caller supplies an exact measured width (the converter preview
  // panel), trust it verbatim — a 640px floor there overflows the panel and
  // creates a horizontal scrollbar. The floor only protects the self-measured
  // /compare library path.
  const scoreWidth =
    fixedWidth != null ? Math.max(320, width) : Math.max(640, width);
  // Converter preview: size both notations to the measured line box inside the
  // A4 card. Never apply a pixel minWidth here — that is what let jianpu / OSMD
  // content widen the page.
  const notationWidth = perInputLine
    ? lineBoxWidth > 0
      ? lineBoxWidth
      : Math.max(1, width)
    : scoreWidth;
  const notationSectionClass = perInputLine
    ? "min-w-0 max-w-full overflow-hidden bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-sm"
    : "bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-sm overflow-x-auto";
  const notationFrameClass = perInputLine ? "w-full min-w-0 max-w-full overflow-hidden" : undefined;
  const notationFrameStyle = perInputLine
    ? { contain: "inline-size" as const, width: "100%", maxWidth: "100%", minWidth: 0 }
    : { width: scoreWidth, minWidth: scoreWidth };

  // Measures per row: explicit prop first, then the song default.
  const perRow = measuresPerRow ?? song.measuresPerRow;

  // The jianpu row grouping is the single source of truth for line breaks:
  // derive it from the same shared layout the jianpu panel draws with and
  // hand it to the staff renderer verbatim, so the staff engine can never
  // decide its own line breaks and both notations always share rows and
  // barline x-positions.
  const jianpuRowGroups = useMemo(
    () =>
      computeScoreLayout(score, scoreWidth, false, perRow, song.notation).rows.map(
        (row) => row.measureIndices
      ),
    [score, scoreWidth, perRow, song.notation]
  );

  // DEV-only alignment invariant guard. The audit (see
  // docs/shipsite/changes/convert-align-audit/report.md) confirmed the row
  // pairing is correct; this guards against future regressions during
  // development only — it never throws, never changes the UI, and is
  // tree-shaken out of production builds. Production render output,
  // data-testids and layout stay byte-identical.
  useMemo(() => {
    if (process.env.NODE_ENV === "production") return;
    const rows = computeScoreLayout(score, scoreWidth, false, perRow, song.notation).rows;
    const lines = nonEmptySourceLines(song.notation);
    const expectedGroups = sourceLineRowGroups(song.notation, score.measures?.length ?? 0);
    if (rows.length !== lines.length) {
      console.error(
        `[AlignedStaffComparison] row-count mismatch: layout rows=${rows.length}, non-empty source lines=${lines.length}, measureIndices=${JSON.stringify(rows.map((r) => r.measureIndices))}`
      );
    }
    const seen = new Set<number>();
    for (let i = 0; i < rows.length; i++) {
      const actual = rows[i].measureIndices;
      const expected = expectedGroups[i] ?? [];
      if (
        actual.length !== expected.length ||
        actual.some((idx, j) => idx !== expected[j])
      ) {
        console.error(
          `[AlignedStaffComparison] row ${i} measureIndices mismatch: got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`
        );
      }
      for (const idx of actual) {
        if (seen.has(idx)) {
          console.error(
            `[AlignedStaffComparison] row ${i} duplicates measure index ${idx}; all rows=${JSON.stringify(rows.map((r) => r.measureIndices))}`
          );
        }
        seen.add(idx);
      }
    }
    const measureCount = score.measures?.length ?? 0;
    for (let m = 0; m < measureCount; m++) {
      if (!seen.has(m)) {
        console.error(
          `[AlignedStaffComparison] measure index ${m} missing from all rows (measureCount=${measureCount}); all rows=${JSON.stringify(rows.map((r) => r.measureIndices))}`
        );
      }
    }
  }, [score, scoreWidth, perRow, song.notation]);

  const handleHover = useCallback((id: string | null) => {
    setHoveredNoteId(id);
  }, []);

  return (
    <div
      ref={wrapperRef}
      className={perInputLine ? "flex w-full min-w-0 max-w-full flex-col gap-8" : "flex flex-col gap-8"}
      style={perInputLine ? { contain: "inline-size", maxWidth: "100%" } : undefined}
    >
      <section className={notationSectionClass}>
        <h2 className="text-xl font-semibold text-on-surface mb-4">
          {isZh ? "简谱" : "Numbered Notation"}
        </h2>
        <div ref={lineBoxRef} className={notationFrameClass} style={notationFrameStyle}>
          <JianpuRenderer
            score={score}
            width={notationWidth}
            measuresPerRow={perRow}
            source={song.notation}
            hoveredNoteId={hoveredNoteId}
            onHover={handleHover}
          />
        </div>
      </section>

      <section className={notationSectionClass}>
        <h2 className="text-xl font-semibold text-on-surface mb-4">
          {isZh ? "五线谱" : "Staff Notation"}
        </h2>
        <div className={notationFrameClass} style={notationFrameStyle}>
          {/* Same StaffRenderer path as the converter Staff tab: shared
              line-aligned layout, one visible staff row per non-empty line. */}
          <StaffRenderer
            score={score}
            width={notationWidth}
            rowGroups={jianpuRowGroups}
            source={song.notation}
            hoveredNoteId={hoveredNoteId}
            onHover={handleHover}
          />
        </div>
      </section>

      <p className="text-xs text-on-surface-variant text-center">
        {isZh ? "提示：鼠标悬停在音符上可查看简谱与五线谱的对应关系。" : "Tip: hover over a note to see its match in the other notation."}
      </p>

      <section className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-on-surface mb-4">
          {isZh ? "完整歌词" : "Full Lyrics"}
        </h2>
        <div className="text-on-surface-variant whitespace-pre-wrap leading-relaxed">
          {activeLyrics || (isZh ? "（暂无歌词）" : "(No lyrics provided)")}
        </div>
      </section>

      <section className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-on-surface mb-4">
          {isZh ? "节奏与音域说明" : "Rhythm & Range Guide"}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-on-surface-variant">
          <div>
            <h3 className="font-semibold text-on-surface mb-2">
              {isZh ? "简谱节奏标记" : "Jianpu rhythm marks"}
            </h3>
            <ul className="list-disc pl-5 space-y-1">
              <li>{isZh ? "数字下方的下划线 " : "Underlines below a number "}<code className="bg-surface-container px-1 rounded">1_</code>{isZh ? " = 八分音符，双下划线 " : " = eighth note; double underline "}<code className="bg-surface-container px-1 rounded">1__</code>{isZh ? " = 十六分音符" : " = sixteenth note"}</li>
              <li>{isZh ? "数字后的短横线 " : "A dash after a number "}<code className="bg-surface-container px-1 rounded">1-</code>{isZh ? " = 二分音符，双横线 " : " = half note; double dash "}<code className="bg-surface-container px-1 rounded">1--</code>{isZh ? " = 全音符" : " = whole note"}</li>
              <li>{isZh ? "数字右上角的小点 " : "A dot in the upper right "}<code className="bg-surface-container px-1 rounded">1.</code>{isZh ? " = 附点音符" : " = dotted note"}</li>
              <li>{isZh ? "数字上方/下方加点 " : "Dots above/below a number "}<code className="bg-surface-container px-1 rounded">1'</code> / <code className="bg-surface-container px-1 rounded">1,</code>{isZh ? " = 高/低八度" : " = upper/lower octave"}</li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-on-surface mb-2">
              {isZh ? "五线谱对应符号" : "Staff notation equivalents"}
            </h3>
            <ul className="list-disc pl-5 space-y-1">
              <li>{isZh ? "实心椭圆符头 + 符干 = 四分音符" : "Solid notehead + stem = quarter note"}</li>
              <li>{isZh ? "空心椭圆符头 + 符干 = 二分音符" : "Open notehead + stem = half note"}</li>
              <li>{isZh ? "空心椭圆符头（无符干） = 全音符" : "Open notehead without stem = whole note"}</li>
              <li>{isZh ? "符干末端带旗帜 = 八分/十六分音符" : "Flag on the stem = eighth/sixteenth note"}</li>
              <li>{isZh ? "符头右侧小圆点 = 附点音符" : "Dot to the right of a notehead = dotted note"}</li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
