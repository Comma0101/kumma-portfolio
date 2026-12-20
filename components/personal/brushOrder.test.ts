import test from "node:test";
import assert from "node:assert/strict";
import { orderFragments } from "./brushOrder";
import type { Point } from "./pen";

test("fragments follow the reference stroke order", () => {
  const reference: Point[][] = [[[0, 0], [100, 0]], [[0, 100], [100, 100]]];
  const out = orderFragments([[[0, 100], [100, 100]], [[0, 0], [100, 0]]], reference, 10);
  assert.deepEqual(out.map((path) => path[0][1]), [0, 100]);
});

test("a fragment drawn backwards is turned to run with its stroke", () => {
  const out = orderFragments([[[100, 0], [0, 0]]], [[[0, 0], [100, 0]]], 10);
  assert.deepEqual(out[0][0], [0, 0]);
});

test("touching fragments of one movement merge into one path", () => {
  const out = orderFragments([[[0, 0], [50, 0]], [[55, 0], [100, 0]]], [[[0, 0], [100, 0]]], 10);
  assert.equal(out.length, 1);
});

test("far-apart fragments stay separate", () => {
  const out = orderFragments([[[0, 0], [30, 0]], [[70, 0], [100, 0]]], [[[0, 0], [100, 0]]], 10);
  assert.equal(out.length, 2);
});
