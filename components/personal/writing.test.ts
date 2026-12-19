import test from "node:test";
import assert from "node:assert/strict";
import { forward, strokeProgress, strokeWindows } from "./writing";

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
