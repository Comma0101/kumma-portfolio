"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Brush from "./Brush";
import { chapters } from "./chapters";
import { columnRuns, currentChapter, indexAway, lineBeside, pointsOf } from "./chapterIndex";
import styles from "./Front.module.css";

gsap.registerPlugin(ScrollTrigger);

// The page's eight characters as its index: on a wide screen a quiet column
// at the right edge, the current one red; on a phone a small chip with the
// current character that opens the list. Pale while the reader is in the ink.
// The column steps aside where the red line runs down the right edge.
export default function ChapterIndex() {
  const ref = useRef<HTMLElement>(null);
  const [current, setCurrent] = useState(-1);
  const [lineUnder, setLineUnder] = useState(false);
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
    const nav = ref.current;
    const spine = document.querySelector("[data-spine]");
    const measure = () =>
      chapters.map((chapter) => {
        const el = document.querySelector(chapter.target);
        return el ? el.getBoundingClientRect().top + window.scrollY : Infinity;
      });
    let tops = measure();

    // Where the line runs through the column, and where the column sits on
    // the screen. The phone chip sits in a corner of its own: never measured.
    let runs: Array<[number, number]> = [];
    let band = { top: 0, bottom: 0 };
    const measureLine = () => {
      runs = [];
      const chip = nav?.querySelector("button");
      if (!nav || !spine || (chip && getComputedStyle(chip).display !== "none")) return;
      const box = nav.getBoundingClientRect();
      band = { top: box.top, bottom: box.bottom };
      // Each piece's path is drawn in the host's own coordinates.
      const host = spine.getBoundingClientRect();
      const points: Array<[number, number]> = [];
      spine.querySelectorAll<SVGPathElement>("path[data-reveal]").forEach((path) => {
        points.push(...pointsOf(path.getAttribute("d") ?? "", host.left, host.top + window.scrollY));
      });
      runs = columnRuns(points, box.left - 8, box.right + 8);
    };
    const place = (scroll: number) => {
      setCurrent(currentChapter(tops, scroll + window.innerHeight * 0.4));
      setLineUnder(lineBeside(runs, scroll + band.top, scroll + band.bottom));
    };

    // The line is rebuilt whenever the page's layout changes: read it again.
    let frame = 0;
    const remeasure = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        measureLine();
        place(window.scrollY);
      });
    };
    const watcher = new MutationObserver(remeasure);
    if (spine) watcher.observe(spine, { subtree: true, childList: true, attributeFilter: ["d"] });

    const trigger = ScrollTrigger.create({
      start: 0,
      end: "max",
      onRefresh: () => {
        tops = measure();
        remeasure();
      },
      onUpdate: (self) => place(self.scroll()),
    });
    remeasure();
    place(window.scrollY);
    return () => {
      trigger.kill();
      watcher.disconnect();
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  const here = chapters[current];
  const night = here?.id === "reason";
  return (
    <nav
      ref={ref}
      className={styles.chapterIndex}
      aria-label="Chapters"
      data-open={open ? "" : undefined}
      data-night={night ? "" : undefined}
      data-away={indexAway(mounted, current, lineUnder) ? "" : undefined}
    >
      <button
        type="button"
        className={styles.chapterChip}
        aria-expanded={open}
        aria-label={here ? `Chapters (now: ${here.label})` : "Chapters"}
        onClick={() => setOpen((value) => !value)}
      >
        {here && <Brush char={here.mark} still tone={here.id === "love" ? "red" : "ink"} />}
      </button>
      <ol>
        {chapters.map((chapter, i) => (
          <li key={chapter.id}>
            <a
              href={`#${chapter.id}`}
              aria-current={i === current ? "location" : undefined}
              aria-label={`${chapter.mark} · ${chapter.label}`}
              onClick={() => setOpen(false)}
            >
              <Brush char={chapter.mark} still tone={i === current ? "red" : "ink"} />
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
