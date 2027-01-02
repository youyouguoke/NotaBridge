import { Metadata } from "next";
import { notFound } from "next/navigation";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import Link from "next/link";
import { getSongBySlug, getAllSlugs } from "@/lib/songs";
import AlignedStaffComparison from "@/components/music/AlignedStaffComparison";

const MARY_NOTATION =
  "3 2 1 2 | 3 3 3 - | 2 2 2 - | 3 5 5 - |\n3 2 1 2 | 3 3 3 3 | 2 2 3 2 | 1 - - - ||";
const MARY_LYRICS =
  "玛 丽 有 只 | 小 羊 羔， | 小 羊 羔， | 小 羊 羔。 |\n玛 丽 有 只 | 小 羊 羔 呀 | 洁 白 羊 毛 | 毛。";

const JASMINE_NOTATION =
  "3 3_5_ (6_1'_) 1'_6_ | 5 (5_6_) 5 - |\n3 3_5_ (6_1'_) 1'_6_ | 5 (5_6_) 5 - |\n5 5 5 (3_5_) | 6 6 5 - |\n3 (2_3_) 5 (3_2_) | 1 (1_2_) 1 - ||";
const JASMINE_LYRICS =
  "好 一 朵 美 丽 的 | 茉 莉 花 |\n好 一 朵 美 丽 的 | 茉 莉 花 |\n芬 芳 美 丽 | 满 枝 丫 |\n又 香 又 白 | 人 人 夸";

const TIGERS_NOTATION =
  "1 2 3 1 | 1 2 3 1 | 3 4 5 - | 3 4 5 - | 5_ 6_ 5_ 4_ 3 1 | 5_ 6_ 5_ 4_ 3 1 | 2 5 1 - | 2 5 1 -";
const TIGERS_LYRICS =
  "两 只 老 虎 | 两 只 老 虎 | 跑 得 快 | 跑 得 快 | 一 只 没 有 尾 巴 | 一 只 没 有 尾 巴 | 真 奇 怪 | 真 奇 怪";

const MARY_FAQ = [
  {
    q: "这首曲子用的是首调还是固定调？",
    a: "这里的简谱是首调记谱：数字代表唱名，1 唱所选调的主音。原曲按 C 调记谱，如果歌本上标的是别的调，在转换器里选对应调号即可，数字本身不用改。",
  },
  {
    q: "简谱里为什么没有出现 6 和 7？",
    a: "《玛丽有只小羊羔》的旋律只用 1 到 5，是天然的手指位置练习曲。6、7 乃至高八度点在谱子里完全不出现，这也让它成为认识简谱数字的第一课。",
  },
  {
    q: "能在这里直接换调或导出吗？",
    a: "本页展示的是这份固定调号的谱例。想换调、逐音对照或导出 PNG，把上面的简谱粘进 /zh/convert 的转换器即可，一次粘贴全部完成。",
  },
  {
    q: "歌词对不上音符怎么办？",
    a: "歌词和简谱用同样的小节划分，一个字对一个音符。粘贴时把歌词一起粘进转换器的歌词输入框，字与字的空格保持原样，对照视图会显示每个音符下方的字。",
  },
];

function MaryGuide() {
  return (
    <section className="max-w-[1280px] mx-auto w-full px-4 md:px-16 pb-16 space-y-12">
      <div className="space-y-4">
        <h2 className="text-2xl font-semibold text-on-surface">为什么它是最合适的第一首</h2>
        <p className="text-base text-on-surface-variant leading-relaxed">
          《玛丽有只小羊羔》的整段旋律只用 1、2、3、4、5 五个数字，没有任何一个音符带高音点（1'）或低音点（1,）——全曲既不离开中音区，也不需要跨八度。这意味着你只需要认识五个数字、五种时值安排，就能把这首人人会唱的儿歌从简谱读出来。对第一次接触简谱的人来说，音符越少，读谱的注意力就越能放在「数字怎么对应音高和节奏」本身，而不是被高低八度点打乱。这首曲子的旋律走向也极其平稳：3-2-1-2 起句、3 3 3 收拢、3 5 5 上扬，全部在五度之内，听一遍旋律就能在数字和音高之间建立直觉。
        </p>
      </div>

      <div className="space-y-4">
        <h2 className="text-2xl font-semibold text-on-surface">玛丽有只小羊羔简谱：可直接粘贴的完整谱（含歌词）</h2>
        <p className="text-base text-on-surface-variant leading-relaxed">
          常被搜到的这份「玛丽有只小羊羔简谱」就是下面这段完整谱面：C 调、4/4、速度 100，逐小节用 | 分隔，歌词一字一音对齐——数字只有 1–5，短横线表示延长一拍。整段复制，粘到本页下方给出的转换器里即可原样渲染。
        </p>
        <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-sm space-y-4">
          <div>
            <h3 className="text-lg font-semibold text-on-surface mb-2">简谱（C 调，4/4，q=100）</h3>
            <pre className="bg-surface-container-lowest border border-outline-variant/40 rounded-lg p-4 font-mono text-sm whitespace-pre-wrap break-words">{MARY_NOTATION}</pre>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-on-surface mb-2">歌词</h3>
            <pre className="bg-surface-container-lowest border border-outline-variant/40 rounded-lg p-4 font-mono text-sm whitespace-pre-wrap break-words">{MARY_LYRICS}</pre>
          </div>
        </div>
        <p className="text-base text-on-surface-variant leading-relaxed">
          把上面两段文字分别粘进
          {" "}
          <Link href="/zh/convert" prefetch={false} className="text-primary hover:underline">
            简谱转五线谱转换器
          </Link>{" "}
          的简谱输入框和歌词输入框，五线谱会随输入实时生成，随时可以换调、对照并导出 PNG。
        </p>
      </div>

      <div className="space-y-4">
        <h2 className="text-2xl font-semibold text-on-surface">工具渲染的五线谱对照</h2>
        <p className="text-base text-on-surface-variant leading-relaxed">
          本页上方的谱面就是由这套工具实时渲染的：同一个数据源同时生成简谱和五线谱，鼠标悬停任一音符，两种谱面上的对应音符会同时高亮。也就是说，你在转换器里粘贴的简谱，和这里看到的五线谱走的是完全同一条解析管线——数字 → 唱名 → 调号定位 → 五线谱上的线和间。想逐音核对「3 在 C 调五线谱上落在哪一间」，在
          {" "}
          <Link href="/zh/convert" prefetch={false} className="text-primary hover:underline">
            /zh/convert
          </Link>{" "}
          的「对照」标签下即可同时看到两份谱面和歌词。
        </p>
      </div>

      <div className="space-y-4">
        <h2 className="text-2xl font-semibold text-on-surface">换个调会怎样：C 调与 G 调对照</h2>
        <p className="text-base text-on-surface-variant leading-relaxed">
          简谱是首调记谱，数字不变，调号决定它们的实际音高。保持同一份简谱不变，在转换器里把调号从 C 切到 G，会发生两件事：整段旋律整体上移纯五度（1 从 C 变成 G），五线谱上则多出一个升号（F#）的调号——因为 G 大调需要升 F。每个数字对应的唱名关系完全不变：3 永远是主音上方的大三度，5 永远是属音。这正是首调的好处：换调不需要重新识谱，只需要在
          {" "}
          <Link href="/zh/convert" prefetch={false} className="text-primary hover:underline">
            转换器
          </Link>{" "}
          里换一个调号下拉框，五线谱当场重排，合适就直接导出。
        </p>
      </div>

      <div className="space-y-4">
        <h2 className="text-2xl font-semibold text-on-surface">这首曲子的节奏说明</h2>
        <p className="text-base text-on-surface-variant leading-relaxed">
          全曲为 4/4 拍，每小节四拍，只用到两种时值：四分音符（单个数字，如 <code className="bg-surface-container px-1 rounded">3</code>）和二分音符（数字后一根延长线，如 <code className="bg-surface-container px-1 rounded">3-</code>）。第 8 小节的 <code className="bg-surface-container px-1 rounded">1 - - -</code> 是由二分音符记号叠成的四拍全小节长音，表示歌曲收尾。没有下划线（八分/十六分音符）、没有附点、没有休止符——这让它成为练习「数拍子」的最简样本：一边唱一边在心里数 1-2-3-4，凡是看到 <code className="bg-surface-container px-1 rounded">-</code> 就把上一个音多保持一拍。
        </p>
      </div>

      <div className="space-y-4">
        <h2 className="text-2xl font-semibold text-on-surface">三步把简谱变成五线谱</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-on-surface mb-2">1. 粘入简谱与歌词</h3>
            <p className="text-base text-on-surface-variant leading-relaxed">
              打开
              {" "}
              <Link href="/zh/convert" prefetch={false} className="text-primary hover:underline">
                /zh/convert
              </Link>
              ，把上面的完整简谱粘进输入框，歌词粘进歌词框。解析是边打边进行的，谱面实时更新。
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-on-surface mb-2">2. 选调、选拍、换调</h3>
            <p className="text-base text-on-surface-variant leading-relaxed">
              调号选 C、拍号选 4/4、速度 100，得到和本页一致的五线谱；想升想降，换调号下拉框即可，数字一个都不用改。
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-on-surface mb-2">3. 对照、导出 PNG</h3>
            <p className="text-base text-on-surface-variant leading-relaxed">
              切到「对照」标签同时查看简谱与五线谱，确认无误后用导出按钮把需要的谱面存成 PNG 图片。
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-2xl font-semibold text-on-surface">常见问题</h2>
        <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-sm space-y-5">
          {MARY_FAQ.map((item) => (
            <div key={item.q}>
              <h3 className="text-lg font-semibold text-on-surface mb-1">{item.q}</h3>
              <p className="text-base text-on-surface-variant leading-relaxed">{item.a}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-2xl font-semibold text-on-surface">谱例库：挑下一首</h2>
        <p className="text-base text-on-surface-variant leading-relaxed">
          读完这一首，可以去
          {" "}
          <Link href="/zh/compare" prefetch={false} className="text-primary hover:underline">
            谱例库
          </Link>{" "}
          挑下一首：《小星星》和《欢乐颂》同样只用中音区数字，《两只老虎》加入了八分音符下划线（<code className="bg-surface-container px-1 rounded">5_</code>），《茉莉花》则用到高音点和附点节奏，难度逐级递进。每一首都能粘进
          {" "}
          <Link href="/zh/convert" prefetch={false} className="text-primary hover:underline">
            转换器
          </Link>{" "}
          换调、对照、导出。
        </p>
      </div>
    </section>
  );
}

function JasmineGuide() {
  return (
    <section className="max-w-[1280px] mx-auto w-full px-4 md:px-16 pb-16 space-y-12">
      <div className="space-y-4">
        <h2 className="text-2xl font-semibold text-on-surface">江苏民歌《茉莉花》全曲简谱（可粘贴）</h2>
        <p className="text-base text-on-surface-variant leading-relaxed">
          下面是江苏民歌《茉莉花》的完整简谱：F 调、4/4、速度 80，每两个小节排成一行，小节之间用 | 分隔。谱子里出现了八分音符下划线（如 5_）、组合记号（如 (6_1'_)）和高音点（1'），是库里进阶的一首。整段复制即可原样粘进转换器。
        </p>
        <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-on-surface mb-2">简谱（F 调，4/4，q=80）</h3>
          <pre className="bg-surface-container-lowest border border-outline-variant/40 rounded-lg p-4 font-mono text-sm whitespace-pre-wrap break-words">{JASMINE_NOTATION}</pre>
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-2xl font-semibold text-on-surface">五声音阶为主：这首曲子的音从哪到哪</h2>
        <p className="text-base text-on-surface-variant leading-relaxed">
          《茉莉花》是中国五声调式的典型样本：旋律几乎全部由 1、2、3、5、6 五个音构成，没有 4 和 7，听起来柔和婉转。音域上它略比入门曲宽——结尾句和起句之间用了高音点 1'，整首曲子从低音 1 跨到高音 1'，一个完整的八度。读谱时需要注意两点：数字右上方的小点表示升高一个八度（本工具写作 1'），下划线（5_）表示八分音符；括号里的组合如 (6_1'_) 表示两个八分音符共享原时值的一半，正好对应歌词里的过渡拖腔。
        </p>
      </div>

      <div className="space-y-4">
        <h2 className="text-2xl font-semibold text-on-surface">带歌词的一字一音对照</h2>
        <p className="text-base text-on-surface-variant leading-relaxed">
          歌词和简谱按同样的小节划分逐字对应，一个字对一个音符。把下面这段和上面的简谱一起粘进转换器，每个音符下方都会显示出对应的字，简谱和五线谱两个视图同步显示。
        </p>
        <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-on-surface mb-2">歌词</h3>
          <pre className="bg-surface-container-lowest border border-outline-variant/40 rounded-lg p-4 font-mono text-sm whitespace-pre-wrap break-words">{JASMINE_LYRICS}</pre>
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-2xl font-semibold text-on-surface">换调示例：C 调改 F 调后数字怎么变</h2>
        <p className="text-base text-on-surface-variant leading-relaxed">
          简谱是首调记谱，换调时数字一个都不用改，变的只是 1 坐在哪个音高上。把这份谱子按 C 调粘进转换器，再把调号切到 F，会发生两件事：整段旋律上移纯四度（1 从 C 变成 F，3 从 E 变成 A，1' 从高音 C 变成高音 F），五线谱的调号多出一个降号（Bb），因为 F 大调要降 B。每个数字的唱名关系完全不变：3 永远是主音上方的大三度，6 永远是主音上方的大六度。这也是为什么本页默认按 F 调渲染——谱面听感更高、更贴近常见的女声演唱音区，而数字串本身始终是同一份。
        </p>
      </div>

      <div className="space-y-4">
        <h2 className="text-2xl font-semibold text-on-surface">粘进转换器练唱的三步</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-on-surface mb-2">1. 粘入简谱与歌词</h3>
            <p className="text-base text-on-surface-variant leading-relaxed">
              打开
              {" "}
              <Link href="/zh/convert" prefetch={false} className="text-primary hover:underline">
                /zh/convert
              </Link>
              ，把上面的完整简谱粘进简谱输入框，歌词粘进歌词输入框，谱面随输入实时生成。
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-on-surface mb-2">2. 选调、练唱</h3>
            <p className="text-base text-on-surface-variant leading-relaxed">
              调号选 F、拍号 4/4、速度 80，得到和本页一致的五线谱；觉得偏高或偏低，直接换调号下拉框，数字不用动，对照着谱子逐句练唱。
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-on-surface mb-2">3. 对照、导出 PNG</h3>
            <p className="text-base text-on-surface-variant leading-relaxed">
              切到「对照」标签，悬停任一音符核对简谱与五线谱的对应，确认后把需要的谱面导出成 PNG 保存。
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function TigersGuide() {
  return (
    <section className="max-w-[1280px] mx-auto w-full px-4 md:px-16 pb-16 space-y-12">
      <div className="space-y-4">
        <h2 className="text-2xl font-semibold text-on-surface">全曲简谱（可粘贴）：只用 1–5、没有高低音点</h2>
        <p className="text-base text-on-surface-variant leading-relaxed">
          下面是《两只老虎》的完整简谱：C 调、4/4、速度 100，逐小节用 | 分隔。整首曲子没有出现任何高音点（1'）或低音点（1,），每个音符都落在一个八度之内，读谱时不用操心八度换位。节奏上比《玛丽有只小羊羔》多了一种记号：八分音符下划线（如 5_），集中在「一只没有尾巴」那句。整段复制即可原样粘进转换器。
        </p>
        <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-on-surface mb-2">简谱（C 调，4/4，q=100）</h3>
          <pre className="bg-surface-container-lowest border border-outline-variant/40 rounded-lg p-4 font-mono text-sm whitespace-pre-wrap break-words">{TIGERS_NOTATION}</pre>
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-2xl font-semibold text-on-surface">音域与难度：为什么常作第一首练习曲</h2>
        <p className="text-base text-on-surface-variant leading-relaxed">
          《两只老虎》的旋律非常紧凑：起句在 1、2、3 之间级进回旋，最高只到 5，结尾回到 1，全部音符都在一个自然的五度音域之内，不需要任何八度点，也不需要跨弦换把之类的动作。正因为它音域窄、音程以级进为主、节奏只有四分音符和一种八分音符，几乎没有识谱障碍，才被广泛用作第一首练习曲——你可以在唱会了旋律的基础上，把注意力全部放在「数字怎么对应五线谱上的位置」。唯一的进阶点是 <code className="bg-surface-container px-1 rounded">5_</code>、<code className="bg-surface-container px-1 rounded">4_</code> 的下划线八分音符：一拍里唱两个音，比全曲其余部分的「一音一拍」密一倍，唱顺了这一句，常见的简谱节奏记号就都见过了。
        </p>
      </div>

      <div className="space-y-4">
        <h2 className="text-2xl font-semibold text-on-surface">带歌词的一字一音对照</h2>
        <p className="text-base text-on-surface-variant leading-relaxed">
          歌词和简谱按同样的小节划分逐字对应，一个字对一个音符。把下面这段和上面的简谱一起粘进转换器，每个音符下方都会显示出对应的字，简谱和五线谱两个视图同步显示。注意「一只没有尾巴」一句是六个字对四个带下划线加一个普通音符的紧凑句，粘贴时保持字与字之间的空格原样，解析器才能逐一对齐。
        </p>
        <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-on-surface mb-2">歌词</h3>
          <pre className="bg-surface-container-lowest border border-outline-variant/40 rounded-lg p-4 font-mono text-sm whitespace-pre-wrap break-words">{TIGERS_LYRICS}</pre>
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-2xl font-semibold text-on-surface">换调示例：C 调改 G 调</h2>
        <p className="text-base text-on-surface-variant leading-relaxed">
          简谱是首调记谱，换调时数字一个都不用改，变的只是 1 坐在哪个音高上。把这份按 C 调记的谱子粘进转换器，再把调号从 C 切到 G，会发生两件事：整段旋律上移纯五度（1 从 C 变成 G，3 从 E 变成 B，最高的 5 从 G 变成高音 D），五线谱的调号多出一个升号（F#），因为 G 大调要升 F。每个数字的唱名关系完全不变：3 永远是主音上方的大三度，5 永远是属音。如果觉得 C 调唱着偏低，切到 G 调试试；想降下来也可以切 F 调（多一个降号 Bb），在
          {" "}
          <Link href="/zh/convert" prefetch={false} className="text-primary hover:underline">
            转换器
          </Link>{" "}
          里换一个下拉框，五线谱当场重排。
        </p>
      </div>

      <div className="space-y-4">
        <h2 className="text-2xl font-semibold text-on-surface">粘进转换器的三步</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-on-surface mb-2">1. 粘入简谱与歌词</h3>
            <p className="text-base text-on-surface-variant leading-relaxed">
              打开
              {" "}
              <Link href="/zh/convert" prefetch={false} className="text-primary hover:underline">
                /zh/convert
              </Link>
              ，把上面的完整简谱粘进简谱输入框，歌词粘进歌词输入框，谱面随输入实时生成。
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-on-surface mb-2">2. 选调、练唱</h3>
            <p className="text-base text-on-surface-variant leading-relaxed">
              调号选 C、拍号 4/4、速度 100，得到和本页一致的五线谱；唱着偏低就把调号换到 G，数字不用动，对照着谱子逐句练唱。
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-on-surface mb-2">3. 对照、导出 PNG</h3>
            <p className="text-base text-on-surface-variant leading-relaxed">
              切到「对照」标签，悬停任一音符核对简谱与五线谱的对应，确认后把需要的谱面导出成 PNG 保存。
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-2xl font-semibold text-on-surface">对照页与英文版入口</h2>
        <p className="text-base text-on-surface-variant leading-relaxed">
          想在英文页面查看同一份谱例，访问
          {" "}
          <Link href="/compare/two-tigers" prefetch={false} className="text-primary hover:underline">
            two tigers 简谱
          </Link>{" "}
          对照页，那里的简谱与本页完全一致，可以直接粘进转换器。
        </p>
      </div>
    </section>
  );
}

const TWINKLE_NOTATION =
  "1 1 5 5 | 6 6 5 - | 4 4 3 3 | 2 2 1 - | 5 5 4 4 | 3 3 2 - | 5 5 4 4 | 3 3 2 - | 1 1 5 5 | 6 6 5 - | 4 4 3 3 | 2 2 1 -";
const TWINKLE_LYRICS_ZH =
  "一 闪 一 闪 | 亮 晶 晶 | 满 天 都 是 | 小 星 星 | 挂 在 天 上 | 放 光 明 | 好 像 许 多 | 小 眼 睛 | 一 闪 一 闪 | 亮 晶 晶 | 满 天 都 是 | 小 星 星";
const TWINKLE_LYRICS_EN =
  "Twin- kle twin- kle | lit- tle star | How I won- der | what you are | Up a- bove the | world so high | Like a dia- mond | in the sky | Twin- kle twin- kle | lit- tle star | How I won- der | what you are";

const TWINKLE_FAQ = [
  {
    q: "「6 6 5 -」里的短横线是什么意思？",
    a: "数字后的短横线表示把上一个音多保持一拍，所以 5 - 是 4/4 里占两拍的二分音符。《小星星》只在每句句尾出现延长音，其余全部是一字一拍的四分音符，节奏非常规整。",
  },
  {
    q: "为什么小星星的简谱里没有 7？",
    a: "整段旋律只在 1 到 6 之间进行：1、2、3、4、5 加上第五、六句最高点用到的 6，从不出现 7，也不需要高音点或低音点。比只用 1–5 的《玛丽有只小羊羔》多了一个 6，但读谱方法完全一样。",
  },
  {
    q: "中文和英文歌词都能和音符逐字对上吗？",
    a: "可以。每小节的音节数与音符数完全一致：前三句各对四个字/音节，句尾的 5 - 或 1 - 让最后一个字多保持一拍。粘贴时保持字与字之间单个空格、小节之间用 |，解析器会把每个字挂到正确的音符下方。",
  },
  {
    q: "这首和《欢乐颂》哪首更适合第一首？",
    a: "两首都只用四分音符和句尾延长音。《欢乐颂》只用 1–5，《小星星》多用到 6 并有大量 5 5、6 6 的同音重复；如果 6 对孩子还偏高，可先练欢乐颂，或在转换器里把小星星切到 G 调整体降下来。",
  },
];

function TwinkleGuide() {
  return (
    <section className="max-w-[1280px] mx-auto w-full px-4 md:px-16 pb-16 space-y-12">
      <div className="space-y-4">
        <h2 className="text-2xl font-semibold text-on-surface">小星星简谱（可直接粘贴）</h2>
        <p className="text-base text-on-surface-variant leading-relaxed">
          下面是《小星星》（Twinkle Twinkle Little Star）完整主歌的简谱：C 调、4/4、速度 72，逐小节用 | 分隔。整段复制，粘进下方给出的站内转换器即可原样渲染出与本页一致的谱面——同样的旋律、同样的小节线、同样的节奏。全曲只用数字 1–6，没有任何下划线、八度点、附点或休止符，粘贴解析零意外：句尾的短横线是唯一的节奏记号。
        </p>
        <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-sm space-y-4">
          <div>
            <h3 className="text-lg font-semibold text-on-surface mb-2">简谱（C 调，4/4，q=72）</h3>
            <pre className="bg-surface-container-lowest border border-outline-variant/40 rounded-lg p-4 font-mono text-sm whitespace-pre-wrap break-words">{TWINKLE_NOTATION}</pre>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-on-surface mb-2">中文歌词</h3>
            <pre className="bg-surface-container-lowest border border-outline-variant/40 rounded-lg p-4 font-mono text-sm whitespace-pre-wrap break-words">{TWINKLE_LYRICS_ZH}</pre>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-on-surface mb-2">英文歌词</h3>
            <pre className="bg-surface-container-lowest border border-outline-variant/40 rounded-lg p-4 font-mono text-sm whitespace-pre-wrap break-words">{TWINKLE_LYRICS_EN}</pre>
          </div>
        </div>
        <p className="text-base text-on-surface-variant leading-relaxed">
          把简谱和歌词分别粘进
          {" "}
          <Link href="/zh/convert" prefetch={false} className="text-primary hover:underline">
            简谱转五线谱转换器
          </Link>{" "}
          的输入框，五线谱会随输入实时生成，随时可以换调、对照并导出 PNG。
        </p>
      </div>

      <div className="space-y-4">
        <h2 className="text-2xl font-semibold text-on-surface">五线谱对照：每个数字落在五线谱哪里（C 大调 · 4/4）</h2>
        <p className="text-base text-on-surface-variant leading-relaxed">
          本页上方的简谱和五线谱由同一份数据实时渲染，两种谱面保证一致。在 C 大调的五线谱视图里：数字 1 落在下加一线（中央 C），2 落在下加一间（D），3 落在第一线（E），4 落在第一间（F），5 落在第二线（G），6 落在第二间（A）——全曲最高的 6 只比 5 高一级，不出现在谱表更上方。句尾的延长音（如
          <code className="bg-surface-container px-1 rounded">5 -</code>
          ）显示为无符干的空心二分音符符头。鼠标悬停任一音符，另一边的对应音符会同时高亮：起句的 1 1 5 5 在两个视图里一起亮起，一眼就能看到每个数字在五线谱上的落点。
        </p>
      </div>

      <div className="space-y-4">
        <h2 className="text-2xl font-semibold text-on-surface">逐句歌词与简谱对齐</h2>
        <p className="text-base text-on-surface-variant leading-relaxed">
          中英文歌词都和简谱按同样的小节划分逐字对应，一字一音：第一小节「一闪一闪 / Twin-kle twin-kle」对 1 1 5 5；第二小节「亮晶晶 / lit-tle star」三个字对 6 6 5，短横线让「晶/star」多保持一拍；第二行「挂在天上放光明 / Up above the world so high」逐字对上 5 5 4 4 | 3 3 2 -。把任一段歌词连同上面的简谱一起粘进转换器，每个音符下方都会显示对应的字。
        </p>
      </div>

      <div className="space-y-4">
        <h2 className="text-2xl font-semibold text-on-surface">节奏与音域：本曲只用 1–6</h2>
        <p className="text-base text-on-surface-variant leading-relaxed">
          全曲音域从 1 到 6——C 大调的中央 C 到 A，大六度——旋律从不离开 1–6：没有八度点、没有 7，唯一的 6 出现在第一行和第四行的「6 6」，且是从 5 级进到达而非跳进，对儿童和初学者都很舒适。节奏上全曲只有两种时值：四分音符（单个数字）和句尾的二分音符（
          <code className="bg-surface-container px-1 rounded">5 -</code>
          、
          <code className="bg-surface-container px-1 rounded">2 -</code>
          、
          <code className="bg-surface-container px-1 rounded">1 -</code>
          ），没有八分音符、附点或休止符。每小节正好四拍：数 1-2-3-4 时，凡是看到短横线就把上一个音多保持一拍，剩下的三拍由三个数字平分。q=72 的速度从容，跟唱练习时甚至可以直接按原速唱。
        </p>
      </div>

      <div className="space-y-4">
        <h2 className="text-2xl font-semibold text-on-surface">换调示例：改成 1=G 数字不变</h2>
        <p className="text-base text-on-surface-variant leading-relaxed">
          简谱是首调记谱，换调时数字一个都不用改，变的只是 1 坐在哪个音高上。起句在 C 调（1 = C）里是 1 1 5 5，实际唱 C–C–G–G；把调号切到 G 调（1 = G），同样的数字变成唱 G–G–D–D——整体上移纯五度。如果觉得 C 调偏低，也可以反过来看：G 调下原来的 6 变成高音 E，儿童唱起来更亮；想降则切 F 调（多一个降号 Bb），整体下移大二度。五线谱只是调号栏变化（G 调一个升号 F#），粘进去的数字串纹丝不动。在
          {" "}
          <Link href="/zh/convert" prefetch={false} className="text-primary hover:underline">
            转换器
          </Link>{" "}
          里换个调号下拉框，五线谱当场重排，合适就直接导出。
        </p>
      </div>

      <div className="space-y-4">
        <h2 className="text-2xl font-semibold text-on-surface">三步在转换器里复现同谱</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-on-surface mb-2">1. 粘入简谱与歌词</h3>
            <p className="text-base text-on-surface-variant leading-relaxed">
              打开
              {" "}
              <Link href="/zh/convert" prefetch={false} className="text-primary hover:underline">
                /zh/convert
              </Link>
              ，把上面的完整简谱粘进简谱输入框，中文或英文歌词粘进歌词输入框，谱面随输入实时生成，和本页完全一致。
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-on-surface mb-2">2. 选调、换调</h3>
            <p className="text-base text-on-surface-variant leading-relaxed">
              调号选 C、拍号 4/4、速度 72 得到本页的谱面；想升就切到 G，想降就切 F，简谱和五线谱两个视图一起变，数字不用动。
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-on-surface mb-2">3. 对照、导出 PNG</h3>
            <p className="text-base text-on-surface-variant leading-relaxed">
              切到「对照」标签，悬停任一音符核对双谱联动高亮的对应关系，确认后用各视图的下载按钮把简谱或五线谱导出成 PNG。
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-2xl font-semibold text-on-surface">小星星常见问题</h2>
        <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-sm space-y-5">
          {TWINKLE_FAQ.map((item) => (
            <div key={item.q}>
              <h3 className="text-lg font-semibold text-on-surface mb-1">{item.q}</h3>
              <p className="text-base text-on-surface-variant leading-relaxed">{item.a}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-2xl font-semibold text-on-surface">谱例库：挑下一首</h2>
        <p className="text-base text-on-surface-variant leading-relaxed">
          读完这一首，可以去
          {" "}
          <Link href="/zh/compare" prefetch={false} className="text-primary hover:underline">
            谱例库
          </Link>{" "}
          挑下一首：《欢乐颂》和《玛丽有只小羊羔》同样只用中音区数字，《两只老虎》加入了八分音符下划线（
          <code className="bg-surface-container px-1 rounded">5_</code>
          ），《茉莉花》则用到高音点和附点节奏，难度逐级递进。每一首都能粘进
          {" "}
          <Link href="/zh/convert" prefetch={false} className="text-primary hover:underline">
            转换器
          </Link>{" "}
          换调、对照、导出。
        </p>
      </div>
    </section>
  );
}

const ODE_NOTATION =
  "3 3 4 5 | 5 4 3 2 | 1 1 2 3 | 3 2 2 - | 3 3 4 5 | 5 4 3 2 | 1 1 2 3 | 2 1 1 -";
const ODE_LYRICS_ZH =
  "欢 乐 女 神 | 圣 洁 美 丽 | 灿 烂 光 芒 | 照 大 地 | 我 们 心 中 | 充 满 热 情 | 来 到 你 的 | 圣 殿 里";
const ODE_LYRICS_EN =
  "Joy- ful, joy- ful, | we a- dore Thee, | God of glo- ry, | Lord of love; | Hearts un- fold like | flowers be- fore Thee, | o- pen- ing to | the sun a- bove.";

const ODE_FAQ = [
  {
    q: "「3 2 2 -」里的短横线是什么意思？",
    a: "数字后的短横线表示把上一个音多保持一拍，所以 2 - 是 4/4 里占两拍的二分音符。《欢乐颂》只在第四句和第八句句尾出现延长音，其余全部是一字一拍的四分音符，节奏非常规整。",
  },
  {
    q: "为什么欢乐颂的简谱里没有 6 和 7？",
    a: "整段 ode to joy jianpu 旋律只在 1 到 5 之间进行，最高的 5 也是从 4 级进到达，从不出现 6、7，也不需要高音点或低音点。五个数字就能唱完整首歌，这正是它被广泛用作入门曲的原因。",
  },
  {
    q: "英文歌词能和音符逐字对上吗？",
    a: "可以。每小节的音节数和音符数完全一致：3 3 4 5 的乐句各对四个音节，收尾的 3 2 2 - 与 2 1 1 - 各对三个音节，短横线让最后一个音节多占一拍。粘贴时保持音节间单个空格、小节间用 |，解析器会把每个音节挂到正确的音符下方。",
  },
  {
    q: "速度 120 会不会唱得太快？",
    a: "q=120 是本页默认的明快速度，跟唱练习时可以在转换器里把速度改到 80–90，唱顺了再调回 120。改速度只影响播放与谱面标注，数字本身一个都不用动。",
  },
];

const ODE_QUICK_ANSWER = "3 3 4 5｜5 4 3 2｜1 1 2 3｜3 2 2 -";
const ODE_NOTE_TABLE = [
  { digit: "1", letter: "C", staff: "下加一线（中央 C）" },
  { digit: "2", letter: "D", staff: "下加一间（中央 C 上方）" },
  { digit: "3", letter: "E", staff: "第一线" },
  { digit: "4", letter: "F", staff: "第一间" },
  { digit: "5", letter: "G", staff: "第二线" },
];

function OdeToJoyGuide() {
  return (
    <section className="max-w-[1280px] mx-auto w-full px-4 md:px-16 pb-16 space-y-12">
      <div className="space-y-4">
        <h2 className="text-2xl font-semibold text-on-surface">一句话答案：欢乐颂简谱</h2>
        <p className="text-base text-on-surface-variant leading-relaxed">
          直接给出结果：欢乐颂简谱开头是 <code className="bg-surface-container px-1 rounded">{ODE_QUICK_ANSWER}</code>（C 调、4/4）。这串 ode to joy jianpu 数字按 C 大调唱作 E–E–F–G｜G–F–E–D｜C–C–D–E｜E–D–D（末音延长一拍），第二段以 <code className="bg-surface-container px-1 rounded">2 1 1 -</code> 收尾回到主音。想看逐小节完整谱面和五线谱渲染，继续往下读即可。
        </p>
      </div>

      <div className="space-y-4">
        <h2 className="text-2xl font-semibold text-on-surface">数字↔音名速查（自中央 C）</h2>
        <p className="text-base text-on-surface-variant leading-relaxed">
          这首 ode to joy numbered notation 只用到 1–5 五个数字。在 C 调里它们对应：1=C、2=D、3=E、4=F、5=G，全部从中央 C 开始算，不需要任何高音点或低音点。记住这张速查表，任何一段欢乐颂简谱都能立刻读出音名。
        </p>
        <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-sm">
          <table className="w-full text-sm text-on-surface">
            <thead>
              <tr className="border-b border-[#E5E7EB] text-left">
                <th className="py-2 pr-4">数字</th>
                <th className="py-2 pr-4">音名（C 调）</th>
                <th className="py-2">五线谱位置</th>
              </tr>
            </thead>
            <tbody>
              {ODE_NOTE_TABLE.map((row) => (
                <tr key={row.digit} className="border-b border-[#E5E7EB]/60 last:border-0">
                  <td className="py-2 pr-4 font-mono">{row.digit}</td>
                  <td className="py-2 pr-4 font-mono">{row.letter}</td>
                  <td className="py-2">{row.staff}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-2xl font-semibold text-on-surface">逐音核对表：数字、音名与欢乐颂 五线谱落点</h2>
        <p className="text-base text-on-surface-variant leading-relaxed">
          拿开头一句逐音核对：3 3 4 5 依次是 E–E–F–G；5 4 3 2 依次是 G–F–E–D；1 1 2 3 依次是 C–C–D–E；3 2 2 - 是 E–D（D 延长一拍）。把每个数字对照上面的表格，就能在欢乐颂 五线谱上找到对应位置——悬停本页谱面的任一音符，两边还会同时高亮，逐音核对更直观。
        </p>
      </div>

      <div className="space-y-4">
        <h2 className="text-2xl font-semibold text-on-surface">粘回转换器：改调、改速度</h2>
        <p className="text-base text-on-surface-variant leading-relaxed">
          想在这份答案基础上换调或放慢练习速度，把下面的简谱复制后粘进
          {" "}
          <Link href="/zh/convert" prefetch={false} className="text-primary hover:underline">
            简谱转五线谱转换器
          </Link>
          ，调号选 C、拍号 4/4 即可复现本页谱面；换调号或改速度，数字一个都不用动。
        </p>
        <pre className="bg-surface-container-lowest border border-outline-variant/40 rounded-lg p-4 font-mono text-sm whitespace-pre-wrap break-words">3 3 4 5 | 5 4 3 2 | 1 1 2 3 | 3 2 2 - | 3 3 4 5 | 5 4 3 2 | 1 1 2 3 | 2 1 1 -</pre>
      </div>

      <div className="space-y-4">
        <h2 className="text-2xl font-semibold text-on-surface">欢乐颂简谱（可直接粘贴）</h2>
        <p className="text-base text-on-surface-variant leading-relaxed">
          下面是贝多芬《欢乐颂》（Ode to Joy）主旋律的完整简谱：C 调、4/4、速度 120，逐小节用 | 分隔。整段复制，粘进下方给出的站内转换器即可原样渲染出与本页一致的谱面——同样的旋律、同样的小节线、同样的节奏。这就是常被搜索的 ode to joy jianpu / 欢乐颂简谱版本：只用数字 1–5，没有任何下划线、八度点或附点，粘贴解析零意外。
        </p>
        <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-sm space-y-4">
          <div>
            <h3 className="text-lg font-semibold text-on-surface mb-2">简谱（C 调，4/4，q=120）</h3>
            <pre className="bg-surface-container-lowest border border-outline-variant/40 rounded-lg p-4 font-mono text-sm whitespace-pre-wrap break-words">{ODE_NOTATION}</pre>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-2xl font-semibold text-on-surface">欢乐颂 简谱 五线谱对照（C 大调 · 4/4）</h2>
        <p className="text-base text-on-surface-variant leading-relaxed">
          本页上方的简谱和五线谱由同一份数据实时渲染，两种谱面保证一致。在 C 大调的五线谱视图里，数字 1 落在下加一线（中央 C），3 落在第一线（E），5 落在第二线（G）；句尾的延长音显示为无符干的空心二分音符符头。鼠标悬停任一音符，另一边的对应音符会同时高亮——起句的 3 3 4 5 在两个视图里一起亮起，一眼就能看到一个数字在欢乐颂 简谱 五线谱之间如何对应。
        </p>
      </div>

      <div className="space-y-4">
        <h2 className="text-2xl font-semibold text-on-surface">逐句歌词与音符对齐</h2>
        <p className="text-base text-on-surface-variant leading-relaxed">
          中英文歌词都和简谱按同样的小节划分逐字对应，一字一音：第一句「欢乐女神 / Joy-ful, joy-ful」对 3 3 4 5；第二句「圣洁美丽 / we a-dore Thee」对 5 4 3 2；第四句「照大地 / Lord of love」三个字对 3 2 2，短横线让末字多保持一拍。把下面任一段歌词连同上面的简谱一起粘进转换器，每个音符下方都会显示出对应的字。
        </p>
        <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-sm space-y-4">
          <div>
            <h3 className="text-lg font-semibold text-on-surface mb-2">中文歌词</h3>
            <pre className="bg-surface-container-lowest border border-outline-variant/40 rounded-lg p-4 font-mono text-sm whitespace-pre-wrap break-words">{ODE_LYRICS_ZH}</pre>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-on-surface mb-2">英文歌词</h3>
            <pre className="bg-surface-container-lowest border border-outline-variant/40 rounded-lg p-4 font-mono text-sm whitespace-pre-wrap break-words">{ODE_LYRICS_EN}</pre>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-2xl font-semibold text-on-surface">音域与演唱难点</h2>
        <p className="text-base text-on-surface-variant leading-relaxed">
          全曲音域从 1 到 5——C 大调的中央 C 到 G，纯五度——旋律从不离开 1–5：没有八度点、没有 6 和 7，最高的 5 也是从 4 级进到达而非跳进，对几乎所有声部都很舒适。唯一的小难点是起句的连续同音（3 3 …）和偏快的 q=120：练习时可以在转换器里把速度降到 80–90，唱稳后再调回。节奏上全曲只有四分音符和句尾的延长音，没有比一音一拍更密的音型，比《两只老虎》的八分音符句更简单。
        </p>
      </div>

      <div className="space-y-4">
        <h2 className="text-2xl font-semibold text-on-surface">换调示例：C 调到 G 调的数字变化</h2>
        <p className="text-base text-on-surface-variant leading-relaxed">
          简谱是首调记谱，换调时数字一个都不用改，变的只是 1 坐在哪个音高上。起句在 C 调（1 = C）里是 3 3 4 5，实际唱 E–E–F–G；把调号切到 G 调（1 = G），同样的数字变成唱 B–B–C–D——整体上移纯五度，适合觉得 C 调偏低的歌者。五线谱的调号多出一个升号（F#），因为 G 大调要升 F；粘进去的数字串本身纹丝不动。想试 D、F 或 Bb 调也一样，在
          {" "}
          <Link href="/zh/convert" prefetch={false} className="text-primary hover:underline">
            转换器
          </Link>{" "}
          里换个调号下拉框，五线谱当场重排。
        </p>
      </div>

      <div className="space-y-4">
        <h2 className="text-2xl font-semibold text-on-surface">用转换器自己改调、改速度：三步就够</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-on-surface mb-2">1. 粘入简谱与歌词</h3>
            <p className="text-base text-on-surface-variant leading-relaxed">
              打开
              {" "}
              <Link href="/zh/convert" prefetch={false} className="text-primary hover:underline">
                /zh/convert
              </Link>
              ，把上面的完整欢乐颂简谱粘进简谱输入框，歌词粘进歌词输入框，谱面随输入实时生成，和本页完全一致。
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-on-surface mb-2">2. 换调、换速度</h3>
            <p className="text-base text-on-surface-variant leading-relaxed">
              调号选 C、拍号 4/4、速度 120 得到本页的谱面；想升就切到 G，想慢练就把速度改到 80，简谱和五线谱两个视图一起变，数字不用动。
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-on-surface mb-2">3. 对照、导出 PNG</h3>
            <p className="text-base text-on-surface-variant leading-relaxed">
              切到「对照」标签，悬停任一音符核对双谱联动高亮的对应关系，确认后用各视图的下载按钮把简谱或五线谱导出成 PNG。
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-2xl font-semibold text-on-surface">常见问题</h2>
        <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-sm space-y-5">
          {ODE_FAQ.map((item) => (
            <div key={item.q}>
              <h3 className="text-lg font-semibold text-on-surface mb-1">{item.q}</h3>
              <p className="text-base text-on-surface-variant leading-relaxed">{item.a}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-2xl font-semibold text-on-surface">谱例库：挑下一首</h2>
        <p className="text-base text-on-surface-variant leading-relaxed">
          读完这一首，可以去
          {" "}
          <Link href="/zh/compare" prefetch={false} className="text-primary hover:underline">
            谱例库
          </Link>{" "}
          挑下一首：《玛丽有只小羊羔》和本曲同样只用 1–5，《两只老虎》加入了八分音符下划线（
          <code className="bg-surface-container px-1 rounded">5_</code>
          ），《茉莉花》则用到高音点和附点节奏，难度逐级递进。每一首都能粘进
          {" "}
          <Link href="/zh/convert" prefetch={false} className="text-primary hover:underline">
            转换器
          </Link>{" "}
          换调、对照、导出。
        </p>
      </div>
    </section>
  );
}

export function generateStaticParams() {
  return getAllSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const song = getSongBySlug(slug);
  if (!song) return {};
  return {
    title: `${song.titleZh || song.title} - 简谱与五线谱对照 | NotaBridge 谱桥`,
    description: `查看 ${song.titleZh || song.title} 的简谱与五线谱对照。${song.composer}，${song.key} 大调，${song.time}。`,
    alternates: {
      canonical: `https://notabridge.app/zh/compare/${slug}`,
    },
  };
}

export default async function CompareDetailPageZh({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const song = getSongBySlug(slug);
  if (!song) notFound();

  return (
    <>
      <Header />
      <main className="flex-grow max-w-[1280px] mx-auto w-full px-4 md:px-16 py-8">
        <div className="flex flex-col gap-4 mb-6">
          <Link href="/zh/compare" prefetch={false} className="text-sm font-medium text-secondary hover:text-primary w-fit inline-flex items-center gap-1">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            返回谱例库
          </Link>
          <h1 className="text-3xl font-semibold text-on-surface">{song.titleZh || song.title}</h1>
          <p className="text-lg text-secondary">{song.title}</p>
          <p className="text-base text-on-surface-variant">
            {song.composer} · {song.key} 大调 · {song.time} · q={song.tempo}
          </p>
        </div>

        <AlignedStaffComparison song={song} locale="zh" measuresPerRow={song.measuresPerRow} />

        {slug === "mary-had-a-little-lamb" && <MaryGuide />}
        {slug === "jasmine-flower" && <JasmineGuide />}
        {slug === "two-tigers" && <TigersGuide />}
        {slug === "twinkle-twinkle-little-star" && <TwinkleGuide />}
        {slug === "ode-to-joy" && <OdeToJoyGuide />}
      </main>
      <Footer />
    </>
  );
}
