import test from "node:test";
import assert from "node:assert/strict";
import { BRUSH_CHARS, brushGlyphs } from "./brushGlyphs";
import { brushStrokes } from "./brushStrokes";

test("the eight chapter characters, in the arc's order", () => {
  assert.equal(BRUSH_CHARS.join(""), "我省知行修止觉爱");
});

test("every outline is a closed, finite path", () => {
  for (const c of BRUSH_CHARS) {
    const d = brushGlyphs[c].outline;
    assert.match(d, /^M/);
    assert.match(d, /Z/i);
    assert.ok(!/NaN|Infinity/.test(d), c);
  }
});

test("every writing path lies on its character", () => {
  for (const c of BRUSH_CHARS) {
    const b = brushGlyphs[c].box;
    for (const path of brushStrokes[c]) {
      assert.ok(path.length >= 2, c);
      for (const [x, y] of path) {
        assert.ok(
          x >= b.x - 40 && x <= b.x + b.width + 40 && y >= b.y - 40 && y <= b.y + b.height + 40,
          `${c} ${x},${y}`,
        );
      }
    }
  }
});

test("every traced fragment is written", () => {
  for (const c of BRUSH_CHARS) {
    const points = new Set(brushStrokes[c].flat().map((p) => p.join()));
    for (const fragment of brushGlyphs[c].fragments) {
      const a = fragment[0].join();
      const z = fragment[fragment.length - 1].join();
      assert.ok(points.has(a) || points.has(z), c);
    }
  }
});
