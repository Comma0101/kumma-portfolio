import type { Point } from "./pen";

// Cursive joins strokes, so a traced character comes out as fragments in
// no particular order or direction. The regular-script medians of the same
// character know the standard stroke order: give each fragment to the
// stroke it lies along (both sets scaled to their own bounds, since the
// cursive form is not the regular one), turn it to run the way that stroke
// runs, order by stroke and by position along it, then join fragments the
// brush clearly did not lift between.

type Fit = { stroke: number; along: number; reversed: boolean };

const span = (values: number[]) => {
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  return { lo, size: hi - lo || 1 };
};

function normaliser(paths: Point[][]) {
  const points = paths.flat();
  const x = span(points.map((p) => p[0]));
  const y = span(points.map((p) => p[1]));
  return ([px, py]: Point): Point => [(px - x.lo) / x.size, (py - y.lo) / y.size];
}

// Distance from p to the polyline, and how far along it (0–1) the nearest point is.
function nearest(line: Point[], p: Point) {
  const lengths = line.slice(1).map((q, k) => Math.hypot(q[0] - line[k][0], q[1] - line[k][1]));
  const total = lengths.reduce((a, b) => a + b, 0) || 1;
  let best = { distance: Infinity, along: 0 };
  let walked = 0;
  for (let k = 0; k < lengths.length; k += 1) {
    const [ax, ay] = line[k];
    const [bx, by] = line[k + 1];
    const len2 = (bx - ax) ** 2 + (by - ay) ** 2;
    const t = len2 ? Math.min(1, Math.max(0, ((p[0] - ax) * (bx - ax) + (p[1] - ay) * (by - ay)) / len2)) : 0;
    const distance = Math.hypot(p[0] - (ax + t * (bx - ax)), p[1] - (ay + t * (by - ay)));
    if (distance < best.distance) best = { distance, along: (walked + t * lengths[k]) / total };
    walked += lengths[k];
  }
  if (line.length === 1) best = { distance: Math.hypot(p[0] - line[0][0], p[1] - line[0][1]), along: 0 };
  return best;
}

function fit(fragment: Point[], reference: Point[][]): Fit {
  let best = { stroke: 0, cost: Infinity };
  reference.forEach((line, stroke) => {
    const cost = fragment.reduce((sum, p) => sum + nearest(line, p).distance, 0) / fragment.length;
    if (cost < best.cost) best = { stroke, cost };
  });
  const line = reference[best.stroke];
  const start = nearest(line, fragment[0]).along;
  const end = nearest(line, fragment[fragment.length - 1]).along;
  return { stroke: best.stroke, along: Math.min(start, end), reversed: start > end };
}

export function orderFragments(fragments: Point[][], reference: Point[][], join = 60): Point[][] {
  const usable = fragments.filter((f) => f.length > 0);
  if (usable.length === 0) return [];
  const toFragment = normaliser(usable);
  const toReference = normaliser(reference.length ? reference : usable);
  const scaledReference = (reference.length ? reference : usable).map((line) => line.map(toReference));
  const placed = usable
    .map((fragment) => {
      const f = fit(fragment.map(toFragment), scaledReference);
      return { f, path: f.reversed ? [...fragment].reverse() : fragment };
    })
    .sort((a, b) => a.f.stroke - b.f.stroke || a.f.along - b.f.along);

  const paths: Point[][] = [];
  for (const { path } of placed) {
    const last = paths[paths.length - 1];
    const end = last?.[last.length - 1];
    if (end && Math.hypot(path[0][0] - end[0], path[0][1] - end[1]) <= join) {
      const same = path[0][0] === end[0] && path[0][1] === end[1];
      last.push(...(same ? path.slice(1) : path));
    } else {
      paths.push([...path]);
    }
  }
  return paths;
}
