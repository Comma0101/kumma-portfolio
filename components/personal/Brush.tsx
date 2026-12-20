import { useId } from "react";
import { brushGlyphs, type BrushChar } from "./brushGlyphs";
import { brushStrokes } from "./brushStrokes";
import { dryStreaks } from "./brushTexture";
import { centerline, resample } from "./ink";
import type { Point } from "./pen";
import { strokeProgress, strokeWindows, type Window } from "./writing";
import styles from "./Front.module.css";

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

// One chapter character in Liu Jian Mao Cao, written by a brush: the outline
// shows through a mask whose strokes follow the writing paths in order; the
// paper shows through in dry streaks that run with each stroke; a faint
// bleed sits under the body. With `lead`, a red line runs just ahead of the
// ink while it is being written (never at rest). Without JavaScript, or with
// reduced motion, the character is simply written.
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
      data-tone={tone}
      data-still={still ? "" : undefined}
      data-windows={c.windows}
      data-brush-start={`${Math.round(c.start[0])},${Math.round(c.start[1])}`}
    >
      <defs>
        <mask id={id} maskUnits="userSpaceOnUse" {...c.mask}>
          {c.medians.map((d, k) => (
            <path
              key={k}
              d={d}
              pathLength={1}
              data-reveal
              fill="none"
              stroke="#fff"
              strokeWidth={140}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}
        </mask>
      </defs>
      <g mask={`url(#${id})`}>
        <path className={styles.brushBleed} d={c.outline} />
        <path className={styles.brushBody} d={c.outline} />
        <path className={styles.brushDry} d={c.streaks} />
      </g>
      {lead && (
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

// A stroke written to `f` (0–1). An unwritten stroke leaves the mask
// altogether, so no zero-length dash can leave a round cap behind. Writing
// only ever adds to a mask: Chrome can keep stale mask pixels when strokes
// are taken away again, which is one more reason writing never goes back.
export function show(path: SVGPathElement | null | undefined, f: number) {
  if (!path) return;
  path.style.display = f > 0 ? "inline" : "none";
  path.style.strokeDashoffset = String(1 - Math.max(0, f));
}

// Show a character written up to `progress` (0–1), strokes in order. The
// lead runs a little ahead of the ink and is gone once the character is done.
export function writeBrush(root: Element, progress: number) {
  const svgs = root.matches("[data-windows]") ? [root] : Array.from(root.querySelectorAll("[data-windows]"));
  for (const svg of svgs) {
    const windows = windowsOf(svg);
    const reveals = svg.querySelectorAll<SVGPathElement>("[data-reveal]");
    const leads = svg.querySelectorAll<SVGPathElement>("[data-lead]");
    windows.forEach((w, k) => {
      show(reveals[k], strokeProgress(progress, w));
      show(leads[k], strokeProgress(progress + 0.03, w));
    });
    if (progress > 0 && progress < 1) svg.setAttribute("data-writing", "");
    else svg.removeAttribute("data-writing");
    if (progress >= 1) svg.setAttribute("data-written", "");
  }
}
