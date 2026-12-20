"use client";

import { useRef } from "react";
import Ink, { type Trace } from "./Ink";
import { anchor, threadX } from "./anchors";
import { climb, fitPoints, type Point } from "./pen";
import { draw, reveal, useScrub } from "./useBeat";
import Brush, { writeBrush } from "./Brush";
import { chapters } from "./chapters";
import { useWrite } from "./useWrite";
import ChapterMark from "./ChapterMark";
import styles from "./Front.module.css";

// Price leaves from the margin and runs off the page: a jagged climb in
// the band under the words, which do not move.
const price: Trace = ({ width }, host) => {
  const line = anchor(host, "chase");
  if (!line) return { points: [] };
  const x = threadX(host);
  // The band is the padding reserved under the words.
  const words = host.querySelector<HTMLElement>('[data-anchor="chase"]');
  const band = words ? parseFloat(getComputedStyle(words).paddingBottom) || 0 : 0;
  return {
    points: fitPoints(climb({ seed: 43 }), {
      x,
      y: line.y + line.height - band + 10,
      width: width - 2 - x,
      height: Math.max(60, band - 30),
    }),
  };
};

// Stay bored: a ruler line, never animated, on which the pen runs dry —
// pressing at the start, breaking up toward the end. Patience is an empty
// pen; the brush that comes next (the ensō) is freshly loaded.
const dry = (f: number) => 0.85 - 0.63 * f;
const flat: Trace = (_, host) => {
  const line = anchor(host, "bored");
  if (!line) return { points: [] };
  const y = line.y + line.height + 14;
  return { points: [[threadX(host), y] as Point, [line.x + line.width, y] as Point] };
};

// Don't chase: the page stops (on a wide screen) while the reader's scroll
// runs the price away under the words, which never move. On a phone the
// price runs as the reader passes.
function Chase() {
  const ref = useRef<HTMLDivElement>(null);
  const wide = typeof window !== "undefined" && window.innerWidth > 720;
  useScrub(
    ref,
    (root, tl) => {
      draw(tl, reveal(root, "price"), { duration: 1, ease: "power1.in" });
    },
    wide
      ? { pin: true, start: "center 50%", end: "+=60%", scrub: 0.5 }
      : { start: "top 70%", end: "top 25%", scrub: 0.5 },
  );
  // The held element is a plain wrapper: the price line keeps the same
  // containing block (.chase) whether the scene is held or not, so letting
  // go of the scene never registers as a layout shift.
  return (
    <div ref={ref}>
      <div className={styles.chase}>
        <p className={styles.rule} data-anchor="chase">
          Don’t chase.
        </p>
        <span className={styles.price} data-price aria-hidden="true">
          price
        </span>
        <Ink trace={price} mark="price" size={2.4} seed={43} smoothing={1} className={styles.thread} />
      </div>
    </div>
  );
}

function Small() {
  const ref = useRef<HTMLParagraphElement>(null);
  // It gets smaller as the reader goes: most of it early, then settling.
  useScrub(
    ref,
    (root, tl) => {
      tl.fromTo(
        root.querySelector("[data-small]"),
        // From the line's normal width, which fits on one line like the
        // others: wider would wrap, and the page would jump as it shrank.
        { "--wdth": 160, scale: 1 },
        { "--wdth": 100, scale: 0.6, ease: "expo.out" },
      );
    },
    { start: "top 75%", end: "top 45%" },
  );
  return (
    <p ref={ref} className={styles.rule}>
      <span className={styles.small} data-small>
        Stay small.
      </span>
    </p>
  );
}

// Stay bored: the pen runs dry along a flat line, and the chapter's
// character is written on that line beside the words — small, the one that
// stays where it is written, because it means stop.
function Bored() {
  const ref = useRef<HTMLDivElement>(null);
  const stop = chapters.find((chapter) => chapter.id === "rules")!.mark;
  useWrite(
    ref,
    (root, progress) => {
      const glyph = root.querySelector("[data-windows]");
      if (glyph) writeBrush(glyph, progress);
      root.toggleAttribute("data-written", progress >= 1);
    },
    { start: "top 75%", end: "top 35%" },
  );
  return (
    <div ref={ref} className={styles.bored}>
      <p className={`${styles.rule} ${styles.boredLine}`} data-anchor="bored">
        Stay bored.
        <span className={styles.boredMark} aria-hidden="true">
          <Brush char={stop} lead />
        </span>
      </p>
      <Ink trace={flat} mark="flat" size={2.6} seed={45} pressure={dry} still lift={1} className={styles.thread} />
    </div>
  );
}

export default function Rules() {
  return (
    <section id="rules" className={styles.rules} aria-label="Measure" data-thread="rules">
      <p className={styles.label}>
        <ChapterMark id="rules" />
      </p>
      <p className={styles.ruleContext}>Three reminders from my trading practice</p>
      <Chase />
      <Small />
      <Bored />
      <div className={styles.thenNow}>
        <p>
          In trading, I use these reminders to keep risk bounded and notice when
          urgency begins to make the decision for me.
        </p>
        <p>
          Their usefulness has a context. Beyond trading, I keep asking: <em>when
          does a rule help me see clearly, and when do I stop looking because I
          have a rule?</em>
        </p>
      </div>
    </section>
  );
}
