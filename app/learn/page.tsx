import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import Link from "next/link";
import { LEARN_PATH } from "@/lib/learn";

export const metadata = {
  title: "Learn Numbered Notation: Easy-to-Hard Starter Path | NotaBridge",
  description:
    "Learn numbered notation (jianpu) step by step: three difficulty levels of example scores ordered easy to hard, each copy-ready for the NotaBridge converter so you can practice instantly.",
};

export default function LearnPage() {
  return (
    <>
      <Header />
      <main className="flex-grow max-w-[1280px] mx-auto w-full px-4 md:px-16 py-12">
        <div className="flex flex-col gap-4 mb-10">
          <h1 className="text-3xl font-semibold text-on-surface">Learn Numbered Notation</h1>
          <p className="text-lg text-on-surface-variant">
            A starter path for learning numbered notation (jianpu): three example scores ordered from
            easiest to hardest. Copy any example, open the converter, paste it in, and watch the staff
            notation appear — that is the fastest way to learn numbered notation by doing.
          </p>
        </div>

        <div className="flex flex-col gap-8">
          {LEARN_PATH.map((level) => (
            <section
              key={level.level}
              className="bg-white rounded-2xl p-6 md:p-8 border border-[#E5E7EB] shadow-sm flex flex-col gap-4"
            >
              <div className="flex items-center gap-3">
                <span className="text-xs font-semibold uppercase tracking-wide text-white bg-[#2563EB] rounded-full px-3 py-1">
                  Level {level.level}
                </span>
                <h2 className="text-2xl font-semibold text-on-surface">{level.title}</h2>
              </div>
              <p className="text-base text-on-surface-variant leading-relaxed">{level.intro}</p>

              {level.examples.map((example) => (
                <div
                  key={example.name}
                  className="bg-surface-container-lowest rounded-xl border border-outline-variant/40 p-5 flex flex-col gap-3"
                >
                  <div>
                    <h3 className="text-lg font-semibold text-on-surface">{example.name}</h3>
                    <p className="text-sm text-on-surface-variant mt-1">{example.hint}</p>
                  </div>
                  <pre className="bg-surface-container-lowest border border-outline-variant/40 rounded-lg p-4 font-mono text-sm whitespace-pre-wrap break-words">
                    {example.notation}
                  </pre>
                  <Link
                    href={example.href}
                    className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-medium text-sm py-2 px-6 rounded-lg transition-colors inline-flex items-center gap-2 w-fit"
                  >
                    {example.ctaLabel}
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                    </svg>
                  </Link>
                </div>
              ))}

              {level.lessonSlug && (
                <Link
                  href={`/learn/${level.lessonSlug}`}
                  className="text-sm font-medium text-primary inline-flex items-center gap-1"
                >
                  Read the matching lesson
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                  </svg>
                </Link>
              )}
            </section>
          ))}
        </div>

        <section className="mt-10 bg-white rounded-2xl p-8 border border-[#E5E7EB] shadow-sm flex flex-col items-center text-center gap-4">
          <h2 className="text-2xl font-semibold text-on-surface">Ready to practice? Open the converter</h2>
          <p className="text-base text-on-surface-variant max-w-2xl">
            The converter parses every example on this page: digits 1–7, <code className="font-mono">_</code> for
            shorter notes, <code className="font-mono">-</code> for held beats, <code className="font-mono">'</code>{" "}
            and <code className="font-mono">,</code> for octaves, and <code className="font-mono">|</code> for bar
            lines. Pick a level above or jump straight in.
          </p>
          <Link
            href="/convert"
            className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-medium text-sm py-2 px-6 rounded-lg transition-colors inline-flex items-center gap-2"
          >
            Open the numbered notation converter
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </Link>
          <Link href="/compare" className="text-sm font-medium text-primary hover:underline">
            Or browse full public-domain songs in the compare library
          </Link>
        </section>
      </main>
      <Footer />
    </>
  );
}
