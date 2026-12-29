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
        <section id="bpm-tools" className="grid grid-cols-1 lg:grid-cols-2 gap-6 scroll-mt-6">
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

        {/* Worked example: tap tempo a real, commercially usable track */}
        <section className="flex flex-col gap-4 max-w-3xl">
          <h2 className="text-3xl font-semibold text-on-surface border-b border-[#E5E7EB] pb-3">
            Worked example: tap tempo a real song to 120 BPM
          </h2>
          <p className="text-base text-on-surface-variant">
            The fastest way to find bpm of a song is to tap tempo along with it. Here is a real
            worked example using a track you are free to play and reuse: <em>Carefree</em> by
            Kevin MacLeod, published on incompetech.com and licensed under Creative Commons: By
            Attribution 4.0 — a royalty-free track you may use commercially with attribution.
          </p>
          <p className="text-base text-on-surface-variant">
            Play the track, then tap the space bar (or the Tap Tempo button above) in rhythm with
            the drums for 12–16 taps. The reading wobbles for the first few taps, then settles:
            for <em>Carefree</em> it stabilizes right around 120 BPM — a steady, moderate song
            tempo that is easy to feel. If your number lands near 60 or 240, you are feeling the
            half or double speed of the same beat; pick whichever reading matches how you
            naturally nod along.
          </p>
          <p className="text-xs text-on-surface-variant">
            Source attribution: “Carefree” — Kevin MacLeod (incompetech.com), licensed under
            Creative Commons: By Attribution 4.0.
          </p>
        </section>

        {/* Cross-check with the file analyzer */}
        <section className="flex flex-col gap-4 max-w-3xl">
          <h2 className="text-3xl font-semibold text-on-surface border-b border-[#E5E7EB] pb-3">
            Cross-check the same track with the file analyzer
          </h2>
          <p className="text-base text-on-surface-variant">
            Once tap tempo gives you a number, confirm it with the audio analyzer above — it works
            as a bpm analyzer entirely in your browser. Drop the same <em>Carefree</em> file into
            the analyzer and it reports a BPM value near 120 with high confidence, because the
            track has a clear, steady drum pulse. The half-speed reading (~60 BPM) is the same
            tempo family, which is exactly what the tap result predicted. When the tap result, the
            analyzer value, and the half/double-speed readings all agree, you can trust the song
            tempo; when they disagree, prefer the tap reading for rubato or sparse material.
          </p>
          <p className="text-base text-on-surface-variant">
            Prefer not to download anything? You can also detect bpm online by playing any
            clearly rhythmic track and tapping — both tools above run locally, so nothing you
            analyze ever leaves your device.
          </p>
        </section>

        {/* FAQ */}
        <section className="flex flex-col gap-4 max-w-3xl">
          <h2 className="text-3xl font-semibold text-on-surface border-b border-[#E5E7EB] pb-3">
            BPM Finder FAQ
          </h2>
          <div className="flex flex-col gap-4">
            {[
              {
                q: "How accurate is this BPM finder?",
                a: "For tracks with a steady beat, tap tempo and file analysis typically agree within 1–2 BPM after 12–16 taps. Accuracy drops for live recordings, rubato passages, or very sparse arrangements — in those cases your tapped reading is the most reliable answer.",
              },
              {
                q: "Does it work on a phone?",
                a: "Yes. Both tools run in any modern mobile browser. There is no space bar on mobile, so tap the Tap Tempo button itself in rhythm; audio files can be analyzed from your Files app or any file picker.",
              },
              {
                q: "Can I analyze long files?",
                a: "Yes, but you do not need the whole song — the analyzer decodes and processes the file locally, so very long recordings simply take longer to analyze. A 30–60 second excerpt with clear drums gives the same answer, faster.",
              },
              {
                q: "What about rubato or free-tempo music?",
                a: "Rubato and free-tempo performances have no single BPM by definition. The analyzer will report low confidence for these, and your taps will drift. Use the average as a rough practice tempo, or tap each phrase separately.",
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

        {/* Hand off the detected BPM to the metronome */}
        <section className="flex flex-col gap-4 max-w-3xl">
          <h2 className="text-3xl font-semibold text-on-surface border-b border-[#E5E7EB] pb-3">
            Take the BPM into the metronome
          </h2>
          <p className="text-base text-on-surface-variant">
            A number is only useful once you practice with it. Once you know the song tempo,
            carry it straight into NotaBridge&apos;s online metronome with a preset link. For our
            example track, open{" "}
            <a
              href="/metronome?bpm=120"
              className="text-primary font-medium hover:underline"
            >
              /metronome?bpm=120
            </a>{" "}
            — the metronome loads at 120 BPM, exactly what we measured, so you can start clicking
            along with <em>Carefree</em> immediately. For your own songs, just replace the value
            with the BPM you detected (for example <code>/metronome?bpm=95</code>), or nudge the
            slider once you are there.
          </p>
        </section>

        {/* Closing CTA */}
        <section className="flex flex-col gap-4 max-w-3xl">
          <h2 className="text-3xl font-semibold text-on-surface">Ready to measure your song?</h2>
          <p className="text-base text-on-surface-variant">
            Scroll back up, press play on your track, and tap tempo in the tool above — or drop a
            file in and let the analyzer detect bpm online. Your answer appears right below the
            tool.
          </p>
          <div>
            <a
              href="#bpm-tools"
              className="inline-block bg-[#2563EB] hover:bg-[#1D4ED8] active:bg-[#1D4ED8] text-white font-medium text-base px-6 py-3 rounded-lg transition-colors"
            >
              Back to the BPM tools
            </a>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
