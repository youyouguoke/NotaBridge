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

const STRINGS = [
  { name: "6 弦", note: "E2", freq: "82.4 Hz", hint: "最粗、音最低的一根。拨响后读数要过一两秒才稳定，别在起音瞬间就急着拧弦。" },
  { name: "5 弦", note: "A2", freq: "110.0 Hz", hint: "与上文的基准 A 同名、低一个八度。如果屏幕显示 A3，说明麦克风听到的是别的弦。" },
  { name: "4 弦", note: "D3", freq: "146.8 Hz", hint: "用力过猛常会偏高。轻拨并让音自然延音，读数更可靠。" },
  { name: "3 弦", note: "G3", freq: "196.0 Hz", hint: "如果读数在 G 和 D 之间跳动，多半是其他弦在共振，把其余弦轻轻捂住。" },
  { name: "2 弦", note: "B3", freq: "246.9 Hz", hint: "注意八度数字：B2 说明选错了弦；B4 说明延音过程中读数漂高了。" },
  { name: "1 弦", note: "E4", freq: "329.6 Hz", hint: "最细的一根，比 6 弦高两个八度，也最容易跑音，最后调、最先复查。" },
];

const FAQ = [
  {
    q: "刚拨弦时音分读数为什么会来回跳？",
    a: "空弦从起音到稳定需要一点时间，起音瞬间的泛音会让自相关检测短暂给出不同结果。等大约一秒、在读数平稳时再调弦，别根据起音时的读数拧琴钮。",
  },
  {
    q: "指针显示已调准，可合和弦时还是觉得不准，为什么？",
    a: "逐弦调音的微小误差会累积到整把琴上；旧弦或磨损不均的弦还会在不同把位表现不一致。把六根弦都调完后回头复查 1 弦和 6 弦；如果空弦准但按品不准，那是音准（intonation）问题，需要调琴而不是继续拧弦钮。",
  },
  {
    q: "音分读数多少算“够准”？",
    a: "工具在 ±5 音分以内判定为已调准，这比人耳对空弦的分辨力还要细。环境嘈杂时以 ±10 音分为目标比较现实；录音前建议花点时间调进 ±5 音分。",
  },
  {
    q: "电琴不接音箱、木琴没有拾音器，也能调吗？",
    a: "可以。调音器用的是你设备的麦克风，不需要连接线或拾音器。离麦克风近一点，一次只弹一根空弦，保持房间安静即可——静音门限会自动忽略背景噪声。",
  },
  {
    q: "选了 Drop D 之后，其他弦的目标音也会变吗？",
    a: "只有 6 弦从 E2 降到 D2，其余五根保持标准音。调好低音 D 后，按弦位按钮依次调剩下的弦，工具会自动使用更新后的目标音。",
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
          <h1 className="text-4xl md:text-5xl font-bold text-on-surface tracking-tight">调音器</h1>
          <p className="text-lg text-on-surface-variant">
            在本页开启麦克风，直接调准你的吉他或贝斯。调音器会聆听每根空弦，说出它听到的音名，并用音分显示你离目标有多远——全部检测都在浏览器本地完成。
          </p>
        </section>

        {/* Tool first */}
        <section>
          <Tuner />
        </section>

        {/* How this page listens */}
        <section className="flex flex-col gap-6">
          <h2 className="text-3xl font-semibold text-on-surface border-b border-[#E5E7EB] pb-3">
            这个调音器怎么听你的琴
          </h2>
          <div className="flex flex-col gap-4 max-w-3xl text-base text-on-surface-variant">
            <p>
              点击「启用麦克风」后，页面拿到的是设备麦克风的实时音频流，全程不录音、不上传。每一帧动画，都会从这条流里取 2048 个采样点，送入归一化平方差自相关算法——它直接寻找波形本身重复的周期，从而得到基频（单位 Hz），而不是靠频谱去猜。
            </p>
            <p>
              拿到频率后，调音器把它落到十二平均律上：标出最近的音名（E2、A2、D3…），并算出<strong>音分偏差</strong>。1 音分等于百分之一半音，所以音名下面那个数字是对「偏低还是偏高」非常精细的度量：−15 音分表示要拧紧，+15 音分表示要放松，进入 ±5 音分以内时屏幕会出现绿色的「已调准」。
            </p>
            <p>
              算法只需要安静房间级别的信号，并带静音门限：底噪和闷音不会推动指针。在工具顶部切换调弦方式，选中弦的目标音会随之改变。
            </p>
          </div>
        </section>

        {/* Real example */}
        <section className="flex flex-col gap-6">
          <h2 className="text-3xl font-semibold text-on-surface border-b border-[#E5E7EB] pb-3">
            真实示例：基准音 A 时屏幕显示什么
          </h2>
          <div className="flex flex-col gap-4 max-w-3xl text-base text-on-surface-variant">
            <p>
              假设你在标准调弦下选中 5 弦（A2）并把它调到完美：整条音阶都以 A4 = 440.0 Hz 为基准频率。此时屏幕会显示<strong>A4</strong>、<strong>0 音分</strong>，指针圆点停在仪表正中央，下方一行绿色的「已调准」——这就是一根调准的基准 A 在屏幕上的样子。
            </p>
            <p>
              真实的弦很少一步到位。如果屏幕显示「A4 +12 音分」，说明这根弦振动频率约 445.9 Hz，比目标高了百分之十二个半音，指针停在中央偏右的琥珀色区域；松一点弦，看数字从 +7、+3 一路落到 0，「已调准」就会出现。如果是「A4 −18 音分」（约 434.6 Hz），就反过来拧紧。若八度数字明显不对——比如目标是 A2，屏幕却显示 A3——说明麦克风听到的是别的弦，先确认选中的弦位再动手。
            </p>
          </div>
        </section>

        {/* Standard pitches + per-string instructions */}
        <section className="flex flex-col gap-6">
          <h2 className="text-3xl font-semibold text-on-surface border-b border-[#E5E7EB] pb-3">
            六根弦的标准音与逐根调法
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full max-w-3xl text-left border-collapse bg-white rounded-2xl border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)]">
              <thead>
                <tr className="border-b border-[#E5E7EB]">
                  <th className="px-4 py-3 text-sm font-semibold text-on-surface">弦</th>
                  <th className="px-4 py-3 text-sm font-semibold text-on-surface">目标音</th>
                  <th className="px-4 py-3 text-sm font-semibold text-on-surface">频率</th>
                  <th className="px-4 py-3 text-sm font-semibold text-on-surface">调弦要点</th>
                </tr>
              </thead>
              <tbody>
                {STRINGS.map((s) => (
                  <tr key={s.name} className="border-b border-[#E5E7EB] last:border-b-0">
                    <td className="px-4 py-3 text-sm text-on-surface font-medium">{s.name}</td>
                    <td className="px-4 py-3 text-sm text-primary font-semibold">{s.note}</td>
                    <td className="px-4 py-3 text-sm text-on-surface-variant tabular-nums">{s.freq}</td>
                    <td className="px-4 py-3 text-sm text-on-surface-variant">{s.hint}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="max-w-3xl text-base text-on-surface-variant">
            建议从 6 弦往 1 弦逐根调，让琴颈受力均匀。默认是标准调弦；工具也提供 Drop D、降半音、Open G、DADGAD 和四弦贝斯 EADG，上表同样适用于你当时选中的那根弦。
          </p>
        </section>

        {/* Tuner-only FAQ */}
        <section className="flex flex-col gap-6">
          <h2 className="text-3xl font-semibold text-on-surface border-b border-[#E5E7EB] pb-3">
            只属于调音的问题
          </h2>
          <div className="flex flex-col gap-4">
            {FAQ.map((item) => (
              <details key={item.q} className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)]">
                <summary className="text-lg font-semibold text-on-surface cursor-pointer">{item.q}</summary>
                <p className="text-base text-on-surface-variant mt-3">{item.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Closing CTA */}
        <section className="bg-white rounded-2xl p-8 border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)] flex flex-col items-center text-center gap-4">
          <h2 className="text-2xl md:text-3xl font-semibold text-on-surface">调准了？继续玩。</h2>
          <p className="text-base text-on-surface-variant max-w-2xl">
            六根弦都对上指针之后，让标准音派上用场：去转换器把一行简谱变成五线谱，或者用节拍器锁定稳定的速度。
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              href="/zh/convert"
              className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-medium text-sm py-2 px-6 rounded-lg transition-colors"
            >
              打开转换器
            </Link>
            <Link
              href="/zh/metronome"
              className="border border-[#2563EB] text-[#2563EB] hover:bg-[#eff4ff] font-medium text-sm py-2 px-6 rounded-lg transition-colors"
            >
              打开节拍器
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
