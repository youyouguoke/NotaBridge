import Link from "next/link";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import ChordFinder from "@/components/chord-finder/ChordFinder";

export const metadata = {
  title: "和弦查找 | NotaBridge 谱桥 - 在线和弦识别工具",
  description:
    "免费在线和弦识别工具：把音频文件拖进页面，即可在浏览器本地分析出歌曲的和弦进行（如 C–G–Am–F）与每段置信度。文件不上传服务器，全程本地完成。",
};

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
          <ChordFinder locale="zh" />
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
            <Link
              href="/zh/key-finder"
              className="text-primary font-medium text-sm hover:underline"
            >
              打开调性查找 →
            </Link>
          </div>
          <div className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)] flex flex-col gap-3">
            <h3 className="text-xl font-semibold text-on-surface">测一下歌曲速度</h3>
            <p className="text-base text-on-surface-variant">
              知道和弦与调之后，用 BPM 查找器测出速度，就能按原速练习或串接。
            </p>
            <Link
              href="/zh/bpm-finder"
              className="text-primary font-medium text-sm hover:underline"
            >
              打开 BPM 查找器 →
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
