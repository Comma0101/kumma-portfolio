import type { Point } from "./pen";

export type Dab = { x: number; y: number; r: number };

// The round marks the brush leaves along one movement, each as wide as the
// stroke is there (the radius measured by scripts/brush-glyphs.py) plus a
// small margin, so a movement uncovers its own stroke and nothing of its
// neighbours.
//
// There is a dab on every point of the centreline: the generator spaces those
// points and checks that their discs cover the ink, so what it checks is what
// is drawn (a short press into a corner included). Where two points are
// farther apart than the local spacing (the join between two fragments, or a
// plain path), dabs are added evenly between them: never more than `spacing`
// apart, and closer where the stroke thins (0.6 of a dab's radius), so a thin
// tip is covered without gaps.
export function dabsOf(path: Point[], radii: number[], spacing = 8, margin = 6): Dab[] {
  if (path.length === 0) return [];
  const dabs: Dab[] = [{ x: path[0][0], y: path[0][1], r: radii[0] + margin }];
  for (let k = 1; k < path.length; k += 1) {
    const [a, b] = [path[k - 1], path[k]];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (length === 0) continue;
    const [ra, rb] = [radii[k - 1] + margin, radii[k] + margin];
    const n = Math.ceil(length / Math.min(spacing, 0.6 * Math.min(ra, rb)) - 1e-9);
    for (let s = 1; s <= n; s += 1) {
      const t = s / n;
      dabs.push(
        s === n ? { x: b[0], y: b[1], r: rb } : { x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t, r: ra + (rb - ra) * t },
      );
    }
  }
  return dabs;
}
