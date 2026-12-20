# kumma.me: "The red line writes" — design

Date: 2026-12-19. Branch: `feature/brush-chapters` (from `origin/master` 3c69512).
Status: draft for owner approval.
Evidence: the visitor audit, direction and mockups in [`docs/design/2026-12-19-brush-review/`](../../design/2026-12-19-brush-review/review.md).

## Intent

The homepage should represent its owner, Kumma Wu, as a person, and feel alive while it is read. Today the eight chapters share one layout, the calligraphy is small and typed from a regular font, the right half of the desktop is empty, the best moments are easy to miss, and the page ends three times. The content is good; its delivery is not.

The fix keeps the paper-and-ink site and its words, and makes the red margin line do what the site already claims it does: write. At each chapter the line leaves the margin and writes that chapter's character in wild cursive (草书), large, stroke by stroke as the reader scrolls. The eight characters, read in order, are the owner's arc: 我 省 知 行 修 止 觉 爱 (self, examine, know, act, cultivate, stop, awareness, love).

## Goals

- The eight chapter characters become the page's visible structure and its most striking element.
- Each chapter has its own composition; no two consecutive chapters share a layout.
- Every visitor sees each chapter's payoff, including those who never interact.
- One ending, built around 爱, with "with love." as the largest type on the page and a clear way to write to the owner.
- Work and Writing are reachable at every point of the page.

## Non-goals

- No new beliefs, claims or biography. Wording changes are limited to the list in "Content changes".
- No WebGL or 3D. The shanshui world on `feature/immersive-world` stays parked.
- No layout changes to routes other than `/`. Shared pieces do change site-wide (the owner asked to improve the whole site): the five ink tones, the header's scroll-up bar, Follow moving to the footer, and the colophon's font credit. Every route that uses the shared shell is browser-checked.

## Anti-goals (failure even if it works)

- Calligraphy that looks typed, flat or machine-made (uniform width, horizontal scratch texture, wrong stroke order).
- Scroll-jacking: the reader must never lose control of scroll speed. No smooth-scroll proxy on paper routes (current rule stays).
- A page that is only impressive on a fast desktop. Phones, reduced motion and no-JavaScript must each get a complete, composed page.
- Characters that a Chinese reader would find wrong (wrong form, wrong order of strokes).

## Constraints

- Next.js 14 static export; GitHub Pages deploys on every push to `master`. Nothing is pushed or merged without the owner's explicit OK.
- Existing libraries only: GSAP + ScrollTrigger (`@gsap/react`), the site's SVG ink engine (`ink.ts`, `pen.ts`, `useBeat.ts`), `perfect-freehand`. No new runtime dependency without a reason recorded here.
- Existing guarantees in `HANDOFF.md` stay true: native scrolling on paper routes, live reduced-motion changes, no-JS still compositions, keyboard and touch access, visible focus, no horizontal overflow at 320 px, 50 ms long-task budget at 4× CPU throttling.
- Public name is "Kumma Wu" only.
- Liu Jian Mao Cao is SIL OFL 1.1 (no Reserved Font Name). Credit it in the colophon and keep `OFL.txt` beside the source font.

## Approaches considered

**Overall direction.**
- **A. Ink interval (chosen by the owner).** Everything below, plus one dark section at 觉: ink floods the page from a brush-torn edge, the awareness question is read in the dark, and paper returns for 爱. Gives the scroll a single climax; overturns DESIGN.md's paper-only surface.
- B. Paper throughout. Same system with 觉 on paper. Lower risk, less drama. Not chosen.

**How the calligraphy ships.**
- Web font (4.7 MB, or a subset): rejected; text rendering cannot be written stroke by stroke and gives the flat look we are leaving.
- **Glyph outlines baked into data, revealed by masks along hand-ordered centrelines (chosen).** About 17 KB of path data; reuses the existing ChapterMark mask technique.

**How scenes move.**
- Many pinned scenes: rejected; pins move content relative to the document-space red thread and add risk on phones.
- **Sticky watermarks plus exactly two short pins (知, 止) (chosen).** Sticky layers leave the thread untouched.

**Stroke data.** The current marks use Make Me a Hanzi regular-script data, which does not exist for cursive. Chosen: outlines from Liu Jian Mao Cao, centrelines auto-traced and then ordered by hand. A starting trace is committed in `docs/design/2026-12-19-brush-review/medians.json` with outlines in `glyphs.json`.

## Owner decisions (2026-12-19)

1. Font: Liu Jian Mao Cao. (Founder 方正大草 was preferred visually but has no web licence.)
2. Characters and labels: 我 Name · 省 Agency · 知 Understanding · 行 Steps · 修 Practice · 止 Measure · 觉 Awareness (was Reason) · 爱 Love (was The way). Simplified forms; marks are `lang="zh-Hans"`.
3. Dark ink interval at 觉.
4. Character bodies in ink with a red centreline; only 爱 is fully red.
5. Practice lists three Work links under Build and three essay links under Study.
6. All wording cleanups in "Content changes" are accepted, to be seen in the preview before release.
7. The owner approves the stroke order of all eight characters from a preview before release.

## Design

### Colour

- Paper `#f2efe8`; pen red `#a3121b`. Red is reserved for the pen: the thread, character centrelines, the reader's mark, and 爱.
- The single grey is replaced by five ink tones (墨分五色): burnt `#141312` (display, character bodies), thick `#2a2825` (body copy), heavy `#5a564f` (secondary copy; ≥ 4.5:1 on paper), light ink at 11% opacity (watermark characters), clear `#d9d3c8` (rules, outlines).
- Ink interval (觉 only): ground `#161412`, text `#ebe5d9`, red `#d6452f` (the normal red fails contrast on ink), focus ring in paper colour.

### Calligraphy

- **Source:** an 8-glyph subset of `LiuJianMaoCao-Regular.ttf` committed with its `OFL.txt` under `scripts/source/`; a script extracts outlines into a data module that replaces `chapterStrokes.ts` on the homepage. `dao.ts` stays, because `/studies` and `pen.test.ts` import it. Centrelines live in the same module, in writing order, one entry per continuous brush movement.
- **Size:** at its chapter turn a character is 85–90% of viewport height on desktop, bleeding off one edge; about 47% of viewport height on phone, top-anchored.
- **Texture:** dry-brush streaks (飞白) that follow each stroke's direction, rough edges and a faint bleed (洇) behind. Baked to static image assets at build time (like `generate-og`), never live SVG filters. Horizontal or uniform scratch texture fails the anti-goals.
- **Writing (my call):** the margin spine never breaks. At each turn a red branch leaves the spine at the chapter's anchor and runs to the first stroke's start; a red centreline leads each stroke and the ink body follows it, driven by scroll between `top 85%` and `top 15%`. Writing is forward-only, like the thread ("ink once written stays written"): scrolling back up never un-writes a character. When the character is complete, the branch and the centreline fade, so the centrelines only need to be ordered and merged, not redrawn as a visible skeleton. One character writes at a time.
- **At rest:** the body fades from burnt ink to light ink (11%) and becomes `position: sticky` behind its chapter, filling the right half while the chapter is read. No red remains on a resting character (my call); 爱 stays full red. The small marks in the index and the ending row are plain ink, with the current one red. Reduced motion and no-JS show the resting state.
- **Legibility:** cursive glyphs are `aria-hidden`; the running head shows the regular-script character and the English label beside the cursive mark.

### Layout

- 12-column grid. Reading text in columns 2–7 (about 60ch). Characters in columns 7–12, bleeding off the right edge, including 行: the staircase walks left to right toward it, so forward stays rightward for the reader (my call; the review's left-side swap is dropped).
- Phone: one column, character above the text.
- Consecutive chapters never share a composition (see choreography).
- Page length grows from about 9 to about 12 screens on desktop; the turns replace today's 250–350 px empty gaps.

### Chapter choreography

Scroll distances are in screen heights on desktop. Only `transform`, `opacity` and stroke-dash offsets animate.

| Chapter | Scroll | What happens | Reader's part | Reduced motion / no-JS |
|---|---|---|---|---|
| 我 Name | 1.0 + 0.4 turn | Arrival as now, but the portrait appears at once. As the opening leaves, the thread writes 我. | Read; Work, Writing, Email in reach. | Name, face, written 我, all text. |
| 省 Agency | 0.5 + 0.9 | 省 written. A dashed red ghost stroke crosses "Re" when "Reacting." enters view. If the reader leaves without striking it, the pen strikes it as the section exits (attributed to the pen). | Draw through "Re" (horizontal drag on touch) or let the pen. | Drawing works with instant states; unstruck word plus the pen button. |
| 知 Understanding | 0.5 + **pin 1.0** + 0.4 | 知 written in the turn. Pinned: "The body catches up." starts as an outline and fills (Sprat weight 10→150 with the existing width compensation) with scrub lag so the body visibly catches up. | Their scroll is the body catching up. | Filled line over a faint outline. |
| 行 Steps | 0.4 + 0.6 | The sentence moves in discrete jumps, three forward and two back, in sync with the staircase thread; 行's two strokes are written on the jumps. | Scrolling is walking. | Final position, staircase drawn. |
| 修 Practice | 0.4 + 1.6 | No pin. Verbs stacked large on the left; the 14 practice strokes become a vertical column on the right, improving top to bottom. The emotions excerpt gets its own centred interval. Build and Study each list three links. | Reading; doors to Work and Writing. | Static composition. |
| 止 Measure | 0.4 + **pin 0.6** + 0.6 | The type holds still while the price line keeps running behind it. "Stay small." shrinks (existing). On "Stay bored." the thread goes flat and 止 is written in place on that line, about the width of the reading column (my call: the one character that stays small and never moves, because it means stop), then settles to light ink. | Scrolling moves the market, not them. | Flat line, 止 resting, all three rules. |
| 觉 Awareness | 0.5 ink rise + 1.2 | The ink layer (brush-torn top edge) rises over half a screen. The spine continues through it in the brightened red; its branch writes 觉 in paper-light ink, then the ensō is written (existing beat), one after the other. The "I" in the question dims to 28% as the reading line passes. | Read in the dark; their line sits inside the ensō. | Dark section with a static torn edge, CSS only. |
| 爱 Love | 0.5 ink drains + 1.1 | Paper returns. The thread, red again, writes 爱 in full red, the largest mark on the page. "with love." set larger than "Reacting.". The reader's line beneath. Contact row and the row of eight marks close the page. | Write to me, Writing, Work. | Same composition, fully drawn. |

Phone: turns about 0.4 screens; the 止 pin is dropped; 知 pins for 0.6; watermarks sit behind the text at 11%; no pin while the reader can draw. The ink interval stays (transform only).

Pins use `gsap.matchMedia()` and are off under reduced motion. Inside a pinned range the margin line is drawn locally in the pinned scene and handed back to the document thread at the pin's start and end anchors.

### Navigation

- Desktop: a right-edge index of the eight cursive marks (current one red), linked to chapters. It replaces the hidden "+" menu at the thread tip.
- Phone: a current-chapter chip (the cursive mark, top left) that opens the index.
- Work / Writing / Email stay in the header and return as a slim bar when the reader scrolls up (ScrollTrigger direction, no scroll listener).
- "Follow @Comma_9fie" moves from the header to the ending and footer.

### Ending

道, Close and the eight-chapter footer contents merge into one 爱 section: lead-in line, "I want to meet / the world / with love.", the reader's line, the invitation, a contact row (Write to me, Writing, Work; full-width buttons of at least 44 px on phone), then one row of the eight marks, linked and labelled. The colophon keeps its other content and gains the Liu Jian Mao Cao credit.

### Content changes (accepted)

| Where | Now | New |
|---|---|---|
| Agency running head (`chapters.ts`) | I listen to the world and answer for my own choices. | Before I call a choice my own, I want to notice what is moving me. |
| Agency lead (`Agency.tsx` `.first`) | Before I call a choice my own, I want to notice what is moving me. | I listen to the world and answer for my own choices. |
| Awareness belief (`Line.tsx`) | I believe imagination participates in the making of reality. | Removed (stays in the opening). |
| Awareness note (`Line.tsx`) | I can observe the person I call myself. I keep asking what it means to live from that awareness. | I keep asking what it means to live from that awareness. |
| Ending lead-in | (道 section) To find my true self, and let that change how I live. | Same sentence, as the 爱 section's lead-in; 道 section removed. |
| Ending caption, reader's line | Your mark has a place here. | The line you drew. |
| Chapter labels | Reason · The way | Awareness · Love |
| Practice Build links (my call) | — | Map Art, KOTA, ARCHON (Work page order) |
| Practice Study links | — | The three current essays in `notes.ts` (`on-emotions`, `same-light`, `the-stranger`), with their published titles |
| Practice numbering | 01–04 with hairlines | Removed (keep the `tick-N` thread anchors) |

### Accessibility and performance

- Contrast ≥ 4.5:1 for all text in both paper and ink sections; non-text marks ≥ 3:1.
- Reduced motion: no pins, no scrubs; every character fully written; drawing still available.
- No-JS: written glyphs, the dark section and all text as static CSS/SVG.
- Off-screen triggers paused; one glyph writes at a time; no long task over 50 ms at 4× CPU throttling; no new layout shift.
- Section IDs stay stable (`#rules`, `#dao` aliased to the new ending).

## Verification before release

- `npm test`, `npm run lint`, `npm run typecheck`, `npm run build`, `npm run audit:export` all pass. `fonts.test.ts` is updated for the new characters (regular-script labels re-subset with `scripts/subset-cjk.py`; confirm the face used covers 觉 and 爱, else use the SC face).
- New tests: the brush data has eight characters, each stroke with an outline and an ordered centreline inside the glyph's bounds; chapter order and labels; the ending captions by source.
- Browser checks at 1440×900 and 390×844 and 320 px: every chapter turn, both pins, the ink interval, the ending; reduced motion; no-JS; keyboard path; enlarged text; 4× CPU throttling.
- A preview of all eight characters writing themselves, for the owner's stroke-order approval.

## Release

1. Build on `feature/brush-chapters`; the owner reviews a local or tunnel preview.
2. The owner approves the stroke order and the page.
3. Only on the owner's explicit OK: merge to `master` and push, which deploys.
4. Rollback: `git revert -m 1 <merge-commit>` on `master` and push; GitHub Pages redeploys the previous site.

## Calls made while writing this up

A builder review raised six open points; these are settled here and marked "my call" above:
1. The red centreline leads the writing and fades; resting characters carry no red except 爱.
2. The margin spine never breaks; a branch leaves it to write each character and fades after.
3. 止 is written in place, small, on the flat line; 觉 is written by the branch inside the ink section, before the ensō.
4. Writing is forward-only; scrolling up never erases.
5. Palette, header bar, Follow placement and the font credit apply site-wide; layouts change on `/` only.
6. 行 stays on the right; Steps keeps walking left to right.

## Left to the builder

Component and file structure; the texture-baking technique (provided it follows stroke direction and is static); exact easing and scrub values within the distances above; how the sticky watermark layer is composed; the hand-ordering tool for centrelines; test file layout.
