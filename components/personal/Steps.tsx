"use client";

import { useRef } from "react";
import { stepJumps } from "./pen";
import { nearlyWhole } from "./perform";
import { useScrub } from "./useBeat";
import ChapterMark from "./ChapterMark";
import WrittenMark from "./WrittenMark";
import type { WriteHandle } from "./useWriteOnce";
import { footfallsReached } from "./writing";
import styles from "./Front.module.css";

// The thread walks the staircase under the words (Thread), and the words
// walk with it: three footfalls forward, two back — each a hard step, held
// still between — ending a step ahead of where they began. A step is big
// enough to see. The chapter's character is written with the walk, one
// part with each footfall (on the brush's clock, about 0.3 s each), and only
// ever forward.
export default function Steps() {
  const ref = useRef<HTMLElement>(null);
  const walk = useRef<WriteHandle>(null);
  useScrub(
    ref,
    (root, tl) => {
      const line = root.querySelector<HTMLElement>("[data-anchor=\"steps\"]");
      if (!line) return;
      // A step is 0.6em, or less where the words would walk off the paper
      // (a phone): the furthest step must keep the line on the page.
      const jumps = stepJumps();
      const range = document.createRange();
      range.selectNodeContents(line);
      const right = range.getBoundingClientRect().right;
      const gutter = Math.max(16, window.innerWidth * 0.04);
      const free = Math.max(0, window.innerWidth - gutter - right);
      const step = Math.min(parseFloat(getComputedStyle(line).fontSize) * 0.6, free / Math.max(...jumps));
      for (const at of jumps.slice(1)) {
        tl.to(line, { x: at * step, duration: 0.1, ease: "power4.out" });
        tl.to({}, { duration: 0.4 });
      }
      // A footfall's part is written once the character is nearly whole on
      // screen, like every character (it stands above the sentence, so the
      // first steps can come before it has risen; their parts follow).
      const glyph = root.querySelector("[data-written-mark] svg");
      const inView = () => {
        if (!glyph) return true;
        const box = glyph.getBoundingClientRect();
        if (box.bottom <= 0) return true;
        return nearlyWhole(box.top, box.bottom, window.innerHeight);
      };
      const footfalls = jumps.length - 1;
      let written = 0;
      tl.eventCallback("onUpdate", () => {
        const reached = footfallsReached(tl.progress(), jumps);
        if (written >= reached || !inView()) return;
        for (; written < reached; written += 1) walk.current?.write(written / footfalls, (written + 1) / footfalls, 0.3);
      });
    },
    { start: "top 55%", end: "bottom 75%", scrub: 0.3 },
  );

  return (
    <section ref={ref} className={styles.steps} aria-labelledby="steps" data-thread="steps">
      <p className={styles.label}>
        <ChapterMark id="steps" />
      </p>
      <WrittenMark ref={walk} id="steps" trigger="manual" className={styles.stepsMark} />
      <h2 id="steps" className={styles.stepsLine} data-anchor="steps">
        Three steps forward, two back.
      </h2>
    </section>
  );
}
