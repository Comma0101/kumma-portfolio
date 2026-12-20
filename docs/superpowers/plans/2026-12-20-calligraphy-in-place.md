# Calligraphy in Place Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Each chapter's character is written beside its key line by a timed, stroke-accurate brush. It stays in ink with a gloss, and everything above the reader is always finished.

**Architecture:** The brush reveal changes from 140-unit stroked medians to round "dabs" sized to each stroke's measured width.
- **Stroke widths:** computed once by the glyph generator.
- **Timing:** a pure plan in `writing.ts` gives every movement its time.
- **Playback:** a GSAP timeline plays the plan. A small hook decides when to write: on sight, by the strike, or by footfalls.
- **The mark:** a new `WrittenMark` component replaces `ChapterTurn` and its sticky layers, and each chapter places it beside its key line.
- **Beats:** `useBeat` learns to finish beats the reader has already passed.

**Tech Stack:** Next.js 14 static export, React 18, GSAP 3 + ScrollTrigger, SVG masks, Node `node:test` (compiled by `tsc` in `npm test`), Python + fontTools for generated data.

**Spec:** `docs/superpowers/specs/2026-12-20-calligraphy-in-place-design.md` (owner-approved 2026-12-20). Motion sample and mockups: `docs/design/2026-12-20-calligraphy/`.

## Global Constraints

- **Unchanged:** the words, their order, the eight chapters, the interactions, and the stroke order in `brushOverrides.ts`.
- **Colour:** 澄 Clearing stays as is. Characters at rest use their chapter's display ink (`var(--ink)`). 觉 rests in clear water `#9aa1a4`, and 爱 is red.
- **Glosses, exact copy:** 我 `wǒ · I, myself`; 省 `xǐng · to examine oneself`; 知 `zhī · to know`; 行 `xíng · to walk, to act`; 修 `xiū · to cultivate`; 止 `zhǐ · to stop`; 觉 `jué · to become aware`; 爱 `ài · love`.
- **Tempo:**
  - Stroke time is `clamp(0.5 s per 1000 units of centreline, 1.2 s, 2.4 s)` × scale (爱 scale 1.3).
  - Each movement gets 70 ms plus its length share of the rest.
  - There is a 110 ms lift between movements.
  - Ease: hold for the first 6%, then quadratic in-out.
- **Size:**
  - Desktop: about half the viewport height, `clamp(320px, 50vh, 560px)`, with a minimum of 260 px where the key line fills the column (知, 行).
  - 爱: `clamp(420px, 80vh, 720px)`.
  - Phone: `min(62vw, 300px)`.
  - Never sticky, never cropped, never over words.
- **Write once:**
  - On sight: ≥ 60% visible and top above 75% of the viewport height.
  - Only one character writes at a time.
  - If a character leaves the viewport while writing, it finishes at once. If it is already above the viewport, it is shown written.
  - Under reduced motion and without JavaScript, everything is written.
- **Code rules:**
  - No CJK literals in `.tsx` (`fonts.test.ts` scans them): take characters from `chapters.ts`.
  - CSS-module selectors must contain a local class.
  - New test files go into both lists in `package.json`'s `test` script.
- **Budgets:** no long task over 50 ms at 4× CPU throttling; layout shift 0; at most 700 dabs per character.

## Review Focus

1. **A fast fling past several chapters** (phone momentum). Characters off screen finish at once. None writes late off screen, and none holds up the next one. Pinned by `writeDecision` tests (Task 3) and a browser fling check (Task 7).
2. **Reduced motion switched on mid-write.** The character completes at once. Pinned in Task 3 (the hook reacts to the media change) and checked in Task 7.
3. **Landing deep (`/#love`, reload, back).** Every mark and beat above is finished without animating; marks below still write when reached. Pinned by the `writeDecision`/`beatOnSight` tests and checked in Task 7.
4. **Scrolling back up to a chapter whose character is mid-write.** It finishes; it never restarts or rewinds. Pinned in Task 3: a written or writing mark never re-arms.
5. **Rotation or resize mid-write.** The write keeps going (SVG units); marks stay inside the §1 rules at the new size. Checked in Task 7 at 1440 → 390 → 1440.

---

### Task 1: Stroke widths and dabs

**Files:**
- Modify: `scripts/brush-glyphs.py`, regenerating `components/personal/brushGlyphs.ts`
- Modify: `components/personal/brushStrokes.ts`
- Create: `components/personal/brushDabs.ts`, `components/personal/brushOutline.ts`
- Test: `components/personal/brushDabs.test.ts` (add to both lists in `package.json`); extend `components/personal/brushGlyphs.test.ts`

**Interfaces:**
- Produces:
  - `BrushGlyph.radii: number[][]`, one integer per fragment point: the distance to the outline.
  - `brushRadii: Record<BrushChar, number[][]>`, aligned point for point with `brushStrokes`; reversed fragments reverse their radii.
  - `type Dab = { x: number; y: number; r: number }`
  - `dabsOf(path: Point[], radii: number[], spacing = 8, margin = 6): Dab[]`
  - `outlineSegments(d: string): Array<[Point, Point]>` flattens M/L/Q/C/Z.
  - `distanceToOutline(p: Point, segments: Array<[Point, Point]>): number`

- [ ] **Step 1: Set up.**
  - In the worktree, run `npm ci`.
  - Make a scratch venv: `python -m venv /tmp/claude-1000/s/171573749021/scratchpad/venv && /tmp/claude-1000/s/171573749021/scratchpad/venv/bin/pip install fonttools brotli`.

  Expected: `npm test` passes the current 216 tests.

- [ ] **Step 2: Write the failing tests** in `brushDabs.test.ts`:

```ts
test("every point of every character's outline is reached by some dab", () => {
  for (const c of BRUSH_CHARS) {
    const dabs = brushStrokes[c].flatMap((path, k) => dabsOf(path, brushRadii[c][k]));
    for (const [a] of outlineSegments(brushGlyphs[c].outline))
      assert.ok(dabs.some((d) => Math.hypot(a[0] - d.x, a[1] - d.y) <= d.r + 1.5), `${c} ${a}`);
  }
});
test("no dab reaches more than 6 units past the edge of its own stroke", () => {
  for (const c of BRUSH_CHARS) {
    const segs = outlineSegments(brushGlyphs[c].outline);
    brushStrokes[c].forEach((path, k) => dabsOf(path, brushRadii[c][k]).forEach((d) =>
      assert.ok(d.r <= distanceToOutline([d.x, d.y], segs) + 6 + 1, `${c} movement ${k}`)));
  }
});
test("a character has at most 700 dabs", () => {
  for (const c of BRUSH_CHARS) assert.ok(brushStrokes[c].flatMap((p, k) => dabsOf(p, brushRadii[c][k])).length <= 700, c);
});
```

  In `brushGlyphs.test.ts`, add the test "every fragment point has a stroke radius". It checks that `radii[i].length === fragments[i].length` and that every value is between 4 and 160.

- [ ] **Step 3: Run.** `npm test`. Expected: FAIL, because `brushDabs`, `brushRadii` and `radii` don't exist yet.

- [ ] **Step 4: Implement.**
  - **Generator** (`scripts/brush-glyphs.py`):
    - Flatten the outline (quadratics sampled every 4 units).
    - For each fragment point, the radius is the distance to the nearest outline segment.
    - Extend each fragment's two ends along their end tangent until they meet the outline, appending those points. Tapered tips then get reached; the first test is the contract for this.
    - Write `radii` into `brushGlyphs.ts`.
    - Regenerate with `/tmp/claude-1000/s/171573749021/scratchpad/venv/bin/python scripts/brush-glyphs.py`.
  - **`brushStrokes.ts`:** build `brushRadii` alongside `brushStrokes` from the overrides. Every character has an override; `brushRadii` throws for one that doesn't. Add the test "every chapter character has a hand-ordered override" to `brushGlyphs.test.ts`.
  - **`dabsOf`:** resample by arc length every `spacing`, interpolate the radius, then `r = radius + margin`.

- [ ] **Step 5: Run.** `npm test`. Expected: PASS. All existing tests still pass, including "the brush reaches every part of every character".

- [ ] **Step 6: Commit.** `git add` the six files plus `package.json`; message `feat: stroke widths for every brush movement, as dabs`.

### Task 2: The writing plan (timing)

**Files:**
- Modify: `components/personal/writing.ts`
- Test: `components/personal/writing.test.ts`

**Interfaces:**
- Produces:
  - `writingPlan(lengths: number[], scale = 1): { moves: Window[]; total: number }`, in seconds; `Window` is the existing `{ from, to }`.
  - `brushEase(t: number): number`

- [ ] **Step 1: Write the failing tests:**

```ts
test("the brush takes 0.5 s per 1000 units, between 1.2 and 2.4 s, plus a 110 ms lift between movements", () => {
  const shi = writingPlan([326, 1343, 310, 792, 113, 236, 105]); // 省, 3225 units
  assert.ok(Math.abs(shi.total - (1.6125 + 6 * 0.11)) < 1e-9);
  assert.ok(Math.abs(writingPlan([200, 200]).total - (1.2 + 0.11)) < 1e-9);
  assert.ok(Math.abs(writingPlan([9000]).total - 2.4) < 1e-9);
  assert.ok(Math.abs(writingPlan([3000], 1.3).total - 1.5 * 1.3) < 1e-9);
});
test("each movement gets 70 ms plus its length's share, in order, with lifts between", () => {
  const { moves } = writingPlan([100, 300]);
  assert.equal(moves[0].from, 0);
  assert.ok(Math.abs(moves[1].from - moves[0].to - 0.11) < 1e-9);
  assert.ok(moves[1].to - moves[1].from > moves[0].to - moves[0].from);
  assert.ok(moves[0].to - moves[0].from >= 0.07);
});
test("the brush presses, sweeps and eases off", () => {
  assert.equal(brushEase(0), 0); assert.equal(brushEase(0.06), 0); assert.equal(brushEase(1), 1);
  assert.ok(Math.abs(brushEase(0.53) - 0.5) < 1e-9);
  for (let t = 0.07; t <= 1; t += 0.05) assert.ok(brushEase(t) >= brushEase(t - 0.05));
});
```

- [ ] **Step 2: Run.** `npm test`. Expected: FAIL (not exported).
- [ ] **Step 3: Implement both in `writing.ts`.** Follow Global Constraints → Tempo. `brushEase(t)` is 0 when t ≤ 0.06; otherwise, with `u = (t − 0.06) / 0.94`, it is quadratic in-out.
- [ ] **Step 4: Run.** `npm test`. Expected: PASS.
- [ ] **Step 5: Commit.** `feat: the brush's tempo as a plan`.

### Task 3: Dab reveal and the timed performer

**Files:**
- Modify: `components/personal/Brush.tsx`
- Create: `components/personal/perform.ts`, `components/personal/useWriteOnce.ts`
- Test: `components/personal/perform.test.ts` (add to both lists)

**Interfaces:**
- Consumes: `dabsOf`, `brushRadii` (Task 1); `writingPlan`, `brushEase` (Task 2).
- Produces:
  - **The mask** (`Brush`): one `<g data-reveal>` group of `<circle>` per movement. Circles are hidden until revealed. A `still` brush renders no mask at all and is simply written.
  - `revealMove(group: SVGGElement, f: number): void` shows the first `ceil(f × count)` circles and only ever adds.
  - `perform(svg: SVGSVGElement, opts?: { scale?: number; from?: number; to?: number; duration?: number }): { finish(): void; done: Promise<void> }`
    - Plays the movements per `writingPlan` with `brushEase`.
    - The red lead runs 0.06 ahead within each movement and is hidden at the end.
    - `from`/`to` (0–1 of the plan's total time) play just a segment, over `duration` seconds (行's footfalls).
    - On completion it sets `data-written` on the svg.
  - `queueWrite(start: () => Promise<void>): void`: one character writes at a time.
  - `writeDecision(s: { ratio: number; top: number; bottom: number; viewport: number; state: "idle" | "writing" | "written" }): "write" | "finish" | "show" | "wait"`
  - `useWriteOnce(ref: RefObject<HTMLElement>, opts: { trigger: "sight" | "manual"; scale?: number }): { write(from?: number, to?: number, duration?: number): void }`
    - Wires the observer and the media query: reduced motion means written.
    - A written or writing mark never re-arms.
- `useWrite.ts` and `writeBrush`/`show` are deleted once Task 5 removes their last users; Task 5 lists them.

- [ ] **Step 1: Write the failing tests** for `writeDecision`:
  - `{ratio: .6, top: 600, viewport: 900, state: "idle"}` → `"write"` (top 600 < 675);
  - `{ratio: .5, …}` → `"wait"`;
  - `{top: -400, bottom: -10, state: "idle"}` → `"show"` (already above);
  - `{ratio: 0, state: "writing"}` → `"finish"` (left while writing);
  - `{state: "written"}` → `"wait"` for any geometry (never re-arms);
  - `{ratio: .9, top: 700, viewport: 900, state: "idle"}` → `"wait"` (top below 75%).

  And for the queue: "a second write waits until the first is done". Two fake starts resolve in order; check the call order.
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement** `writeDecision` and `queueWrite` in `perform.ts`, then `revealMove`/`perform` and the dab mask in `Brush.tsx`, then `useWriteOnce`.
  - Drive everything from one GSAP timeline per character. No scroll-linked per-frame work.
  - Under `html[data-front="motion"]`, unrevealed circles are hidden by CSS before first paint, as reveal paths are today. Without it (no JS, reduced motion), every circle shows.
- [ ] **Step 4: Run.** `npm test`, `npm run typecheck`. Expected: PASS. (`ChapterTurn` still compiles against the old API until Task 5. Keep `writeBrush` working on the new groups for now: map progress → `revealMove`.)
- [ ] **Step 5: Commit.** `feat: a brush that writes on its own clock, stroke by stroke`.

### Task 4: The written mark and its gloss

**Files:**
- Create: `components/personal/WrittenMark.tsx`
- Modify: `components/personal/chapters.ts` (add `pinyin`, `meaning`), `components/personal/Front.module.css` (mark styles), `scripts/subset-latin.py` (add `ǎǐǒǔ`), regenerating `components/personal/fonts/Junicode-subset.woff2` and `Junicode-Italic-subset.woff2`
- Test: `components/personal/chapters.test.ts`, `components/personal/fonts.test.ts`

**Interfaces:**
- Consumes: `Brush` (lead) and `useWriteOnce` (Task 3); `Ink` for the red branch (as in `ChapterTurn`).
- Produces: `WrittenMark({ id, tone = "ink", trigger = "sight", scale = 1, size = "mark", gloss = true, under, className }: { id: (typeof chapters)[number]["id"]; tone?: "ink" | "red" | "clear"; trigger?: "sight" | "manual"; scale?: number; size?: "mark" | "large" | "small"; gloss?: boolean; under?: string; className?: string })`.
  - **The red branch:** before the brush starts, the branch (`Ink`, as in today's `ChapterTurn`) draws from the margin to the first stroke over 0.35 s. With `under` (a selector for the key line inside the section), it runs just below that line, then rises into the first stroke (spec §2).
  - With `trigger: "manual"`, it exposes `write()` through `ref`: `forwardRef<{ write(from?: number, to?: number, duration?: number): void }>`.
  - The root carries `data-mark={id}` and `data-written` when done.
  - Sizes:
    - `mark`: `clamp(320px,50vh,560px)`, with phone `min(62vw,300px)`;
    - `large`: `clamp(420px,80vh,720px)`;
    - `small`: today's 止 box.
  - Resting colour: `var(--ink)`; `clear` uses `#9aa1a4`; `red` uses `var(--red)`.
  - The gloss is `<p class=gloss>` containing `<span lang="zh-Hans">{mark}</span> <span lang="zh-Latn-pinyin">{pinyin}</span> · {meaning}`, in small caps and `var(--grey)`.

- [ ] **Step 1: Write the failing tests.**
  - `chapters.test.ts`, "every chapter has its gloss, exactly": assert the eight `pinyin`/`meaning` pairs from Global Constraints.
  - `fonts.test.ts`, "the book face covers every gloss's pinyin": read the `TEXT` set in `scripts/subset-latin.py` and assert that every character of every `pinyin` is in it.
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement.**
  - Add the fields and `WrittenMark` with its CSS.
  - Fetch the Junicode 2 VF sources (OFL) at the version recorded in the committed subset's `name` table. Read it with `/tmp/claude-1000/s/171573749021/scratchpad/venv/bin/python -c "from fontTools.ttLib import TTFont; print(TTFont('components/personal/fonts/Junicode-subset.woff2')['name'].getDebugName(5))"`. Get them from `github.com/psb1558/Junicode-font` releases into a new empty scratch directory.
  - Add `ǎǐǒǔ` to `TEXT` and run `subset-latin.py --junicode … --junicode-italic …`.
  - Verify the new subset's advance widths for `a–z` match the committed one.
- [ ] **Step 4: Run.** `npm test`. Expected: PASS.
- [ ] **Step 5: Commit.** `feat: the written mark, with what it means`.

### Task 5: Every character in place (sight and strike)

**Files:**
- Modify: `components/personal/Opening.tsx` (我), `Agency.tsx` (省), `Practice.tsx` (修), `Rules.tsx` (止), `Line.tsx` (觉), `Love.tsx` (爱), `Thread.tsx` (opening route anchor), `Front.module.css`, `Encounter.module.css`
- Delete: `components/personal/ChapterTurn.tsx`, `components/personal/useWrite.ts`, `writeBrush`/`show` in `Brush.tsx` (if unused after Task 6), and the turn CSS (`.front section:has(> .turn)`, `.turn*` rules)
- Test: `components/personal/layoutRules.test.ts`

**Interfaces:**
- Consumes: `WrittenMark` (Task 4).
- Placement follows spec §1:
  - **我:** below-right of the portrait, where the opening line comes home. `Thread.tsx`'s `home` now reads `[data-thread="opening"] [data-mark]` instead of `[data-turn]`.
  - **省:** `trigger: "manual"`, below the right end of "Reacting." (desktop), and below the hint (phone). `Agency.tsx` calls `write()` when the strike settles: at the end of the strike timeline, or immediately if it was already struck under reduced motion.
  - **修:** to the right of the verbs.
  - **止:** `size: "small"`, `gloss: false`, kept in `.boredMark`.
  - **觉:** `tone: "clear"`, inside `.reflectionField`, behind the ring and sized to it.
  - **爱:** `size: "large"`, `tone: "red"`, `scale: 1.3`, in `.loveStage` beside the words.

- [ ] **Step 1: Write the failing tests** in `layoutRules.test.ts`:
  - "no character is a sticky layer any more": the CSS has no `.turnLayer`/`.turnHost`, and no `position: sticky` in rules that mention `mark`.
  - "no chapter mounts the old turn": no `.tsx` imports `ChapterTurn`.
  - "the opening line comes home to the written 我": `Thread.tsx` contains `[data-thread="opening"] [data-mark]`.
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement.** Place the marks, wire 省 to the strike, delete the turn component and CSS, and update the anchor.
- [ ] **Step 4: Run.** `npm test`, `npm run typecheck`, `npm run lint` (5 legacy warnings), `npm run build`. Expected: all pass.
- [ ] **Step 5: Browser check,** production build served on a free port, 1440×900 and 390×844, gradual scroll.
  - Each of 我 省 修 止 觉 爱 is written beside its line, whole, with its gloss.
  - 省 writes only after the strike (draw it, press the button, or let the pen).
  - The opening's red line comes home without crossing 我.
  - Save screenshots to `/home/comma/.playwright-mcp/brush/in-place/`.
- [ ] **Step 6: Commit.** `feat: each character written beside what it means`.

### Task 6: 知 fills as the body catches up; 行 walks

**Files:**
- Modify: `components/personal/CatchUp.tsx`, `components/personal/Steps.tsx`, `Front.module.css`
- Test: `components/personal/writing.test.ts`

**Interfaces:**
- Consumes: `WrittenMark` with `trigger: "manual"` (Task 4); `perform` segments (Task 3).
- Produces: `footfallsReached(progress: number, jumps = stepJumps()): number`, in `writing.ts`. It returns how many of the five footfalls the walk's scrub progress has passed: each footfall's step tween starts at progress `k / 5` of the scrub timeline.

- [ ] **Step 1: Write the failing tests:**
  - `footfallsReached(0) === 0`;
  - `footfallsReached(0.2) === 1`;
  - `footfallsReached(0.99) === 5`;
  - it is monotonic.

- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement.**
  - **知:** the mark sits above-right of the line inside `[data-pin]`; the scene grows to hold it.
    - When the hold starts, `write()` draws the hollow outline. The body is stroked at `stroke-width: 1.6px`, non-scaling, `fill-opacity: 0`, like the hollow ensō.
    - Then the hold's existing scrub sets `--fill` from 0 to 1, forward-only via `forward`, as the body's fill opacity.
  - **行:** the mark sits above-right of the sentence. In the walk's scrub `onUpdate`, for each newly reached footfall k (forward only), call `write(k/5, (k+1)/5, 0.3)`.
- [ ] **Step 4: Run.** `npm test`, typecheck, build. Expected: PASS.
- [ ] **Step 5: Browser check.**
  - 知's outline appears as the hold begins and fills with the type. Scrolling back up through the hold keeps 知 filled.
  - 行 advances one smooth part per step, five parts in all.
- [ ] **Step 6: Commit.** `feat: 知 fills as the body catches up; 行 is written in steps`.

### Task 7: A finished page behind the reader, and the whole check

**Files:**
- Modify: `components/personal/useBeat.ts`, `DESIGN.md`
- Test: `components/personal/useBeat.test.ts` (add to both lists)

**Interfaces:**
- Produces: `beatOnSight(s: { isIntersecting: boolean; top: number; bottom: number; viewport: number; played: boolean }): "play" | "finish" | "wait"`.
  - First seen already above the viewport, or entering from the top: `"finish"`.
  - Entering from below: `"play"`.
  - Played: `"wait"`.

- [ ] **Step 1: Write the failing tests** for the cases above:
  - `{isIntersecting: false, bottom: -20}` → `"finish"`;
  - `{isIntersecting: true, top: -50}` → `"finish"`;
  - `{isIntersecting: true, top: 500, viewport: 900}` → `"play"`;
  - `{played: true}` → `"wait"`.
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement** `beatOnSight` and use it in `useBeat`: `"finish"` means `tl.progress(1)`. Update DESIGN.md's Brush Chapters section to match the spec (in place, timed, glosses, at rest in ink).
- [ ] **Step 4: Run.** `npm test`, typecheck, lint, build, `npm run audit:export`. Expected: all pass.
- [ ] **Step 5: The whole check** (production build; record numbers in the commit message):
  - **Smoothness:** record every animation frame while each character writes, with a mouse wheel (100 px every 120 ms) and with a fast fling. No frame advances a character by more than 3% of its length.
  - **Clean edges:** at every 10% of 省 and 修, screenshot-diff against the dab mask. No ink appears more than 6 units outside the movements written so far.
  - **Behind the reader:**
    - after a full scroll down and back up, every heading above the viewport has opacity 1 and every mark above has `data-written`;
    - the same after loading `/#practice` and `/#love`, and after a reload mid-page.
  - **Review Focus:**
    - a fling past three chapters leaves no mark writing off screen;
    - reduced motion switched on mid-write completes it;
    - scrolling back to a mid-write chapter finishes it;
    - resize 1440 → 390 → 1440 mid-write keeps writing and keeps placement within §1.
  - **Budgets:** layout shift 0 (three runs, including desktop after a phone session); no long task over 50 ms at 4× CPU; no-JS and reduced motion show every character written.
  - **Screenshots** of all eight chapters, desktop and phone, to `/home/comma/.playwright-mcp/brush/in-place/`.
- [ ] **Step 6: Commit.** `feat: everything behind the reader is finished`, with the measured numbers.
