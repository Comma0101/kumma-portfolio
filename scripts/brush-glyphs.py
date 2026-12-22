"""Generate components/personal/brushGlyphs.ts: the eight chapter characters.

For each character it records the brush outline from the 8-glyph subset of
Liu Jian Mao Cao, the centreline fragments traced from that outline, the
stroke's half-width (radius) at every centreline point, and the
regular-script medians that give the standard stroke order. Every
coordinate is in one y-down space: the font's units with y = 900 - y_font,
the same flip the older chapter marks used.

The traced centrelines are refined before they are written, so the brush's
round dabs (components/personal/brushDabs.ts) uncover each stroke and only
that stroke:
  - each point is re-centred between the stroke's two edges;
  - free ends are pushed along their tangent to just inside the tip;
  - the line is resampled as finely as the dabs need (at most 8 units apart,
    closer where the stroke thins) and each point's radius is its
    distance to the outline;
  - where an outer corner of a turn is still out of reach, the brush presses
    into it: a short out-and-back spur toward the corner (a calligrapher's
    press at the turn).
The script checks that every point of the outline, and of the ink inside
it, is then within reach of a dab, and stops if not.

Sources (all in scripts/source/):
  LiuJianMaoCao-brush.ttf   subset of Liu Jian Mao Cao (SIL OFL 1.1, OFL text beside it)
  brush-fragments.json      auto-traced centrelines (stored with y negated)
  brush-reference.json      Make Me a Hanzi medians via hanzi-writer-data
                            (Arphic Public License), y-up in a 1024 box

Run after changing any of them:

    pip install fonttools
    python scripts/brush-glyphs.py
"""

import json
import math
import pathlib
import re

from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

ROOT = pathlib.Path(__file__).resolve().parent.parent
SOURCE = ROOT / "scripts" / "source"
OUT = ROOT / "components" / "personal" / "brushGlyphs.ts"
# The hand-set stroke order: only the fragments it writes count toward coverage.
OVERRIDES = ROOT / "components" / "personal" / "brushOverrides.ts"
CHARS = "我省知行修止觉爱"
FLIP = 900

CURVE_STEP = 4  # outline curves are flattened about every 4 units (as brushOutline.ts does)
SPACING = 8  # dabs are at most 8 units apart, closer where the stroke thins (brushDabs.ts)
MARGIN = 6  # a dab's reach past its radius (brushDabs.ts)
SLACK = 0.5  # reach demanded beyond the dense model; the tests allow 1.5, the 8-unit dab spacing costs < 1
EDGE = 3  # free ends stop this far inside the tip


def outline_of(font, glyph_name):
    glyphs = font.getGlyphSet()
    svg = SVGPathPen(glyphs, ntos=lambda v: str(round(v)))
    glyphs[glyph_name].draw(TransformPen(svg, (1, 0, 0, -1, 0, FLIP)))
    bounds = BoundsPen(glyphs)
    glyphs[glyph_name].draw(bounds)
    x0, y0, x1, y1 = bounds.bounds
    box = {"x": round(x0), "y": round(FLIP - y1), "width": round(x1 - x0), "height": round(y1 - y0)}
    return svg.getCommands(), box


# --- the outline as straight segments --------------------------------------


def segments_of(d):
    tokens = re.findall(r"[A-Za-z]|-?\d*\.?\d+(?:e-?\d+)?", d)
    segs, at, command = [], 0, ""
    current = start = (0.0, 0.0)

    def num():
        nonlocal at
        at += 1
        return float(tokens[at - 1])

    def line(to):
        nonlocal current
        if to != current:
            segs.append((current, to))
        current = to

    def curve(controls, to):
        points = [current] + controls + [to]
        reach = sum(math.dist(points[k], points[k - 1]) for k in range(1, len(points)))
        n = max(1, math.ceil(reach / CURVE_STEP))
        f = current
        for s in range(1, n + 1):
            t, u = s / n, 1 - s / n
            if len(controls) == 1:
                (cx, cy), = controls
                p = (u * u * f[0] + 2 * u * t * cx + t * t * to[0], u * u * f[1] + 2 * u * t * cy + t * t * to[1])
            else:
                (ax, ay), (bx, by) = controls
                p = (
                    u**3 * f[0] + 3 * u * u * t * ax + 3 * u * t * t * bx + t**3 * to[0],
                    u**3 * f[1] + 3 * u * u * t * ay + 3 * u * t * t * by + t**3 * to[1],
                )
            line(to if s == n else p)

    while at < len(tokens):
        if tokens[at].isalpha():
            command = tokens[at]
            at += 1
        if command == "M":
            current = start = (num(), num())
            command = "L"
        elif command == "L":
            line((num(), num()))
        elif command == "H":
            line((num(), current[1]))
        elif command == "V":
            line((current[0], num()))
        elif command == "Q":
            c = (num(), num())
            curve([c], (num(), num()))
        elif command == "C":
            c1, c2 = (num(), num()), (num(), num())
            curve([c1, c2], (num(), num()))
        elif command in "Zz":
            line(start)
            command = ""
        else:
            raise ValueError(f"unsupported path command {command}")
    return segs


def dist(p, segs):
    px, py = p
    best = math.inf
    for (ax, ay), (bx, by) in segs:
        dx, dy = bx - ax, by - ay
        t = max(0.0, min(1.0, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)))
        best = min(best, math.hypot(px - ax - t * dx, py - ay - t * dy))
    return best


def inside(p, segs):
    """Nonzero winding, the TrueType fill rule."""
    px, py = p
    w = 0
    for (ax, ay), (bx, by) in segs:
        if ay <= py < by or by <= py < ay:
            if ax + (py - ay) * (bx - ax) / (by - ay) > px:
                w += 1 if by > ay else -1
    return w != 0


def ray(p, d, segs):
    px, py = p
    dx, dy = d
    best = math.inf
    for (ax, ay), (bx, by) in segs:
        ex, ey = bx - ax, by - ay
        den = dx * ey - dy * ex
        if abs(den) < 1e-12:
            continue
        s = ((ax - px) * ey - (ay - py) * ex) / den
        u = ((ax - px) * dy - (ay - py) * dx) / den
        if s > 1e-9 and 0 <= u <= 1:
            best = min(best, s)
    return best


# --- refining a traced centreline -------------------------------------------


def tangent(pts, k, reach=2):
    a, b = pts[max(0, k - reach)], pts[min(len(pts) - 1, k + reach)]
    length = math.dist(a, b) or 1
    return ((b[0] - a[0]) / length, (b[1] - a[1]) / length)


def recentre(pts, segs, cap=14, passes=2):
    """Move each point to the middle of the stroke along its normal; junctions stay."""
    for _ in range(passes):
        out = []
        for k, p in enumerate(pts):
            tx, ty = tangent(pts, k)
            n = (-ty, tx)
            a, b = ray(p, n, segs), ray(p, (-n[0], -n[1]), segs)
            if not (math.isfinite(a) and math.isfinite(b)) or max(a, b) > 3 * min(a, b) + 40:
                out.append(p)
                continue
            s = max(-cap, min(cap, (a - b) / 2))
            out.append((p[0] + n[0] * s, p[1] + n[1] * s))
        pts = out
    return pts


def trim(pts, segs):
    """Points the tracer left outside the ink are dropped from the ends."""
    pts = list(pts)
    while len(pts) > 2 and not inside(pts[0], segs):
        pts.pop(0)
    while len(pts) > 2 and not inside(pts[-1], segs):
        pts.pop()
    return pts


def extend(pts, segs, others, step=2, limit=160):
    """Push a free end along its tangent until it is EDGE from the outline."""

    def push(end, direction):
        r0 = dist(end, segs)
        if r0 < EDGE or any(math.dist(end, q) < r0 + 12 for q in others):
            return []  # already at the tip, or a junction where another fragment carries on
        last, s = end, step
        while s <= limit:
            q = (end[0] + direction[0] * s, end[1] + direction[1] * s)
            if not inside(q, segs) or dist(q, segs) < EDGE:
                break
            last, s = q, s + step
        return [] if last == end else [last]

    t0, t1 = tangent(pts, 0, 3), tangent(pts, len(pts) - 1, 3)
    return push(pts[0], (-t0[0], -t0[1])) + pts + push(pts[-1], t1)


def dense(pts, spacing):
    out, carry = [pts[0]], 0.0
    for k in range(len(pts) - 1):
        a, b = pts[k], pts[k + 1]
        length = math.dist(a, b)
        at = spacing - carry
        while at <= length:
            t = at / length
            out.append((a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t))
            at += spacing
        carry = length - (at - spacing)
    if math.dist(out[-1], pts[-1]) > spacing * 0.35:
        out.append(pts[-1])
    else:
        out[-1] = pts[-1]
    return out


def rounded(pts):
    out = []
    for x, y in pts:
        p = (round(x, 1), round(y, 1))
        if not out or p != out[-1]:
            out.append(p)
    return out


def radius(p, segs):
    return max(1, math.floor(dist(p, segs)))


def spaced(pts, segs):
    """Centreline points a little closer than the dabs' own spacing.

    brushDabs.ts puts a dab on every point and adds dabs only where two points
    are farther apart than min(SPACING, 0.6 * dab radius); points spaced at 90%
    of that keep every dab on a measured point."""
    fine = dense(pts, 1)
    rs = [radius(q, segs) for q in fine]
    keep = [0]
    for k in range(1, len(fine)):
        last, after = keep[-1], min(k + 1, len(fine) - 1)
        allowed = 0.9 * min(SPACING, 0.6 * (min(rs[last : after + 1]) + MARGIN))
        if k == len(fine) - 1 or after - last > allowed:
            keep.append(k)
    return [fine[k] for k in keep]


def gap(v, points, radii):
    """How far v is beyond the reach of the nearest disc (negative: reached)."""
    return min(math.dist(v, p) - r - MARGIN for p, r in zip(points, radii))


def inner_points(segs, step=4):
    xs = [a[0] for a, _ in segs]
    ys = [a[1] for a, _ in segs]
    return [
        (x, y)
        for x in range(int(min(xs)), int(max(xs)) + 1, step)
        for y in range(int(min(ys)), int(max(ys)) + 1, step)
        if inside((x, y), segs)
    ]


def targets_of(segs):
    """What the dabs must reach: every outline point to within SLACK, and the ink inside outright."""
    return [(a, SLACK) for a, _ in segs] + [(q, 0.0) for q in inner_points(segs)]


def press_into_corners(frags, radii, segs, used, limit=60):
    """Out-and-back spurs toward corners (and any inner ink) the centreline cannot reach."""
    targets = targets_of(segs)
    flat = [(i, j) for i, f in enumerate(frags) if i in used for j in range(len(f))]
    points = [frags[i][j] for i, j in flat]
    rs = [radii[i][j] for i, j in flat]
    short = [gap(v, points, rs) - allowed for v, allowed in targets]  # > 0: not reached
    spurs = 0
    for _ in range(limit):
        worst = max(range(len(targets)), key=short.__getitem__)
        if short[worst] <= 0:
            return spurs
        spurs += 1
        v = targets[worst][0]
        # the point whose disc comes closest, with ink all the way to the corner
        owners = sorted(range(len(points)), key=lambda k: math.dist(v, points[k]) - rs[k])
        for k in owners[:40]:
            p = points[k]
            length = math.dist(p, v)
            m = None
            for s in range(1, int(length) + 1):
                q = (p[0] + (v[0] - p[0]) * s / length, p[1] + (v[1] - p[1]) * s / length)
                if not inside(q, segs):
                    break
                # the spur ends on a stored point whose own disc reaches the corner
                end = (round(q[0], 1), round(q[1], 1))
                if end != p and inside(end, segs) and math.dist(end, v) - radius(end, segs) - MARGIN <= 0:
                    m = end
                    break
            if m is None:
                continue
            i, j = flat[k]
            spur = [q for q in rounded(spaced([p, m], segs)) if q != p]  # ends at m
            back = spur[::-1][1:] + [frags[i][j]]
            added = spur + back
            added_r = [radius(q, segs) for q in added]
            frags[i][j + 1 : j + 1] = added
            radii[i][j + 1 : j + 1] = added_r
            flat = [(i, j) for i, f in enumerate(frags) if i in used for j in range(len(f))]
            points = [frags[i][j] for i, j in flat]
            rs = [radii[i][j] for i, j in flat]
            short = [min(g, gap(t, added, added_r) - allowed) for g, (t, allowed) in zip(short, targets)]
            break
        else:
            raise SystemExit(f"no ink path reaches the corner at {v}")
    raise SystemExit("too many corners")


def check(char, frags, radii, segs, used, spurs):
    points = [p for i, f in enumerate(frags) if i in used for p in f]
    rs = [r for i, rr in enumerate(radii) if i in used for r in rr]
    worst = max(gap(a, points, rs) for a, _ in segs)
    holes = sum(gap(q, points, rs) > 0 for q in inner_points(segs))
    print(f"{char}: {len(points)} points, {spurs} corner presses, outline gap at most {worst:.1f}, {holes} inner points unreached")
    if worst > SLACK or holes:
        raise SystemExit(f"{char}: the dabs would not cover the ink")


def used_fragments():
    """Fragment indices each character's override writes (brushOverrides.ts)."""
    text = OVERRIDES.read_text(encoding="utf-8")
    blocks = re.findall(r'^  "(.)": \[(.*?)^  \],', text, re.S | re.M)
    return {char: {int(i) for i in re.findall(r"\bi: (\d+)", body)} for char, body in blocks}


def refine(char, fragments, outline, used):
    segs = segments_of(outline)
    frags = []
    for i, fragment in enumerate(fragments):
        others = [q for j, g in enumerate(fragments) if j != i for q in g]
        pts = recentre([tuple(map(float, p)) for p in fragment], segs)
        pts = extend(trim(pts, segs), segs, others)
        frags.append(rounded(spaced(pts, segs)))
    radii = [[radius(p, segs) for p in f] for f in frags]
    spurs = press_into_corners(frags, radii, segs, used)
    check(char, frags, radii, segs, used, spurs)
    return [[list(p) for p in f] for f in frags], radii


def main():
    font = TTFont(SOURCE / "LiuJianMaoCao-brush.ttf")
    cmap = font.getBestCmap()
    fragments = json.loads((SOURCE / "brush-fragments.json").read_text(encoding="utf-8"))
    reference = json.loads((SOURCE / "brush-reference.json").read_text(encoding="utf-8"))

    used = used_fragments()
    entries = []
    for char in CHARS:
        outline, box = outline_of(font, cmap[ord(char)])
        traced = [[[round(x), round(FLIP + y)] for x, y in frag] for frag in fragments[char]]
        if char not in used:
            raise SystemExit(f"{char} has no hand-ordered override in brushOverrides.ts")
        frags, radii = refine(char, traced, outline, used[char])
        refs = [[[round(x), round(FLIP - y)] for x, y in med] for med in reference[char]]
        entries.append(
            f'  "{char}": {{\n'
            f"    outline: {json.dumps(outline)},\n"
            f"    box: {json.dumps(box)},\n"
            f"    fragments: {json.dumps(frags, separators=(',', ':'))},\n"
            f"    radii: {json.dumps(radii, separators=(',', ':'))},\n"
            f"    reference: {json.dumps(refs, separators=(',', ':'))},\n"
            f"  }},"
        )

    OUT.write_text(
        "// Generated by scripts/brush-glyphs.py — do not edit by hand.\n"
        "// The eight chapter characters in Liu Jian Mao Cao (SIL Open Font License),\n"
        "// with centreline fragments traced from each outline (refined so round dabs\n"
        "// along them cover each stroke), the stroke's radius at every centreline\n"
        "// point, and the regular-script stroke medians from Make Me a Hanzi (Arphic\n"
        "// Public License) that give the standard stroke order. One y-down space:\n"
        "// font units, y = 900 - y_font.\n"
        'import type { Box, Point } from "./pen";\n\n'
        f"export const BRUSH_CHARS = {json.dumps(list(CHARS), ensure_ascii=False)} as const;\n"
        "export type BrushChar = (typeof BRUSH_CHARS)[number];\n"
        "export type BrushGlyph = {\n"
        "  outline: string;\n"
        "  box: Box;\n"
        "  fragments: Point[][];\n"
        "  // The stroke's half-width at each fragment point: its distance to the outline.\n"
        "  radii: number[][];\n"
        "  reference: Point[][];\n"
        "};\n\n"
        "export const brushGlyphs: Record<BrushChar, BrushGlyph> = {\n"
        + "\n".join(entries)
        + "\n};\n",
        encoding="utf-8",
    )


if __name__ == "__main__":
    main()
