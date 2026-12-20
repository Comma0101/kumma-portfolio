import test from "node:test";
import assert from "node:assert/strict";
import { currentChapter, headerVisible, indexAway, shouldLand } from "./chapterIndex";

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
