import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const read = (file: string) => readFileSync(join(process.cwd(), "components", "personal", file), "utf8");
const phone = (css: string) =>
  [...css.matchAll(/@media \(max-width: 720px\) \{([\s\S]*?)\n\}/g)].map((m) => m[1]).join("\n");
const rule = (css: string, selector: string) => {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return [...css.matchAll(new RegExp(`${escaped}\\s*\\{([^}]*)\\}`, "g"))].map((m) => m[1]).join("\n");
};

test("on a phone, 'with love.' may wrap and scales with the screen, so enlarged text is never cut off", () => {
  const block = rule(phone(read("Encounter.module.css")), ".outward .intentionLove");
  assert.match(block, /white-space:\s*normal/);
  assert.match(block, /font-size:\s*clamp\(2\.5rem,\s*16vw/);
});

test("an index put away is out of reach as well as out of sight", () => {
  assert.match(rule(read("Front.module.css"), ".chapterIndex[data-away]"), /visibility:\s*hidden/);
});

test("in the ink, the phone's open list keeps a visible focus ring on its paper", () => {
  assert.match(rule(phone(read("Front.module.css")), ".chapterIndex[data-night] a:focus-visible"), /outline-color:\s*var\(--red\)/);
});

test("on a phone, the chapter chip stays above the bar that comes back", () => {
  const z = (block: string) => Number(block.match(/z-index:\s*(\d+)/)?.[1] ?? 0);
  const bar = z(rule(read("Front.module.css"), ".headerBar"));
  assert.ok(z(rule(phone(read("Front.module.css")), ".chapterIndex")) > bar);
});
