import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const css = readFileSync(join(process.cwd(), "components", "personal", "Front.module.css"), "utf8");
const front = css.match(/\.front\s*\{([^}]*)\}/)?.[1] ?? "";
const value = (name: string) => front.match(new RegExp(`${name}:\\s*([^;]+);`))?.[1].trim();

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

test("the page has five ink tones, paper and one red", () => {
  assert.equal(value("--paper"), "#f2efe8");
  assert.equal(value("--ink"), "#141312");
  assert.equal(value("--ink-thick"), "#2a2825");
  assert.equal(value("--grey"), "#5a564f");
  assert.equal(value("--ink-light"), "rgb(20 19 18 / 0.11)");
  assert.equal(value("--ink-clear"), "#d9d3c8");
  assert.equal(value("--red"), "#a3121b");
});

test("the ink interval has its own ground, text and red", () => {
  assert.equal(value("--night"), "#161412");
  assert.equal(value("--night-text"), "#ebe5d9");
  assert.equal(value("--red-night"), "#d6452f");
});

test("every tone reads on its ground", () => {
  assert.ok(contrast(value("--grey")!, value("--paper")!) >= 4.5);
  assert.ok(contrast(value("--ink-thick")!, value("--paper")!) >= 7);
  assert.ok(contrast(value("--night-text")!, value("--night")!) >= 7);
  assert.ok(contrast(value("--red-night")!, value("--night")!) >= 3);
  assert.ok(contrast(value("--red")!, value("--paper")!) >= 3);
});
