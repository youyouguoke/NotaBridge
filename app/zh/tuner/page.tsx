import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import Tuner from "@/components/tuner/Tuner";

const siteUrl = "https://notabridge.app";

export const metadata: Metadata = {
  title: "在线调音器 - 免费吉他/贝斯调音工具 | NotaBridge",
  description:
    "免费在线调音器：用麦克风在浏览器里调准吉他或贝斯。支持标准调弦、Drop D、降半音、Open G、DADGAD 与贝斯调弦，实时显示音名与音分偏差，音频不上传。",
  alternates: {
    canonical: `${siteUrl}/zh/tuner`,
    languages: { "en": `${siteUrl}/tuner`, "zh-CN": `${siteUrl}/zh/tuner`, "x-default": `${siteUrl}/tuner` },
  },
};

const FEATURES = [
  {
    title: "实时音高检测",
    body: "麦克风信号在浏览器内逐帧做自相关分析，音名与音分偏差随演奏实时刷新。",
  },
  {
    title: "音分偏差指针",
    body: "指针仪表直观显示当前音偏低还是偏高，误差在 ±5 音分内会给出「已调准」提示。",
  },
  {
    title: "常用吉他与贝斯调弦",
    body: "支持标准调弦 EADGBE、Drop D、降半音、Open G、DADGAD 以及四弦贝斯 EADG，先选弦再调音。",
  },
  {
    title: "完全本地、保护隐私",
    body: "所有检测都在浏览器内用 Web Audio API 完成，麦克风音频不会被录音、存储或上传。",
  },
];

const FAQ = [
  {
    q: "这个在线调音器真的免费吗？",
    a: "免费。无需注册，工具内没有广告，调音完全在浏览器中完成。",
  },
  {
    q: "我的声音会被上传吗？",
    a: "不会。麦克风音频仅在你的设备上用 Web Audio API 与自相关算法本地分析，不会录音、存储或发送到任何服务器。",
  },
  {
    q: "支持哪些调弦？",
    a: "吉他：标准调弦 EADGBE、Drop D、降半音（Eb）、Open G、DADGAD；贝斯：四弦 EADG。如需其他调弦可以反馈给我们。",
  },
  {
    q: "调音器听不到琴声怎么办？",
    a: "请确认浏览器已允许本站使用麦克风；在安静环境中单弹一根空弦并让其自然延音。调音时不要扫弦，检测算法针对单一音高设计。",
  },
  {
    q: "「音分」是什么意思？",
    a: "1 音分等于百分之一半音。显示 −15 音分表示偏低，需要拧紧琴弦；+15 音分表示偏高，需要放松。误差在 ±5 音分内通常视为已调准。",
  },
];

export default function TunerPageZh() {
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <>
      <Header />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <main className="flex-grow flex flex-col max-w-[1280px] mx-auto w-full px-4 md:px-16 py-12 gap-12">
        {/* Hero */}
        <section className="flex flex-col gap-4 max-w-3xl">
          <h1 className="text-4xl md:text-5xl font-bold text-on-surface tracking-tight">在线调音器</h1>
          <p className="text-lg text-on-surface-variant">
            免费的在线吉他/贝斯调音工具：允许麦克风权限后弹响空弦，页面实时显示检测到的音名、目标音与音分偏差，支持标准调弦、Drop D、降半音、Open G、DADGAD 与贝斯调弦。全部在浏览器本地完成，音频不会上传。
          </p>
        </section>

        {/* Tool */}
        <section>
          <Tuner />
        </section>

        {/* How to use */}
        <section className="flex flex-col gap-6">
          <h2 className="text-3xl font-semibold text-on-surface border-b border-[#E5E7EB] pb-3">怎么用</h2>
          <ol className="grid grid-cols-1 md:grid-cols-2 gap-6 list-none">
            {["点击「启用麦克风」并在浏览器弹窗中允许权限，音频仅在你的设备上处理。", "选择调弦方式（默认标准调弦），点选要调的那根弦。", "弹响该空弦并让其延音，页面会显示检测到的音名与偏差。", "偏低（负音分）就拧紧琴弦，偏高（正音分）就放松，直到出现「已调准」。"].map((step, i) => (
              <li key={i} className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)] flex gap-4">
                <span className="text-2xl font-bold text-primary shrink-0">{i + 1}</span>
                <p className="text-base text-on-surface-variant">{step}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Features */}
        <section className="flex flex-col gap-6">
          <h2 className="text-3xl font-semibold text-on-surface border-b border-[#E5E7EB] pb-3">功能说明</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {FEATURES.map((card) => (
              <div key={card.title} className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)] flex flex-col gap-3">
                <h3 className="text-xl font-semibold text-on-surface">{card.title}</h3>
                <p className="text-base text-on-surface-variant">{card.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section className="flex flex-col gap-6">
          <h2 className="text-3xl font-semibold text-on-surface border-b border-[#E5E7EB] pb-3">常见问题</h2>
          <div className="flex flex-col gap-4">
            {FAQ.map((item) => (
              <details key={item.q} className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)]">
                <summary className="text-lg font-semibold text-on-surface cursor-pointer">{item.q}</summary>
                <p className="text-base text-on-surface-variant mt-3">{item.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Related tools */}
        <section className="flex flex-col gap-4">
          <h2 className="text-2xl font-semibold text-on-surface">相关工具</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { href: "/zh/convert", title: "简谱转换器", body: "把简谱 instantly 转成五线谱，纯浏览器本地渲染。" },
              { href: "/zh/bpm-finder", title: "BPM 查找器", body: "用点击测速或本地音频分析测出歌曲速度。" },
              { href: "/zh/key-finder", title: "调性查找", body: "检测歌曲的调、关系调与 Camelot 码，全部本地分析。" },
              { href: "/zh/chord-finder", title: "和弦识别", body: "提取音频文件的完整和弦进行，附带置信度。" },
            ].map((t) => (
              <Link key={t.href} href={t.href} className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)] hover:border-primary transition-colors flex flex-col gap-2">
                <h3 className="text-xl font-semibold text-primary">{t.title}</h3>
                <p className="text-base text-on-surface-variant">{t.body}</p>
              </Link>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
