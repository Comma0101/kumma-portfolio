import type { BrushChar } from "./brushGlyphs";

// Hand corrections to the automatic stroke order, checked against the
// writing preview (/brush-preview/). Each inner list is one continuous
// movement of the brush: fragment indices in brushGlyphs[char].fragments,
// in writing order, reversed where flagged.
export type Movement = { i: number; reverse?: boolean }[];

// Worked out 2026-12-19 from the traced fragments against standard stroke
// order (top to bottom, left to right, horizontal before the vertical that
// crosses it), keeping each joined cursive movement as one path.
export const brushOverrides: Partial<Record<BrushChar, Movement[]>> = {
  "我": [
    [{ i: 0 }, { i: 2 }],
    [{ i: 1 }],
    [{ i: 4 }, { i: 7 }],
    [{ i: 3 }, { i: 6 }, { i: 5 }, { i: 9 }],
    [{ i: 11 }, { i: 12 }, { i: 13 }, { i: 10, reverse: true }],
    [{ i: 8 }],
  ],
  "省": [
    [{ i: 0 }, { i: 1 }, { i: 4 }],
    [{ i: 3 }, { i: 2 }, { i: 5 }, { i: 7 }],
    [{ i: 8 }, { i: 9 }],
    [{ i: 6 }],
    [{ i: 10 }, { i: 12 }],
    [{ i: 11 }, { i: 13 }],
    [{ i: 14 }],
  ],
  "知": [
    [{ i: 0 }],
    [{ i: 2 }, { i: 4, reverse: true }, { i: 5 }],
    [{ i: 3 }],
    [{ i: 1 }],
  ],
  "行": [
    [{ i: 2 }],
    [{ i: 3 }, { i: 4 }],
    [{ i: 0 }, { i: 1 }],
  ],
  "修": [
    [{ i: 4 }, { i: 13 }, { i: 11, reverse: true }],
    [{ i: 1 }, { i: 8 }, { i: 12 }, { i: 16 }],
    [{ i: 14 }],
    [{ i: 5 }],
    [{ i: 0 }, { i: 2 }, { i: 3 }],
    [{ i: 6 }, { i: 7 }],
    [{ i: 9 }, { i: 10 }],
    [{ i: 15 }, { i: 17 }],
  ],
  "止": [
    [{ i: 2 }],
    [{ i: 3 }],
    [{ i: 1 }, { i: 4 }],
    [{ i: 0 }],
  ],
  "觉": [
    [{ i: 1 }, { i: 5, reverse: true }, { i: 4 }],
    [{ i: 2 }, { i: 3 }, { i: 0 }],
    [{ i: 7 }, { i: 6 }],
    [{ i: 11 }, { i: 13 }],
    [{ i: 12, reverse: true }, { i: 14 }],
    [{ i: 8 }, { i: 10 }],
    [{ i: 9 }, { i: 15 }, { i: 16 }],
    [{ i: 17 }],
    [{ i: 18 }],
  ],
  "爱": [
    [{ i: 0 }, { i: 2 }],
    [{ i: 1 }, { i: 3 }],
    [{ i: 4 }, { i: 5 }],
    [{ i: 9 }, { i: 10 }],
    [{ i: 7 }, { i: 8 }, { i: 14 }, { i: 17 }],
    [{ i: 6 }],
    [{ i: 11 }, { i: 12, reverse: true }, { i: 13 }, { i: 16 }],
    [{ i: 15 }],
  ],
};
