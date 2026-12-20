import type { BrushChar } from "./brushGlyphs";

// Hand corrections to the automatic stroke order. Each inner list is one
// continuous movement of the brush: fragment indices in
// brushGlyphs[char].fragments, in writing order, reversed where flagged.
export type Movement = { i: number; reverse?: boolean }[];

// Worked out 2026-12-19 from the traced fragments against standard stroke
// order (top to bottom, left to right, horizontal before the vertical that
// crosses it), keeping each joined cursive movement as one path. Checked
// 2026-12-20 stroke by stroke against the regular-script order and the
// font's own ink: a stroke is written from where the brush pressed to where
// it tapers. The glyphs are the full font's own (止 is the calligrapher's
// cursive form, the same one 正 is built on).
export const brushOverrides: Partial<Record<BrushChar, Movement[]>> = {
  "我": [
    // The brush lands in the blob at the top, turns, and sweeps the pie.
    [{ i: 0 }, { i: 2 }, { i: 1 }],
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
    // The cursive left part in one movement: down to the foot, then the
    // thin flick rising to its tip (it tapers upward).
    [{ i: 2 }, { i: 4 }, { i: 3, reverse: true }],
    [{ i: 0 }, { i: 1 }],
  ],
  "修": [
    // The left stroke goes down and flicks up across the vertical to a
    // tapered tip.
    [{ i: 4 }, { i: 13 }, { i: 11, reverse: true }, { i: 5, reverse: true }],
    // The tall vertical, its foot included.
    [{ i: 1 }, { i: 8 }, { i: 12 }, { i: 14 }, { i: 16 }],
    // The right half's pie, then the heng-pie: across, down, and the sweep
    // to the left that tapers to its point.
    [{ i: 0 }, { i: 2 }, { i: 3 }, { i: 7 }, { i: 6, reverse: true }],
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
    // The hooked entry of the lower part and its left side, in one movement.
    [{ i: 11 }, { i: 13 }, { i: 12, reverse: true }, { i: 14 }],
    [{ i: 8 }, { i: 10 }],
    [{ i: 9 }, { i: 15 }, { i: 16 }],
    [{ i: 17 }],
    [{ i: 18 }],
  ],
  "爱": [
    [{ i: 0 }, { i: 2 }],
    [{ i: 1 }, { i: 3 }],
    // Across, down the vertical, round the small loop on its right and on
    // down: one movement (the loop's inner edge lies within the brush).
    [{ i: 4 }, { i: 5 }, { i: 7 }, { i: 9 }, { i: 10 }, { i: 14 }, { i: 17 }],
    [{ i: 6 }],
    [{ i: 11 }, { i: 12, reverse: true }, { i: 13 }, { i: 16 }],
    [{ i: 15 }],
  ],
};
