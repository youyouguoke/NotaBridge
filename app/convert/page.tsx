import Link from "next/link";
import Converter from "@/components/music/Converter";
import Footer from "@/components/layout/Footer";
import AlignedStaffComparison from "@/components/music/AlignedStaffComparison";
import { Song } from "@/lib/songs";

export const metadata = {
  title: "Numbered Notation Converter | NotaBridge - Jianpu to Staff Notation",
  description: "Type numbered notation (jianpu) and get standard staff sheet music instantly. This page explains how the converter reads your input, octave dots, key signatures and a real worked example.",
  alternates: {
    canonical: "https://notabridge.app/convert",
  },
};

const TWINKLE_NOTATION =
  "1 1 5 5 | 6 6 5 - | 4 4 3 3 | 2 2 1 - | 5 5 4 4 | 3 3 2 - | 5 5 4 4 | 3 3 2 - | 1 1 5 5 | 6 6 5 - | 4 4 3 3 | 2 2 1 -";
const TWINKLE_LYRICS =
  "Twin kle twin kle | lit tle star | How I won der | what you are | Up a bove the | world so high | Like a dia mond | in the sky | Twin kle twin kle | lit tle star | How I won der | what you are";

// Song-shaped descriptor for the static example. AlignedStaffComparison —
// the /compare-validated pipeline — parses the notation itself and pins both
// the jianpu and staff SVGs to the same measured pixel width and the same
// jianpu-derived row groups, so the example renders exactly like the
// converter's Compare tab.
const TWINKLE_SONG = {
  id: "convert-twinkle-example",
  title: "Twinkle Twinkle Little Star",
  key: "C",
  time: "4/4",
  tempo: 72,
  notation: TWINKLE_NOTATION,
  lyrics: TWINKLE_LYRICS,
  measuresPerRow: 4,
} as unknown as Song;
// Same measured scoreWidth the converter Compare preview uses (~476px), so
// both example SVGs share one width and one row layout.
const EXAMPLE_WIDTH = 476;

const STEPS = [
  {
    title: "Paste the numbers",
    body: "Separate each beat with a space and put a | where the bar line falls. The input box parses continuously, so the score updates on every keystroke — there is nothing to submit.",
  },
  {
    title: "Set the key, meter and speed",
    body: "Numbered notation is movable-do: the key you pick decides which pitch 1 lands on. Choose C, G, D, F or Bb, a 4/4, 3/4, 2/4 or 6/8 meter, and a tempo number before you read the staff output.",
  },
  {
    title: "Read the result and save it",
    body: "The Numbered, Staff and Compare tabs show the same music in both systems, and hovering a note highlights its twin in the other notation. Either renderer can be downloaded as a PNG image when the sheet looks right.",
  },
];

const FAQ = [
  {
    q: "What exactly can I paste into the input box?",
    a: "Space-separated tokens of digits 1–7, with 0 for rests. Underscores after a number shorten it (1_ eighth, 1__ sixteenth), dashes extend it (1- half, 1-- whole), a dot after a number makes it dotted, ' raises the octave and , lowers it, and | draws a bar line. Anything the parser cannot read is listed in the red error box above the score so you can fix it.",
  },
  {
    q: "Why does my melody sound wrong after I change the key?",
    a: "The digits always mean scale degrees, not fixed pitches. Switching from C to G transposes the whole melody up a perfect fifth because 1 now means G. If you copy notation from a songbook, keep the 1 = X marking it shows and pick the matching key here.",
  },
  {
    q: "How do lyrics line up with the notes?",
    a: "Type one syllable per note, separated by spaces, and use | between measures the same way as the notation. The parser assigns syllables to notes in order and prints them under both renderers.",
  },
  {
    q: "Can I keep the two scores separately?",
    a: "Yes. The numbered view and the staff view each have their own download button, so you can export the jianpu PNG and the staff PNG as two files. In Compare view both download buttons are available at once.",
  },
  {
    q: "My input has a symbol the tool flags in red — what now?",
    a: "The error box names the token it could not parse. The symbols this tool accepts are exactly the ones documented on the symbols reference page linked below, so checking your input against that table usually resolves it in one pass.",
  },
];

export default function ConvertPage() {
  return (
    <>
      <Converter locale="en" />
      <p className="max-w-[1280px] mx-auto w-full px-4 md:px-16 pt-4 text-sm text-on-surface-variant">
        New to numbered notation?{' '}
        <Link
          href={`/learn?notation=${encodeURIComponent("1 1 5 5 | 6 6 5 - | 4 4 3 3 | 2 2 1 -")}`}
          prefetch={false}
          className="text-primary hover:underline font-medium"
        >
          Start the learning path
        </Link>{' '}
        — graded examples from easy to hard, each ready to paste straight into this converter.
      </p>
      <main className="max-w-[1280px] mx-auto w-full px-4 md:px-16 pb-16 space-y-12">
        <section className="space-y-6">
          <h2 className="text-2xl font-semibold text-on-surface">Using this page: three moves</h2>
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
          <h2 className="text-2xl font-semibold text-on-surface">Real example: Twinkle Twinkle in C major</h2>
          <p className="text-base text-on-surface-variant leading-relaxed">
            This is the whole first verse in C major, 4/4, tempo 72, with lyrics attached. Copy the notation below into the converter at the top of this page and you will get exactly the staff score shown here — the melody, the rhythms and the syllables under the notes.
          </p>
          <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-sm space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-on-surface mb-2">What you type</h3>
              <pre className="bg-surface-container-lowest border border-outline-variant/40 rounded-lg p-4 font-mono text-sm whitespace-pre-wrap break-words">{TWINKLE_NOTATION}</pre>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-on-surface mb-2">What the tool renders</h3>
              <div className="flex justify-center">
                <AlignedStaffComparison song={TWINKLE_SONG} locale="en" width={EXAMPLE_WIDTH} measuresPerRow={4} />
              </div>
            </div>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-semibold text-on-surface">How the converter reads your input</h2>
          <p className="text-base text-on-surface-variant leading-relaxed">
            The parser treats your text as a stream of space-separated tokens, one token per beat, and reads each token character by character:
          </p>
          <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-sm">
            <ul className="space-y-3 text-base text-on-surface-variant leading-relaxed list-disc pl-5">
              <li><strong className="text-on-surface">Digits 1–7</strong> are scale degrees; <strong className="text-on-surface">0</strong> is a rest.</li>
              <li><strong className="text-on-surface">_</strong> after a number halves the note value (1_ = eighth), and <strong className="text-on-surface">__</strong> halves it again (1__ = sixteenth).</li>
              <li><strong className="text-on-surface">-</strong> adds one held beat (1- = half note, 1-- = whole note).</li>
              <li><strong className="text-on-surface">.</strong> after a number makes a dotted note worth one and a half beats (1.).</li>
              <li><strong className="text-on-surface">'</strong> and <strong className="text-on-surface">,</strong> move the note an octave up or down (1' or 1,).</li>
              <li><strong className="text-on-surface">|</strong> inserts a bar line; it has no duration of its own.</li>
              <li><strong className="text-on-surface">Lyrics</strong> are matched to notes in order, one syllable per note, with | separating measures just like the notation.</li>
            </ul>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-semibold text-on-surface">Octave dots: how 1&apos; and 1, change the pitch</h2>
          <p className="text-base text-on-surface-variant leading-relaxed">
            In numbered notation a dot written above a number raises it one octave and a dot below lowers it one octave; because dots above and below are hard to type, this converter accepts <code className="font-mono">1&apos;</code> for the dot above and <code className="font-mono">1,</code> for the dot below. On the staff this becomes note placement: the key signature decides which line or space 1 sits on, and each octave dot shifts that placement by a full octave. Two dots stack — 1&apos;&apos; sounds two octaves above 1 — and the same rule applies to rests-independent digits 2 through 7. If a phrase jumps registers, place the dot on every note that leaves the home octave; the converter does not carry an octave over from the previous note.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-semibold text-on-surface">Notation cheat sheet</h2>
          <p className="text-base text-on-surface-variant leading-relaxed">
            Every mark this converter accepts — duration underlines, octave dots, dashes, dotted rhythms, rests, accidentals and bar lines — is catalogued, with staff-notation equivalents and worked examples, on the{" "}
            <Link href="/numbered-notation-symbols" prefetch={false} className="text-primary hover:underline">
              Numbered Notation symbols reference page
            </Link>
            . For a narrative walkthrough of how a line of jianpu becomes staff notation, read{" "}
            <Link href="/numbered-notation-to-staff-notation" prefetch={false} className="text-primary hover:underline">
              the numbered notation to staff notation guide
            </Link>
            . The collapsible Syntax Guide inside the converter covers the same input rules while you type.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-semibold text-on-surface">Questions about this converter</h2>
          <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-sm space-y-5">
            {FAQ.map((item) => (
              <div key={item.q}>
                <h3 className="text-lg font-semibold text-on-surface mb-1">{item.q}</h3>
                <p className="text-base text-on-surface-variant leading-relaxed">{item.a}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-white rounded-2xl p-8 border border-[#E5E7EB] shadow-sm flex flex-col items-center text-center gap-4">
          <h2 className="text-2xl font-semibold text-on-surface">Back to the tool: change the key or tempo and try again</h2>
          <p className="text-base text-on-surface-variant max-w-2xl">
            The converter is at the top of this page. Edit the numbers, switch to another key or a different time signature, and watch the staff rewrite itself — then download the PNG of whichever view you prefer.
          </p>
          <Link
            href="/convert"
            prefetch={false}
            className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-medium text-sm py-2 px-6 rounded-lg transition-colors inline-flex items-center gap-2"
          >
            Back to the converter
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </Link>
        </section>

        <p className="text-xs text-on-surface-variant">Last updated: 2026-12-14</p>
      </main>
      <Footer />
    </>
  );
}
