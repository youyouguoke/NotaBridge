import type { Metadata } from "next";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

const siteUrl = "https://notabridge.app";
const title = "Numbered Notation to Staff Notation — Convert Jianpu to Sheet Music | NotaBridge";
const description =
  "How numbered notation (jianpu) converts to staff notation: scale degrees vs fixed pitch, key mapping, octave dots, rhythm and accidentals — plus a free converter tool.";

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: `${siteUrl}/numbered-notation-to-staff-notation`,
    languages: {
      "en": `${siteUrl}/numbered-notation-to-staff-notation`,
      "x-default": `${siteUrl}/numbered-notation-to-staff-notation`,
    },
  },
  openGraph: {
    title,
    description,
    url: `${siteUrl}/numbered-notation-to-staff-notation`,
    siteName: "NotaBridge",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
  other: {
    "last-modified": "2026-12-12",
  },
};

const DEGREE_MAP = [
  { degree: "1", cMajor: "C", gMajor: "G", fMajor: "F" },
  { degree: "2", cMajor: "D", gMajor: "A", fMajor: "G" },
  { degree: "3", cMajor: "E", gMajor: "B", fMajor: "A" },
  { degree: "4", cMajor: "F", gMajor: "C", fMajor: "Bb" },
  { degree: "5", cMajor: "G", gMajor: "D", fMajor: "C" },
  { degree: "6", cMajor: "A", gMajor: "E", fMajor: "D" },
  { degree: "7", cMajor: "B", gMajor: "F#", fMajor: "E" },
];

const RHYTHM_MAP = [
  { jianpu: "5", staff: "Quarter note", note: "A plain digit is one beat (a quarter note in 4/4)." },
  { jianpu: "5_", staff: "Eighth note", note: "One underline halves the duration." },
  { jianpu: "5__", staff: "Sixteenth note", note: "Two underlines quarter the duration." },
  { jianpu: "5-", staff: "Half note", note: "One dash extends the note by one beat." },
  { jianpu: "5--", staff: "Whole note", note: "Two dashes hold the note for the full 4/4 measure." },
  { jianpu: "5.", staff: "Dotted quarter", note: "A dot adds half of the note's original value." },
  { jianpu: "0", staff: "Rest", note: "Zero is a rest with the same duration rules." },
];

const WORKED_NOTATION = "3 3 4 5 | 5 4 3 2 | 1 1 2 3 | 3. 2 2 -";
const WORKED_PITCHES = [
  "E4 quarter, E4 quarter, F4 quarter, G4 quarter",
  "G4 quarter, F4 quarter, E4 quarter, D4 quarter",
  "C4 quarter, C4 quarter, D4 quarter, E4 quarter",
  "E4 dotted quarter, D4 eighth, D4 half",
];

const FAQ = [
  {
    q: "What does converting numbered notation to staff notation actually mean?",
    a: "Jianpu stores a melody as scale degrees (1–7) plus rhythm marks; staff notation needs exact pitches on a five-line staff. Converting means resolving each degree against a key, expanding octave dots into real octaves, and rewriting the rhythm as note types with beams and flags — producing a score any musician can read.",
  },
  {
    q: "Do I need to know the key before converting?",
    a: "Yes. Numbered notation is movable-do: the same digits describe the melody in any key. You must pick the key (or detect it with a tool) so the converter knows where 'do' sits. Picking a different key transposes the output without changing the numbers.",
  },
  {
    q: "What happens to the dots above and below the numbers?",
    a: "They become octaves. A dot above (written ' in typed jianpu) raises the note one octave from the middle register; a dot below (,) lowers it. On the staff this simply places the note head higher or lower on the lines and spaces.",
  },
  {
    q: "How are accidentals like #4 handled?",
    a: "An accidental modifies one scale degree by a semitone: #4 in C major is F#4, b7 is Bb4. In the staff output this appears as a sharp or flat in front of the note head. If the alteration already matches the key signature, the converter can omit the redundant accidental symbol.",
  },
  {
    q: "Is the rhythm preserved exactly?",
    a: "Yes. Underlines map to eighth/sixteenth flags and beams, dashes to longer note values, dots to dotted notes, and 0 to rests. The converter also checks that each measure sums to the time signature, so errors like a short measure are flagged rather than silently rendered.",
  },
  {
    q: "Is the NotaBridge converter free?",
    a: "Yes. Paste your numbered notation, choose the key and time signature, and see the staff notation, numbered view and side-by-side comparison instantly. You can export the result as a PNG — no account needed.",
  },
];

export default function NumberedNotationToStaffNotationPage() {
  return (
    <>
      <Header />
      <main className="flex-grow flex flex-col max-w-[1280px] mx-auto w-full px-4 md:px-16 py-12 gap-12">
        {/* Hero */}
        <section className="flex flex-col gap-4 max-w-3xl">
          <h1 className="text-4xl md:text-5xl font-bold text-on-surface tracking-tight">
            Numbered Notation to Staff Notation
          </h1>
          <p className="text-lg text-on-surface-variant">\            Numbered notation (jianpu, 简谱) writes melodies as digits 1–7 with rhythm marks;
            staff notation places exact pitches on a five-line staff. This page explains exactly
            how the conversion works — and NotaBridge does it for you, free, in your browser.
          </p>
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <a
              href="/convert"
              className="inline-flex items-center gap-2 bg-primary text-on-primary font-semibold rounded-full px-6 py-3 hover:bg-primary-container transition-colors"
            >
              Convert your numbered notation now →
            </a>
            <a
              href="/key-finder"
              className="inline-flex items-center gap-2 border border-outline-variant text-on-surface font-medium rounded-full px-6 py-3 hover:border-primary hover:text-primary transition-colors"
            >
              Not sure of the key? Try the Key Finder
            </a>
          </div>
        </section>

        {/* How conversion works */}
        <section className="flex flex-col gap-6">
          <h2 className="text-3xl font-semibold text-on-surface border-b border-[#E5E7EB] pb-3">
            How jianpu converts to staff notation
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              {
                title: "Scale degrees vs fixed pitch",
                body: "In jianpu, the digit 1 always means the tonic of the key — not a specific note. Staff notation has no such relativity: every note head sits at a fixed pitch. Conversion therefore must first decide where 'do' is. In C major, 1 = C, 2 = D, 3 = E, 4 = F, 5 = G, 6 = A, 7 = B.",
              },
              {
                title: "Key mapping",
                body: "Changing the key shifts every degree at once. In G major the same numbers become G, A, B, C, D, E, F#; in F major, F, G, A, Bb, C, D, E. The key signature at the start of the staff absorbs most of this — the converter writes the sharps or flats once, then places plain note heads.",
              },
              {
                title: "Octave dots",
                body: "A dot above a number (typed as ' after it) means one octave above the middle register; a dot below (,) means one octave below. On the staff these simply become higher or lower note positions — C4 becomes C5 or C3. Multiple dots extend the range further.",
              },
              {
                title: "Rhythm underlay",
                body: "Jianpu encodes duration with symbols: a bare digit is a quarter note, underlines (_ and __) make eighth and sixteenth notes, dashes (-) extend a note, dots after a number make it dotted, and 0 is a rest. Conversion rewrites these as note types with flags and beams, and verifies each measure matches the time signature.",
              },
              {
                title: "Accidental handling",
                body: "Prefix # or b to raise or lower a degree by a semitone (#4 in C major = F#). In staff output these appear as accidentals before the note head — unless the alteration is already covered by the key signature, in which case no accidental symbol is needed.",
              },
              {
                title: "Bar lines and structure",
                body: "Vertical bars | in jianpu mark measure boundaries and become real bar lines on the staff. The converter checks every measure against the time signature (e.g. 4 beats in 4/4), so a mistyped measure is caught during conversion rather than hidden in the engraved result.",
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

        {/* Degree map */}
        <section className="flex flex-col gap-4">
          <h2 className="text-3xl font-semibold text-on-surface border-b border-[#E5E7EB] pb-3">
            Degree-to-pitch map by key
          </h2>
          <p className="text-base text-on-surface-variant">
            The same digits map to different pitches depending on the key you choose. Here are
            three common keys:
          </p>
          <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-sm overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-on-surface-variant">
                  <th className="py-2 pr-4">Jianpu degree</th>
                  <th className="py-2 pr-4">C major</th>
                  <th className="py-2 pr-4">G major</th>
                  <th className="py-2">F major</th>
                </tr>
              </thead>
              <tbody>
                {DEGREE_MAP.map((row) => (
                  <tr key={row.degree} className="border-t border-outline-variant/30">
                    <td className="py-2 pr-4 font-mono font-semibold text-on-surface">{row.degree}</td>
                    <td className="py-2 pr-4 text-on-surface-variant">{row.cMajor}</td>
                    <td className="py-2 pr-4 text-on-surface-variant">{row.gMajor}</td>
                    <td className="py-2 text-on-surface-variant">{row.fMajor}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Rhythm map */}
        <section className="flex flex-col gap-4">
          <h2 className="text-3xl font-semibold text-on-surface border-b border-[#E5E7EB] pb-3">
            Rhythm symbols → note values
          </h2>
          <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-sm overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-on-surface-variant">
                  <th className="py-2 pr-4">Jianpu</th>
                  <th className="py-2 pr-4">Staff notation</th>
                  <th className="py-2">Meaning</th>
                </tr>
              </thead>
              <tbody>
                {RHYTHM_MAP.map((row) => (
                  <tr key={row.jianpu} className="border-t border-outline-variant/30">
                    <td className="py-2 pr-4 font-mono font-semibold text-on-surface">{row.jianpu}</td>
                    <td className="py-2 pr-4 text-on-surface-variant">{row.staff}</td>
                    <td className="py-2 text-on-surface-variant">{row.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* How this site's converter does it */}
        <section className="flex flex-col gap-4">
          <h2 className="text-3xl font-semibold text-on-surface border-b border-[#E5E7EB] pb-3">
            How the NotaBridge converter performs the conversion
          </h2>
          <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-sm space-y-4">
            <p className="text-base text-on-surface-variant leading-relaxed">
              When you type into the <a href="/convert" className="text-primary underline">converter</a>,
              your input goes through a three-stage pipeline:
            </p>
            <ol className="list-decimal pl-6 space-y-3 text-base text-on-surface-variant leading-relaxed">
              <li>
                <strong className="text-on-surface">Parsing.</strong> A jianpu tokenizer splits your text into
                tokens — digits with accidentals, octave marks, rhythm underlines, dashes, dots, rests
                and bar lines — and builds an in-memory score model where each note keeps its scale
                degree, octave offset, accidental and duration.
              </li>
              <li>
                <strong className="text-on-surface">Pitch resolution.</strong> Each degree is resolved to a
                concrete pitch using the key you picked: the tonic's semitone offset plus the major-scale
                interval for that degree, adjusted by octave dots and accidentals. This is what turns
                "movable do" into fixed staff positions.
              </li>
              <li>
                <strong className="text-on-surface">Rendering.</strong> The score model is rendered two
                ways: as engraved staff notation (via generated MusicXML shown with a sheet-music
                renderer) and as a numbered-notation view. Both come from the same model, so the
                side-by-side comparison always shows the same music, note for note. Measure durations
                are validated against the time signature so mistakes surface immediately.
              </li>
            </ol>
            <p className="text-base text-on-surface-variant leading-relaxed">
              Because the key is applied at the pitch-resolution stage, switching from C major to
              G major re-resolves every note instantly — you never rewrite the numbers.
            </p>
          </div>
        </section>

        {/* Worked example */}
        <section className="flex flex-col gap-4">
          <h2 className="text-3xl font-semibold text-on-surface border-b border-[#E5E7EB] pb-3">
            Worked example: eight bars of jianpu → staff notes
          </h2>
          <p className="text-base text-on-surface-variant leading-relaxed">
            Take the opening of "Ode to Joy" in C major, 4/4. In numbered notation it is:
          </p>
          <pre className="bg-surface-container-lowest border border-outline-variant/40 rounded-lg p-4 font-mono text-sm whitespace-pre-wrap break-words">{WORKED_NOTATION}</pre>
          <p className="text-base text-on-surface-variant leading-relaxed">
            Converting degree by degree in C major (1 = C, 2 = D, 3 = E, 4 = F, 5 = G), measure by measure:
          </p>
          <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-sm space-y-2">
            {WORKED_PITCHES.map((line, i) => (
              <p key={i} className="text-base text-on-surface-variant font-mono">
                <span className="text-on-surface font-semibold">Measure {i + 1}:</span> {line}
              </p>
            ))}
          </div>
          <p className="text-base text-on-surface-variant leading-relaxed">
            Every note stayed in the middle octave, so no octave dots were needed. In the last
            measure, "3." becomes a dotted quarter E4, "2" an eighth D4, and "2 -" a half note D4 —
            the rhythm underlay maps directly onto staff note values. Choose G major instead and the
            same input becomes G–G–A–B… with one sharp in the key signature.
          </p>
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
                <summary className="text-lg font-semibold text-on-surface cursor-pointer">
                  {item.q}
                </summary>
                <p className="text-base text-on-surface-variant mt-3">{item.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="bg-primary-fixed rounded-2xl border border-outline-variant/40 p-8 flex flex-col items-start gap-4">
          <h2 className="text-2xl font-semibold text-on-surface">Ready to convert your jianpu?</h2>
          <p className="text-base text-on-surface-variant leading-relaxed">
            Paste your numbered notation, pick the key, and get engraved staff notation with a
            side-by-side comparison — free, no sign-up.
          </p>
          <a
            href="/convert"
            className="inline-flex items-center gap-2 bg-primary text-on-primary font-semibold rounded-full px-6 py-3 hover:bg-primary-container transition-colors"
          >
            Open the converter →
          </a>
        </section>

        {/* Related tools */}
        <section className="flex flex-col gap-4">
          <h2 className="text-2xl font-semibold text-on-surface">Related tools</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <a
              href="/convert"
              className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)] hover:border-primary transition-colors flex flex-col gap-2"
            >
              <h3 className="text-xl font-semibold text-primary">Converter</h3>
              <p className="text-base text-on-surface-variant">
                Convert numbered notation to staff notation instantly, compare views side by side
                and export the result as a PNG.
              </p>
            </a>
            <a
              href="/key-finder"
              className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)] hover:border-primary transition-colors flex flex-col gap-2"
            >
              <h3 className="text-xl font-semibold text-primary">Key Finder</h3>
              <p className="text-base text-on-surface-variant">
                Don't know which key your song is in? Analyze an audio file locally in your browser
                to detect its key before converting.
              </p>
            </a>
          </div>
        </section>

        <p className="text-xs text-on-surface-variant">Last updated: 2026-12-12</p>
      </main>
      <Footer />
    </>
  );
}
