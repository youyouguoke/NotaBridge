"use client";

import { useMemo, useState } from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import Link from "next/link";

// Same Krumhansl-Kessler profiles used by lib/key-finder, so the worked
// example below computes with the identical detection logic.
const PITCH_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const MAJOR_PROFILE = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88];
const MINOR_PROFILE = [6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17];
const CAMELOT_MAJOR = ["8B", "3B", "10B", "5B", "12B", "7B", "2B", "9B", "4B", "11B", "6B", "1B"];
const CAMELOT_MINOR = ["5A", "12A", "7A", "2A", "9A", "4A", "11A", "6A", "1A", "8A", "3A", "10A"];

const CHORD_REGEX = /^(A|B|C|D|E|F|G)(#|b)?(m|maj7|min7|7|dim|sus2|sus4)?$/;

// Major/minor/dim triad intervals in semitones from the root.
const CHORD_INTERVALS: Record<string, number[]> = {
  "": [0, 4, 7],
  m: [0, 3, 7],
  dim: [0, 3, 6],
  7: [0, 4, 7, 10],
  maj7: [0, 4, 7, 11],
  min7: [0, 3, 7, 10],
  sus2: [0, 2, 7],
  sus4: [0, 5, 7],
};

function pitchClass(note: string): number {
  const base: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const match = note.match(/^(A|B|C|D|E|F|G)(#|b)?$/);
  if (!match) return -1;
  let pc = base[match[1]];
  if (match[2] === "#") pc += 1;
  if (match[2] === "b") pc -= 1;
  return ((pc % 12) + 12) % 12;
}

function pearson(a: number[], b: number[], shift: number): number {
  const n = a.length;
  let sumA = 0;
  let sumB = 0;
  for (let i = 0; i < n; i++) {
    sumA += a[i];
    sumB += b[((i - shift) % n + n) % n];
  }
  const meanA = sumA / n;
  const meanB = sumB / n;
  let num = 0;
  let denA = 0;
  let denB = 0;
  for (let i = 0; i < n; i++) {
    const x = a[i] - meanA;
    const y = b[((i - shift) % n + n) % n] - meanB;
    num += x * y;
    denA += x * x;
    denB += y * y;
  }
  const den = Math.sqrt(denA * denB);
  return den > 0 ? num / den : 0;
}

interface Guess {
  label: string;
  camelot: string;
  score: number;
}

function detectKeyFromProgression(text: string): { chroma: number[]; best: Guess | null; alternatives: Guess[] } {
  const chroma = new Array<number>(12).fill(0);
  for (const token of text.split(/[\s,|]+/).filter(Boolean)) {
    const match = token.match(CHORD_REGEX);
    if (!match) continue;
    const root = pitchClass(match[1] + (match[2] ?? ""));
    if (root < 0) continue;
    const intervals = CHORD_INTERVALS[match[3] ?? ""];
    if (!intervals) continue;
    for (const interval of intervals) {
      chroma[(root + interval) % 12] += 1;
    }
  }
  const total = chroma.reduce((a, b) => a + b, 0);
  if (total === 0) return { chroma, best: null, alternatives: [] };
  const normalized = chroma.map((v) => v / total);

  const scored: { tonic: number; minor: boolean; score: number }[] = [];
  for (let tonic = 0; tonic < 12; tonic++) {
    scored.push({ tonic, minor: false, score: pearson(normalized, MAJOR_PROFILE, tonic) });
    scored.push({ tonic, minor: true, score: pearson(normalized, MINOR_PROFILE, tonic) });
  }
  scored.sort((a, b) => b.score - a.score);
  const toGuess = (s: { tonic: number; minor: boolean; score: number }): Guess => ({
    label: `${PITCH_NAMES[s.tonic]} ${s.minor ? "Minor" : "Major"}`,
    camelot: s.minor ? CAMELOT_MINOR[s.tonic] : CAMELOT_MAJOR[s.tonic],
    score: Math.max(0, Math.min(1, s.score)),
  });
  return {
    chroma,
    best: toGuess(scored[0]),
    alternatives: scored.slice(1, 4).map(toGuess),
  };
}

const STEPS = [
  {
    title: "1. Grab a musical clue you already have",
    body: (
      <>
        You don&apos;t need theory to name a key — you need the song&apos;s pitch content. The easiest
        clues are the chords you can read off a tab, or the notes the melody keeps returning to.
        Write them down in any order; the math does the rest.
      </>
    ),
  },
  {
    title: "2. Let a tool turn pitches into a chroma profile",
    body: (
      <>
        Every tool on this site summarizes a song into twelve numbers — how much pitch energy sits
        on C, C#, D, and so on. That profile is all a key detector ever sees. Try it with the real
        audio file in the{" "}
        <Link href="/key-finder" className="text-primary font-medium hover:underline">
          Key Finder
        </Link>
        , which analyzes entirely in your browser.
      </>
    ),
  },
  {
    title: "3. Match the profile against known key shapes",
    body: (
      <>
        The detector compares your profile against statistical fingerprints of all 24 major and
        minor keys (the Krumhansl-Schmuckler profiles), ranks them by correlation, and reports the
        best match with its relative key and Camelot code. The editable example below runs exactly
        this matching — same profiles, same math — on chords you type.
      </>
    ),
  },
  {
    title: "4. Sanity-check the answer with your ears",
    body: (
      <>
        A key detection is a ranked guess, not a fact. If the top answer feels wrong, hum the note
        the song &quot;comes home to&quot; — that tonic usually beats a low-confidence statistic. For
        harmony clues, the{" "}
        <Link href="/chord-finder" className="text-primary font-medium hover:underline">
          Chord Finder
        </Link>{""}
        detects the progression first, and a structured path from zero theory lives at{" "}
        <Link href="/learn" className="text-primary font-medium hover:underline">
          Learn
        </Link>
        .
      </>
    ),
  },
];

export default function GuidePage() {
  const [progression, setProgression] = useState("C G Am F");
  const { chroma, best, alternatives } = useMemo(() => detectKeyFromProgression(progression), [progression]);
  const hasNotes = chroma.some((v) => v > 0);

  return (
    <>
      {/* Page-specific head tags (React 19 hoists title/meta/link to <head>),
          so /guide no longer reuses the homepage canonical and copy. */}
      <title>How to Find the Key of a Song Online — NotaBridge</title>
      <meta
        name="description"
        content="Learn how to find the key of any song online without music theory: four clear steps, an editable worked example, and free browser tools to detect key, chords and BPM from audio."
      />
      <link rel="canonical" href="https://notabridge.app/guide" />
      <Header />
      <main className="flex-grow flex flex-col max-w-[1280px] mx-auto w-full px-4 md:px-16 py-12 gap-12">
        {/* Hero */}
        <section className="flex flex-col gap-4 max-w-3xl">
          <h1 className="text-4xl md:text-5xl font-bold text-on-surface tracking-tight">
            How to Find the Key of a Song Online
          </h1>
          <p className="text-lg text-on-surface-variant">
            No music theory needed: feed the song&apos;s notes or audio to a browser tool, and it
            names the key for you — follow the four steps below.
          </p>
        </section>

        {/* Steps */}
        <section className="flex flex-col gap-6">
          <h2 className="text-3xl font-semibold text-on-surface border-b border-[#E5E7EB] pb-3">
            Four steps, start to finish
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {STEPS.map((step) => (
              <div
                key={step.title}
                className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)] flex flex-col gap-3"
              >
                <h3 className="text-xl font-semibold text-on-surface">{step.title}</h3>
                <p className="text-base text-on-surface-variant leading-relaxed">{step.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Editable worked example */}
        <section className="flex flex-col gap-6">
          <h2 className="text-3xl font-semibold text-on-surface border-b border-[#E5E7EB] pb-3">
            Try it now: an editable worked example
          </h2>
          <p className="text-base text-on-surface-variant max-w-3xl">
            Below is a real chord progression — the four chords behind hundreds of pop songs. Edit
            it: change chords, add bars, paste your own. The page recomputes the chroma profile and
            runs the same key-matching math as the site&apos;s detector on every keystroke, and the
            answer appears underneath the input.
          </p>

          {/* Input: visible at 320px and on desktop */}
          <div className="bg-white rounded-2xl p-4 md:p-6 border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)] flex flex-col gap-4 max-w-full">
            <label htmlFor="progression-input" className="text-base font-medium text-on-surface">
              Your chord progression (e.g. C G Am F)
            </label>
            <textarea
              id="progression-input"
              value={progression}
              onChange={(e) => setProgression(e.target.value)}
              rows={3}
              spellCheck={false}
              className="w-full min-w-0 max-w-full resize-y rounded-lg border border-outline-variant bg-[#FAF7F2] p-3 font-mono text-base text-on-surface focus:outline-none focus:ring-2 focus:ring-[#2563EB]/40"
              aria-describedby="progression-help"
            />
            <p id="progression-help" className="text-xs text-on-surface-variant">
              Supported chords: C, C#, Bb, Am, G7, Cmaj7, Dm7, Bdim, Dsus2, Gsus4 — separated by
              spaces, commas or bar lines (|).
            </p>
          </div>

          {/* Answer: below the tool input */}
          <div className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)] flex flex-col gap-4">
            <h3 className="text-xl font-semibold text-on-surface">The detector&apos;s answer</h3>
            {hasNotes && best ? (
              <>
                <div className="bg-[#FAF7F2] rounded-lg border border-outline-variant/30 p-6 text-center">
                  <div className="text-4xl font-bold text-primary">{best.label}</div>
                  <div className="text-sm text-on-surface-variant mt-1">Most likely key</div>
                  <div className="text-sm font-medium mt-2 text-on-surface-variant">
                    Camelot {best.camelot} · match strength {Math.round(best.score * 100)}%
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {alternatives.map((alt) => (
                    <div
                      key={alt.label}
                      className="bg-[#FAF7F2] rounded-lg border border-outline-variant/30 p-4 text-center"
                    >
                      <div className="text-lg font-semibold text-on-surface">{alt.label}</div>
                      <div className="text-xs text-on-surface-variant mt-1">
                        {alt.camelot} · {Math.round(alt.score * 100)}%
                      </div>
                    </div>
                  ))}
                </div>
                <div>
                  <div className="text-sm font-medium text-on-surface mb-2">
                    Chroma profile used (12 pitch classes)
                  </div>
                  <div className="grid grid-cols-6 sm:grid-cols-12 gap-1 text-center">
                    {chroma.map((v, i) => (
                      <div
                        key={i}
                        className="bg-surface rounded border border-outline-variant/30 py-1.5 px-1 flex flex-col items-center gap-0.5 min-w-0"
                      >
                        <span className="text-[10px] text-on-surface-variant uppercase truncate w-full">
                          {PITCH_NAMES[i]}
                        </span>
                        <span className="text-sm font-semibold text-primary tabular-nums">{v}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <p className="text-sm text-on-surface-variant">
                  For &quot;C G Am F&quot; the profile peaks on C, G and A, and the major-key
                  fingerprint centered on C correlates best — C Major, relative A Minor, Camelot
                  8B. Change a chord and watch the ranking move.
                </p>
              </>
            ) : (
              <p className="text-base text-on-surface-variant">
                Type at least one chord above (like C or Am) and the key result will appear here.
              </p>
            )}
          </div>
        </section>

        {/* Use the real audio tool */}
        <section className="bg-surface-container-lowest rounded-2xl p-6 md:p-8 border border-[#E5E7EB] flex flex-col items-start gap-3">
          <h2 className="text-2xl font-semibold text-on-surface">Have the audio file instead?</h2>
          <p className="text-base text-on-surface-variant leading-relaxed">
            Skip the chords: drop the song straight into the Key Finder and your browser builds the
            chroma profile from the actual recording — nothing is uploaded, and you get the key,
            relative key, Camelot code and a runner-up guess in seconds.
          </p>
          <Link
            href="/key-finder"
            className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-medium text-sm py-2 px-6 rounded-lg transition-colors inline-flex items-center gap-2"
          >
            Open the Key Finder
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </Link>
        </section>

        {/* Where to go next */}
        <section className="flex flex-col gap-4">
          <h2 className="text-2xl font-semibold text-on-surface">Keep going</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Link
              href="/key-finder"
              className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)] hover:border-primary transition-colors flex flex-col gap-2"
            >
              <h3 className="text-xl font-semibold text-primary">Key Finder</h3>
              <p className="text-base text-on-surface-variant">
                Detect the key of any audio file right in your browser — free, private, no upload.
              </p>
            </Link>
            <Link
              href="/chord-finder"
              className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)] hover:border-primary transition-colors flex flex-col gap-2"
            >
              <h3 className="text-xl font-semibold text-primary">Chord Finder</h3>
              <p className="text-base text-on-surface-variant">
                Get the time-stamped chord progression behind a song, plus a key estimate.
              </p>
            </Link>
            <Link
              href="/learn"
              className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)] hover:border-primary transition-colors flex flex-col gap-2"
            >
              <h3 className="text-xl font-semibold text-primary">Learn</h3>
              <p className="text-base text-on-surface-variant">
                Build the theory behind keys and notation from zero, one short lesson at a time.
              </p>
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
