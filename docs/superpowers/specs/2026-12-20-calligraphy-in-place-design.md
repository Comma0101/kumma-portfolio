# Calligraphy in place: each character written beside what it means

2026-12-20. For kumma.me, after the brush-chapter release (merge `33db922`, colour 澄 Clearing). Motion sample and mockups: `docs/design/2026-12-20-calligraphy/`.

## Why

After the release, the owner said:
- the calligraphy "seems off the meaning while scrolling our content";
- the writing "is not smooth but choppy";
- "when scroll back it has nothing but grey fonts".

They asked for a serious improvement plan and left the design to me ("you should figure it out").

What the live site does today, measured on kumma.me:
- **Choppy.** A character's writing follows the raw scroll position with no smoothing. One notch of an ordinary mouse wheel (100 px) jumps the stroke forward by 11–24% of the character in a single frame. 省 was fully written in 6 visible steps (`shi-today-vs-proposed.gif`, left).
- **Stray specks.** The reveal around each stroke is 140 units wide, wider than most strokes. While one stroke is being written, specks of the neighbouring strokes appear.
- **Grey.** A finished character fades to light ink (8–16%), stays sticky, and is huge and cropped. Scrolling back shows faint fragments of 省 and 知 over unrelated paragraphs.
- **Faded headings.** Chapter headings above the reader can still be half-faded: a heading only animates when it enters from below (`today-scrollback-agency.webp`).
- **Off the meaning.** Each character is written in an empty block (45% of a screen) before its chapter's words, then becomes wallpaper behind paragraphs. Neighbouring chapters' giants overlap one another's text. Nothing on screen ties 省 to "Reacting.", or 知 to "The body catches up." 止 and 爱 are the exceptions: they are written in place beside their lines, and they are the two that work.

## Goals

1. **Meaning.** Each character is written in place, beside the chapter's key line, at the moment the reader meets that line. A short gloss says what it means.
2. **Smoothness.** The brush writes on its own clock at a calligrapher's tempo: a press at each stroke's start, a sweep, an ease at the end, and a brief lift between strokes. It is never driven frame by frame by the scroll.
3. **Clean strokes.** Writing one stroke never uncovers bits of another.
4. **A finished page behind the reader.** Everything above the reading position is complete. Characters are written, in ink, at a legible size beside their lines. Headings and lines are fully shown.

## Non-goals

- No change to the words, their order, the eight chapters, the interactions (the strike through "Re", the held scenes, the steps, the reader's line), or the stroke order fixed on 2026-12-20.
- No change to the 澄 Clearing palette or the red line, except one thing: characters at rest use their chapter's display ink instead of light ink (see "At rest").
- No new fonts. The glosses use the existing book face and the Noto Serif SC marks subset, which already holds the eight characters.

## Anti-goals

These would make it a failure even if it technically works:
- characters as wallpaper again;
- any jump or stutter in the writing;
- a half-written or faded state left on screen;
- long tasks or layout shift;
- a gloss that reads as a dictionary entry rather than a quiet caption.

## Approaches

- **A. In place, on its own clock (chosen).** Characters move beside their key lines, are written by a timed brush, and stay in ink with a gloss. This fixes all three complaints. What it gives up: the giant faint characters that filled the right half through each whole chapter, and about 3 screens of page length (the seven empty turn blocks).
- **B. Keep the layout, fix the motion.** Smooth the scroll-driven writing and keep finished characters darker. It is cheaper and fixes choppy and grey, but the characters stay apart from what the words say. Rejected: it leaves the owner's first complaint standing.
- **C. In place, but the scroll still drives the brush** through a lagging "hand". It keeps "your scroll writes", but the tempo is the reader's, so fast scrolls rush the strokes and pauses freeze them. Rejected: calligraphy is rhythm, and the reader's wheel can't supply it.

The owner delegated the choice; A is my call.

## The design

### 1. Where each character goes

Desktop placement follows four rules:
- beside its key line, in the same composition (to its right, above-right or below-right, whichever leaves the words clear);
- never overlapping the words;
- never cropped;
- fully on screen when it is written.

Size is about half the viewport height (clamped to 320–560 px), not sticky, inside the content column. Where the key line already fills the column, the minimum drops to 260 px (my call). On phones, each character sits above its key line, about 62% of the width (at most 300 px), with the gloss under it, except:
- 省 sits below "Reacting." (see the table);
- 止 and 觉 keep their phone places, beside/below "Stay bored." and in the ensō field.

The reference composition is `mock-agency-desktop.webp` and `mock-agency-phone.webp`.

| Chapter | Key line | Desktop placement | Writing |
|---|---|---|---|
| 我 Name | the opening's self-description ("I believe…", "I want to understand the self I observe…") | The opening's signature: below-right of the portrait, where the opening's red line comes home, beside the paragraphs. The reflection stays only in the running head; no line is duplicated and no words change (my call). | timed |
| 省 Agency | "Reacting." | Below the word's right end, beside "Habit and other people's expectations…" (mockup). On phones, below the hint under "Reacting.", so it is on screen when the word is struck. | Written by the strike through "Re", whether the reader draws it, presses the button, or the pen strikes as the word rises: examining writes 省 (my call). Agency signals its settled strike. |
| 知 Understanding | "The body catches up." (held scene) | Above-right of the line, inside the held scene; the scene grows to hold it (the line already fills the column) | First 知 is written as a thin outline (双钩, like the hollow ensō): understanding arrives first. Then its ink fills as the line's type fills during the hold: the body catches up. The fill follows the hold's existing smoothed scrub (opacity only) but only forward: once filled, it stays filled when the reader scrolls back up through the hold (my call). |
| 行 Steps | "Three steps forward, two back." | Above-right of the sentence: the sentence walks toward it, and the walk and the red staircase keep their room (my call) | In five footfalls, each on one of the sentence's steps. Each footfall writes its part on the clock (about 0.3 s), never as a jump. |
| 修 Practice | the stacked verbs Train / Trade / Build / Study | Right of the verbs | timed, when the verbs are in view; the practice strokes stay below |
| 止 Measure | "Stay bored." | Unchanged: small, on the flat line just past the words | timed |
| 觉 Awareness | "What remains aware when the 'I' falls quiet?" | In the ensō's field, sized to the ring, behind it | timed, in clear water (`#9aa1a4`, resting pale): the one pale character, by meaning |
| 爱 Love | "with love." | Beside "with love." as today, in the new form: whole, not sticky, and the largest character on the page (clamp 420–720 px, at most 80% of the viewport height). On phones, above the line, as today (my call). | timed and slower (about ×1.3), full red |

The empty turn blocks and the sticky giant watermarks are removed. The chapter index's stepping aside for the red line stays as it is.

### 2. The red line leads the brush

As today, a red branch leaves the margin and runs to the character's first stroke, about 0.35 s ahead of the brush. Where the character sits to the right of its line, the branch runs just under the key line, then rises into the first stroke: the line underlines the words it is about to write. The red lead centreline runs just ahead of the ink during each movement and is gone when the character is done.

### 3. The writing performance

- **When.** A character is written once, when at least 60% of it is visible and its top is above 75% of the viewport height. The exceptions are 省, which the strike writes, and 行, which its footfalls write. Only one character writes at a time.
- **Tempo.** Total writing time is about 0.5 s per 1000 units of centreline, clamped to 1.2–2.4 s (爱 ×1.3).
  - Each movement gets 70 ms plus a share of that time in proportion to its length.
  - There is a 110 ms lift between movements.
  - Within a movement, the ease is a brief press (the first 6% held), then quadratic ease-in-out.
  - The sample's right panel is this plan: 省, 7 movements, about 2.2 s.
- **Clock, not scroll.** The writing is driven by the animation ticker. Scrolling only starts it.
- **Interruptions.**
  - If the character leaves the viewport before it is finished, it completes at once.
  - If the reader arrives with the character already above the viewport (scrolling back, a chapter link, a reload), it is shown written.
  - Under reduced motion and without JavaScript, every character is shown written.

### 4. Clean stroke edges

The reveal for each movement follows that stroke's own width:
- **At build time:** `scripts/brush-glyphs.py` measures, along each movement's centreline, the local half-thickness of the glyph (the distance to the outline), and stores a radius per centreline point.
- **When writing:** the reveal is a sequence of round dabs along the centreline, each with its own radius plus a 6-unit margin, uncovered in order.

Writing a stroke then uncovers only that stroke. The same reveal is used at rest, so the finished character is identical to today's.

### 5. At rest

A written character stays in its chapter's display ink from 澄 Clearing, with its dry-brush texture:
- 我 is burnt `#141312`, thinning through the chapters to 止 `#44423d`;
- 觉 rests pale;
- 爱 stays red.

Below each character sits a gloss: the printed character, then pinyin, then the meaning, in small capitals and secondary ink. These are dictionary meanings, not beliefs; the exact copy is:

| | Gloss |
|---|---|
| 我 | wǒ · I, myself |
| 省 | xǐng · to examine oneself |
| 知 | zhī · to know |
| 行 | xíng · to walk, to act |
| 修 | xiū · to cultivate |
| 止 | zhǐ · to stop |
| 觉 | jué · to become aware |
| 爱 | ài · love |

The written character is `aria-hidden`. The gloss is real text: the character in `lang="zh-Hans"`, the pinyin in `lang="zh-Latn-pinyin"`. The pinyin needs ǎ ǐ ǒ é à in the book face. The Junicode subset lacks ǒ and ǐ, so `scripts/subset-latin.py` adds them to the existing face; no new font.

### 6. A finished page behind the reader

Chapter headings, lead lines and other one-time beats complete instantly when they are first observed already above the viewport, or when they enter from the top (scrolling back up). They animate only when entering from below. This also closes the deferred item "running heads above a chapter link".

## Constraints

- **Performance:** one timeline per character on the GSAP ticker; only dash offsets, opacity and transforms animate; no scroll-linked per-frame work except the 知 fill, which uses the existing scrub. No long task over 50 ms at 4× CPU throttling; layout shift 0.
- **Dab budget:** at most about 700 dabs per character (centreline points every 6 units); measure it.
- **Tests:** the existing tests on brush order, reach and stroke-order corrections, palette and layout must keep passing. The reach test (all ink within the reveal) applies to the dab reveal.

## How we'll know it worked

- **Smooth:** in a recorded frame sequence during writing, no single frame advances any character by more than 3% of its length, with a mouse wheel and with fast scrolling.
- **Clean:** at every 10% of a character's writing, no ink is shown farther than 6 units outside the movements written so far.
- **Finished behind:** after a full scroll down and back up, and after landing on `/#practice`, every heading above the viewport is at full opacity and every character above it is fully written in its resting ink.
- **Meaning:** desktop and phone screenshots of each chapter show the character beside its key line, whole, with its gloss.
- **No regressions:** layout shift 0; no long tasks over 50 ms; reduced motion and no-JS show the finished page.

## Left to the builder

- Exact positions and breakpoints per chapter, within the rules in §1.
- The branch's exact route.
- The dab implementation: SVG circles in the mask, or a variable-width path.
- How the 知 outline is drawn: a stroked outline of the glyph path, as with the hollow ensō.
- Where the timing plan and the beat rule live in code.

## Calls I made after the builder check

A fresh reader of this document, playing the engineer, asked five questions. The owner had left the design to me, so I settled them; each is marked "my call" above.
1. 知 and 行 sit above-right of their lines, because those lines fill the column. Where space is tight, the minimum size is 260 px.
2. 爱 moves to the new form: whole, not sticky, and the largest character.
3. 省 is written by the strike through "Re", the reader's or the pen's. On phones it sits below "Reacting.".
4. 我 is the opening's signature below the portrait. The reflection isn't duplicated as a display line.
5. 知's ink fills only forward.
