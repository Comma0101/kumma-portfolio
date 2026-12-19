# Brush Chapters ("The red line writes") Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the kumma.me homepage so each chapter's Liu Jian Mao Cao character is written large by the red line as the reader scrolls, with one ink interval at 觉, one 爱 ending, visible navigation and better-delivered content.

**Architecture:** Glyph outlines and auto-traced stroke fragments are generated once from an 8-glyph font subset into a TS data module; a tested ordering algorithm turns fragments into writing paths (with manual overrides). A `BrushChar` SVG component reveals the outline through masks along those paths, driven by a forward-only scroll hook. Each section gets a `ChapterTurn` (written glyph + red branch from the margin + sticky light-ink watermark); two short GSAP pins (知, 止); the 觉 section is an ink-ground interval; 道/Close/footer contents merge into one `Love` section.

**Tech Stack:** Next.js 14 static export, React 18, GSAP 3 + ScrollTrigger (`gsap.matchMedia`), the site's SVG ink engine (`ink.ts`, `pen.ts`, `useBeat.ts`, `Ink.tsx`), Node `node:test` tests compiled by `tsc`, Python + fontTools for build-time font work.

**Spec:** `docs/superpowers/specs/2026-12-19-brush-chapters-design.md` (owner-approved 2026-12-19). Evidence and mockups: `docs/design/2026-12-19-brush-review/`.

**Working directory for every command:** `/home/comma/Documents/kumma-portfolio/.worktrees/brush-chapters` (branch `feature/brush-chapters`).

## Global Constraints

- Nothing is pushed, merged or deployed without the owner's explicit OK. Pushing `master` deploys to GitHub Pages.
- No new runtime npm dependency. Build-time Python deps live in a scratch venv, never in the repo.
- Paper routes keep native scrolling (no smooth-scroll proxy). No scroll-jacking.
- Reduced motion: no pins, no scrubs, every character fully written; drawing still available. Live preference changes settle immediately (existing `gsap.matchMedia` + `settleInk` pattern).
- No-JS: written glyphs, the ink section and all text render as static SVG/CSS. Initial "unwritten" state only under `html[data-front="motion"]` (existing `motionScript` pattern), so there is no flash.
- Only `transform`, `opacity` and stroke-dash offsets animate. No runtime SVG filters. One character writes at a time.
- Public name "Kumma Wu" only. Copy changes are exactly those in the spec's "Content changes" table.
- Colours (verbatim): paper `#f2efe8`; red `#a3121b`; burnt `#141312`; thick `#2a2825`; heavy `#5a564f`; light ink 11% opacity; clear `#d9d3c8`; ink ground `#161412`; ink-section text `#ebe5d9`; ink-section red `#d6452f`.
- Characters and labels (verbatim): 我 Name · 省 Agency · 知 Understanding · 行 Steps · 修 Practice · 止 Measure · 觉 Awareness · 爱 Love; marks `lang="zh-Hans"`.
- Sizes: turn glyph 85–90% of viewport height on desktop (bleeding off one edge), about 47% of viewport height on phone (≤ 720 px wide), top-anchored.
- Writing window: `start: "top 85%"`, `end: "top 15%"`; forward-only.
- Keep section IDs stable: `name`, `agency`, `catch-up`, `steps`, `practice`, `rules`, `reason`; `#dao` must still land on the ending.
- Contrast: text ≥ 4.5:1 on its ground; non-text marks ≥ 3:1.
- Every new `*.test.ts` file must be added to **both** lists in the `test` script of `package.json` (the `tsc` file list and the `node --test` list). Tests may import only `.ts` modules, not `.tsx`.
- Performance: no long task over 50 ms at 4× CPU throttling; no new layout shift.
- Licence: commit `OFL.txt` beside the Liu Jian Mao Cao subset; the colophon credits the font. Hanzi reference medians are from Make Me a Hanzi (Arphic Public License), as `chapterStrokes.ts` already notes.
- Commits end with the two trailer lines `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>` and `Claude-Session: https://claude.ai/code/session_011J1jyLYVLipQnZDUhMYkGL`.

## Review Focus

1. **Arriving mid-page** (a chapter link, `/#practice`, back/forward scroll restore): every character above the viewport must already be fully written, not blank. → Task 3 browser check "deep link".
2. **Reduced motion switched on mid-visit** while a character is half written: it must settle to fully written at once, lead lines hidden. → Task 3 browser check "live preference".
3. **Phone rotation / resize after writing:** written characters stay written; no horizontal overflow at 320 px; sticky watermarks never cover controls. → Task 6 browser check "resize".
4. **Keyboard-only reader:** Tab never lands in an `aria-hidden` glyph; the chapter index and contact row have visible focus, including the paper-coloured ring in the ink section. → Task 13 browser check "keyboard".
5. **Text enlarged to 200%:** running heads, the ink section and the ending do not clip or overlap; phone contact buttons stay ≥ 44 px tall. → Task 12 browser check "enlarged text".

---

### Task 1: Brush glyph data and stroke ordering

**Files:**
- Create: `scripts/source/LiuJianMaoCao-brush.ttf` (8-glyph subset), `scripts/source/LiuJianMaoCao-OFL.txt`, `scripts/source/brush-fragments.json` (copy of `docs/design/2026-12-19-brush-review/medians.json`), `scripts/source/brush-reference.json`
- Create: `scripts/brush-glyphs.py`
- Create (generated): `components/personal/brushGlyphs.ts`
- Create: `components/personal/brushOrder.ts`, `components/personal/brushOverrides.ts`, `components/personal/brushStrokes.ts`
- Test: `components/personal/brushOrder.test.ts`, `components/personal/brushGlyphs.test.ts`
- Modify: `package.json` (test script lists)

**Interfaces:**
- Produces: `BRUSH_CHARS = ["我","省","知","行","修","止","觉","爱"] as const`, `type BrushChar`, `type BrushGlyph = { outline: string; box: Box; fragments: Point[][]; reference: Point[][] }`, `brushGlyphs: Record<BrushChar, BrushGlyph>` (all in y-down glyph units: `y = 900 − y_font`); `orderFragments(fragments: Point[][], reference: Point[][], join?: number): Point[][]`; `brushOverrides: Partial<Record<BrushChar, { i: number; reverse?: boolean }[][]>>`; `brushStrokes: Record<BrushChar, Point[][]>` (writing paths in writing order).

- [ ] **Step 1: Install dependencies and record the baseline**

Run: `npm ci && npm test 2>&1 | tail -5 && npm run typecheck && npm run lint 2>&1 | tail -3`
Expected: all 16 test files pass; typecheck clean; lint shows only the 5 documented legacy warnings.

- [ ] **Step 2: Create the font subset and reference data**

Make a scratch venv (`python -m venv /tmp/claude-1000/s/171573749021/scratchpad/venv && …/pip install fonttools brotli`). Download `https://github.com/google/fonts/raw/main/ofl/liujianmaocao/LiuJianMaoCao-Regular.ttf` and `…/ofl/liujianmaocao/OFL.txt` into the scratchpad, subset to exactly 我省知行修止觉爱 with `pyftsubset --unicodes=<the 8 code points> --layout-features='' --no-hinting`, and commit the result as `scripts/source/LiuJianMaoCao-brush.ttf` with the OFL text. Fetch each character's regular-script medians from `https://cdn.jsdelivr.net/npm/hanzi-writer-data@2.0.1/<char>.json` and save `{char: medians}` as `scripts/source/brush-reference.json`.

- [ ] **Step 3: Write `scripts/brush-glyphs.py`**

Reads the subset font (outline via fontTools `SVGPathPen`, y flipped as `900 − y`), `brush-fragments.json` (stored with negated y: convert with `y = 900 + y`), and `brush-reference.json` (y-up 1024 space: `y = 900 − y`). Writes `components/personal/brushGlyphs.ts` exporting `BRUSH_CHARS`, `BrushChar`, `BrushGlyph`, `brushGlyphs` with a header comment naming sources and licences, and `box` = outline bounds. Points rounded to integers.

Run: `…/venv/bin/python scripts/brush-glyphs.py && wc -c components/personal/brushGlyphs.ts`
Expected: file written; under 60 KB.

- [ ] **Step 4: Write the failing tests**

```ts
// brushOrder.test.ts
test("fragments follow the reference stroke order", () => {
  const reference: Point[][] = [[[0, 0], [100, 0]], [[0, 100], [100, 100]]];
  const out = orderFragments([[[0, 100], [100, 100]], [[0, 0], [100, 0]]], reference, 10);
  assert.deepEqual(out.map((p) => p[0][1]), [0, 100]);
});
test("a fragment drawn backwards is turned to run with its stroke", () => {
  const out = orderFragments([[[100, 0], [0, 0]]], [[[0, 0], [100, 0]]], 10);
  assert.deepEqual(out[0][0], [0, 0]);
});
test("touching fragments of one movement merge into one path", () => {
  const out = orderFragments([[[0, 0], [50, 0]], [[55, 0], [100, 0]]], [[[0, 0], [100, 0]]], 10);
  assert.equal(out.length, 1);
});
test("far-apart fragments stay separate", () => {
  const out = orderFragments([[[0, 0], [30, 0]], [[70, 0], [100, 0]]], [[[0, 0], [100, 0]]], 10);
  assert.equal(out.length, 2);
});
// brushGlyphs.test.ts
test("the eight chapter characters, in the arc's order", () => {
  assert.equal(BRUSH_CHARS.join(""), "我省知行修止觉爱");
});
test("every outline is a closed, finite path", () => {
  for (const c of BRUSH_CHARS) { const d = brushGlyphs[c].outline; assert.match(d, /^M/); assert.match(d, /Z/i); assert.ok(!/NaN|Infinity/.test(d)); }
});
test("every writing path lies on its character", () => {
  for (const c of BRUSH_CHARS) { const b = brushGlyphs[c].box;
    for (const path of brushStrokes[c]) { assert.ok(path.length >= 2);
      for (const [x, y] of path) assert.ok(x >= b.x - 40 && x <= b.x + b.width + 40 && y >= b.y - 40 && y <= b.y + b.height + 40, `${c} ${x},${y}`); } }
});
test("every traced fragment is written", () => {
  for (const c of BRUSH_CHARS) {
    const starts = brushGlyphs[c].fragments.map((f) => [f[0], f[f.length - 1]]);
    const points = new Set(brushStrokes[c].flat().map((p) => p.join()));
    for (const [a, z] of starts) assert.ok(points.has(a.join()) || points.has(z.join()), c);
  }
});
```

- [ ] **Step 5: Run the tests to verify they fail**

Add both files to `package.json`'s test lists. Run: `npm test 2>&1 | grep -E "fail|Cannot find" | head`
Expected: FAIL — `brushOrder`/`brushStrokes` modules not found.

- [ ] **Step 6: Implement `orderFragments` in `brushOrder.ts`, `brushOverrides.ts` (empty object to start) and `brushStrokes.ts`**

`orderFragments`: normalise fragments and reference each to their own bounding box (unit square); assign every fragment to the reference stroke with the smallest mean distance from the fragment's samples to that stroke's polyline; orient it so its start is nearer that stroke's start; sort by (reference index, position of the fragment's start projected along the stroke); then merge neighbours whose end-to-start gap is ≤ `join` (glyph units, default 60). `brushStrokes[c]` = the override groups for `c` if present (fragments by index, reversed when flagged, concatenated per group), else `orderFragments(fragments, reference)`.

- [ ] **Step 7: Run the tests to verify they pass**

Run: `npm test 2>&1 | tail -5`
Expected: all test files pass.

- [ ] **Step 8: Commit**

```bash
git add scripts/source scripts/brush-glyphs.py components/personal/brush*.ts package.json
git commit -m "feat(brush): glyph data for the eight chapter characters and stroke ordering"
```

---

### Task 2: Dry-brush texture and forward-only writing math

**Files:**
- Create: `components/personal/brushTexture.ts`, `components/personal/writing.ts`
- Test: `components/personal/brushTexture.test.ts`, `components/personal/writing.test.ts`
- Modify: `package.json`

**Interfaces:**
- Produces: `dryStreaks(path: Point[], seed: number, opts?: { count?: number; spread?: number; startAt?: number }): Point[][]` (defaults `count 5, spread 40, startAt 0.35`); `forward(previous: number, next: number): number`; `strokeWindows(lengths: number[], gap?: number): { from: number; to: number }[]` (default gap `0.04`); `strokeProgress(progress: number, w: { from: number; to: number }): number`.

- [ ] **Step 1: Write the failing tests**

```ts
test("dry streaks run with the brush, not across it", () => {
  const path: Point[] = Array.from({ length: 50 }, (_, i) => [i * 10, Math.sin(i / 8) * 60]);
  for (const s of dryStreaks(path, 7)) for (let k = 1; k < s.length; k++) {
    const a = Math.atan2(s[k][1] - s[k - 1][1], s[k][0] - s[k - 1][0]);
    const near = nearestTangent(path, s[k]); // helper in the test file
    assert.ok(Math.abs(angleDiff(a, near)) < (15 * Math.PI) / 180);
  }
});
test("dry streaks appear only after the brush has started to run dry", () => { /* every streak's first point projects at ≥ 0.35 of the path's length */ });
test("dry streaks stay inside the stroke's width", () => { /* every streak point within spread/2 + 1 of the path */ });
test("the same seed gives the same streaks", () => { assert.deepEqual(dryStreaks(p, 3), dryStreaks(p, 3)); });
test("writing never goes backwards", () => {
  assert.equal(forward(0.6, 0.2), 0.6); assert.equal(forward(0.2, 0.6), 0.6);
  assert.equal(forward(0, -1), 0); assert.equal(forward(0.9, 2), 1);
});
test("each stroke gets a share of the scroll proportional to its length", () => {
  const w = strokeWindows([100, 300], 0.04);
  assert.equal(w[0].from, 0); assert.equal(w[1].to, 1);
  assert.ok(Math.abs((w[1].to - w[1].from) / (w[0].to - w[0].from) - 3) < 1e-9);
});
test("a stroke's own progress is 0 before its window and 1 after", () => {
  assert.equal(strokeProgress(0.1, { from: 0.2, to: 0.4 }), 0);
  assert.equal(strokeProgress(0.3, { from: 0.2, to: 0.4 }), 0.5);
  assert.equal(strokeProgress(0.9, { from: 0.2, to: 0.4 }), 1);
});
```

- [ ] **Step 2: Run to verify they fail**

Run: `npm test 2>&1 | grep -c "not ok"`
Expected: non-zero (modules missing).

- [ ] **Step 3: Implement both modules**

`dryStreaks`: seeded `random(seed)` from `pen.ts`; each streak is a sub-run of `resample(path, 8)` starting at a seeded fraction in `[startAt, 0.85]` and running 15–45% of the length, offset along the local normal by a seeded value in `±spread/2`.

- [ ] **Step 4: Run to verify they pass** — Run: `npm test 2>&1 | tail -5`. Expected: all pass.

- [ ] **Step 5: Commit** — `git commit -m "feat(brush): dry-brush streaks and forward-only writing progress"` (with the two files, tests and package.json).

---

### Task 3: `Brush`, `useWrite`, and the stroke-order preview

**Files:**
- Create: `components/personal/Brush.tsx`, `components/personal/useWrite.ts`, `components/personal/BrushPreview.tsx`, `app/brush-preview/page.tsx`
- Modify: `components/personal/Front.module.css` (brush classes)

**Interfaces:**
- Consumes: Task 1 `brushGlyphs`, `brushStrokes`; Task 2 `dryStreaks`, `forward`, `strokeWindows`, `strokeProgress`.
- Produces: `<Brush char={BrushChar} tone?: "ink" | "red" | "paper" lead?: boolean className?: string />` — an `aria-hidden` SVG (class `styles.ink`, `lang="zh-Hans"`) with `viewBox` = glyph box padded 40, one mask holding one `data-reveal` path per writing path (stroke width 170 units, round caps, `pathLength=1`), the outline filled in the tone colour through that mask, dry streaks drawn in the ground colour inside the same mask, a faint bleed (the outline stroked 14 units at 25% opacity beneath), and, when `lead`, red `data-lead` centrelines. Exposes `data-brush-start="x,y"` (first writing point, glyph units) on the root SVG. `writeBrush(root: Element, progress: number): void` (exported from `Brush.tsx`) sets each reveal path's dash offset from `strokeProgress(progress, window)` and the lead lines slightly ahead (stroke colour `var(--lead, var(--red))`); at `progress === 1` it adds `data-written` (CSS fades leads out). `useWrite<T extends HTMLElement>(ref: RefObject<T>, apply: (root: T, progress: number) => void, opts?: { start?: string; end?: string }): void` — ScrollTrigger (no scrub) whose `onUpdate` and `onRefresh` both call `apply(root, p = forward(p, self.progress))`; built only under `(prefers-reduced-motion: no-preference)`; cleanup calls `settleInk(root)` and sets `data-written`.

- [ ] **Step 1: Implement `useWrite.ts` and `Brush.tsx`** following `ChapterMark.tsx`'s mask technique and `useScrub`'s lifecycle (keep `keepMeasured`-style refresh by exporting it from `useBeat.ts` if needed). Initial undrawn state comes only from the existing CSS rule for `html[data-front="motion"] .front .ink [data-reveal]`.

- [ ] **Step 2: Build the preview page** — `app/brush-preview/page.tsx` (`robots: { index: false, follow: false }`, not in the sitemap) renders `BrushPreview`: the eight characters in a grid, each with its writing paths numbered at their start points and a "Write" button that animates `writeBrush` from 0→1 at a constant 0.9 s per path. Plus a toggle that shows raw fragment indices (to author `brushOverrides.ts`).

- [ ] **Step 3: Author the stroke order** — open the preview (`npx next dev -p 4250`, then `http://localhost:4250/brush-preview/`), compare each character with standard stroke order, and add `brushOverrides` entries where the automatic order is wrong. Re-run `npm test` after each edit.
Expected: every character writes top-to-bottom / left-to-right in standard order, each continuous cursive movement as one path.

- [ ] **Step 4: Browser checks (Review Focus 1 and 2)** — with Playwright at 1440×900: (a) "deep link": the preview page ends with a scroll-test block (a 150vh spacer, one `useWrite`-driven `Brush`, then an element `id="after"`); loading `/brush-preview/#after` shows that character fully written; (b) "live preference": emulate `prefers-reduced-motion: reduce` while a character is half written → it becomes fully written and leads hidden within one frame. Save screenshots under `/home/comma/.playwright-mcp/brush/`.
Expected: both pass; no console errors.

- [ ] **Step 5: Owner checkpoint (non-blocking)** — record a GIF/screenshot set of all eight characters writing and send it to the owner for stroke-order approval. Continue with Task 4 while waiting; apply corrections to `brushOverrides.ts` when they arrive.

- [ ] **Step 6: Run checks and commit** — `npm test && npm run typecheck && npm run lint` → pass; `git commit -m "feat(brush): BrushChar, forward-only writing and the stroke-order preview"`.

---

### Task 4: Chapter data, running heads and Chinese subsets

**Files:**
- Modify: `components/personal/chapters.ts`, `components/personal/ChapterMark.tsx`, all section components' `<ChapterMark char=…>` props (`Opening`, `Agency`, `CatchUp`, `Steps`, `Practice`, `Rules`, `Line`), `components/personal/fonts/NotoSerifTC-subset.*` (regenerated), `scripts/subset-cjk.py` only if needed
- Test: `components/personal/chapters.test.ts`; existing `fonts.test.ts`

**Interfaces:**
- Produces: `chapters` entries `{ mark: BrushChar; label; target; id; reflection }` with marks `我省知行修止觉爱`, labels `Name, Agency, Understanding, Steps, Practice, Measure, Awareness, Love`, ids `name, agency, catch-up, steps, practice, rules, reason, love`; Agency reflection exactly "Before I call a choice my own, I want to notice what is moving me."; Love reflection exactly "To find my true self, and let that change how I live."; `ChapterMark` props `{ char: BrushChar; label: string; when?: "beat" | "lifted" }`.

- [ ] **Step 1: Write the failing test**

```ts
test("the chapters read as the owner's arc", () => {
  assert.equal(chapters.map((c) => c.mark).join(""), "我省知行修止觉爱");
  assert.deepEqual(chapters.map((c) => c.label), ["Name","Agency","Understanding","Steps","Practice","Measure","Awareness","Love"]);
  assert.deepEqual(chapters.map((c) => c.id), ["name","agency","catch-up","steps","practice","rules","reason","love"]);
  assert.equal(chapters[1].reflection, "Before I call a choice my own, I want to notice what is moving me.");
  assert.equal(chapters[7].reflection, "To find my true self, and let that change how I live.");
});
```

- [ ] **Step 2: Run to verify it fails** — `npm test 2>&1 | grep -A3 "owner's arc"` → FAIL on marks.

- [ ] **Step 3: Update `chapters.ts` and `ChapterMark.tsx`** — the running head becomes: a small `Brush` (ink tone, ~42 px tall, written on its beat as today: the `useBeat` timeline tweens a proxy `{ p: 0 → 1 }` whose `onUpdate` calls `writeBrush`), then the regular-script character in `var(--font-tc)` at label size with `lang="zh-Hans"`, then the English label and reflection. Remove the `chapterStrokes` import from `ChapterMark` (keep the file only if another module imports it; otherwise delete it).

- [ ] **Step 4: Re-subset the Chinese face** — download Noto Serif TC (`github.com/google/fonts` `ofl/notoseriftc`) to the scratchpad; check with fontTools that it covers 我省修觉爱. If it does, run `python scripts/subset-cjk.py --noto <path>`; if any is missing, also subset Noto Serif SC to those characters and render the regular-script labels with the SC face (extend `subset-cjk.py` with a homepage SC manifest and `fonts.test.ts` to check it).
Run: `npm test 2>&1 | tail -5`
Expected: `fonts.test.ts` and `chapters.test.ts` pass.

- [ ] **Step 5: Browser check** — running heads at 1440 and 390 show cursive mark + 觉/爱 etc. in the serif face (no tofu boxes).

- [ ] **Step 6: Commit** — `git commit -m "feat(chapters): 我省知行修止觉爱 with cursive running heads"`.

---

### Task 5: Five ink tones (site-wide)

**Files:**
- Modify: `components/personal/Front.module.css` (`.front` variables and body-copy selectors), `components/personal/Encounter.module.css` where it uses `--grey`
- Test: `components/personal/palette.test.ts`

**Interfaces:**
- Produces CSS variables on `.front`: `--paper #f2efe8`, `--ink #141312`, `--ink-thick #2a2825`, `--grey #5a564f` (heavy; name kept so existing rules follow), `--ink-light rgb(20 19 18 / 0.11)`, `--ink-clear #d9d3c8`, `--red #a3121b`, `--night #161412`, `--night-text #ebe5d9`, `--red-night #d6452f`.

- [ ] **Step 1: Write the failing test** — parse the `.front` block (reuse the `blockFor` helper style from `components/uxPolishCss.test.ts`), assert each value above exactly, and assert WCAG contrast with a `contrast(a, b)` helper: `--grey` on `--paper` ≥ 4.5, `--ink-thick` on `--paper` ≥ 7, `--night-text` on `--night` ≥ 7, `--red-night` on `--night` ≥ 3, `--red` on `--paper` ≥ 3.
- [ ] **Step 2: Run to verify it fails** — FAIL on `--ink` value.
- [ ] **Step 3: Set the variables; apply `--ink-thick` to running body copy (`.first`, reading paragraphs, `.practiceLine`, `.ruleContext`), `--ink-clear` to hairlines/outlines.**
- [ ] **Step 4: Run to verify it passes** — `npm test` → all pass.
- [ ] **Step 5: Browser check** — `/`, `/work`, `/notes`, `/notes/on-emotions`, `/studies`, `/work/map-art`, `/view` and a 404 render with the new tones and nothing unreadable.
- [ ] **Step 6: Commit** — `git commit -m "style: five ink tones replace the single grey"`.

---

### Task 6: `ChapterTurn` — written glyph, red branch, sticky watermark

**Files:**
- Create: `components/personal/ChapterTurn.tsx`
- Modify: `Opening.tsx` (我 at the opening's end), `Agency.tsx` (省), `CatchUp.tsx` (知), `Steps.tsx` (行), `Practice.tsx` (修), `Front.module.css`

**Interfaces:**
- Consumes: `Brush`, `writeBrush`, `useWrite` (Task 3); `Ink`, `handLine`, `threadX` (existing).
- Produces: `<ChapterTurn char={BrushChar} />` — a turn block (reading text stays in grid columns 2–7, about 60ch) (min-height 45vh desktop / 40vh phone) holding a turn glyph (`tone="ink"`, `lead`) placed in grid columns 7–12 and bleeding off the right edge, height `min(88vh, 62vw)` desktop / `47vh` phone; a red branch (`<Ink mark={"branch-" + char}>` trace = `handLine` from `[threadX, block top]` to the glyph's `data-brush-start` mapped to page coordinates) drawn during the first 12% of the window, the glyph over the rest; on `data-written`, the branch fades and the glyph crossfades (over ~15% of a screen) into a watermark copy: `position: sticky; top: 6vh`, colour `--ink-light`, behind the section's text (z-index below content, `pointer-events: none`), confined to its section.

- [ ] **Step 1: Implement `ChapterTurn` and place it in the five sections.** Under reduced motion / no-JS the turn glyph is written and the watermark visible; the branch is not drawn.
- [ ] **Step 2: Browser checks** at 1440×900, 390×844, 320×640 (scroll gradually): each of 我省知行修 is written by its branch, crossfades to the watermark, and the watermark stays behind the chapter text only. **"resize" (Review Focus 3):** after writing, resize 390→844 wide and back: characters stay written; `document.documentElement.scrollWidth === innerWidth` at 320.
Expected: all pass; screenshots saved; no console errors.
- [ ] **Step 3: Run checks and commit** — `npm test && npm run typecheck && npm run lint`; `git commit -m "feat(turns): the red line writes each chapter's character"`.

---

### Task 7: Agency — a payoff for every reader

**Files:**
- Modify: `components/personal/strike.ts`, `components/personal/Agency.tsx`, `Front.module.css`
- Test: `components/personal/strike.test.ts` (extend)

**Interfaces:**
- Produces: `penShouldFinish(state: { struck: boolean; leaving: boolean; reducedMotion: boolean }): boolean`.

- [ ] **Step 1: Write the failing test**

```ts
test("the pen finishes the line only for a reader who scrolled past without striking", () => {
  assert.equal(penShouldFinish({ struck: false, leaving: true, reducedMotion: false }), true);
  assert.equal(penShouldFinish({ struck: true, leaving: true, reducedMotion: false }), false);
  assert.equal(penShouldFinish({ struck: false, leaving: false, reducedMotion: false }), false);
  assert.equal(penShouldFinish({ struck: false, leaving: true, reducedMotion: true }), false);
});
```

- [ ] **Step 2: Run to verify it fails.**
- [ ] **Step 3: Implement** `penShouldFinish`; in `Agency.tsx`: a dashed red ghost pass (SVG line, 40% opacity, dash 6/8) across "Re" that draws once when "Reacting." enters view; an IntersectionObserver on the section that, when the section's bottom leaves above the viewport and `penShouldFinish(...)`, calls `commit(true)`. Swap the lead text: `.first` becomes "I listen to the world and answer for my own choices."
- [ ] **Step 4: Run to verify it passes; browser check** — scroll past Agency without drawing → "acting." remains with the pen's line; scroll back → still struck; drawing still works when stopping there.
- [ ] **Step 5: Commit** — `git commit -m "feat(agency): every reader sees Reacting become acting"`.

---

### Task 8: Understanding pin and Steps' jumps

**Files:**
- Modify: `components/personal/CatchUp.tsx`, `components/personal/Steps.tsx`, `components/personal/pen.ts` (if the jump table lives there), `Front.module.css`
- Test: `components/personal/pen.test.ts` (extend)

**Interfaces:**
- Produces: `stepJumps(): number[]` — the sentence's offsets in units of one step, `[0, 1, 2, 3, 2, 1]` (three forward, two back, ending one step ahead of the start), used by `Steps.tsx`.

- [ ] **Step 1: Write the failing test** — `assert.deepEqual(stepJumps(), [0,1,2,3,2,1])`; consecutive entries differ by exactly 1.
- [ ] **Step 2: Run to verify it fails.**
- [ ] **Step 3: Implement.** CatchUp: wrap the scene (not the `[data-thread]` section) in `[data-pin]` and pin it with ScrollTrigger inside `gsap.matchMedia("(prefers-reduced-motion: no-preference)")` for `+=100%` (desktop) / `+=60%` (≤ 720 px); the existing weight scrub (10→150 with width compensation) runs over the pinned range with `scrub: 1.4`; the outline is visible from the first frame. Steps: step size `0.6em` of the line's font size, positions quantised to `stepJumps()` across the section's scroll range (`ease: "steps(5)"`-equivalent), in sync with the staircase thread; 行's turn writing quantised to the same jumps.
- [ ] **Step 4: Browser check** — pin holds ~1 screen on desktop, ~0.6 on phone; the red margin line keeps drawing in the margin during the pin with no jump at either end; reduced motion: no pin, filled line over faint outline; Steps visibly jumps 3 forward 2 back.
- [ ] **Step 5: Commit** — `git commit -m "feat(scroll): the body catches up while you hold, and steps you can see"`.

---

### Task 9: Practice rebuilt with links

**Files:**
- Create: `components/personal/practiceLinks.ts`
- Modify: `components/personal/Practice.tsx`, `components/personal/PracticeSheet.tsx`, `components/personal/Thread.tsx` (practice anchor), `Front.module.css`
- Test: `components/personal/practiceLinks.test.ts`

**Interfaces:**
- Produces: `buildLinks: { title: string; href: string }[]` = Map Art `/work/map-art`, KOTA `/work/kota`, ARCHON `/work/archon` (titles as shown on the Work page); `studyLinks: { slug: string; href: string }[]` for `on-emotions`, `same-light`, `the-stranger` (`/notes/<slug>`); titles are read from each note at build (`readNote`), falling back to `notes.ts` `title` where set.

- [ ] **Step 1: Write the failing test** — three of each; every `buildLinks` href has a directory under `app/work/`; every `studyLinks` slug is in `notes.ts`.
- [ ] **Step 2: Run to verify it fails.**
- [ ] **Step 3: Implement.** Verbs stacked large in the left columns (no 01–04 numerals, no hairlines); each verb row keeps an empty `data-anchor="tick-N"` span at its start so the thread's tally barbs still land; a `data-anchor="practice-top"` on the list's top edge replaces the `[data-thread="practice"] ol` query in `Thread.tsx`'s `spine()`. The 14 practice strokes (`PracticeSheet`) become a vertical column in the right columns, improving top to bottom. Build and Study each show their three links under their line. The emotions excerpt gets its own centred interval below.
- [ ] **Step 4: Run tests; browser check** at 1440/390: thread barbs meet each verb; links work; no overflow.
- [ ] **Step 5: Commit** — `git commit -m "feat(practice): a practice column, and doors to work and writing"`.

---

### Task 10: Measure — the page stops, 止 is written in place

**Files:**
- Modify: `components/personal/Rules.tsx`, `Front.module.css`

**Interfaces:**
- Consumes: `Brush`, `writeBrush`, `useWrite`.

- [ ] **Step 1: Implement.** Pin the chase scene (`[data-pin]` inside the section) for `+=60%` only under `(prefers-reduced-motion: no-preference) and (min-width: 721px)`; during the pin the type holds and the price line keeps drawing. On "Stay bored." the flat thread draws, then `<Brush char="止" tone="ink" lead />` is written in place resting on that line, width ≈ the reading column (`min(60ch, 100%)`), then settles to `--ink-light`. No turn block, no watermark for 止.
- [ ] **Step 2: Browser check** — desktop pin ~0.6 screen with the price moving; phone: no pin; reduced motion: flat line, 止 written, all three rules.
- [ ] **Step 3: Run checks and commit** — `git commit -m "feat(measure): the page stops, and 止 rests on the line"`.

---

### Task 11: Awareness — the ink interval

**Files:**
- Create: `components/personal/edge.ts`
- Modify: `components/personal/Line.tsx`, `components/personal/Thread.tsx`, `components/personal/Encounter.module.css`, `components/personal/Front.module.css`
- Test: `components/personal/edge.test.ts`

**Interfaces:**
- Produces: `tornEdge(seed: number, width?: number, depth?: number): string` — a closed SVG path for the brush-torn top edge (default `width 1440, depth 28`), all y within `[0, depth]`; section attribute `data-ink` on the 觉 section; Thread pieces inside the `data-ink` range get `data-night`.

- [ ] **Step 1: Write the failing test** — path starts `M`, ends `Z`, deterministic for a seed, every y in `[0, 28]`, spans x `0…1440`.
- [ ] **Step 2: Run to verify it fails.**
- [ ] **Step 3: Implement.** `Line.tsx`: section gets `data-ink`; an ink layer (`--night`, torn edge on top) rises by `transform: translateY` over the first half screen (scrubbed, transform only); text in `--night-text`, focus ring paper colour, `--lead: var(--red-night)` and the 觉 branch drawn in `--red-night`; `<Brush char="觉" tone="paper" lead />` written by the branch, then the existing ensō beat; the "I" in "when the “I” falls quiet?" wrapped in `<span data-i>` scrubbed to opacity 0.28 as the reading line passes. Copy: remove the belief paragraph; note becomes exactly "I keep asking what it means to live from that awareness." `Thread.tsx`: after the line beneath the ensō, round back to the margin (`to([x, enso.below + 60], 0.6, 30)`), continue down the margin to `[data-anchor="love"]`, `end()`; pieces whose chunk overlaps the `data-ink` section's vertical range get `data-night` (CSS fill `--red-night`). Reduced motion / no-JS: section is dark from the start with a static edge.
- [ ] **Step 4: Run tests; browser check** — contrast spot-check with axe or computed colours; red line visible on ink; ink drains as 爱 arrives (Task 12 provides the anchor; until then the line ends at the section bottom).
- [ ] **Step 5: Commit** — `git commit -m "feat(awareness): read the question in the dark"`.

---

### Task 12: Love — one ending

**Files:**
- Create: `components/personal/Love.tsx`
- Modify: `components/personal/Front.tsx`, `components/personal/contribution.ts`, `components/personal/ContributionMark.tsx`, `components/personal/Colophon.tsx`, `components/personal/Shell.tsx`, `components/personal/links.ts`, `components/personal/Encounter.module.css`; delete `Dao.tsx`/`Close.tsx` if nothing else imports them (`dao.ts` stays)
- Test: `components/personal/contribution.test.ts` (extend)

**Interfaces:**
- Produces: `contributionCaption(source: "reader" | "pen" | "authored", place: "reflection" | "ending"): string`; `FONT_CREDIT = "Chapter characters written in Liu Jian Mao Cao (SIL Open Font License)."` in `links.ts`; `Love` section `id="love"` with an inner `<span id="dao" />` alias and `data-anchor="love"`.

- [ ] **Step 1: Write the failing test**

```ts
test("the ending names whose line it is", () => {
  assert.equal(contributionCaption("reader", "ending"), "The line you drew.");
  assert.equal(contributionCaption("reader", "reflection"), "Your mark, seen again.");
  assert.equal(contributionCaption("pen", "reflection"), "The pen’s mark, seen again.");
  assert.equal(contributionCaption("pen", "ending"), "The pen’s mark has a place here.");
  assert.equal(contributionCaption("authored", "reflection"), "An open line.");
  assert.equal(contributionCaption("authored", "ending"), "Room for another line.");
});
```

- [ ] **Step 2: Run to verify it fails.**
- [ ] **Step 3: Implement.** `Love`: paper returns (the ink layer of Task 11 drains, transform only); lead-in "To find my true self, and let that change how I live."; `<h2 aria-label="I want to meet the world with love.">` with "I want to meet / the world / with love." where "with love." is the largest type on the page (larger than "Reacting."); `<Brush char="爱" tone="red" lead />` written by the branch at `min(92vh, 70vw)`; the reader's line (`ContributionMark place="ending"`) beneath; invitation "If something here stays with you, I’d like to hear it."; contact row Write to me (`mailto:dev@kumma.me`), Writing (`/notes`), Work (`/work`), and Follow (`X_URL`) — full-width ≥ 44 px buttons on phone; then one row of the eight cursive marks linked to their chapters with labels. `Front.tsx`: replace `Dao` + `Close` with `Love`. `Colophon`: drop the contents list; keep how-it-is-drawn, Elsewhere, place and copyright; add `FONT_CREDIT`. `Shell`: Follow moves from the header to the footer; footer gains `FONT_CREDIT`.
- [ ] **Step 4: Run tests; browser checks** — `/#dao` lands on the ending; **"enlarged text" (Review Focus 5):** at 200% text size on 390 px, the ending, running heads and ink section don't clip and contact buttons are ≥ 44 px.
- [ ] **Step 5: Commit** — `git commit -m "feat(ending): one ending, with love"`.

---

### Task 13: Navigation — chapter index, scroll-up bar, portrait at once

**Files:**
- Create: `components/personal/ChapterIndex.tsx`, `components/personal/chapterIndex.ts`, `components/personal/HeaderBar.tsx`
- Modify: `components/personal/Front.tsx` (remove `MarginNav`, add `ChapterIndex`), `Opening.tsx` (header in `HeaderBar`, Follow removed), `Shell.tsx` (header in `HeaderBar`), `Portrait.tsx`, `Front.module.css`; delete `MarginNav.tsx` and its CSS if unused
- Test: `components/personal/chapterIndex.test.ts`

**Interfaces:**
- Produces: `currentChapter(tops: number[], reading: number): number` (index of the last section whose top ≤ the reading line; `-1` before the first); `headerVisible(previousY: number, y: number, wasVisible: boolean, threshold?: number): boolean` (visible at the top, shown after scrolling up by ≥ `threshold` px (default 8), hidden after scrolling down by ≥ threshold, otherwise unchanged).

- [ ] **Step 1: Write the failing tests** — `currentChapter([0,500,900], 600) === 1`; `currentChapter([100], 50) === -1`; `headerVisible(500, 480, false) === true`; `headerVisible(480, 500, true) === false`; `headerVisible(500, 497, false) === false`; `headerVisible(20, 0, false) === true`.
- [ ] **Step 2: Run to verify they fail.**
- [ ] **Step 3: Implement.** `ChapterIndex`: desktop (> 720 px) a fixed right-edge column of the eight small cursive marks, current one red, each a link to its chapter with an accessible name "我 · Name" etc.; phone: a top-left chip showing the current mark that opens the list (button with `aria-expanded`). `HeaderBar`: wraps Work / Writing / Email; slides in on scroll-up via ScrollTrigger direction (no raw scroll listener), using `headerVisible`. `Portrait`: start drawing on mount (no wait for `kumma:lifted`, no 3.6 s fallback).
- [ ] **Step 4: Browser checks** — index highlights the right chapter while scrolling; **"keyboard" (Review Focus 4):** Tab order goes header → content → index; focus never enters an `aria-hidden` SVG; focus is visible everywhere, paper-coloured inside the ink section; the scroll-up bar works on `/` and `/work`.
- [ ] **Step 5: Commit** — `git commit -m "feat(nav): a visible chapter index and a header that comes back"`.

---

### Task 14: Documentation, full verification, preview

**Files:**
- Modify: `DESIGN.md`, `PRODUCT.md`, `HANDOFF.md`, `docs/PROJECT_LOG.md`; delete `app/brush-preview/` (Task 3) after the owner has approved stroke order

- [ ] **Step 1: Update the docs** — DESIGN (ink interval, five tones, brush characters, turns, pins), PRODUCT (Practice may link three works and three essays; endings), HANDOFF (architecture map: brush modules, ChapterTurn, Love, ChapterIndex), PROJECT_LOG entry with the verification evidence below.
- [ ] **Step 2: Full checks**

Run: `npm test && npm run typecheck && npm run lint && npm run build && npm run audit:export`
Expected: all tests pass; typecheck clean; lint only the 5 legacy warnings; build succeeds; audit reports zero broken destinations.

- [ ] **Step 3: Browser matrix on the static export** — serve `out/` (`python3 -m http.server -d out 4251`) and check at 1440×900, 390×844, 320×640: every turn, both pins, the ink interval, the ending; reduced motion; JavaScript disabled; keyboard path; 200% text; DevTools 4× CPU throttling with no long task > 50 ms during a full scroll; CLS unchanged. Inner routes `/work`, `/notes`, `/notes/on-emotions`, `/studies`, `/work/map-art`, `/view`, 404.
Expected: all pass; screenshots in `/home/comma/.playwright-mcp/brush/final/`.

- [ ] **Step 4: Owner preview** — give the owner a local preview (and the stroke-order GIF if not yet approved). Stop here until the owner approves both.

- [ ] **Step 5: Commit** — `git commit -m "docs: record the brush chapters release candidate"`.

- [ ] **Step 6: Release (only on the owner's explicit OK)** — merge `feature/brush-chapters` into `master` with `--no-ff`, push, confirm the Pages run passes and https://kumma.me/ serves the new page. Rollback: `git revert -m 1 <merge-commit> && git push` on `master`.
