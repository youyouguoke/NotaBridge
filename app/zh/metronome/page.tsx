import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import Metronome from "@/components/metronome/Metronome";

const siteUrl = "https://notabridge.app";
const title = "在线节拍器 - 免费网页版节拍器，支持点击测速 | NotaBridge 谱桥";
const description =
  "免费在线节拍器：点击测速（tap tempo）、2/4 到 7/8 拍号、带重音的节拍声与视觉闪烁，全部在浏览器本地运行，无需安装、不上传数据。";

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: `${siteUrl}/zh/metronome`,
    languages: {
      "en": `${siteUrl}/metronome`,
      "zh-CN": `${siteUrl}/zh/metronome`,
      "x-default": `${siteUrl}/metronome`,
    },
  },
  openGraph: {
    title,
    description,
    url: `${siteUrl}/zh/metronome`,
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
  "@graph": [
    {
      "@type": "WebApplication",
      name: "NotaBridge 在线节拍器",
      url: `${siteUrl}/zh/metronome`,
      applicationCategory: "MultimediaApplication",
      operatingSystem: "Any",
      description: "在线节拍器工具：支持点击测速、多种拍号、重音节拍声与视觉节拍指示，全部在浏览器内本地完成。",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      inLanguage: "zh-CN",
    },
    {
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: "节拍器是什么？为什么要跟着节拍器练习？",
          acceptedAnswer: {
            "@type": "Answer",
            text: "节拍器会以你设定的速度（BPM，每分钟拍数）发出稳定的节拍声。跟着节拍器练习能训练你的内在拍感，让你在没有节拍器时也能保持稳定的节奏。",
          },
        },
        {
          "@type": "Question",
          name: "怎么用点击测速找出歌曲的速度？",
          acceptedAnswer: {
            "@type": "Answer",
            text: "播放歌曲后，跟着节拍按空格键或点击「点击测速」按钮 8–16 次，节拍器会把这些点击平均成 BPM 读数，你可以直接用它来练习。",
          },
        },
        {
          "@type": "Question",
          name: "4/4、3/4、6/8 这些拍号是什么意思？",
          acceptedAnswer: {
            "@type": "Answer",
            text: "上面的数字表示每小节有几拍，下面的数字表示以什么音符为一拍。4/4 表示每小节四个四分音符拍；6/8 表示每小节六个八分音符拍，通常按两组三拍来感受。",
          },
        },
        {
          "@type": "Question",
          name: "为什么每小节第一拍有重音？",
          acceptedAnswer: {
            "@type": "Answer",
            text: "重音（音调更高、更响）标记强拍的位置，让你随时知道小节从哪里开始，更容易听出自己是否抢拍或拖拍。",
          },
        },
        {
          "@type": "Question",
          name: "这个节拍器会上传我的数据吗？",
          acceptedAnswer: {
            "@type": "Answer",
            text: "不会。节拍声由浏览器内的 Web Audio API 本地生成，点击测速也在本地计算，不会上传任何数据到服务器。",
          },
        },
      ],
    },
  ],
};

const relatedTools = [
  { href: "/zh/convert", label: "简谱转五线谱转换器", enLabel: "Notation Converter" },
  { href: "/zh/bpm-finder", label: "BPM 测速工具", enLabel: "BPM Finder" },
  { href: "/zh/key-finder", label: "调性查找", enLabel: "Key Finder" },
  { href: "/zh/chord-finder", label: "和弦识别", enLabel: "Chord Finder" },
];

export default function MetronomePageZh() {
  return (
    <>
      <Header />
      <script
        id="jsonld-metronome-zh"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <main className="flex-grow flex flex-col max-w-[1280px] mx-auto w-full px-4 md:px-16 py-12 gap-12">
        {/* Hero */}
        <section className="flex flex-col gap-4 max-w-3xl">
          <h1 className="text-4xl md:text-5xl font-bold text-on-surface tracking-tight">
            在线节拍器 — 免费、支持点击测速
          </h1>
          <p className="text-lg text-on-surface-variant">
            随时可用的网页版节拍器：跟着歌曲点击测速，选择拍号，跟着带重音的节拍声和视觉闪烁练习——无需安装任何软件，数据不上传。
          </p>
          <p className="text-base text-on-surface-variant max-w-3xl leading-relaxed">
            在线节拍器怎么用？四步就够：① 打开本页，节拍器默认 4/4 拍、120 BPM；② 用滑块或直接输入数字设定目标速度；
            点「开始」后跟着节拍声打拍练习，强拍（每小节第一拍）音调更高，看拍点闪烁也能练；
            ③ 不知道歌曲多快时，播放歌曲并跟着节奏按空格键或点「点击测速」8–16 次，读数即歌曲 BPM；
            ④ 用测出的 BPM 跟练，稳定后再逐步加速。算例：设 BPM=90，每拍时长 = 60 秒 ÷ 90 ≈ 0.667 秒（约 667 毫秒），
            也就是每分钟响 90 下；你打拍时每两下之间应间隔约 0.67 秒。想先测歌曲速度，可用
            <Link href="/zh/bpm-finder" className="text-[#2563EB] hover:underline">BPM 测速工具</Link>
            ；测好速度后也可以把旋律录进
            <Link href="/zh/convert" className="text-[#2563EB] hover:underline">简谱转五线谱转换器</Link>
            生成乐谱。
          </p>
        </section>

        {/* Tool */}
        <section className="max-w-2xl w-full self-center">
          <Metronome locale="zh" />
        </section>

        {/* Features */}
        <section className="flex flex-col gap-6">
          <h2 className="text-3xl font-semibold text-on-surface border-b border-[#E5E7EB] pb-3">
            这个在线节拍器怎么用
          </h2>
          <p className="text-base text-on-surface-variant max-w-3xl leading-relaxed">
            具体操作示例：想把《小星星》练到每分钟 72 拍，就在速度输入框里直接输入 72（或把 120 的滑块拖到 72），
            拍号保持 4/4，点「开始」；每小节第一拍是重音，跟着「强—弱—弱—弱」的循环打拍。若打两小节就跟丢了，
            先降回 60 BPM 练稳，再每次加 6 BPM 逐级提速。想反过来求速度：跟着歌曲连点 15 次，页面会取最近几次点击的平均间隔换算成 BPM——
            例如 15 次点击共 14 个间隔、合计 12 秒，则 BPM = 14 ÷ 12 × 60 = 70。
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                title: "点击测速",
                body: "跟着音乐节奏点击按钮或按空格键，最近几次点击会被平均成 BPM 读数，节奏越打越准。超过几秒的停顿会被自动忽略。",
              },
              {
                title: "重音节拍声与视觉指示",
                body: "每一拍都会触发一个短促的合成节拍声：强拍音调更高更响，小节一目了然。上方的拍点会同步闪烁，强拍显示绿色，关掉声音也能看着练。",
              },
              {
                title: "拍号与速度范围",
                body: "支持 2/4、3/4、4/4、5/4、6/8、7/8 拍号，速度可在 30–300 BPM 之间用滑块、加减按钮或直接输入数字来设置。",
              },
            ].map((card) => (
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
          <div className="flex flex-col gap-4 max-w-3xl">
            {[
              {
                q: "节拍器是什么？为什么要跟着节拍器练习？",
                a: "节拍器会以你设定的速度（BPM，每分钟拍数）发出稳定的节拍声。跟着节拍器练习能训练你的内在拍感，让你在没有节拍器时也能保持稳定的节奏。",
              },
              {
                q: "BPM=90 时每拍多长？速度和拍长怎么换算？",
                a: "每拍毫秒数 = 60000 ÷ BPM。BPM=90 时每拍约 667 毫秒；反过来，如果用点击测速测得相邻两拍间隔 0.5 秒，BPM = 60 ÷ 0.5 = 120。设定速度时按这个换算就能预判节拍快慢。",
              },
              {
                q: "怎么用点击测速找出歌曲的速度？",
                a: (
                  <>
                    播放歌曲后，跟着节拍按空格键或点击「点击测速」按钮 8–16 次，节拍器会把这些点击平均成 BPM 读数，你可以直接用它来练习；也可以用
                    <Link href="/zh/bpm-finder" className="text-[#2563EB] hover:underline">测歌曲速度</Link>
                    工具对音频文件自动分析 BPM。
                  </>
                ),
              },
              {
                q: "4/4、3/4、6/8 这些拍号是什么意思？",
                a: "上面的数字表示每小节有几拍，下面的数字表示以什么音符为一拍。4/4 表示每小节四个四分音符拍；6/8 表示每小节六个八分音符拍，通常按两组三拍来感受。",
              },
              {
                q: "为什么每小节第一拍有重音？",
                a: "重音（音调更高、更响）标记强拍的位置，让你随时知道小节从哪里开始，更容易听出自己是否抢拍或拖拍。",
              },
              {
                q: "这个节拍器会上传我的数据吗？",
                a: "不会。节拍声由浏览器内的 Web Audio API 本地生成，点击测速也在本地计算，不会上传任何数据到服务器。",
              },
            ].map((item) => (
              <details
                key={item.q}
                className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)]"
              >
                <summary className="text-lg font-semibold text-on-surface cursor-pointer">
                  {item.q}
                </summary>
                <p className="text-base text-on-surface-variant mt-3">{item.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Related tools */}
        <section className="flex flex-col gap-4">
          <h2 className="text-2xl font-semibold text-on-surface">相关工具</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {relatedTools.map((tool) => (
              <Link
                key={tool.href}
                href={tool.href}
                className="bg-white rounded-2xl p-5 border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)] hover:border-[#2563EB]/60 hover:bg-[#eff4ff]/60 transition-colors flex flex-col gap-1"
              >
                <span className="text-lg font-semibold text-on-surface">{tool.label}</span>
                <span className="text-sm text-on-surface-variant">{tool.enLabel}</span>
              </Link>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
