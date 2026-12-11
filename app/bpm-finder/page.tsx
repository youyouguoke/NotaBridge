import type { Metadata } from "next";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import TapTempo from "@/components/bpm/TapTempo";
import AudioBpm from "@/components/bpm/AudioBpm";

const siteUrl = "https://notabridge.app";
const title = "BPM Finder - Tap Tempo & Audio BPM Analyzer Online | NotaBridge";
const description =
  "Find the BPM of any song free: tap tempo with your space bar, or drop in an audio file and analyze its tempo right in your browser. Nothing is uploaded, with half/double speed readings and a confidence score.";

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: `${siteUrl}/bpm-finder`,
    languages: {
      "en": `${siteUrl}/bpm-finder`,
      "zh-CN": `${siteUrl}/zh/bpm-finder`,
      "x-default": `${siteUrl}/bpm-finder`,
    },
  },
  openGraph: {
    title,
    description,
    url: `${siteUrl}/bpm-finder`,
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
  name: "NotaBridge BPM Finder",
  url: `${siteUrl}/bpm-finder`,
  applicationCategory: "MultimediaApplication",
  operatingSystem: "Any (web browser)",
  description,
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  inLanguage: ["en", "zh-CN"],
};

export default function BpmFinderPage() {
  return (
    <>
      <Header />
      <main className="flex-grow flex flex-col max-w-[1280px] mx-auto w-full px-4 md:px-16 py-12 gap-12">
        <script
          id="jsonld-bpm-finder"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />

        {/* Hero */}
        <section className="flex flex-col gap-4 max-w-3xl">
          <h1 className="text-4xl md:text-5xl font-bold text-on-surface tracking-tight">
            BPM Finder — Tap Tempo &amp; Audio BPM Analyzer
          </h1>
          <p className="text-lg text-on-surface-variant">
            Find the tempo of any track in seconds. Tap along with the beat to measure BPM, or drop
            in an audio file and let your browser analyze it locally — nothing is ever uploaded to
            a server.
          </p>
        </section>

        {/* Tools */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <TapTempo locale="en" />
          <AudioBpm locale="en" />
        </section>

        {/* Guide */}
        <section className="flex flex-col gap-6">
          <h2 className="text-3xl font-semibold text-on-surface border-b border-[#E5E7EB] pb-3">
            How to read your BPM result
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                title: "What the number means",
                body: "BPM (beats per minute) tells you how many beats occur in one minute. 120 BPM means two beats every second — a steady, moderate pace common in pop and dance music.",
              },
              {
                title: "Half speed vs double speed",
                body: "Tempo is relative: a track measured at 140 BPM can also be felt at 70 BPM. If the reading feels too fast or too slow compared with what you hear, use the half-speed or double-speed reading instead. Most people find the “comfortable” value between 70 and 180 BPM.",
              },
              {
                title: "About the confidence score",
                body: "The analyzer rates how clear the beat pattern is. High confidence means a steady, obvious pulse. For low confidence results — live recordings, rubato passages, or very sparse arrangements — try tapping tempo manually for the most reliable answer.",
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

        {/* Tips */}
        <section className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)] flex flex-col gap-4">
          <h2 className="text-2xl font-semibold text-on-surface">Tips for accurate results</h2>
          <ul className="list-disc pl-5 flex flex-col gap-2 text-base text-on-surface-variant">
            <li>
              Tap tempo: keep tapping for at least 8–16 beats; the reading stabilizes as you
              continue and ignores pauses longer than a couple of seconds.
            </li>
            <li>
              Audio analysis: use a section of the song with clear drums or a steady
              accompaniment. The file is decoded and analyzed entirely in your browser and never
              leaves your device.
            </li>
            <li>
              Comparing songs? Same half/double-speed logic applies — pick whichever reading of
              the tempo family feels natural when you tap or nod along.
            </li>
          </ul>
        </section>
      </main>
      <Footer />
    </>
  );
}
