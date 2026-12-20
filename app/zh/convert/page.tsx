import Link from "next/link";
import Converter from "@/components/music/Converter";
import Footer from "@/components/layout/Footer";
import AlignedStaffComparison from "@/components/music/AlignedStaffComparison";
import { Song } from "@/lib/songs";

export const metadata = {
  title: "简谱转五线谱转换器 - 粘贴数字，实时生成五线谱 | NotaBridge",
  description: "把数字简谱粘进输入框，边打边出五线谱：调号、拍号、速度即时生效；附《小星星》完整示例，歌词逐字对照，页面内可查每个符号的含义。",
  alternates: {
    canonical: "https://notabridge.app/zh/convert",
  },
};

const TWINKLE_NOTATION =
  "1 1 5 5 | 6 6 5 - | 4 4 3 3 | 2 2 1 - | 5 5 4 4 | 3 3 2 - | 5 5 4 4 | 3 3 2 - | 1 1 5 5 | 6 6 5 - | 4 4 3 3 | 2 2 1 -";
const TWINKLE_LYRICS =
  "Twin kle twin kle | lit tle star | How I won der | what you are | Up a bove the | world so high | Like a dia mond | in the sky | Twin kle twin kle | lit tle star | How I won der | what you are";

// Song-shaped descriptor for the static example. AlignedStaffComparison —
// the /compare-validated pipeline — parses the notation itself and pins both
// the jianpu and staff SVGs to the same measured pixel width and the same
// jianpu-derived row groups, so the example renders exactly like the
// converter's Compare tab.
const TWINKLE_SONG = {
  id: "convert-twinkle-example",
  title: "小星星",
  key: "C",
  time: "4/4",
  tempo: 72,
  notation: TWINKLE_NOTATION,
  lyrics: TWINKLE_LYRICS,
  measuresPerRow: 4,
} as unknown as Song;
// Same measured scoreWidth the converter Compare preview uses (~476px), so
// both example SVGs share one width and one row layout.
const EXAMPLE_WIDTH = 476;

const STEPS = [
  {
    title: "把数字粘进来",
    body: "每个数字之间用空格隔开，一小节结束打一个 |。输入框边打边解析，谱子随每一次按键实时更新，不需要点任何提交按钮。",
  },
  {
    title: "定调、定拍、定速度",
    body: "简谱是首调记谱：你选的调决定 1 落在哪个音高。在 C、G、D、F、Bb 里选调号，在 4/4、3/4、2/4、6/8 里选拍号，再填一个速度，然后去看五线谱输出。",
  },
  {
    title: "看谱、对照、存图",
    body: "简谱、五线谱、对照三个标签显示的是同一段音乐，鼠标悬停一个音符，另一边的对应音符会同时高亮。两种谱都可以各自导出成 PNG 图片，满意了随时保存。",
  },
];

const FAQ = [
  {
    q: "输入框里到底能打哪些符号？",
    a: "空格分隔的数字 1–7 表示音符，0 表示休止符。数字后加 _ 缩短时值（1_ 八分音符），加 __ 再缩短（1__ 十六分音符），加 - 延长一拍（1- 二分音符、1-- 全音符），加 . 变附点（1.），加 ' 或 , 升降一个八度，| 画小节线。解析不了的记号会列在谱子上方的红色错误框里，照着改就行。",
  },
  {
    q: "换调之后旋律听起来不对，是哪里出了问题？",
    a: "数字永远代表唱名而不是固定音高。从 C 调切到 G 调，整段旋律会上移纯五度，因为 1 现在唱 G。如果谱子是从歌本上抄的，保留它标注的 1 = X，在这里选对应的调即可。",
  },
  {
    q: "歌词是怎么对上音符的？",
    a: "一个音符对应一个字，字与字之间用空格分开，小节之间同样用 | 分隔，与简谱的写法完全一致。解析器按顺序把字挂到音符上，并在简谱和五线谱两个视图的音符下方同时显示。",
  },
  {
    q: "两种谱能分开保存吗？",
    a: "可以。简谱视图和五线谱视图各有一个下载按钮，简谱 PNG 和五线谱 PNG 会存成两个文件。在对照视图下，两个下载按钮同时可用。",
  },
  {
    q: "有符号被标红说不认识，怎么办？",
    a: "错误框会点名它读不了的记号。本工具接受的全部符号都在下方链接的符号参考页里有逐一说明，对照那张表检查输入，通常一次就能改对。",
  },
];

export default function ConvertPageZh() {
  return (
    <>
      <Converter locale="zh" />
      <p className="max-w-[1280px] mx-auto w-full px-4 md:px-16 pt-4 text-sm text-on-surface-variant">
        刚接触简谱？{' '}
        <Link
          href={`/zh/learn?notation=${encodeURIComponent("1 1 5 5 | 6 6 5 - | 4 4 3 3 | 2 2 1 -")}`}
          className="text-primary hover:underline font-medium"
        >
          从简谱入门路线开始
        </Link>{' '}
        —— 谱例按难度从易到难排列，每一段都能直接粘进本页转换器练习。
      </p>
      <main className="max-w-[1280px] mx-auto w-full px-4 md:px-16 pb-16 space-y-12">
        <section className="space-y-6">
          <h2 className="text-2xl font-semibold text-on-surface">在本页转换：三步就够</h2>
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
          <h2 className="text-2xl font-semibold text-on-surface">真实示例：《小星星》C 调全曲</h2>
          <p className="text-base text-on-surface-variant leading-relaxed">
            这是 C 调、4/4、速度 72、带歌词的完整第一段。把下面的简谱粘到页面顶部的转换器里，你会得到和这里一模一样的五线谱——旋律、节奏、音符下方的歌词全部一致。
          </p>
          <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-sm space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-on-surface mb-2">你输入的简谱</h3>
              <pre className="bg-surface-container-lowest border border-outline-variant/40 rounded-lg p-4 font-mono text-sm whitespace-pre-wrap break-words">{TWINKLE_NOTATION}</pre>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-on-surface mb-2">工具渲染出的五线谱</h3>
              <div className="flex justify-center">
                <AlignedStaffComparison song={TWINKLE_SONG} locale="zh" width={EXAMPLE_WIDTH} measuresPerRow={4} />
              </div>
            </div>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-semibold text-on-surface">转换器如何读你的输入</h2>
          <p className="text-base text-on-surface-variant leading-relaxed">
            解析器把你的文本当成一串空格分隔的记号，一个记号占一拍，并逐字符读入每个记号：
          </p>
          <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-sm">
            <ul className="space-y-3 text-base text-on-surface-variant leading-relaxed list-disc pl-5">
              <li><strong className="text-on-surface">数字 1–7</strong> 表示唱名；<strong className="text-on-surface">0</strong> 表示休止符。</li>
              <li>数字后的 <strong className="text-on-surface">_</strong> 把时值减半（1_ 八分音符），<strong className="text-on-surface">__</strong> 再减半（1__ 十六分音符）。</li>
              <li>数字后的 <strong className="text-on-surface">-</strong> 每个延长一拍（1- 二分音符，1-- 全音符）。</li>
              <li>数字后的 <strong className="text-on-surface">.</strong> 表示附点，时值变为一倍半（1.）。</li>
              <li><strong className="text-on-surface">'</strong> 和 <strong className="text-on-surface">,</strong> 把音符升高或降低一个八度（1' 或 1,）。</li>
              <li><strong className="text-on-surface">|</strong> 画出小节线，本身不占时值。</li>
              <li><strong className="text-on-surface">歌词</strong>按顺序逐音符对应，一字一音，小节之间同样用 | 分隔。</li>
            </ul>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-semibold text-on-surface">数字变音符：1' 和 1, 到底变了什么</h2>
          <p className="text-base text-on-surface-variant leading-relaxed">
            简谱里写在数字上方的点表示升高一个八度，写在下方的点表示降低一个八度；因为上下加点不方便打字，本转换器用 <code className="font-mono">1'</code> 代表上方加点、<code className="font-mono">1,</code> 代表下方加点。落到五线谱上，这体现为音符在线谱上的位置：调号决定 1 坐在哪条线或哪一间，每加一个八度点，位置整体移动一个八度。两个点可以叠加——1'' 比 1 高两个八度——2 到 7 的每个数字同样适用。乐句跳音区时，每个离开本八度的音符都要单独加点；转换器不会把上一个音符的八度自动延续到下一个音符。
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-semibold text-on-surface">记号速查：看符号页，不在本页重复表格</h2>
          <p className="text-base text-on-surface-variant leading-relaxed">
            本转换器接受的每一个记号——时值下划线、八度点、延长线、附点、休止符、升降记号、小节线——都在{" "}
            <Link href="/numbered-notation-symbols" className="text-primary hover:underline">
              简谱符号参考页
            </Link>{" "}
            里逐一列出，并附五线谱对应写法和示例。想看一篇完整的「一行简谱如何变成五线谱」的讲解，也可以读{" "}
            <Link href="/numbered-notation-to-staff-notation" className="text-primary hover:underline">
              简谱转五线谱入门指南
            </Link>
            。转换器内部自带的语法速查同样覆盖这些输入规则，边打边查即可。
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-semibold text-on-surface">谱例库：从玛丽有只小羊羔开始练</h2>
          <p className="text-base text-on-surface-variant leading-relaxed">
            学会看转换器的记号之后，可以拿一首只用 1–5、没有高低八度点的曲子练手，比如{" "}
            <Link href="/zh/compare/mary-had-a-little-lamb" className="text-primary hover:underline">
              玛丽有只小羊羔简谱
            </Link>{" "}
            。曲子页给出含歌词的完整简谱和工具渲染的五线谱对照，把简谱粘回本页转换器即可换调、对照、导出 PNG。更多曲目见{" "}
            <Link href="/zh/compare" className="text-primary hover:underline">
              谱例库目录
            </Link>
            。
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-semibold text-on-surface">关于这个转换器的疑问</h2>
          <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-sm space-y-5">
            {FAQ.map((item) => (
              <div key={item.q}>
                <h3 className="text-lg font-semibold text-on-surface mb-1">{item.q}</h3>
                <p className="text-base text-on-surface-variant leading-relaxed">{item.a}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-white rounded-2xl p-8 border border-[#E5E7EB] shadow-sm flex flex-col items-center text-center gap-4">
          <h2 className="text-2xl font-semibold text-on-surface">回到工具：换个调、换个拍，再试一次</h2>
          <p className="text-base text-on-surface-variant max-w-2xl">
            转换器就在本页顶部。改几个数字，换一个调或换一个拍号，五线谱会当场重排——满意哪个视图就导出哪张 PNG。
          </p>
          <Link
            href="/zh/convert"
            className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-medium text-sm py-2 px-6 rounded-lg transition-colors inline-flex items-center gap-2"
          >
            回到转换器
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </Link>
        </section>

        <p className="text-xs text-on-surface-variant">最近更新：2026-12-14</p>
      </main>
      <Footer />
    </>
  );
}
