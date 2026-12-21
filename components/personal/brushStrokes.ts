import { BRUSH_CHARS, brushGlyphs, type BrushChar } from "./brushGlyphs";
import { distanceToOutline, outlineSegments } from "./brushOutline";
import { brushOverrides } from "./brushOverrides";
import type { Point } from "./pen";

// Each character's writing paths, in the order the brush writes them, and
// the stroke's radius at every point of them (for the dabs, brushDabs.ts).
// Every chapter character has a hand-ordered override (brushOverrides.ts).
// Where one movement joins two fragments, the brush crosses the gap between
// them; points along that join are measured against the outline here, since
// only the override knows which fragments it joins.
const JOIN_STEP = 4;

function written(char: BrushChar): { strokes: Point[][]; radii: number[][] } {
  const { fragments, radii, outline } = brushGlyphs[char];
  const movements = brushOverrides[char];
  if (!movements) throw new Error(`${char} has no hand-ordered override in brushOverrides.ts`);
  let segments: ReturnType<typeof outlineSegments> | undefined;
  const strokes: Point[][] = [];
  const strokeRadii: number[][] = [];
  for (const movement of movements) {
    const path: Point[] = [];
    const rs: number[] = [];
    for (const { i, reverse } of movement) {
      const points = reverse ? [...fragments[i]].reverse() : fragments[i];
      const r = reverse ? [...radii[i]].reverse() : radii[i];
      const from = path[path.length - 1];
      if (from) {
        const to = points[0];
        const n = Math.ceil(Math.hypot(to[0] - from[0], to[1] - from[1]) / JOIN_STEP);
        for (let s = 1; s < n; s += 1) {
          const q: Point = [from[0] + ((to[0] - from[0]) * s) / n, from[1] + ((to[1] - from[1]) * s) / n];
          segments ??= outlineSegments(outline);
          path.push(q);
          rs.push(Math.max(1, Math.floor(distanceToOutline(q, segments))));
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

const all = Object.fromEntries(BRUSH_CHARS.map((char) => [char, written(char)])) as Record<
  BrushChar,
  ReturnType<typeof written>
>;

export const brushStrokes = Object.fromEntries(BRUSH_CHARS.map((c) => [c, all[c].strokes])) as Record<
  BrushChar,
  Point[][]
>;

export const brushRadii = Object.fromEntries(BRUSH_CHARS.map((c) => [c, all[c].radii])) as Record<
  BrushChar,
  number[][]
>;
