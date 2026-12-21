import test from "node:test";
import assert from "node:assert/strict";
import { markAction, queueWrite, writeDecision } from "./perform";

const at = (s: Partial<Parameters<typeof writeDecision>[0]>) =>
  writeDecision({ ratio: 0, top: 0, bottom: 0, viewport: 900, state: "idle", ...s });

test("a character is written once 60% of it is in view and its top is above three quarters of the screen", () => {
  assert.equal(at({ ratio: 0.6, top: 600, bottom: 1000 }), "write");
  assert.equal(at({ ratio: 0.5, top: 600, bottom: 1000 }), "wait");
  assert.equal(at({ ratio: 0.9, top: 700, bottom: 1000 }), "wait");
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
