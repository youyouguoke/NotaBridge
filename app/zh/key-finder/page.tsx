import Link from "next/link";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import KeyFinder from "@/components/key-finder/KeyFinder";

export const metadata = {
  title: "调性查找 | NotaBridge 谱桥 - 在线查调工具",
  description:
    "免费在线调性查找工具：拖入音频文件，即可在浏览器本地分析出歌曲最可能的调、相对调、Camelot 码和次可能的调，并支持试听。文件不上传服务器。",
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "NotaBridge 调性查找",
  url: "https://notabridge.app/zh/key-finder",
  applicationCategory: "MultimediaApplication",
  operatingSystem: "Any",
  description:
    "在线调性查找工具：基于色度特征的本地音频调性分析，显示最可能的调、相对调、Camelot 码与次可能的调，全程在浏览器内完成，不上传文件。",
  inLanguage: "zh-CN",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
};

const guideCards = [
  {
    title: "相对调是什么",
    body: "每个大调都有一个共享同一组音的相对小调（例如 C 大调 ↔ A 小调），它们听起来「调号相同」但情绪不同：大调更明亮，小调更忧郁。混音或串接歌曲时，相对调之间切换最自然。",
  },
  {
    title: "Camelot 码怎么用",
    body: "Camelot 码（如 8B）是调的和弦轮盘编号：数字相邻（8B → 8A 或 7B）的两个调听感和谐，适合 DJ 接歌；数字相同、字母不同的是相对调。找相近 Camelot 码的歌曲来混音，出错率最低。",
  },
  {
    title: "准确度有多高",
    body: "分析基于整曲的色度特征（chromagram）匹配调性轮廓。编曲清晰、和声明确的歌曲结果最可靠；转调、调性模糊或强打击乐主导的曲目可能出现偏差，请结合次可能的调与自己的耳朵来判断。",
  },
  {
    title: "调与音分的区别",
    body: "调回答「这首歌围绕哪些音、以哪个音为中心」，而音分（cents）衡量的是「某个音偏离标准音高多少」——BPM 测速度，调测音高组织，音分测细微偏差，三者互不替代。",
  },
  {
    title: "歌手如何用调",
    body: "选歌或排练时，歌手会按自己嗓音的舒适音域移调（改调）：找到原调后，可上下移动几个音，让副歌的高音能唱上去、低音不压嗓。知道原调是移调的第一步。",
  },
  {
    title: "文件会泄露吗",
    body: "不会。整个解码与分析都在你的浏览器里完成，音频数据不经过任何服务器，也不会被存储——你可以放心分析未发行的demo。",
  },
];

const faqs = [
  {
    q: "支持哪些音频格式？",
    a: "浏览器能解码的格式都可以，常见的 MP3、WAV、M4A、OGG、FLAC 均支持。文件不会上传，仅在本地解码分析。",
  },
  {
    q: "结果会显示 C 大调还是 A 小调？",
    a: "两个都可能：工具给出统计上最可能的一个（大调或小调），同时显示它的相对调。大调与小调共享相同音符，仅「重心」不同，所以两者都值得参考。",
  },
  {
    q: "为什么置信度偏低？",
    a: "置信度低通常意味着歌曲有转调、调性模糊（如无调性片段）或纯打击乐段落。可以先听次可能的调，或选择和声更明显的段落再分析。",
  },
  {
    q: "分析需要多久？",
    a: "一般几秒内完成，取决于文件长度与设备性能。分析在后台线程式地进行，期间页面会显示「分析中」。",
  },
  {
    q: "可以用来给翻唱移调吗？",
    a: "可以。先查出原调与 Camelot 码，再据此决定向上或向下移动几个半音到适合自己音域的调。",
  },
];

export default function KeyFinderPageZh() {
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
            调性查找
          </h1>
          <p className="text-lg text-on-surface-variant max-w-3xl">
            想知道一首歌是什么调？把音频文件拖进页面，在浏览器内本地分析出最可能的调（如 C 大调 / A 小调）、相对调、Camelot 码和次可能的调——文件不会上传到任何服务器。
          </p>
        </section>

        {/* Tool */}
        <section>
          <KeyFinder locale="zh" />
        </section>

        {/* Guide */}
        <section className="flex flex-col gap-6">
          <h2 className="text-3xl font-semibold text-on-surface border-b border-[#E5E7EB] pb-3">
            怎么读这个数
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
            <h3 className="text-xl font-semibold text-on-surface">顺便测一下速度</h3>
            <p className="text-base text-on-surface-variant">
              用 BPM 查找器测出歌曲速度，配合调性信息为选歌与串接做准备。
            </p>
            <Link
              href="/zh/bpm-finder"
              className="text-primary font-medium text-sm hover:underline"
            >
              打开 BPM 查找器 →
            </Link>
          </div>
          <div className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)] flex flex-col gap-3">
            <h3 className="text-xl font-semibold text-on-surface">把歌变成谱</h3>
            <p className="text-base text-on-surface-variant">
              知道调之后，可以在 NotaBridge 中输入简谱并生成对应的五线谱。
            </p>
            <Link
              href="/zh/convert"
              className="text-primary font-medium text-sm hover:underline"
            >
              打开转换器 →
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
