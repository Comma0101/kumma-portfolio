"use client";

import { forwardRef, useImperativeHandle, useMemo, useRef } from "react";
import Brush from "./Brush";
import Ink, { type Trace } from "./Ink";
import { threadX } from "./anchors";
import { chapters } from "./chapters";
import { handLine, type Point } from "./pen";
import { useWriteOnce, type WriteHandle } from "./useWriteOnce";
import styles from "./Front.module.css";

// The red branch: it leaves the margin and runs to where the brush lands.
// With `under` (the key line, inside the same section), it runs just under
// that line first, then turns into the first stroke: the line underlines
// the words it is about to write. In the mark's own pixels.
const branchTo =
  (under?: string): Trace =>
  (_, host) => {
    const glyph = host.querySelector<SVGSVGElement>("[data-brush-start]");
    const matrix = glyph?.getScreenCTM();
    if (!glyph || !matrix) return { points: [] };
    const [gx, gy] = (glyph.dataset.brushStart ?? "0,0").split(",").map(Number);
    const landing = new DOMPoint(gx, gy).matrixTransform(matrix);
    const outer = host.getBoundingClientRect();
    const to: Point = [landing.x - outer.left, landing.y - outer.top];
    const x = threadX(host);
    const line = under ? host.closest("section")?.querySelector(under) : null;
    if (!line) return { points: handLine([x, to[1] - 40], to, 17, 0.6) };
    const box = line.getBoundingClientRect();
    const y = box.bottom - outer.top + 10;
    const turn: Point = [Math.min(to[0] - 24, box.right - outer.left), y];
    return { points: [...handLine([x, y], turn, 17, 0.6), ...handLine(turn, to, 23, 0.6).slice(1)] };
  };

type Props = {
  id: (typeof chapters)[number]["id"];
  // ink: the chapter's display ink; clear: Awareness, in clear water; red: Love.
  tone?: "ink" | "red" | "clear";
  // sight: written when the reader meets it; manual: when its chapter calls write().
  trigger?: "sight" | "manual";
  scale?: number;
  // mark: about half the screen's height; large: Love's; small: fills its box (Measure).
  size?: "mark" | "large" | "small";
  gloss?: boolean;
  // The red branch from the margin (off where the character sits on its own line).
  branch?: boolean;
  // A selector for the key line the red branch runs under.
  under?: string;
  className?: string;
};

// A chapter's character, written in place beside its key line by the brush
// (on its own clock: useWriteOnce), with a quiet gloss underneath: the
// character in print, its pinyin, and what it means. Without JavaScript or
// with reduced motion it is simply written. Built of spans (shown as blocks)
// so it may sit inside a sentence's paragraph.
const WrittenMark = forwardRef<WriteHandle, Props>(function WrittenMark(
  { id, tone = "ink", trigger = "sight", scale = 1, size = "mark", gloss = true, branch = true, under, className },
  ref,
) {
  const root = useRef<HTMLSpanElement>(null);
  const chapter = chapters.find((c) => c.id === id)!;
  const handle = useWriteOnce(root, { trigger, scale });
  useImperativeHandle(ref, () => handle, [handle]);
  const trace = useMemo(() => branchTo(under), [under]);
  return (
    <span
      ref={root}
      className={`${styles.mark} ${className ?? ""}`}
      data-written-mark={id}
      data-tone={tone}
      data-size={size}
    >
      <span className={styles.markGlyph}>
        <Brush char={chapter.mark} tone={tone === "red" ? "red" : "ink"} lead />
      </span>
      {branch && <Ink trace={trace} mark={`branch-${chapter.mark}`} size={2.4} seed={17} className={styles.markBranch} />}
      {gloss && (
        <span className={styles.gloss}>
          <span lang="zh-Hans" className={styles.glossChar}>
            {chapter.mark}
          </span>{" "}
          <span lang="zh-Latn-pinyin">{chapter.pinyin}</span> · {chapter.meaning}
        </span>
      )}
    </span>
  );
});

export default WrittenMark;
