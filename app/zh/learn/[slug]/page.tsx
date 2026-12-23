import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import Link from "next/link";
import { getAllLessonSlugs, getLessonBySlug } from "@/lib/learn";

export function generateStaticParams() {
  return getAllLessonSlugs().map((slug) => ({ slug }));
}

// 重点课程页的收录标题：与各自目标关键词一致且全站唯一；
// 其余课程沿用 lesson.titleZh，不改其正文与结构。
const META_TITLE_ZH: Record<string, string> = {
  jianpu: "什么是简谱",
  "numbered-vs-staff": "简谱与五线谱的区别",
  "reading-jianpu-symbols": "简谱符号",
};

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const lesson = getLessonBySlug(slug);
  if (!lesson) return {};

  return {
    title: META_TITLE_ZH[slug] ?? lesson.titleZh,
    description: lesson.descriptionZh,
    alternates: {
      // 收录地址自指本页；根布局的 metadataBase 会解析为绝对地址。
      canonical: `/zh/learn/${slug}`,
    },
  };
}

export default async function LessonPageZh({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const lesson = getLessonBySlug(slug);
  if (!lesson) notFound();

  return (
    <>
      <Header />
      <main className="flex-grow max-w-[1280px] mx-auto w-full px-4 md:px-16 py-8">
        <div className="flex flex-col gap-4 mb-8">
          <Link href="/zh/learn" className="text-sm font-medium text-secondary hover:text-primary w-fit inline-flex items-center gap-1">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            返回学习中心
          </Link>
          <h1 className="text-3xl font-semibold text-on-surface">{lesson.titleZh}</h1>
          <p className="text-lg text-on-surface-variant">{lesson.descriptionZh}</p>
        </div>

        <article className="bg-white rounded-2xl border border-[#E5E7EB] p-6 md:p-8 shadow-sm space-y-8">
          {lesson.contentZh.map((section, idx) => (
            <section key={idx}>
              {/* jianpu 页首节标题与页首 h1 是同一主标题，只去掉这一处重复的主标题；其他课程页不动 */}
              {!(slug === "jianpu" && idx === 0) && (
                <h2 className="text-xl font-semibold text-on-surface mb-3">{section.heading}</h2>
              )}
              <div className="space-y-3 text-base text-on-surface-variant leading-relaxed">
                {section.paragraphs.map((p, pidx) => (
                  <p key={pidx}>{p}</p>
                ))}
              </div>
              {section.link && (
                <Link href={section.link.href} className="text-primary hover:underline text-sm font-medium inline-flex items-center gap-1 mt-2">
                  {section.link.labelZh}
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </Link>
              )}
            </section>
          ))}
          {lesson.cta && (
            <section className="bg-surface-container-lowest rounded-2xl p-6 border border-[#E5E7EB] flex flex-col items-start gap-3">
              <h2 className="text-xl font-semibold text-on-surface">{lesson.cta.headingZh}</h2>
              <p className="text-base text-on-surface-variant leading-relaxed">{lesson.cta.bodyZh}</p>
              <Link
                href={lesson.cta.href}
                className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-medium text-sm py-2 px-6 rounded-lg transition-colors inline-flex items-center gap-2"
              >
                {lesson.cta.buttonLabelZh}
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </Link>
            </section>
          )}
        </article>
      </main>
      <Footer />
    </>
  );
}
