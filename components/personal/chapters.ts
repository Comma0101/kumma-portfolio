import type { BrushChar } from "./brushGlyphs";

// Questions, observations, and commitments in Kumma's own account. The
// eight characters, read in order, are the page's arc: self, examine, know,
// act, cultivate, stop, awareness, love. The running heads, the chapter
// index, the ending and contents share this data. Each character carries
// its gloss, a dictionary meaning (not a belief): pinyin, then meaning.
export const chapters: readonly {
  mark: BrushChar;
  label: string;
  target: string;
  id: string;
  reflection: string;
  pinyin: string;
  meaning: string;
}[] = [
  {
    mark: "我",
    label: "Name",
    target: '[data-thread="opening"]',
    id: "name",
    reflection: "What do I mean when I say “I”?",
    pinyin: "wǒ",
    meaning: "I, myself",
  },
  {
    mark: "省",
    label: "Agency",
    target: '[data-thread="agency"]',
    id: "agency",
    reflection: "Before I call a choice my own, I want to notice what is moving me.",
    pinyin: "xǐng",
    meaning: "to examine oneself",
  },
  {
    mark: "知",
    label: "Understanding",
    target: '[data-thread="catch"]',
    id: "catch-up",
    reflection: "Some things I understand long before I can live them.",
    pinyin: "zhī",
    meaning: "to know",
  },
  {
    mark: "行",
    label: "Steps",
    target: '[data-thread="steps"]',
    id: "steps",
    reflection: "What changes when I return?",
    pinyin: "xíng",
    meaning: "to walk, to act",
  },
  {
    mark: "修",
    label: "Practice",
    target: '[data-thread="practice"]',
    id: "practice",
    reflection: "Reading, making, trying again.",
    pinyin: "xiū",
    meaning: "to cultivate",
  },
  {
    mark: "止",
    label: "Measure",
    target: '[data-thread="rules"]',
    id: "rules",
    reflection: "What is enough, and when should I stop?",
    pinyin: "zhǐ",
    meaning: "to stop",
  },
  {
    mark: "觉",
    label: "Awareness",
    target: '[data-thread="reason"]',
    id: "reason",
    reflection: "I can observe the person I call myself.",
    pinyin: "jué",
    meaning: "to become aware",
  },
  {
    mark: "爱",
    label: "Love",
    target: "#love",
    id: "love",
    reflection: "To find my true self, and let that change how I live.",
    pinyin: "ài",
    meaning: "love",
  },
];

export const chapterOf = (mark: string) => chapters.find((chapter) => chapter.mark === mark);
