import test from "node:test";
import assert from "node:assert/strict";
import { columnRuns, currentChapter, headerVisible, indexAway, lineBeside, pointsOf, shouldLand } from "./chapterIndex";

test("the current chapter is the last one whose top has passed the reading line", () => {
  assert.equal(currentChapter([0, 500, 900], 600), 1);
  assert.equal(currentChapter([0, 500, 900], 950), 2);
  assert.equal(currentChapter([100], 50), -1);
});

test("the header comes back when the reader scrolls up, and steps aside going down", () => {
  assert.equal(headerVisible(500, 480, false), true);
  assert.equal(headerVisible(480, 500, true), false);
  assert.equal(headerVisible(500, 497, false), false);
  assert.equal(headerVisible(500, 497, true), true);
  assert.equal(headerVisible(20, 0, false), true);
});

test("the index is only put away once the page is running, before the first chapter", () => {
  assert.equal(indexAway(false, -1), false);
  assert.equal(indexAway(true, -1), true);
  assert.equal(indexAway(true, 0), false);
});

test("a chapter link is landed again only on a fresh visit, briefly, and never against the reader", () => {
  assert.equal(shouldLand("navigate", 800, false), true);
  assert.equal(shouldLand("reload", 800, false), false);
  assert.equal(shouldLand("back_forward", 800, false), false);
  assert.equal(shouldLand("navigate", 3500, false), false);
  assert.equal(shouldLand("navigate", 800, true), false);
});

test("where the red line passes through the index's column is gathered into stretches of page", () => {
  const line: Array<[number, number]> = [[5, 0], [100, 10], [102, 20], [101, 30], [100, 200], [300, 210]];
  assert.deepEqual(columnRuns(line, 90, 110), [[10, 30], [200, 200]]);
  assert.deepEqual(columnRuns([], 90, 110), []);
});

test("the index steps aside while a stretch of the red line is under it", () => {
  assert.equal(lineBeside([[300, 800]], 302, 598), true);
  assert.equal(lineBeside([[300, 800]], 1302, 1598), false);
  assert.equal(lineBeside([[300, 800]], 820, 1100), true);
  assert.equal(lineBeside([], 0, 1000), false);
});

test("a line beside it puts the running index away, never the page without JavaScript", () => {
  assert.equal(indexAway(true, 3, true), true);
  assert.equal(indexAway(false, 3, true), false);
  assert.equal(indexAway(true, 3, false), false);
});

test("the red line's points are read straight from its path and placed on the page", () => {
  assert.deepEqual(pointsOf("M 16 243.9 L 22 243.8", 100, 1000), [[116, 1243.9], [122, 1243.8]]);
  assert.deepEqual(pointsOf("", 0, 0), []);
});
