"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { headerVisible } from "./chapterIndex";
import styles from "./Front.module.css";

gsap.registerPlugin(ScrollTrigger);

// Work, Writing and Email come back whenever the reader scrolls up, anywhere
// past the top of the page; going down, they step aside. While it is away the
// bar can't be reached by keyboard or screen reader (the page's own header
// at the top is the one they meet there).
export default function HeaderBar({ home = false }: { home?: boolean }) {
  const [shown, setShown] = useState(false);
  const state = useRef({ y: 0, visible: false });
  useEffect(() => {
    const trigger = ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: (self) => {
        const y = self.scroll();
        const past = y > window.innerHeight * 0.6;
        const visible = past && headerVisible(state.current.y, y, state.current.visible);
        state.current = { y, visible };
        setShown(visible);
      },
    });
    return () => trigger.kill();
  }, []);
  return (
    <nav
      className={styles.headerBar}
      data-shown={shown ? "" : undefined}
      aria-label="Site"
      aria-hidden={shown ? undefined : true}
    >
      {home && (
        <Link href="/" className={styles.headerBarHome} tabIndex={shown ? undefined : -1}>
          Kumma
        </Link>
      )}
      <Link href="/work" tabIndex={shown ? undefined : -1}>
        Work
      </Link>
      <Link href="/notes" tabIndex={shown ? undefined : -1}>
        Writing
      </Link>
      <a href="mailto:dev@kumma.me" tabIndex={shown ? undefined : -1}>
        Email
      </a>
    </nav>
  );
}
