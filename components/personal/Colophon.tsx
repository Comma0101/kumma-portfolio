import Link from "next/link";
import Elsewhere from "./Elsewhere";
import { FONT_CREDIT } from "./links";
import styles from "./Front.module.css";

// After the ending, only the quiet things: how it was made, where else to
// go, where its characters come from, and where it comes from.
export default function Colophon() {
  return (
    <footer className={styles.colophonBlock}>
      <p className={styles.howDrawn}>
        Questions, observations, and intentions.
        <br />
        The marks remain; my understanding can change.
      </p>
      <p className={styles.howDrawn}>
        <Link href="/studies">How it is drawn →</Link>
      </p>
      <Elsewhere />
      <p className={styles.colophonCredit}>{FONT_CREDIT}</p>
      <p className={styles.colophon}>
        <span>Los Angeles</span>
        <span>© {new Date().getFullYear()} Kumma Wu</span>
      </p>
    </footer>
  );
}
