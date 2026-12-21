import test from "node:test";
import assert from "node:assert/strict";
import { BRUSH_CHARS, brushGlyphs } from "./brushGlyphs";
import { brushOverrides } from "./brushOverrides";
import { brushRadii, brushStrokes } from "./brushStrokes";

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


type P = [number, number];
const close = (a: readonly number[], b: readonly number[], d = 2) => Math.hypot(a[0] - b[0], a[1] - b[1]) <= d;
const end = (path: readonly (readonly number[])[]) => path[path.length - 1];
const piece = (c: (typeof BRUSH_CHARS)[number], i: number) => brushGlyphs[c].fragments[i] as P[];

test("the brush reaches every part of every character (all ink within its width of the path)", () => {
  for (const c of BRUSH_CHARS) {
    const written = brushStrokes[c].flat();
    for (const fragment of brushGlyphs[c].fragments) {
      for (const p of fragment) {
        assert.ok(written.some((q) => close(p, q, 60)), `${c}: ink at ${p} is never reached`);
      }
    }
  }
});

test("wo: the first pie is one movement, the brush lands and sweeps without lifting", () => {
  assert.equal(brushStrokes["我"].length, 5);
  assert.ok(close(end(brushStrokes["我"][0]), end(piece("我", 1))));
});

test("xing: the cursive left part is one movement, ending in the flick that rises to its tip", () => {
  const left = brushStrokes["行"][0];
  assert.equal(brushStrokes["行"].length, 2);
  assert.ok(close(end(left), piece("行", 3)[0]), "ends at the flick's tip");
  assert.ok(end(left)[1] < Math.max(...left.map((p) => p[1])) - 300, "the flick rises");
});

test("xiu: the left stroke's flick rises to its tip, the vertical keeps its foot, the heng-pie sweeps left", () => {
  const strokes = brushStrokes["修"];
  assert.ok(close(end(strokes[0]), piece("修", 5)[0]), "flick ends at its tip");
  const vertical = strokes.find((s) => close(s[0], piece("修", 1)[0]))!;
  assert.ok(vertical.some((p) => close(p, piece("修", 14)[0])), "foot is part of the vertical");
  assert.ok(strokes.some((s) => close(end(s), piece("修", 6)[0])), "sweep ends at its tapered left tip");
  assert.ok(!strokes.some((s) => s.length < 12), "no stray dab of its own");
});

test("jue: the hooked entry of jian and its left side are one movement", () => {
  const entry = brushStrokes["觉"].find((s) => close(s[0], piece("觉", 11)[0]))!;
  assert.ok(entry.some((p) => close(p, end(piece("觉", 14)))));
});

test("ai: the brush goes back to the junction under the horizontal only once", () => {
  const junction = piece("爱", 9)[0];
  const returns = brushStrokes["爱"].filter((s) => close(s[0], junction, 30));
  assert.equal(returns.length, 1);
});

test("every fragment point has a stroke radius", () => {
  for (const c of BRUSH_CHARS) {
    const { fragments, radii } = brushGlyphs[c];
    assert.equal(radii.length, fragments.length, c);
    fragments.forEach((fragment, i) => {
      assert.equal(radii[i].length, fragment.length, `${c} fragment ${i}`);
      for (const r of radii[i]) assert.ok(Number.isInteger(r) && r >= 1 && r <= 160, `${c} fragment ${i}: ${r}`);
    });
  }
});

test("every chapter character has a hand-ordered override, with radii point for point", () => {
  for (const c of BRUSH_CHARS) {
    assert.ok(brushOverrides[c], `${c} has no override`);
    assert.equal(brushRadii[c].length, brushStrokes[c].length, c);
    brushStrokes[c].forEach((path, k) => assert.equal(brushRadii[c][k].length, path.length, `${c} movement ${k}`));
  }
});

test("the strokes load without measuring outlines: a character's radii are measured when first asked for", () => {
  for (const c of BRUSH_CHARS) {
    const own = Object.getOwnPropertyDescriptor(brushRadii, c);
    assert.ok(own && typeof own.get === "function", `${c} radii are measured on demand`);
    assert.equal(brushRadii[c], brushRadii[c], `${c} measured once`);
  }
});
