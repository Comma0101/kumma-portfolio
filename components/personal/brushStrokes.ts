import { BRUSH_CHARS, brushGlyphs, type BrushChar } from "./brushGlyphs";
import { orderFragments } from "./brushOrder";
import { brushOverrides, type Movement } from "./brushOverrides";
import type { Point } from "./pen";

// Each character's writing paths, in the order the brush writes them.
function fromOverride(fragments: Point[][], movements: Movement[]): Point[][] {
  return movements.map((movement) =>
    movement.flatMap(({ i, reverse }) => (reverse ? [...fragments[i]].reverse() : fragments[i])),
  );
}

export const brushStrokes = Object.fromEntries(
  BRUSH_CHARS.map((char) => {
    const { fragments, reference } = brushGlyphs[char];
    const override = brushOverrides[char];
    return [char, override ? fromOverride(fragments, override) : orderFragments(fragments, reference)];
  }),
) as Record<BrushChar, Point[][]>;
