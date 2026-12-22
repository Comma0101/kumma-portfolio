import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";

// 澄 Clearing (docs/design/2026-12-20-colour-review): the ink — the image of
// the "I" — thins chapter by chapter; the red line — what remains aware —
// never changes; 觉 is the clearest place; 爱 brings the full ink back.
const read = (file: string) => readFileSync(join(process.cwd(), "components", "personal", file), "utf8");
const css = read("Front.module.css");
const block = (source: string, selector: string) => {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return source.match(new RegExp(`(?:^|\\n)${escaped}\\s*\\{([^}]*)\\}`))?.[1] ?? "";
};
const tone = (body: string, name: string) => body.match(new RegExp(`${name}:\\s*([^;]+);`))?.[1].trim();
const front = block(css, ".front");
const chapter = (id: string) => block(css, `.front section[data-thread="${id}"]`);
const clearing = block(css, ".front section[data-ink]");

// WCAG relative luminance and contrast ratio for #rrggbb colours.
const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const lin = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
};
const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

const ARC = ["opening", "agency", "catch", "steps", "practice", "rules"];
const grounds = () => [...ARC.map((id) => tone(chapter(id), "--paper")!), tone(front, "--wash")!, tone(chapter("love"), "--paper")!];

test("the red line is one red everywhere: what remains aware never changes", () => {
  assert.equal(tone(front, "--red"), "#a3121b");
  assert.ok(!/--red:/.test(clearing) || tone(clearing, "--red") === "#a3121b");
  assert.ok(!/--red-night/.test(css), "no second red");
});

test("from 我 to 止 the paper clears and the display ink thins, step by step", () => {
  const papers = ARC.map((id) => luminance(tone(chapter(id), "--paper")!));
  const inks = ARC.map((id) => luminance(tone(chapter(id), "--ink")!));
  papers.slice(1).forEach((l, i) => assert.ok(l > papers[i], `paper clears at ${ARC[i + 1]}`));
  inks.slice(1).forEach((l, i) => assert.ok(l > inks[i], `ink thins at ${ARC[i + 1]}`));
});

test("觉 is the clearest place on the page, and 爱 brings the full ink back", () => {
  const wash = tone(front, "--wash")!;
  assert.equal(tone(clearing, "--paper"), wash);
  for (const id of [...ARC, "love"]) assert.ok(luminance(wash) > luminance(tone(chapter(id), "--paper")!), id);
  assert.equal(tone(chapter("love"), "--ink"), "#141312");
});

test("body copy never thins: 9:1 or more on every ground", () => {
  for (const ground of grounds()) assert.ok(contrast(tone(front, "--ink-thick")!, ground) >= 9, ground);
  assert.ok(contrast(tone(clearing, "--ink-thick")!, tone(front, "--wash")!) >= 9);
});

test("every tone reads on its ground: display ink, secondary copy and the red", () => {
  for (const id of [...ARC, "love"]) {
    const ground = tone(chapter(id), "--paper")!;
    assert.ok(contrast(tone(chapter(id), "--ink")!, ground) >= 4.5, `${id} display`);
    assert.ok(contrast(tone(front, "--grey")!, ground) >= 4.5, `${id} secondary`);
    assert.ok(contrast(tone(front, "--red")!, ground) >= 4.5, `${id} red`);
  }
  const wash = tone(front, "--wash")!;
  assert.ok(contrast(tone(clearing, "--ink")!, wash) >= 4.5);
  assert.ok(contrast(tone(clearing, "--grey")!, wash) >= 4.5);
});

test("red belongs to the line: the practice strokes and the market's price are ink", () => {
  assert.match(block(css, ".practiceSheet .sheetInk"), /color:\s*var\(--ink\)/);
  const price = tone(block(css, ".chase .thread"), "color")!;
  assert.equal(price, "#77736b");
  assert.ok(contrast(price, tone(chapter("rules"), "--paper")!) >= 3);
});

test("the ensō at 觉 is drawn hollow: the circle's form without the ink of the I", () => {
  const ring = block(read("Encounter.module.css"), ".circle > path");
  assert.match(ring, /fill:\s*none/);
  assert.match(ring, /stroke:\s*currentColor/);
});

test("the inner pages are film like the homepage: black, grey and white, and they read", () => {
  const page = block(css, ".workPage");
  const paper = tone(page, "--paper")!;
  for (const name of ["--paper", "--ink", "--ink-thick", "--grey", "--ink-clear", "--red"]) {
    const hex = tone(page, name)!;
    assert.match(hex, /^#([0-9a-f]{2})\1\1$/, `${name} is a grey`);
  }
  assert.ok(contrast(tone(page, "--ink-thick")!, paper) >= 9, "essays");
  assert.ok(contrast(tone(page, "--grey")!, paper) >= 7, "secondary copy");
});

test("no cream or red is left in the inner pages' own styles", () => {
  for (const file of ["Pages.module.css", "Work.module.css", "MapArt.module.css", "WritingIndex.module.css"]) {
    assert.doesNotMatch(read(file), /a3121b|f1ede3|rgba\(20, 20, 20/, file);
  }
});
