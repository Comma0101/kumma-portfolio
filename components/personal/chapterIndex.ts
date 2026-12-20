// Which chapter the reader is in: the last whose top has passed the reading
// line (-1 before the first). Tops are page offsets, in order.
export function currentChapter(tops: number[], reading: number): number {
  let current = -1;
  tops.forEach((top, i) => {
    if (top <= reading) current = i;
  });
  return current;
}

// The header steps aside while the reader moves down the page and comes back
// as soon as they scroll up (by more than `threshold` px), and always at the
// very top. Small moves change nothing.
export function headerVisible(previousY: number, y: number, wasVisible: boolean, threshold = 8): boolean {
  if (y <= 0) return true;
  if (previousY - y >= threshold) return true;
  if (y - previousY >= threshold) return false;
  return wasVisible;
}
