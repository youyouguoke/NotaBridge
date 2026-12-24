import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import Metronome from "@/components/metronome/Metronome";

const siteUrl = "https://notabridge.app";
const title = "Free Online Metronome - Tap Tempo & Accurate Click | NotaBridge";
const description =
  "A free online metronome that runs entirely in your browser: tap tempo, 2/4 to 7/8 time signatures, accented downbeat click and visual beat flash. Nothing to install, nothing uploaded.";

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: `${siteUrl}/metronome`,
    languages: {
      "en": `${siteUrl}/metronome`,
      "zh-CN": `${siteUrl}/zh/metronome`,
      "x-default": `${siteUrl}/metronome`,
    },
  },
  openGraph: {
    title,
    description,
    url: `${siteUrl}/metronome`,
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
  "@graph": [
    {
      "@type": "WebApplication",
      name: "NotaBridge Online Metronome",
      url: `${siteUrl}/metronome`,
      applicationCategory: "MultimediaApplication",
      operatingSystem: "Any (web browser)",
      description,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      inLanguage: ["en", "zh-CN"],
    },
    {
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: "What is a metronome and why should I practice with one?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "A metronome produces a steady click at a chosen tempo (measured in BPM, beats per minute). Practicing with one trains your internal sense of timing so your playing stays even when you perform without it.",
          },
        },
        {
          "@type": "Question",
          name: "How do I find the tempo of a song with tap tempo?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Play the song, tap the Tap Tempo button (or press Space) in time with the beat for 8–16 taps, and the metronome will average your taps into a BPM reading that you can then practice against.",
          },
        },
        {
          "@type": "Question",
          name: "What do time signatures like 4/4, 3/4 and 6/8 mean?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "The top number is how many beats occur per measure and the bottom number is the note value that gets one beat. 4/4 means four quarter-note beats per measure; 6/8 means six eighth-note beats, usually felt in two groups of three.",
          },
        },
        {
          "@type": "Question",
          name: "Why is the first beat of each measure accented?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "The accented (higher-pitched) click marks the downbeat so you always know where the measure begins, which makes it easier to follow longer phrases and to hear when you rush or drag.",
          },
        },
        {
          "@type": "Question",
          name: "Is 120 BPM fast?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "120 BPM sits at the bottom of the allegro range (roughly 120–156 BPM), so it feels lively but manageable. Many pop songs and Ode to Joy work well at 120 BPM; whether it feels fast also depends on the time signature and the note values you play per beat.",
          },
        },
        {
          "@type": "Question",
          name: "What is BPM?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "BPM stands for beats per minute — the number of steady clicks a metronome plays in one minute. It is the standard unit for practice tempo and for tempo markings such as andante (about 76–108 BPM) and allegro (about 120–156 BPM).",
          },
        },
        {
          "@type": "Question",
          name: "Does this metronome upload any data?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "No. The click sound is generated locally with the Web Audio API and tap tempo is computed in your browser. Nothing is recorded or uploaded to a server.",
          },
        },
      ],
    },
  ],
};

const relatedTools = [
  { href: "/convert", label: "Numbered → Staff Notation Converter", zhLabel: "简谱转五线谱" },
  { href: "/bpm-finder", label: "BPM Finder", zhLabel: "BPM 测速" },
  { href: "/key-finder", label: "Key Finder", zhLabel: "调性查找" },
  { href: "/chord-finder", label: "Chord Finder", zhLabel: "和弦识别" },
];

export default function MetronomePage() {
  return (
    <>
      <Header />
      <main className="flex-grow flex flex-col max-w-[1280px] mx-auto w-full px-4 md:px-16 py-12 gap-12">
        <script
          id="jsonld-metronome"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />

        {/* Hero */}
        <section className="flex flex-col gap-4 max-w-3xl">
          <h1 className="text-4xl md:text-5xl font-bold text-on-surface tracking-tight">
            Online Metronome — Free Tap Tempo &amp; Click Tracker
          </h1>
          <p className="text-lg text-on-surface-variant">
            A precise, always-available metronome in your browser. Tap tempo to match any song,
            choose your time signature, and practice with an accented click and a visual beat
            flash — with nothing to install and nothing uploaded.
          </p>
          <p className="text-base text-on-surface-variant">
            New to tempo markings? Use the Largo→Presto preset buttons in the tool below — one
            click sets the speed and time signature and previews the click.
          </p>
        </section>

        {/* Tool */}
        <section className="max-w-2xl w-full self-center">
          <Metronome locale="en" />
        </section>

        {/* Practice tempo examples */}
        <section className="flex flex-col gap-6">
          <h2 className="text-3xl font-semibold text-on-surface border-b border-[#E5E7EB] pb-3">
            Practice tempo examples you can try right now
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                title: "Ode to Joy — 120 BPM",
                body: "Set 4/4 and 120 BPM and play Beethoven's Ode to Joy. That is a classic allegro bpm: bright, singable, and comfortable for the melody's quarter-note beat.",
              },
              {
                title: "Scale warm-up — 60 BPM",
                body: "Start your practice tempo at 60 BPM with 4/4 and play one scale note per click. It feels slow, but evenness at 60 is what makes faster tempos possible later.",
              },
              {
                title: "6/8 swing — 90 BPM",
                body: "Switch the time signature to 6/8 and set about 90 BPM. Practice your 6/8 counting in two groups of three — ONE-two-three-FOUR-five-six — until the lilt is automatic.",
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

        {/* Getting started */}
        <section className="flex flex-col gap-4 max-w-3xl">
          <h2 className="text-3xl font-semibold text-on-surface border-b border-[#E5E7EB] pb-3">
            How to start practicing with a metronome
          </h2>
          <p className="text-base text-on-surface-variant">
            Start slow and steady: pick a tempo where you can play the passage perfectly three
            times in a row — for most pieces that is 60–80 BPM, inside the largo-to-andante
            tempo markings. Don't know the song's speed? Use tap tempo: play the track and tap
            along, and the metronome will read the BPM for you.
          </p>
          <p className="text-base text-on-surface-variant">
            Then step up gradually: once the passage is clean, add 5 BPM and repeat. Small +5 BPM
            rounds keep your practice tempo honest — you reach a fast allegro tempo by climbing,
            never by jumping. If you start rushing or dragging, drop back 10 BPM and rebuild.
          </p>
        </section>

        {/* How it works / features */}
        <section className="flex flex-col gap-6">
          <h2 className="text-3xl font-semibold text-on-surface border-b border-[#E5E7EB] pb-3">
            How this online metronome works
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                title: "Tap tempo",
                body: "Tap the button or press Space in rhythm with your music. The last several taps are averaged into a BPM reading, so the tempo follows you as you settle into the groove. Pauses longer than a couple of seconds are ignored automatically.",
              },
              {
                title: "Accented click & visual beat",
                body: "Each beat triggers a short synthesized click: the downbeat is a higher, louder tone so measures are easy to follow. The beat dots above flash in sync, and the downbeat glows green so you can practice with the sound off.",
              },
              {
                title: "Time signatures & tempo range",
                body: "Choose 2/4, 3/4, 4/4, 5/4, 6/8 or 7/8 to match what you are playing, and set any tempo from 30 to 300 BPM with the slider, the +/− buttons, or by typing a number.",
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
          <div className="flex flex-col gap-4 max-w-3xl">
            {[
              {
                q: "What is a metronome and why should I practice with one?",
                a: "A metronome produces a steady click at a chosen tempo (measured in BPM, beats per minute). Practicing with one trains your internal sense of timing so your playing stays even when you perform without it.",
              },
              {
                q: "How do I find the tempo of a song with tap tempo?",
                a: "Play the song, tap the Tap Tempo button (or press Space) in time with the beat for 8–16 taps, and the metronome will average your taps into a BPM reading that you can then practice against.",
              },
              {
                q: "What do time signatures like 4/4, 3/4 and 6/8 mean?",
                a: "The top number is how many beats occur per measure and the bottom number is the note value that gets one beat. 4/4 means four quarter-note beats per measure; 6/8 means six eighth-note beats, usually felt in two groups of three.",
              },
              {
                q: "Why is the first beat of each measure accented?",
                a: "The accented (higher-pitched) click marks the downbeat so you always know where the measure begins, which makes it easier to follow longer phrases and to hear when you rush or drag.",
              },
              {
                q: "Is 120 BPM fast?",
                a: "120 BPM sits at the bottom of the allegro bpm range (roughly 120–156 BPM), so it feels lively but manageable. Many pop songs and Ode to Joy work well at 120 BPM in 4/4; whether it feels fast also depends on the time signature and how many notes you play per click.",
              },
              {
                q: "What is BPM?",
                a: "BPM stands for beats per minute — the number of steady clicks a metronome plays in one minute. It is the standard unit for practice tempo and for tempo markings such as andante bpm (about 76–108 BPM) and allegro bpm (about 120–156 BPM).",
              },
              {
                q: "Does this metronome upload any data?",
                a: "No. The click sound is generated locally with the Web Audio API and tap tempo is computed in your browser. Nothing is recorded or uploaded to a server.",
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {relatedTools.map((tool) => (
              <Link
                key={tool.href}
                href={tool.href}
                className="bg-white rounded-2xl p-5 border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)] hover:border-[#2563EB]/60 hover:bg-[#eff4ff]/60 transition-colors flex flex-col gap-1"
              >
                <span className="text-lg font-semibold text-on-surface">{tool.label}</span>
                <span className="text-sm text-on-surface-variant">{tool.zhLabel}</span>
              </Link>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
