import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import Tuner from "@/components/tuner/Tuner";

const siteUrl = "https://notabridge.app";

export const metadata: Metadata = {
  title: "Guitar Tuner Online — Free Chromatic Tuner for Guitar & Bass | NotaBridge",
  description:
    "Free online guitar tuner: use your microphone to tune guitar or bass in your browser. Standard E, Drop D, Half Step Down, Open G, DADGAD and bass tunings, real-time pitch and cents deviation. Nothing is uploaded.",
  alternates: {
    canonical: `${siteUrl}/tuner`,
    languages: { "en": `${siteUrl}/tuner`, "zh-CN": `${siteUrl}/zh/tuner`, "x-default": `${siteUrl}/tuner` },
  },
};

const FEATURES = [
  {
    title: "Real-time pitch detection",
    body: "Your microphone signal is analyzed frame-by-frame with an autocorrelation algorithm, so the detected note and cents deviation update in real time as you play an open string.",
  },
  {
    title: "Cents deviation display",
    body: "A needle gauge shows whether you are flat or sharp relative to the target string, with a clear “in tune” signal once you are within ±5 cents.",
  },
  {
    title: "Common guitar and bass tunings",
    body: "Pick Standard E, Drop D, Half Step Down, Open G, DADGAD or 4-string bass EADG. Select the string you are tuning and the tool targets exactly that pitch.",
  },
  {
    title: "100% local and private",
    body: "All pitch detection happens in your browser with the Web Audio API. Your microphone audio is never recorded, stored or uploaded to any server.",
  },
];

const FAQ = [
  {
    q: "Is this online guitar tuner really free?",
    a: "Yes. NotaBridge's tuner is completely free, has no ads inside the tool, and requires no sign-up. Tuning runs entirely in your browser.",
  },
  {
    q: "Does my audio get uploaded anywhere?",
    a: "No. The microphone stream is processed locally with the Web Audio API and autocorrelation pitch detection. Nothing is recorded, stored or sent to a server.",
  },
  {
    q: "Which tunings are supported?",
    a: "Guitar: Standard E (E A D G B E), Drop D, Half Step Down (Eb), Open G and DADGAD; plus 4-string bass EADG. More tunings can be added on request.",
  },
  {
    q: "The tuner can't hear my guitar — what should I check?",
    a: "Make sure microphone access is allowed for this site, tune in a quiet room, and play single open strings firmly and let them ring. Avoid strumming chords while tuning; the detector is built for a single pitch at a time.",
  },
  {
    q: "What does 'cents' mean?",
    a: "A cent is 1/100 of a semitone. If the display shows −15 cents, your string is slightly flat and needs tightening; +15 cents means slightly sharp and needs loosening. Within ±5 cents is generally considered in tune.",
  },
];

export default function TunerPage() {
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <>
      <Header />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <main className="flex-grow flex flex-col max-w-[1280px] mx-auto w-full px-4 md:px-16 py-12 gap-12">
        {/* Hero */}
        <section className="flex flex-col gap-4 max-w-3xl">
          <h1 className="text-4xl md:text-5xl font-bold text-on-surface tracking-tight">
            Guitar Tuner Online — Tune by Ear, Right in Your Browser
          </h1>
          <p className="text-lg text-on-surface-variant">
            A free online tuner for guitar and bass. Enable your microphone, play an open string,
            and see the detected note, target pitch and cents deviation in real time — with
            Standard E, Drop D, Half Step Down, Open G, DADGAD and bass tunings. Everything runs
            locally; your audio never leaves your device.
          </p>
        </section>

        {/* Tool */}
        <section>
          <Tuner />
        </section>

        {/* How to use */}
        <section className="flex flex-col gap-6">
          <h2 className="text-3xl font-semibold text-on-surface border-b border-[#E5E7EB] pb-3">
            How to tune your guitar online
          </h2>
          <ol className="grid grid-cols-1 md:grid-cols-2 gap-6 list-none">
            {[
              "Click “Enable microphone” and allow access when your browser asks. The stream stays on your device.",
              "Choose your tuning (Standard E by default) and tap the string you want to tune.",
              "Play that open string and let it ring. The display shows the detected note and how far off it is.",
              "Tighten to raise the pitch if you are flat (− cents), loosen if you are sharp (+ cents), until you see “In tune”.",
            ].map((step, i) => (
              <li
                key={i}
                className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)] flex gap-4"
              >
                <span className="text-2xl font-bold text-primary shrink-0">{i + 1}</span>
                <p className="text-base text-on-surface-variant">{step}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Features */}
        <section className="flex flex-col gap-6">
          <h2 className="text-3xl font-semibold text-on-surface border-b border-[#E5E7EB] pb-3">
            How the online tuner works
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {FEATURES.map((card) => (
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
            {FAQ.map((item) => (
              <details
                key={item.q}
                className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)]"
              >
                <summary className="text-lg font-semibold text-on-surface cursor-pointer">{item.q}</summary>
                <p className="text-base text-on-surface-variant mt-3">{item.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Related tools */}
        <section className="flex flex-col gap-4">
          <h2 className="text-2xl font-semibold text-on-surface">Related tools</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { href: "/convert", title: "Converter", body: "Turn jianpu numbered notation into staff notation instantly, right in your browser." },
              { href: "/bpm-finder", title: "BPM Finder", body: "Find the tempo of any track with tap tempo or local audio analysis." },
              { href: "/key-finder", title: "Key Finder", body: "Detect a song's key, relative key and Camelot code — analyzed locally." },
              { href: "/chord-finder", title: "Chord Finder", body: "Extract the full chord progression of an audio file with confidence scores." },
            ].map((t) => (
              <Link
                key={t.href}
                href={t.href}
                className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)] hover:border-primary transition-colors flex flex-col gap-2"
              >
                <h3 className="text-xl font-semibold text-primary">{t.title}</h3>
                <p className="text-base text-on-surface-variant">{t.body}</p>
              </Link>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
