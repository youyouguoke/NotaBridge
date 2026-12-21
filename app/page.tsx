import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

function HeroIllustration({ src, alt }: { src: string; alt: string }) {
  return (
    <img
      src={src}
      alt={alt}
      className="w-full h-auto object-contain max-h-[400px] rounded-lg"
    />
  );
}

function HeroIllustrationLegacy() {
  return (
    <svg
      viewBox="0 0 400 240"
      role="img"
      className="w-full h-auto object-contain max-h-[400px] rounded-lg"
    >
      <rect x="0" y="0" width="400" height="240" rx="12" fill="#F8F9FF" />
      {/* Jianpu digits */}
      <text x="90" y="50" textAnchor="middle" fontSize="26" fontWeight="700" fill="#2563EB">1</text>
      <text x="190" y="50" textAnchor="middle" fontSize="26" fontWeight="700" fill="#2563EB">2</text>
      <text x="290" y="50" textAnchor="middle" fontSize="26" fontWeight="700" fill="#2563EB">3</text>
      {/* Connectors to staff notes */}
      <line x1="90" y1="62" x2="90" y2="114" stroke="#ADC6FF" strokeWidth="2" strokeDasharray="4 5" />
      <line x1="190" y1="62" x2="190" y2="106" stroke="#ADC6FF" strokeWidth="2" strokeDasharray="4 5" />
      <line x1="290" y1="62" x2="290" y2="98" stroke="#ADC6FF" strokeWidth="2" strokeDasharray="4 5" />
      {/* Staff lines */}
      <line x1="40" y1="120" x2="360" y2="120" stroke="#C2C6D6" strokeWidth="1.5" />
      <line x1="40" y1="136" x2="360" y2="136" stroke="#C2C6D6" strokeWidth="1.5" />
      <line x1="40" y1="152" x2="360" y2="152" stroke="#C2C6D6" strokeWidth="1.5" />
      <line x1="40" y1="168" x2="360" y2="168" stroke="#C2C6D6" strokeWidth="1.5" />
      <line x1="40" y1="184" x2="360" y2="184" stroke="#C2C6D6" strokeWidth="1.5" />
      {/* Notes with stems */}
      <ellipse cx="90" cy="128" rx="9" ry="7" fill="#121C2A" />
      <line x1="98" y1="128" x2="98" y2="88" stroke="#121C2A" strokeWidth="2" />
      <ellipse cx="190" cy="120" rx="9" ry="7" fill="#121C2A" />
      <line x1="198" y1="120" x2="198" y2="80" stroke="#121C2A" strokeWidth="2" />
      <ellipse cx="290" cy="112" rx="9" ry="7" fill="#121C2A" />
      <line x1="298" y1="112" x2="298" y2="72" stroke="#121C2A" strokeWidth="2" />
      {/* Caption */}
      <text x="200" y="214" textAnchor="middle" fontSize="14" fontWeight="600" fill="#424754">1 · 2 · 3 → C · D · E</text>
    </svg>
  );
}

const siteUrl = "https://notabridge.app";
const title = "NotaBridge — Free Online Music Tools: Converter, Key Finder, BPM Finder & More";
const description =
  "A free collection of online music tools: convert jianpu (numbered) notation into staff sheet music, find the key or BPM of any song, detect chords from audio, and learn music notation. Everything runs in your browser, no account required.";

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: siteUrl,
    languages: {
      "en": siteUrl,
      "zh-CN": `${siteUrl}/zh`,
      "x-default": siteUrl,
    },
  },
  openGraph: {
    title,
    description,
    url: siteUrl,
    siteName: "NotaBridge",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
};

const TOOLS = [
  {
    href: "/convert",
    name: "Notation Converter",
    body: "Type jianpu numbered notation and see it rendered as standard staff notation instantly. Pick the key, time signature and tempo, add lyrics, compare both systems side by side, and export a PNG of the score. Numbered → Staff works today; the reverse direction is on the roadmap.",
  },
  {
    href: "/key-finder",
    name: "Key Finder",
    body: "Drop in an audio file and your browser analyzes its pitch content locally to detect the most likely key — with the relative key, Camelot code and a runner-up guess. The file never leaves your device.",
  },
  {
    href: "/numbered-notation-to-staff-notation",
    name: "Numbered Notation to Staff Notation",
    body: "New to jianpu? Learn how numbered notation maps onto the staff — pitch, octaves, rhythm and key signatures — with a worked example that turns a line of jianpu into readable sheet music.",
  },
  {
    href: "/numbered-notation-symbols",
    name: "Numbered Notation Symbols",
    body: "Learn the symbols: a reference table of every jianpu mark — underlines for duration, octave dots, dotted rhythms, extension dashes, rests, accidentals, bar lines and tempo/dynamics marks — each with its staff-notation equivalent and worked examples.",
  },
  {
    href: "/bpm-finder",
    name: "BPM Finder",
    body: "Find a song's tempo two ways: tap along with the beat to measure BPM, or drop in an audio file for a local analysis with half/double-speed readings and a confidence score.",
  },
  {
    href: "/chord-finder",
    name: "Chord Finder",
    body: "Drop in an audio file and detect the chord progression — every chord time-stamped with a confidence score, plus a key estimate. Analyzed entirely in your browser.",
  },
  {
    href: "/metronome",
    name: "Online Metronome",
    body: "A free browser metronome: tap tempo to set the speed, choose the time signature, and practice with audible clicks and a visual beat flash. Runs entirely on your device.",
  },
  {
    href: "/tuner",
    name: "Guitar Tuner Online",
    body: "Tune your guitar or bass with your microphone: the tuner detects pitch in real time and shows how far you are from the target note. Common tunings included, all processed locally in your browser.",
  },
  {
    href: "/learn",
    name: "Learn Music Notation",
    body: "Free lessons on numbered notation (jianpu) and staff notation: how each system represents pitch, octaves, rhythm and key signatures, with worked examples and a compare library.",
  },
];

const FAQ = [
  {
    q: "What does NotaBridge do?",
    a: "NotaBridge is a small suite of free, browser-based music tools. Its core tool converts jianpu (numbered notation) into staff notation sheet music; it also includes a key finder and a BPM finder that analyze audio files entirely in your browser.",
  },
  {
    q: "Can it convert staff notation back to numbered notation?",
    a: "Not yet. Numbered → Staff conversion is fully working today, including key signatures, octaves, dotted rhythms and lyrics. Staff → Numbered is on the roadmap.",
  },
  {
    q: "Are my audio files uploaded anywhere?",
    a: "No. The key finder and BPM finder decode and analyze your audio entirely in your browser with the Web Audio API. Nothing is sent to a server, and the file never leaves your device.",
  },
  {
    q: "Do I need an account, and is it free?",
    a: "No account is needed. Conversion, key detection, tempo detection and PNG export are all free to use directly on the tool pages.",
  },
];

export default function HomePage() {
  return (
    <>
      <Header />
      <main className="flex-grow flex flex-col max-w-[1280px] mx-auto w-full px-4 md:px-16 py-12 gap-12">
        {/* Hero */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div className="flex flex-col gap-4">
            <h1 className="text-4xl md:text-5xl font-bold text-on-surface tracking-tight">
              Free online music tools — convert notation, find keys, tempos and chords, and learn to read music.
            </h1>
            <p className="text-lg text-on-surface-variant">
              NotaBridge is a collection of free browser-based music tools. Our flagship converter
              turns jianpu (numbered) notation into staff sheet music you can read, print and
              share — and alongside it you can find a song's key or BPM, detect its chords, and
              learn how both notation systems work. No account required.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <Link
                href="/convert"
                className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-medium text-sm py-2 px-6 rounded-lg transition-colors inline-flex items-center gap-2"
              >
                Open the Converter
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </Link>
            </div>
          </div>
          <div className="flex justify-center items-center p-4 bg-white rounded-2xl border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)]">
            <HeroIllustration
              src="/images/hero.svg"
              alt="Illustration of numbered notation converting to staff notation with a metronome, 120 BPM dial and a G-major waveform card"
            />
          </div>
        </section>

        {/* Tools */}
        <section className="flex flex-col gap-6">
          <h2 className="text-3xl font-semibold text-on-surface border-b border-[#E5E7EB] pb-3">
            Explore the tools
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TOOLS.map((tool) => (
              <Link
                key={tool.href}
                href={tool.href}
                className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)] hover:border-[#2563EB] transition-colors group flex flex-col gap-3"
              >
                <h3 className="text-xl font-semibold text-on-surface group-hover:text-[#2563EB] transition-colors">
                  {tool.name}
                </h3>
                <p className="text-base text-on-surface-variant">{tool.body}</p>
              </Link>
            ))}
          </div>
        </section>

        {/* Direct answer: what is NotaBridge and who it's for */}
        <section className="flex flex-col gap-4">
          <h2 className="text-3xl font-semibold text-on-surface border-b border-[#E5E7EB] pb-3">
            Direct answer: what is NotaBridge and who it&apos;s for
          </h2>
          <div className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)] flex flex-col gap-4">
            <p className="text-base text-on-surface-variant leading-relaxed">
              NotaBridge is a free, no-signup suite of browser-based music tools at notabridge.app.
              Its flagship tool converts jianpu (numbered notation) into staff sheet music;
              the rest of the suite detects a song&apos;s key, tempo and chords, keeps time with a
              metronome, tunes an instrument, and teaches both notation systems. Everything runs
              locally in your browser — no account, no installation, and your files never leave
              your device.
            </p>
            <p className="text-base text-on-surface-variant leading-relaxed">
              It is for musicians, students and teachers who read or write jianpu and want real
              sheet music, and for anyone who wants a quick, private answer about a song&apos;s key,
              BPM or chords. If that is you, the{" "}
              <Link href="/convert" className="text-primary font-medium hover:underline">
                NotaBridge app converter
              </Link>{" "}
              is the fastest place to start.
            </p>
          </div>
        </section>

        {/* Tool output list */}
        <section className="flex flex-col gap-4">
          <h2 className="text-3xl font-semibold text-on-surface border-b border-[#E5E7EB] pb-3">
            Tool output list: what each tool gives you
          </h2>
          <div className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)]">
            <ul className="list-disc pl-5 flex flex-col gap-2 text-base text-on-surface-variant leading-relaxed">
              <li>
                The{" "}
                <Link href="/convert" className="text-primary font-medium hover:underline">converter</Link>{" "}
                turns a line of jianpu into staff notation you can compare side by side and export as a PNG.
              </li>
              <li>
                The{" "}
                <Link href="/key-finder" className="text-primary font-medium hover:underline">Key Finder</Link>{" "}
                names a song&apos;s most likely key, with its relative key, Camelot code and a runner-up guess.
              </li>
              <li>
                The{" "}
                <Link href="/bpm-finder" className="text-primary font-medium hover:underline">BPM Finder</Link>{" "}
                gives you a tempo reading by tap or audio analysis, with half/double-speed readings and a confidence score.
              </li>
              <li>
                The{" "}
                <Link href="/chord-finder" className="text-primary font-medium hover:underline">Chord Finder</Link>{" "}
                lists a time-stamped chord progression with a confidence score per chord and a key estimate.
              </li>
              <li>
                The{" "}
                <Link href="/metronome" className="text-primary font-medium hover:underline">metronome</Link>{" "}
                gives you a steady click at any tempo and time signature, with tap tempo and a visual beat flash.
              </li>
              <li>
                The{" "}
                <Link href="/tuner" className="text-primary font-medium hover:underline">tuner</Link>{" "}
                shows the note it hears from your microphone and how many cents you are from the target pitch.
              </li>
              <li>
                The{" "}
                <Link href="/numbered-notation-to-staff-notation" className="text-primary font-medium hover:underline">numbered-notation guide</Link>{" "}
                and the{" "}
                <Link href="/numbered-notation-symbols" className="text-primary font-medium hover:underline">symbols reference</Link>{" "}
                explain every jianpu mark with staff-notation equivalents and worked examples.
              </li>
            </ul>
          </div>
        </section>

        {/* Note-by-note check */}
        <section className="flex flex-col gap-4">
          <h2 className="text-3xl font-semibold text-on-surface border-b border-[#E5E7EB] pb-3">
            Note-by-note check of 1 1 5 5 | 6 6 5 -
          </h2>
          <div className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)]">
            <p className="text-base text-on-surface-variant leading-relaxed mb-4">
              In C major, 4/4, each digit resolves to a fixed pitch and rhythm. Checking line by line:
            </p>
            <ul className="list-disc pl-5 flex flex-col gap-2 text-base text-on-surface-variant leading-relaxed">
              <li><strong>1 → C4, quarter note</strong> — one beat, beat 1 of bar 1.</li>
              <li><strong>1 → C4, quarter note</strong> — one beat, beat 2 of bar 1.</li>
              <li><strong>5 → G4, quarter note</strong> — one beat, beat 3 of bar 1.</li>
              <li><strong>5 → G4, quarter note</strong> — one beat, beat 4 of bar 1.</li>
              <li><strong>6 → A4, quarter note</strong> — one beat, beat 1 of bar 2.</li>
              <li><strong>6 → A4, quarter note</strong> — one beat, beat 2 of bar 2.</li>
              <li><strong>5 → G4, dotted half note</strong> — the dash holds G4 for the remaining three beats, filling bar 2.</li>
            </ul>
          </div>
        </section>

        {/* Converter CTA */}
        <section className="bg-white rounded-2xl p-8 border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)] flex flex-col items-center text-center gap-4">
          <h2 className="text-2xl md:text-3xl font-semibold text-on-surface">
            Read the answers above — then try it yourself in one click
          </h2>
          <p className="text-base text-on-surface-variant max-w-2xl">
            Open the converter, paste your numbered notation, set the key, time signature and
            tempo, compare both notation systems side by side, and export the score as a PNG.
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

        {/* FAQ */}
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

        {/* Closing CTA */}
        <section className="bg-white rounded-2xl p-8 border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)] flex flex-col items-center text-center gap-4">
          <h2 className="text-2xl md:text-3xl font-semibold text-on-surface">
            Ready to try the tools?
          </h2>
          <p className="text-base text-on-surface-variant max-w-2xl">
            Open the flagship converter, paste a line of numbered notation, and see the sheet
            music appear as you type — or jump to the key, BPM or chord finder with any audio
            file.
          </p>
          <Link
            href="/convert"
            className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-medium text-sm py-2 px-6 rounded-lg transition-colors inline-flex items-center gap-2"
          >
            Start converting
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </Link>
        </section>

        {/* Direct answer: What this site is */}
        <section className="flex flex-col gap-4">
          <h2 className="text-3xl font-semibold text-on-surface border-b border-[#E5E7EB] pb-3">
            What this site is — NotaBridge direct answer
          </h2>
          <div className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)] flex flex-col gap-4">
            <p className="text-base text-on-surface-variant leading-relaxed">
              NotaBridge (notabridge.app) is a free, no-signup collection of numbered-notation
              (jianpu) and music tools that run locally in your browser. You can convert jianpu
              into standard staff notation, find a song’s key, BPM or chords, practice with a
              metronome, tune an instrument, and learn to read both notation systems — with no
              account and no installation required.
            </p>
            <p className="text-base text-on-surface-variant leading-relaxed">
              The flagship{" "}
              <Link href="/convert" className="text-primary font-medium hover:underline">
                jianpu to staff notation converter
              </Link>{" "}
              lets you enter numbered notation, choose the key, meter and tempo, watch standard
              staff notation generate live, and export the finished score as a PNG image.
            </p>
          </div>
        </section>

        {/* Worked example */}
        <section className="flex flex-col gap-4">
          <h2 className="text-3xl font-semibold text-on-surface border-b border-[#E5E7EB] pb-3">
            A reproducible example: 1 1 5 5 | 6 6 5 -
          </h2>
          <div className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)] flex flex-col gap-4">
            <p className="text-base text-on-surface-variant leading-relaxed">
              To reproduce this numbered notation to staff notation conversion yourself, open the{" "}
              <Link href="/convert" className="text-primary font-medium hover:underline">
                converter at /convert
              </Link>
              , paste the line below, and set the key to C major, the time signature to 4/4, and
              the tempo to q=72 (quarter note = 72 BPM):
            </p>
            <div className="bg-[#F8F9FF] rounded-lg p-4 border border-[#E5E7EB] font-mono text-sm md:text-base text-on-surface flex flex-wrap gap-x-6 gap-y-2">
              <span>Notation: 1 1 5 5 | 6 6 5 -</span>
              <span>Key: C major</span>
              <span>Meter: 4/4</span>
              <span>Tempo: q=72</span>
            </div>
            <ul className="list-disc pl-5 flex flex-col gap-2 text-base text-on-surface-variant leading-relaxed">
              <li>
                <strong>Bar 1 (1 1 5 5):</strong> scale degrees 1, 1, 5, 5 map to{" "}
                <strong>C4, C4, G4, G4</strong> as four quarter notes (one beat each), filling
                all four beats of the 4/4 measure.
              </li>
              <li>
                <strong>Bar 2 (6 6 5 -):</strong> scale degrees 6 and 6 map to{" "}
                <strong>A4, A4 as quarter notes</strong> (one beat each), followed by scale
                degree 5 mapping to <strong>G4 as a dotted half note</strong> (three beats),
                completing the four-beat bar.
              </li>
            </ul>
            <p className="text-base text-on-surface-variant leading-relaxed">
              At q=72, each quarter note lasts about 0.83 seconds, so each four-beat bar takes
              roughly 3.33 seconds. Enter this line at{" "}
              <Link href="/convert" className="text-primary font-medium hover:underline">
                /convert
              </Link>{" "}
              to see the staff notation appear live, compare both notation systems side by side,
              and export the result as a PNG.
            </p>
          </div>
        </section>

        {/* Three-step guide */}
        <section className="flex flex-col gap-4">
          <h2 className="text-3xl font-semibold text-on-surface border-b border-[#E5E7EB] pb-3">
            From numbered notation to staff notation in three steps
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                step: "1",
                title: "Paste numbered notation",
                body: "Open the jianpu to staff notation converter at /convert and paste or type your jianpu digits (1–7, with 0 for rests and - for held notes) into the input area.",
              },
              {
                step: "2",
                title: "Select key, meter and tempo",
                body: "Choose and transpose the key (such as C major), set the time signature (such as 4/4) and tempo (such as q=72), and the staff notation regenerates live as you adjust the settings.",
              },
              {
                step: "3",
                title: "Compare and export PNG",
                body: "Switch to the compare view to check every pitch and duration against the original numbered notation side by side, then export a clean PNG of the score to save or share.",
              },
            ].map((item) => (
              <div
                key={item.step}
                className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)] flex flex-col gap-3"
              >
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-[#1D4ED8] font-semibold text-sm">
                  {item.step}
                </span>
                <h3 className="text-xl font-semibold text-on-surface">{item.title}</h3>
                <p className="text-base text-on-surface-variant leading-relaxed">{item.body}</p>
              </div>
            ))}
          </div>
          <div>
            <Link
              href="/convert"
              className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-medium text-sm py-2 px-6 rounded-lg transition-colors inline-flex items-center gap-2"
            >
              Try the converter at /convert
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </Link>
          </div>
        </section>

        {/* Audio privacy */}
        <section className="flex flex-col gap-4">
          <h2 className="text-3xl font-semibold text-on-surface border-b border-[#E5E7EB] pb-3">
            Are audio files processed locally, or uploaded?
          </h2>
          <div className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)]">
            <p className="text-base text-on-surface-variant leading-relaxed">
              All audio tools on NotaBridge process your files locally in your browser and do not
              upload them. When you drop an audio file into the Key Finder, BPM Finder or Chord
              Finder, your browser decodes and analyzes the sound on your own device using the Web
              Audio API; microphone pitch detection in the Tuner is also handled locally. Your
              audio file never leaves your device and is not sent to or stored on any server.
            </p>
          </div>
        </section>

        <p className="text-xs text-on-surface-variant">Last updated: 2026-12-12</p>
      </main>
      <Footer />
    </>
  );
}
