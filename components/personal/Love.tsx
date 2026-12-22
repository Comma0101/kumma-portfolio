import Link from "next/link";
import Brush from "./Brush";
import ChapterMark from "./ChapterMark";
import ContributionMark from "./ContributionMark";
import WrittenMark from "./WrittenMark";
import { chapters } from "./chapters";
import { X_HANDLE, X_URL } from "./links";
import paper from "./Front.module.css";
import styles from "./Encounter.module.css";

// The one ending. Paper has returned from the ink; the red line writes the
// last character (Love) in full red; the intention is the largest type on the
// page; the reader's line has its place; then the ways to answer, and the
// eight marks as the page's contents.
export default function Love() {
  return (
    <section className={styles.outward} id="love" aria-labelledby="encounter" data-thread="love">
      {/* Old links to the ending (#dao) still land here. */}
      <span id="dao" className={styles.alias} aria-hidden="true" />
      <p className={paper.label}>
        <ChapterMark id="love" />
      </p>
      {/* The last character, the largest, written in full red below-right of
          "with love." (on a phone, above the words), before the ways to answer. */}
      <div className={styles.loveStage}>
      <span className={styles.loveAnchor} data-anchor="love" aria-hidden="true" />
      <WrittenMark id="love" tone="red" scale={1.3} size="large" under="#encounter em" className={styles.loveMark} />

      <h2 id="encounter" className={styles.intention} aria-label="I want to meet the world with love.">
        <span className={styles.intentionLead}>I want to meet</span>
        <span className={styles.intentionWorld}>the world</span>
        <em className={styles.intentionLove}>with love.</em>
      </h2>

      <div className={styles.sharedField}>
        <span className={styles.sharedRule} aria-hidden="true" />
        <ContributionMark place="ending" />
      </div>
      </div>

      <div className={styles.invitation}>
        <p>If something here stays with you, I’d like to hear it.</p>
        <nav className={styles.contactRow} aria-label="Continue the conversation">
          <a href="mailto:dev@kumma.me">
            Write to me <span aria-hidden="true">↗</span>
          </a>
          <Link href="/notes">
            Writing <span aria-hidden="true">→</span>
          </Link>
          <Link href="/work">
            Work <span aria-hidden="true">→</span>
          </Link>
          <a href={X_URL} rel="me" aria-label={`Follow on X: ${X_HANDLE}`}>
            Follow <span aria-hidden="true">↗</span>
          </a>
        </nav>
      </div>

      <nav className={styles.chapterRow} aria-label="Chapters">
        <ol>
          {chapters.map((chapter) => (
            <li key={chapter.id}>
              <a href={`#${chapter.id}`}>
                <span className={styles.chapterRowMark} aria-hidden="true">
                  <Brush char={chapter.mark} still tone={chapter.id === "love" ? "red" : "ink"} />
                </span>
                <span className={styles.chapterRowLabel}>
                  <span lang="zh-Hans" className={styles.chapterRowPrint}>
                    {chapter.mark}
                  </span>{" "}
                  {chapter.label}
                </span>
              </a>
            </li>
          ))}
        </ol>
      </nav>
    </section>
  );
}
