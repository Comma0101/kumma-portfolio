# Project handoff

Last updated 2026-12-22. Read this first, then PRODUCT.md and DESIGN.md. The [project log](docs/PROJECT_LOG.md) preserves decisions and release evidence.

## What is live

- Public site: <https://kumma.me/>.
- Source: <https://github.com/Comma0101/kumma-portfolio>, production branch `master`.
- The complete connected experience shipped through [PR #20](https://github.com/Comma0101/kumma-portfolio/pull/20), merge `2ba36b2118af397e18af6722ac81981827d4f8d0`.
- [Deployment run 42531658432](https://github.com/Comma0101/kumma-portfolio/actions/runs/42531658432) passed locked installation, lint/tests, build, generated-site verification, and deployment. The public domain serves the new personal belief, contribution fields, outward ending, and portrait fallback.
- The reviewed release head is `027080f9c411f0d5fca66b384758529f44e92311`. The original paper-site release remains in [PR #17](https://github.com/Comma0101/kumma-portfolio/pull/17). The previous engineering site is retained at `709e2ca0c3ee745f3b1daddbf2c3b4e59cc53063`.
- Later release-record commits build on the deployed implementation. Use the current `origin/master` for new work.
- Map Art is live at <https://kumma.me/work/map-art/> through [PR #21](https://github.com/Comma0101/kumma-portfolio/pull/21), merge `18e6581e1adea6a2e83169e271b4322378018dc4`. [Pages run 42541090578](https://github.com/Comma0101/kumma-portfolio/actions/runs/42541090578) passed all build and deployment gates. Public Chromium checks passed desktop, phone widths, enlarged text, keyboard/download access, live motion changes and no-JavaScript viewing with zero page errors. Both public SVG files matched the committed source bytes.
- The brush chapters in 澄 Clearing are live (2026-12-20): merge `33db922f08cdf9de3ad2df4a41b67ea0a188de52` of `feature/brush-chapters` (head `39f963901791347c48ae553f70d08434805b3068`). [Pages run 50664535547](https://github.com/Comma0101/kumma-portfolio/actions/runs/50664535547) passed build and deployment. The public domain serves the eight written chapters and the Clearing palette; the project log records the public checks.
- Calligraphy in place is live (2026-12-22): merge `a62a06374b297e9ba120265e0fbaadcf41a31c09` of `feature/calligraphy-in-place` (head `aa8a4dd`). [Pages run 51110574748](https://github.com/Comma0101/kumma-portfolio/actions/runs/51110574748) passed build and deployment. The public domain serves the eight characters written in place with their captions; the project log records the public checks.

## Film and paper homepage

Live since 2026-12-22: merge `34946dd`, [Pages run 51139262334](https://github.com/Comma0101/kumma-portfolio/actions/runs/51139262334). See the project log for release evidence.

- **Idea.** Film is the world: haze in halftone dots, moving grain, glow, black bars. Paper is what someone stuck on it: labels, links, the pasted-up quotation, the index. One vertical title per chapter in Traditional (反省 以愛相見 我是誰 知易行難 進三退二 修行 知止 覺知); brush marks and index stay Simplified.
- **Files.** `Film.tsx` holds every word and is rendered once. `filmRun.ts` is a direct port of the approved prototype's script (`@ts-nocheck`): it sets type and draws in that still document, and returns its own clean-up. `film.css` keeps every rule under `.film` so nothing reaches the inner pages. `film.test.ts` guards those facts and the chapter IDs.
- **Order.** 省 爱 我 知 行 修, the quotation, 止 觉, then love again before "Write to me". All earlier links (`#name` … `#love`, `#dao`) still land.
- **Watch.** The CSS minifier misreads `radial-gradient(75% 75%, transparent 72%, …)` and zeroes the stop; write `ellipse … at center`. `audit:export` checks it.
- **Rollback.** Revert the release merge (`git revert -m 1 34946dd`) and push. `Front.tsx` and its chapters are kept, unused, for that reason.
- **Open.** One real moment and photographs (training, trading screen, a marked-up book) are to come from the owner; do not invent them. The bridge line around the quotation is draft wording the owner may edit. Physical iPhone, Safari and real smoothness are unverified.

### The verse sidebar

The owner chose the verse (2026-12-22): 以觉成我 · 以我行爱 · 以身历情 · 守静观复. `#index` in `Film.tsx` is those four phrases, not eight characters. `phrase` in `filmRun.ts` maps the eight scenes to them (省 | 爱 我 | 知 行 修 | 止 觉). The whole verse stands once in `#verse` before the invitation, in Traditional; the sidebar gains the class `whole` while it is on screen. All old chapter ids still land. The self is necessary in the owner's view: do not write 无我. New characters need both `NotoSerifSC-marks` (sidebar) and `NotoSerifHK-titles` (verse) re-subset; `film.test.ts` checks coverage. `scripts/subset-cjk.py --noto-sc-marks` reads only `chapters.ts` and would drop the verse's characters.

## Inner pages on film

Live since 2026-12-22: merge `f120e79`, [Pages run 51152592584](https://github.com/Comma0101/kumma-portfolio/actions/runs/51152592584).

Work, Map Art, Writing, the essays, Studies, Contact, the case studies and the 404 use the homepage's black, grey and white, held still for reading. The palette is `.workPage` in `Front.module.css` plus `.paperInk` in `Pages.module.css` (older pages' tokens); `--red` keeps its name and is white there. Navigation is the homepage's paper strips. Map Art's drawings and prints are generated in white and grey (`scripts/generate-map-art.mjs`). The share card is `public/art/film/share.png`, a picture of `scripts/source/share-card.html`; `generate-og.mjs` also copies it to the old `/og/portrait.png` address. `palette.test.ts` keeps the greys grey. Unused earlier homepage chapters keep their colours for rollback only.

## Brush chapters and 澄 Clearing (previous homepage)

Design: `docs/superpowers/specs/2026-12-19-brush-chapters-design.md` (built from `docs/superpowers/plans/2026-12-19-brush-chapters.md`), colour `docs/design/2026-12-20-colour-review/`, summary in DESIGN.md "Brush Chapters". Rollback of the whole release: `git revert -m 1 33db922` and push.

- **Characters.** `components/personal/brushGlyphs.ts` is generated by `scripts/brush-glyphs.py` from the Liu Jian Mao Cao subset (`scripts/source/`). `brushOverrides.ts` holds the hand-ordered writing movements; the owner delegated stroke order, and it was checked on 2026-12-20 against regular-script order and the font's own ink (press to taper). `brushGlyphs.test.ts` pins each correction and that the brush reaches every part of every character. Writing: see "Calligraphy in place" below (`useWrite.ts` and `ChapterTurn.tsx` were removed on 2026-12-22).
- **Colour (澄 Clearing).** Each chapter's paper and display ink are set per section in `Front.module.css` (`.front section[data-thread="…"]`); 觉 is `.front section[data-ink]` with the clear wash. `palette.test.ts` encodes the rule: one red everywhere, paper clears and ink thins from 我 to 止, 觉 clearest, 爱 full ink, body text 9:1 or more on every ground.
- **The line.** `Thread.tsx`; its pieces are placed by transform so re-measuring never shifts layout. `ChapterIndex.tsx` steps aside where the line runs down the right edge (chip below 900 px); `HeaderBar.tsx` returns on scroll-up; `HashLanding.tsx` re-lands chapter links as pins settle.
- **Known small items, deferred:** running heads above a chapter link write as the reader scrolls back up; Steps' step size, the Chase pin decision and the 觉 wash's rise distance are measured once (stale after rotation); two navigation landmarks are both named "Chapters"; focus can jump when the scroll-up bar hides while focused; the chip has no Escape key or `aria-controls`; lead lines fade over 400 ms under live reduced motion; without JavaScript the phone chip cannot open (the ending's row of marks links every chapter) and the margin line is not drawn.

## Calligraphy in place (live)

Design: `docs/superpowers/specs/2026-12-20-calligraphy-in-place-design.md`, plan `docs/superpowers/plans/2026-12-20-calligraphy-in-place.md`, summary in DESIGN.md "Brush Chapters". Rollback of the whole release: `git revert -m 1 a62a063` and push.

- **What it does.** Each character is written once, beside its chapter's key line, and stays there with a caption (character, pinyin, meaning). The brush keeps its own clock (press, sweep, lift), not the scroll. Writing starts once a character is nearly whole on screen (95% in view, its top above three quarters of the screen); 省 is armed by the strike, 知 fills as an outline with the held line, 行 writes one part per footfall. Anything the reader has passed is finished, including after chapter links and reloads.
- **Files.** `WrittenMark.tsx` (mark, branch, caption), `useWriteOnce.ts` (when to write), `perform.ts` (decision, queue, performance), `brushMask.ts` (dab mask, DOM only), `brushDabs.ts`, `brushStrokes.ts` (joins; radii measured lazily), `brushOutline.ts`. `scripts/brush-glyphs.py` now also writes stroke radii and corner presses into `brushGlyphs.ts`, and reads `brushOverrides.ts`.
- **Owner's calls (2026-12-22).** 觉 sits in the ensō's upper ring with the reader's mark below it. On the ending (wider than 1100 px) the reader's line rests at the foot of 爱's row and well short of it, so the two red marks never read as one word (一爱).
- **Known small items, deferred:** reveal is by dab count, so 止 can advance 3.4% of its length in one frame (bar is 3%); two observers read the oldest entry rather than the last; finishing early builds dabs it then discards; 行's part chain has no failure handler, its red leads stay drawn if the reader pauses mid-walk, and its last two parts write as it leaves the top of the screen (the scene's scroll range ends late); each brush carries a second outline copy (about 61 KB raw HTML); the writing hook's transitions are partly unit-tested; physical iPhone and Safari remain unverified.

## Start in the correct checkout

On this machine, use:

```sh
cd /home/comma/Documents/kumma-portfolio/.worktrees/personal-retro
git status --short
git branch --show-current
git log -1 --oneline
```

That directory name comes from the original feature worktree; it is the maintained personal-site checkout. Before a new task, fetch the latest production reference and create a task branch from `origin/master`, preserving any existing work.

The outer `/home/comma/Documents/kumma-portfolio` checkout is an older `feature/immersive-redesign` workspace. Other immersive/shanshui worktrees also exist. Their files and branches are not part of cleanup here. Historical context in those checkouts can describe a different site.

## Settled design and editorial decisions

(Homepage visuals below are superseded by "Film and paper homepage"; the editorial decisions stand.) The user chose the eight-part paper-and-ink site over a shorter `/view` experiment. Preserve the red spine, large variable type, spiral portrait, participatory edit, practice marks, vertical Chinese text, and brush-written ending. Do not restart the rejected reduction to a portrait, a question, and a single excerpt.

Both consciousness and self-awareness matter, including experience/self/reality questions and attention to thoughts, emotions, habits, and choices. The user has since affirmed personal beliefs about imagination participating in reality and awareness observing the mental “I”, with an observer remaining. He describes humans as witnesses and participants. Finding his true self, cultivating himself, and engaging with the world with love give this inquiry its practical direction. PRODUCT records these as personal convictions, aspirations, and continuing questions. The user is learning to draw. Existing essays are dated positions whose present significance requires his account.

Projects, including KOTA, belong under Work. The main page has no featured project case study. Work, Writing, and Email are visible in the opening and available again at the end. Trading reminders retain their specific domain.

## Current design work

The 2026-12-20 brush-chapter release (above) supersedes the visual details below; the editorial decisions still stand.

The user authorized the complete build, editorial decisions, and production deployment on 2026-11-08. The [personal-expression brief](docs/design/personal-expression-brief.md) records the expert-team review and independent challenge. The completed release implements revision 2 and has passed the production workflow. Source, build, and browser evidence is recorded in the project log.

Public identity wording uses his own beliefs, questions, and commitments. The philosophical influences discussed in discovery provide internal context. The release retains the Chinese chapter marks and final brush character as visual vocabulary, uses the authored awareness question in Reason, and keeps attributed reading references under Writing.

The revised proposal develops the rich paper/ink world through an actual reader contribution that remains recognisable in later compositions. Distinguish authored spine, reader mark, and typography, with a complete authored reading for people who skip interaction. Give beliefs, questions, dated writing, observations, and intentions different roles. Love remains the user's stated intention and guides accommodation and contact. The current prominent closing Follow action gives social following greater visual weight than that newly confirmed outward commitment.

The connected experience is on `master`. The eight chapters retain their structure with varied pacing, a compact phone opening, a dated extract from the existing emotion essay, an authored awareness question, and an outward love/contact composition. The Chinese chapter marks and final brush-written character remain visual vocabulary. Main identity copy uses the user's own positions and intentions. The earlier sourced passage is available through the existing reading references.

`ContributionProvider` owns the latest completed contribution for the current homepage mount. `Agency` retains its finished outline, bounded centreline, bounds, and reader/pen source. `ContributionMark` renders the identical outline in Reason and the ending. A fresh mount begins with an authored composition. Drawing, the native pen action, skipped interaction, and reduced motion have complete paths. Typography and source labels accommodate a changed viewport without regenerating the selected mark.

Paper routes use native scrolling. The legacy smooth-scroll integration uses the document's native position without a custom proxy, so recovery into a paper route leaves no destroyed-scroller callbacks. Headings reserve a small scroll margin. The reflection caption sits outside the brush circle with reserved space, including at 320 px and enlarged text.

Shared beats, the first chapter mark, Thread, and Portrait respond to live motion preferences. Calibration preserves displayed type, rebuilds after real width/font changes, and cancels pending work on disposal. The no-JavaScript portrait is generated from the same data and spiral functions during prebuild. Opaque noscript markup prevents a duplicate image download for JavaScript visits. The share card uses the name, spiral face, and red horizon.

Validation passed all 16 test-file subprocesses, lint with the five documented legacy warnings, standalone type checking, the 66-route production build, and export audit with 507 internal links / 43 legacy moves / zero broken destinations. Chromium checks covered distinct drawn strokes, keyboard pen action, emulated touch drawing, equal retained outlines, resizing, enlarged text, no-JavaScript reading and face, reduced motion, live preference changes, calibrated type registration, direct chapter entry, and not-found recovery. A focused interaction run on a desktop host with 4× CPU throttling recorded no long tasks. Physical iPhone hardware and human recall/emotional response remain follow-up evidence.

The public review and delivery URL is <https://kumma.me/>. The temporary tunnel was an interim preview. Its user services are `kumma-expression-preview` and `kumma-expression-tunnel`. Inspect their state before reusing port 4242, and stop only these preview services when they are no longer needed. Keep the machine's unrelated named tunnel separate. The project log preserves the 1033 repair history.

## Architecture map

### Map Art

The new artwork surface is `/work/map-art/`, with an image-led entrance in Work. Its two compositions explore the user's confirmed interest in belonging through places people are from, formerly lived, and live now. The examples use Amsterdam and Los Angeles-area street geometry with explicitly imagined histories. Personal motives are recorded in PRODUCT.

Start with `MapArt.tsx`, `MapArtPrint.tsx`, `mapArt.ts` and `MapArt.module.css`. The shared `mapArt.ts` composition definitions also drive the downloadable SVGs. Four lossless city-layer WebPs are reused across the two studies. Native no-JavaScript and reduced-motion readings show the finished images. The bounded arrival responds to live motion changes and cleans up its observer, media listener and timer.

Assets and provenance are committed under `public/art/map-art/`. Source packs came from the separate `/home/comma/Documents/map-art` project, which was read without modification. Reproduce assets with `node scripts/generate-map-art.mjs /path/to/map-art` from this portfolio checkout. That authoring command needs Python/Pillow and reuses the map project's decoder, projection and topology-selected handwriting. Ordinary site builds use the committed assets.

The SVGs carry visible OpenStreetMap/ODbL attribution and illustrative-history labels. The portfolio export audit checks the route, Work link, metadata, sitemap, image signatures, downloads and visible credit. The external map runtime and general city availability still require separate verification. The sound visualizer remains in algorithm development.

### Brush chapters (branch)

| Area | Start here |
| --- | --- |
| Glyph data | `scripts/brush-glyphs.py` → `brushGlyphs.ts` (generated); `brushOrder.ts`, `brushOverrides.ts` (hand-set stroke order), `brushStrokes.ts` |
| Writing a character | `Brush.tsx` (`writeBrush`), `useWrite.ts` (forward-only), `writing.ts`, `brushTexture.ts` |
| Chapter turns | `ChapterTurn.tsx` (branch, writing, sticky rest), `ChapterMark.tsx` (running heads by chapter id) |
| Ink interval | `Line.tsx` (`data-ink`), `edge.ts`, tone variables in `Front.module.css` |
| Ending and navigation | `Love.tsx`, `ChapterIndex.tsx`, `HeaderBar.tsx`, `chapterIndex.ts`, `HashLanding.tsx` |
| Fonts | `scripts/subset-cjk.py --noto-sc-marks` → `NotoSerifSC-marks.woff2`; Liu Jian Mao Cao subset in `scripts/source/` |

### Existing site

| Area | Start here |
| --- | --- |
| Canonical homepage | `app/page.tsx`, `components/personal/Front.tsx` |
| Eight sections | `Opening`, `Agency`, `CatchUp`, `Steps`, `Practice`, `Rules`, `Line`, `Dao` in `components/personal/` |
| Chapter reflections/navigation | `chapters.ts`, `ChapterMark.tsx`, `MarginNav.tsx`, `Colophon.tsx` |
| Retained reader contribution | `Contribution.tsx`, `contribution.ts`, `Agency.tsx`, `ContributionMark.tsx` |
| Reflection and outward composition | `Line.tsx`, `Close.tsx`, `Encounter.module.css` |
| Visual system | `Front.module.css`, `type.ts`, local fonts |
| Ink and motion | `Thread.tsx`, `Ink.tsx`, `ink.ts`, `pen.ts`, `brush.ts`, `useBeat.ts`, `Portrait.tsx` |
| Auxiliary fonts/build reliability | `components/legacyFonts.ts`, `components/fonts/README.md` |
| Work | `app/work/`, `Work.tsx`, the four case-study components |
| Writing | `app/notes/`, `notes.ts`, `NoteViews.tsx`, `_posts/`, `_posts/zh/` |
| Shared page shell | `Shell.tsx`, `SectionNav.tsx`, `Paper.tsx` |
| Legacy addresses | `routes.ts`, `Moved.tsx`, `app/projects/[slug]/page.tsx` |
| Identity/search/social | `app/layout.tsx`, `app/page.tsx`, `components/seo/JsonLd.tsx`, `public/llms*.txt`, `scripts/generate-og.mjs` |
| Comparison experiment | `app/view/page.tsx`, `PerspectiveJourney.tsx`, `PerspectiveOpening.tsx` |
| Deployment | `.github/workflows/deploy.yml`, `next.config.mjs`, `public/CNAME` |

`chapters.ts` feeds both running heads and footer contents. Hardcoded ChapterMark labels must agree with it. The red spine measures specific section IDs and `data-anchor`/`data-thread` attributes; removing a section or anchor requires tracing that geometry first.

The older 3D components and assets are not the active homepage, but some remain shared or reachable. Their dependency graph has not been globally pruned. Do not delete them or remove dependencies solely because the homepage does not use them.

All font files are local. The paper faces remain under `components/personal/fonts/`; existing auxiliary Space Grotesk, Cormorant Garamond, and JetBrains Mono faces are configured in `components/legacyFonts.ts`. Their full source files, licenses, pinned provenance, and hashes live in `components/fonts/`. The Google-font build loader failed twice in the cleanup CI follow-up despite a successful cached local build, so the remote factory imports were replaced. Do not reintroduce build-time font downloads as incidental cleanup.

## Run and verify

Stack: Next.js 14.2.33, React 18.3.1, TypeScript, CSS Modules, GSAP, SVG/Canvas, and perfect-freehand. Use the checked-in npm lockfile. Python 3.9+ is needed for the static-export audit and existing authoring tools.

```sh
npm ci                         # fresh install only
npm run dev                    # port 4242
# or: npm run dev -- --port 4243

npm run lint
npm run typecheck
npm test

# Stop Next development before these commands:
npm run build
npm run audit:export
python3 -m http.server 4242 --bind 127.0.0.1 --directory out
```

Next development and production build share `.next/`; do not run them concurrently. A static server can serve the completed `out/`. Check ports before starting a server and stop only processes you own.

Cleanup aligned TypeScript with the tests' ES2020 target, added `npm run typecheck`, made the legacy ESLint configuration self-contained, and removed the conflicting flat-config entrypoint. Standard npm commands are the current interface; earlier special CLI flags in historical logs describe the release environment before this cleanup.

`npm run lint` currently passes with five existing warnings in legacy `AboutGallery.tsx`, `Animations/AnimationTwo.tsx`, `LiquidPortalTransition.tsx`, and `Logo3D.tsx` (image/hook guidance). They are not new cleanup regressions. Do not silence them globally or rewrite archived effects without tracing usage.

The production build skips ESLint. The deployment workflow runs locked installation, lint/tests, build, type checking and export audit as separate gates. Run those checks locally before publishing. The export audit checks real generated internal links, legacy destinations, metadata/JSON-LD, the retired project stub, sitemap/feed, identity summaries, domain configuration and the Map Art surface.

For UI changes, inspect desktop and phone renders and exercise keyboard focus, chapter interaction, reduced motion, no-JavaScript reading, Work/Writing/contact, and Chinese/English switching. Allow the opening drawing to settle before judging a screenshot: the portrait has a deliberate drawing sequence and fallback delay. Element screenshots can capture fixed skip links outside their normal viewport position; verify actual focus and geometry before treating this as a UI defect.

## Compatibility and privacy

- Forty-three legacy paths have compatibility pages. The retired `/projects/market-systems/` address points generically to `/work/`; do not restore its retired content. `/call/` moves to the KOTA project. The benchmark is an unreleased draft with accurate metadata, no Dataset claim, noindex, and no sitemap entry.
- Moved project slugs are included in static params independently of the public project list. Adding a map entry alone is insufficient if the export does not generate that path.
- `/view` remains noindex and is absent from the sitemap. Keep it separate from the chosen homepage.
- Contact uses the existing mailto flow. Browser QA must not send forms, email, or demo calls unless explicitly authorized.
- Generated share images, `out/`, `.next/`, dependencies, logs, and browser artifacts are ignored. `/tmp` evidence and tool session IDs are temporary, not a durable handoff interface.

## Cleanup and historical material

The unused KOTA-correction and how/why-emphasis prototype modules were removed after repository-wide reference checks. The active root and retained `/view` do not import them. A tracked development log was removed, and generated logs/browser scratch files are ignored.

The stale February `PROJECT_CONTEXT.json` is preserved at `docs/archive/PROJECT_CONTEXT.2026-02-12.json`. Old master plans, voice-AI growth/rebuild documents, and immersive specs remain historical references; [docs/README.md](docs/README.md) distinguishes them from current guidance.

## Where the next agent should start

Begin with the next user request, a clean status check, PRODUCT/DESIGN, and the current design brief. The user authorized the completed release. Preserve its personal truth and rich visual vocabulary. The earlier launch audit left search indexing and real-user mobile performance unverified. The unverified demo promise and benchmark metadata have been resolved. Growth/account setup and physical-device evidence are follow-up work.

Keep this file current, append verified outcomes to the project log, and record what was actually tested. Publication is complete only after the workflow succeeds and the live domain serves the intended result.
