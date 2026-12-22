import test from "node:test";
import assert from "node:assert/strict";
import { BRUSH_CHARS, brushGlyphs } from "./brushGlyphs";
import { dabsOf } from "./brushDabs";
import { distanceToOutline, outlineSegments } from "./brushOutline";
import { brushRadii, brushStrokes } from "./brushStrokes";

test("every point of every character's outline is reached by some dab", () => {
  for (const c of BRUSH_CHARS) {
    const dabs = brushStrokes[c].flatMap((path, k) => dabsOf(path, brushRadii[c][k]));
    for (const [a] of outlineSegments(brushGlyphs[c].outline))
      assert.ok(dabs.some((d) => Math.hypot(a[0] - d.x, a[1] - d.y) <= d.r + 1.5), `${c} ${a}`);
  }
});

test("no dab reaches more than 6 units past the edge of its own stroke", () => {
  for (const c of BRUSH_CHARS) {
    const segs = outlineSegments(brushGlyphs[c].outline);
    brushStrokes[c].forEach((path, k) =>
      dabsOf(path, brushRadii[c][k]).forEach((d) =>
        assert.ok(d.r <= distanceToOutline([d.x, d.y], segs) + 6 + 1, `${c} movement ${k} at ${d.x},${d.y}`),
      ),
    );
  }
});

test("a character has at most 700 dabs", () => {
  for (const c of BRUSH_CHARS)
    assert.ok(brushStrokes[c].flatMap((p, k) => dabsOf(p, brushRadii[c][k])).length <= 700, c);
});

test("the outline flattens into joined segments, and distance is measured to the nearest one", () => {
  const segs = outlineSegments("M0 0L100 0L100 100Z");
  assert.equal(segs.length, 3);
  assert.deepEqual(segs[0], [[0, 0], [100, 0]]);
  assert.equal(distanceToOutline([50, 10], segs), 10);
  const curve = outlineSegments("M0 0Q50 100 100 0Z");
  assert.ok(curve.length > 10, "a quadratic is sampled, not cut straight");
  assert.ok(Math.abs(distanceToOutline([50, 50], curve)) < 1.5, "its apex is at y = 50");
});

test("dabs follow the path at an even spacing, each with its own radius plus the margin", () => {
  const dabs = dabsOf(
    [
      [0, 0],
      [80, 0],
    ],
    [10, 30],
  );
  assert.equal(dabs.length, 11);
  assert.deepEqual(dabs[0], { x: 0, y: 0, r: 16 });
  assert.deepEqual(dabs[10], { x: 80, y: 0, r: 36 });
  assert.ok(Math.abs(dabs[5].r - 26) < 1e-9);
});

test("the brush presses where it turns back: a sharp turn always gets its own dab", () => {
  // out 3 units into a corner and back, between two even-spaced dabs
  const dabs = dabsOf(
    [
      [0, 0],
      [10, 0],
      [13, 0],
      [10, 0],
      [30, 0],
    ],
    [5, 5, 2, 5, 5],
  );
  assert.ok(dabs.some((d) => d.x === 13 && d.y === 0 && d.r === 8), "the spur's tip");
  // writing order: out to the tip, back to 10, then on
  const tip = dabs.findIndex((d) => d.x === 13);
  const home = dabs.findIndex((d, k) => k > tip && d.x === 10);
  assert.ok(home > tip, "the brush comes back from the tip");
  for (let k = 1; k < dabs.length; k += 1) {
    const step = dabs[k].x - dabs[k - 1].x;
    if (k <= tip || k > home) assert.ok(step > 0, `forward at ${k}`);
    else assert.ok(step < 0, `back at ${k}`);
  }
});

test("a dab sits on every point of the centreline, so what the generator checks is what is drawn", () => {
  const path: [number, number][] = [
    [0, 0],
    [5, 1],
    [9, 4],
    [12, 9],
  ];
  const dabs = dabsOf(path, [20, 22, 21, 19]);
  for (const [x, y] of path) assert.ok(dabs.some((d) => d.x === x && d.y === y), `${x},${y}`);
});

test("where the stroke thins, the dabs close up, so a thin tip is still covered", () => {
  const thin = dabsOf(
    [
      [0, 0],
      [40, 0],
    ],
    [1, 1],
  );
  // dabs of radius 7 sit no more than 0.6 × 7 apart
  for (let k = 1; k < thin.length; k += 1) assert.ok(thin[k].x - thin[k - 1].x <= 4.2 + 1e-9, `${thin[k].x}`);
});
