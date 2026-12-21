import type { Dab } from "./brushDabs";

// The brush's mask on the page: DOM only, no glyph data, so anything that
// only finishes or draws marks (the beats, on every page) stays light.
// perform.ts gives each movement's group its dabs when a character is about
// to be written.

const moveDabs = new WeakMap<Element, Dab[]>();
const moveShown = new WeakMap<Element, number>();
const SVG = "http://www.w3.org/2000/svg";

export function setMoveDabs(group: Element, dabs: Dab[]) {
  group.replaceChildren();
  moveDabs.set(group, dabs);
  moveShown.set(group, 0);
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
