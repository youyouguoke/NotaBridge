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

const STRINGS = [
  { name: "6th string", note: "E2", freq: "82.4 Hz", hint: "The thickest, lowest string. It barely moves the needle at first — expect the reading to settle a second after you pluck it." },
  { name: "5th string", note: "A2", freq: "110.0 Hz", hint: "Same letter name as the reference A above, one octave down. If the display shows A3 you are on a neighboring string, not this one." },
  { name: "4th string", note: "D3", freq: "146.8 Hz", hint: "Shorten your attack: a heavy pluck on the D string often overshoots sharp. Pluck gently and let it ring." },
  { name: "3rd string", note: "G3", freq: "196.0 Hz", hint: "The middle of the instrument. If the tuner keeps jumping between G and D, another string is ringing sympathetically — mute the rest." },
  { name: "2nd string", note: "B3", freq: "246.9 Hz", hint: "Watch the octave digit: B2 means you hit the wrong string; B4 means the reading drifted sharp while the note decayed." },
  { name: "1st string", note: "E4", freq: "329.6 Hz", hint: "The thinnest string, an octave above the 6th. It goes out of tune fastest, so tune it last and re-check it first." },
];

const FAQ = [
  {
    q: "Why does the cents reading flicker between two values right after I pluck?",
    a: "An open string does not reach a steady pitch instantly. The attack transient contains overtones that the autocorrelation detector resolves differently for a fraction of a second. Wait about a second, read the display while the string sustains, and make your adjustment then — not during the attack.",
  },
  {
    q: "The needle says I'm in tune but the string still sounds off against a chord. Why?",
    a: "Single-string tuning is done string by string, so small errors accumulate across the six strings. Also, old or unevenly worn strings can intonate differently along the neck. Tune every string, then re-check the 1st and 6th; if the instrument still sounds off in the fretted positions, the issue is intonation, not the tuner.",
  },
  {
    q: "What counts as “close enough” on the cents gauge?",
    a: "The tool marks you as in tune within ±5 cents, which is tighter than most ears can distinguish on an open string. In a noisy room, aiming for within ±10 cents is a realistic target; recording sessions benefit from taking the time to land inside ±5.",
  },
  {
    q: "Can I tune an electric guitar without an amp, or an acoustic without a pickup?",
    a: "Yes. The tuner listens through your device's microphone, so no cable or pickup is involved. Just sit close to the mic, play one open string at a time, and keep the room quiet — the noise gate ignores signals below a certain volume.",
  },
  {
    q: "I selected Drop D — does the tuner retune the other strings too?",
    a: "Only the 6th string changes: Drop D lowers it from E2 to D2 while the other five keep their standard pitches. After tuning the low D, work through the remaining strings with the DADGAD-style string buttons, which now target the updated pitches.",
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
          <h1 className="text-4xl md:text-5xl font-bold text-on-surface tracking-tight">Tuner</h1>
          <p className="text-lg text-on-surface-variant">
            Turn on your microphone below and tune your guitar or bass right on this page. The
            tuner listens to each open string, names the pitch it hears, and shows how many cents
            you are away from the target — all detection happens locally in your browser.
          </p>
        </section>

        {/* Tool first */}
        <section>
          <Tuner />
        </section>

        {/* How this page listens */}
        <section className="flex flex-col gap-6">
          <h2 className="text-3xl font-semibold text-on-surface border-b border-[#E5E7EB] pb-3">
            How the tuner on this page hears your guitar
          </h2>
          <div className="flex flex-col gap-4 max-w-3xl text-base text-on-surface-variant">
            <p>
              When you press “Enable microphone”, the page receives a live stream from your
              device&apos;s mic and never records or sends it anywhere. Every animation frame, a
              2048-sample window of that stream is passed through a normalized
              square-difference autocorrelation — a pitch-detection method that finds the repeating
              period of the waveform itself, rather than guessing from a spectrum. That period
              gives the fundamental frequency in Hz.
            </p>
            <p>
              The frequency is then placed on the chromatic scale: the tuner names the nearest
              note (E2, A2, D3…) and computes a <strong>cents reading</strong>. One cent is a
              hundredth of a semitone, so the number under the note name is an extremely fine
              measure of “how flat or sharp”: −15 cents means tighten the string, +15 cents means
              loosen it, and inside ±5 cents the display shows a green “In tune” confirmation.
            </p>
            <p>
              A quiet-room floor of roughly −45 dB is all this needs; there is a silence gate so
              background hiss and string muting never move the needle. Choose your tuning at the
              top of the tool and the target pitch for the selected string changes with it.
            </p>
          </div>
        </section>

        {/* Real example */}
        <section className="flex flex-col gap-6">
          <h2 className="text-3xl font-semibold text-on-surface border-b border-[#E5E7EB] pb-3">
            Real example: what the screen shows for a reference A
          </h2>
          <div className="flex flex-col gap-4 max-w-3xl text-base text-on-surface-variant">
            <p>
              Suppose you select the 5th string (A2) in Standard tuning and play it perfectly: at
              concert pitch, A4 — the reference frequency the whole scale is built from — is
              exactly 440.0 Hz. The display would read <strong>A4</strong>, <strong>0 cents</strong>,
              with the needle dot resting dead center on the gauge and a green “In tune” line
              beneath. That is what a perfectly tuned reference A looks like.
            </p>
            <p>
              Real strings rarely land there. If the tuner instead shows “A4 +12 cents”, your
              string is vibrating about 445.9 Hz — twelve hundredths of a semitone above the
              target — and the needle sits slightly right of center in amber. Loosen the peg a
              fraction, watch the number fall through +7, +3, 0, and the confirmation appears.
              If it reads “A4 −18 cents” (around 434.6 Hz), tighten instead. When the octave digit
              looks wrong — say the display names A3 while you aimed at A2 — the mic heard a
              different string, so check which string button is selected before adjusting anything.
            </p>
          </div>
        </section>

        {/* Standard pitches + per-string instructions */}
        <section className="flex flex-col gap-6">
          <h2 className="text-3xl font-semibold text-on-surface border-b border-[#E5E7EB] pb-3">
            Standard pitches for all six strings, one at a time
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full max-w-3xl text-left border-collapse bg-white rounded-2xl border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)]">
              <thead>
                <tr className="border-b border-[#E5E7EB]">
                  <th className="px-4 py-3 text-sm font-semibold text-on-surface">String</th>
                  <th className="px-4 py-3 text-sm font-semibold text-on-surface">Target note</th>
                  <th className="px-4 py-3 text-sm font-semibold text-on-surface">Frequency</th>
                  <th className="px-4 py-3 text-sm font-semibold text-on-surface">Tuning tip</th>
                </tr>
              </thead>
              <tbody>
                {STRINGS.map((s) => (
                  <tr key={s.name} className="border-b border-[#E5E7EB] last:border-b-0">
                    <td className="px-4 py-3 text-sm text-on-surface font-medium">{s.name}</td>
                    <td className="px-4 py-3 text-sm text-primary font-semibold">{s.note}</td>
                    <td className="px-4 py-3 text-sm text-on-surface-variant tabular-nums">{s.freq}</td>
                    <td className="px-4 py-3 text-sm text-on-surface-variant">{s.hint}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="max-w-3xl text-base text-on-surface-variant">
            Tune from the 6th string up so the neck settles evenly. Standard tuning is the default;
            the tool also carries Drop D, Half Step Down, Open G, DADGAD and 4-string bass EADG,
            and the table above then applies to whichever string you are targeting.
          </p>
        </section>

        {/* Tuner-only FAQ */}
        <section className="flex flex-col gap-6">
          <h2 className="text-3xl font-semibold text-on-surface border-b border-[#E5E7EB] pb-3">
            Tuner questions, answered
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

        {/* Closing CTA */}
        <section className="bg-white rounded-2xl p-8 border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)] flex flex-col items-center text-center gap-4">
          <h2 className="text-2xl md:text-3xl font-semibold text-on-surface">In tune? Keep going.</h2>
          <p className="text-base text-on-surface-variant max-w-2xl">
            Once the six strings agree with the gauge, put the pitch to work: turn a line of
            numbered notation into sheet music in the converter, or lock in a steady tempo with
            the metronome.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              href="/convert"
              className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-medium text-sm py-2 px-6 rounded-lg transition-colors"
            >
              Open the converter
            </Link>
            <Link
              href="/metronome"
              className="border border-[#2563EB] text-[#2563EB] hover:bg-[#eff4ff] font-medium text-sm py-2 px-6 rounded-lg transition-colors"
            >
              Open the metronome
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
