"use client";

import { useEffect, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { keepMeasured, settleInk } from "./useBeat";
import { forward } from "./writing";

gsap.registerPlugin(ScrollTrigger);

// The reader's scroll writes: between start and end the progress follows the
// page, but only forward — ink once written stays written, and a reader who
// arrives below (a chapter link, a restored scroll) finds it already written.
// Reduced motion never builds it, so the finished character is what shows.
export function useWrite<T extends HTMLElement>(
  ref: RefObject<T>,
  apply: (root: T, progress: number) => void,
  { start = "top 85%", end = "top 15%" }: { start?: string; end?: string } = {},
) {
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const release = keepMeasured();
      let progress = -1;
      const update = (self: ScrollTrigger) => {
        const next = forward(Math.max(0, progress), self.progress);
        if (next === progress) return;
        progress = next;
        apply(root, progress);
      };
      const trigger = ScrollTrigger.create({ trigger: root, start, end, onUpdate: update, onRefresh: update });
      update(trigger);
      return () => {
        trigger.kill();
        settleInk(root);
        root.querySelectorAll<SVGElement>("[data-windows]").forEach((svg) => {
          svg.removeAttribute("data-writing");
          svg.setAttribute("data-written", "");
        });
        release();
      };
    }, root);
    return () => media.revert();
    // A written character is authored once; rebuilding would rewrite it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
