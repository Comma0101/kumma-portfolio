import test from "node:test";
import assert from "node:assert/strict";
import { beatOnSight } from "./useBeat";

const sight = (s: Partial<Parameters<typeof beatOnSight>[0]>) =>
  beatOnSight({ isIntersecting: false, top: 0, bottom: 0, viewport: 900, played: false, ...s });

test("a beat first seen above the screen is simply finished", () => {
  assert.equal(sight({ isIntersecting: false, top: -300, bottom: -20 }), "finish");
});

test("a beat the reader scrolls back up into is finished, not played", () => {
  assert.equal(sight({ isIntersecting: true, top: -50, bottom: 200 }), "finish");
});

test("a beat met from below plays", () => {
  assert.equal(sight({ isIntersecting: true, top: 500, bottom: 700 }), "play");
});

test("a beat still below the screen waits", () => {
  assert.equal(sight({ isIntersecting: false, top: 1000, bottom: 1200 }), "wait");
});

test("a beat that has played never plays again", () => {
  for (const g of [
    { isIntersecting: true, top: 500, bottom: 700 },
    { isIntersecting: false, top: -300, bottom: -20 },
    { isIntersecting: true, top: -50, bottom: 200 },
  ])
    assert.equal(sight({ ...g, played: true }), "wait");
});
