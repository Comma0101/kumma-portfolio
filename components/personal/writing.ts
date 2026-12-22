import { stepJumps } from "./pen";

// The reader's scroll writes a character; ink once written stays written,
// so the progress the page shows only ever moves forward.
export function forward(previous: number, next: number): number {
  return Math.min(1, Math.max(0, previous, next));
}

export type Window = { from: number; to: number };

// One character's progress (0–1) shared among its strokes: each stroke gets
// a share proportional to its length, with a short lift of the brush (gap)
// between strokes.
export function strokeWindows(lengths: number[], gap = 0.04): Window[] {
  const n = lengths.length;
  if (n === 0) return [];
  const lift = n > 1 ? Math.min(gap, 0.5 / (n - 1)) : 0;
  const total = lengths.reduce((a, b) => a + b, 0);
  const share = (k: number) => (total > 0 ? lengths[k] / total : 1 / n);
  const room = 1 - lift * (n - 1);
  const windows: Window[] = [];
  let at = 0;
  for (let k = 0; k < n; k += 1) {
    const to = k === n - 1 ? 1 : at + room * share(k);
    windows.push({ from: at, to });
    at = to + lift;
  }
  return windows;
}

export function strokeProgress(progress: number, { from, to }: Window): number {
  if (to <= from) return progress >= to ? 1 : 0;
  return Math.min(1, Math.max(0, (progress - from) / (to - from)));
}

// The brush's tempo: a character is written on the clock, not by the scroll.
// Its strokes take 0.5 s per 1000 units of centreline, held between 1.2 and
// 2.4 s (× scale: 爱 is written slower). Each movement gets 70 ms plus a share
// of the rest in proportion to its length, and the brush lifts for 110 ms
// between movements. Times are in seconds from the first touch.
const PER_UNIT = 0.5 / 1000;
const SHORTEST = 1.2;
const LONGEST = 2.4;
const EACH = 0.07;
const LIFT = 0.11;

export function writingPlan(lengths: number[], scale = 1): { moves: Window[]; total: number } {
  const n = lengths.length;
  if (n === 0) return { moves: [], total: 0 };
  const length = lengths.reduce((a, b) => a + b, 0);
  const strokes = Math.min(LONGEST, Math.max(SHORTEST, length * PER_UNIT)) * scale;
  const rest = Math.max(0, strokes - EACH * n);
  const moves: Window[] = [];
  let at = 0;
  for (let k = 0; k < n; k += 1) {
    const share = length > 0 ? lengths[k] / length : 1 / n;
    const to = at + EACH + rest * share;
    moves.push({ from: at, to });
    at = to + LIFT;
  }
  return { moves, total: moves[n - 1].to };
}

// Within a movement: the brush presses (the first 6% held still), then sweeps
// with a quadratic ease in and out.
export function brushEase(t: number): number {
  if (t <= 0.06) return 0;
  if (t >= 1) return 1;
  const u = (t - 0.06) / 0.94;
  return u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u);
}

// Steps writes its character in footfalls, one with each step the sentence
// takes: the walk's scrub timeline gives each step an equal share, the k-th
// step starting at k / n of it. How many steps the scrub has begun.
export function footfallsReached(progress: number, jumps = stepJumps()): number {
  const n = Math.max(0, jumps.length - 1);
  let reached = 0;
  for (let k = 0; k < n; k += 1) if (progress > k / n) reached += 1;
  return reached;
}

// 知's ink fills as "The body catches up." fills: by how far the type's
// weight has come (10 → 150), not by the scroll's straight progress.
export function fillOfWeight(weight: number, from = 10, to = 150): number {
  return Math.min(1, Math.max(0, (weight - from) / (to - from)));
}
