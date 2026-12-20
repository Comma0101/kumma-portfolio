"use client";

import { useRef } from "react";
import Brush, { show, writeBrush } from "./Brush";
import Ink, { type Trace } from "./Ink";
import { threadX } from "./anchors";
import { chapters } from "./chapters";
import { handLine } from "./pen";
import { useWrite } from "./useWrite";
import styles from "./Front.module.css";

// The share of the turn's scroll the red branch takes to reach the brush.
const BRANCH = 0.12;

// From the margin to where the brush lands: the red line leaves the spine
// and runs to the first stroke of the character (in the layer's pixels, so
// it travels with the character).
const branch: Trace = (_, host) => {
  const glyph = host.querySelector<SVGSVGElement>("[data-brush-start]");
  const matrix = glyph?.getScreenCTM();
  if (!glyph || !matrix) return { points: [] };
  const [gx, gy] = (glyph.dataset.brushStart ?? "0,0").split(",").map(Number);
  const landing = new DOMPoint(gx, gy).matrixTransform(matrix);
  const outer = host.getBoundingClientRect();
  const to: [number, number] = [landing.x - outer.left, landing.y - outer.top];
  const from: [number, number] = [threadX(host), to[1] - 40];
  return { points: handLine(from, to, 17, 0.6) };
};

// A chapter's turn: the red line leaves the margin and writes the chapter's
// character large as the reader scrolls through the turn, forward only.
// Written, the character settles into light ink; with `rest` it stays
// behind the chapter (sticky) while it is read. Without JavaScript or with
// reduced motion it is simply there, at rest.
// footfalls: write in that many hard steps instead of a smooth stroke (Steps,
// written as the sentence below walks).
export default function ChapterTurn({
  id,
  rest = true,
  footfalls,
  tone = "ink",
}: {
  id: (typeof chapters)[number]["id"];
  rest?: boolean;
  footfalls?: number;
  // red: the last character, which stays red when written (Love).
  tone?: "ink" | "red";
}) {
  const ref = useRef<HTMLDivElement>(null);
  const char = chapters.find((c) => c.id === id)!.mark;
  useWrite(ref, (root, progress) => {
    show(root.querySelector<SVGPathElement>(`[data-mark="branch-${char}"] [data-reveal]`), Math.min(1, progress / BRANCH));
    const glyph = root.querySelector("[data-windows]");
    const written = Math.max(0, (progress - BRANCH) / (1 - BRANCH));
    if (glyph) writeBrush(glyph, footfalls ? Math.floor(written * footfalls) / footfalls : written);
    root.toggleAttribute("data-written", progress >= 1);
  });
  return (
    <div ref={ref} className={styles.turn} data-turn={char} data-rest={rest ? "" : undefined} data-tone={tone}>
      <div className={styles.turnHost} aria-hidden="true">
        <div className={styles.turnLayer}>
          <Ink trace={branch} mark={`branch-${char}`} size={2.4} seed={17} className={styles.turnBranch} />
          <div className={styles.turnGlyph}>
            <Brush char={char} tone={tone} lead />
          </div>
        </div>
      </div>
    </div>
  );
}
