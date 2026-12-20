import Opening from "./Opening";
import Agency from "./Agency";
import CatchUp from "./CatchUp";
import Steps from "./Steps";
import Practice from "./Practice";
import Rules from "./Rules";
import Line from "./Line";
import Love from "./Love";
import HashLanding from "./HashLanding";
import Colophon from "./Colophon";
import MotionFlag from "./MotionFlag";
import { motionScript } from "./motion";
import Thread from "./Thread";
import ChapterIndex from "./ChapterIndex";
import HeaderBar from "./HeaderBar";
import { typeClasses } from "./type";
import { ContributionProvider } from "./Contribution";
import styles from "./Front.module.css";

// A completed gesture belongs to this reading. It returns beside a later
// question and the outward invitation, retaining the same rendered shape.
export default function Front() {
  return (
    <ContributionProvider>
      <div className={`${styles.front} ${typeClasses}`} data-paper>
        <script dangerouslySetInnerHTML={{ __html: motionScript }} />
        <MotionFlag />
        <HashLanding />
        <Thread />
        <HeaderBar />
        <Opening />
        <Agency />
        <CatchUp />
        <Steps />
        <Practice />
        <Rules />
        <Line />
        <Love />
        <Colophon />
        {/* Fixed at the edge; last in the reading (and Tab) order. */}
        <ChapterIndex />
      </div>
    </ContributionProvider>
  );
}
