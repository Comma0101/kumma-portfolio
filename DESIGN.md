---
name: Kumma
description: Paper and ink that clear as the "I" falls quiet, and one red line that stays.
colors:
  paper-name: "#e9e1d1"
  paper-practice: "#f1ede3"
  paper-clear: "#f9f9f6"
  paper-love: "#f6f3ed"
  ink: "#141312"
  ink-thick: "#2a2825"
  grey: "#57534c"
  ink-light: "rgb(20 19 18 / 0.12)"
  ink-clear: "#d6cfc1"
  red: "#a3121b"
typography:
  display:
    fontFamily: "Sprat, Georgia, serif"
  body:
    fontFamily: "Junicode, Georgia, serif"
---

# Design System: Kumma


> **Homepage since 2026-12-22: film and paper.** Black, grey and white only; see HANDOFF.md "Film and paper homepage". The inner pages share its palette (HANDOFF.md "Inner pages on film"). The rules below describe the earlier homepage; their colours are superseded.

## Overview

The primary replacement site is the rich eight-chapter experience at `/`: paper, ink, and one red line developed through expressive variable type, Chinese typography, brushwork, and a personal narrative. The user chose its richness over the compact experiment. The release preserves this visual grammar while refining its wording around consciousness, self-awareness, embodied understanding, and the limits of interpretation.

`/view` remains an isolated, noindex comparison experiment in the same material language: the spiral portrait leads into an introduction, one quiet dated excerpt from personal writing, and direct paths onward. It is not the intended replacement for `/`.

The introduction and personal metadata foreground consciousness, self-awareness, and imagination. Distinguish personally affirmed beliefs, continuing questions, dated writing, and aspirations. The main journey keeps its attention on Kumma’s perspective. KOTA and other project showcases belong under Work, while complete essays belong under Writing.

## Colors

Paper is the reading surface; ink carries primary text; grey supports secondary text. Red belongs to the line and to what the line becomes: the strike through "Re", the ensō, the reader's line, and 爱. The paper and the display ink change by chapter (see Brush Chapters). Normative values are recorded above and implemented in `components/personal/Front.module.css`.

## Typography

Sprat supplies variable display lettering; Junicode carries reading text and italic asides. Local subsets of Noto Serif TC, Noto Serif SC, and LXGW WenKai support the existing Chinese typography. Preserve language annotations and the established separation of scripts. Display expression must retain legibility.

## Layout

Use generous whitespace, strong alignment, and responsive type. The existing gutter is `max(16px, 4vw)`; narrow screens adapt the margin and reading width. Preserve reachable navigation and comfortable touch controls without clipping or horizontal overflow.

## Elevation & Depth

Paper grain and ink layering create material depth. The incumbent interface is predominantly flat; depth should serve the artwork or a specific interaction.

## Shapes

Hand-shaped lines, brush outlines, open circles, and typographic rules establish form. Avoid substituting a generic card system for this vocabulary.

## Components

Existing assets include the single-line spiral portrait, SVG ink engine, brushwork, and paper page shell. Links, semantic controls, visible focus, and readable text remain essential. The `/view` motion sequence belongs to its component’s opening contract; it is not a global portrait-zoom prescription.

The `/` experience’s continuous margin ink, participatory editing, variable-type embodiment, and Chinese brush forms establish its expressive range. Its eight chapters retain their sequence: Name, Agency, Understanding, Steps, Practice, Measure, Reason, and The way. The consciousness and self-awareness focus guides the personal language without flattening the page into a short abstract introduction.

Supporting passages express ongoing tensions and commitments: noticing influences before choosing, returning to habitual responses despite understanding an idea, and questioning an interpretation of experience. The delayed darker paragraph is a response to the earlier reflection, rather than a claim of completed personal transformation. Trading reminders retain their specific domain; the accompanying question concerns when a useful rule begins to replace attention.

Work and Writing are the two primary destinations in the paper shell. Its name and explicit Introduction link return to `/`, the chosen canonical entry; visual studies remain available in the footer. Work entries expose concrete systems and engineering decisions. Writing leads with essays and direct language-edition links, with reading references in a secondary native disclosure.

The opening offers quiet Work, Writing, and Email links so visitors can act without completing the chapter sequence. Footer contact paths repeat access at the end. These links belong to the existing paper typography and visible-focus treatment; they should remain subordinate to the personal introduction while being easy to find and use.

## Connected Experience

The connected experience develops the incumbent world through a retained reader contribution. The finished outline from Agency returns beside an awareness question and the outward invitation. Its shape, proportions, and reader/pen attribution remain consistent. An authored line supplies the complete composition when participation is skipped. Current-mount memory defines its lifetime.

The phone opening places name, face, and substantive first-person language within the first viewport. Reason uses a monumental display phrase, large Junicode italic, an open brush impression, and the retained mark. The caption sits outside the circle with reserved clearance. The ending gives the user's intention to meet the world with love a large typographic composition and stable Email/Writing access. The existing eight marks and final brush character remain in the visual vocabulary.

Interaction is available in reduced motion with immediate state changes. All paper routes use native scrolling. Native chapter links have a two-rem scroll margin. Font-axis compensation and section/thread anchors remain the basis of material motion and measured geometry.

Motion preferences also work when changed during a visit. Media-scoped animation contexts clean up observers, idle calibration, manual ink styles, and timers. A completed portrait settles immediately when reduction is selected. No-JavaScript visits receive a generated static portrait made from the same spiral geometry and tone data. The public share image carries the name, face, and red horizon.

The `/view` writing fragment is a short exact excerpt, visibly dated and connected to its source. It supplies a particular piece of personal thought without an article-promotion title, explanatory summary, or replay control. The final paths provide Writing, Work, X, and email. Navigation remains reachable before the experience is complete.

## Motion and Typographic Material

On experience surfaces, motion makes a specific relationship visible through a change of view, an edit, or a change of reading emphasis. Settled compositions must still be expressive. Use ink geometry, type contrast, and variable-font shape where they carry meaning. Preserve the original words and their source context. Prominent arrival sequences run once per visit, while scroll-linked type responds to reading position. Reduced motion and no-JavaScript reading have complete still compositions. Reserve typographic measure before varying weight so reading does not jump. Indexes and long articles remain calm.

In the compact `/view` journey, the portrait’s change of perspective is the sole focal animation. The introduction, writing fragment, and onward paths provide a quiet reading interval; removing the project section does not create a requirement for replacement animation. Short viewports use normal document flow so the complete introduction remains readable.

## Do's and Don'ts

- Preserve keyboard access, touch operation, language semantics, and visible focus.
- Honor reduced motion with a usable, readable settled state.
- Treat visual studies as website craft, not a claim that Kumma is a practicing artist.
- Keep `/` as the primary replacement site and `/view` as an isolated noindex comparison experiment.
- Preserve real content and established work/writing destinations.

## Brush Chapters (2026-12-19)

Design: `docs/superpowers/specs/2026-12-19-brush-chapters-design.md` (owner-approved). Review and mockups: `docs/design/2026-12-19-brush-review/`.

- **Characters.** The chapters are 我 Name · 省 Agency · 知 Understanding · 行 Steps · 修 Practice · 止 Measure · 觉 Awareness · 爱 Love, simplified, `lang="zh-Hans"`, read as the arc self → examine → know → act → cultivate → stop → awareness → love. They are written in Liu Jian Mao Cao (SIL OFL), shipped as glyph outlines, never as a web font. The printed character beside each cursive mark uses a Noto Serif SC subset of those eight.
- **Written in place (2026-12-20, `docs/superpowers/specs/2026-12-20-calligraphy-in-place-design.md`).** Each character is written beside its chapter's key line, whole, never sticky, never cropped, never over words: 我 signs the opening under the face, where the red line comes home; 省 under the right end of "Reacting.", written by the strike; 知 above-right of "The body catches up.", drawn first as an outline (双钩) whose ink fills with the held line, forward only; 行 above-right of the walking sentence, one part per footfall; 修 right of the verbs; 止 small on the dry line beside "Stay bored."; 觉 in clear water inside the ensō, above the reader's mark; 爱, the largest, in red below-right of "with love." (above the words on a phone). Size is about half the screen's height (`clamp(320px, 50vh, 560px)`; 知 smaller so it stays whole while held; 爱 up to `clamp(420px, 80vh, 720px)`); on phones `min(62vw, 300px)`, above the line. Below 1100 px the marks beside lines stack with them.
- **The brush keeps its own time.** A character is written once, on sight (nearly whole on screen: 95% of it in view, or of the screen when it is taller; its top above three quarters of the screen; or, so no blank is ever left, at least 40% in view when the reader rests 0.45 s or when it is leaving over the top; 行's footfall parts wait for the same), one at a time, on the animation clock — never driven frame by frame by the scroll: 0.5 s per 1000 units of centreline, held to 1.2–2.4 s (爱 ×1.3), each movement 70 ms plus its share, a 110 ms lift between movements, a press (the first 6% still) then a quadratic sweep. A red branch leaves the margin (under the key line where the character stands to its right) 0.35 s ahead; a red lead runs just ahead of the ink and fades when it is done. Leaving the screen mid-write finishes it at once; a character already passed is shown written; it never re-arms.
- **Clean strokes.** The reveal is a sequence of round dabs along each movement, each as wide as the stroke there (radii measured by `scripts/brush-glyphs.py`) plus 6 units, so writing one stroke uncovers no other. The dabs exist only while a character is written; at rest it is its outline.
- **At rest.** A written character stays in its chapter's display ink, texture and all (觉 pale, 爱 red), with a quiet gloss in tracked capitals: the character in print, its pinyin and its dictionary meaning (我 wǒ · I, myself … 爱 ài · love).
- **Five ink tones** replace the single grey (front matter). Body copy is thick ink; hairlines are clear ink.
- **Colour carries the arc: 澄 Clearing** (owner-chosen 2026-12-20; review, mockups and the values per chapter in `docs/design/2026-12-20-colour-review/`). Ink is the image of the "I": each chapter's paper clears and its display ink thins, from 我 (toned paper `#e9e1d1`, burnt ink) to 止. 觉 is the clearest place on the page: a clear wash (`#f9f9f6`) torn at both edges rises under the chapter, 觉 is written in clear water, and the ensō is drawn hollow (双钩). 爱 brings the full ink back and is the page's only red body. The red line is one red everywhere: what remains aware. Body and secondary copy never thin. Practice strokes and the market's price are ink (red is the line's); inner pages sit at the Practice step (`#f1ede3`). Grounds are static per-chapter gradients, painted once. This replaces the 2026-12-19 dark interval.
- **Held scenes.** Two only: "The body catches up." fills while held (one screen; most of one on a phone), and "Don't chase." holds while the price runs (wide screens only). Both are off with reduced motion.
- **Navigation.** A right-edge index of the eight marks (a chip on phones and on tablets held upright, below 900 px), and a bar with Work, Writing and Email that returns on scroll-up. The index steps aside (fades) wherever the red line runs down the right edge: the line was there first. Follow lives in the ending and footers.
- **Ending.** One ending around 爱: "with love." is the largest type on the page; the reader's line (at the foot of 爱's row and well short of it, so the two red marks never read as one word, 一爱), the invitation, a contact row and the eight marks as contents.
- **States.** No JavaScript and reduced motion get every character written and every scene at rest; unwritten strokes are hidden only under the motion flag set before first paint. Behind the reader the page is always finished: a beat first seen above the screen, or met again scrolling up, completes at once; beats animate only when met from below.
