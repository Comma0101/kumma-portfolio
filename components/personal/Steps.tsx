"use client";

import { useRef } from "react";
import { stepJumps } from "./pen";
import { useScrub } from "./useBeat";
import ChapterMark from "./ChapterMark";
import WrittenMark from "./WrittenMark";
import styles from "./Front.module.css";

// The thread walks the staircase under the words (Thread), and the words
// walk with it: three footfalls forward, two back — each a hard step, held
// still between — ending a step ahead of where they began. A step is big
// enough to see.
export default function Steps() {
  const ref = useRef<HTMLElement>(null);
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
    },
    { start: "top 55%", end: "bottom 75%", scrub: 0.3 },
  );

  return (
    <section ref={ref} className={styles.steps} aria-labelledby="steps" data-thread="steps">
      <p className={styles.label}>
        <ChapterMark id="steps" />
      </p>
      <WrittenMark id="steps" className={styles.stepsMark} />
      <h2 id="steps" className={styles.stepsLine} data-anchor="steps">
        Three steps forward, two back.
      </h2>
    </section>
  );
}
