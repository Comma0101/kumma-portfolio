import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { buildLinks, studyLinks } from "./practiceLinks";

test("Build opens three pieces of work that exist", () => {
  assert.deepEqual(buildLinks.map((l) => l.title), ["Map Art", "KOTA", "ARCHON"]);
  for (const { href } of buildLinks) assert.ok(existsSync(join(process.cwd(), "app", ...href.split("/").filter(Boolean))), href);
});

test("Study opens the three essays in the notes", () => {
  const notes = readFileSync(join(process.cwd(), "components", "personal", "notes.ts"), "utf8");
  assert.deepEqual(studyLinks.map((l) => l.slug), ["on-emotions", "same-light", "the-stranger"]);
  for (const { slug, href } of studyLinks) {
    assert.ok(notes.includes(`slug: "${slug}"`), slug);
    assert.equal(href, `/notes/${slug}`);
  }
});
