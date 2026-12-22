"use client";

import { useEffect, useRef, type RefObject } from "react";
import gsap from "gsap";
import { finishBrush, markAction, perform, queueWrite, show, writeDecision, type WriteState } from "./perform";
import { onRest } from "./rest";
import { PASSED_MARGIN } from "./useBeat";

export type WriteHandle = { write(from?: number, to?: number, duration?: number): void };

// A chapter character is written once, on its own clock.
//   trigger "sight": when the reader meets it (writeDecision);
//   trigger "manual": when its chapter says so, through write() — the strike
//   through "Re", the held scene's arrival, the sentence's footfalls.
// Either way, a character the reader has already passed is shown written,
// one that leaves the screen while it is written finishes at once, and a
// written (or writing) character never re-arms. Under reduced motion, and
// when reduced motion is switched on mid-write, it is simply written.
// A red branch inside the mark (an Ink whose mark is "branch-…") is drawn
// from the margin in 0.35 s just before the brush first touches.
export function useWriteOnce(
  ref: RefObject<HTMLElement>,
  { trigger, scale = 1 }: { trigger: "sight" | "manual"; scale?: number },
): WriteHandle {
  const handle = useRef<WriteHandle>({ write() {} });
  // Callers keep the handle from the first render; it always reaches the live one.
  const stable = useRef<WriteHandle>({ write: (...args) => handle.current.write(...args) });

  useEffect(() => {
    const root = ref.current;
    const svg = root?.querySelector<SVGSVGElement>("svg[data-char]");
    if (!root || !svg) return;
    let state: WriteState = svg.hasAttribute("data-written") ? "written" : "idle";
    let playing: ReturnType<typeof perform> | null = null;
    let visible = false;
    // A manual character asked for as a whole (the strike, the hold) waits
    // armed until it is in view, then is written like one met on sight.
    let armed = false;

    const written = () => {
      playing?.finish();
      finishBrush(svg);
      state = "written";
      root.setAttribute("data-written", "");
    };
    // The branch, once, then the brush: finish() completes whatever is under way.
    let branchDrawn = false;
    const drawBranch = (): { finish(): void; done: Promise<void> } => {
      const path = root.querySelector<SVGPathElement>('svg[data-mark^="branch-"] [data-reveal]');
      if (!path || branchDrawn) return { finish() {}, done: Promise.resolve() };
      branchDrawn = true;
      const drawn = { f: 0 };
      let resolve = () => {};
      const done = new Promise<void>((r) => (resolve = r));
      const tween = gsap.to(drawn, {
        f: 1,
        duration: 0.35,
        ease: "power1.inOut",
        onUpdate: () => show(path, drawn.f),
        onComplete: resolve,
      });
      return {
        finish() {
          if (tween.progress() < 1) tween.progress(1);
        },
        done,
      };
    };
    const play = (options: Parameters<typeof perform>[1]): ReturnType<typeof perform> => {
      const branch = drawBranch();
      let brush: ReturnType<typeof perform> | null = null;
      let cut = false;
      const done = branch.done.then(() => {
        brush = perform(svg, options);
        if (cut) brush.finish();
        return brush.done;
      });
      return {
        finish() {
          cut = true;
          branch.finish();
          brush?.finish();
        },
        done,
      };
    };

    const geometry = () => {
      const box = svg.getBoundingClientRect();
      const viewport = window.innerHeight;
      const seen = Math.max(0, Math.min(box.bottom, viewport) - Math.max(box.top, 0));
      return { ratio: box.height > 0 ? seen / box.height : 0, top: box.top, bottom: box.bottom, viewport };
    };

    // The whole character, once, after any other character being written.
    const writeAll = () => {
      if (state !== "idle") return;
      state = "writing";
      queueWrite(() => {
        if (state !== "writing") return Promise.resolve();
        // Gone from the screen while it waited its turn: just written.
        if (geometry().ratio === 0) {
          written();
          return Promise.resolve();
        }
        playing = play({ scale });
        return playing.done.then(() => {
          if (state === "writing") written();
        });
      });
    };

    // A part of the character (from/to of the whole), written now.
    let part: Promise<void> = Promise.resolve();
    const writePart = (from: number, to: number, duration?: number) => {
      if (state === "written") return;
      part = part.then(() => {
        if (state === "written") return;
        // The reader has already gone past (a fling): no part plays off screen.
        if (geometry().bottom <= 0) {
          written();
          return;
        }
        state = "writing";
        playing = play({ scale, from, to, duration });
        return playing.done.then(() => {
          if (state !== "writing") return;
          if (to >= 1) written();
          else state = "idle";
        });
      });
    };

    handle.current = {
      write(from = 0, to = 1, duration) {
        if (state === "written") return;
        if (from === 0 && to === 1 && duration === undefined) {
          armed = true;
          decide();
        } else writePart(from, to, duration);
      },
    };

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduce.matches || document.documentElement.dataset.front !== "motion") {
      written();
      handle.current = { write() {} };
      return;
    }

    // A small character can sit wholly in view below the three-quarter line;
    // while it waits there, the scroll (not a threshold) brings it up.
    let frame = 0;
    let watching = false;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        decide();
      });
    };
    const watchScroll = (on: boolean) => {
      if (on === watching) return;
      watching = on;
      if (on) window.addEventListener("scroll", onScroll, { passive: true });
      else window.removeEventListener("scroll", onScroll);
    };

    const decide = (rested = false) => {
      const action = markAction({ decision: writeDecision({ ...geometry(), state, rested }), trigger, armed });
      if (action === "show") written();
      else if (action === "finish") {
        if (playing) playing.finish();
        else written();
      } else if (action === "write") writeAll();
      watchScroll(visible && state === "idle" && (trigger === "sight" || armed));
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        decide();
      },
      { threshold: [0, 0.2, 0.4, 0.6, 0.8, 1] },
    );
    observer.observe(root);
    // A jump straight past it (a chapter link, a fling) is seen here.
    const passed = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) decide();
      },
      { rootMargin: PASSED_MARGIN },
    );
    passed.observe(root);
    // The reader stops with it only partly in view: no blank is left.
    const unrest = onRest(() => decide(true));

    const onReduce = () => {
      if (reduce.matches) written();
    };
    reduce.addEventListener("change", onReduce);

    return () => {
      observer.disconnect();
      passed.disconnect();
      unrest();
      watchScroll(false);
      cancelAnimationFrame(frame);
      reduce.removeEventListener("change", onReduce);
      // Leaving the page mid-write: whatever is queued or playing is done.
      if (state === "writing") written();
      handle.current = { write() {} };
    };
    // A written character is authored once; rebuilding would rewrite it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return stable.current;
}
