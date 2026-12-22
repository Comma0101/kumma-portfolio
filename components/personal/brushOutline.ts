import type { Point } from "./pen";

// A glyph outline (absolute M/L/H/V/Q/C/Z, as scripts/brush-glyphs.py writes
// it) flattened into straight segments: curves are sampled about every 4
// units, the same rule the generator uses when it measures stroke widths.
const STEP = 4;

export function outlineSegments(d: string): Array<[Point, Point]> {
  const tokens = d.match(/[A-Za-z]|-?\d*\.?\d+(?:e-?\d+)?/g) ?? [];
  const segments: Array<[Point, Point]> = [];
  let at = 0;
  let command = "";
  let current: Point = [0, 0];
  let start: Point = [0, 0];
  const num = () => Number(tokens[at++]);
  const line = (to: Point) => {
    if (to[0] !== current[0] || to[1] !== current[1]) segments.push([current, to]);
    current = to;
  };
  const curve = (controls: Point[], to: Point) => {
    const points = [current, ...controls, to];
    let reach = 0;
    for (let k = 1; k < points.length; k += 1)
      reach += Math.hypot(points[k][0] - points[k - 1][0], points[k][1] - points[k - 1][1]);
    const n = Math.max(1, Math.ceil(reach / STEP));
    const from = current;
    for (let s = 1; s <= n; s += 1) {
      const t = s / n;
      const u = 1 - t;
      const p: Point =
        controls.length === 1
          ? [
              u * u * from[0] + 2 * u * t * controls[0][0] + t * t * to[0],
              u * u * from[1] + 2 * u * t * controls[0][1] + t * t * to[1],
            ]
          : [
              u * u * u * from[0] + 3 * u * u * t * controls[0][0] + 3 * u * t * t * controls[1][0] + t * t * t * to[0],
              u * u * u * from[1] + 3 * u * u * t * controls[0][1] + 3 * u * t * t * controls[1][1] + t * t * t * to[1],
            ];
      line(s === n ? to : p);
    }
  };
  while (at < tokens.length) {
    if (/[A-Za-z]/.test(tokens[at])) command = tokens[at++];
    switch (command) {
      case "M":
        current = [num(), num()];
        start = current;
        command = "L";
        break;
      case "L":
        line([num(), num()]);
        break;
      case "H":
        line([num(), current[1]]);
        break;
      case "V":
        line([current[0], num()]);
        break;
      case "Q": {
        const c: Point = [num(), num()];
        curve([c], [num(), num()]);
        break;
      }
      case "C": {
        const c1: Point = [num(), num()];
        const c2: Point = [num(), num()];
        curve([c1, c2], [num(), num()]);
        break;
      }
      case "Z":
      case "z":
        line(start);
        command = "";
        break;
      default:
        throw new Error(`outlineSegments: unsupported command ${command}`);
    }
  }
  return segments;
}

export function distanceToOutline(p: Point, segments: Array<[Point, Point]>): number {
  let best = Infinity;
  for (const [a, b] of segments) {
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy)));
    best = Math.min(best, Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy));
  }
  return best;
}
