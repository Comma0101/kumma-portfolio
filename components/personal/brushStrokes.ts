import { BRUSH_CHARS, brushGlyphs, type BrushChar } from "./brushGlyphs";
import { distanceToOutline, outlineSegments } from "./brushOutline";
import { brushOverrides } from "./brushOverrides";
import type { Point } from "./pen";

// Each character's writing paths, in the order the brush writes them, and
// the stroke's radius at every point of them (for the dabs, brushDabs.ts).
// Every chapter character has a hand-ordered override (brushOverrides.ts).
// Where one movement joins two fragments, the brush crosses the gap between
// them; points along that join are measured against the outline here, since
// only the override knows which fragments it joins. Measuring takes a few
// milliseconds a character, so it waits until the character is first
// written (its radii are asked for), not the page's load.
const JOIN_STEP = 4;

// null: a point on a join, measured on demand.
type Planned = { strokes: Point[][]; radii: (number | null)[][] };

function written(char: BrushChar): Planned {
  const { fragments, radii } = brushGlyphs[char];
  const movements = brushOverrides[char];
  if (!movements) throw new Error(`${char} has no hand-ordered override in brushOverrides.ts`);
  const strokes: Point[][] = [];
  const strokeRadii: (number | null)[][] = [];
  for (const movement of movements) {
    const path: Point[] = [];
    const rs: (number | null)[] = [];
    for (const { i, reverse } of movement) {
      const points = reverse ? [...fragments[i]].reverse() : fragments[i];
      const r = reverse ? [...radii[i]].reverse() : radii[i];
      const from = path[path.length - 1];
      if (from) {
        const to = points[0];
        const n = Math.ceil(Math.hypot(to[0] - from[0], to[1] - from[1]) / JOIN_STEP);
        for (let s = 1; s < n; s += 1) {
          path.push([from[0] + ((to[0] - from[0]) * s) / n, from[1] + ((to[1] - from[1]) * s) / n]);
          rs.push(null);
        }
      }
      path.push(...points);
      rs.push(...r);
    }
    strokes.push(path);
    strokeRadii.push(rs);
  }
  return { strokes, radii: strokeRadii };
}

const planned = Object.fromEntries(BRUSH_CHARS.map((char) => [char, written(char)])) as Record<BrushChar, Planned>;

export const brushStrokes = Object.fromEntries(BRUSH_CHARS.map((c) => [c, planned[c].strokes])) as Record<
  BrushChar,
  Point[][]
>;

function measured(char: BrushChar): number[][] {
  const segments = outlineSegments(brushGlyphs[char].outline);
  return planned[char].radii.map((rs, k) =>
    rs.map((r, j) => r ?? Math.max(1, Math.floor(distanceToOutline(brushStrokes[char][k][j], segments)))),
  );
}

export const brushRadii = {} as Record<BrushChar, number[][]>;
for (const char of BRUSH_CHARS) {
  let cached: number[][] | undefined;
  Object.defineProperty(brushRadii, char, { enumerable: true, get: () => (cached ??= measured(char)) });
}
