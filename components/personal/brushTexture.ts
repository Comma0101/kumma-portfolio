import { resample } from "./ink";
import { random, type Point } from "./pen";

// 飞白, flying white: as the brush runs dry its hairs part and the paper
// shows through in thin streaks that run with the stroke. Each streak is a
// stretch of the writing path, shifted sideways by a fixed amount, starting
// only after the brush has begun to dry (startAt of the way along) — so
// the texture follows the brush, never a fixed direction across the page.
export function dryStreaks(
  path: Point[],
  seed: number,
  { count = 5, spread = 40, startAt = 0.35 }: { count?: number; spread?: number; startAt?: number } = {},
): Point[][] {
  const line = resample(path, 8);
  if (line.length < 3) return [];
  const along: number[] = [0];
  for (let k = 1; k < line.length; k += 1) {
    along.push(along[k - 1] + Math.hypot(line[k][0] - line[k - 1][0], line[k][1] - line[k - 1][1]));
  }
  const total = along[along.length - 1] || 1;
  const normal = (k: number): Point => {
    const a = line[Math.max(0, k - 1)];
    const b = line[Math.min(line.length - 1, k + 1)];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [-(b[1] - a[1]) / length, (b[0] - a[0]) / length];
  };
  const rand = random(seed);
  const streaks: Point[][] = [];
  for (let i = 0; i < count; i += 1) {
    const from = startAt + rand() * (0.85 - startAt);
    const to = Math.min(1, from + 0.15 + rand() * 0.3);
    const offset = (rand() * 2 - 1) * (spread / 2) * 0.9;
    const streak: Point[] = [];
    for (let k = 0; k < line.length; k += 1) {
      const f = along[k] / total;
      if (f < from || f > to) continue;
      const [nx, ny] = normal(k);
      streak.push([line[k][0] + nx * offset, line[k][1] + ny * offset]);
    }
    if (streak.length >= 2) streaks.push(streak);
  }
  return streaks;
}
