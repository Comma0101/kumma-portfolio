import test from "node:test";
import assert from "node:assert/strict";
import { dryStreaks } from "./brushTexture";
import type { Point } from "./pen";

const path: Point[] = Array.from({ length: 50 }, (_, i) => [i * 10, Math.sin(i / 8) * 60]);

// The nearest point of the path to p: its distance, its tangent angle, and
// how far along the path (0–1) it lies.
function nearest(line: Point[], p: Point) {
  const lengths = line.slice(1).map((q, k) => Math.hypot(q[0] - line[k][0], q[1] - line[k][1]));
  const total = lengths.reduce((a, b) => a + b, 0);
  let best = { distance: Infinity, angle: 0, along: 0 };
  let walked = 0;
  for (let k = 0; k < lengths.length; k += 1) {
    const [ax, ay] = line[k];
    const [bx, by] = line[k + 1];
    const t = Math.min(1, Math.max(0, ((p[0] - ax) * (bx - ax) + (p[1] - ay) * (by - ay)) / lengths[k] ** 2));
    const distance = Math.hypot(p[0] - (ax + t * (bx - ax)), p[1] - (ay + t * (by - ay)));
    if (distance < best.distance) {
      best = { distance, angle: Math.atan2(by - ay, bx - ax), along: (walked + t * lengths[k]) / total };
    }
    walked += lengths[k];
  }
  return best;
}
const angleDiff = (a: number, b: number) => Math.atan2(Math.sin(a - b), Math.cos(a - b));

test("dry streaks run with the brush, not across it", () => {
  const streaks = dryStreaks(path, 7);
  assert.ok(streaks.length > 0);
  for (const s of streaks) {
    for (let k = 1; k < s.length; k += 1) {
      const a = Math.atan2(s[k][1] - s[k - 1][1], s[k][0] - s[k - 1][0]);
      assert.ok(Math.abs(angleDiff(a, nearest(path, s[k]).angle)) < (15 * Math.PI) / 180);
    }
  }
});

test("dry streaks appear only after the brush has started to run dry", () => {
  for (const s of dryStreaks(path, 7)) assert.ok(nearest(path, s[0]).along >= 0.33);
});

test("dry streaks stay inside the stroke's width", () => {
  for (const s of dryStreaks(path, 7, { spread: 40 })) {
    for (const p of s) assert.ok(nearest(path, p).distance <= 21);
  }
});

test("the same seed gives the same streaks", () => {
  assert.deepEqual(dryStreaks(path, 3), dryStreaks(path, 3));
  assert.notDeepEqual(dryStreaks(path, 3), dryStreaks(path, 4));
});
