import { random } from "./pen";

// The edge of a wash of ink laid with a wide brush: torn, not ruled. A closed
// shape `width` wide whose top is the tear (within `depth`) and whose bottom
// is flat, to sit on top of a solid block of the same ink.
export function tornEdge(seed: number, width = 1440, depth = 28): string {
  const rand = random(seed);
  const points: [number, number][] = [];
  let y = depth * (0.35 + rand() * 0.3);
  for (let x = 0; x < width; x += 12 + rand() * 26) {
    // A slow drift with sharp little tears where the hairs splay.
    y += (rand() - 0.5) * depth * 0.35;
    const tear = rand() < 0.12 ? rand() * depth * 0.45 : 0;
    y = Math.min(depth * 0.92, Math.max(depth * 0.08, y));
    points.push([Math.round(x), Math.round(Math.min(depth, y + tear) * 10) / 10]);
  }
  points.push([width, Math.round(y * 10) / 10]);
  const top = points.map(([x, py], i) => `${i ? "L" : "M"}${x} ${py}`).join(" ");
  return `${top} L${width} ${depth} L0 ${depth} Z`;
}
