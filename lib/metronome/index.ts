/**
 * Metronome tempo helpers. All computation is local — no network calls.
 */

export interface TimeSignature {
  beats: number; // beats per measure
  unit: number; // note value that gets one beat
}

export const TIME_SIGNATURES: TimeSignature[] = [
  { beats: 2, unit: 4 },
  { beats: 3, unit: 4 },
  { beats: 4, unit: 4 },
  { beats: 6, unit: 8 },
  { beats: 5, unit: 4 },
  { beats: 7, unit: 8 },
];

export function formatTimeSignature(ts: TimeSignature): string {
  return `${ts.beats}/${ts.unit}`;
}

export const MIN_BPM = 30;
export const MAX_BPM = 300;

export function clampBpm(bpm: number): number {
  if (!Number.isFinite(bpm)) return 120;
  return Math.min(MAX_BPM, Math.max(MIN_BPM, Math.round(bpm)));
}

// Ignore taps that are too far apart (user stopped tapping).
const MAX_INTERVAL_MS = 2500;
// Use the last N intervals for a stable, responsive average.
const TAP_WINDOW = 8;

/**
 * Adds a tap timestamp to a rolling window and returns the new list.
 */
export function addTap(taps: number[], now: number): number[] {
  return [...taps, now].filter(
    (ts) => now - ts <= MAX_INTERVAL_MS * (taps.length ? 2 : 1)
  );
}

/**
 * Average BPM implied by the recent taps, or null when there are fewer than
 * two taps in the window.
 */
export function tapsToBpm(taps: number[]): number | null {
  if (taps.length < 2) return null;
  const recent = taps.slice(-(TAP_WINDOW + 1));
  const intervals: number[] = [];
  for (let i = 1; i < recent.length; i++) {
    intervals.push(recent[i] - recent[i - 1]);
  }
  const avg = intervals.reduce((a, b) => a + b, 0) / intervals.length;
  return clampBpm(60000 / avg);
}

/**
 * Milliseconds per beat at the given tempo.
 */
export function beatDurationMs(bpm: number): number {
  return 60000 / bpm;
}
