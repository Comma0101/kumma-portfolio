import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const read = (file: string) => readFileSync(join(process.cwd(), "components", "personal", file), "utf8");
const below = (css: string, px: number) =>
  [...css.matchAll(new RegExp(`@media \\(max-width: ${px}px\\) \\{([\\s\\S]*?)\\n\\}`, "g"))].map((m) => m[1]).join("\n");
const phone = (css: string) => below(css, 720);
// Below this width the right-edge rail has no room beside the text (tablets held upright).
const indexFold = (css: string) => below(css, 900);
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

test("the index looks the same in every chapter, 觉 included: nothing turns it pale", () => {
  assert.doesNotMatch(read("Front.module.css"), /\.chapterIndex\[data-night\]/);
});

test("on a phone, the chapter chip stays above the bar that comes back", () => {
  const z = (block: string) => Number(block.match(/z-index:\s*(\d+)/)?.[1] ?? 0);
  const bar = z(rule(read("Front.module.css"), ".headerBar"));
  assert.ok(z(rule(indexFold(read("Front.module.css")), ".chapterIndex")) > bar);
});

test("on a tablet held upright the index folds into the chip, so the rail never sits on the text", () => {
  assert.match(rule(indexFold(read("Front.module.css")), ".chapterChip"), /display:\s*block/);
});

test("an index stepping aside fades first, and stays while the reader's focus is in it", () => {
  const css = read("Front.module.css");
  assert.match(rule(css, ".chapterIndex[data-away]"), /transition:[^;]*visibility 0s linear 300ms/);
  assert.match(rule(css, ".chapterIndex[data-away]:focus-within"), /visibility:\s*visible/);
});

test("the red line's host is marked, so the index can find where the line runs", () => {
  assert.match(readFileSync(join(process.cwd(), "components", "personal", "Thread.tsx"), "utf8"), /className=\{styles\.spineHost\}[^>]*data-spine/);
});

test("on a phone the chip keeps a little air from the red margin line", () => {
  assert.match(rule(indexFold(read("Front.module.css")), ".chapterIndex"), /left:\s*1rem/);
});

test("the red line's pieces are placed by transform, so the line re-measuring never shifts the page", () => {
  const thread = readFileSync(join(process.cwd(), "components", "personal", "Thread.tsx"), "utf8");
  assert.match(thread, /transform: `translate\(\$\{piece\.box\.x\}px, \$\{piece\.box\.y\}px\)`/);
  assert.doesNotMatch(thread, /left: piece\.box\.x/);
});

test("no character is a sticky layer any more", () => {
  for (const file of ["Front.module.css", "Encounter.module.css"]) {
    const css = read(file);
    assert.doesNotMatch(css, /\.turnLayer|\.turnHost/, file);
    for (const [, selector, body] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g))
      if (/mark/i.test(selector)) assert.doesNotMatch(body, /position:\s*sticky/, `${file}: ${selector.trim()}`);
  }
});

test("no chapter mounts the old turn", () => {
  const dir = join(process.cwd(), "components", "personal");
  for (const file of readdirSync(dir).filter((name) => name.endsWith(".tsx")))
    assert.doesNotMatch(read(file), /ChapterTurn/, file);
});

test("the opening line comes home to the written 我", () => {
  assert.match(read("Thread.tsx"), /\[data-thread="opening"\] \[data-written-mark\]/);
});

test("知's hollow-then-filled look exists only under the motion flag, so reduced motion shows it filled", () => {
  const css = read("Front.module.css").replace(/\/\*[\s\S]*?\*\//g, "");
  for (const [, selector, body] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g))
    if (/var\(--fill/.test(body)) assert.match(selector.trim(), /^:global\(html\[data-front="motion"\]\)/, selector.trim());
});

test("爱 is never taller than 80% of the screen, even a short one", () => {
  for (const file of ["Front.module.css", "Encounter.module.css"])
    for (const [, selector, body] of read(file).replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/([^{}]+)\{([^{}]*)\}/g))
      if (/loveMark|data-size="large"/.test(selector) && /--mark-size/.test(body))
        assert.match(body, /--mark-size:\s*min\([^;]*80svh/, `${file}: ${selector.trim()}`);
});

test("the beats do not load the brush's glyph data (other pages use them)", () => {
  assert.doesNotMatch(read("useBeat.ts"), /from "\.\/perform"/);
  assert.doesNotMatch(read("brushMask.ts"), /brushGlyphs|brushStrokes/);
});

test("行's footfalls use the same readiness as every character, and are asked again when the reader rests", () => {
  const steps = read("Steps.tsx");
  assert.match(steps, /readyToWrite\(\{ top: box\.top, bottom: box\.bottom, viewport: window\.innerHeight, rested \}\)/);
  assert.match(steps, /onRest\(\(\) => follow\(true\)\)/);
  assert.match(read("useWriteOnce.ts"), /onRest\(\(\) => decide\(true\)\)/);
});

test("on the ending, the reader's line rests at the foot of 爱's row and well short of it, so the two never read as one word", () => {
  const css = read("Encounter.module.css");
  const wide = css.replace(/@media[^{]*\{[\s\S]*?\n\}/g, "");
  const field = rule(wide, ".loveStage > .sharedField");
  assert.match(field, /align-self:\s*end/);
  assert.match(field, /max-width:\s*min\(36rem,\s*78%\)/);
  // Stacked (below 1100px) the line has the full width again.
  assert.match(rule(below(css, 1100), ".loveStage > .sharedField"), /max-width:\s*min\(46rem,\s*100%\)/);
});
