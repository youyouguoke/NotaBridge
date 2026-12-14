import Link from "next/link";
import Converter from "@/components/music/Converter";
import JianpuRenderer from "@/components/music/JianpuRenderer";
import StaffRenderer from "@/components/music/StaffRenderer";
import Footer from "@/components/layout/Footer";
import { parseJianpuWithErrors } from "@/lib/music-engine/parser/parser";
import { ScoreAST } from "@/lib/music-engine/ast/types";

export const metadata = {
  title: "转换器 | NotaBridge 谱桥 - 简谱转五线谱",
  description: "在线简谱转五线谱工具。输入数字简谱，自动生成标准五线谱。支持简谱、五线谱和对照视图。五线谱转简谱功能即将上线。",
};

const TWINKLE_NOTATION =
  "1 1 5 5 | 6 6 5 - | 4 4 3 3 | 2 2 1 - | 5 5 4 4 | 3 3 2 - | 5 5 4 4 | 3 3 2 - | 1 1 5 5 | 6 6 5 - | 4 4 3 3 | 2 2 1 -";
const TWINKLE_LYRICS =
  "Twin kle twin kle lit tle star | How I won der what you are | Up a bove the world so high | Like a dia mond in the sky | Twin kle twin kle lit tle star | How I won der what you are | Twin kle twin kle lit tle star | How I won der what you are | Twin kle twin kle lit tle star | How I won der what you are | Twin kle twin kle lit tle star | How I won der what you are";

function twinkleScore(): ScoreAST {
  const result = parseJianpuWithErrors(TWINKLE_NOTATION, {
    metadata: { title: "小星星" },
    keySignature: { tonic: "C", mode: "major" },
    timeSignature: { numerator: 4, denominator: 4 },
    tempo: 72,
    lyrics: TWINKLE_LYRICS,
  });
  if (result.success) return result.score;
  return {
    metadata: { title: "小星星" },
    keySignature: { tonic: "C", mode: "major" },
    timeSignature: { numerator: 4, denominator: 4 },
    tempo: 72,
    measures: [],
  };
}

const CHEAT_SHEET = [
  { symbol: "1 - 7", desc: "音符" },
  { symbol: "1_", desc: "八分音符" },
  { symbol: "1__", desc: "十六分音符" },
  { symbol: "1-", desc: "二分音符" },
  { symbol: "1--", desc: "全音符" },
  { symbol: "0", desc: "休止符" },
  { symbol: "1'", desc: "高音" },
  { symbol: "1,", desc: "低音" },
  { symbol: "1.", desc: "附点音符" },
  { symbol: "|", desc: "小节线" },
];

const STEPS = [
  {
    title: "第一步：输入数字简谱",
    body: "用数字 1–7 表示音符，每个数字占一拍，用 | 划分小节，用 _ 表示八分音符，用 - 延长音。工具随输入实时解析，无需点击提交按钮。",
  },
  {
    title: "第二步：设置调号、拍号与速度",
    body: "选择调号（C、G、D、F、Bb）、拍号（4/4、3/4、2/4、6/8）和速度。简谱是首调记谱：你选的调号决定 1 的音高，例如 C 调中 1 = C，G 调中 1 = G。",
  },
  {
    title: "第三步：对照查看并导出",
    body: "在简谱、五线谱、对照三个标签之间切换，查看同一旋律的两种记谱。鼠标悬停音符即可在两谱间对应，满意后可分别导出 PNG 图片。",
  },
];

const FAQ = [
  {
    q: "转换器是免费的吗？",
    a: "是。简谱转五线谱、切换视图、导出 PNG 均免费，无需注册账号。",
  },
  {
    q: "工具支持哪些简谱记号？",
    a: "数字 1–7 表示音符，0 为休止符，_ 和 __ 表示八分、十六分音符，- 表示延长音，. 表示附点，' 和 , 表示高八度、低八度，| 为小节线。完整列表见上方速查表和工具内的语法速查。",
  },
  {
    q: "调号对输入有什么影响？",
    a: "简谱按唱名记谱。选 C 调时 1 唱作 C；选 G 调时同样的数字整体升高纯五度。请按你实际演唱或演奏的调来选择。",
  },
  {
    q: "可以给谱子加歌词吗？",
    a: "可以。在歌词框中按空格分隔字词，每个字对应一个音符，小节之间同样用 | 分隔，歌词会显示在两种视图的音符下方。",
  },
  {
    q: "支持五线谱转简谱吗？",
    a: "暂不支持。目前简谱转五线谱功能完整可用；五线谱转简谱在开发计划中，可在首页加入等候名单，上线后我们会第一时间通知你。",
  },
];

export default function ConvertPageZh() {
  const score = twinkleScore();

  return (
    <>
      <Converter locale="zh" />
      <main className="max-w-[1280px] mx-auto w-full px-4 md:px-16 pb-16 space-y-12">
        <section className="space-y-6">
          <h2 className="text-2xl font-semibold text-on-surface">三步完成简谱转五线谱</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {STEPS.map((step) => (
              <div key={step.title} className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-sm">
                <h3 className="text-lg font-semibold text-on-surface mb-2">{step.title}</h3>
                <p className="text-base text-on-surface-variant leading-relaxed">{step.body}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-semibold text-on-surface">真实示例：小星星（Twinkle Twinkle Little Star）</h2>
          <p className="text-base text-on-surface-variant leading-relaxed">
            下面是《小星星》全曲的 C 调、4/4、速度 72 示例——把这段输入粘贴到上方工具里，就能得到同样的结果。
          </p>
          <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-sm space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-on-surface mb-2">输入：数字简谱</h3>
              <pre className="bg-surface-container-lowest border border-outline-variant/40 rounded-lg p-4 font-mono text-sm whitespace-pre-wrap break-words">{TWINKLE_NOTATION}</pre>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-on-surface mb-2">输出：渲染出的五线谱</h3>
              <div className="flex justify-center">
                <StaffRenderer score={score} />
              </div>
            </div>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-semibold text-on-surface">记号速查表</h2>
          <p className="text-base text-on-surface-variant leading-relaxed">
            转换器支持的全部记号，一张表看懂。
          </p>
          <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-sm">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 text-sm">
              {CHEAT_SHEET.map((row) => (
                <div
                  key={row.symbol}
                  className="flex items-center justify-between bg-surface-container-lowest rounded px-3 py-2 border border-outline-variant/30"
                >
                  <code className="font-mono text-on-surface font-semibold">{row.symbol}</code>
                  <span className="text-on-surface-variant text-xs">{row.desc}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-semibold text-on-surface">常见问题</h2>
          <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-sm space-y-5">
            {FAQ.map((item) => (
              <div key={item.q}>
                <h3 className="text-lg font-semibold text-on-surface mb-1">{item.q}</h3>
                <p className="text-base text-on-surface-variant leading-relaxed">{item.a}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-semibold text-on-surface">继续探索</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Link
              href="/zh/compare"
              className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-sm hover:border-[#2563EB] transition-colors group flex flex-col gap-2"
            >
              <h3 className="text-lg font-semibold text-on-surface group-hover:text-[#2563EB] transition-colors">谱例库</h3>
              <p className="text-base text-on-surface-variant leading-relaxed">
                浏览真实曲目的简谱与五线谱对照示例，看看转换器输出在实际歌曲中的样子。
              </p>
            </Link>
            <Link
              href="/zh/learn"
              className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-sm hover:border-[#2563EB] transition-colors group flex flex-col gap-2"
            >
              <h3 className="text-lg font-semibold text-on-surface group-hover:text-[#2563EB] transition-colors">学习中心</h3>
              <p className="text-base text-on-surface-variant leading-relaxed">
                免费学习简谱与五线谱：音高、八度、节奏与调号，配合实例讲解。
              </p>
            </Link>
          </div>
        </section>

        <p className="text-xs text-on-surface-variant">最近更新：2026-12-12</p>
      </main>
      <Footer />
    </>
  );
}
