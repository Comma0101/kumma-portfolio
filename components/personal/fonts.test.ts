import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const dir = join(process.cwd(), "components", "personal");
const cjk = /[　-〿㐀-鿿＀-￯]/g;

test("every Chinese character on the page is in the subset font", () => {
  const covered = new Set(readFileSync(join(dir, "fonts", "NotoSerifTC-subset.txt"), "utf8").trim());
  const missing = new Set<string>();
  for (const file of [...readdirSync(dir).filter((name) => name.endsWith(".tsx") && name !== "Film.tsx"), "texts.ts"]) {
    for (const char of readFileSync(join(dir, file), "utf8").match(cjk) ?? []) {
      if (!covered.has(char)) missing.add(char);
    }
  }
  assert.deepEqual([...missing], [], "run scripts/subset-cjk.py to re-subset the font");
});

// The homepage sets its titles in the poster face and its marks in the marks face.
test("every Chinese character on the homepage is in one of its two fonts", () => {
  const covered = new Set(["NotoSerifHK-titles.txt", "NotoSerifSC-marks.txt"].flatMap((name) => [...readFileSync(join(dir, "fonts", name), "utf8").trim()]));
  const used = readFileSync(join(dir, "Film.tsx"), "utf8").match(/[㐀-鿿]/g) ?? [];
  assert.ok(used.length > 30);
  assert.deepEqual([...new Set(used)].filter((char) => !covered.has(char)), []);
});

test("every chapter character is in the chapter-marks font", () => {
  const covered = new Set(readFileSync(join(dir, "fonts", "NotoSerifSC-marks.txt"), "utf8").trim());
  const marks = readFileSync(join(dir, "chapters.ts"), "utf8").match(/mark: "(.)"/g)?.map((m) => m.slice(7, 8)) ?? [];
  assert.equal(marks.length, 8);
  assert.deepEqual(marks.filter((char) => !covered.has(char)), [], "run scripts/subset-cjk.py --noto-sc-marks");
});

// The gloss is set in capitals (text-transform), so both cases are needed.
test("the book face covers every gloss's pinyin, in both cases", () => {
  const script = readFileSync(join(process.cwd(), "scripts", "subset-latin.py"), "utf8");
  const block = script.slice(script.indexOf("TEXT = ("), script.indexOf("\n)\n", script.indexOf("TEXT = (")));
  const literal = [...block.matchAll(/"([^"]*)"/g)].map((m) => m[1]).join("");
  const covered = (c: string) => {
    const code = c.codePointAt(0)!;
    return (code >= 0x20 && code < 0x7f) || (code >= 0xa0 && code < 0x100) || literal.includes(c);
  };
  const pinyin = readFileSync(join(dir, "chapters.ts"), "utf8").match(/pinyin: "([^"]*)"/g)?.map((m) => m.slice(9, -1)) ?? [];
  assert.equal(pinyin.length, 8);
  const letters = pinyin.join("");
  const missing = [...new Set(letters + letters.toUpperCase())].filter((c) => !covered(c));
  assert.deepEqual(missing, [], "add them to TEXT in scripts/subset-latin.py and re-subset Junicode");
});
