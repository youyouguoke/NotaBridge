import type { Metadata } from "next";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import KeyFinder from "@/components/key-finder/KeyFinder";

const siteUrl = "https://notabridge.app";
const title = "Keyfinder — Find the Key of a Song Online, Free | NotaBridge";
const description =
  "Upload an audio file, or find the key without audio from a pitch sequence. Free in your browser: musical key, relative key, Camelot code and a runner-up guess.";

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

        {/* No audio */}
        <section className="flex flex-col gap-6">
          <h2 className="text-3xl font-semibold text-on-surface border-b border-[#E5E7EB] pb-3">
            Keyfinder without an audio file
          </h2>
          <p className="text-base text-on-surface-variant leading-relaxed max-w-3xl">
            You can find the key without audio. Start from a pitch sequence you already have — a
            scale or a melody — count how much of the music sits on each pitch class, and read the
            tonic off the strongest share.
          </p>
          <div className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)] flex flex-col gap-4">
            <h3 className="text-xl font-semibold text-on-surface">
              Checkable example: C major scale tones C D E F G A B
            </h3>
            <p className="text-base text-on-surface-variant leading-relaxed">
              This tally is a passage that uses only the C major scale, C D E F G A B. Each figure
              is that pitch class as a share of 100. The five non-scale classes (C#, D#, F#, G#, A#)
              do not occur, so they are left out. Sort the seven shares: the tonic is strongest, the
              leading tone is next, and the subdominant is weakest.
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2 text-center">
              {[
                { pc: "C", role: "Tonic", share: "25" },
                { pc: "D", role: "Supertonic", share: "11" },
                { pc: "E", role: "Mediant", share: "14" },
                { pc: "F", role: "Subdominant", share: "6" },
                { pc: "G", role: "Dominant", share: "17" },
                { pc: "A", role: "Submediant", share: "8" },
                { pc: "B", role: "Leading tone", share: "19" },
              ].map((row) => (
                <div
                  key={row.pc}
                  className="bg-[#FAF7F2] rounded-lg border border-outline-variant/30 py-3 px-2 flex flex-col gap-1"
                >
                  <span className="text-lg font-semibold text-primary">{row.pc}</span>
                  <span className="text-xs text-on-surface-variant">{row.role}</span>
                  <span className="text-sm font-semibold text-on-surface tabular-nums">{row.share}%</span>
                </div>
              ))}
            </div>
            <ol className="list-decimal pl-5 flex flex-col gap-2 text-base text-on-surface-variant leading-relaxed">
              <li>List the pitch classes and their shares: C 25, D 11, E 14, F 6, G 17, A 8, B 19.</li>
              <li>Add them: 25 + 11 + 14 + 6 + 17 + 8 + 19 = 100, so the tally is complete.</li>
              <li>The strongest class is the tonic. C at 25% beats A at 8%, so the center is C major, not the relative key A minor (those two keys share C D E F G A B and differ only in which note is home).</li>
              <li>The leading tone sits a semitone under that tonic. B at 19% is the next strongest share.</li>
              <li>The subdominant is the weakest of the seven. F at 6% is smaller than A 8, D 11, E 14, G 17, B 19 and C 25.</li>
            </ol>
            <h3 className="text-xl font-semibold text-on-surface">
              The same scale as numbered notation
            </h3>
            <p className="text-base text-on-surface-variant leading-relaxed">
              Written in the songbook form the converter on this site uses, that C major scale is:
            </p>
            <pre className="bg-surface-container-lowest border border-outline-variant/40 rounded-lg p-4 font-mono text-sm whitespace-pre-wrap break-words">
              {`(1 = C) 4/4：1 2 3 4 | 5 6 7 1`}
            </pre>
            <p className="text-base text-on-surface-variant leading-relaxed">
              It can be pasted into /convert to see staff notation. Paste the number line{" "}
              <span className="font-mono">1 2 3 4 | 5 6 7 1</span>, keep 1 = C, and set the meter
              to 4/4. After you find the key,{" "}
              <a href="/convert" className="text-primary font-medium hover:underline">
                convert the numbered notation
              </a>{" "}
              and read the same melody on the staff.
            </p>
          </div>
        </section>

        {/* Keyfinder vs key finder music */}
        <section className="flex flex-col gap-4">
          <h2 className="text-3xl font-semibold text-on-surface border-b border-[#E5E7EB] pb-3">
            Keyfinder vs key finder music
          </h2>
          <div className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)] flex flex-col gap-3">
            <p className="text-base text-on-surface-variant leading-relaxed">
              Keyfinder and key finder music ask for the same answer: which key a piece of music is
              in. Keyfinder is the short form, used when someone wants the key name and nothing else.
              Key finder music is the longer form, usually from a listener who has a recording rather
              than a score and wants the key of that music.
            </p>
            <p className="text-base text-on-surface-variant leading-relaxed">
              Both requests land on this page. With a file, drop it into the tool above. Without a
              file, judge the key from a pitch sequence, as in the C major tally. For the longer
              walkthrough from chords to a key name, read{" "}
              <a href="/guide" className="text-primary font-medium hover:underline">
                how to find the key of a song online
              </a>
              .
            </p>
          </div>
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
