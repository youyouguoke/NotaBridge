import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import Link from "next/link";
import { LEARN_SONGS_ZH } from "@/lib/learn-songs-zh";

export const metadata = {
  title: "简谱入门：零基础怎么看简谱，从认数字到转换器动手练 | NotaBridge 谱桥",
  description:
    "零基础学简谱的完整路线：30 秒读懂一行简谱的数字、下划线和高低音点，两条学习路线任选，练习曲目按难度从易到难排好，每一步都能把谱例粘进转换器边练边学。",
};

export default function LearnPageZh() {
  return (
    <>
      <Header />
      <main className="flex-grow max-w-[1280px] mx-auto w-full px-4 md:px-16 py-12">
        <div className="flex flex-col gap-4 mb-10">
          <h1 className="text-3xl font-semibold text-on-surface">简谱入门：零基础怎么看简谱</h1>
          <p className="text-lg text-on-surface-variant">
            这是一份零基础学简谱的路线页：先花 30 秒看懂一行简谱，再挑一条学习路线，跟着按难度排好的曲目练，每一段谱例都能直接粘进
            {" "}
            <Link href="/zh/convert" className="text-primary hover:underline">
              简谱转五线谱转换器
            </Link>
            {" "}
            边练边看。不需要任何乐理基础，认识七个数字就能开始。
          </p>
        </div>

        {/* 板块 1：30 秒读懂一行简谱 */}
        <section className="space-y-4 mb-12">
          <h2 className="text-2xl font-semibold text-on-surface">30 秒读懂一行简谱</h2>
          <p className="text-base text-on-surface-variant leading-relaxed">
            numbered notation basics 其实只有三件事。以 C 大调、4/4 的这一行为例：
          </p>
          <pre className="bg-surface-container-lowest border border-outline-variant/40 rounded-lg p-4 font-mono text-sm whitespace-pre-wrap break-words">
            {"1 2 3 1 | 3_ 4_ 5 - |"}
          </pre>
          <ul className="space-y-2 text-base text-on-surface-variant leading-relaxed list-disc pl-5">
            <li>
              <strong className="text-on-surface">数字 1–7</strong>
              ：每个数字是一个唱名，1 = do、2 = re……7 = si。调号决定 1 落在哪个实际音高，比如 1 = C 时，3 就是 E。
            </li>
            <li>
              <strong className="text-on-surface">下划线 _</strong>
              ：数字后的下划线把时值减半，3_ 是八分音符（半拍）。没有下划线的数字是一拍。
            </li>
            <li>
              <strong className="text-on-surface">高低音点 ' 和 ,</strong>
              ：纸面简谱在数字上方或下方加点表示升、降一个八度；打字时用 5' 表示上方加点、5, 表示下方加点。
            </li>
          </ul>
          <p className="text-base text-on-surface-variant leading-relaxed">
            另外三个常见记号：0 是休止符，- 表示延长一拍（5 - 是两拍），| 是小节线本身不占时值。想逐符号深入，读专题课程
            {" "}
            <Link href="/zh/learn/reading-jianpu-symbols" className="text-primary hover:underline">
              逐符号读懂简谱
            </Link>
            。
          </p>
        </section>

        {/* 板块 2：两条学习路线 */}
        <section className="space-y-4 mb-12">
          <h2 className="text-2xl font-semibold text-on-surface">两条学习路线，选一条开始</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-sm flex flex-col gap-3">
              <h3 className="text-xl font-semibold text-on-surface">路线 A：只认数字</h3>
              <p className="text-base text-on-surface-variant leading-relaxed">
                只把数字当唱名读，1–7 加上几个节奏记号就能唱完整首歌，完全不需要碰五线谱。适合想快速看谱唱歌的人——jianpu for
                beginners 的最短路径。
              </p>
              <p className="text-sm text-on-surface-variant">直接从下面第 3 板块的曲目开始练即可。</p>
            </div>
            <div className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-sm flex flex-col gap-3">
              <h3 className="text-xl font-semibold text-on-surface">路线 B：对照五线谱</h3>
              <p className="text-base text-on-surface-variant leading-relaxed">
                每练一段数字谱，就粘进转换器看同样的音符在五线谱上落在哪里，学会 how to read numbered
                notation 的同时顺手认识五线谱。适合以后要读正规乐谱的人。
              </p>
              <Link
                href="/zh/convert"
                className="text-primary font-medium text-sm hover:underline inline-flex items-center gap-1"
              >
                打开转换器开始对照
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            </div>
          </div>
        </section>

        {/* 板块 3：按难度排好的练习曲目 */}
        <section className="space-y-4 mb-12">
          <h2 className="text-2xl font-semibold text-on-surface">练习曲目：按难度从易到难排好</h2>
          <p className="text-base text-on-surface-variant leading-relaxed">
            这些曲目来自谱例库，按难度从易到难排列。每首都有可以直接粘贴的完整简谱和五线谱对照，照顺序练即可。
          </p>
          <ol className="flex flex-col gap-4 list-none">
            {LEARN_SONGS_ZH.map((song) => (
              <li
                key={song.slug}
                className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-sm flex flex-col gap-2"
              >
                <span className="bg-surface-container-highest text-on-surface-variant text-xs px-2 py-1 rounded w-fit">
                  {song.difficultyLabel}
                </span>
                <h3 className="text-xl font-semibold text-on-surface">
                  {song.titleZh}
                  <span className="text-sm font-normal text-on-surface-variant ml-2">{song.title}</span>
                </h3>
                <p className="text-base text-on-surface-variant leading-relaxed">{song.note}</p>
                <Link
                  href={song.href}
                  className="text-primary font-medium text-sm hover:underline inline-flex items-center gap-1"
                >
                  打开这首曲子的简谱与五线谱对照
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </Link>
              </li>
            ))}
          </ol>
          <p className="text-base text-on-surface-variant leading-relaxed">
            更多曲目见
            {" "}
            <Link href="/zh/compare" className="text-primary hover:underline">
              谱例库目录
            </Link>
            。
          </p>
        </section>

        {/* 板块 4：动手：粘进转换器 */}
        <section className="space-y-4 mb-12">
          <h2 className="text-2xl font-semibold text-on-surface">动手：把谱例粘进转换器练</h2>
          <p className="text-base text-on-surface-variant leading-relaxed">
            看懂记号之后，到
            {" "}
            <Link href="/zh/convert" className="text-primary hover:underline">
              简谱转五线谱转换器
            </Link>
            {" "}
            亲手转一次，三步就够：
          </p>
          <ol className="space-y-3 text-base text-on-surface-variant leading-relaxed list-decimal pl-5">
            <li>把上面任意一段简谱原样粘进输入框——空格分隔音符，| 画小节线，谱子随输入实时生成。</li>
            <li>换调号和拍号：在 C、G、D、F、Bb 里换调，在 4/4、3/4、2/4、6/8 里换拍，数字不变，五线谱整体重排。</li>
            <li>切到「对照」标签逐音符高亮比对简谱与五线谱，满意后把任一视图导出成 PNG 存下来。</li>
          </ol>
          <Link
            href="/zh/convert"
            className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-medium text-sm py-2 px-6 rounded-lg transition-colors w-fit inline-flex items-center gap-2"
          >
            打开转换器，粘贴练习
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </Link>
        </section>

        {/* 板块 5：节拍器与调音器 */}
        <section className="space-y-4 mb-12">
          <h2 className="text-2xl font-semibold text-on-surface">节拍器与调音器：节奏和音准的日常练习</h2>
          <p className="text-base text-on-surface-variant leading-relaxed">
            读谱只是第一步，唱得稳、唱得准靠每天的短练习：
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-sm flex flex-col gap-3">
              <h3 className="text-xl font-semibold text-on-surface">用节拍器练节奏</h3>
              <p className="text-base text-on-surface-variant leading-relaxed">
                练下划线八分音符时最容易抢拍。打开
                {" "}
                <Link href="/zh/metronome" className="text-primary hover:underline">
                  在线节拍器
                </Link>
                ，设 80 BPM、4/4，把「两只老虎」里 5_ 6_ 5_ 4_ 那句按半拍均匀地读出来，稳定了再提速到 100。
              </p>
            </div>
            <div className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-sm flex flex-col gap-3">
              <h3 className="text-xl font-semibold text-on-surface">用调音器练音准</h3>
              <p className="text-base text-on-surface-variant leading-relaxed">
                唱名要唱准才叫学会。打开
                {" "}
                <Link href="/zh/tuner" className="text-primary hover:underline">
                  在线调音器
                </Link>
                ，对着麦克风唱 1、3、5，看指针是否稳定落在目标音上，再练带高低音点的 5' 和 5,。
              </p>
            </div>
          </div>
        </section>

        {/* 板块 6：常见问题 */}
        <section className="space-y-4 mb-12">
          <h2 className="text-2xl font-semibold text-on-surface">常见问题：零基础学简谱的三个疑问</h2>
          <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-sm space-y-5">
            <div>
              <h3 className="text-lg font-semibold text-on-surface mb-1">零基础学简谱要多久？</h3>
              <p className="text-base text-on-surface-variant leading-relaxed">
                认数字只要几分钟，能独立读一首简单曲子的简谱大约一两周——每天 10 分钟照上面的曲目顺序练即可，不需要先学乐理。
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-on-surface mb-1">简谱怎么看高低音？</h3>
              <p className="text-base text-on-surface-variant leading-relaxed">
                纸面上数字上方的点是高八度、下方是低八度；在本站输入时写成 5' 和 5,。整段旋律离开本八度时，每个离开的音符都要单独加点。
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-on-surface mb-1">学会简谱还需要学五线谱吗？</h3>
              <p className="text-base text-on-surface-variant leading-relaxed">
                唱歌、弹唱和大多数流行谱用简谱就够了。以后要读古典乐谱或乐器分谱再补五线谱；用路线 B 练习时，对照视图会自然帮你建立两边的对应。
              </p>
            </div>
          </div>
        </section>

        {/* 保留内容：专题课程入口 */}
        <section className="space-y-4">
          <h2 className="text-2xl font-semibold text-on-surface">配套专题课程</h2>
          <p className="text-base text-on-surface-variant leading-relaxed">
            练习中遇到不认识的记号，可以读这些课程补齐概念，再回到上面的路线继续练。
          </p>
        </section>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-6">
          <Link
            href="/zh/learn/reading-jianpu-symbols"
            className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-sm hover:shadow-md transition-shadow hover:border-primary flex flex-col gap-3"
          >
            <h3 className="text-xl font-semibold text-on-surface">逐符号读懂简谱</h3>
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
            <h3 className="text-xl font-semibold text-on-surface">简谱中的节奏</h3>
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
            <h3 className="text-xl font-semibold text-on-surface">如何识读数字谱</h3>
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
            <h3 className="text-xl font-semibold text-on-surface">谱例对照</h3>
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
