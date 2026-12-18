import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import Link from "next/link";
import { SONGS } from "@/lib/songs";

export const metadata = {
  title: "谱例库 | NotaBridge 谱桥 - 简谱谱例，双谱对照",
  description: "简谱谱例库：小星星、欢乐颂、玛丽有只小羊羔、两只老虎、茉莉花，每首曲子都有简谱与五线谱双谱对照，并可粘进转换器换调、导出 PNG。",
};

const FAQ = [
  {
    q: "这些谱例可以免费使用吗？",
    a: "可以。库里全部曲目都是公有领域或传统旋律，页面上的简谱和五线谱对照可以直接阅读、复制、粘进转换器使用，本站不在这类页面放置任何付费或升级内容。",
  },
  {
    q: "看不懂五线谱，只看简谱有用吗？",
    a: "有用。每首曲子页同时给出两种谱，你可以先只读数字简谱，再对照旁边的五线谱看同一个音符落在哪条线、哪一间，慢慢建立两谱之间的对应感。",
  },
  {
    q: "我能改动谱例吗？",
    a: "能。把页面上的简谱粘进转换器后，你可以换调、改拍号、增删音符，五线谱会实时重排，满意后分别导出简谱 PNG 或五线谱 PNG。",
  },
];

export default function ComparePageZh() {
  return (
    <>
      <Header />
      <main className="flex-grow max-w-[1280px] mx-auto w-full px-4 md:px-16 py-12 space-y-12">
        <div className="flex flex-col gap-4">
          <Link href="/zh" prefetch={false} className="text-sm font-medium text-secondary hover:text-primary w-fit inline-flex items-center gap-1">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            返回首页
          </Link>
          <h1 className="text-3xl font-semibold text-on-surface">谱例库：每首曲子都能看双谱对照</h1>
          <p className="text-lg text-on-surface-variant">
            这里收录的都是公有领域旋律，每首曲子有独立页面，同一首歌的简谱和五线谱并排显示：数字怎么写，音符就落在五线谱的哪个位置，一目了然。从最简单的入门曲到带八度点的民歌，按下面的难度顺序挑一首开始即可。
          </p>
        </div>

        <section className="space-y-4">
          <h2 className="text-2xl font-semibold text-on-surface">按难度挑：从只用 1–5 的曲子开始</h2>
          <p className="text-base text-on-surface-variant leading-relaxed">
            最合适的起点是只有数字 1 到 5、没有高低八度点的曲子，比如{" "}
            <Link href="/zh/compare/mary-had-a-little-lamb" prefetch={false} className="text-primary hover:underline">
              玛丽有只小羊羔简谱
            </Link>{" "}
            和小星星——整首旋律都落在中音区，不用管任何附加记号。两只老虎同样只用 1–5，但加入了八分音符的下划线记号，适合作为第二步。欢乐颂在同一音区里练习级进，茉莉花带升八度点（1'）和更细的节奏划分，放在最后挑战。
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-semibold text-on-surface">每首曲子页能做什么：换调、对照、导出</h2>
          <p className="text-base text-on-surface-variant leading-relaxed">
            每个曲子页都会完整列出这首曲子的简谱（含歌词），并渲染出对应的五线谱，两边逐音对照。看完之后，把简谱带去{" "}
            <Link href="/zh/convert" prefetch={false} className="text-primary hover:underline">
              简谱转五线谱转换器
            </Link>
            ：换一个调号，旋律整体平移；切换对照视图，悬停任一音符两谱同时高亮；满意时把简谱或五线谱分别导出成 PNG 保存。
          </p>
        </section>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {SONGS.map((item) => (
            <div
              key={item.slug}
              className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-sm flex flex-col gap-3 hover:border-primary transition-colors"
            >
              <h3 className="text-xl font-semibold text-on-surface">{item.titleZh || item.title}</h3>
              {item.titleZh && <p className="text-sm text-secondary">{item.title}</p>}
              <p className="text-sm text-on-surface-variant">{item.composer}</p>
              <div className="flex flex-wrap gap-2 mt-2">
                <span className="text-sm font-medium px-2 py-1 bg-surface-container rounded text-on-surface-variant">
                  {item.key} 大调
                </span>
                <span className="text-sm font-medium px-2 py-1 bg-surface-container rounded text-on-surface-variant">
                  {item.time}
                </span>
                <span className="text-xs font-medium px-2 py-1 bg-secondary-container rounded text-on-secondary-container">
                  {item.status === "Public Domain" ? "公有领域" : "传统 / 公有领域"}
                  <span className="sr-only">。本示例使用公有领域旋律。</span>
                </span>
              </div>
              <Link
                href={`/zh/compare/${item.slug}`} prefetch={false}
                className="mt-auto pt-4 text-sm font-medium text-primary hover:underline inline-flex items-center gap-1"
              >
                查看对照
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            </div>
          ))}
        </div>

        <section className="space-y-4">
          <h2 className="text-2xl font-semibold text-on-surface">把任何一首粘进转换器</h2>
          <p className="text-base text-on-surface-variant leading-relaxed">
            目录里的每一首曲子页都提供可直接复制的完整简谱。复制之后打开{" "}
            <Link href="/zh/convert" prefetch={false} className="text-primary hover:underline">
              /zh/convert
            </Link>
            ，把数字粘进输入框，选好调号和拍号，五线谱随输入实时生成；也可以只改其中几个音，做成你自己的变奏，再导出 PNG 留存。不需要注册，也没有任何功能上锁。
          </p>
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
      </main>
      <Footer />
    </>
  );
}
