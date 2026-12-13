import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

const siteUrl = "https://notabridge.app";
const title = "NotaBridge — Numbered Notation to Sheet Music Converter & Music Tools";
const description =
  "NotaBridge converts 简谱 numbered notation into staff notation and MusicXML sheet music, plus a browser-based key finder and BPM finder. Free, no account required.";

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: siteUrl,
    languages: {
      "en": siteUrl,
      "zh-CN": `${siteUrl}/zh`,
      "x-default": siteUrl,
    },
  },
  openGraph: {
    title,
    description,
    url: siteUrl,
    siteName: "NotaBridge",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
};

const TOOLS = [
  {
    href: "/convert",
    name: "Notation Converter",
    body: "Type 简谱 numbered notation and see it rendered as standard staff notation instantly. Pick the key, time signature and tempo, add lyrics, compare both systems side by side, and export a PNG of the score. Numbered → Staff works today; the reverse direction is on the roadmap.",
  },
  {
    href: "/key-finder",
    name: "Key Finder",
    body: "Drop in an audio file and your browser analyzes its pitch content locally to detect the most likely key — with the relative key, Camelot code and a runner-up guess. The file never leaves your device.",
  },
  {
    href: "/numbered-notation-to-staff-notation",
    name: "Numbered Notation to Staff Notation",
    body: "New to jianpu? Learn how numbered notation maps onto the staff — pitch, octaves, rhythm and key signatures — with a worked example that turns a line of 简谱 into readable sheet music.",
  },
  {
    href: "/numbered-notation-symbols",
    name: "Numbered Notation Symbols",
    body: "Learn the symbols: a reference table of every jianpu mark — underlines for duration, octave dots, dotted rhythms, extension dashes, rests, accidentals, bar lines and tempo/dynamics marks — each with its staff-notation equivalent and worked examples.",
  },
  {
    href: "/bpm-finder",
    name: "BPM Finder",
    body: "Find a song's tempo two ways: tap along with the beat to measure BPM, or drop in an audio file for a local analysis with half/double-speed readings and a confidence score.",
  },
];

const FAQ = [
  {
    q: "What does NotaBridge do?",
    a: "NotaBridge is a small suite of free, browser-based music tools. Its core tool converts jianpu (numbered notation) into staff notation sheet music; it also includes a key finder and a BPM finder that analyze audio files entirely in your browser.",
  },
  {
    q: "Can it convert staff notation back to numbered notation?",
    a: "Not yet. Numbered → Staff conversion is fully working today, including key signatures, octaves, dotted rhythms and lyrics. Staff → Numbered is on the roadmap.",
  },
  {
    q: "Are my audio files uploaded anywhere?",
    a: "No. The key finder and BPM finder decode and analyze your audio entirely in your browser with the Web Audio API. Nothing is sent to a server, and the file never leaves your device.",
  },
  {
    q: "Do I need an account, and is it free?",
    a: "No account is needed. Conversion, key detection, tempo detection and PNG export are all free to use directly on the tool pages.",
  },
];

export default function HomePage() {
  return (
    <>
      <Header />
      <main className="flex-grow flex flex-col max-w-[1280px] mx-auto w-full px-4 md:px-16 py-12 gap-12">
        {/* Hero */}
        <section className="flex flex-col gap-4 max-w-3xl">
          <h1 className="text-4xl md:text-5xl font-bold text-on-surface tracking-tight">\            NotaBridge turns 简谱 numbered notation into sheet music you can read, print and share.
          </h1>
          <p className="text-lg text-on-surface-variant">\            Type numbered notation, pick a key and tempo, and instantly get standard staff
            notation with a side-by-side comparison — or drop in an audio file to find its key
            and tempo. Everything runs free in your browser, with no account required.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="/convert"
              className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-medium text-sm py-2 px-6 rounded-lg transition-colors inline-flex items-center gap-2"
            >
              Open the Converter
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </Link>
          </div>
        </section>

        {/* Tools */}
        <section className="flex flex-col gap-6">
          <h2 className="text-3xl font-semibold text-on-surface border-b border-[#E5E7EB] pb-3">
            What you can do with NotaBridge
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TOOLS.map((tool) => (
              <Link
                key={tool.href}
                href={tool.href}
                className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)] hover:border-[#2563EB] transition-colors group flex flex-col gap-3"
              >
                <h3 className="text-xl font-semibold text-on-surface group-hover:text-[#2563EB] transition-colors">
                  {tool.name}
                </h3>
                <p className="text-base text-on-surface-variant">{tool.body}</p>
              </Link>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section className="flex flex-col gap-6">
          <h2 className="text-3xl font-semibold text-on-surface border-b border-[#E5E7EB] pb-3">
            Frequently asked questions
          </h2>
          <div className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)] space-y-5">
            {FAQ.map((item) => (
              <div key={item.q}>
                <h3 className="text-lg font-semibold text-on-surface mb-1">{item.q}</h3>
                <p className="text-base text-on-surface-variant leading-relaxed">{item.a}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Closing CTA */}
        <section className="bg-white rounded-2xl p-8 border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)] flex flex-col items-center text-center gap-4">
          <h2 className="text-2xl md:text-3xl font-semibold text-on-surface">
            Ready to convert your first melody?
          </h2>
          <p className="text-base text-on-surface-variant max-w-2xl">
            Open the converter, paste a line of numbered notation, and see the sheet music appear
            as you type.
          </p>
          <Link
            href="/convert"
            className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-medium text-sm py-2 px-6 rounded-lg transition-colors inline-flex items-center gap-2"
          >
            Start converting
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </Link>
        </section>

        <p className="text-xs text-on-surface-variant">Last updated: 2026-12-12</p>
      </main>
      <Footer />
    </>
  );
}
