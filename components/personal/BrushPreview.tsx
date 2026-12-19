"use client";

import { useEffect, useRef, useState } from "react";
import Brush, { writeBrush } from "./Brush";
import { BRUSH_CHARS, brushGlyphs, type BrushChar } from "./brushGlyphs";
import { brushStrokes } from "./brushStrokes";
import { centerline } from "./ink";
import MotionFlag from "./MotionFlag";
import { motionScript } from "./motion";
import { typeClasses } from "./type";
import { useWrite } from "./useWrite";
import styles from "./Front.module.css";

const PER_PATH = 900;
const hues = ["#c0392b", "#2471a3", "#1e8449", "#b9770e", "#7d3c98", "#117a65", "#a04000", "#2e4053"];

// ?p=0.25 shows every character written to that point (for the stroke-order
// sheet); otherwise they are shown written. Each load writes forward from
// nothing, never back.
const startAt = () => {
  const raw = Number(new URLSearchParams(window.location.search).get("p"));
  return Number.isFinite(raw) && raw > 0 && raw <= 1 ? raw : 1;
};

function Specimen({ char, fragments }: { char: BrushChar; fragments: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [run, setRun] = useState(0);
  const glyph = brushGlyphs[char];
  const b = glyph.box;
  const viewBox = `${b.x - 40} ${b.y - 40} ${b.width + 80} ${b.height + 80}`;
  // Run 0 shows the character at its starting point; each Write remounts it
  // (a fresh mask) and writes it from nothing.
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    if (run === 0) {
      writeBrush(root, startAt());
      return;
    }
    let frame = 0;
    const total = brushStrokes[char].length * PER_PATH;
    const began = performance.now();
    const step = (now: number) => {
      const p = Math.min(1, (now - began) / total);
      writeBrush(root, p);
      if (p < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [run, char]);
  const write = () => setRun((n) => n + 1);
  return (
    <figure style={{ margin: 0 }}>
      <div ref={ref} style={{ position: "relative", width: "100%", aspectRatio: "1 / 1.1" }}>
        <div style={{ position: "absolute", inset: 0 }}>
          <Brush key={run} char={char} lead />
        </div>
        <svg viewBox={viewBox} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }} aria-hidden="true">
          {fragments
            ? glyph.fragments.map((f, i) => (
                <g key={i}>
                  <path d={centerline(f)} fill="none" stroke={hues[i % hues.length]} strokeWidth={8} />
                  <text x={f[0][0]} y={f[0][1]} fontSize={44} fill={hues[i % hues.length]}>{i}</text>
                </g>
              ))
            : brushStrokes[char].map((path, k) => (
                <g key={k}>
                  <circle cx={path[0][0]} cy={path[0][1]} r={22} fill="#a3121b" />
                  <text x={path[0][0]} y={path[0][1] + 13} fontSize={36} textAnchor="middle" fill="#fff">{k + 1}</text>
                </g>
              ))}
        </svg>
      </div>
      <figcaption style={{ display: "flex", gap: "1rem", alignItems: "baseline" }}>
        <span lang="zh-Hans" style={{ fontSize: "1.6rem" }}>{char}</span>
        <span>{brushStrokes[char].length} movements</span>
        <button type="button" onClick={write}>Write</button>
      </figcaption>
    </figure>
  );
}

function ScrollTest() {
  const ref = useRef<HTMLDivElement>(null);
  useWrite(ref, writeBrush);
  return (
    <section style={{ paddingTop: "150vh" }}>
      <div ref={ref} data-scroll-test style={{ width: "min(60vw, 60vh)" }}>
        <Brush char={BRUSH_CHARS[7]} tone="red" lead />
      </div>
      <p id="after" style={{ paddingBottom: "50vh" }}>After the scroll test.</p>
    </section>
  );
}

export default function BrushPreview() {
  const [fragments, setFragments] = useState(false);
  return (
    <div className={`${styles.front} ${typeClasses}`} data-paper style={{ padding: "4vw" }}>
      <script dangerouslySetInnerHTML={{ __html: motionScript }} />
      <MotionFlag />
      <h1 style={{ fontFamily: "var(--font-display)" }}>Brush preview: stroke order</h1>
      <p>
        Red numbers mark where each continuous movement of the brush begins, in writing order. Press Write to watch a
        character being written.{" "}
        <button type="button" onClick={() => setFragments((v) => !v)}>
          {fragments ? "Show writing order" : "Show traced fragments"}
        </button>
      </p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "3rem 2rem" }}>
        {BRUSH_CHARS.map((char) => (
          <Specimen key={char} char={char} fragments={fragments} />
        ))}
      </div>
      <ScrollTest />
    </div>
  );
}
