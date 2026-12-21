import Link from "next/link";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

function HeroIllustrationZh() {
  return (
    <img
      src="/images/hero.svg"
      alt="简谱转五线谱插画：节拍器、120 BPM 表盘与 G 调波形卡"
      className="w-full h-auto object-contain max-h-[400px] rounded-lg"
    />
  );
}

function HeroIllustrationZhLegacyUnused() {
  return (
    <svg
      viewBox="0 0 400 240"
      role="img"
      aria-label="unused"
      className="w-full h-auto object-contain max-h-[400px] rounded-lg"
    >
      <rect x="0" y="0" width="400" height="240" rx="12" fill="#F8F9FF" />
      <text x="90" y="50" textAnchor="middle" fontSize="26" fontWeight="700" fill="#2563EB">1</text>
      <text x="190" y="50" textAnchor="middle" fontSize="26" fontWeight="700" fill="#2563EB">2</text>
      <text x="290" y="50" textAnchor="middle" fontSize="26" fontWeight="700" fill="#2563EB">3</text>
      <line x1="90" y1="62" x2="90" y2="114" stroke="#ADC6FF" strokeWidth="2" strokeDasharray="4 5" />
      <line x1="190" y1="62" x2="190" y2="106" stroke="#ADC6FF" strokeWidth="2" strokeDasharray="4 5" />
      <line x1="290" y1="62" x2="290" y2="98" stroke="#ADC6FF" strokeWidth="2" strokeDasharray="4 5" />
      <line x1="40" y1="120" x2="360" y2="120" stroke="#C2C6D6" strokeWidth="1.5" />
      <line x1="40" y1="136" x2="360" y2="136" stroke="#C2C6D6" strokeWidth="1.5" />
      <line x1="40" y1="152" x2="360" y2="152" stroke="#C2C6D6" strokeWidth="1.5" />
      <line x1="40" y1="168" x2="360" y2="168" stroke="#C2C6D6" strokeWidth="1.5" />
      <line x1="40" y1="184" x2="360" y2="184" stroke="#C2C6D6" strokeWidth="1.5" />
      <ellipse cx="90" cy="128" rx="9" ry="7" fill="#121C2A" />
      <line x1="98" y1="128" x2="98" y2="88" stroke="#121C2A" strokeWidth="2" />
      <ellipse cx="190" cy="120" rx="9" ry="7" fill="#121C2A" />
      <line x1="198" y1="120" x2="198" y2="80" stroke="#121C2A" strokeWidth="2" />
      <ellipse cx="290" cy="112" rx="9" ry="7" fill="#121C2A" />
      <line x1="298" y1="112" x2="298" y2="72" stroke="#121C2A" strokeWidth="2" />
      <text x="200" y="214" textAnchor="middle" fontSize="14" fontWeight="600" fill="#424754">1 · 2 · 3 → C · D · E</text>
    </svg>
  );
}

export const metadata = {
  title: "NotaBridge 谱桥 - 免费在线音乐工具集合",
  description:
    "NotaBridge（谱桥）是免费在线音乐工具集合：简谱转五线谱、BPM 查找、调性识别、和弦识别与记谱学习课程，全部在浏览器中完成，免费、无需注册。",
};

const HOME_TOOLS = [
  {
    href: "/zh/convert",
    title: "简谱转五线谱转换器",
    body: "旗舰工具：用数字 1–7 输入简谱，实时解析并生成标准五线谱，支持调号、拍号、速度、歌词与八度高低音记号，可在简谱、五线谱、对照三个视图间切换，并导出 PNG 图片。",
    cta: "打开转换器",
    badge: "旗舰工具",
  },
  {
    href: "/zh/bpm-finder",
    title: "BPM 查找工具",
    body: "跟着节奏点击打拍子，或拖入音频文件本地分析，即可测出歌曲速度（BPM），提供一位小数精确读数、置信度与半速/倍速参考。",
    cta: "测量歌曲 BPM",
  },
  {
    href: "/zh/key-finder",
    title: "调性查找工具",
    body: "把音频文件拖进页面，在浏览器本地分析出最可能的调、相对调、Camelot 码和次可能的调，并支持试听对比。文件不上传服务器。",
    cta: "查找歌曲调性",
  },
  {
    href: "/zh/chord-finder",
    title: "和弦识别工具",
    body: "拖入音频文件，在浏览器本地检测出完整的和弦进行、每段的置信度与整体调性估计，适合扒歌、弹唱与编曲。",
    cta: "识别歌曲和弦",
  },
  {
    href: "/zh/metronome",
    title: "在线节拍器",
    body: "免费浏览器节拍器：点击测速（tap tempo）设定速度，可选拍号与小节，配合节拍声与视觉闪烁辅助练习，全部在本地完成。",
    cta: "打开节拍器",
  },
  {
    href: "/zh/tuner",
    title: "在线调音器",
    body: "用麦克风给吉他或贝斯调音：实时检测音高并显示与目标音的偏差，内置常用调弦，全部在浏览器内本地处理。",
    cta: "打开调音器",
  },
  {
    href: "/zh/learn",
    title: "学习中心",
    body: "免费专题课程：什么是简谱、简谱与五线谱的区别、如何识读数字谱等，帮助你在使用工具的同时提升识谱能力。",
    cta: "进入学习中心",
  },
];

const FAQS = [
  {
    q: "NotaBridge 是免费的吗？",
    a: "是。简谱转五线谱、调性查找和 BPM 测速都免费，无需注册账号，直接打开页面即可使用。",
  },
  {
    q: "简谱转五线谱支持哪些记号？",
    a: "数字 1–7 表示音符，0 为休止符，下划线表示八分、十六分音符，- 表示延长音，. 表示附点，' 和 , 表示高八度、低八度，| 为小节线。转换器页面内有完整速查表。",
  },
  {
    q: "我的音频文件会被上传吗？",
    a: "不会。调性查找和 BPM 测速都在你的浏览器内本地完成解码与分析，音频数据不经过任何服务器，也不会被存储。",
  },
  {
    q: "支持五线谱转简谱吗？",
    a: "暂不支持。目前简谱转五线谱功能完整可用，五线谱转简谱在开发计划中。",
  },
];

export default function HomePageZh() {
  return (
    <>
      <Header />
      <main className="flex-grow flex flex-col max-w-[1280px] mx-auto w-full px-4 md:px-16 py-12 gap-12">
        {/* Hero */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center py-8">
          <div className="flex flex-col gap-6">
            <h1 className="text-4xl md:text-5xl font-bold text-on-surface tracking-tight">
              免费在线音乐工具集合
            </h1>
            <p className="text-lg text-on-surface-variant">
              NotaBridge 汇集简谱转五线谱、调性识别、和弦识别与记谱学习等多种免费工具，全部在浏览器中完成，无需注册。想测歌曲速度？用我们的工具直接<Link href="/zh/bpm-finder" prefetch={false} className="text-primary hover:underline">测歌曲速度</Link>，空格键打拍或拖入音频文件即可。
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <Link
                href="/zh/convert"
                className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-medium text-sm py-2 px-6 rounded-lg transition-colors inline-flex items-center gap-2"
              >
                打开旗舰工具：简谱转五线谱
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </Link>
              <Link
                href="/zh/learn"
                className="text-[#475569] font-medium text-sm hover:text-[#2563EB] transition-colors py-2 px-4 rounded-lg inline-flex items-center gap-1"
              >
                了解更多
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            </div>
          </div>
          <div className="flex justify-center items-center p-4 bg-white rounded-2xl border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)]">
            <HeroIllustrationZh />
          </div>
        </section>

        {/* Tools */}
        <section className="flex flex-col gap-6">
          <h2 className="text-3xl font-semibold text-on-surface text-center">热门工具</h2>
          <p className="text-lg text-on-surface-variant text-center">
            从记谱转换到音频分析，每一样都免费、无需注册。
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {HOME_TOOLS.map((tool) => (
              <div
                key={tool.href}
                className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)] flex flex-col gap-3"
              >
                <h3 className="text-xl font-semibold text-on-surface">{tool.title}</h3>
                <p className="text-base text-on-surface-variant flex-grow">{tool.body}</p>
                {"badge" in tool && tool.badge && (
                  <span className="inline-flex items-center gap-1 w-fit text-sm font-semibold text-[#1D4ED8] bg-primary/10 px-3 py-1 rounded-full">
                    {tool.badge}
                  </span>
                )}
                <Link
                  href={tool.href}
                  className="text-primary font-medium text-sm hover:underline mt-2 inline-flex items-center gap-1"
                >
                  {tool.cta}
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                  </svg>
                </Link>
              </div>
            ))}
            <div
              key="more-tools"
              className="bg-surface-container-low rounded-2xl p-6 border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)] flex flex-col gap-3"
            >
              <h3 className="text-xl font-semibold text-on-surface">更多内容</h3>
              <p className="text-base text-on-surface-variant flex-grow">
                浏览谱例库与学习中心，了解简谱与五线谱的对应关系，让工具用得更顺手。
              </p>
              <Link
                href="/zh/learn"
                className="text-primary font-medium text-sm hover:underline mt-2 inline-flex items-center gap-1"
              >
                查看学习中心
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            </div>
          </div>
        </section>

        {/* Direct answers */}
        <section className="flex flex-col gap-6">
          <h2 className="text-3xl font-semibold text-on-surface border-b border-[#E5E7EB] pb-3">
            直答：NotaBridge 是什么、给谁用
          </h2>
          <div className="flex flex-col gap-4 max-w-3xl text-base text-on-surface-variant leading-relaxed">
            <p>
              NotaBridge（谱桥）是一个免费的 notabridge app——也就是一组直接在浏览器里运行的音乐工具集合，不需要下载安装，也无需注册账号。如果你在搜索「notabridge 是什么」，一句话回答：它帮你把数字简谱变成标准五线谱，还能测歌曲速度、找调性、识别和弦、打节拍和调音。
            </p>
            <p>
              它适合这些人用：想把歌本上的简谱转成五线谱的乐手与音乐老师，想扒歌、需要知道歌曲 BPM 和调性的吉他手或 DJ，以及正在学习识谱的初学者。所有音频分析都在你的浏览器本地完成，文件不上传服务器。
            </p>
          </div>
        </section>

        <section className="flex flex-col gap-6">
          <h2 className="text-3xl font-semibold text-on-surface border-b border-[#E5E7EB] pb-3">
            各工具产出清单
          </h2>
          <ul className="flex flex-col gap-3 max-w-3xl text-base text-on-surface-variant list-disc pl-5 leading-relaxed">
            <li>
              <Link href="/zh/convert" className="text-primary hover:underline">简谱转五线谱转换器</Link>：把数字简谱实时转换成五线谱，可对照查看并导出 PNG。
            </li>
            <li>
              <Link href="/zh/bpm-finder" className="text-primary hover:underline">BPM 查找工具</Link>：测出歌曲速度，附置信度与半速/倍速参考。
            </li>
            <li>
              <Link href="/zh/key-finder" className="text-primary hover:underline">调性查找工具</Link>：本地分析出歌曲的调、相对调与 Camelot 码。
            </li>
            <li>
              <Link href="/zh/chord-finder" className="text-primary hover:underline">和弦识别工具</Link>：检测出完整的和弦进行与每段置信度。
            </li>
            <li>
              <Link href="/zh/metronome" className="text-primary hover:underline">在线节拍器</Link>：按设定 BPM 发出带重音的节拍声辅助练习。
            </li>
            <li>
              <Link href="/zh/tuner" className="text-primary hover:underline">在线调音器</Link>：用麦克风检测音高，显示音名与音分偏差。
            </li>
            <li>
              <Link href="/zh/learn" className="text-primary hover:underline">学习中心</Link>：免费课程讲清简谱符号与五线谱的对应关系。
            </li>
          </ul>
          <p className="text-sm text-on-surface-variant max-w-3xl">
            每条都可以点进对应工具页复核；每页顶部就是工具本身，结果当场可见。
          </p>
        </section>

        <section className="flex flex-col gap-6">
          <h2 className="text-3xl font-semibold text-on-surface border-b border-[#E5E7EB] pb-3">
            逐音对照：1 1 5 5｜6 6 5 - 的音名与节奏逐项核对
          </h2>
          <div className="overflow-x-auto max-w-3xl">
            <table className="w-full text-sm bg-white rounded-2xl border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)]">
              <thead>
                <tr className="text-left border-b border-[#E5E7EB]">
                  <th className="px-4 py-3 font-semibold text-on-surface">简谱</th>
                  <th className="px-4 py-3 font-semibold text-on-surface">C 调音名</th>
                  <th className="px-4 py-3 font-semibold text-on-surface">时值（4/4）</th>
                  <th className="px-4 py-3 font-semibold text-on-surface">节奏说明</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { j: "1", n: "C", d: "一拍", note: "四分音符，第一拍" },
                  { j: "1", n: "C", d: "一拍", note: "四分音符，第二拍" },
                  { j: "5", n: "G", d: "一拍", note: "四分音符，第三拍" },
                  { j: "5", n: "G", d: "一拍", note: "四分音符，第四拍，随后是小节线 |" },
                  { j: "6", n: "A", d: "一拍", note: "四分音符，第一拍" },
                  { j: "6", n: "A", d: "一拍", note: "四分音符，第二拍" },
                  { j: "5", n: "G", d: "两拍", note: "- 表示延长一拍，5 - 合为二分音符，占满第三、四拍" },
                ].map((row) => (
                  <tr key={`${row.j}-${row.n}-${row.note}`} className="border-b border-[#E5E7EB]/60 last:border-b-0">
                    <td className="px-4 py-3 font-semibold text-primary tabular-nums">{row.j}</td>
                    <td className="px-4 py-3 text-on-surface font-medium">{row.n}</td>
                    <td className="px-4 py-3 text-on-surface-variant">{row.d}</td>
                    <td className="px-4 py-3 text-on-surface-variant">{row.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-base text-on-surface-variant max-w-3xl leading-relaxed">
            这就是《小星星》开头一句：七个记号合计恰好两小节、每小节四拍，拍点不多不少。把这一行粘进
            <Link href="/zh/convert" className="text-primary hover:underline">转换器</Link>
            ，五线谱会给出完全对应的音高与节奏。
          </p>
        </section>

        {/* CTA to converter */}
        <section className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)] flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="text-xl font-semibold text-on-surface mb-1">读完直答，直接上手试</h3>
            <p className="text-base text-on-surface-variant">
              一键进入转换器：把简谱贴进去，选好调号、拍号和速度，在简谱与五线谱之间逐音对比，满意后导出 PNG 保存。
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

        {/* How it works */}
        <section className="flex flex-col gap-6">
          <h2 className="text-3xl font-semibold text-on-surface text-center">功能介绍：简谱转五线谱</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { icon: "keyboard", title: "输入简谱", body: "使用键盘快速输入数字简谱。" },
              { icon: "music", title: "生成五线谱", body: "即时转换为标准五线谱格式。", badge: "简谱 → 五线谱" },
              { icon: "book", title: "对照学习", body: "同时查看两种记谱法，提升识谱能力。" },
            ].map((card) => (
              <div
                key={card.title}
                className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)] flex flex-col items-center text-center gap-3"
              >
                <div className="w-12 h-12 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center mb-1">
                  {card.icon === "keyboard" && (
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      <rect x="2" y="6" width="20" height="12" rx="2" />
                      <path d="M6 10h.01M8 10h.01M10 10h.01M14 10h.01M16 10h.01M18 10h.01M8 14h8" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                  {card.icon === "music" && (
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 19V6l12-3v13" />
                      <circle cx="6" cy="19" r="3" />
                      <circle cx="18" cy="16" r="3" />
                    </svg>
                  )}
                  {card.icon === "book" && (
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                    </svg>
                  )}
                </div>
                <h3 className="text-xl font-semibold text-on-surface">{card.title}</h3>
                <p className="text-base text-on-surface-variant">{card.body}</p>
                {"badge" in card && (
                  <span className="inline-flex items-center gap-1 mt-1 text-sm font-semibold text-[#1D4ED8] bg-primary/10 px-3 py-1 rounded-full">
                    {card.badge}
                  </span>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Features */}
        <section className="grid grid-cols-1 md:grid-cols-12 gap-6 py-8">
          <div className="md:col-span-5 bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)] flex flex-col justify-center">
            <h3 className="text-2xl font-semibold text-on-surface mb-3">简谱转五线谱</h3>
            <p className="text-base text-on-surface-variant mb-6">
              快速准确地将数字简谱翻译成标准五线谱，支持多种调式、八度与节奏。
            </p>
            <div className="mt-auto pt-4 border-t border-[#E5E7EB] flex items-center justify-between">
              <span className="text-sm font-medium text-secondary">清晰转换，更适合学习</span>
              <svg className="w-5 h-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </div>
          </div>
          <div className="md:col-span-7 grid grid-rows-2 gap-6">
            <div className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)] flex items-center gap-4">
              <div className="p-3 bg-secondary-container rounded-lg text-on-secondary-container">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
              </div>
              <div>
                <h4 className="text-xl font-semibold text-on-surface">双栏对照视图</h4>
                <p className="text-base text-on-surface-variant">双视窗对照，直观展示两种记谱法的对应关系。</p>
              </div>
            </div>
            <div className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)] flex items-center gap-4">
              <div className="p-3 bg-secondary-container rounded-lg text-on-secondary-container">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                </svg>
              </div>
              <div>
                <h4 className="text-xl font-semibold text-on-surface">在线生成乐谱</h4>
                <p className="text-base text-on-surface-variant">预览并导出高清简谱图片，方便练习与教学。</p>
              </div>
            </div>
          </div>
        </section>

        {/* Learn Music Notation */}
        <section className="flex flex-col gap-6">
          <h2 className="text-3xl font-semibold text-on-surface border-b border-[#E5E7EB] pb-3">学习中心</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                title: "什么是简谱？",
                body: "快速了解简谱系统及其起源。",
              },
              {
                title: "简谱与五线谱的区别",
                body: "理解两种记谱法的关键差异与各自优势。",
              },
              {
                title: "如何识读数字谱",
                body: "学习将 1-7 数字转化为音高与节奏的基础。",
              },
            ].map((card) => (
              <Link
                key={card.title}
                href="/zh/learn"
                className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)] hover:border-[#2563EB] transition-colors group"
              >
                <h4 className="text-xl font-semibold text-on-surface group-hover:text-[#2563EB] transition-colors mb-2">
                  {card.title}
                </h4>
                <p className="text-base text-on-surface-variant">{card.body}</p>
              </Link>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
