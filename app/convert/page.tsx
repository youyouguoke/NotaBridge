import Link from "next/link";
import Converter from "@/components/music/Converter";
import Footer from "@/components/layout/Footer";
import JianpuRenderer from "@/components/music/JianpuRenderer";
import StaffRenderer from "@/components/music/StaffRenderer";
import { parseJianpuWithErrors } from "@/lib/music-engine/parser/parser";
import { ScoreAST } from "@/lib/music-engine/ast/types";

export const metadata = {
  title: "Converter | NotaBridge - Numbered Notation to Staff Notation",
  description: "Convert Jianpu / numbered notation into standard sheet music instantly. View numbered notation, staff notation, and side-by-side comparison. Staff → Numbered is coming soon.",
};

const TWINKLE_NOTATION =
  "1 1 5 5 | 6 6 5 - | 4 4 3 3 | 2 2 1 - | 5 5 4 4 | 3 3 2 - | 5 5 4 4 | 3 3 2 - | 1 1 5 5 | 6 6 5 - | 4 4 3 3 | 2 2 1 -";
const TWINKLE_LYRICS =
  "Twin kle twin kle lit tle star | How I won der what you are | Up a bove the world so high | Like a dia mond in the sky | Twin kle twin kle lit tle star | How I won der what you are | Twin kle twin kle lit tle star | How I won der what you are | Twin kle twin kle lit tle star | How I won der what you are | Twin kle twin kle lit tle star | How I won der what you are";

function twinkleScore(): ScoreAST {
  const result = parseJianpuWithErrors(TWINKLE_NOTATION, {
    metadata: { title: "Twinkle Twinkle Little Star" },
    keySignature: { tonic: "C", mode: "major" },
    timeSignature: { numerator: 4, denominator: 4 },
    tempo: 72,
    lyrics: TWINKLE_LYRICS,
  });
  if (result.success) return result.score;
  return {
    metadata: { title: "Twinkle Twinkle Little Star" },
    keySignature: { tonic: "C", mode: "major" },
    timeSignature: { numerator: 4, denominator: 4 },
    tempo: 72,
    measures: [],
  };
}

const CHEAT_SHEET = [
  { symbol: "1 - 7", desc: "Notes" },
  { symbol: "1_", desc: "Eighth note" },
  { symbol: "1__", desc: "Sixteenth note" },
  { symbol: "1-", desc: "Half note" },
  { symbol: "1--", desc: "Whole note" },
  { symbol: "0", desc: "Rest" },
  { symbol: "1'", desc: "High octave" },
  { symbol: "1,", desc: "Low octave" },
  { symbol: "1.", desc: "Dotted note" },
  { symbol: "|", desc: "Bar line" },
];

const STEPS = [
  {
    title: "1. Enter your numbered notation",
    body: "Type digits 1–7 for the notes, one beat per token. Use | to mark bar lines, _ for eighth notes, - to extend a note. The tool parses your input as you type — no submit button needed.",
  },
  {
    title: "2. Pick key, time and tempo",
    body: "Choose the key (C, G, D, F, Bb), the time signature (4/4, 3/4, 2/4, 6/8) and a tempo. Jianpu assumes a movable-do scale; the key you pick places note 1 on that tonic, so 1 = C in C major, 1 = G in G major, and so on.",
  },
  {
    title: "3. Read, compare and export",
    body: "Switch between the Numbered, Staff and Compare tabs to see both notations for the same music. Hover a note to match it across views, then export a PNG from either renderer when you are happy with the result.",
  },
];

const FAQ = [
  {
    q: "Is the converter free to use?",
    a: "Yes. Converting numbered notation to staff notation, switching views, and exporting PNG images are all free on this page, with no account required.",
  },
  {
    q: "Which notation symbols does the tool understand?",
    a: "Digits 1–7 for notes, 0 for rests, _ and __ for eighth and sixteenth notes, - to hold a note, . for dotted notes, ' and , for the octave above and below, and | for bar lines. The full list is in the cheat sheet above and in the collapsible Syntax Guide inside the tool.",
  },
  {
    q: "How does the key signature affect my input?",
    a: "Numbered notation is scale-degree based. With C major selected, 1 sounds as C; with G major, the same numbers sound a perfect fifth higher as G-based pitches. Pick the key that matches how you sing or play the piece.",
  },
  {
    q: "Can I add lyrics to the score?",
    a: "Yes. Type syllables separated by spaces in the lyrics box, one syllable per note, and use | between measures just like the notation. The syllables appear under the notes in both views.",
  },
  {
    q: "Does it convert staff notation back to numbered notation?",
    a: "Not yet. Numbered → Staff is fully working today; Staff → Numbered is on the roadmap. If you need the reverse direction, join the waitlist from the home page and we will notify you when it ships.",
  },
];

export default function ConvertPage() {
  const score = twinkleScore();

  return (
    <>
      <Converter locale="en" />
      <main className="max-w-[1280px] mx-auto w-full px-4 md:px-16 pb-16 space-y-12">
        <section className="space-y-6">
          <h2 className="text-2xl font-semibold text-on-surface">How to convert numbered notation in 3 steps</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {STEPS.map((step) => (
              <div key={step.title} className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-sm">
                <h3 className="text-lg font-semibold text-on-surface mb-2">{step.title}</h3>
                <p className="text-base text-on-surface-variant leading-relaxed">{step.body}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-semibold text-on-surface">Real example: Twinkle Twinkle Little Star</h2>
          <p className="text-base text-on-surface-variant leading-relaxed">
            Below is the full first verse of Twinkle Twinkle Little Star in C major, 4/4, tempo 72 — exactly what you get if you paste this input into the tool above.
          </p>
          <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-sm space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-on-surface mb-2">Input: numbered notation (Jianpu)</h3>
              <pre className="bg-surface-container-lowest border border-outline-variant/40 rounded-lg p-4 font-mono text-sm whitespace-pre-wrap break-words">{TWINKLE_NOTATION}</pre>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-on-surface mb-2">Rendered staff notation (output)</h3>
              <div className="flex justify-center">
                <StaffRenderer score={score} />
              </div>
            </div>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-semibold text-on-surface">Notation cheat sheet</h2>
          <p className="text-base text-on-surface-variant leading-relaxed">
            Every symbol the converter understands, in one table. Want a deeper walkthrough of how
            each jianpu symbol becomes a note on the staff? Read our guide to{" "}
            <Link href="/numbered-notation-to-staff-notation" className="text-primary hover:underline">
              numbered notation to staff notation
            </Link>
            . For the meaning of each individual mark, see the{" "}
            <Link href="/numbered-notation-symbols" className="text-primary hover:underline">
              Numbered Notation symbols reference table
            </Link>
            .
          </p>
          <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-sm">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 text-sm">
              {CHEAT_SHEET.map((row) => (
                <div
                  key={row.symbol}
                  className="flex items-center justify-between bg-surface-container-lowest rounded px-3 py-2 border border-outline-variant/30"
                >
                  <code className="font-mono text-on-surface font-semibold">{row.symbol}</code>
                  <span className="text-on-surface-variant text-xs">{row.desc}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-semibold text-on-surface">Frequently asked questions</h2>
          <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-sm space-y-5">
            {FAQ.map((item) => (
              <div key={item.q}>
                <h3 className="text-lg font-semibold text-on-surface mb-1">{item.q}</h3>
                <p className="text-base text-on-surface-variant leading-relaxed">{item.a}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-semibold text-on-surface">Explore more</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Link
              href="/compare"
              className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-sm hover:border-[#2563EB] transition-colors group flex flex-col gap-2"
            >
              <h3 className="text-lg font-semibold text-on-surface group-hover:text-[#2563EB] transition-colors">Compare Library</h3>
              <p className="text-base text-on-surface-variant leading-relaxed">
                Browse real songs with numbered notation and staff notation side by side — a great way to see the converter&apos;s output in context.
              </p>
            </Link>
            <Link
              href="/learn"
              className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-sm hover:border-[#2563EB] transition-colors group flex flex-col gap-2"
            >
              <h3 className="text-lg font-semibold text-on-surface group-hover:text-[#2563EB] transition-colors">Learn</h3>
              <p className="text-base text-on-surface-variant leading-relaxed">
                Free lessons on jianpu and staff notation: pitch, octaves, rhythm and key signatures, with worked examples.
              </p>
            </Link>
          </div>
        </section>

        <p className="text-xs text-on-surface-variant">Last updated: 2026-12-12</p>
      </main>
      <Footer />
    </>
  );
}
