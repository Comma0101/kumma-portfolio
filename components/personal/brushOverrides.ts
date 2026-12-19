import type { BrushChar } from "./brushGlyphs";

// Hand corrections to the automatic stroke order, checked against the
// writing preview (/brush-preview/). Each inner list is one continuous
// movement of the brush: fragment indices in brushGlyphs[char].fragments,
// in writing order, reversed where flagged.
export type Movement = { i: number; reverse?: boolean }[];

export const brushOverrides: Partial<Record<BrushChar, Movement[]>> = {};
