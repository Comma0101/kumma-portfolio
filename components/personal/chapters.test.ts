import test from "node:test";
import assert from "node:assert/strict";
import { chapters } from "./chapters";

test("the chapters read as the owner's arc", () => {
  assert.equal(chapters.map((c) => c.mark).join(""), "我省知行修止觉爱");
  assert.deepEqual(
    chapters.map((c) => c.label),
    ["Name", "Agency", "Understanding", "Steps", "Practice", "Measure", "Awareness", "Love"],
  );
  assert.deepEqual(
    chapters.map((c) => c.id),
    ["name", "agency", "catch-up", "steps", "practice", "rules", "reason", "love"],
  );
  assert.equal(chapters[1].reflection, "Before I call a choice my own, I want to notice what is moving me.");
  assert.equal(chapters[7].reflection, "To find my true self, and let that change how I live.");
});

test("every chapter has its gloss, exactly", () => {
  assert.deepEqual(
    chapters.map((c) => `${c.mark} ${c.pinyin} · ${c.meaning}`),
    [
      "我 wǒ · I, myself",
      "省 xǐng · to examine oneself",
      "知 zhī · to know",
      "行 xíng · to walk, to act",
      "修 xiū · to cultivate",
      "止 zhǐ · to stop",
      "觉 jué · to become aware",
      "爱 ài · love",
    ],
  );
});
