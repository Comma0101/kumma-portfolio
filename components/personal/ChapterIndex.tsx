"use client";

import { useEffect, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Brush from "./Brush";
import { chapters } from "./chapters";
import { currentChapter, indexAway } from "./chapterIndex";
import styles from "./Front.module.css";

gsap.registerPlugin(ScrollTrigger);

// The page's eight characters as its index: on a wide screen a quiet column
// at the right edge, the current one red; on a phone a small chip with the
// current character that opens the list. Pale while the reader is in the ink.
export default function ChapterIndex() {
  const [current, setCurrent] = useState(-1);
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
    const measure = () =>
      chapters.map((chapter) => {
        const el = document.querySelector(chapter.target);
        return el ? el.getBoundingClientRect().top + window.scrollY : Infinity;
      });
    let tops = measure();
    const trigger = ScrollTrigger.create({
      start: 0,
      end: "max",
      onRefresh: () => {
        tops = measure();
      },
      onUpdate: (self) => setCurrent(currentChapter(tops, self.scroll() + window.innerHeight * 0.4)),
    });
    setCurrent(currentChapter(tops, window.scrollY + window.innerHeight * 0.4));
    return () => trigger.kill();
  }, []);

  const here = chapters[current];
  const night = here?.id === "reason";
  return (
    <nav
      className={styles.chapterIndex}
      aria-label="Chapters"
      data-open={open ? "" : undefined}
      data-night={night ? "" : undefined}
      data-away={indexAway(mounted, current) ? "" : undefined}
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
