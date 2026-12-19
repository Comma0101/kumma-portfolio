"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import Brush, { writeBrush } from "./Brush";
import { chapters } from "./chapters";
import { settleInk, useBeat } from "./useBeat";
import styles from "./Front.module.css";

// Each chapter's character in the running head, written small by the same
// brush as it arrives — quick and sure, about a second, never erased —
// beside the character in print and the chapter's name.
function write(root: HTMLElement, tl: gsap.core.Timeline) {
  const state = { p: 0 };
  tl.to(state, { p: 1, duration: 1, ease: "power1.inOut", onUpdate: () => writeBrush(root, state.p) }, 0.1);
  // The personal reflection follows the written chapter mark.
  const reflection = root.querySelector("[data-reflection]");
  if (reflection) tl.to(reflection, { opacity: 1, duration: 0.9, ease: "power1.out" }, ">0.25");
}

// when: "beat" writes it as its chapter reaches the reading line; "lifted"
// waits for the name's underline to pull taut (the first chapter).
export default function ChapterMark({ id, when = "beat" }: { id: (typeof chapters)[number]["id"]; when?: "beat" | "lifted" }) {
  const ref = useRef<HTMLSpanElement>(null);
  const chapter = chapters.find((c) => c.id === id)!;
  const { mark: char, label } = chapter;

  // Written as the chapter comes into view, before its own beat plays.
  useBeat(
    ref,
    (root, tl) => {
      if (when === "beat") write(root, tl);
    },
    { line: "-6%" },
  );

  useEffect(() => {
    const root = ref.current;
    if (when !== "lifted" || !root) return;
    const media = gsap.matchMedia();
    let played = false;
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const tl = gsap.timeline({ paused: true });
      write(root, tl);
      const play = () => {
        played = true;
        tl.play();
      };
      if (played) tl.progress(1);
      else window.addEventListener("kumma:lifted", play, { once: true });
      const fallback = played ? 0 : window.setTimeout(play, 3600);
      return () => {
        window.removeEventListener("kumma:lifted", play);
        window.clearTimeout(fallback);
        settleInk(root);
      };
    }, root);
    return () => media.revert();
  }, [when]);

  return (
    <span ref={ref} className={styles.chapterMark}>
      <span className={styles.chapterGlyph} aria-hidden="true">
        <Brush char={char} />
      </span>
      <span className={styles.chapterText}>
        <span className={styles.chapterLabel}>
          <span className={styles.chapterPrint} lang="zh-Hans">
            {char}
          </span>
          {label}
        </span>
        <span className={styles.chapterReflection} data-reflection>
          {chapter.reflection}
        </span>
      </span>
    </span>
  );
}
