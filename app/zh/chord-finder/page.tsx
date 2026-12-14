"use client";

import { useCallback, useRef, useState } from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { detectChordsFromBlob, type DetectedChord } from "@/lib/chord-finder";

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

const steps = [
  "把音频文件拖进页面上方的识别框，或点「选择文件」从设备里挑一个。解码立刻开始，全程留在本机。",
  "稍等几秒，浏览器会把录音转成色度特征，并逐帧与八类和弦模板做匹配。",
  "读取结果：一段带时间标记的和弦进行、一个估计调性，以及每个和弦各自的置信度。某段看起来不对，就截一段更干净的音频重新识别。",
];

const symbolTable: { symbol: string; name: string; notes: string }[] = [
  { symbol: "C", name: "大三和弦（无后缀）", notes: "C E G" },
  { symbol: "Am", name: "小三和弦（m）", notes: "A C E" },
  { symbol: "G7", name: "属七和弦（7）", notes: "G B D F" },
  { symbol: "Cmaj7", name: "大七和弦（maj7）", notes: "C E G B" },
  { symbol: "Dm7", name: "小七和弦（m7）", notes: "D F A C" },
  { symbol: "Bdim", name: "减三和弦（dim）", notes: "B D F" },
  { symbol: "Dsus2", name: "挂二和弦（sus2）", notes: "D E A" },
  { symbol: "Gsus4", name: "挂四和弦（sus4）", notes: "G C D" },
];

const audioTips = [
  {
    title: "和声清晰的乐器最占便宜",
    body: "吉他或钢琴伴奏能持续铺出完整的和弦音，色度特征干净；密集的合成器铺底、强失真吉他或打击乐过多的混音会模糊音高归类，置信度随之下降。",
  },
  {
    title: "让每个和弦停留够久",
    body: "过快的换和弦会被平滑与合并逻辑略去。如果某段每一拍都在换和弦，把该段放慢或截取和弦保持更长的窗口再识别，结果会明显更稳。",
  },
  {
    title: "留意人声和伴奏的比例",
    body: "突出的主唱旋律会带来不属于底层数和弦的音符。纯伴奏、或伴奏靠前的混音，匹配得分普遍更高。",
  },
  {
    title: "截短一些反而更准",
    body: "长曲按固定步长采样分析。整首歌的结果发糊时，单独截一段主歌或副歌来跑，往往能得到更干净、更有把握的和弦进行。",
  },
];

const faqs = [
  {
    q: "运行识别时，音频被送到哪里去了？",
    a: "哪里都不去。解码、FFT、色度特征与模板匹配全部在本页内通过 Web Audio API 完成，没有任何上传环节，也没有任何服务器参与处理。",
  },
  {
    q: "这一页能认出多少种和弦？",
    a: "八个类型覆盖全部十二个根音：大三、小三、属七、大七、小七、减三，以及 sus2 和 sus4 挂留和弦。流行、摇滚、民谣的主要和声都够用；更复杂的爵士排列会以最接近的支持类型给出。",
  },
  {
    q: "每个和弦旁边的置信度百分比是什么意思？",
    a: "它反映该段音频的能量有多少落在命中的和弦模板内、有多少落在外面。大约 70% 以上通常可以直接照弹；低于这个数就当作参考，在乐器上核对一下再用。",
  },
  {
    q: "转位和弦或低音会干扰识别吗？",
    a: "会。像 C/E 这种以三音作低音的转位，可能被识别成 E 小调。低音重要时，把整条进行弹一遍，按耳朵调整转位即可。",
  },
  {
    q: "拖拽区支持哪些文件类型？",
    a: "浏览器能解码的都行：MP3、WAV、M4A/AAC、OGG、FLAC 在当前主流浏览器里都可以。解码失败时，把文件重新导出为 MP3 或 WAV 再试。",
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
        {/* 首屏 + 工具居首 */}
        <section className="flex flex-col gap-4">
          <h1 className="text-4xl md:text-5xl font-bold text-on-surface tracking-tight">
            和弦查找
          </h1>
          <p className="text-lg text-on-surface-variant max-w-3xl">
            想知道一首歌用了哪些和弦？把音频文件拖进页面，在浏览器内本地分析出完整的和弦进行、每段的置信度与整体调性估计——文件不会上传到任何服务器。
          </p>
        </section>

        <section>
          <ChordFinderTool />
        </section>

        {/* 三步 */}
        <section className="flex flex-col gap-6">
          <h2 className="text-3xl font-semibold text-on-surface border-b border-[#E5E7EB] pb-3">
            在这一页识别和弦只要三步
          </h2>
          <ol className="grid grid-cols-1 md:grid-cols-3 gap-6 list-none">
            {steps.map((step, i) => (
              <li
                key={i}
                className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)] flex gap-4"
              >
                <span className="text-2xl font-bold text-primary shrink-0">{i + 1}</span>
                <p className="text-base text-on-surface-variant">{step}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* 和弦记号对照 */}
        <section className="flex flex-col gap-6">
          <h2 className="text-3xl font-semibold text-on-surface border-b border-[#E5E7EB] pb-3">
            识别结果怎么读：和弦记号对照
          </h2>
          <p className="text-base text-on-surface-variant max-w-3xl">
            工具用「字母 + 短后缀」的标准记号命名和弦。对照下表，就能把每个符号还原成具体音符。
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm bg-white rounded-2xl border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)]">
              <thead>
                <tr className="text-left border-b border-[#E5E7EB]">
                  <th className="px-4 py-3 font-semibold text-on-surface">结果里的符号</th>
                  <th className="px-4 py-3 font-semibold text-on-surface">和弦性质</th>
                  <th className="px-4 py-3 font-semibold text-on-surface">构成音（以 C 为例）</th>
                </tr>
              </thead>
              <tbody>
                {symbolTable.map((row) => (
                  <tr key={row.symbol} className="border-b border-[#E5E7EB]/60 last:border-b-0">
                    <td className="px-4 py-3 font-semibold text-primary">{row.symbol}</td>
                    <td className="px-4 py-3 text-on-surface-variant">{row.name}</td>
                    <td className="px-4 py-3 text-on-surface-variant tabular-nums">{row.notes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* 音频质量指南 */}
        <section className="flex flex-col gap-6">
          <h2 className="text-3xl font-semibold text-on-surface border-b border-[#E5E7EB] pb-3">
            什么样的音频识别得更准
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {audioTips.map((tip) => (
              <div
                key={tip.title}
                className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)] flex flex-col gap-3"
              >
                <h3 className="text-xl font-semibold text-on-surface">{tip.title}</h3>
                <p className="text-base text-on-surface-variant">{tip.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 本页专属 FAQ */}
        <section className="flex flex-col gap-6">
          <h2 className="text-3xl font-semibold text-on-surface border-b border-[#E5E7EB] pb-3">
            关于这个和弦识别器的问答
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
      </main>
      <Footer />
    </>
  );
}
