import type { Box, Point } from "./pen";

// Does a hand-drawn line cross a word out? It must run across most of the
// word's width, mostly within its letters' height, without wandering far
// above or below — a strike, not a scribble or an underline.
export function crossesOut(points: Point[], word: Box) {
  if (points.length < 2 || !word.width || !word.height) return false;
  const xs = points.map(([x]) => x);
  const left = Math.min(...xs);
  const right = Math.max(...xs);
  const covers = (Math.min(right, word.x + word.width) - Math.max(left, word.x)) / word.width;
  const top = word.y + word.height * 0.15;
  const bottom = word.y + word.height * 0.9;
  const inside = points.filter(([x, y]) => x >= word.x - 4 && x <= word.x + word.width + 4 && y >= top && y <= bottom);
  const across = points.filter(([x]) => x >= word.x - 4 && x <= word.x + word.width + 4);
  return covers >= 0.7 && across.length > 0 && inside.length / across.length >= 0.75;
}

// A reader who scrolls on without striking "Re" still sees it struck: the
// pen does it as they leave. Only once they have had the word in front of
// them lower on the screen (a chapter link that lands on it is not leaving
// it); not under reduced motion, where the word waits with its button; and
// never twice.
export function penShouldFinish({
  struck,
  leaving,
  reducedMotion,
  seenBelow,
}: {
  struck: boolean;
  leaving: boolean;
  reducedMotion: boolean;
  seenBelow: boolean;
}) {
  return leaving && seenBelow && !struck && !reducedMotion;
}
