"use client";

import { useCallback, useRef, useState } from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { detectChordsFromBlob, type DetectedChord } from "@/lib/chord-finder";

const QUALITY_LABEL: Record<string, string> = {
  maj: "major",
  min: "minor",
  "7": "dominant 7th",
  maj7: "major 7th",
  min7: "minor 7th",
  dim: "diminished",
  sus2: "sus2",
  sus4: "sus4",
};

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function confidenceText(c: number): string {
  return c >= 0.6 ? "High" : c >= 0.35 ? "Medium" : "Low";
}

function confidenceClass(c: number): string {
  return c >= 0.6 ? "text-[#00873A]" : c >= 0.35 ? "text-[#B45309]" : "text-error";
}

interface Result {
  chords: DetectedChord[];
  key: string;
  confidence: number;
  duration: number;
}

function ChordFinderTool() {
  const [fileName, setFileName] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "analyzing" | "done" | "error">("idle");
  const [result, setResult] = useState<Result | null>(null);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const handleFile = useCallback(async (file: File) => {
    setFileName(file.name);
    setStatus("analyzing");
    setResult(null);
    try {
      const r = await detectChordsFromBlob(file);
      if (r.chords.length === 0) {
        setStatus("error");
      } else {
        setResult(r);
        setStatus("done");
      }
    } catch {
      setStatus("error");
    }
  }, []);

  const reset = () => {
    setFileName(null);
    setResult(null);
    setStatus("idle");
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <section className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)] flex flex-col gap-4">
      <header>
        <h2 className="text-2xl font-semibold text-on-surface">Find the Chords in an Audio File</h2>
        <p className="text-base text-on-surface-variant mt-1">
          Drop in an audio file and your browser analyzes its pitch content locally to detect the
          chord progression — with a confidence estimate for each chord. Nothing is ever uploaded.
        </p>
      </header>

      {status !== "done" ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragEnter={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={(e) => {
            e.preventDefault();
            setDragging(false);
          }}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            const file = e.dataTransfer.files?.[0];
            if (file) void handleFile(file);
          }}
          onClick={() => {
            if (status !== "analyzing") inputRef.current?.click();
          }}
          role="button"
          aria-disabled={status === "analyzing"}
          className={`flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed p-8 text-center transition-colors cursor-pointer select-none focus:outline-none focus:ring-2 focus:ring-[#2563EB]/40 ${
            status === "error"
              ? "border-error bg-[#ffdad6]/40"
              : dragging
                ? "border-[#2563EB] bg-[#eff4ff] ring-2 ring-[#2563EB]/30"
                : "border-outline-variant bg-[#FAF7F2] hover:border-[#2563EB]/60 hover:bg-[#eff4ff]/60"
          }`}
        >
          {status === "analyzing" ? (
            <div className="flex flex-col items-center gap-3" aria-live="polite">
              <span
                className="w-8 h-8 rounded-full border-[3px] border-[#c2c6d6] border-t-[#2563EB] animate-spin"
                aria-hidden="true"
              />
              <p className="text-base text-primary font-medium">Analyzing…</p>
              {fileName && <p className="text-xs text-on-surface-variant truncate">{fileName}</p>}
            </div>
          ) : (
            <>
              <svg className="w-8 h-8 text-on-surface-variant" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 16.5V9m0 0l-3 3m3-3l3 3M4 20h16" />
              </svg>
              <p className="text-sm text-on-surface-variant">
                Drag &amp; drop an audio file anywhere here, or{" "}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    inputRef.current?.click();
                  }}
                  className="text-primary font-medium hover:underline"
                >
                  choose a file
                </button>
              </p>
              <input
                ref={inputRef}
                type="file"
                accept="audio/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void handleFile(file);
                }}
              />
              {status === "error" && (
                <p
                  className="text-sm text-error bg-error-container text-on-error-container rounded-lg px-3 py-2 border border-error/30"
                  role="alert"
                >
                  Sorry, this file could not be analyzed. Please try another audio format.
                </p>
              )}
              {fileName && status === "idle" && (
                <p className="text-xs text-on-surface-variant">{fileName}</p>
              )}
            </>
          )}
        </div>
      ) : (
        result && (
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-[#FAF7F2] rounded-lg border border-outline-variant/30 p-6 text-center">
                <div className="text-4xl font-bold text-primary">{result.key || "—"}</div>
                <div className="text-sm text-on-surface-variant mt-1">Estimated key</div>
                <div className={`text-sm font-medium mt-2 ${confidenceClass(result.confidence)}`}>
                  Confidence: {confidenceText(result.confidence)}
                </div>
                {fileName && (
                  <div className="text-xs text-on-surface-variant mt-2 truncate">{fileName}</div>
                )}
              </div>
              <div className="bg-[#FAF7F2] rounded-lg border border-outline-variant/30 p-6 text-center">
                <div className="text-4xl font-bold text-on-surface tabular-nums">
                  {result.chords.length}
                </div>
                <div className="text-sm text-on-surface-variant mt-1">Chord segments detected</div>
                <div className="text-xs text-on-surface-variant mt-2">
                  {formatTime(result.duration)} analyzed
                </div>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <div className="text-sm font-medium text-on-surface">Detected chord progression</div>
              <ol className="flex flex-col gap-2">
                {result.chords.map((chord, i) => (
                  <li
                    key={`${chord.symbol}-${chord.start}-${i}`}
                    className="flex flex-wrap items-center gap-x-4 gap-y-1 bg-[#FAF7F2] rounded-lg border border-outline-variant/30 px-4 py-3"
                  >
                    <span className="text-xl font-semibold text-primary w-20">{chord.symbol}</span>
                    <span className="text-sm text-on-surface-variant">
                      {QUALITY_LABEL[chord.quality] ?? chord.quality}
                    </span>
                    <span className="text-xs text-on-surface-variant tabular-nums">
                      {formatTime(chord.start)} – {formatTime(chord.end)} ({chord.duration.toFixed(1)}s)
                    </span>
                    <span className={`text-xs font-medium ml-auto ${confidenceClass(chord.confidence)}`}>
                      Confidence: {confidenceText(chord.confidence)} ({Math.round(chord.confidence * 100)}%)
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        )
      )}

      <div className="flex items-center justify-between gap-4">
        <p className="text-xs text-on-surface-variant">
          Your file is decoded and analyzed locally in your browser. It never leaves your device.
        </p>
        {status === "done" && (
          <button
            onClick={reset}
            className="text-sm font-medium text-primary border border-primary rounded-lg px-4 py-2 hover:bg-primary/5 transition-colors shrink-0"
          >
            Analyze another file
          </button>
        )}
      </div>
    </section>
  );
}

const STEPS = [
  "Drop an audio file onto the panel above — drag it in or pick it from your device. Decoding starts immediately and stays on your machine.",
  "Wait a few seconds while the browser builds a chromagram from the recording and matches it against chord templates frame by frame.",
  "Read the result: a time-stamped chord progression, an estimated key and a confidence score per chord. Re-run it on a cleaner excerpt if a section looks off.",
];

const SYMBOL_TABLE: { symbol: string; name: string; example: string }[] = [
  { symbol: "C", name: "Major triad — no suffix", example: "C E G" },
  { symbol: "Am", name: "Minor triad (m)", example: "A C E" },
  { symbol: "G7", name: "Dominant 7th (7)", example: "G B D F" },
  { symbol: "Cmaj7", name: "Major 7th (maj7)", example: "C E G B" },
  { symbol: "Dm7", name: "Minor 7th (m7)", example: "D F A C" },
  { symbol: "Bdim", name: "Diminished triad (dim)", example: "B D F" },
  { symbol: "Dsus2", name: "Suspended 2nd (sus2)", example: "D E A" },
  { symbol: "Gsus4", name: "Suspended 4th (sus4)", example: "G C D" },
];

const AUDIO_TIPS = [
  {
    title: "Clear harmonic instruments help most",
    body: "Guitar or piano accompaniment with sustained chords gives the chromagram a clean pitch profile. Dense synths, distorted guitars or percussion-heavy mixes blur pitch classes and lower confidence.",
  },
  {
    title: "Give each chord time to settle",
    body: "Very fast chord changes get merged or dropped by the smoothing pass. If a section changes chords on every beat, slow the excerpt down or analyze a shorter window where chords last longer.",
  },
  {
    title: "Watch the vocals-to-accompaniment balance",
    body: "A loud lead vocal adds melody notes that don't belong to the underlying chord. Instrumentals, or mixes where the backing chords sit forward, produce noticeably better matches.",
  },
  {
    title: "Use short, representative excerpts",
    body: "Long tracks are analyzed from sampled frames. If the whole-song result looks noisy, cut out a verse or chorus and run just that passage — you'll often get a cleaner, more confident progression.",
  },
];

const FAQ = [
  {
    q: "Where does my audio go when I run the analyzer?",
    a: "Nowhere. Decoding, the FFT, the chromagram and the template matching all run inside this page using the Web Audio API. There is no upload step and no server-side processing of any kind.",
  },
  {
    q: "How many chords can this page identify?",
    a: "Eight qualities across all twelve roots: major, minor, dominant 7th, major 7th, minor 7th, diminished, sus2 and sus4. That covers the harmony of most pop, rock and folk material; more complex jazz voicings are reported as the closest supported quality.",
  },
  {
    q: "What do the confidence percentages next to each chord mean?",
    a: "Each score reflects how much of the segment's pitch energy fits the winning chord template versus the remaining pitch classes. Above roughly 70% you can usually play the chord as-is; below that, treat it as a suggestion and check it on your instrument.",
  },
  {
    q: "Can inversions or bass notes throw the result off?",
    a: "Yes. Slash chords like C/E put the third in the bass, and the matcher may read that as E minor. When the bass note matters, play through the progression and adjust inversions by ear.",
  },
  {
    q: "Which file types does the drop zone accept?",
    a: "Anything your browser can decode: MP3, WAV, M4A/AAC, OGG and FLAC work in current versions of Chrome, Edge, Firefox and Safari. If decoding fails, re-export the file as MP3 or WAV and try again.",
  },
];

export default function ChordFinderPage() {
  return (
    <>
      <Header />
      <main className="flex-grow flex flex-col max-w-[1280px] mx-auto w-full px-4 md:px-16 py-12 gap-12">
        {/* Hero + tool first */}
        <section className="flex flex-col gap-4 max-w-3xl">
          <h1 className="text-4xl md:text-5xl font-bold text-on-surface tracking-tight">
            Chord Finder — What Chords Are in This Song?
          </h1>
          <p className="text-lg text-on-surface-variant">
            Drop in an audio file and your browser analyzes its chroma content locally to detect
            the chord progression — every chord time-stamped with a confidence score, plus a key
            estimate. The file never leaves your device.
          </p>
        </section>

        <section>
          <ChordFinderTool />
        </section>

        {/* Three steps */}
        <section className="flex flex-col gap-6">
          <h2 className="text-3xl font-semibold text-on-surface border-b border-[#E5E7EB] pb-3">
            Identifying chords here takes three steps
          </h2>
          <ol className="grid grid-cols-1 md:grid-cols-3 gap-6 list-none">
            {STEPS.map((step, i) => (
              <li
                key={i}
                className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)] flex gap-4"
              >
                <span className="text-2xl font-bold text-primary shrink-0">{i + 1}</span>
                <p className="text-base text-on-surface-variant">{step}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Chord symbol reference */}
        <section className="flex flex-col gap-6">
          <h2 className="text-3xl font-semibold text-on-surface border-b border-[#E5E7EB] pb-3">
            Reading the output: what each chord symbol stands for
          </h2>
          <p className="text-base text-on-surface-variant max-w-3xl">
            The recognizer names chords with standard letter symbols plus a short suffix. Use this
            table to translate every symbol the tool can emit into its notes.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm bg-white rounded-2xl border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)]">
              <thead>
                <tr className="text-left border-b border-[#E5E7EB]">
                  <th className="px-4 py-3 font-semibold text-on-surface">Symbol in the result</th>
                  <th className="px-4 py-3 font-semibold text-on-surface">Chord quality</th>
                  <th className="px-4 py-3 font-semibold text-on-surface">Notes (C-root example)</th>
                </tr>
              </thead>
              <tbody>
                {SYMBOL_TABLE.map((row) => (
                  <tr key={row.symbol} className="border-b border-[#E5E7EB]/60 last:border-b-0">
                    <td className="px-4 py-3 font-semibold text-primary">{row.symbol}</td>
                    <td className="px-4 py-3 text-on-surface-variant">{row.name}</td>
                    <td className="px-4 py-3 text-on-surface-variant tabular-nums">{row.example}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Audio quality guide */}
        <section className="flex flex-col gap-6">
          <h2 className="text-3xl font-semibold text-on-surface border-b border-[#E5E7EB] pb-3">
            Which recordings give the sharpest detection
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {AUDIO_TIPS.map((tip) => (
              <div
                key={tip.title}
                className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)] flex flex-col gap-3"
              >
                <h3 className="text-xl font-semibold text-on-surface">{tip.title}</h3>
                <p className="text-base text-on-surface-variant">{tip.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Page-specific FAQ */}
        <section className="flex flex-col gap-6">
          <h2 className="text-3xl font-semibold text-on-surface border-b border-[#E5E7EB] pb-3">
            Questions people ask about this chord analyzer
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
      </main>
      <Footer />
    </>
  );
}
