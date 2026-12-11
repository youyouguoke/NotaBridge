import Link from "next/link";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import TapTempo from "@/components/bpm/TapTempo";
import AudioBpm from "@/components/bpm/AudioBpm";

export const metadata = {
  title: "BPM 查找器 | NotaBridge 谱桥 - 在线测速工具",
  description:
    "免费在线 BPM 查找工具：点击打拍子或拖入音频文件，即可在浏览器本地测出歌曲速度（BPM），含一位小数精确读数、置信度与半速/倍速参考。文件不上传服务器。",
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
        </section>

        {/* Tools */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <TapTempo locale="zh" />
          <AudioBpm locale="zh" />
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
      </main>
      <Footer />
    </>
  );
}
