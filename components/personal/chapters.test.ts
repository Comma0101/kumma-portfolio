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
