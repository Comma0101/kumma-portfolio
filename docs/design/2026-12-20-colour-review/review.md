# kumma.me colour review: does the colour respond to the content?

2026-12-20. Reviewed against the production build of `feature/brush-chapters`, served at `localhost:4251`, at desktop 1440×900 and phone 390×844. The page was scrolled gradually (40 px every 30 ms), with a wait of at least 3 s at each moment so the line and the characters could settle. The directions are CSS overrides injected in the browser (`overrides-*.css`), not builds. Nothing outside this folder was changed.

Start with `contact-*.webp`: one sheet per state, all moments on it, with the whole page down the left edge. `compare-arc-nojs-desktop.webp` puts the whole arc of all four states side by side.

## Verdict

**One palette is laid over everything, with one inversion.** In six of the eight chapters the colour does not change at all: the same paper, the same inks, and the same red doing the same jobs (`current-01` to `current-04`). Colour responds in two places, 觉 and 爱, and in both it works against the content.

- **觉.** This is where "the 'I' falls quiet", yet it shows the page's loudest colour: a `#d6452f` ring on near-black, the biggest saturated mass before the ending.
- **爱.** The climax is red, but it is the same red the reader has seen on every screen since the face, and a brighter red came just before it.

Today red means "the pen". That is a material, not a meaning, so red cannot mark a turn in the arc.

| Part | Colour now | Does it respond? | What the content asks for |
|---|---|---|---|
| 我 Name | Paper, burnt "Kumma", a red underline, the face drawn in red | Partly. The face drawn by the red line ties the self to the pen. | The "I" at its heaviest: the most ink and the warmest, most named paper. This is where a thinning starts, or where the name is sealed. |
| 省 Agency | Same. A red strike through "Re"; 省 in black with a red lead | Yes, once. The strike is the best use of red on the page: red as correction. | The editor's red. Examining yourself is correcting, so this should be the reddest moment before 爱. |
| 知 Understanding | Same. A grey outline fills with black | No. Grey over black reads as a loading state, not as two kinds of knowing. | Two layers out of step: what is understood (thin, a model) and what is lived (filled ink). A colour gap between outline and fill. |
| 行 Steps | Same. A red staircase | No (the stairs are form, not colour). | Rhythm and return. Colour can rest here. |
| 修 Practice | Same. Fourteen practice strokes and the underlines in red | Against. Practice is the body repeating, but it is drawn in the pen's red. | Accumulation: ink getting surer with each stroke. The hand's ink, not the pen's red. |
| 止 Measure | Same. The price line and the flat line in red | Against. "Don't chase" and "Stay bored" sit beside the most animated red on the page. | Withdrawal: less colour, flatter. The market line should be the quietest thing on screen, not the reddest. |
| 觉 Awareness | Dark `#161412`, light text, a `#d6452f` ring | Yes, but it is loudest where the content is quietest, and the ring pre-empts 爱. The running head is drawn in night tones on paper until the wash arrives, at 1.1–1.9:1 (`current-04-measure-desktop.webp`, bottom left). | Quiet: the image of the "I" falling away, and what remains. Either the deepest dark without the self's red, or the clearest light. Never the most saturated mass. |
| 爱 Love | Full red 爱; a red reader's line | Yes, but the red is already spent. | The one place colour is released: the only red mass on the page, after its absence. Outward. |
| Inner pages | Same paper; red underlines and title strokes | No link to where the reader came from. | They are the practice (Practice links Work and the essays), so they can carry a calm reading version of the system. Studies already tells Su Shi's vermilion bamboo, the one place where red is the subject. |

## Three directions

Each direction keeps the words, their order, the chapter structure and the interactions. How colour moves through the arc:

| Chapter | A. 朱墨 Seal and Ink | B. 一日 One Day | C. 澄 Clearing (recommended) |
|---|---|---|---|
| 我 | Vermilion face and line: the name's seal | First light: cool paper `#e6e9e8`, cool ink | Toned paper `#e9e1d1`, burnt ink `#141312`, characters at rest in 16% ink |
| 省 | The vermilion strike (correction) | Morning `#eef0ec` | `#ebe4d5`, ink `#1c1b19`, 14% |
| 知 | 描红: a vermilion outline that the ink fills | Noon `#f7f4eb`, the brightest white | `#ede7da`, `#252421`, 12% |
| 行 | The line (stairs) only | Afternoon straw `#f4ecdc`, umber shadows | `#efeade`, `#2e2d2a`, 10.5% |
| 修 | No vermilion except the line; strokes go from pale to burnt ink | Late afternoon amber `#efe3cf` | `#f1ede3`, `#383632`, 9%; strokes in ink |
| 止 | The flat line in vermilion; the price in light ink | Dusk `#e3d9d5`, violet shadows | `#f3f0e8`, `#44423d`, 8%; the price in light ink |
| 觉 | Inkstone `#121315`, **no vermilion**; the line in quiet grey; the ensō is unpainted paper | Night `#0c1220`; the ensō is the moon; the pen is brighter | **Clear** `#f9f9f6`: a light wash rises; display ink `#5b5a55`; 觉 written in "clear water"; a hollow red ensō |
| 爱 | The seal: the one vermilion mass | First light again: rose `#f6e7de`; the red is the sunrise | Full ink returns; the red becomes a body for the first time |
| With scroll | Ground constant; only the amount of red changes | Each ground holds for 60–70% of its chapter, then blends into the next | Same mechanism; lightness rises toward 觉 |

### A. 朱墨 Seal and Ink: "ink writes; vermilion marks"

**Source.** The scholar's two inks. In Chinese writing practice, black ink writes. Vermilion (朱, cinnabar) annotates in the margin (朱批), corrects, is the red model a learner traces (描红), and is the seal that signs a finished work. The page already performs each of these acts: a line in the margin, a strike that corrects "Re", an outline that the body fills, a face standing for a name, and an ending. Its own Studies page tells Su Shi's vermilion bamboo.

| Role | Value | On its ground |
|---|---|---|
| Xuan paper (constant ground) | `#efe9dd` | — |
| Pine-soot ink: display, characters | `#121416` | 15.3:1 |
| Thick ink: body | `#26282b` | 12.2:1 |
| 淡墨: secondary | `#58595b` | 5.8:1 |
| Clear: rules | `#d6d0c4` | decorative |
| Light ink: resting characters | `rgb(18 20 22 / .10)` | decorative |
| 朱 vermilion: marks only | `#b02a1a` | 5.4:1 |
| Light ink: the price line | `#77736b` | 3.9:1 |
| 觉 inkstone ground | `#121315` | — |
| 觉 text / grey | `#ece6da` / `#a7a39b` | 15.0:1 / 7.4:1 |
| 觉 quiet line | `#8a847a` | 5.0:1 |
| 觉 ensō and reader's line: unpainted paper | `#e6dfd1` at 92% | 12.0:1 |

- **Line:** vermilion, and quiet grey through 觉.
- **Characters:** pine ink, with the red lead while writing (unchanged). 爱 is the seal.
- **Inner pages:** the same desk. Vermilion is used only for the pen under a title, section breaks and the current menu item.
- **Beyond colour:** nothing. The 描红 outline is only a new colour on the existing outline.
- **Mockups:** `seal-01` … `seal-11`, `contact-seal.webp`. CSS: `overrides-seal.css`.

### B. 一日 One Day: "the same sheet of paper, read through one day's light"

**Source.** 觉 is read both jiào (sleep) and jué (awake). Awareness is the night in which one sleeps and wakes, so the arc becomes one day, from 我 at first light to 爱 at first light again.

**Rules.**
- Only the light changes. Every ground is a low-chroma tint of one sheet.
- Ink takes the hour's shadow colour, and the resting characters are the hour's shadows.
- The pen is one red all day, brighter at night.
- At night the ensō is the moon (心月), drawn in moonlight, so the day's first red mass is 爱 at sunrise.

| Hour (chapter) | Ground | Ink / body / grey | Resting character |
|---|---|---|---|
| First light (我) | `#e6e9e8` | `#11151a` / `#262a30` (11.8:1) / `#535860` (5.9:1) | `rgb(30 48 70 / .13)` |
| Morning (省) | `#eef0ec` | `#13161a` / `#272a2e` / `#565b62` (6.0:1) | `rgb(30 42 56 / .11)` |
| Noon (知) | `#f7f4eb` | `#141312` / `#2a2825` / `#5a564f` (6.6:1) | `rgb(20 19 18 / .09)` |
| Afternoon (行) | `#f4ecdc` | `#1a140d` / `#2e271e` / `#5e5446` (6.3:1) | `rgb(110 72 24 / .12)` |
| Late afternoon (修) | `#efe3cf` | `#1a140d` / `#2e271e` (11.6:1) / `#5a5043` (6.2:1) | `rgb(120 74 20 / .14)` |
| Dusk (止) | `#e3d9d5` | `#1a1519` / `#2d272c` (10.5:1) / `#574f54` (5.7:1) | `rgb(80 50 78 / .11)` |
| Night (觉) | `#0c1220` | `#e2e4e3` (14.6:1) / grey `#9da3ab` (7.4:1); red `#e2553d` (5.0:1); moon `#dfe4ea` at 90% | `rgb(200 214 240 / .10)` |
| First light (爱) | `#f6e7de` | `#1c1414` / `#302626` (12.2:1) / `#62524f` (6.1:1); red `#a3121b` (6.5:1) | red (爱) |

- **Line:** `#a3121b` all day, `#e2553d` at night.
- **Inner pages:** lit at the hour of the chapter that sends the reader there. Work and the project pages come from Practice (`#efe3cf`), Writing and the essays from Agency (`#eef0ec`), Studies from Understanding (`#f7f4eb`), Map Art from Love (`#f6e7de`). In the mock, `data-route` stands in for a `data-light` attribute that Shell would set.
- **Mockups:** `day-01` … `day-11`, `contact-day.webp`. CSS: `overrides-day.css`.

### C. 澄 Clearing: "the ink thins as the 'I' falls quiet; the red line is what remains aware"

**Source.** PRODUCT.md says that Kumma distinguishes the mental image of the "I" from the awareness that can observe it, and affirms that an observer remains when identification with that image falls away. The question at 觉 asks exactly this. So colour gets three roles:
- **Ink** is the image of the "I".
- **The red line** is the observer.
- **The paper's tone** is how much self is on the page.

The five ink tones (墨分五色, burnt to clear) stop being a palette and become the arc.

| Role | Value | On its ground |
|---|---|---|
| The line: never changes, anywhere | `#a3121b` | 6.1:1 (我) to 7.5:1 (觉) |
| Body copy: constant | `#2a2825` (`#2f2e2b` at 觉) | 11.3:1 to 12.9:1 |
| Secondary: constant | `#57534c` (`#66645e` at 觉) | 5.6:1 to 6.7:1 |
| Ground, 我 → 止 | `#e9e1d1`, `#ebe4d5`, `#ede7da`, `#efeade`, `#f1ede3`, `#f3f0e8` | — |
| Display ink, 我 → 止 | `#141312`, `#1c1b19`, `#252421`, `#2e2d2a`, `#383632`, `#44423d` | 14.3:1 down to 8.8:1 |
| Resting characters, 我 → 止 | 16%, 14%, 12%, 10.5%, 9%, 8% ink | decorative |
| 觉 ground (a clear wash rises) | `#f9f9f6` | — |
| 觉 display ink (large type only) | `#5b5a55` | 6.6:1 |
| 觉 character: "clear water" while writing / at rest | `#9aa1a4` / `rgb(70 84 92 / .07)` | decorative |
| 爱 ground and display | `#f6f3ed` / `#141312` | 16.8:1 |
| Price line (the world's line, in ink) | `#77736b` | 4.1:1 |
| Inner pages | paper `#f1ede3`, titles `#1f1e1b` | body 12.6:1 |

- **Body copy never thins.** Only display type, the characters and the grounds carry the arc, so reading quality is the same in every chapter.
- **Red discipline.** Red is used only for the line and for what the line becomes: the strike in 省, the ensō, the reader's line, 爱. The practice strokes are ink, going from 30% to 100% as practice improves. The price line is ink.
- **觉.** The existing torn-edge wash rises in clear white instead of ink, so this is the lightest place on the page. The ensō is hollow (双钩, the outline a copyist traces): the form of the circle without the ink of the "I". The reader's line sits inside it in solid red. A solid red ring with a bar on white reads as a no-entry sign, and it would out-shout 爱; the outline keeps the red at the line's weight.
- **爱.** Burnt ink returns in full, and the red becomes a body for the first time.
- **Inner pages:** the Practice step, because they are the practice.
- **Beyond colour:** only the hollow ensō, which needs a proper outline with closed caps. In the mock the two ends are left open.
- **Mockups:** `clearing-01` … `clearing-11`, `contact-clearing.webp`. CSS: `overrides-clearing.css`.

## Recommendation: 澄 Clearing

Clearing is the only direction in which the colour *is* the content's argument rather than a metaphor laid over it.
- **One rule makes every value.** Ink thins and the line stays. The rule comes from the owner's own stated belief, and the arc's turn (the "I" falls quiet) shows as a state of the page.
- **It fixes both failures of the current page.** The quietest chapter becomes the quietest place: a white field with a hollow red circle. And 爱 becomes the first red body after seven chapters of a thin line.
- **It carries the arc in lightness, not hue,** so it survives colour blindness, greyscale and cheap screens.
- **It costs nothing at runtime,** because the grounds are static gradients.
- **It keeps today's red and type,** so it is the smallest change that changes the most.

At award level, a jury rewards one idea held with discipline, and a palette generated by a rule is hard to fake.

**What it gives up.** The drama of the black interval chosen on 2026-12-19. **Optional borrow from A:** the 描红 outline in 知, which in Clearing reads as "the observer understands first; the ink (the body) catches up".

**Second choice: Seal and Ink,** if the dark interval should stay. It is the most ownable identity (vermilion and pine ink, rooted in the site's own calligraphy and its vermilion-bamboo study), it is the lowest risk, and its 觉 without red already fixes the pre-emption. **One Day** is the most cinematic, but a day is a metaphor brought to the content rather than found in it. It is also hue-based, so it fades for colour-blind readers, and it has the most values to maintain.

## Checks

**Contrast.** Every proposed text colour passes 4.5:1 on its own ground, body copy passes 7:1, and every meaningful line passes 3:1 (tables above; computed with the same WCAG formula as `palette.test.ts`). The weakest values are:
- Seal: vermilion `#b02a1a` as text, 5.4:1.
- Seal and Clearing: the price line `#77736b`, 3.9–4.1:1.
- Day: the night red `#e2553d`, 5.0:1.

Watermarks, clear rules and the clear-water writing tone are decorative (`aria-hidden` characters) and are exempt.

**Colour blindness** (Machado 2009 simulation; `check-colour-blind.webp`).
- **Text in every proposal stays above its threshold in protan, deutan and tritan.** The lowest is Seal's vermilion as text in deutan, 4.7:1.
- **Red against black ink is the weak pair in every state:**
  - current 2.35:1, protan 1.73:1;
  - Seal 2.81:1, protan 2.08:1 (cinnabar is lighter, so it separates better);
  - Clearing's red lead over the thinned 止 ink, 1.3:1, protan 1.1:1.
- **No meaning depends on that hue alone.** The strike is also position (through the letters), 爱 is also size, the line is also position (the margin), and the lead runs ahead of the ink onto paper.
- **How each arc holds up.** Clearing's arc is lightness, so it survives intact. Day's tints (morning blue, amber, dusk mauve, dawn rose) collapse towards neutral for protan and deutan readers, and only day versus night remains.
- **Red and green.** No direction uses green. Never colour the price up or down: red means up in Chinese markets and down in Western ones.

**Reduced motion and no JavaScript.** All colour is static CSS: section variables and section background gradients. Nothing is animated.
- `compare-arc-nojs-desktop.webp` shows each state with JavaScript off, with every character written and the 觉 section at rest.
- `check-reduced-motion.webp` shows 觉 and 爱 under `prefers-reduced-motion: reduce`.

Both render the right colours with no animation. One gap applies to every state: with no JavaScript the margin line is never drawn, because the spine is built in script. The colour of the other states does not depend on the line, but Clearing makes the line the protagonist, so a static no-JS line matters more there.

**Performance.** What I would use:
- **Grounds:** a per-chapter `background-image: linear-gradient(...)` in document space, holding the chapter's colour and blending into the next one. It is painted once and costs nothing per frame. This *is* the scroll-linked colour, with no script.
- **觉 wash:** the existing transform-only layer, recoloured.
- **Fixed pieces** (header bar, index, chip): they take the current chapter's tones through a data attribute that changes once per chapter, like today's `data-night`.
- **Never** animate `background-color` on `.front` or `body`, and never put a full-viewport overlay with a blend mode over the page.

Measured in headless Chromium with a trace over an identical full-page scroll, two runs each:

| State | Raster | Main-thread paint | Layout and style |
|---|---|---|---|
| Current | 27.1–27.7 s | 122–123 ms | — |
| One Day | 27.7 s | 127–129 ms | unchanged |
| Clearing | 27.6 s | 127–128 ms | unchanged |
| Seal | 29.7–29.9 s | — | — |

Seal's extra raster time was the mock's CSS filter on the portrait: with the filter removed it measured 27.7 s. The build should recolour the canvas in `Portrait.tsx` instead of filtering it.

## Risks

- **Clearing reverses an owner decision** from 2026-12-19 (the dark ink interval at 觉).
- **Clearing's steps are small.** The ground changes by ΔE 1.2–1.5 per chapter (CIELAB), 11 in total from 我 to 觉, with a step of 4.1 into 觉. No single chapter boundary is meant to be seen; the change shows over the scroll (`compare-arc-nojs-desktop.webp`). On warm-shifted phone screens (Night Shift, True Tone) the toned paper may look dingy and the clearing may not register. Check on the owner's phone; if it is too faint, raise the 觉 step rather than the others.
- **The hollow ensō** needs closed outline caps. Its thin red outline also needs checking at phone size (`clearing-10`).
- **One Day:** dusk `#e3d9d5` is the muddiest ground. The whole direction risks reading as a sunset trope, and it has eight grounds × four inks to maintain.
- **Seal changes the brand red.** The portrait canvas, `/og/face.png` (share image and no-JS portrait) and `PageTransition.tsx` all need it.
- **Any direction:** the 觉 running head is drawn in night tones on paper until the wash arrives, at 1.1–1.9:1. Seal and Day keep this unless the label's tones switch with the wash or the wash starts above the label. Clearing removes it by construction.
- **Hard-coded colours** that any implementation must change:
  - `Portrait.tsx` `RED`;
  - the underline data-URIs (`Front.module.css` lines 346 and 1396, `Pages.module.css` lines 116 and 518);
  - `.press` `#74101a`;
  - the 知 `.outline` `rgba(20,20,20,.5)`;
  - the `html`/`body` background `#f2efe8`;
  - the HeaderBar, chip and index backgrounds;
  - `palette.test.ts`, which asserts today's values.
- **The Map Art thumbnail on /work/** has its own paper box, which shows as a lighter rectangle on tinted grounds (`day-07`).
- **Mock fidelity.** Seal's portrait colour is a filter approximation. The scroll-up header bar was not mocked. 爱's seal-paste texture was not mocked.

## Decisions for the owner

1. **Direction:** Clearing (recommended), Seal and Ink, One Day, or keep the current colour.
2. **觉:** clear and light (Clearing) or dark (Seal, Day, current). Choosing Clearing reverses the 2026-12-19 dark interval.
3. **What the red line means:** the observer (Clearing), the self's mark and seal (Seal), or the pen (Day, current). This decides where red is allowed.
4. **Red discipline in any direction:** take red off the practice strokes and the price line, and stop drawing the ensō as a saturated red ring.
5. **Red hue:** keep the ballpoint `#a3121b` (Clearing, Day), or move to cinnabar `#b02a1a` (Seal), which means re-exporting the portrait and share image.
6. **Inner pages:** the Practice step (Clearing), the same desk (Seal), or the hour of the chapter that links there (Day).
7. **If Clearing:** approve the hollow (双钩) ensō, and decide whether to borrow the 描红 outline in 知.
8. **In any case:** fix the 觉 running head's contrast before release.

## Files

Committed: this write-up, the `overrides-*.css`, the four contact sheets and the three check images. The individual screenshots named below were left out of the repository (2.9 MB); regenerate any of them by injecting the matching `overrides-*.css` into the page at the moments listed.


Each name ends in `-desktop` or `-phone`; the parts below omit that.

- **Screenshots** (`<state>-<nn>-<moment>-<device>.webp`, for current, seal, day and clearing):
  - desktop: `01-opening`, `02-understanding`, `03-practice`, `04-measure`, `05-awareness`, `06-love`, `07-work`, `08-essay` (`/notes/on-emotions/`);
  - phone: `09-opening`, `10-awareness`, `11-love`.
- **Contact sheets:** `contact-current.webp`, `contact-seal.webp`, `contact-day.webp`, `contact-clearing.webp`.
- **Checks:** `compare-arc-nojs-desktop.webp`, `check-reduced-motion.webp`, `check-colour-blind.webp`.
- **Overrides to implement from:** `overrides-seal.css`, `overrides-day.css`, `overrides-clearing.css`. They use `[class*="Module_name__"]` selectors because the build hashes class names; each rule maps to the named class in the source CSS modules.

**How the moments were framed** (page loaded fresh, CSS injected, then scrolled gradually from the top):
- `understanding`: the 知 section top plus 30% of its height (pinned scene, half caught up);
- `practice`: the 修 section top plus 60%;
- `measure`: "Stay bored." at 30% of the viewport;
- `awareness`: the 觉 section top plus 26% of the viewport;
- `love`: the 爱 section top plus 55% of the viewport.
