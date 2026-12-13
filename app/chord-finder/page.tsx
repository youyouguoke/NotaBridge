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
  sus4: "sus4",\};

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

const FEATURES = [
  {
    title: "Local chroma analysis",
    body: "The analyzer builds a chromagram (12 pitch-class energy profile) from the audio with an in-browser FFT, then matches each frame against templates for major, minor, 7th, major 7th, minor 7th, diminished and sus chords.",
  },
  {
    title: "Chord progression, not just one chord",
    body: "Frames are smoothed and merged into time-stamped chord segments, so you get the song's progression — where each chord starts, how long it lasts — not a single overall guess.",
  },
  {
    title: "Confidence on every chord",
    body: "Each segment carries a confidence score derived from how much of the frame's pitch energy sits inside the chord template versus outside it, so you know which chords to trust.",
  },
  {
    title: "Key estimate included",
    body: "Alongside the progression, the tool estimates the song's key from the most prominent chord roots, which helps you pick a capo position or transpose for your voice.",
  },];

const FAQ = [
  {
    q: "Is my audio file uploaded anywhere?",
    a: "No. The file is decoded and analyzed entirely in your browser with the Web Audio API. Nothing is sent to any server, and the file never leaves your device.",
  },
  {
    q: "Which file formats work?",
    a: "Anything your browser can decode — MP3, WAV, M4A/AAC, OGG and FLAC in most modern browsers. Long tracks are analyzed from a sampled portion of frames, which is enough to establish the main progression.",
  },
  {
    q: "What does the confidence percentage mean?",
    a: "It measures how much of the audio energy in a segment fits the detected chord template versus other pitch classes. High confidence means a clear, well-supported chord; low confidence suggests the passage is ambiguous, chromatic or sparse — trust your ear there.",
  },
  {
    q: "Why do some chords look wrong?",
    a: "Chord detection is a statistical match on pitch content. Inversions, passing tones and heavy reverb can shift a detection (e.g. a C/E detected as E minor). Treat the progression as a starting sketch and refine it by ear or with your instrument.",
  },
  {
    q: "Can I use this for any genre?",
    a: "Pop, rock and folk recordings with clear harmony work best. Dense jazz voicings, orchestral writing or heavily distorted metal will yield lower confidence and simpler chord approximations.",
  },
];

export default function ChordFinderPage() {
  return (
    <>
      <Header />
      <main className="flex-grow flex flex-col max-w-[1280px] mx-auto w-full px-4 md:px-16 py-12 gap-12">
        {/* Hero */}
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

        {/* Tool */}
        <section>
          <ChordFinderTool />
        </section>

        {/* Features */}
        <section className="flex flex-col gap-6">
          <h2 className="text-3xl font-semibold text-on-surface border-b border-[#E5E7EB] pb-3">
            How the chord finder works
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {FEATURES.map((card) => (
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

        {/* Related tools */}
        <section className="flex flex-col gap-4">
          <h2 className="text-2xl font-semibold text-on-surface">Related tools</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <a
              href="/key-finder"
              className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)] hover:border-primary transition-colors flex flex-col gap-2"
            >
              <h3 className="text-xl font-semibold text-primary">Key Finder</h3>
              <p className="text-base text-on-surface-variant">
                Drop in the same audio file to detect its musical key, relative key, Camelot code
                and a runner-up guess — also analyzed locally.
              </p>
            </a>
            <a
              href="/bpm-finder"
              className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)] hover:border-primary transition-colors flex flex-col gap-2"
            >
              <h3 className="text-xl font-semibold text-primary">BPM Finder</h3>
              <p className="text-base text-on-surface-variant">
                Tap tempo or analyze the file for its tempo, half/double speed readings and a
                confidence score — nothing uploaded.
              </p>
            </a>
            <a
              href="/convert"
              className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)] hover:border-primary transition-colors flex flex-col gap-2"
            >
              <h3 className="text-xl font-semibold text-primary">Converter</h3>
              <p className="text-base text-on-surface-variant">
                Type jianpu numbered notation and see it rendered as staff notation instantly —
                handy for writing out the chords you detected.
              </p>
            </a>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
