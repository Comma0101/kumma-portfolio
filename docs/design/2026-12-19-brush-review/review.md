# kumma.me: design review and proposal

Reviewed 2026-12-19 against the live site (master `3c69512`), desktop 1440×900 and phone 390×844, scrolled gradually so every beat fired. Screenshots: `(local audit screenshots, not committed) ` (`d-*` desktop, `p-*` phone, `mock-*` proposals). Nothing in the repository was changed.

**Design read:** a personal reading site for curious visitors, in an editorial, kinetic-type language with brush calligraphy, built on the existing native scroll, GSAP ScrollTrigger and SVG ink engine. Dials: variance 8, motion 6, density 2.

## What matters most

1. **Eight chapters, one template.** Six of the eight chapters use the same stack: a small red mark with a label and reflection at top left, a grey italic lead, a giant Sprat line, then a grey/black "then/now" pair in the left column. By Understanding the visitor can predict every screen (d-03, d-05, d-11). Attention drops after the third chapter.
2. **The calligraphy whispers.** The chapter characters are about 42 px tall, red, in a running head next to three lines of small text. They read as bullets. 道 at the end is a stiff regular-script glyph (d-15). The page's most distinctive asset is its quietest element.
3. **The right half of the desktop is empty.** Text sits in the left 55% and nothing is placed against the space on the right (d-04, d-06, d-12). Because nothing gives it a counterweight, it reads as missing content rather than intentional space.
4. **The best ideas are hidden.** A visitor who scrolls past Agency never sees "Reacting." become "acting.": nothing strikes it unless they draw or press the small button. The "+" riding the end of the red thread is the section menu, but nothing signals that.
5. **The page ends three times, and love is not the loudest.** 道 + "To find my true self…", then "I want to meet the world with love." set smaller than "Reacting.", then a footer that repeats all eight chapters with their reflections (d-16, d-18).

Motion is mostly at the margins: the thread draws, a small glyph writes, a line fades in. The centre of the screen is static at normal scroll speed, which is why the page feels quiet rather than alive.

## 1. Visitor audit

Page length: 8,278 px desktop (9.2 screens), 8,113 px phone (9.6 screens). No pinned scenes. 92 SVG masks in the DOM.

| Chapter | What a visitor understands and feels | Where attention drops |
|---|---|---|
| Opening, 名 | Name, face, a real first-person belief, Work/Writing/Email. Confident and crafted. The coil pulling taut under "Kumma" is a good arrival (d-01, p-01). | The face is missing at 1.2 s and appears later (d-00a). "FOLLOW @COMMA_9FIE" in tracked caps is the loudest link in the header. |
| Agency, 主 | "Reacting." is a strong typographic hit. | The hint is 17 px grey italic under the word. About 300 px of void follows. Skipping means no payoff. |
| Understanding, 知 | The outline-to-ink "The body catches up." is the best type idea on the site. | It scrubs while the line travels up the screen, so the change is easy to miss. The then/now pair repeats the Agency pattern. |
| Steps, 步 | The red staircase under the line is the best thread moment (d-07). | The sentence's sideways steps are too small to notice. |
| Practice, 習 | Four verbs and what each means. | A hairline table numbered 01–04, though the list is not a sequence; a quote floating right over an empty left; a stroke row unrelated to both (d-10b). Two full phone screens (p-05, p-06). |
| Measure, 律 | Clear: trading reminders, the price line, "Stay small." shrinking. | Fine; this is the most varied chapter. |
| Reason, 理 | The enso is the strongest graphic on the page (d-12). | Repetition: "I believe imagination participates in the making of reality." already appeared in the opening, and "I can observe the person I call myself." appears twice in this chapter (d-14). |
| The way, 道 + Close + footer | A gentle close. | Three endings in a row; the contact invitation is small; the reader's line ("Room for another line.") does not visibly connect to Agency. |

Low-confidence note: during wheel scrolling, headless Chromium twice showed a stale paint tile duplicating Practice text over the quote (d-09); a static re-render was clean (d-10b). Worth watching on real phones given the mask count.

## 2. Direction: "The red line writes"

The red thread already runs down the margin and "becomes every mark". Make that literal and central: at each chapter turn the thread leaves the margin and writes the chapter's Liu Jian Mao Cao character at monumental scale, the ink blooming behind its red centreline, and the written character then stays as a pale watermark behind the chapter while it is read. The arc (我 省 知 行 修 止 觉 爱) becomes the visible structure of the page, with one ink-dark interval at 觉 and a full-red 爱 as the page's only red character and its climax.

**Colour.** Keep paper `#f2efe8` and the pen red `#a3121b`. Replace the single grey with five ink tones (墨分五色): burnt `#141312` for display and character bodies, thick `#2a2825` for body copy, heavy `#5a564f` for secondary copy (6.4:1 on paper), light ink at 11% for watermark characters, clear `#d9d3c8` for rules and outlines. Red stays reserved for the pen: thread, centrelines, the reader's mark, and 爱.

- **Ink interval (proposed, overturns DESIGN.md's paper-only surface).** At 觉 the page floods with ink `#161412` from a brush-torn edge; text turns to paper `#ebe5d9`; red brightens to `#d6452f` for contrast. "What remains aware when the 'I' falls quiet?" is read in the dark, and the "I" dims. At 爱 the ink drains and paper returns. Used once, it gives the page a real climax.
- **Alternative B (genuinely close):** everything above, but paper throughout. 觉 becomes a paper-white field with the enso as its only weight. Lower risk, less drama.

**Typography.** Sprat and Junicode stay; they are the identity. Liu Jian Mao Cao is shipped as eight glyph outlines (about 17 KB of path data before compression), not as the 4.7 MB font. All eight characters are in the font as simplified forms (覺 and 愛 are absent), so the marks become `lang="zh-Hans"`. The specimen (x-specimen) shows how wild they are: 止 reads as a low horizon, 行 as two walking strokes. Most visitors, including many Chinese readers, will not read them, so every cursive mark gets a small regular-script character and English label beside it in the running head.

Treatment of the characters:
- **Size:** about 85–90% of viewport height on desktop at the turn, bleeding off one edge; about 47% of height on phone, top-anchored.
- **Ink texture:** rough edges and dry-brush streaks (飞白) plus a faint bleed (洇) behind. These are baked into static assets at build time, never animated as live filters ([mock f2](mock-f2-turn-understanding-desktop.webp)).
- **Stroke-by-stroke reveal:** each glyph has only 2–4 contours (cursive strokes are connected), so the reveal follows a few long writing paths. I auto-traced centrelines from the outlines (x-skeleton-test). They follow the strokes well but come out as 5–19 fragments per character that need hand-ordering into true writing order. The existing ChapterMark mask machinery (outline + median + dash reveal) runs unchanged on the new data.
- **At rest:** the body fades from burnt ink to light ink (11%) and becomes `position: sticky` behind the chapter. That fills the empty right half with something that means something.

**Layout.** 12 columns. Text keeps its left column (cols 2–7, about 60ch). Characters take cols 7–12 and bleed off the right edge, with one deliberate swap (行 on the left, so the staircase walks toward it). The phone collapses to one column with the character above the text. A visible index of the eight cursive marks sits at the desktop's right edge (current mark red) and replaces the hidden pen-tip menu ([mock f1](mock-f1-opening-desktop.webp)).

**Pacing.** About 12 screens on desktop (now 9.2). The added length is mostly the eight turns, which replace today's 250–350 px dead gaps, plus two short pins. Rhythm alternates loud turn, quiet read, set piece.

## 3. Scroll choreography

Global mechanics:
- **Turns:** ScrollTrigger scrub (`start: "top 85%"`, `end: "top 15%"`) on the mask dash offsets via the existing `useScrub` and `draw()` helpers.
- **Watermark:** CSS `position: sticky` with a scrubbed opacity. No pin is needed, so the document-space thread is untouched.
- **Pins:** only two, both in `gsap.matchMedia()` so reduced motion gets normal flow.
- **Animation budget:** only `transform`, `opacity` and dash offsets; one glyph writes at a time; off-screen work paused.
- **Reduced motion and no-JS:** every character fully written and every scene in its resting composition.

| Chapter | Scroll (desktop) | What moves, what pins | Reader's part | Reduced motion / no-JS |
|---|---|---|---|---|
| 我 Name | 1.0 + 0.4 turn | Arrival as now; the portrait fades in at once instead of waiting. As the opening exits, the thread writes 我 large. | Read; Work/Writing/Email in reach. | Name, face, written 我, all text. |
| 省 Agency | 0.5 + 0.9 | 省 written. A single dashed red "ghost pass" crosses "Re" when the word enters view. If the reader leaves without striking, the pen strikes it (attributed to the pen) as the section exits. | Draw through "Re" (horizontal drag on touch; `pan-y` is already set) or let the pen. | Drawing still works with instant states; unstruck word plus button. |
| 知 Understanding | 0.5 + **pin 1.0** + 0.4 | 知 written during the turn. Pin at centre; outline line present from the first frame; Sprat weight 10→150 with the existing width compensation, scrub lag 1.4 so the body visibly catches up. | Their scroll is the body catching up. | Filled line over faint outline. |
| 行 Steps | 0.4 + 0.6 | The sentence moves in discrete jumps (`steps(1)` per segment), three forward and two back, in sync with the staircase thread. 行's two strokes are written on the jumps. | Scroll as walking. | Final position, staircase drawn. |
| 修 Practice | 0.4 + 1.6 | No pin. Verbs stacked large on the left; the 14 practice strokes become a vertical practice column on the right, improving top to bottom (existing scrub). The emotions excerpt gets its own centred interval. Build and Study become doors with three titles each. | Reading; doors to Work and Writing. | Static composition. |
| 止 Measure | 0.4 + **pin 0.6** + 0.6 | The page stops: type holds still while the price line keeps running behind it. "Stay small." shrinks (existing). On "Stay bored." the thread goes flat and 止, a low wide glyph, comes to rest on that line in light ink. | Scrolling moves the market, not them. | Flat line, 止 resting, all three rules. |
| 觉 Awareness | 0.5 ink rise + 1.2 | The ink layer (brush-edged top, transform only) rises over 0.5 screen. 觉 in paper-light ink; enso written on entry (existing beat); the "I" dims to 28% as the line passes ([mock f3](mock-f3-ink-awareness-desktop.webp)). | Read in the dark; their line sits inside the enso. | Dark section with a static torn edge, CSS only. |
| 爱 Love | 0.5 ink drains + 1.1 | Paper returns. The thread, red again, writes 爱 in full red, the largest mark on the page. "with love." is set larger than "Reacting.". The contribution line sits beneath. A clear contact row and an index row of the eight marks close the page ([mock f4](mock-f4-ending-love-desktop.webp), [phone f5](mock-f5-ending-love-phone.webp)). | Write to me, Writing, Work. | Same composition, fully drawn. |

On phone ([mock f6](mock-f6-turn-understanding-phone.webp)), turns shrink to about 0.4 screens, the 止 pin is dropped, 知 pins for only 0.6, and the watermark sits behind the text at 11%. The ink interval stays because it is transform-only.

## 4. Content delivery

- **Order:** keep the eight-part arc. Merge 道 and Close into 爱 so the page ends once, on "I want to meet the world with love." The current 道 line ("To find my true self, and let that change how I live.") becomes 爱's lead-in. *(Wording proposal.)*
- **Repetition:** keep the imagination belief in the opening, where it does first-screen work, and remove the copy in Reason. Drop the duplicated "I can observe the person I call myself." from the 觉 note. *(Wording proposals; the beliefs themselves are unchanged.)*
- **Agency's reflection:** swap the lead sentence and the running-head reflection, so "Before I call a choice my own, I want to notice what is moving me." becomes the chapter's line. *(Wording proposal.)*
- **Surface work and writing earlier:** in Practice, Build lists three Work titles and Study lists the three latest essays. These are links, not case studies, but PRODUCT says the main page carries no featured project, so this is the owner's call.
- **Navigation:** Work, Writing and Email stay in the header and reappear as a slim bar when the reader scrolls up (ScrollTrigger `onUpdate` direction, not a scroll listener). Follow moves to the ending and the footer, which also fixes the weight problem HANDOFF already flags.
- **Fold:** the then/now pairs move to the right column beside each giant line, as one short paragraph each. Remove the 01–04 numbers and hairlines in Practice. Replace the footer's eight-chapter contents with the single row of marks (linked, labelled).
- **The reader's line:** caption it by its source: "The line you drew." when the reader drew it, "Room for another line." when authored. *(Wording proposal.)* That makes the Agency-to-ending connection legible.
- **Phone:** the first screen already works (name, face, sentence). Add a current-chapter chip (the cursive mark, top left) that opens the index. Use full-width contact buttons of at least 44 px at the end. Do not pin while the reader can draw.

## 5. Prioritised changes

| # | Change | Visitor impact | Effort | Risk |
|---|---|---|---|---|
| 1 | Ending rebuilt around 爱: one ending, love line as the largest type, clear contact row, index row | High | M | Low |
| 2 | Liu Jian Mao Cao chapter-turn system: outlines, hand-ordered centrelines, baked texture, sticky watermark | High | L | Medium |
| 3 | Break the template: right-half composition, then/now relocated, Practice rebuilt | High | M | Low–Med |
| 4 | Agency: visible ghost pass and guaranteed payoff on exit | Med–High | S | Low |
| 5 | Visible chapter index, scroll-up header bar, Follow demoted | Med–High | S–M | Low |
| 6 | 知 pinned set piece | Medium | M | Medium (thread vs pin) |
| 7 | Ink interval at 觉 (if chosen) | High if liked | M | Medium (taste, contrast) |
| 8 | 止 stillness pin | Medium | M | Medium |
| 9 | Five ink tones replace the grey | Medium | S | Low |
| 10 | Portrait shown at once; coil animation kept | Low–Med | S | Low |
| 11 | Work and essay titles under Build/Study | Medium | S | Low (owner decision) |

Item 1 comes first because it is cheap and lands the owner's chosen ending whatever else is decided. Item 2 is the signature and carries most of the effort, roughly 1.5–2 days for the authoring pass alone (ordering centrelines and checking stroke order).

## 6. Risks

- **Thread geometry vs pins.** The thread is measured in document space from `data-thread`/`data-anchor`. A GSAP pin inserts a pin-spacer, and pinned content moves relative to the document. Inside each pinned range, draw the margin line locally in the pinned scene and hand off at the pin's start and end anchors. The sticky watermarks avoid this entirely. Keep pins to two.
- **Tests and data:**
  - `fonts.test.ts` scans every `.tsx` and `chapters.ts` for CJK characters. 我 省 修 觉 爱 are not in `NotoSerifTC-subset.txt`, so the test fails until `scripts/subset-cjk.py` is re-run; confirm the source font has 觉/爱, or use the SC face for those labels.
  - `chapterStrokes.ts` (Make Me a Hanzi data) and `dao.ts` are replaced.
  - The `lang` attribute moves from zh-Hant to zh-Hans on the marks.
  - `chapters.ts` feeds running heads, the footer and MarginNav, so ChapterMark's hardcoded labels must follow.
  - Keep section IDs stable (`#rules`, `#dao`) or alias them, since links may exist.
- **Phone performance.** Bake ink texture to WebP/AVIF in `prebuild`, as `generate-og` does, rather than running feTurbulence at runtime. Write one glyph at a time and pause off-screen triggers. Watch large sticky layers. Hold to the brief's 50 ms long-task budget with 4× CPU throttling, then on a real iPhone.
- **Accessibility:**
  - `#a3121b` on the ink background is about 2.3:1, so the dark interval needs `#d6452f`.
  - The focus ring switches to paper colour in the dark.
  - Cursive glyphs are `aria-hidden`, with the real character in text beside them.
  - Pins and scrubs disable under reduced motion; drawing stays available.
  - The no-JS path renders written glyphs and the dark section as plain CSS.
- **Licence.** Liu Jian Mao Cao is OFL 1.1 with no Reserved Font Name. Shipping outlines is fine; credit it in the colophon and keep the OFL text in `components/personal/fonts/`.
- **Cultural accuracy.** Stroke order in 草书 is not obvious and the auto-trace order is wrong in places. Someone who reads cursive script should approve each writing path before release.

## Decisions for the owner

1. Ink interval at 觉 (direction A) or paper throughout (B).
2. Character bodies in ink with a red centreline, with only 爱 fully red (proposed), or all eight in red.
3. Whether Practice may list three Work titles and three essay titles.
4. Simplified forms with small regular-script labels beside the cursive marks.
5. The marked wording proposals in section 4.
6. Who signs off the stroke order of the eight characters.

## Files

- Mockup HTML and generator: `(scratch, not committed) ` (`f1`–`f6` HTML, `gen_mockups.py`, `glyphs.json`, `medians.json`)
- PNGs: `(local audit screenshots, not committed) ` (`mock-*`, audit `d-*` and `p-*`, `x-specimen`, `x-skeleton-test`)

Mockup caveats: the portrait is a crop of the live render, the f3 enso approximates the site's brush geometry, and centreline order is the untouched auto-trace.
