import test from "node:test";
import assert from "node:assert/strict";
import { tornEdge } from "./edge";

const numbers = (d: string) => (d.match(/-?\d+(\.\d+)?/g) ?? []).map(Number);

test("a torn edge is one closed shape", () => {
  const d = tornEdge(7);
  assert.match(d, /^M/);
  assert.match(d, /Z$/);
});

test("the tear stays within its depth and spans the width", () => {
  const n = numbers(tornEdge(7));
  const xs = n.filter((_, i) => i % 2 === 0);
  const ys = n.filter((_, i) => i % 2 === 1);
  assert.equal(Math.min(...xs), 0);
  assert.equal(Math.max(...xs), 1440);
  assert.ok(ys.every((y) => y >= 0 && y <= 28));
});

test("the same seed tears the same way", () => {
  assert.equal(tornEdge(7), tornEdge(7));
  assert.notEqual(tornEdge(7), tornEdge(8));
});
