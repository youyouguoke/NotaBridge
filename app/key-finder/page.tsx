import type { Metadata } from "next";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import KeyFinder from "@/components/key-finder/KeyFinder";

const siteUrl = "https://notabridge.app";
const title = "Key Finder — Find the Key of Any Song Online | NotaBridge";
const description =
  "Find the key of any song free: drop in an audio file and detect its musical key, relative key, Camelot code and runner-up key right in your browser. Nothing is uploaded.";

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: `${siteUrl}/key-finder`,
    languages: {
      "en": `${siteUrl}/key-finder`,
      "zh-CN": `${siteUrl}/zh/key-finder`,
      "x-default": `${siteUrl}/key-finder`,
    },
  },
  openGraph: {
    title,
    description,
    url: `${siteUrl}/key-finder`,
    siteName: "NotaBridge",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "NotaBridge Key Finder",
  url: `${siteUrl}/key-finder`,
  applicationCategory: "MultimediaApplication",
  operatingSystem: "Any (web browser)",
  description,
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  inLanguage: ["en", "zh-CN"],
};

export default function KeyFinderPage() {
  return (
    <>
      <Header />
      <main className="flex-grow flex flex-col max-w-[1280px] mx-auto w-full px-4 md:px-16 py-12 gap-12">
        <script
          id="jsonld-key-finder"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />

        {/* Hero */}
        <section className="flex flex-col gap-4 max-w-3xl">
          <h1 className="text-4xl md:text-5xl font-bold text-on-surface tracking-tight">
            Key Finder — What Key Is This Song In?
          </h1>
          <p className="text-lg text-on-surface-variant">
            Drop in an audio file and your browser analyzes its chroma content locally to detect
            the most likely key — with the relative key, Camelot code and a runner-up guess.
            The file never leaves your device.
          </p>
        </section>

        {/* Tool */}
        <section>
          <KeyFinder locale="en" />
        </section>

        {/* Guide */}
        <section className="flex flex-col gap-6">
          <h2 className="text-3xl font-semibold text-on-surface border-b border-[#E5E7EB] pb-3">
            How to read your key result
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                title: "Relative key",
                body: "Every major key shares its notes with one minor key — its relative. C Major and A Minor use the same seven notes; they simply center on different tonics. That's why results are shown as pairs like “C Major / A Minor”, and why two analyses of the same track may legitimately disagree between the two.",
              },
              {
                title: "Camelot code",
                body: "The Camelot wheel numbers keys from 1 to 12 with a letter (A = minor, B = major). Adjacent codes mix cleanly, which makes Camelot the DJ shorthand for harmonic mixing: move ±1 on the wheel for a smooth transition, or jump to the same number's opposite letter for the relative key.",
              },
              {
                title: "About accuracy",
                body: "Key detection is a statistical guess from the song's pitch content. Heavy chromatic writing, modulations, or sparse recordings can lower confidence. Use the runner-up key and your own ear — if the analysis says G Major but the melody keeps pulling to B, trust what you hear.",
              },
              {
                title: "Key vs. pitch (cents)",
                body: "A key is a family of notes organized around a tonic; pitch is the exact tuning of one note, measured in cents (100 cents per semitone). A song can be perfectly in A Minor while its recording sits a few cents sharp of A440 — key and tuning are separate questions.",
              },
              {
                title: "How singers use key",
                body: "Singers change a song's key (transpose it) to fit their vocal range. Knowing the detected key tells you the starting point: if the original sits too high, transposing down 2–3 semitones usually keeps the chords playable while bringing the melody into a comfortable register.",
              },
              {
                title: "Major vs. minor",
                body: "Major keys tend to sound bright or resolved; minor keys tend to sound darker or wistful — but mood is not proof. The analyzer distinguishes them by which third scale degree the music emphasizes, not by how “sad” it feels.",
              },
            ].map((card) => (
              <div
                key={card.title}
                className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)] flex flex-col gap-3"
              >
                <h3 className="text-xl font-semibold text-on-surface">{card.title}</h3>
                <p className="text-base text-on-surface-variant">{card.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section className="flex flex-col gap-6">
          <h2 className="text-3xl font-semibold text-on-surface border-b border-[#E5E7EB] pb-3">
            Frequently asked questions
          </h2>
          <div className="flex flex-col gap-4">
            {[
              {
                q: "Is my audio file uploaded anywhere?",
                a: "No. The file is decoded and analyzed entirely in your browser with the Web Audio API. Nothing is sent to any server, and the file never leaves your device.",
              },
              {
                q: "Which file formats work?",
                a: "Anything your browser can decode — MP3, WAV, M4A/AAC, OGG and FLAC in most modern browsers. Very long tracks are analyzed from a sampled portion, which is enough to establish a key.",
              },
              {
                q: "What does the Camelot code mean?",
                a: "It's a numbering of all 24 keys on the Camelot wheel used for harmonic DJ mixing. Codes that are numerically adjacent (e.g. 8B and 8A, or 8B and 9B) are musically compatible for smooth transitions.",
              },
              {
                q: "Why does the result show a major and a minor key?",
                a: "They are relative keys: two keys sharing the same notes. The analyzer names the more probable one as the primary result and its relative alongside it.",
              },
              {
                q: "Can I trust the key for transposing a song?",
                a: "For well-produced pop, rock and electronic music, yes — treat the confidence label as a guide and sanity-check with your ear or an instrument. For highly chromatic jazz or orchestral music, expect lower confidence.",
              },
            ].map((item) => (
              <details
                key={item.q}
                className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)]"
              >
                <summary className="text-lg font-semibold text-on-surface cursor-pointer">
                  {item.q}
                </summary>
                <p className="text-base text-on-surface-variant mt-3">{item.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Related tools */}
        <section className="flex flex-col gap-4">
          <h2 className="text-2xl font-semibold text-on-surface">Related tools</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <a
              href="/bpm-finder"
              className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)] hover:border-primary transition-colors flex flex-col gap-2"
            >
              <h3 className="text-xl font-semibold text-primary">BPM Finder</h3>
              <p className="text-base text-on-surface-variant">
                Tap tempo or drop in the same audio file to get its tempo, half/double speed
                readings and a confidence score — also analyzed locally.
              </p>
            </a>
            <a
              href="/numbered-notation-to-staff-notation"
              className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)] hover:border-primary transition-colors flex flex-col gap-2"
            >
              <h3 className="text-xl font-semibold text-primary">Numbered Notation to Staff Notation</h3>
              <p className="text-base text-on-surface-variant">
                Understand how jianpu (numbered notation) converts into staff notation — pitch,
                octaves, rhythm and key signatures — with a worked example.
              </p>
            </a>
            <a
              href="/converter"
              className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)] hover:border-primary transition-colors flex flex-col gap-2"
            >
              <h3 className="text-xl font-semibold text-primary">Converter</h3>
              <p className="text-base text-on-surface-variant">
                Translate between key names, Camelot codes and notation so you can move from a
                detection result straight to playing or mixing.
              </p>
            </a>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
