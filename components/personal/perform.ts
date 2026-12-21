import gsap from "gsap";
import { BRUSH_CHARS, type BrushChar } from "./brushGlyphs";
import { dabsOf, type Dab } from "./brushDabs";
import { brushRadii, brushStrokes } from "./brushStrokes";
import type { Point } from "./pen";
import { brushEase, writingPlan } from "./writing";

// --- when a character is written -------------------------------------------

export type WriteState = "idle" | "writing" | "written";

// A character is written once, on sight: when at least 60% of it is in view
// and its top is above three quarters of the screen. One the reader has
// already passed is shown written; one that leaves the screen while it is
// being written finishes at once; a written one never re-arms.
export function writeDecision(s: {
  ratio: number;
  top: number;
  bottom: number;
  viewport: number;
  state: WriteState;
}): "write" | "finish" | "show" | "wait" {
  if (s.state === "written") return "wait";
  if (s.state === "writing") return s.ratio === 0 ? "finish" : "wait";
  if (s.bottom <= 0) return "show";
  if (s.ratio >= 0.6 && s.top < 0.75 * s.viewport) return "write";
  return "wait";
}

// Only one character is written at a time: each write starts when the one
// before it is done (or has failed, or has taken far too long).
let chain: Promise<void> = Promise.resolve();
const LONGEST_WRITE = 6000;

export function queueWrite(start: () => Promise<void>): void {
  chain = chain.then(
    () =>
      new Promise<void>((resolve) => {
        const timer = setTimeout(resolve, LONGEST_WRITE);
        const settle = () => {
          clearTimeout(timer);
          resolve();
        };
        try {
          start().then(settle, settle);
        } catch {
          settle();
        }
      }),
  );
}

// --- the brush's mask -------------------------------------------------------

const length = (line: Point[]) =>
  line.slice(1).reduce((sum, p, k) => sum + Math.hypot(p[0] - line[k][0], p[1] - line[k][1]), 0);

const dabCache = new Map<BrushChar, Dab[][]>();
function dabsFor(char: BrushChar): Dab[][] {
  if (!dabCache.has(char)) dabCache.set(char, brushStrokes[char].map((path, k) => dabsOf(path, brushRadii[char][k])));
  return dabCache.get(char)!;
}

const charOf = (svg: Element) => {
  const char = svg.getAttribute("data-char") as BrushChar | null;
  return char && (BRUSH_CHARS as readonly string[]).includes(char) ? char : null;
};

const moveDabs = new WeakMap<Element, Dab[]>();
const moveShown = new WeakMap<Element, number>();
const SVG = "http://www.w3.org/2000/svg";

// The mask is built only when a character is about to be written: its dabs
// exist on the page while it is written, and the written character is
// simply its outline again (as without JavaScript).
export function ensureMask(svg: SVGSVGElement) {
  if (svg.hasAttribute("data-masked") || svg.hasAttribute("data-written")) return;
  const char = charOf(svg);
  const mask = svg.querySelector("mask");
  const ink = svg.querySelector("[data-brush-ink]");
  if (!char || !mask || !ink) return;
  const dabs = dabsFor(char);
  mask.querySelectorAll("[data-reveal]").forEach((group, k) => {
    group.replaceChildren();
    moveDabs.set(group, dabs[k] ?? []);
    moveShown.set(group, 0);
  });
  ink.setAttribute("mask", `url(#${mask.id})`);
  svg.setAttribute("data-masked", "");
}

// One movement written to `f` (0–1): its first dabs, in order. Writing only
// ever adds to a mask (Chrome can keep stale mask pixels when marks are
// taken away again), so a movement never goes back.
export function revealMove(group: Element | null | undefined, f: number) {
  if (!group) return;
  const dabs = moveDabs.get(group) ?? [];
  const want = Math.min(dabs.length, Math.ceil(Math.max(0, Math.min(1, f)) * dabs.length));
  const have = moveShown.get(group) ?? 0;
  for (let i = have; i < want; i += 1) {
    const { x, y, r } = dabs[i];
    const dab = document.createElementNS(SVG, "circle");
    dab.setAttribute("cx", x.toFixed(1));
    dab.setAttribute("cy", y.toFixed(1));
    dab.setAttribute("r", r.toFixed(1));
    group.appendChild(dab);
  }
  if (want > have) moveShown.set(group, want);
}

// A written character: the whole outline, no mask, the lead fading away.
export function finishBrush(svg: SVGSVGElement) {
  svg.querySelector("[data-brush-ink]")?.removeAttribute("mask");
  svg.querySelectorAll("mask [data-reveal]").forEach((group) => {
    group.replaceChildren();
    moveShown.delete(group);
  });
  svg.removeAttribute("data-masked");
  svg.removeAttribute("data-writing");
  svg.setAttribute("data-written", "");
}

// A path drawn to `f` (0–1) by its dash (pathLength 1). An undrawn path
// leaves the page altogether, so no zero-length dash leaves a round cap.
export function show(path: SVGPathElement | null | undefined, f: number) {
  if (!path) return;
  path.style.display = f > 0 ? "inline" : "none";
  path.style.strokeDashoffset = String(1 - Math.max(0, f));
}

// --- the performance --------------------------------------------------------

// Write a character on the clock: each movement in turn at the brush's
// tempo (writingPlan, brushEase), the red lead a little ahead of the ink.
// from/to (0–1 of the whole performance) play just a part of it, over
// `duration` seconds when given (Steps writes its character in footfalls).
// finish() completes the part at once; done resolves when it is complete.
export function perform(
  svg: SVGSVGElement,
  { scale = 1, from = 0, to = 1, duration }: { scale?: number; from?: number; to?: number; duration?: number } = {},
): { finish(): void; done: Promise<void> } {
  const char = charOf(svg);
  if (!char || svg.hasAttribute("data-written")) return { finish() {}, done: Promise.resolve() };
  ensureMask(svg);
  const plan = writingPlan(brushStrokes[char].map(length), scale);
  const groups = Array.from(svg.querySelectorAll("mask [data-reveal]"));
  const leads = Array.from(svg.querySelectorAll<SVGPathElement>("[data-lead]"));
  const state = { t: from * plan.total };
  const end = to * plan.total;
  const apply = () => {
    plan.moves.forEach((move, k) => {
      const f = Math.max(0, Math.min(1, (state.t - move.from) / Math.max(1e-6, move.to - move.from)));
      revealMove(groups[k], brushEase(f));
      if (f > 0) show(leads[k], f >= 1 ? 1 : Math.min(1, brushEase(f) + 0.06));
    });
  };
  let resolve = () => {};
  const done = new Promise<void>((r) => (resolve = r));
  const complete = () => {
    state.t = end;
    apply();
    if (to >= 1) finishBrush(svg);
    resolve();
  };
  svg.setAttribute("data-writing", "");
  apply();
  const tween = gsap.to(state, {
    t: end,
    duration: duration ?? Math.max(0.001, end - state.t),
    ease: "none",
    onUpdate: apply,
    onComplete: complete,
  });
  return {
    finish() {
      if (tween.progress() < 1) tween.progress(1);
    },
    done,
  };
}
