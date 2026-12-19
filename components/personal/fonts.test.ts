import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const dir = join(process.cwd(), "components", "personal");
const cjk = /[　-〿㐀-鿿＀-￯]/g;

test("every Chinese character on the page is in the subset font", () => {
  const covered = new Set(readFileSync(join(dir, "fonts", "NotoSerifTC-subset.txt"), "utf8").trim());
  const missing = new Set<string>();
  for (const file of [...readdirSync(dir).filter((name) => name.endsWith(".tsx")), "texts.ts"]) {
    for (const char of readFileSync(join(dir, file), "utf8").match(cjk) ?? []) {
      if (!covered.has(char)) missing.add(char);
    }
  }
  assert.deepEqual([...missing], [], "run scripts/subset-cjk.py to re-subset the font");
});

test("every chapter character is in the chapter-marks font", () => {
  const covered = new Set(readFileSync(join(dir, "fonts", "NotoSerifSC-marks.txt"), "utf8").trim());
  const marks = readFileSync(join(dir, "chapters.ts"), "utf8").match(/mark: "(.)"/g)?.map((m) => m.slice(7, 8)) ?? [];
  assert.equal(marks.length, 8);
  assert.deepEqual(marks.filter((char) => !covered.has(char)), [], "run scripts/subset-cjk.py --noto-sc-marks");
});
