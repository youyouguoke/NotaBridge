import Link from "next/link";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import TapTempo from "@/components/bpm/TapTempo";
import AudioBpm from "@/components/bpm/AudioBpm";

const siteUrl = "https://notabridge.app";
const title = "BPM 查找器 — 在线测歌曲速度工具 | NotaBridge 谱桥";
const description =
  "免费在线 BPM 查找工具：点击打拍子或拖入音频文件，即可在浏览器本地测出歌曲速度（BPM），含一位小数精确读数、置信度与半速/倍速参考。文件不上传服务器。";

export const metadata = {
  title,
  description,
  alternates: {
    canonical: `${siteUrl}/zh/bpm-finder`,
  },
  openGraph: {
    title,
    description,
    url: `${siteUrl}/zh/bpm-finder`,
    siteName: "NotaBridge",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "NotaBridge BPM 查找器",
  url: "https://notabridge.app/zh/bpm-finder",
  applicationCategory: "MultimediaApplication",
  operatingSystem: "Any",
  description:
    "在线 BPM 测速工具：支持点击打拍子测速与本地音频文件 BPM 分析，全程在浏览器内完成，不上传文件。",
  inLanguage: "zh-CN",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
};

export default function BpmFinderPageZh() {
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
            BPM 查找器
          </h1>
          <p className="text-lg text-on-surface-variant max-w-3xl">
            想知道一首歌的速度是多少 BPM？你可以跟着节奏点击打拍子，或者直接把音频文件拖进页面，在浏览器内本地分析出精确 BPM——文件不会上传到任何服务器。
          </p>
          <p className="text-base text-on-surface-variant max-w-3xl leading-relaxed">
            <strong className="text-on-surface">怎么测歌曲 BPM？</strong>
            播放歌曲后，跟着主节奏按空格键（或点击下方「点这里打拍子」按钮）连续点击 8–16 次，工具会把最近几次点击的间隔平均成 BPM 读数。可复现算例：跟着节拍连续点击 10 次，从头到尾共占 6.4 秒，平均每拍 6.4 ÷ 10 = 0.64 秒，换算为 60 ÷ 0.64 ≈ <strong className="text-on-surface">94 BPM</strong>。点击次数越多、间隔越均匀，读数越稳定。
          </p>
        </section>

        {/* Tool description */}
        <section className="flex flex-col gap-4">
          <p className="text-base text-on-surface-variant max-w-3xl">
            本站测速工具：空格键打拍实时出 BPM，音频文件本地解码分析出一位小数读数、半速/倍速参考与置信度。
          </p>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <TapTempo locale="zh" />
            <AudioBpm locale="zh" />
          </div>
        </section>

        {/* Answers */}
        <section className="flex flex-col gap-6">
          <h2 className="text-3xl font-semibold text-on-surface border-b border-[#E5E7EB] pb-3">
            先给答案：慢歌看倍速、快歌看半速，读数落在 90–150 最自然
          </h2>
          <p className="text-base text-on-surface-variant max-w-3xl leading-relaxed">
            同一段音乐可以按原速、半速或倍速来数拍子，几种读法都算对。慢歌拍子稀，用倍速读数；快歌拍子密，用半速读数。挑那个落在 90–150 区间的读数，听起来最自然，也最方便记谱和练习。
          </p>
        </section>

        <section className="flex flex-col gap-4">
          <h2 className="text-3xl font-semibold text-on-surface border-b border-[#E5E7EB] pb-3">
            打拍子实测：连续 30 秒打 60 击 → 120 BPM
          </h2>
          <p className="text-base text-on-surface-variant max-w-3xl leading-relaxed">
            用一个可复现的整数算例说明读数怎么来的：跟着歌曲连续打拍 30 秒，共打 60 击。每击间隔 30 ÷ (60 − 1) 秒约为 0.5 秒（每两击之间一个间隔，60 击共 59 个间隔），换算成 BPM 即 60 ÷ 0.5 ≈ 120。页面上的点击测速就是这么把最近几次点击平均成 BPM 的——打得越久、次数越多，读数越稳。线上实测连击 4 次后读数即趋于稳定。
          </p>
        </section>

        <section className="flex flex-col gap-4">
          <h2 className="text-3xl font-semibold text-on-surface border-b border-[#E5E7EB] pb-3">
            半速与倍速：同一段 120 BPM 读成 60 或 240 都算对
          </h2>
          <p className="text-base text-on-surface-variant max-w-3xl leading-relaxed">
            速度只有相对快慢，没有唯一答案：同一段 120 BPM 的音乐，按两拍合一次读成 60 BPM，或按一拍拆两次读成 240 BPM，节奏完全吻合。音频文件分析会同时给出原速、半速与倍速三行读数，选落在 90–150 的那行使用即可。
          </p>
        </section>

        <section className="flex flex-col gap-4">
          <h2 className="text-3xl font-semibold text-on-surface border-b border-[#E5E7EB] pb-3">
            置信度低时：先手动打拍，再和文件读数互相验证
          </h2>
          <p className="text-base text-on-surface-variant max-w-3xl leading-relaxed">
            音频分析的置信度低，多半是节奏模糊、自由速度或鼓点不清晰。这时先用点击测速手动打拍 8–16 次，再看文件分析给出的原速、半速、倍速三行读数：哪一行和你打出的 BPM 对得上（或恰为两倍、一半关系），就以哪行为准。
          </p>
        </section>

        <section className="flex flex-col gap-4">
          <h2 className="text-3xl font-semibold text-on-surface border-b border-[#E5E7EB] pb-3">
            常见速度区间参考：慢歌 60–90、流行 90–120、舞曲 120–140
          </h2>
          <p className="text-base text-on-surface-variant max-w-3xl leading-relaxed">
            常见速度区间：慢歌（抒情、民谣）多在 60–90 BPM；流行歌多在 90–120 BPM；舞曲（电子、迪斯科）多在 120–140 BPM。你的读数落在对应区间里，通常就是这类的正常速度；偏差太多时，优先检查是不是读成了半速或倍速。
          </p>
        </section>

        {/* Guide */}
        <section className="flex flex-col gap-6">
          <h2 className="text-3xl font-semibold text-on-surface border-b border-[#E5E7EB] pb-3">
            如何读懂测速结果
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)]">
              <h3 className="text-xl font-semibold text-on-surface mb-2">点击打拍子</h3>
              <p className="text-base text-on-surface-variant">
                跟着音乐的主节奏，按空格键或点击按钮连续打拍几秒钟，读数会逐渐稳定。点击次数越多，BPM 越准确。
              </p>
            </div>
            <div className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)]">
              <h3 className="text-xl font-semibold text-on-surface mb-2">半速与倍速怎么选</h3>
              <p className="text-base text-on-surface-variant">
                同一段音乐可以按原速、半速或倍速来数拍子，读出的 BPM 都「对」。慢歌适合用倍速读数，快歌适合用半速读数，选最接近 90–150 的那个最自然。
              </p>
            </div>
            <div className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)]">
              <h3 className="text-xl font-semibold text-on-surface mb-2">置信度是什么</h3>
              <p className="text-base text-on-surface-variant">
                音频分析会给出置信度：高表示节奏清晰、结果可靠；低表示节奏模糊或起伏较大，建议结合半速/倍速读数或手动打拍子交叉验证。
              </p>
            </div>
          </div>
        </section>

        {/* Cross link */}
        <section className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)] flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="text-xl font-semibold text-on-surface mb-1">测好速度，试试转换乐谱</h3>
            <p className="text-base text-on-surface-variant">
              知道 BPM 后，可以在 NotaBridge 中输入简谱并生成对应的五线谱。
            </p>
          </div>
          <Link
            href="/zh/convert"
            className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-medium text-sm py-2 px-6 rounded-lg transition-colors inline-flex items-center gap-2 shrink-0 self-start md:self-center"
          >
            打开转换器
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </Link>
        </section>

        {/* Handoff: metronome */}
        <section className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)] flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="text-xl font-semibold text-on-surface mb-1">测好速度，用节拍器按这个速度练习</h3>
            <p className="text-base text-on-surface-variant">
              把测出的 BPM 填进在线节拍器，跟着带重音的节拍声和视觉闪烁，按这个速度稳定练习。
            </p>
          </div>
          <Link
            href="/zh/metronome"
            className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-medium text-sm py-2 px-6 rounded-lg transition-colors inline-flex items-center gap-2 shrink-0 self-start md:self-center"
          >
            打开节拍器
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </Link>
        </section>
      </main>
      <Footer />
    </>
  );
}
