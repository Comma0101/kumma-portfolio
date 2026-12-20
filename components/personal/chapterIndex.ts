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

// The index is put away before the first chapter, and while the red line
// runs under it (the line was there first), but only once the page is
// running: rendered without JavaScript it stays in sight and in reach.
export function indexAway(mounted: boolean, current: number, lineUnder = false): boolean {
  return mounted && (current < 0 || lineUnder);
}

// Where the red line passes through the index's column, as stretches of page
// (top, bottom). Points are [x, pageY]; points closer than `join` px join up.
export function columnRuns(points: Array<[number, number]>, left: number, right: number, join = 40): Array<[number, number]> {
  const ys = points
    .filter(([x]) => x > left && x < right)
    .map(([, y]) => y)
    .sort((a, b) => a - b);
  const runs: Array<[number, number]> = [];
  for (const y of ys) {
    const last = runs[runs.length - 1];
    if (last && y - last[1] < join) last[1] = y;
    else runs.push([y, y]);
  }
  return runs;
}

// The red line's centreline is a dense polyline ("M x y L x y …", a point
// every few px). Its points, moved by dx, dy onto the page: plain arithmetic,
// no asking the browser to walk the path.
export function pointsOf(d: string, dx: number, dy: number): Array<[number, number]> {
  const numbers = d.match(/-?\d*\.?\d+(?:e[-+]?\d+)?/gi)?.map(Number) ?? [];
  const points: Array<[number, number]> = [];
  for (let i = 0; i + 1 < numbers.length; i += 2) points.push([numbers[i] + dx, numbers[i + 1] + dy]);
  return points;
}

// Is a stretch of the line under the index, which covers top..bottom of the
// page right now (with a little air either side)?
export function lineBeside(runs: Array<[number, number]>, top: number, bottom: number, air = 24): boolean {
  return runs.some(([from, to]) => from <= bottom + air && to >= top - air);
}

// Land a chapter link again only on a fresh visit (not a reload or back /
// forward, where the browser restores the reader's own place), only in the
// first few seconds while the page settles, and never once the reader moves.
export function shouldLand(navigationType: string, elapsedMs: number, moved: boolean): boolean {
  return navigationType === "navigate" && elapsedMs < 3000 && !moved;
}
