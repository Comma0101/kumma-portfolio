import test from "node:test";
import assert from "node:assert/strict";
import { markAction, nearlyWhole, queueWrite, readyToWrite, writeDecision } from "./perform";

const at = (s: Partial<Parameters<typeof writeDecision>[0]>) =>
  writeDecision({ ratio: 0, top: 0, bottom: 0, viewport: 900, state: "idle", ...s });

// A 400-unit character on a 900-unit screen, its ratio what the geometry gives.
const rising = (top: number) => {
  const bottom = top + 400;
  return { top, bottom, ratio: (Math.min(bottom, 900) - Math.max(top, 0)) / 400 };
};

test("a character is written only once it is nearly whole on screen and its top is above three quarters of it", () => {
  assert.equal(at(rising(500)), "write");
  assert.equal(at(rising(520)), "write");
  assert.equal(at(rising(540)), "wait");
  assert.equal(at(rising(600)), "wait");
});

test("a small character wholly in view still waits below three quarters of the screen", () => {
  assert.equal(at({ top: 700, bottom: 800, ratio: 1 }), "wait");
  assert.equal(at({ top: 650, bottom: 750, ratio: 1 }), "write");
});

test("a character taller than the screen is written once it fills nearly all of it", () => {
  assert.equal(at({ top: -20, bottom: 930, ratio: 900 / 950 }), "write");
  assert.equal(at({ top: 100, bottom: 1050, ratio: 800 / 950 }), "wait");
});

test("nearly whole means 95% of it in view, or of the screen when it is taller", () => {
  assert.equal(nearlyWhole(520, 920, 900), true);
  assert.equal(nearlyWhole(521, 921, 900), false);
  assert.equal(nearlyWhole(-30, 370, 900), false);
  assert.equal(nearlyWhole(-20, 380, 900), true);
  assert.equal(nearlyWhole(-20, 930, 900), true);
  assert.equal(nearlyWhole(0, 0, 900), false);
});

test("a character the reader has already passed is shown written", () => {
  assert.equal(at({ ratio: 0, top: -400, bottom: -10 }), "show");
});

test("a character that leaves the screen while it is written finishes at once", () => {
  assert.equal(at({ ratio: 0, top: 950, bottom: 1300, state: "writing" }), "finish");
  assert.equal(at({ ratio: 0, top: -400, bottom: -10, state: "writing" }), "finish");
  assert.equal(at({ ratio: 0.8, top: 200, bottom: 600, state: "writing" }), "wait");
});

test("a written character never re-arms, wherever it is", () => {
  for (const g of [
    { ratio: 0.9, top: 100, bottom: 500 },
    { ratio: 0, top: -400, bottom: -10 },
    { ratio: 0, top: 950, bottom: 1300 },
  ])
    assert.equal(at({ ...g, state: "written" }), "wait");
});

test("a second write waits until the first is done", async () => {
  const calls: string[] = [];
  let release = () => {};
  queueWrite(() => {
    calls.push("a:start");
    return new Promise<void>((resolve) => {
      release = () => {
        calls.push("a:done");
        resolve();
      };
    });
  });
  queueWrite(async () => {
    calls.push("b:start");
  });
  await new Promise((r) => setTimeout(r, 10));
  assert.deepEqual(calls, ["a:start"]);
  release();
  await new Promise((r) => setTimeout(r, 10));
  assert.deepEqual(calls, ["a:start", "a:done", "b:start"]);
});

test("a write that fails does not hold up the next", async () => {
  const calls: string[] = [];
  queueWrite(async () => {
    throw new Error("gone");
  });
  queueWrite(async () => {
    calls.push("next");
  });
  await new Promise((r) => setTimeout(r, 10));
  assert.deepEqual(calls, ["next"]);
});

test("a character its chapter asks for is written once it is in view, never off screen", () => {
  assert.equal(markAction({ decision: "write", trigger: "manual", armed: false }), "none");
  assert.equal(markAction({ decision: "write", trigger: "manual", armed: true }), "write");
  assert.equal(markAction({ decision: "write", trigger: "sight", armed: false }), "write");
  assert.equal(markAction({ decision: "show", trigger: "manual", armed: true }), "show");
  assert.equal(markAction({ decision: "finish", trigger: "sight", armed: false }), "finish");
  assert.equal(markAction({ decision: "wait", trigger: "manual", armed: true }), "none");
});

test("a reader who rests with a good part of a character in view is never left with a blank", () => {
  // 64% in view, as 行 stood on a 900px screen.
  const partly = { top: 611, bottom: 1061, viewport: 900 };
  assert.equal(readyToWrite({ ...partly, rested: false }), false);
  assert.equal(readyToWrite({ ...partly, rested: true }), true);
  // Only its top edge showing: it waits to be met.
  assert.equal(readyToWrite({ top: 800, bottom: 1250, viewport: 900, rested: true }), false);
  // Small and whole, but low on the screen.
  assert.equal(readyToWrite({ top: 700, bottom: 800, viewport: 900, rested: true }), true);
  assert.equal(at({ ...partly, ratio: 0.64, rested: true }), "write");
});

test("a character leaving over the top will never be more whole, so it is written at once", () => {
  assert.equal(readyToWrite({ top: -199, bottom: 251, viewport: 900, rested: false }), true);
  assert.equal(readyToWrite({ top: -440, bottom: 10, viewport: 900, rested: false }), false);
  assert.equal(at({ top: -199, bottom: 251, ratio: 0.56 }), "write");
});
