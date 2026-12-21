import { useId } from "react";
import { brushGlyphs, type BrushChar } from "./brushGlyphs";
import { brushStrokes } from "./brushStrokes";
import { dryStreaks } from "./brushTexture";
import { centerline, resample } from "./ink";
import type { Point } from "./pen";
import { ensureMask, finishBrush, revealMove, show } from "./perform";
import { strokeProgress, strokeWindows, type Window } from "./writing";
import styles from "./Front.module.css";

export { finishBrush, revealMove, show } from "./perform";

const PAD = 40;
const length = (line: Point[]) =>
  line.slice(1).reduce((sum, p, k) => sum + Math.hypot(p[0] - line[k][0], p[1] - line[k][1]), 0);

// Everything a character needs is fixed by its data, so it is prepared once.
const prepared = new Map<BrushChar, ReturnType<typeof prepare>>();
function prepare(char: BrushChar) {
  const glyph = brushGlyphs[char];
  const paths = brushStrokes[char].map((path) => resample(path, 8));
  const windows = strokeWindows(paths.map(length));
  const streaks = paths
    // Short flicks stay solid; long strokes run dry toward their ends.
    .flatMap((path, k) => (length(path) < 260 ? [] : dryStreaks(path, 11 + k * 7, { count: 3, spread: 44 })))
    .map(centerline)
    .join(" ");
  const box = glyph.box;
  return {
    outline: glyph.outline,
    medians: paths.map(centerline),
    streaks,
    windows: windows.map((w) => `${w.from.toFixed(4)},${w.to.toFixed(4)}`).join(";"),
    start: paths[0]?.[0] ?? [box.x, box.y],
    viewBox: `${box.x - PAD} ${box.y - PAD} ${box.width + PAD * 2} ${box.height + PAD * 2}`,
    mask: { x: box.x - 200, y: box.y - 200, width: box.width + 400, height: box.height + 400 },
  };
}
const of = (char: BrushChar) => {
  if (!prepared.has(char)) prepared.set(char, prepare(char));
  return prepared.get(char)!;
};

export type Tone = "ink" | "red" | "paper";

// One chapter character in Liu Jian Mao Cao, written by a brush. While it is
// written, the outline shows through a mask of round dabs laid along each
// movement in order (perform.ts builds them then, and takes them away once
// it is written); the paper shows through in dry streaks that run with each
// stroke, kept inside the ink; a faint bleed sits under the body. With
// `lead`, a red line runs just ahead of the ink while it is being written
// (never at rest). Without JavaScript, or with reduced motion, the character
// is simply written; a `still` brush is never animated and has no mask.
export default function Brush({
  char,
  tone = "ink",
  lead = false,
  still = false,
  className,
}: {
  char: BrushChar;
  tone?: Tone;
  lead?: boolean;
  // Always shown written (a mark in a list, never animated).
  still?: boolean;
  className?: string;
}) {
  const id = `brush-${useId().replace(/:/g, "")}`;
  const c = of(char);
  return (
    <svg
      className={`${styles.ink} ${styles.brush} ${className ?? ""}`}
      viewBox={c.viewBox}
      aria-hidden="true"
      focusable="false"
      lang="zh-Hans"
      data-char={char}
      data-tone={tone}
      data-still={still ? "" : undefined}
      data-windows={c.windows}
      data-brush-start={`${Math.round(c.start[0])},${Math.round(c.start[1])}`}
    >
      <defs>
        <clipPath id={`${id}-ink`}>
          <path d={c.outline} />
        </clipPath>
        {!still && (
          <mask id={id} maskUnits="userSpaceOnUse" {...c.mask}>
            {c.medians.map((_, k) => (
              <g key={k} data-reveal fill="#fff" />
            ))}
          </mask>
        )}
      </defs>
      <g className={styles.brushInk} data-brush-ink>
        <path className={styles.brushBleed} d={c.outline} />
        <path className={styles.brushBody} d={c.outline} />
        <path className={styles.brushDry} d={c.streaks} clipPath={`url(#${id}-ink)`} />
      </g>
      {lead && !still && (
        <g className={styles.brushLead}>
          {c.medians.map((d, k) => (
            <path key={k} d={d} pathLength={1} data-lead fill="none" />
          ))}
        </g>
      )}
    </svg>
  );
}

const windowsOf = (svg: Element): Window[] =>
  (svg.getAttribute("data-windows") ?? "")
    .split(";")
    .filter(Boolean)
    .map((pair) => {
      const [from, to] = pair.split(",").map(Number);
      return { from, to };
    });

// Show a character written up to `progress` (0–1), strokes in order, for a
// caller that drives the progress itself (the running heads' small marks).
// The lead runs a little ahead of the ink and is gone once it is done.
export function writeBrush(root: Element, progress: number) {
  const svgs = root.matches("[data-windows]") ? [root] : Array.from(root.querySelectorAll("[data-windows]"));
  for (const svg of svgs as SVGSVGElement[]) {
    if (svg.hasAttribute("data-still") || svg.hasAttribute("data-written")) continue;
    if (progress >= 1) {
      finishBrush(svg);
      continue;
    }
    if (progress <= 0) continue;
    ensureMask(svg);
    const groups = svg.querySelectorAll("mask [data-reveal]");
    const leads = svg.querySelectorAll<SVGPathElement>("[data-lead]");
    windowsOf(svg).forEach((w, k) => {
      revealMove(groups[k], strokeProgress(progress, w));
      show(leads[k], strokeProgress(progress + 0.03, w));
    });
    svg.setAttribute("data-writing", "");
  }
}
