import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

const siteUrl = "https://notabridge.app";
const title = "Numbered Notation (Jianpu) Symbols & Marks — Reference Table | NotaBridge";
const description =
  "A complete reference table of numbered notation (jianpu) symbols: underlines for duration, octave dots, dotted rhythms, extension dashes, rests, accidentals, bar lines and tempo marks — each with its staff-notation equivalent and worked examples.";

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: `${siteUrl}/numbered-notation-symbols`,
  },
  openGraph: {
    title,
    description,
    url: `${siteUrl}/numbered-notation-symbols`,
    siteName: "NotaBridge",
    type: "article",
    modifiedTime: "2026-12-13",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
};

// Last reviewed and updated date for this reference page.
export const lastModified = "2026-12-13";

const SYMBOLS = [
  {
    symbol: "1 2 3 4 5 6 7",
    name: "Scale degrees",
    meaning: "The seven notes of the major scale, movable-do. The key signature decides which pitch 1 stands for (1 = C in C major, 1 = G in G major).",
    staff: "Whole or half notes on the staff placed by the key signature; degree names instead of fixed pitch names.",
  },
  {
    symbol: "5_",
    name: "Underline (eighth note)",
    meaning: "One underline under (or beside) a note halves its value: an eighth note. Two underlines make a sixteenth note, and so on.",
    staff: "One flag on the note stem (or one beam between grouped notes); two flags/beams for sixteenths.",
  },
  {
    symbol: "3·",
    name: "Dot after a note (dotted rhythm)",
    meaning: "A dot written after a note extends it by half of its original value: a dotted quarter lasts one and a half beats.",
    staff: "An augmentation dot placed to the right of the notehead.",
  },
  {
    symbol: "5 - -",
    name: "Dash (extension)",
    meaning: "Each dash after a note adds one extra beat. 5 - is a half note; 5 - - - is a whole note.",
    staff: "A longer note value: half note (hollow head with stem), whole note (hollow head without stem).",
  },
  {
    symbol: "0",
    name: "Rest",
    meaning: "Zero marks a rest. Its duration follows the same rules as notes: 0_ is an eighth rest, 0 - is a half rest.",
    staff: "The matching rest sign (quarter rest, eighth rest, half rest, whole rest).",
  },
  {
    symbol: "1̇",
    name: "Dot above (high octave)",
    meaning: "A dot above a note raises it one octave. Two dots raise it two octaves. The converter also accepts 1' for this.",
    staff: "The note placed an octave higher on the staff (above the usual octave of the key).",
  },
  {
    symbol: "1̣",
    name: "Dot below (low octave)",
    meaning: "A dot below a note lowers it one octave; two dots lower it two octaves. The converter also accepts 1, for this.",
    staff: "The note placed an octave lower on the staff.",
  },
  {
    symbol: "#1 / b7",
    name: "Accidentals (sharp and flat)",
    meaning: "A # before a note raises it a semitone; a b lowers it a semitone. A natural sign cancels a previous accidental.",
    staff: "Sharp, flat or natural signs written immediately before the notehead on the staff.",
  },
  {
    symbol: "|",
    name: "Bar line",
    meaning: "A vertical line divides the music into measures (bars). It carries no duration of its own.",
    staff: "A vertical bar line drawn through the staff between measures.",
  },
  {
    symbol: "‖",
    name: "Double bar line",
    meaning: "Two thin bars (or thin-thick) mark the end of a section or the end of the piece.",
    staff: "A double bar line or final bar line at the end of the system.",
  },
  {
    symbol: "1 = C, 4/4, ♩=72",
    name: "Key, meter and tempo marks",
    meaning: "Written at the top: 1 = C sets the key, 4/4 sets the meter, and a quarter-note tempo mark sets the speed.",
    staff: "Key signature after the clef, time signature, and a metronome mark above the first measure.",
  },
  {
    symbol: "f, p, mf, <, >",
    name: "Dynamics",
    meaning: "The same letters as staff notation: f (loud), p (soft), mf (moderately loud), with hairpins < > for crescendo and diminuendo.",
    staff: "Identical dynamic letters and hairpin symbols written below the staff.",
  },];

const EXAMPLES = [
  {
    name: "A rising scale in C major",
    jianpu: "1 2 3 4 | 5 6 7 - |",
    reading: "Four quarter notes, then 5, 6, 7 as quarter notes and a dash holding 7 for a second beat, closing with a bar line. In C major this sounds C D E F, then G A held B.",
  },
  {
    name: "Eighth and sixteenth rhythm",
    jianpu: "5_ 3_ 1__ 2__ | 3 - |",
    reading: "Beamed eighths 5-3, sixteenths 1-2, then a half note 3. On the staff this is two beamed eighths, two beamed sixteenths, and a half note.",
  },
  {
    name: "Octaves, dotted note and rest",
    jianpu: "1' 6̣ 5· 0_ | 3 - |",
    reading: "A high-octave 1 (dot above), a low-octave 6 (dot below), a dotted quarter 5 worth one and a half beats, an eighth rest, then 3 held for two beats — the octave dots become ledger-line placement on the staff and the rest becomes an eighth rest.",
  },
];

const FAQ = [
  {
    q: "What does an underline mean in numbered notation?",
    a: "Underlines show duration. One underline under a note makes it an eighth note, two underlines make it a sixteenth note, and three make a thirty-second note — exactly matching one, two or three flags or beams in staff notation.",
  },
  {
    q: "What do the dots above and below a number mean?",
    a: "A dot above a number raises the pitch one octave; a dot below lowers it one octave. Two dots mean two octaves. These are octave dots, not to be confused with a dot written after a note, which is a dotted rhythm extending the note's length.",
  },
  {
    q: "How do dashes and dots after a note differ?",
    a: "Each dash adds one full beat to the note: 5 - is a half note and 5 - - - is a whole note. A dot after a note adds half its value: 5· is a dotted quarter worth one and a half beats.",
  },
  {
    q: "Does 0 mean silence in jianpu?",
    a: "Yes. 0 is a rest. It follows the same duration rules as notes: 0 is a quarter rest, 0_ an eighth rest, and 0 - a half rest.",
  },
  {
    q: "How do I turn these symbols into real sheet music?",
    a: "You can type them straight into the NotaBridge converter: paste a line of numbered notation, choose the key and tempo, and it renders staff notation side by side. The symbols on this page are exactly the ones the converter understands.",
  },
];

export default function NumberedNotationSymbolsPage() {
  return (
    <>
      <Header />
      <main className="flex-grow flex flex-col max-w-[1280px] mx-auto w-full px-4 md:px-16 py-12 gap-12">
        <section className="flex flex-col gap-4 max-w-3xl">
          <h1 className="text-4xl md:text-5xl font-bold text-on-surface tracking-tight">
            Numbered notation (jianpu) symbols and marks
          </h1>
          <p className="text-lg text-on-surface-variant">
            A one-page reference for every symbol used in numbered notation: what each mark
            means and how it is written in standard staff notation. When you are ready to hear
            a line of jianpu, open the{" "}
            <Link href="/convert" className="text-primary hover:underline">converter</Link>{" "}
            or start from the{" "}
            <Link href="/" className="text-primary hover:underline">NotaBridge home page</Link>.
          </p>
        </section>

        <section className="flex flex-col gap-6">
          <h2 className="text-3xl font-semibold text-on-surface border-b border-[#E5E7EB] pb-3">
            Symbol reference table
          </h2>
          <div className="bg-white rounded-2xl border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)] overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#E5E7EB]">
                  <th className="px-4 py-3 font-semibold text-on-surface">Symbol</th>
                  <th className="px-4 py-3 font-semibold text-on-surface">Name</th>
                  <th className="px-4 py-3 font-semibold text-on-surface">Meaning in numbered notation</th>
                  <th className="px-4 py-3 font-semibold text-on-surface">Staff-notation equivalent</th>
                </tr>
              </thead>
              <tbody>
                {SYMBOLS.map((row) => (
                  <tr key={row.symbol} className="border-b border-[#E5E7EB] last:border-b-0">
                    <td className="px-4 py-3 font-mono font-semibold text-on-surface whitespace-nowrap">{row.symbol}</td>
                    <td className="px-4 py-3 text-on-surface">{row.name}</td>
                    <td className="px-4 py-3 text-on-surface-variant leading-relaxed">{row.meaning}</td>
                    <td className="px-4 py-3 text-on-surface-variant leading-relaxed">{row.staff}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="flex flex-col gap-6">
          <h2 className="text-3xl font-semibold text-on-surface border-b border-[#E5E7EB] pb-3">
            Worked examples
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {EXAMPLES.map((ex) => (
              <div key={ex.name} className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)] flex flex-col gap-3">
                <h3 className="text-xl font-semibold text-on-surface">{ex.name}</h3>
                <pre className="bg-surface-container-lowest border border-outline-variant/40 rounded-lg p-3 font-mono text-sm whitespace-pre-wrap break-words">{ex.jianpu}</pre>
                <p className="text-base text-on-surface-variant leading-relaxed">{ex.reading}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-6">
          <h2 className="text-3xl font-semibold text-on-surface border-b border-[#E5E7EB] pb-3">
            Frequently asked questions
          </h2>
          <div className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)] space-y-5">
            {FAQ.map((item) => (
              <div key={item.q}>
                <h3 className="text-lg font-semibold text-on-surface mb-1">{item.q}</h3>
                <p className="text-base text-on-surface-variant leading-relaxed">{item.a}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-white rounded-2xl p-8 border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)] flex flex-col items-center text-center gap-4">
          <h2 className="text-2xl md:text-3xl font-semibold text-on-surface">
            Try these symbols in the converter
          </h2>
          <p className="text-base text-on-surface-variant max-w-2xl">
            Paste any of the examples above into the converter and watch each symbol turn into
            real staff notation as you type.
          </p>
          <Link
            href="/convert"
            className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-medium text-sm py-2 px-6 rounded-lg transition-colors inline-flex items-center gap-2"
          >
            Open the converter
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </Link>
        </section>

        <p className="text-xs text-on-surface-variant">Last updated: 2026-12-13</p>
      </main>
      <Footer />
    </>
  );
}
