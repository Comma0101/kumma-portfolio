"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { shouldLand } from "./chapterIndex";

gsap.registerPlugin(ScrollTrigger);

// Arriving at a chapter link (/#practice, /#dao): the browser jumps before
// the page has settled, and then the page grows above the target (held
// scenes take their room, characters their turns), so the jump lands short.
// Land again as the page settles (a fresh visit, the first few seconds, until
// the reader moves on their own).
export default function HashLanding() {
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (!id) return;
    let moved = false;
    const reader = () => {
      moved = true;
    };
    const began = performance.now();
    const entry = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    const kind = entry?.type ?? "navigate";
    const land = () => {
      if (shouldLand(kind, performance.now() - began, moved)) document.getElementById(id)?.scrollIntoView({ block: "start" });
    };
    const events = ["wheel", "touchstart", "keydown", "pointerdown"] as const;
    events.forEach((name) => window.addEventListener(name, reader, { passive: true }));
    ScrollTrigger.addEventListener("refresh", land);
    const settle = window.setTimeout(land, 1500);
    document.fonts?.ready.then(land).catch(() => undefined);
    return () => {
      events.forEach((name) => window.removeEventListener(name, reader));
      ScrollTrigger.removeEventListener("refresh", land);
      window.clearTimeout(settle);
    };
  }, []);
  return null;
}
