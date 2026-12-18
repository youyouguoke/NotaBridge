import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import Link from "next/link";
import { SONGS } from "@/lib/songs";

export const metadata = {
  title: "Compare Library | NotaBridge - Numbered Notation Examples",
  description: "Explore public-domain songs side-by-side in numbered notation and staff notation. Learn how both systems represent the same melody.",
};

const FAQ = [
  {
    q: "Are all the songs free to view?",
    a: "Yes. Every example in this library is a traditional or public-domain melody, and both the numbered and the staff view render right on the page with no account required.",
  },
  {
    q: "What do the numbers and dashes mean?",
    a: "In numbered notation (jianpu), 1–7 are the scale degrees of the major scale, spaces separate beats, | draws a bar line, and - holds an extra beat. Each song page explains the symbols its notation uses.",
  },
  {
    q: "Can I change the key or export an image?",
    a: "Yes. Paste any song's numbered notation into the converter at /convert to transpose it, compare the numbered and staff views, and download each as a PNG.",
  },
];

const CONVERTER_BUTTON = (
  <Link
    href="/convert" prefetch={false}
    className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-medium text-sm py-2 px-6 rounded-lg transition-colors inline-flex items-center gap-2"
  >
    Open the converter
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
    </svg>
  </Link>
);

export default function ComparePage() {
  return (
    <>
      <Header />
      <main className="flex-grow max-w-[1280px] mx-auto w-full px-4 md:px-16 py-12">
        <div className="flex flex-col gap-4 mb-8">
          <Link href="/" prefetch={false} className="text-sm font-medium text-secondary hover:text-primary w-fit inline-flex items-center gap-1">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back
          </Link>
          <h1 className="text-3xl font-semibold text-on-surface">Compare Library</h1>
          <p className="text-lg text-on-surface-variant">
            Public-domain examples to learn how numbered and staff notation represent the same music.
          </p>
        </div>

        <section className="space-y-4 mb-12">
          <h2 className="text-2xl font-semibold text-on-surface">Example library: every song in both notations</h2>
          <p className="text-base text-on-surface-variant leading-relaxed">
            Each song below has its own page that renders the melody twice — once in numbered notation (jianpu) and once on the staff — from the same parsed data, so the two views always agree. Open a page to see the full notation with lyrics, plus the key, time signature and tempo of the version shown.
          </p>
        </section>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {SONGS.map((item) => (
            <div
              key={item.slug}
              className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-sm flex flex-col gap-3 hover:border-primary transition-colors"
            >
              <h3 className="text-xl font-semibold text-on-surface">{item.title}</h3>
              {item.titleZh && <p className="text-sm text-secondary">{item.titleZh}</p>}
              <p className="text-sm text-on-surface-variant">{item.composer}</p>
              <div className="flex flex-wrap gap-2 mt-2">
                <span className="text-sm font-medium px-2 py-1 bg-surface-container rounded text-on-surface-variant">
                  {item.key} Major
                </span>
                <span className="text-sm font-medium px-2 py-1 bg-surface-container rounded text-on-surface-variant">
                  {item.time}
                </span>
                <span className="text-xs font-medium px-2 py-1 bg-secondary-container rounded text-on-secondary-container">
                  {item.status === "Public Domain" ? "Public Domain" : "Traditional / Public Domain"}
                  <span className="sr-only">. This example uses a public-domain melody.</span>
                </span>
              </div>
              <Link
                href={`/compare/${item.slug}`}
                prefetch={false}
                className="mt-auto pt-4 text-sm font-medium text-primary hover:underline inline-flex items-center gap-1"
              >
                View comparison
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            </div>
          ))}
        </div>

        <section className="space-y-4 mb-12">
          <h2 className="text-2xl font-semibold text-on-surface">Pick by difficulty: start with songs using only 1–5</h2>
          <p className="text-base text-on-surface-variant leading-relaxed">
            The easiest melodies here — Twinkle Twinkle Little Star, Ode to Joy, Mary Had a Little Lamb and Two Tigers — stay inside the digits 1–5 in C major, with no octave dots, so they are ideal first readings. Jasmine Flower is the step up: it reaches 6 and a single high <code className="font-mono">1&apos;</code>, and mixes quarter, eighth and sixteenth rhythms in F major. For a fully worked beginner example with pasteable jianpu, a C-major staff comparison and a C→G transposition walkthrough, open the <Link href="/compare/two-tigers" prefetch={false} className="text-primary hover:underline">two tigers 两只老虎 简谱与五线谱对照</Link> page.
          </p>
        </section>

        <section className="space-y-4 mb-12">
          <h2 className="text-2xl font-semibold text-on-surface">What each song page offers</h2>
          <p className="text-base text-on-surface-variant leading-relaxed">
            Every song page shows the numbered and staff views side-by-side with hover highlighting between the two, the complete lyric line underlaid note-by-note, and a paste-ready copy of the notation. Song-specific guides explain the range, rhythm and symbols used, so you know exactly what to practise before opening the converter.
          </p>
        </section>

        <section className="space-y-4 mb-12">
          <h2 className="text-2xl font-semibold text-on-surface">Paste any song into the converter</h2>
          <p className="text-base text-on-surface-variant leading-relaxed">
            Copy the notation block from any song page, paste it into the converter, and you can transpose to a new key, watch the numbered and staff views update together, and download each view as a PNG. The digits never change when you transpose — only the pitches they land on do.
          </p>
          <div className="flex justify-start">{CONVERTER_BUTTON}</div>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-semibold text-on-surface">FAQ</h2>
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
