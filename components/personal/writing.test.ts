import test from "node:test";
import assert from "node:assert/strict";
import { brushEase, fillOfWeight, footfallsReached, forward, strokeProgress, strokeWindows, writingPlan } from "./writing";

test("writing never goes backwards", () => {
  assert.equal(forward(0.6, 0.2), 0.6);
  assert.equal(forward(0.2, 0.6), 0.6);
  assert.equal(forward(0, -1), 0);
  assert.equal(forward(0.9, 2), 1);
});

test("each stroke gets a share of the scroll proportional to its length", () => {
  const w = strokeWindows([100, 300], 0.04);
  assert.equal(w[0].from, 0);
  assert.equal(w[1].to, 1);
  assert.ok(w[1].from > w[0].to);
  assert.ok(Math.abs((w[1].to - w[1].from) / (w[0].to - w[0].from) - 3) < 1e-9);
});

test("a stroke's own progress is 0 before its window and 1 after", () => {
  assert.equal(strokeProgress(0.1, { from: 0.2, to: 0.4 }), 0);
  assert.ok(Math.abs(strokeProgress(0.3, { from: 0.2, to: 0.4 }) - 0.5) < 1e-12);
  assert.equal(strokeProgress(0.9, { from: 0.2, to: 0.4 }), 1);
});

test("the brush takes 0.5 s per 1000 units, between 1.2 and 2.4 s, plus a 110 ms lift between movements", () => {
  const shi = writingPlan([326, 1343, 310, 792, 113, 236, 105]); // 省, 3225 units
  assert.ok(Math.abs(shi.total - (1.6125 + 6 * 0.11)) < 1e-9);
  assert.ok(Math.abs(writingPlan([200, 200]).total - (1.2 + 0.11)) < 1e-9);
  assert.ok(Math.abs(writingPlan([9000]).total - 2.4) < 1e-9);
  assert.ok(Math.abs(writingPlan([3000], 1.3).total - 1.5 * 1.3) < 1e-9);
});

test("each movement gets 70 ms plus its length's share, in order, with lifts between", () => {
  const { moves, total } = writingPlan([100, 300]);
  assert.equal(moves[0].from, 0);
  assert.ok(Math.abs(moves[1].from - moves[0].to - 0.11) < 1e-9);
  assert.ok(moves[1].to - moves[1].from > moves[0].to - moves[0].from);
  assert.ok(moves[0].to - moves[0].from >= 0.07);
  assert.ok(Math.abs(moves[1].to - total) < 1e-9);
});

test("the brush presses, sweeps and eases off", () => {
  assert.equal(brushEase(0), 0);
  assert.equal(brushEase(0.06), 0);
  assert.equal(brushEase(1), 1);
  assert.ok(Math.abs(brushEase(0.53) - 0.5) < 1e-9);
  for (let t = 0.07; t <= 1; t += 0.05) assert.ok(brushEase(t) >= brushEase(t - 0.05));
});

test("the walk's footfalls are counted as the scrub reaches each step", () => {
  assert.equal(footfallsReached(0), 0);
  assert.equal(footfallsReached(0.2), 1);
  assert.equal(footfallsReached(0.21), 2);
  assert.equal(footfallsReached(0.99), 5);
  assert.equal(footfallsReached(1), 5);
  assert.equal(footfallsReached(0.5, [0, 1, 2]), 1);
  let last = 0;
  for (let p = 0; p <= 1; p += 0.01) {
    const n = footfallsReached(p);
    assert.ok(n >= last, `monotonic at ${p}`);
    last = n;
  }
});

test("知's ink fills as the line's type does: by the type's weight, not by the scroll", () => {
  assert.equal(fillOfWeight(10), 0);
  assert.equal(fillOfWeight(150), 1);
  assert.equal(fillOfWeight(80), 0.5);
  assert.equal(fillOfWeight(200), 1);
  assert.equal(fillOfWeight(0), 0);
});
