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
