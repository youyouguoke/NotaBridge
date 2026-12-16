"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { TUNINGS, DEFAULT_TUNING_ID, detectPitch, nearestNote, type NearestNote, type Tuning } from "@/lib/tuner";

interface PitchReading {
  freq: number;
  note: NearestNote;
}

type MicStatus = "idle" | "starting" | "listening" | "denied" | "unsupported" | "error";

export default function Tuner() {
  const [tuningId, setTuningId] = useState(DEFAULT_TUNING_ID);
  const [activeString, setActiveString] = useState(0);
  const [status, setStatus] = useState<MicStatus>("idle");
  const [reading, setReading] = useState<PitchReading | null>(null);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);

  const tuning: Tuning = TUNINGS.find((t) => t.id === tuningId) ?? TUNINGS[0];
  const target = tuning.notes[activeString];

  const cleanup = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    void audioCtxRef.current?.close();
    audioCtxRef.current = null;
  }, []);

  useEffect(() => cleanup, [cleanup]);

  const start = useCallback(async () => {
    if (!navigator.mediaDevices?.getUserMedia || typeof window.AudioContext === "undefined") {
      setStatus("unsupported");
      return;
    }
    setStatus("starting");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
      });
      streamRef.current = stream;
      const ctx = new AudioContext();
      audioCtxRef.current = ctx;
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 2048;
      source.connect(analyser);
      const buf = new Float32Array(analyser.fftSize);
      setStatus("listening");

      const tick = () => {
        analyser.getFloatTimeDomainData(buf);
        const freq = detectPitch(buf, ctx.sampleRate);
        if (freq !== null) {
          setReading({ freq, note: nearestNote(freq) });
        }
        rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);
    } catch (err) {
      const name = err instanceof DOMException ? err.name : "";
      if (name === "NotAllowedError" || name === "SecurityError") setStatus("denied");
      else setStatus("error");
    }
  }, []);

  const stop = useCallback(() => {
    cleanup();
    setStatus("idle");
    setReading(null);
  }, [cleanup]);

  const cents = reading?.note.cents ?? null;
  const inTune = cents !== null && Math.abs(cents) <= 5;
  const near = cents !== null && Math.abs(cents) <= 5;
  const needlePct = cents === null ? 50 : Math.max(0, Math.min(100, ((cents + 50) / 100) * 100));

  const centsColor = cents === null ? "text-on-surface-variant" : inTune ? "text-[#00873A]" : Math.abs(cents) <= 15 ? "text-[#B45309]" : "text-error";

  return (
    <section className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-[0_10px_15px_-3px_rgba(31,41,55,0.04)] flex flex-col gap-5">
      <header>
        <h2 className="text-2xl font-semibold text-on-surface">Tune with your microphone</h2>
        <p className="text-base text-on-surface-variant mt-1">
          Pick your tuning and string, play the open string, and watch the needle. All pitch
          detection runs locally in your browser — your audio never leaves this device.
        </p>
      </header>

      {/* Tuning + string pickers */}
      <div className="flex flex-col md:flex-row gap-3">
        <label className="flex flex-col gap-1 flex-1">
          <span className="text-xs font-medium text-on-surface-variant">Tuning</span>
          <select
            value={tuningId}
            onChange={(e) => {
              setTuningId(e.target.value);
              setActiveString(0);
            }}
            className="rounded-lg border border-outline-variant bg-[#FAF7F2] px-3 py-2 text-sm text-on-surface"
          >
            <optgroup label="Guitar">
              {TUNINGS.filter((t) => t.instrument === "guitar").map((t) => (
                <option key={t.id} value={t.id}>{t.label}</option>
              ))}
            </optgroup>
            <optgroup label="Bass">
              {TUNINGS.filter((t) => t.instrument === "bass").map((t) => (
                <option key={t.id} value={t.id}>{t.label}</option>
              ))}
            </optgroup>
          </select>
        </label>
      </div>
      <div className="flex flex-wrap gap-2">
        {tuning.notes.map((note, i) => (
          <button
            key={`${note.name}-${i}`}
            type="button"
            onClick={() => setActiveString(i)}
            className={`min-w-[3.5rem] rounded-xl border px-4 py-3 text-base font-semibold transition-colors ${
              i === activeString
                ? "bg-primary text-on-primary border-primary"
                : "bg-[#FAF7F2] text-on-surface border-outline-variant hover:border-primary/60"
            }`}
            aria-pressed={i === activeString}
          >
            <span className="block text-xs font-normal opacity-70">String {i + 1}</span>
            {note.name}
          </button>
        ))}
      </div>

      {/* Mic control */}
      {status !== "listening" ? (
        <div className="flex flex-col gap-3">
          <button
            type="button"
            onClick={() => void start()}
            disabled={status === "starting"}
            className="self-start rounded-lg bg-primary text-on-primary px-6 py-3 text-sm font-semibold hover:opacity-90 transition-opacity disabled:opacity-60"
          >
            {status === "starting" ? "Starting microphone…" : "Enable microphone"}
          </button>
          {status === "denied" && (
            <div className="text-sm text-error bg-error-container text-on-error-container rounded-lg px-4 py-3 border border-error/30" role="alert">
              Microphone access was blocked. To use the tuner, click the microphone / lock icon in
              your browser&apos;s address bar and allow microphone access for this site, then press
              &quot;Enable microphone&quot; again. No audio is recorded or uploaded — everything is
              processed on your device.
            </div>
          )}
          {status === "unsupported" && (
            <div className="text-sm text-error bg-error-container text-on-error-container rounded-lg px-4 py-3 border border-error/30" role="alert">
              Your browser does not support microphone capture. Please try a recent version of
              Chrome, Edge, Safari or Firefox over HTTPS.
            </div>
          )}
          {status === "error" && (
            <div className="text-sm text-error bg-error-container text-on-error-container rounded-lg px-4 py-3 border border-error/30" role="alert">
              Could not start the microphone. Check that no other app is using it and try again.
            </div>
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-5" aria-live="polite">
          {/* Needle / cents gauge */}
          <div className="bg-[#FAF7F2] rounded-xl border border-outline-variant/30 p-6 flex flex-col items-center gap-3">
            <div className="text-sm text-on-surface-variant">
              Target: <span className="font-semibold text-primary">{target.name}</span> ({target.midi})
            </div>
            <div className="relative w-full max-w-md h-2 rounded-full bg-outline-variant/40">
              <div className="absolute left-1/2 -translate-x-1/2 top-[-6px] h-[20px] w-[2px] bg-primary" aria-hidden="true" />
              <div
                className="absolute top-[-4px] -translate-x-1/2 h-4 w-4 rounded-full transition-all duration-100"
                style={{ left: `${needlePct}%`, backgroundColor: near ? "#00873A" : "#B45309" }}
                aria-hidden="true"
              />
            </div>
            <div className="flex justify-between w-full max-w-md text-xs text-on-surface-variant">
              <span>−50 cents (flat)</span>
              <span>+50 cents (sharp)</span>
            </div>
            <div className="flex flex-wrap items-baseline justify-center gap-x-4 gap-y-1">
              <span className="text-5xl font-bold text-on-surface">{reading?.note.name ?? "—"}</span>
              <span className={`text-lg font-semibold ${centsColor}`}>
                {cents === null ? "Listening…" : `${cents > 0 ? "+" : ""}${cents} cents`}
              </span>
              <span className="text-sm text-on-surface-variant tabular-nums">
                {reading ? `${reading.freq.toFixed(1)} Hz / ${target.name} ≈ ${nearestNote(nearestNote(reading.freq).midi).freq.toFixed(1)} Hz` : ""}
              </span>
            </div>
            {inTune && (
              <div className="text-sm font-semibold text-[#00873A]">✓ In tune — hold it there!</div>
            )}
          </div>
          <button
            type="button"
            onClick={stop}
            className="self-start rounded-lg border border-primary text-primary px-6 py-3 text-sm font-semibold hover:bg-primary/5 transition-colors"
          >
            Stop microphone
          </button>
        </div>
      )}

      <p className="text-xs text-on-surface-variant">
        Everything runs locally in your browser with the Web Audio API. No audio is recorded,
        stored or uploaded.
      </p>
    </section>
  );
}
