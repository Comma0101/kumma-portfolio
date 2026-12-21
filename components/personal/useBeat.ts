"use client";

import { useEffect, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { finishBrush } from "./brushMask";
import { arcAt, timeAt } from "./ink";

gsap.registerPlugin(ScrollTrigger);

export type Build<T> = (root: T, tl: gsap.core.Timeline) => void | (() => void);

// The page's shared easings. A beat that acts a particular meaning (a
// snap, a pull, a footfall) names its own curve where it is written.
export const ease = {
  compound: "expo.in", // flat for a long time, then sudden
  impulse: "power4.out", // one hit, then still
  hand: "power1.inOut", // a pen at writing speed
} as const;

// The page settles after load (fonts, marks measuring themselves), and its
// height changes; every scroll position measured before that is stale.
// One observer re-measures all triggers whenever the page's height moves.
// Shared by every beat on the page; released when the last one unmounts.
let watchers = 0;
let stopWatching = () => {};
export function keepMeasured() {
  if (typeof ResizeObserver === "undefined") return () => {};
  if (watchers++ === 0) {
    let timer = 0;
    let height = document.body.scrollHeight;
    const observer = new ResizeObserver(() => {
      if (document.body.scrollHeight === height) return;
      height = document.body.scrollHeight;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => ScrollTrigger.refresh(), 150);
    });
    observer.observe(document.body);
    stopWatching = () => {
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }
  return () => {
    if (--watchers === 0) stopWatching();
  };
}

export function settleInk(root: HTMLElement) {
  root.querySelectorAll<SVGElement>("[data-reveal], [data-circle-reveal]").forEach((path) => {
    path.style.removeProperty("stroke-dashoffset");
    path.style.removeProperty("display");
  });
  // A brush character mid-write is simply written.
  root.querySelectorAll<SVGSVGElement>("svg[data-char][data-masked]").forEach(finishBrush);
}

// A beat plays when the reader meets it from below; one the reader has
// already passed (first seen above the screen: a chapter link, a reload) or
// scrolls back up into is simply finished, so the page behind the reader is
// always complete. A beat plays once.
// An observer reports only changes. A jump that carries an element from
// below the screen straight to above it (a chapter link, a fling) changes
// nothing for an observer of the screen, so a second one watches only the
// page above the screen (its root ends at the screen's top edge): anything
// that reaches it unplayed is passed.
export const PASSED_MARGIN = "100000px 0px -100% 0px";

export function beatOnSight(s: {
  isIntersecting: boolean;
  top: number;
  bottom: number;
  viewport: number;
  played: boolean;
}): "play" | "finish" | "wait" {
  if (s.played) return "wait";
  if (!s.isIntersecting) return s.bottom <= 0 ? "finish" : "wait";
  return s.top < 0 ? "finish" : "play";
}

// A triggered beat plays once when its line reaches the lower third of the
// viewport, then holds (or is finished at once, beatOnSight). Reduced motion
// never builds it, so the page stays in its finished state.
export function useBeat<T extends HTMLElement>(
  ref: RefObject<T>,
  build: Build<T>,
  // How far above the viewport's bottom the beat waits (a chapter's
  // character is written as soon as its chapter shows).
  { line = "-28%" }: { line?: string } = {},
) {
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const media = gsap.matchMedia();
    let played = false;
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const release = keepMeasured();
      let observer: IntersectionObserver | undefined;
      let passed: IntersectionObserver | undefined;
      const tl = gsap.timeline({ paused: true });
      const dispose = build(root, tl);
      if (played) {
        tl.progress(1);
      } else {
        passed = new IntersectionObserver(
          ([entry]) => {
            if (played || !entry.isIntersecting) return;
            played = true;
            tl.progress(1);
            observer?.disconnect();
            passed?.disconnect();
          },
          { rootMargin: PASSED_MARGIN },
        );
        passed.observe(root);
        observer = new IntersectionObserver(
          ([entry]) => {
            const box = entry.boundingClientRect;
            const sight = beatOnSight({
              isIntersecting: entry.isIntersecting,
              top: box.top,
              bottom: box.bottom,
              viewport: window.innerHeight,
              played,
            });
            if (sight === "wait") return;
            played = true;
            if (sight === "finish") tl.progress(1);
            else tl.play();
            observer?.disconnect();
            passed?.disconnect();
          },
          { rootMargin: `0px 0px ${line} 0px` },
        );
        observer.observe(root);
      }
      return () => {
        observer?.disconnect();
        passed?.disconnect();
        if (dispose) dispose();
        settleInk(root);
        release();
      };
    }, root);
    return () => media.revert();
    // A beat is authored once; rebuilding would replay it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

// A scrubbed beat: the reader's scroll is the hand. Once the reader is past
// it, it is finished, so a fast flick never leaves half a sentence.
export function useScrub<T extends HTMLElement>(
  ref: RefObject<T>,
  build: Build<T>,
  // scrub: how many seconds the motion trails the scroll. trigger: a selector
  // inside root to measure from instead of root; pin: hold that element still
  // while the beat plays (end is then a scroll distance such as "+=100%").
  {
    start = "top 80%",
    end = "top 30%",
    scrub = 0.6,
    trigger,
    pin = false,
  }: { start?: string; end?: string | (() => string); scrub?: number; trigger?: string; pin?: boolean } = {},
) {
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const release = keepMeasured();
      let active = true;
      const target = (trigger && root.querySelector<HTMLElement>(trigger)) || root;
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: target,
          start,
          end,
          scrub,
          pin: pin ? target : false,
          // The pinned scene keeps its place in the flow; the page below waits.
          pinSpacing: true,
          onLeave: (self) => self.animation?.progress(1),
        },
      });
      const dispose = build(root, tl);
      document.fonts?.ready.then(() => {
        if (active) ScrollTrigger.refresh();
      }).catch(() => undefined);
      return () => {
        active = false;
        if (dispose) dispose();
        settleInk(root);
        release();
      };
    }, root);
    return () => media.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

export function reveal(root: ParentNode, mark: string) {
  return root.querySelector(`[data-mark="${mark}"] [data-reveal]`);
}

export function split(root: ParentNode, mark: string) {
  const svg = root.querySelector<SVGElement>(`[data-mark="${mark}"]`);
  return Number(svg?.dataset.split ?? 1) || 1;
}

// Draw a mark from one fraction of its length to another (0 → 1 draws it,
// 1 → 2 lifts it from where it started). Values may be functions so they
// resolve after the mark has been measured. The tween runs in the hand's
// time, not the line's length: quick on straight runs, slower into turns
// (the stroke's pacing, from ink.ts).
export function draw(
  tl: gsap.core.Timeline,
  target: Element | null,
  {
    from = 0,
    to = 1,
    duration,
    ease: curve = ease.hand,
    position,
  }: {
    from?: number | (() => number);
    to?: number | (() => number);
    duration: number;
    ease?: string;
    position?: gsap.Position;
  },
) {
  if (!target) return tl;
  const path = target as SVGElement;
  const value = (v: number | (() => number)) => (typeof v === "function" ? v() : v);
  let pacing = [0, 1];
  const read = () => {
    const raw = path.closest("svg")?.getAttribute("data-pace");
    pacing = raw ? raw.split(",").map(Number) : [0, 1];
    return pacing;
  };
  // Whole part = which pass (0 drawing, 1 lifting); fraction = progress.
  const toTime = (v: number) => {
    const pass = Math.min(1, Math.floor(v));
    return pass + timeAt(pacing, v - pass);
  };
  const toArc = (u: number) => {
    if (u >= 2) return 2;
    const pass = Math.floor(u);
    return pass + arcAt(pacing, u - pass);
  };
  const state = { u: 0 };
  return tl.fromTo(
    state,
    { u: () => (read(), toTime(value(from))) },
    {
      u: () => (read(), toTime(value(to))),
      duration,
      ease: curve,
      immediateRender: false,
      onUpdate: () => {
        path.style.strokeDashoffset = String(1 - toArc(state.u));
      },
    },
    position,
  );
}
