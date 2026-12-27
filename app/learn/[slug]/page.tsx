import { Metadata } from "next";
import { notFound } from "next/navigation";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import Link from "next/link";
import { getAllLessonSlugs, getLessonBySlug } from "@/lib/learn";

export function generateStaticParams() {
  return getAllLessonSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const lesson = getLessonBySlug(slug);
  if (!lesson) return {};
  return {
    title: lesson.metaTitle ?? `${lesson.title} | NotaBridge Learn`,
    description: lesson.metaDescription ?? lesson.description,
    alternates: {
      // Self-referencing canonical; resolved to an absolute URL by the root
      // layout's metadataBase. Without this, pages inherit the homepage
      // canonical from app/layout.tsx.
      canonical: `/learn/${slug}`,
    },
  };
}

export default async function LessonPageEn({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const lesson = getLessonBySlug(slug);
  if (!lesson) notFound();

  return (
    <>
      <Header />
      <main className="flex-grow max-w-[1280px] mx-auto w-full px-4 md:px-16 py-8">
        <div className="flex flex-col gap-4 mb-8">
          <Link href="/learn" className="text-sm font-medium text-secondary hover:text-primary w-fit inline-flex items-center gap-1">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to Learn
          </Link>
          <h1 className="text-3xl font-semibold text-on-surface">{lesson.title}</h1>
          <p className="text-lg text-on-surface-variant">{lesson.description}</p>
        </div>

        <article className="bg-white rounded-2xl border border-[#E5E7EB] p-6 md:p-8 shadow-sm space-y-8">
          {lesson.content.map((section, idx) => (
            <section key={idx}>
              <h2 className="text-xl font-semibold text-on-surface mb-3">{section.heading}</h2>
              <div className="space-y-3 text-base text-on-surface-variant leading-relaxed">
                {section.paragraphs.map((p, pidx) => (
                  <p key={pidx}>{p}</p>
                ))}
              </div>
              {section.link && (
                <Link href={section.link.href} className="text-primary hover:underline text-sm font-medium inline-flex items-center gap-1 mt-2">
                  {section.link.label}
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </Link>
              )}
            </section>
          ))}
          {lesson.cta && (
            <section className="bg-surface-container-lowest rounded-2xl p-6 border border-[#E5E7EB] flex flex-col items-start gap-3">
              <h2 className="text-xl font-semibold text-on-surface">{lesson.cta.heading}</h2>
              <p className="text-base text-on-surface-variant leading-relaxed">{lesson.cta.body}</p>
              <Link
                href={lesson.cta.href}
                className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-medium text-sm py-2 px-6 rounded-lg transition-colors inline-flex items-center gap-2"
              >
                {lesson.cta.buttonLabel}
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
