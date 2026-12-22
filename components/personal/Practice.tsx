import Link from "next/link";
import ChapterMark from "./ChapterMark";
import WrittenMark from "./WrittenMark";
import PracticeSheet from "./PracticeSheet";
import { readNote } from "./notes";
import { buildLinks, studyLinks } from "./practiceLinks";
import styles from "./Front.module.css";

const practice = [
  { word: "Train.", line: "Most days. Returning to what the body learns through doing." },
  { word: "Trade.", line: "Decisions under uncertainty, with consequences I have to accept." },
  {
    word: "Build.",
    line: "Tools, systems, and imagined worlds. Making room for both use and play.",
    href: "/work",
  },
  {
    word: "Study.",
    line: "Philosophy, religion, and history. Reading sources, comparing interpretations, and writing through my own questions.",
    href: "/notes",
  },
];

// Four practices, stacked: each verb large, what it means beneath, and for
// Build and Study the doors themselves. The same stroke, practised again and
// again, runs under them; then one dated passage on its own.
export default async function Practice() {
  const essays = await Promise.all(
    studyLinks.map(async (link) => ({ ...link, title: (await readNote(link.slug)).title })),
  );
  const doors: Record<string, { title: string; href: string }[]> = { "Build.": buildLinks, "Study.": essays };
  return (
    <section className={styles.practice} aria-labelledby="practice" data-thread="practice">
      <h2 id="practice" className={styles.label}>
        <ChapterMark id="practice" />
      </h2>
      <div className={styles.practiceBody}>
      <ol data-anchor="practice-top">
        {practice.map((item, index) => (
          <li key={item.word}>
            {/* Where the margin's tally barb lands. */}
            <span className={styles.tick} data-anchor={`tick-${index}`} aria-hidden="true" />
            {/* A practice with a room of its own: the verb is the door. */}
            {item.href ? (
              <Link href={item.href} className={`${styles.practiceWord} ${styles.practiceDoor}`}>
                {item.word}
                <span className={styles.practiceArrow} aria-hidden="true">
                  →
                </span>
              </Link>
            ) : (
              <span className={styles.practiceWord}>{item.word}</span>
            )}
            <span className={styles.practiceLine}>{item.line}</span>
            {doors[item.word] && (
              <ul className={styles.practiceLinks} aria-label={item.word === "Build." ? "Some of the work" : "The essays"}>
                {doors[item.word].map((door) => (
                  <li key={door.href}>
                    <Link href={door.href}>
                      {door.title} <span aria-hidden="true">→</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ol>
      {/* Right of the verbs, the branch under the first of them. */}
      <WrittenMark id="practice" under='[data-anchor="practice-top"] > li:first-child' className={styles.practiceMark} />
      </div>
      <PracticeSheet />
      <figure className={styles.practiceExcerpt}>
        <blockquote>
          <p>
            I’ve come to realize that emotions aren’t enemies.
            They’re simply parts of ourselves—just the parts that are more
            honest, less rehearsed.
          </p>
        </blockquote>
        <figcaption>
          <cite>On Emotions</cite> · <time dateTime="2025-10-26">October 26, 2025</time>
          <Link href="/notes/on-emotions">Read the essay →</Link>
        </figcaption>
      </figure>
    </section>
  );
}
