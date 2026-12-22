import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { chapters } from "./chapters";

const at = (name: string) => readFileSync(join(process.cwd(), "components", "personal", name), "utf8");
const words = at("Film.tsx"), css = at("film.css"), run = at("filmRun.ts");

test("every chapter link that ever worked still lands", () => {
  for (const id of [...chapters.map((c) => c.id), "dao"]) assert.equal(words.split(`id="${id}"`).length - 1, 1, id);
});

test("every film title is in the poster font", () => {
  const covered = new Set(at("fonts/NotoSerifHK-titles.txt").trim());
  const titles = [...words.matchAll(/className="title"[^>]*>([^<]+)</g)].map((m) => m[1]);
  assert.equal(titles.length, 8);
  assert.deepEqual([...titles.join("")].filter((c) => !covered.has(c)), []);
});

test("the sidebar reads down as one verse, and the ending says the same verse", () => {
  const phrases = [...words.matchAll(/<b lang="zh-Hans">(.{4})<\/b><i>/g)].map((m) => m[1]);
  assert.deepEqual(phrases, ["以觉成我", "以我行爱", "以身历情", "守静观复"]);
  assert.match(words, /以覺成我<\/span><span>以我行愛<\/span><span>以身歷情<\/span><span>守靜觀復/);
  const marks = new Set(at("fonts/NotoSerifSC-marks.txt").trim()), titles = new Set(at("fonts/NotoSerifHK-titles.txt").trim());
  assert.deepEqual([...phrases.join("")].filter((c) => !marks.has(c)), []);
  assert.deepEqual([..."以覺成我以我行愛以身歷情守靜觀復"].filter((c) => !titles.has(c)), []);
});

test("the homepage's styles stay on the homepage", () => {
  const rules = css.replace(/\/\*[\s\S]*?\*\//g, "").replace(/@font-face\{[^}]*\}|@keyframes[^{]*\{(?:[^{}]*\{[^}]*\})*\}|@media[^{]*\{/g, "");
  const loose = [...rules.matchAll(/(?:^|[}\n])\s*([^{}@]+)\{/g)].flatMap((m) => m[1].split(/,(?![^(]*\))/)).map((s) => s.trim()).filter((s) => s && !s.includes(".film"));
  assert.deepEqual(loose, []);
});

test("the script only reaches for elements the page has", () => {
  const ids = new Set([...run.matchAll(/\$\("([\w-]+)"\)/g)].map((m) => m[1]));
  assert.ok(ids.size > 30);
  assert.deepEqual([...ids].filter((id) => !words.includes(`id="${id}"`)), []);
});

test("no placeholder is left for a visitor to find", () => {
  assert.doesNotMatch(words, /Your photo|goes here|className="blank"/);
});
