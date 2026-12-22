import gsap from "gsap";
import { BRUSH_CHARS, type BrushChar } from "./brushGlyphs";
import { dabsOf, type Dab } from "./brushDabs";
import { finishBrush, revealMove, setMoveDabs, show } from "./brushMask";
import { brushRadii, brushStrokes } from "./brushStrokes";
import type { Point } from "./pen";
import { brushEase, writingPlan } from "./writing";

export { finishBrush, revealMove, show } from "./brushMask";

// --- when a character is written -------------------------------------------

export type WriteState = "idle" | "writing" | "written";

// Nearly whole on screen: 95% of it in view, or 95% of the screen when it is
// taller than the screen, so the reader watches the whole of it written.
const SIGHT = 0.95;

export function nearlyWhole(top: number, bottom: number, viewport: number): boolean {
  const height = bottom - top;
  if (height <= 0) return false;
  const seen = Math.max(0, Math.min(bottom, viewport) - Math.max(top, 0));
  return seen >= SIGHT * Math.min(height, viewport);
}

// Ready to be written: nearly whole, its top above three quarters of the
// screen. Two readers would otherwise be left with a blank: one who rests
// with a good part of it in view, and one it is leaving over the top (it will
// never be more whole than now).
const PART = 0.4;

export function readyToWrite(s: { top: number; bottom: number; viewport: number; rested?: boolean }): boolean {
  if (nearlyWhole(s.top, s.bottom, s.viewport) && s.top < 0.75 * s.viewport) return true;
  const height = s.bottom - s.top;
  const seen = Math.max(0, Math.min(s.bottom, s.viewport) - Math.max(s.top, 0));
  const part = height > 0 && seen >= PART * Math.min(height, s.viewport);
  return part && (s.top < 0 || !!s.rested);
}

// A character is written once, on sight, when it is ready. One the reader has
// already passed is shown written; one that leaves the screen while it is
// being written finishes at once; a written one never re-arms.
export function writeDecision(s: {
  ratio: number;
  top: number;
  bottom: number;
  viewport: number;
  state: WriteState;
  rested?: boolean;
}): "write" | "finish" | "show" | "wait" {
  if (s.state === "written") return "wait";
  if (s.state === "writing") return s.ratio === 0 ? "finish" : "wait";
  if (s.bottom <= 0) return "show";
  if (readyToWrite(s)) return "write";
  return "wait";
}

// What a character does with a decision. One its chapter writes (the strike,
// the hold) is armed by that act and then written on sight like the rest:
// never off screen, never before it is asked for.
export function markAction({
  decision,
  trigger,
  armed,
}: {
  decision: ReturnType<typeof writeDecision>;
  trigger: "sight" | "manual";
  armed: boolean;
}): "write" | "show" | "finish" | "none" {
  if (decision === "show" || decision === "finish") return decision;
  if (decision === "write" && (trigger === "sight" || armed)) return "write";
  return "none";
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
  mask.querySelectorAll("[data-reveal]").forEach((group, k) => setMoveDabs(group, dabs[k] ?? []));
  ink.setAttribute("mask", `url(#${mask.id})`);
  svg.setAttribute("data-masked", "");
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
