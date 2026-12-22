"use client";

import { useId, useRef } from "react";
import { ensoPath, profiles } from "./brush";
import { inkStroke } from "./ink";
import { fitPoints } from "./pen";
import { draw, useBeat, useScrub } from "./useBeat";
import { tornEdge } from "./edge";
import ChapterMark from "./ChapterMark";
import WrittenMark from "./WrittenMark";
import ContributionMark from "./ContributionMark";
import paper from "./Front.module.css";
import styles from "./Encounter.module.css";

// A fixed brush impression gives the settled composition its complete form
// before hydration. Its mask reveals the same material during the live beat.
const circle = inkStroke(
  fitPoints(ensoPath({ seed: 33, facing: -Math.PI / 6 }), {
    x: 70,
    y: 50,
    width: 860,
    height: 900,
  }),
  {
    size: 64,
    seed: 33,
    profile: profiles.enso,
    thinning: 0.8,
    dry: 0.55,
    smoothing: 1,
    lift: 3,
    skips: false,
  },
);

// The ink interval: the one place the page is dark. A wash of ink, torn at
// both edges, rises under the chapter as it arrives; the question is read in
// the dark; paper returns for the ending.
const TOP_EDGE = tornEdge(21);
const BOTTOM_EDGE = tornEdge(34);

export default function Line() {
  const ref = useRef<HTMLElement>(null);
  const questionRef = useRef<HTMLHeadingElement>(null);
  const maskId = `reflection-${useId().replace(/:/g, "")}`;

  // The wash rises (transform only) as the chapter comes up the screen.
  useScrub(
    ref,
    (root, tl) => {
      // From one screen below: the wash comes up through the lower half of
      // the screen as the chapter arrives, not in a snap at the end.
      tl.fromTo(root.querySelector("[data-ground]"), { y: () => window.innerHeight }, { y: 0, ease: "power1.out" });
    },
    { start: "top bottom", end: "top 35%", scrub: 0.4 },
  );

  // As the reading line passes the question, the "I" in it falls quiet.
  useScrub(
    questionRef,
    (root, tl) => {
      tl.fromTo(root.querySelector("[data-i]"), { opacity: 1 }, { opacity: 0.28, ease: "power1.inOut" });
    },
    { start: "bottom 70%", end: "bottom 40%", scrub: 0.8 },
  );

  useBeat(ref, (root, tl) => {
    draw(tl, root.querySelector("[data-circle-reveal]"), {
      duration: 1.35,
      ease: "none",
      position: 0.2,
    });
  });

  return (
    <section ref={ref} className={styles.reflection} aria-labelledby="reason" data-thread="reason" data-ink>
      <div className={paper.inkGround} aria-hidden="true" data-ground>
        <svg className={paper.inkEdge} viewBox="0 0 1440 28" preserveAspectRatio="none" focusable="false">
          <path d={TOP_EDGE} />
        </svg>
        <div className={paper.inkBody} />
        <svg className={`${paper.inkEdge} ${paper.inkEdgeBottom}`} viewBox="0 0 1440 28" preserveAspectRatio="none" focusable="false">
          <path d={BOTTOM_EDGE} />
        </svg>
      </div>
      <p className={paper.label} data-anchor="reason">
        <ChapterMark id="reason" />
      </p>

      <div className={styles.reflectionMain}>
        <h2 ref={questionRef} id="reason" className={styles.question} aria-label="What remains aware when the “I” falls quiet?">
          <span className={styles.questionLead}>What remains</span>
          <em className={styles.questionCore}>aware</em>
          <span className={styles.questionTail}>
            when the “<span data-i>I</span>” falls quiet?
          </span>
        </h2>

        <div className={styles.reflectionField} data-anchor="reflection-field">
          {/* In clear water, behind the ring; the branch runs under the question. */}
          <WrittenMark id="reason" tone="clear" under="#reason" className={styles.reflectionMark} />
          <svg
            className={styles.circle}
            viewBox="0 0 1000 1000"
            aria-hidden="true"
            focusable="false"
            data-pace={circle.pace.join(",")}
          >
            <defs>
              <mask id={maskId} maskUnits="userSpaceOnUse" x="-100" y="-100" width="1200" height="1200">
                <path
                  d={circle.center}
                  pathLength={1}
                  className={styles.ringReveal}
                  data-circle-reveal
                  fill="none"
                  stroke="#fff"
                  strokeWidth={210}
                  strokeLinecap="round"
                />
                {circle.dry.map((streak, index) => (
                  <path
                    key={index}
                    d={streak.d}
                    fill="none"
                    stroke="#000"
                    strokeWidth={streak.width}
                    strokeLinecap="round"
                  />
                ))}
              </mask>
            </defs>
            <path d={circle.outline} fill="currentColor" mask={`url(#${maskId})`} />
          </svg>
          <ContributionMark place="reflection" />
        </div>
      </div>

      <div className={styles.reflectionReading} data-anchor="reflection-note">
        <p className={styles.reflectionNote}>
          I keep asking what it means to live from that awareness.
        </p>
      </div>
    </section>
  );
}
