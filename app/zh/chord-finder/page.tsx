"use client";

import { useCallback, useRef, useState } from "react";
import Link from "next/link";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { detectChordsFromBlob, type DetectedChord } from "@/lib/chord-finder";

export const metadata = {
  title: "和弦查找 | NotaBridge 谱桥 - 在线和弦识别工具",
  description:
    "免费在线和弦识别工具：把音频文件拖进页面，即可在浏览器本地分析出歌曲的和弦进行（如 C–G–Am–F）与每段置信度。文件不上传服务器，全程本地完成。",
};

const QUALITY_LABEL: Record<string, string> = {
  maj: "大三和弦",
  min: "小三和弦",
  "7": "属七和弦",
  maj7: "大七和弦",
  min7: "小七和弦",
  dim: "减三和弦",
  sus2: "挂二和弦",
  sus4: "挂四和弦",
};

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function confidenceText(c: number): string {
  return c >= 0.6 ? "高" : c >= 0.35 ? "中" : "低";
}

function confidenceClass(c: number): string {
  return c >= 0.6 ? "text-[#00873A]" : c >= 0.35 ? "text-[#B45309]" : "text-error";
}

interface Result {
  chords: DetectedChord[];
  key: string;
  confidence: number;
  duration: number;
}

function ChordFinderTool() {
  const [fileName, setFileName] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "analyzing" | "done" | "error">("idle");
  const [result, setResult] = useState<Result | null>(null);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const handleFile = useCallback(async (file: File) => {
    setFileName(file.name);
    setStatus("analyzing");
    setResult(null);
    try {
      const r = await detectChordsFromBlob(file);
      if (r.chords.length === 0) {
        setStatus("error");
      } else {
        setResult(r);
        setStatus("done");
      }
    } catch {
      setStatus("error");
    }
  }, []);

  const reset = () => {
    setFileName(null);
    setResult(null);
    setStatus("idle");
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <section className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)] flex flex-col gap-4">
      <header>
        <h2 className="text-2xl font-semibold text-on-surface">识别音频文件中的和弦</h2>
        <p className="text-base text-on-surface-variant mt-1">
          拖入音频文件，浏览器会在本地分析音高内容，检测出完整的和弦进行——每个和弦都带置信度。文件不会上传。
        </p>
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
              <p className="text-base text-primary font-medium">分析中…</p>
              {fileName && <p className="text-xs text-on-surface-variant truncate">{fileName}</p>}
            </div>
          ) : (
            <>
              <svg className="w-8 h-8 text-on-surface-variant" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 16.5V9m0 0l-3 3m3-3l3 3M4 20h16" />
              </svg>
              <p className="text-sm text-on-surface-variant">
                把音频文件拖到这里的任意位置，或{" "}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    inputRef.current?.click();
                  }}
                  className="text-primary font-medium hover:underline"
                >
                  选择文件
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
                  抱歉，无法分析该文件，请尝试其他音频格式。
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
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-[#FAF7F2] rounded-lg border border-outline-variant/30 p-6 text-center">
                <div className="text-4xl font-bold text-primary">{result.key || "—"}</div>
                <div className="text-sm text-on-surface-variant mt-1">估计调性</div>
                <div className={`text-sm font-medium mt-2 ${confidenceClass(result.confidence)}`}>
                  置信度：{confidenceText(result.confidence)}
                </div>
                {fileName && (
                  <div className="text-xs text-on-surface-variant mt-2 truncate">{fileName}</div>
                )}
              </div>
              <div className="bg-[#FAF7F2] rounded-lg border border-outline-variant/30 p-6 text-center">
                <div className="text-4xl font-bold text-on-surface tabular-nums">
                  {result.chords.length}
                </div>
                <div className="text-sm text-on-surface-variant mt-1">检测到的和弦段数</div>
                <div className="text-xs text-on-surface-variant mt-2">
                  分析时长 {formatTime(result.duration)}
                </div>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <div className="text-sm font-medium text-on-surface">检测到的和弦进行</div>
              <ol className="flex flex-col gap-2">
                {result.chords.map((chord, i) => (
                  <li
                    key={`${chord.symbol}-${chord.start}-${i}`}
                    className="flex flex-wrap items-center gap-x-4 gap-y-1 bg-[#FAF7F2] rounded-lg border border-outline-variant/30 px-4 py-3"
                  >
                    <span className="text-xl font-semibold text-primary w-20">{chord.symbol}</span>
                    <span className="text-sm text-on-surface-variant">
                      {QUALITY_LABEL[chord.quality] ?? chord.quality}
                    </span>
                    <span className="text-xs text-on-surface-variant tabular-nums">
                      {formatTime(chord.start)} – {formatTime(chord.end)}（{chord.duration.toFixed(1)} 秒）
                    </span>
                    <span className={`text-xs font-medium ml-auto ${confidenceClass(chord.confidence)}`}>
                      置信度：{confidenceText(chord.confidence)}（{Math.round(chord.confidence * 100)}%）
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        )
      )}

      <div className="flex items-center justify-between gap-4">
        <p className="text-xs text-on-surface-variant">
          文件仅在浏览器本地解码与分析，不会离开你的设备。
        </p>
        {status === "done" && (
          <button
            onClick={reset}
            className="text-sm font-medium text-primary border border-primary rounded-lg px-4 py-2 hover:bg-primary/5 transition-colors shrink-0"
          >
            分析另一个文件
          </button>
        )}
      </div>
    </section>
  );
}

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "NotaBridge 和弦查找",
  url: "https://notabridge.app/zh/chord-finder",
  applicationCategory: "MultimediaApplication",
  operatingSystem: "Any",
  description:
    "在线和弦识别工具：基于色度特征的本地音频和弦检测，显示和弦进行、调性估计与置信度，全程在浏览器内完成，不上传文件。",
  inLanguage: "zh-CN",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
};

const guideCards = [
  {
    title: "怎么读和弦进行",
    body: "工具按时间顺序列出检测到的和弦（如 C–G–Am–F）。这是流行音乐最常见的走向之一：主和弦稳定、属和弦推动、下属和弦铺垫。跟着列表弹奏或扒带，可以快速还原整首歌的和声骨架。",
  },
  {
    title: "和弦后缀是什么意思",
    body: "没有后缀表示大三和弦（明亮），m 表示小三和弦（忧郁），7、maj7、m7 是各类七和弦（爵士、R&B 常用），sus2/sus4 是挂留和弦（悬而未决），dim 是减三和弦（紧张）。后缀越多，色彩越复杂。",
  },
  {
    title: "置信度怎么看",
    body: "每个和弦旁边都会显示一个置信度（0–100%）。它是模板匹配强度的归一化分数：高于 70% 通常可靠；偏低可能意味着该段有转位、经过和弦或编曲复杂，可以结合上下文自己判断。",
  },
  {
    title: "准确度受什么影响",
    body: "分析基于色度特征（chromagram）匹配和弦模板。吉他/钢琴伴奏清晰、和声明确的段落结果最准；强失真吉他、密集合成器铺底或人声占比过高的段落可能出现误判，可截取更干净的片段重试。",
  },
  {
    title: "学会和弦能做什么",
    body: "拿到和弦进行后可以直接弹唱伴奏、移调到适合自己音域的调，或在 NotaBridge 中把它写成旋律配上和声。扒和弦是学歌、编曲和写歌最快的一条路。",
  },
  {
    title: "文件会泄露吗",
    body: "不会。解码、STFT 分析与和弦匹配全部在你的浏览器里完成，音频数据不经过任何服务器，也不会被存储——未发行的 demo 也可以放心分析。",
  },
];

const faqs = [
  {
    q: "支持哪些音频格式？",
    a: "浏览器能解码的格式都可以，常见的 MP3、WAV、M4A、OGG、FLAC 均支持。文件不会上传，仅在本地解码分析。",
  },
  {
    q: "能识别哪些和弦类型？",
    a: "目前支持大三、小三、属七、大七、小七、减三以及 sus2/sus4 挂留和弦共八类，覆盖流行、民谣与多数摇滚歌曲的主要和声。更复杂的爵士和弦会以最接近的类型显示。",
  },
  {
    q: "为什么有些和弦置信度很低？",
    a: "低置信度通常出现在转位和弦、快速经过和弦、强失真音色或人声压过伴奏的段落。可以把该段时间附近的音频单独截取后重新分析，或凭耳朵核对。",
  },
  {
    q: "分析需要多久？",
    a: "一般几秒内完成，取决于文件长度与设备性能。为控制耗时，长曲会按固定步长采样分析；分析期间页面会显示「分析中」。",
  },
  {
    q: "可以用来扒歌弹唱吗？",
    a: "可以。先看和弦进行与调性估计，再据此选择按法或移调；配合 BPM 查找器测出速度，就能直接跟着原速练习弹唱。",
  },
];

export default function ChordFinderPageZh() {
  return (
    <>
      <Header />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <main className="flex-grow flex flex-col max-w-[1280px] mx-auto w-full px-4 md:px-16 py-12 gap-12">
        {/* Hero */}
        <section className="flex flex-col gap-4">
          <h1 className="text-4xl md:text-5xl font-bold text-on-surface tracking-tight">
            和弦查找
          </h1>
          <p className="text-lg text-on-surface-variant max-w-3xl">
            想知道一首歌用了哪些和弦？把音频文件拖进页面，在浏览器内本地分析出完整的和弦进行、每段的置信度与整体调性估计——文件不会上传到任何服务器。
          </p>
        </section>

        {/* Tool */}
        <section>
          <ChordFinderTool />
        </section>

        {/* Guide */}
        <section className="flex flex-col gap-6">
          <h2 className="text-3xl font-semibold text-on-surface border-b border-[#E5E7EB] pb-3">
            怎么读这个结果
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {guideCards.map((card) => (
              <div
                key={card.title}
                className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)] flex flex-col gap-3"
              >
                <h3 className="text-xl font-semibold text-on-surface">{card.title}</h3>
                <p className="text-base text-on-surface-variant">{card.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section className="flex flex-col gap-6">
          <h2 className="text-3xl font-semibold text-on-surface border-b border-[#E5E7EB] pb-3">
            常见问题
          </h2>
          <div className="flex flex-col gap-4">
            {faqs.map((faq) => (
              <details
                key={faq.q}
                className="bg-white rounded-2xl border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)] p-6"
              >
                <summary className="text-lg font-semibold text-on-surface cursor-pointer">
                  {faq.q}
                </summary>
                <p className="text-base text-on-surface-variant mt-3">{faq.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Cross links */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)] flex flex-col gap-3">
            <h3 className="text-xl font-semibold text-on-surface">顺便查一下调性</h3>
            <p className="text-base text-on-surface-variant">
              用调性查找工具确认歌曲的调与 Camelot 码，配合和弦进行更快还原整首歌。
            </p>
            <Link href="/zh/key-finder" className="text-primary font-medium text-sm hover:underline">
              打开调性查找 →
            </Link>
          </div>
          <div className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)] flex flex-col gap-3">
            <h3 className="text-xl font-semibold text-on-surface">测一下歌曲速度</h3>
            <p className="text-base text-on-surface-variant">
              知道和弦与调之后，用 BPM 查找器测出速度，就能按原速练习或串接。
            </p>
            <Link href="/zh/bpm-finder" className="text-primary font-medium text-sm hover:underline">
              打开 BPM 查找器 →
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
