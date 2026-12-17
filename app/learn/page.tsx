import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import Link from "next/link";
import { LEARN_SONGS_EN } from "@/lib/learn-songs-en";

export const metadata = {
  title: "How to Read Numbered Notation: Jianpu for Beginners | NotaBridge",
  description:
    "Numbered notation basics in six steps: decode a line of jianpu in 30 seconds, pick a learning route, practice graded songs easy to hard, convert them yourself, and build rhythm and pitch daily.",
};

function ArrowIcon() {
  return (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
    </svg>
  );
}

const SYMBOL_ROWS = [
  { symbol: "1–7", desc: "The seven scale degrees (movable do)" },
  { symbol: "1_ / 1__", desc: "Eighth / sixteenth note (duration underline)" },
  { symbol: "1- / 1--", desc: "Half / whole note (held beat)" },
  { symbol: "1'", desc: "Octave dot above — one octave higher" },
  { symbol: "1,", desc: "Octave dot below — one octave lower" },
  { symbol: "0", desc: "Rest" },
];

const FAQ = [
  {
    q: "Do I need to read staff notation to learn jianpu?",
    a: "No. Numbered notation is a complete system on its own — digits for pitch, underscores for duration, dots for octaves. Start with the digits-only route above, and only add the staff later if you want to play from classical scores.",
  },
  {
    q: "How long does it take to read a simple line of jianpu?",
    a: "With the 30-second method — digits first, then underlines, then octave dots — a beginner can decode a four-bar phrase like Twinkle Twinkle in the first sitting. Paste the same line into the converter and the staff rendering confirms you read it correctly.",
  },
  {
    q: "Which song should I practice first?",
    a: "Ode to Joy. It uses only the digits 1–5 and plain quarter notes, so it parses with zero surprises. The song list above is ordered easy to hard — move down only when the current one converts cleanly and you can hum it from the digits.",
  },
];

export default function LearnPage() {
  return (
    <>
      <Header />
      <main className="flex-grow max-w-[1280px] mx-auto w-full px-4 md:px-16 py-12">
        <div className="flex flex-col gap-4 mb-10">
          <h1 className="text-3xl font-semibold text-on-surface">Jianpu for beginners: your numbered notation route</h1>
          <p className="text-lg text-on-surface-variant">
            Six short sections take you from seeing your first line of numbered notation to converting and exporting
            your own scores. Everything here is free, copy-ready, and checked against the NotaBridge converter — start
            wherever you are, or simply read top to bottom.
          </p>
        </div>

        <div className="flex flex-col gap-8">
          {/* Section 1 */}
          <section id="read-a-line" className="bg-white rounded-2xl p-6 md:p-8 border border-[#E5E7EB] shadow-sm flex flex-col gap-4">
            <h2 className="text-2xl font-semibold text-on-surface">1. Read a line of numbered notation in 30 seconds</h2>
            <p className="text-base text-on-surface-variant leading-relaxed">
              These numbered notation basics cover everything on a beginner page of jianpu. A line like{" "}
              <code className="font-mono">1 1 5 5 | 6 6 5 - |</code> is read in three passes: first the digits — each
              one is a scale degree, so in C major 1 is C and 5 is G; then the duration marks — a plain digit is one
              beat, an underline halves it (<code className="font-mono">5_</code> is an eighth note) and a dash holds
              an extra beat (<code className="font-mono">5 -</code> is two); finally the octave dots — a dot above the
              number (<code className="font-mono">1'</code>) raises it one octave, a dot below (<code className="font-mono">1,</code>) lowers it.
              The vertical bar <code className="font-mono">|</code> is just a bar line and takes no time itself.
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-sm">
              {SYMBOL_ROWS.map((row) => (
                <div
                  key={row.symbol}
                  className="flex items-center justify-between bg-surface-container-lowest rounded px-3 py-2 border border-outline-variant/30"
                >
                  <code className="font-mono text-on-surface font-semibold">{row.symbol}</code>
                  <span className="text-on-surface-variant text-xs">{row.desc}</span>
                </div>
              ))}
            </div>
            <Link href="/numbered-notation-symbols" className="text-sm font-medium text-primary inline-flex items-center gap-1">
              Full symbol-by-symbol reference
              <ArrowIcon />
            </Link>
          </section>

          {/* Section 2 */}
          <section id="learning-routes" className="bg-white rounded-2xl p-6 md:p-8 border border-[#E5E7EB] shadow-sm flex flex-col gap-4">
            <h2 className="text-2xl font-semibold text-on-surface">2. Pick one of two learning routes</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-surface-container-lowest rounded-xl border border-outline-variant/40 p-5 flex flex-col gap-2">
                <h3 className="text-lg font-semibold text-on-surface">Route A — digits only</h3>
                <p className="text-base text-on-surface-variant leading-relaxed">
                  Stay entirely in jianpu: learn the digits, the underlines and the octave dots, then practice with the
                  graded songs below. Fastest path if you want to sing or play pop and folk melodies from songbooks.
                </p>
                <Link href="/learn/jianpu" className="text-sm font-medium text-primary inline-flex items-center gap-1 mt-auto">
                  Start with what jianpu is
                  <ArrowIcon />
                </Link>
              </div>
              <div className="bg-surface-container-lowest rounded-xl border border-outline-variant/40 p-5 flex flex-col gap-2">
                <h3 className="text-lg font-semibold text-on-surface">Route B — digits with staff side by side</h3>
                <p className="text-base text-on-surface-variant leading-relaxed">
                  Learn the same digits while the converter renders the staff underneath, so every note you read is
                  shown in both systems at once. Better if you will eventually read classical scores or play an
                  instrument from standard sheet music.
                </p>
                <Link
                  href="/learn/numbered-vs-staff"
                  className="text-sm font-medium text-primary inline-flex items-center gap-1 mt-auto"
                >
                  Compare jianpu with staff notation
                  <ArrowIcon />
                </Link>
              </div>
            </div>
          </section>

          {/* Section 3 */}
          <section id="practice-songs" className="bg-white rounded-2xl p-6 md:p-8 border border-[#E5E7EB] shadow-sm flex flex-col gap-4">
            <h2 className="text-2xl font-semibold text-on-surface">3. Practice songs, ordered easy to hard</h2>
            <p className="text-base text-on-surface-variant leading-relaxed">
              Five public-domain pieces from the compare library, sorted by difficulty. Each block below is exactly what
              you paste into the converter — including its key and meter.
            </p>
            <div className="flex flex-col gap-4">
              {LEARN_SONGS_EN.map((song) => (
                <div
                  key={song.sourceSlug}
                  className="bg-surface-container-lowest rounded-xl border border-outline-variant/40 p-5 flex flex-col gap-3"
                >
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-xs font-semibold uppercase tracking-wide text-white bg-[#2563EB] rounded-full px-3 py-1">
                      {song.difficultyLabel}
                    </span>
                    <h3 className="text-lg font-semibold text-on-surface">{song.title}</h3>
                    <span className="text-xs text-on-surface-variant">
                      {song.key} major · {song.time} · tempo {song.tempo}
                    </span>
                  </div>
                  <p className="text-sm text-on-surface-variant">{song.hint}</p>
                  <pre className="bg-surface-container-lowest border border-outline-variant/40 rounded-lg p-4 font-mono text-sm whitespace-pre-wrap break-words">
                    {song.notation}
                  </pre>
                  <Link
                    href={`/compare/${song.sourceSlug}`}
                    className="text-sm font-medium text-primary inline-flex items-center gap-1"
                  >
                    Open the full score
                    <ArrowIcon />
                  </Link>
                </div>
              ))}
            </div>
          </section>

          {/* Section 4 */}
          <section id="hands-on" className="bg-white rounded-2xl p-6 md:p-8 border border-[#E5E7EB] shadow-sm flex flex-col gap-4">
            <h2 className="text-2xl font-semibold text-on-surface">4. Hands-on: convert a score yourself</h2>
            <ol className="list-decimal pl-5 space-y-2 text-base text-on-surface-variant leading-relaxed">
              <li>
                Copy any notation block from section 3 above, then{" "}
                <Link href="/convert" className="text-primary hover:underline font-medium">
                  open the converter
                </Link>{" "}
                and paste it into the input box — the score renders as you type.
              </li>
              <li>
                Change the key signature (C, G, D, F or Bb) and the time signature (4/4, 3/4, 2/4 or 6/8): the digits
                stay the same, only the staff moves — that is movable-do in action.
              </li>
              <li>
                Switch to the Compare tab and hover a note: its twin highlights in the other notation, so you can see
                how each digit lands on a line or space of the staff.
              </li>
              <li>
                When the sheet looks right, download the PNG of either view — numbered, staff, or both — free, no
                account needed.
              </li>
            </ol>
            <Link
              href="/convert"
              className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-medium text-sm py-2 px-6 rounded-lg transition-colors inline-flex items-center gap-2 w-fit"
            >
              Open the numbered notation converter
              <ArrowIcon />
            </Link>
          </section>

          {/* Section 5 */}
          <section id="rhythm-pitch" className="bg-white rounded-2xl p-6 md:p-8 border border-[#E5E7EB] shadow-sm flex flex-col gap-4">
            <h2 className="text-2xl font-semibold text-on-surface">5. Daily rhythm and pitch practice</h2>
            <p className="text-base text-on-surface-variant leading-relaxed">
              Reading the digits is half the skill; keeping steady time and singing in tune is the other half. Ten
              minutes a day with these two tools fixes most beginner problems:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-surface-container-lowest rounded-xl border border-outline-variant/40 p-5 flex flex-col gap-2">
                <h3 className="text-lg font-semibold text-on-surface">Metronome</h3>
                <p className="text-base text-on-surface-variant leading-relaxed">
                  Clap or hum the graded songs at 80 BPM with the metronome clicking quarter notes, then speed up.
                  Eighth-note passages (Two Tigers, Jasmine Flower) feel natural once the pulse is steady.
                </p>
                <Link href="/metronome" className="text-sm font-medium text-primary inline-flex items-center gap-1 mt-auto">
                  Open the online metronome
                  <ArrowIcon />
                </Link>
              </div>
              <div className="bg-surface-container-lowest rounded-xl border border-outline-variant/40 p-5 flex flex-col gap-2">
                <h3 className="text-lg font-semibold text-on-surface">Tuner</h3>
                <p className="text-base text-on-surface-variant leading-relaxed">
                  Sing or play 1 (the tonic) and check it with the tuner&apos;s microphone pitch detection, then walk
                  up the scale 1–7 and watch each degree settle. For singers and string players alike.
                </p>
                <Link href="/tuner" className="text-sm font-medium text-primary inline-flex items-center gap-1 mt-auto">
                  Open the tuner
                  <ArrowIcon />
                </Link>
              </div>
            </div>
          </section>

          {/* Section 6 */}
          <section id="faq" className="bg-white rounded-2xl p-6 md:p-8 border border-[#E5E7EB] shadow-sm flex flex-col gap-4">
            <h2 className="text-2xl font-semibold text-on-surface">6. Three questions every jianpu beginner asks</h2>
            <div className="space-y-5">
              {FAQ.map((item) => (
                <div key={item.q}>
                  <h3 className="text-lg font-semibold text-on-surface mb-1">{item.q}</h3>
                  <p className="text-base text-on-surface-variant leading-relaxed">{item.a}</p>
                </div>
              ))}
            </div>
            <Link
              href="/learn/reading-jianpu-symbols"
              className="text-sm font-medium text-primary inline-flex items-center gap-1"
            >
              Read a real phrase symbol by symbol
              <ArrowIcon />
            </Link>
          </section>

          <section className="bg-white rounded-2xl p-8 border border-[#E5E7EB] shadow-sm flex flex-col items-center text-center gap-4">
            <h2 className="text-2xl font-semibold text-on-surface">Keep the converter open while you practice</h2>
            <p className="text-base text-on-surface-variant max-w-2xl">
              Every example on this page parses in the converter — paste, adjust the key and meter, compare the two
              notations, and export a PNG when it looks right.
            </p>
            <Link
              href="/convert"
              className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-medium text-sm py-2 px-6 rounded-lg transition-colors inline-flex items-center gap-2"
            >
              Open the converter
              <ArrowIcon />
            </Link>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
