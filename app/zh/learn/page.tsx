import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import Link from "next/link";

export const metadata = {
  title: "Learn Numbered Notation 简谱入门路线：按难度排谱例，逐步上手转换器 | NotaBridge 谱桥",
  description:
    "学习简谱（learn numbered notation）的循序渐进路线：谱例按难度从易到难分为四级，每一步都能直接把数字谱粘贴进转换器，边练边生成五线谱。",
};

interface LevelExample {
  level: string;
  title: string;
  description: string;
  notation: string;
  hint: string;
}

const LEVELS: LevelExample[] = [
  {
    level: "第 1 级 · 入门",
    title: "只用 1–5，认数字就是认音",
    description:
      "最简单的一步：一段只用数字 1–5、每个数字占一拍的旋律（4/4，1 = C）。数字之间的空格是音符的分隔，竖线 | 是小节线。先读一遍数字，再把它粘进转换器，看每个数字在五线谱上落在哪里。",
    notation: "1 2 3 1 | 1 2 3 1 | 3 4 5 - | 3 4 5 - |",
    hint: "在转换器里选 C 调、4/4 拍，把上面的数字原样粘贴进去即可。",
  },
  {
    level: "第 2 级 · 初级",
    title: "加入延音线 - 和休止符 0",
    description:
      "数字后的 - 表示延长一拍（5 - 是二分音符），0 表示休止。这段《小星星》开头同时用到四分音符、二分音符和延音线，是学习简谱节奏的第一课。",
    notation: "1 1 5 5 | 6 6 5 - | 4 4 3 3 | 2 2 1 - |",
    hint: "粘进转换器后，切换「对照」标签，逐个音符比对简谱与五线谱的时值。",
  },
  {
    level: "第 3 级 · 中级",
    title: "加入下划线 _：八分音符",
    description:
      "数字后的 _ 把时值减半（1_ 是八分音符），一小节可以容纳八个八分音符。这段旋律节奏变密，读谱时先数拍子再读音高。",
    notation: "1_ 1_ 3_ 3_ 5_ 5_ 3_ - | 2_ 2_ 3_ 3_ 2_ 2_ 1_ 0_ |",
    hint: "注意每个 _ 让音符变短一半；在转换器里悬停五线谱音符可以看到对应时值。",
  },
  {
    level: "第 4 级 · 进阶",
    title: "加入高低八度点 ' 和 ,",
    description:
      "数字后加 ' 升高一个八度（5'），加 , 降低一个八度（5,）。这段旋律跨三个八度，是简谱里最常见的八度写法练习，也是通往完整歌曲简谱的最后一步。",
    notation: "1 2 3 4 | 5 5' 4 3 | 3_ 4_ 3_ 2_ | 1, 1 2 - |",
    hint: "粘进转换器时保持空格不变；1, 和 5' 的五线谱位置会整体移动一个八度。",
  },
];

export default function LearnPageZh() {
  return (
    <>
      <Header />
      <main className="flex-grow max-w-[1280px] mx-auto w-full px-4 md:px-16 py-12">
        <div className="flex flex-col gap-4 mb-10">
          <h1 className="text-3xl font-semibold text-on-surface">
            简谱入门路线：Learn Numbered Notation，从易到难逐步上手
          </h1>
          <p className="text-lg text-on-surface-variant">
            学习简谱（numbered notation）不需要一次记住所有符号。这条路线把谱例按难度从易到难排成四级，每一级的谱例都可以直接复制粘贴进
            {" "}
            <Link href="/zh/convert" className="text-primary hover:underline">
              简谱转五线谱转换器
            </Link>
            ，边练边看同样的旋律在五线谱上成形。想系统了解概念，也可以阅读下面的专题课程。
          </p>
        </div>

        <ol className="flex flex-col gap-8 mb-12 list-none">
          {LEVELS.map((ex) => (
            <li
              key={ex.level}
              className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-sm flex flex-col gap-3"
            >
              <span className="bg-surface-container-highest text-on-surface-variant text-xs px-2 py-1 rounded w-fit">
                {ex.level}
              </span>
              <h2 className="text-xl font-semibold text-on-surface">{ex.title}</h2>
              <p className="text-base text-on-surface-variant leading-relaxed">{ex.description}</p>
              <pre className="bg-surface-container-lowest border border-outline-variant/40 rounded-lg p-4 font-mono text-sm whitespace-pre-wrap break-words">
                {ex.notation}
              </pre>
              <p className="text-sm text-on-surface-variant">{ex.hint}</p>
              <Link
                href="/zh/convert"
                className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-medium text-sm py-2 px-6 rounded-lg transition-colors w-fit inline-flex items-center gap-2"
              >
                复制这段谱例，到转换器里粘贴练习
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </Link>
            </li>
          ))}
        </ol>

        <section className="space-y-4 mb-12">
          <h2 className="text-2xl font-semibold text-on-surface">配套专题课程</h2>
          <p className="text-base text-on-surface-variant leading-relaxed">
            练习中遇到不认识的记号，可以读这些课程补齐概念，再回到上面的路线继续练。
          </p>
        </section>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <Link
            href="/zh/learn/reading-jianpu-symbols"
            className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-sm hover:shadow-md transition-shadow hover:border-primary flex flex-col gap-3"
          >
            <h2 className="text-xl font-semibold text-on-surface">逐符号读懂简谱</h2>
            <p className="text-base text-on-surface-variant">
              逐符号拆解一段真实简谱：音高、节奏、八度点，附《小星星》完整练习与转换器验证。
            </p>
            <span className="text-sm font-medium text-primary mt-2 inline-flex items-center gap-1">
              阅读课程
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </span>
          </Link>
          <Link
            href="/zh/learn/rhythm"
            className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-sm hover:shadow-md transition-shadow hover:border-primary flex flex-col gap-3"
          >
            <h2 className="text-xl font-semibold text-on-surface">简谱中的节奏</h2>
            <p className="text-base text-on-surface-variant">
              掌握四分音符、八分音符、二分音符、休止符与附点在简谱中的写法。
            </p>
            <span className="text-sm font-medium text-primary mt-2 inline-flex items-center gap-1">
              阅读课程
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </span>
          </Link>
          <Link
            href="/zh/learn/how-to-read"
            className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-sm hover:shadow-md transition-shadow hover:border-primary flex flex-col gap-3"
          >
            <h2 className="text-xl font-semibold text-on-surface">如何识读数字谱</h2>
            <p className="text-base text-on-surface-variant">
              深入学习音阶级数、八度点、节奏标记和变化符号，掌握数字乐谱语言。
            </p>
            <span className="text-sm font-medium text-primary mt-2 inline-flex items-center gap-1">
              阅读课程
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </span>
          </Link>
          <Link
            href="/zh/compare"
            className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-sm hover:shadow-md transition-shadow hover:border-primary flex flex-col gap-3"
          >
            <h2 className="text-xl font-semibold text-on-surface">谱例对照</h2>
            <p className="text-base text-on-surface-variant">
              在公域歌曲中查看两种记谱系统的并排对照。
            </p>
            <span className="text-sm font-medium text-primary mt-2 inline-flex items-center gap-1">
              打开谱例库
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </span>
          </Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
