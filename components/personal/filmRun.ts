// @ts-nocheck -- a direct port of the approved prototype's script: one closure
// over elements that Film.tsx always renders.
import { brushGlyphs } from "./brushGlyphs";
import { brushRadii, brushStrokes } from "./brushStrokes";
import { dabsOf } from "./brushDabs";
import { portrait as F } from "./portrait";

// The eight characters: outline, frame, and the dabs of each movement.
const G = Object.fromEntries(
  Object.entries(brushGlyphs).map(([c, g]) => [
    c,
    { d: g.outline, box: [g.box.x, g.box.y, g.box.width, g.box.height], moves: brushStrokes[c].map((p, k) => dabsOf(p, brushRadii[c][k]).map((q) => [q.x, q.y, q.r])) },
  ]),
);

// Everything on the homepage that moves. Returns the way to stop it.
export function runFilm(root: HTMLElement | null): (() => void) | undefined {
  if (!root) return;
  const quitting = new AbortController(), { signal } = quitting, asRead = root.innerHTML;
  const $ = (id) => document.getElementById(id);
  const still = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const span = (x, a, b) => clamp((x - a) / (b - a));
  const ease = (t) => t * t * (3 - 2 * t);
  const out = (t) => 1 - (1 - t) ** 3;
  const NS = "http://www.w3.org/2000/svg";
  const el = (n, a, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); p && p.append(e); return e; };

  // Bits of a neighbouring stroke that a round dab would uncover too early.
  function specks(g, m) {
    const [x, y, w, h] = g.box, k = 260 / Math.max(w, h), W = Math.ceil(w * k) + 4, H = Math.ceil(h * k) + 4, s = 1 / k;
    const c = document.createElement("canvas"); c.width = W; c.height = H;
    const q = c.getContext("2d", { willReadFrequently: true });
    q.setTransform(k, 0, 0, k, 2 - x * k, 2 - y * k);
    q.beginPath(); for (const [a, b, r] of m) { q.moveTo(a + r, b); q.arc(a, b, r, 0, 7); } q.fill();
    q.globalCompositeOperation = "source-in"; q.fill(new Path2D(g.d));
    const px = q.getImageData(0, 0, W, H).data, ink = (i) => px[i * 4 + 3] > 40, seen = new Uint8Array(W * H), todo = [];
    const add = (i) => { if (i >= 0 && i < W * H && !seen[i] && ink(i)) { seen[i] = 1; todo.push(i); } };
    for (const [a, b] of m) add(Math.round((b - y) * k + 2) * W + Math.round((a - x) * k + 2));
    if (!todo.length) return "";
    while (todo.length) { const i = todo.pop(); for (const d of [-W - 1, -W, -W + 1, -1, 1, W - 1, W, W + 1]) add(i + d); }
    let d = "";
    for (let i = 0; i < W * H; i++) if (!seen[i] && ink(i)) d += `M${((i % W - 3) * s + x).toFixed(1)} ${((Math.floor(i / W) - 3) * s + y).toFixed(1)}h${(3 * s).toFixed(1)}v${(3 * s).toFixed(1)}h${(-3 * s).toFixed(1)}z`;
    return d;
  }
  let marks = 0;
  // The brush: the character's outline, uncovered by round dabs along each
  // movement: a press, a sweep, a lift.
  function brush(host, char, seconds) {
    const g = G[char], [x, y, w, h] = g.box;
    const svg = el("svg", { viewBox: `${x} ${y} ${w} ${h}`, "aria-hidden": "true" }, host);
    const mask = el("mask", { id: "m" + marks++, maskUnits: "userSpaceOnUse", x: x - 50, y: y - 50, width: w + 100, height: h + 100 }, svg);
    const ink = el("path", { d: g.d, fill: "currentColor", visibility: "hidden" }, svg);
    const len = g.moves.map((m) => m.length), all = len.reduce((a, b) => a + b, 0);
    const lift = .11, each = .07, sweep = seconds - each * len.length;
    let at = 0;
    const plan = len.map((n) => { const a = at, b = a + each + sweep * n / all; at = b + lift; return [a, b]; });
    let start = null, done = false;
    const drawn = len.map(() => 0), total = plan[plan.length - 1][1];
    const strokes = g.moves.map((m) => { const o = el("g", {}, mask), d = specks(g, m), dabs = el("g", {}, o); if (d) el("path", { d, fill: "#000" }, o); return dabs; });
    const paint = (t) => plan.forEach(([a, b], k) => {
      const u = clamp(((t - a) / (b - a) - .06) / .94), e = u < .5 ? 2 * u * u : 1 - 2 * (1 - u) ** 2;
      const n = t < a ? 0 : Math.max(1, Math.round(e * len[k]));
      for (; drawn[k] < n; drawn[k]++) { const [cx, cy, r] = g.moves[k][drawn[k]]; el("circle", { cx, cy, r, fill: "#fff" }, strokes[k]); }
      for (; drawn[k] > n; drawn[k]--) strokes[k].lastChild.remove();
    });
    let was = -1;
    return {
      ratio: w / h,
      // The nearest place to rest: the end of a stroke, never the start of one.
      rest: (f) => (f <= 0 ? 0 : plan.map(([, b]) => b / total).reduce((a, b) => (Math.abs(b - f) < Math.abs(a - f) ? b : a))),
      get begun() { return start !== null || done; },
      get done() { return done; },
      begin(now) { if (this.begun) return; if (still) { done = true; ink.setAttribute("visibility", "inherit"); return; } start = now; ink.setAttribute("mask", `url(#${mask.id})`); ink.setAttribute("visibility", "inherit"); },
      at(f) {
        f = still && f > 0 ? 1 : clamp(f);
        if (f === was) return; was = f;
        ink.setAttribute("visibility", f ? "inherit" : "hidden");
        if (f < 1) ink.setAttribute("mask", `url(#${mask.id})`); else ink.removeAttribute("mask");
        paint(f * total);
      },
      reset() { start = null; done = false; drawn.fill(0); strokes.forEach((g) => g.replaceChildren()); ink.setAttribute("visibility", "hidden"); },
      tick(now) {
        if (start === null || done) return;
        const t = (now - start) / 1000;
        paint(t);
        if (t >= total) { done = true; ink.removeAttribute("mask"); strokes.forEach((g) => g.replaceChildren()); }
      },
    };
  }
  const sheng = brush($("sheng"), "省", 1.9), ai = brush($("ai"), "爱", 3);

  // The same character in paper, for where the sun passes over it.
  { const [x, y, w, h] = G["省"].box; el("path", { d: G["省"].d, fill: "currentColor" }, el("svg", { viewBox: `${x} ${y} ${w} ${h}` }, $("sheng2"))); }

  let sea, land;
  let W, H, rowH, size, rows = [], reBox;
  function measure() {
    W = $("stage").clientWidth; H = $("stage").clientHeight;
    const word = $("word");
    // At its heaviest and widest the word runs edge to edge.
    word.style.cssText = "font-size:100px;font-weight:200;font-stretch:200%";
    size = 100 * (W * .955) / word.offsetWidth;
    word.style.cssText = "";
    rowH = size * .86;
    const n = Math.ceil(H / rowH / 2) + 1;
    $("wall").replaceChildren();
    rows = [];
    for (let k = -n; k <= n; k++) {
      if (!k) continue;
      const d = document.createElement("div"); d.className = "row";
      const s = document.createElement("span"); s.textContent = "Reacting."; d.append(s);
      $("wall").append(d); rows.push({ k, d });
    }
    for (const r of document.querySelectorAll(".row")) { r.style.fontSize = size + "px"; r.style.marginTop = -size / 2 + "px"; r.style.paddingLeft = W * .0225 + "px"; }
    shown = -1;
  }
  let shown = -1;
  function weigh(p) {
    // Type grows heavier and wider as the pressure builds.
    const q = Math.round(p * 24) / 24;
    if (q === shown) return; shown = q;
    $("a1").style.fontWeight = 20 + 180 * q; $("a1").style.fontStretch = 120 + 80 * q + "%";
    for (const e of document.querySelectorAll(".row")) { e.style.fontWeight = 20 + 180 * q; e.style.fontStretch = 120 + 80 * q + "%"; }
    const a = $("re").getBoundingClientRect(), s = $("stage").getBoundingClientRect();
    reBox = { x: a.left - s.left, y: a.top - s.top, w: a.width, h: a.height };
    sea = H / 2 + size * .62;
    const act = $("act"), was = act.style.cssText; act.style.cssText = "";
    const from = act.getBoundingClientRect(), to = $("land").getBoundingClientRect();
    land = { x: to.left - from.left, y: to.top - from.top, k: to.height / from.height };
    act.style.cssText = was;
    Object.assign($("ask").style, { left: reBox.x + "px", top: H / 2 - Math.max(24, size / 2) + "px", width: reBox.w + "px", height: Math.max(48, size) + "px" });
  }

  const PACE = 1.5;
  // The page rests here while the sentence under the line is read.
  const REST = 2.85, STAY = .9, tale = (v) => (v < REST ? v : Math.max(REST, v - STAY));
  let v = 0, u = 0, struckAt = null, wentOn = false;
  const strike = (now) => { if (struckAt === null) struckAt = now; };
  $("ask").onclick = () => strike(performance.now());
  { // A line drawn across "Re" strikes it too.
    let from = null;
    $("a1").addEventListener("pointerdown", (e) => (from = e.clientX), { signal });
    $("a1").addEventListener("pointermove", (e) => { if (from !== null && reBox && Math.abs(e.clientX - from) > reBox.w * .6 && Math.abs(e.clientY - H / 2) < Math.max(60, size)) { from = null; strike(performance.now()); } }, { signal });
    addEventListener("pointerup", () => (from = null), { signal });
  }
  const on = (id, v) => $(id).classList.toggle("on", v);
  const op = (id, v) => ($(id).style.opacity = v);

  function one(now) {
    const press = ease(span(u, .05, 1.35));
    if (u > 1.95) strike(now);
    // It is whole again only for someone who went on and came back.
    if (u > .5) wentOn = true;
    if (u < .02 && wentOn) { struckAt = null; wentOn = false; }
    // Time writes it for someone who waits, scrolling for someone who doesn't.
    const t = struckAt === null ? 0 : still ? 9 : Math.max((now - struckAt) / 1000, 3.4 * span(u, 1.95, 2.7));
    weigh(struckAt === null ? press : Math.max(press, .75));
    $("a1").classList.toggle("struck", struckAt !== null);
    // The stroke that frees the word settles beneath it and runs to both edges.
    const m = ease(span(t, .75, 1.9)), mix = (a, b) => a + (b - a) * m;
    const cw = reBox.w + W * .03;
    $("cut").style.cssText = `left:${mix(reBox.x - W * .012, 0)}px;width:${mix(cw, W)}px;top:${mix(H / 2 + size * .02, sea)}px;height:${mix(Math.max(5, W * .009), 3)}px;border-radius:${m > .9 ? 0 : ""};transform:rotate(${mix(-2, 0)}deg) scaleX(${out(clamp(t / .32))})`;
    const burst = out(span(t, .34, 1.5));
    for (const { k, d } of rows) {
      const side = Math.sign(k), home = k * rowH, away = side * (H / 2 + rowH * (Math.abs(k) + .6));
      const y = away + (home - away) * press + side * burst * H * 1.15;
      d.style.transform = `translateY(${y}px)`;
      d.style.visibility = Math.abs(y) > H / 2 + rowH ? "hidden" : "inherit";
    }
    op("listen", (1 - span(u, .15, .6)) * (1 - span(t, .2, .5)));
    op("hint", (1 - span(u, .1, .4)) * (1 - span(t, 0, .3)));
    // The character stands where "Re" stood.
    sheng.at(span(t, .75, 2.6));
    // (on a phone that place is small, so it stands over it, larger).
    const narrow = innerWidth <= 600, foot = H / 2 + size * (narrow ? -.42 : .3);
    const right = reBox.x + reBox.w - W * .008;
    const hh = narrow ? H * .32 : Math.min(foot - H * .06 - 60, (right - W * .035) / sheng.ratio), w = hh * sheng.ratio;
    for (const id of ["sheng", "sheng2"]) Object.assign($(id).style, { height: hh + "px", width: w + "px", left: (narrow ? W * .06 : right - w) + "px", top: foot - hh + "px" });
    $("open").style.top = sea + Math.max(18, H * .03) + "px"; op("open", ease(span(t, 2, 2.9)) * (1 - span(u, 2.9, 3.25))); op("t1", ease(span(t, 1.4, 2.4)) * (1 - span(u, 3.9, 4.3)));
    $("ask").style.display = struckAt === null ? "" : "none";
  }

  function three(now) {
    const rise = ease(span(u, 3.1, 4)), flood = span(u, 4, 4.8) ** 1.6;
    const r = Math.min(W, H) * .3 * rise + Math.hypot(W, H) * flood, full = flood >= 1;
    // The sun comes up from behind the line; what it passes over turns to paper.
    // And goes down again into the face of the one speaking.
    const down = ease(span(u, 8.55, 9.45)), mixd = (a, b) => a + (b - a) * down;
    sun = down === 0 ? { x: W / 2, y: sea, r: full ? 1e5 : rise ? r : 0 } : { x: mixd(W / 2, face.x), y: mixd(H / 2, face.y), r: mixd(Math.hypot(W, H) * .62, face.r) };
    if (down > 0) $("disc").style.clipPath = `circle(${mixd(Math.hypot(W, H) * .62, face.r)}px at ${mixd(W / 2, face.x)}px ${mixd(H / 2, face.y)}px)`;
    else $("disc").style.clipPath = full ? "none" : `circle(${r}px at 50% ${sea}px)`;
    $("sky").style.clipPath = full ? "none" : `inset(0 0 ${H - sea}px 0)`;
    $("sunk").style.top = sea + "px"; $("sunk").style.transform = `scale(${r / 50})`;
    op("sunk", full ? 0 : ease(span(u, 3.5, 4.3)));
    const hush = 1 - ease(span(u, 8.15, 8.55));
    for (const id of ["ai", "act"]) op(id, hush);
    // Written and said by the reader's own scrolling, so it can't be passed by.
    ai.at(span(u, 5.45, 6.5));
    const said = ease(span(u, 6.35, 6.75));
    $("withlove").style.opacity = said * hush; $("withlove").style.transform = `translateY(${(1 - said) * .16}em)`;
    $("a3").classList.toggle("together", u > 6.4);
    op("disc", 1 - ease(span(u, 9.45, 9.9)));
    // The freed word travels into the sentence.
    const go = still ? (u > 5 ? 1 : 0) : ease(span(u, 4.95, 5.7)), a = $("act").style, q = Math.round(go * 24) / 24;
    a.transform = `translate(${land.x * go}px,${land.y * go}px) scale(${1 + (land.k - 1) * go})`;
    a.fontWeight = go ? 200 - 160 * q : ""; a.fontStretch = go ? 200 - 70 * q + "%" : "";
    op("dot", 1 - span(go, 0, .3));
    op("sheng2", 1 - ease(span(u, 4.8, 5.15)));
    op("meet", ease(span(u, 5.2, 5.6)) * hush);
    op("t2", ease(span(u, 5.6, 6.1)) * hush);
    op("end", ease(span(u, 6.8, 7.1)) * hush);
  }

  // --- the page after the opening --------------------------------------------
  let face = { x: 0, y: 0, r: 1 }, sun = { x: 0, y: 0, r: 0 };
  function portrait() {
    const c = $("face"), size = c.clientWidth, n = 150;
    face = { x: c.offsetLeft + size / 2, y: c.offsetTop + size / 2, r: size / 2 };
    if (c.width === n) return;
    c.width = c.height = n;
    const g = c.getContext("2d"), bytes = Uint8Array.from(atob(F.tones), (q) => q.charCodeAt(0));
    const pitch = F.radius / F.turns, sum = new Float32Array(n * n), hits = new Float32Array(n * n);
    for (let i = 0, th = 0; th < Math.PI * 2 * F.turns; i++) {
      const r = pitch * th / (Math.PI * 2), x = (r * Math.cos(th) / F.radius + 1) * n / 2, y = (r * Math.sin(th) / F.radius + 1) * n / 2;
      const b = bytes[i >> 1] || 0, tone = ((i & 1 ? b >> 4 : b) & 15) / 15;
      // Each sample is shared with its neighbours, so no grid cell is left empty.
      for (let a = -2; a <= 2; a++) for (let q = -2; q <= 2; q++) {
        const X = Math.floor(x) + a, Y = Math.floor(y) + q; if (X < 0 || Y < 0 || X >= n || Y >= n) continue;
        const w = Math.exp(-((X + .5 - x) ** 2 + (Y + .5 - y) ** 2) / .7); sum[Y * n + X] += tone * w; hits[Y * n + X] += w;
      }
      th += F.step / Math.max(r, 2);
    }
    const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], greys = [0, 104, 180, 255], img = g.createImageData(n, n);
    for (let k = 0; k < n * n; k++) {
      const X = k % n, Y = Math.floor(k / n); if (Math.hypot(X + .5 - n / 2, Y + .5 - n / 2) > n / 2 - .5) continue;
      const light = clamp(1.04 - (sum[k] / (hits[k] || 1)) * 1.12), v = greys[Math.min(3, Math.floor(light * 3 + (bayer[(Y & 3) * 4 + (X & 3)] + .5) / 16))];
      img.data.set([v, v, v, 255], k * 4);
    }
    g.putImageData(img, 0, 0);
  }
  const prices = [];
  // The price line: wild, then small, then nothing happening at all.
  document.querySelectorAll(".rule>svg").forEach((v) => {
    const a = +v.dataset.wild; let d = "", y = 50, seed = 7;
    const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    for (let x = 0; x <= 1000; x += 10) { y += (rnd() - .5) * 34 * a + (50 - y) * .06; d += (x ? "L" : "M") + x + " " + y.toFixed(1); }
    el("path", { d, fill: "none", stroke: "currentColor", "stroke-width": 1.6, "vector-effect": "non-scaling-stroke" }, v);
    prices.push(v);
  });
  // The sun again, emptied: one brush circle.
  const ringLine = (() => {
    const n = 120, a0 = -.9, outer = [], inner = [], mid = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, a = a0 + t * Math.PI * 1.9, w = (3.2 + 2.2 * Math.sin(t * 9) * (1 - t)) * (1 - t ** 3) + .3, R = 98 - t * 3;
      outer.push([(R + w) * Math.cos(a), (R + w) * Math.sin(a)]); inner.push([(R - w) * Math.cos(a), (R - w) * Math.sin(a)]); mid.push([R * Math.cos(a), R * Math.sin(a)]);
    }
    const line = (p) => p.map((q) => q.map((v) => v.toFixed(1)).join(" ")).join("L");
    const m = el("mask", { id: "rm", maskUnits: "userSpaceOnUse", x: -120, y: -120, width: 240, height: 240 }, $("ring"));
    const p = el("path", { d: "M" + line(mid), fill: "none", stroke: "#fff", "stroke-width": 16, pathLength: 1, "stroke-dasharray": "1 2", "stroke-dashoffset": 1 }, m);
    el("path", { d: "M" + line(outer) + "L" + line(inner.reverse()) + "Z", fill: "#ffffff", mask: "url(#rm)" }, $("ring"));
    return p;
  })();
  const zhi = brush($("zhiM"), "知", 1.5), xing = brush($("xingM"), "行", 2), jue = brush($("jueM"), "觉", 3.2), xiu = brush($("xiuM"), "修", 2);
  // Those in the flow are written as they come up the screen.
  const flow = [...document.querySelectorAll(".brush[data-char]")].map((host) => ({ host, mark: brush(host, host.dataset.char, 2) }));
  const glide = (m, want, dt, slow = 130) => { m.is = still ? want : (m.is ?? 0) + (want - (m.is ?? 0)) * (1 - Math.exp(-dt / slow)); m.at(Math.abs(want - m.is) < .012 ? want : m.is); };
  const fit = (e, width) => { e.style.fontSize = "100px"; const p = e.style.position; e.style.width = "max-content"; e.style.fontSize = 100 * width / e.offsetWidth + "px"; e.style.width = ""; };
  for (const id of ["ghost", "body"]) for (const l of $(id).querySelectorAll("span")) l.innerHTML = [...l.textContent].map((c) => `<i>${c}</i>`).join("");
  const outline = [...$("ghost").querySelectorAll("i")], flesh = [...$("body").querySelectorAll("i")];
  const quote = document.querySelector("blockquote");
  quote.innerHTML = quote.textContent.replace("—", "— ").split(" ").map((w) => `<span>${w}</span>`).join(" ").replace("—</span> ", "—</span>");
  let dice = 11;
  const roll = () => (dice = dice * 16807 % 2147483647) / 2147483647 * 2 - 1;
  const words = [...quote.children].map((e, k, all) => ({ e, dy: roll(), turn: roll(), heft: roll(), late: k / all.length, end: k >= all.length - 4 }));
  const steps = [...document.querySelectorAll("#pace span")], prints = [...document.querySelectorAll(".print")], verbs = [...document.querySelectorAll("#verbs>li")];
  let stride = 0, foot = 0, narrow = false;
  function settle() {
    narrow = innerWidth <= 600;
    fit($("kumma"), W * .94); fit($("chase"), W * .86); fit($("write"), W * .86); $("write").style.width = "max-content";
    fit($("ghost"), W * (narrow ? .88 : .94)); $("body").style.fontSize = $("ghost").style.fontSize;
    outline.forEach((e, k) => (flesh[k].style.width = e.getBoundingClientRect().width + "px"));
    // Broken over lines on a phone, one line across anywhere wider.
    steps.slice(0, 2).forEach((e) => (e.style.display = narrow ? "block" : ""));
    steps[2].style.display = narrow ? "block" : "";
    fit($("pace"), W * (narrow ? .84 : .94));
    const wide = $("xingM").clientHeight * xing.ratio;
    $("xingM").style.width = wide + "px"; foot = W * .05; stride = (W * .9 - wide) / 3;
    // Where each step left the ground: three going, two being pulled back.
    [0, 1, 2, 3, 2].forEach((at, k) => (prints[k].style.left = foot + at * stride + wide * .3 + "px"));
    for (const w of words) { w.e.style.width = w.e.style.fontWeight = w.e.style.transform = ""; w.q = -1; }
    for (const [w, x] of words.map((w) => [w, w.e.getBoundingClientRect().width])) w.e.style.width = Math.ceil(x * (w.end ? 1.12 : 1.03)) + "px";
    portrait();
  }
  const within = (id) => { const b = $(id).getBoundingClientRect(); return b.bottom < 0 || b.top > H ? null : still ? (b.top < H * .5 ? 1 : 0) : -b.top / (b.height - H); };
  let bodyAt = 0, xiuAt = 0, night = null;
  function rest(now, dt) {
    let p = within("zhi");
    if (p !== null) {
      glide(zhi, span(p, -.25, .12), dt);
      // The mind has it at once; the body follows, late, and keeps coming after you stop.
      const want = clamp((p - .08) / .72); bodyAt = still ? want : bodyAt + (want - bodyAt) * (1 - Math.exp(-dt / 520));
      flesh.forEach((e, k) => {
        const q = Math.round(ease(clamp(bodyAt * 1.7 - k / flesh.length * .7)) * 30) / 30;
        if (e.q !== q) { e.q = q; e.style.fontWeight = 10 + 190 * q; e.style.fontStretch = 100 + 100 * q + "%"; }
      });
    }
    p = within("xing");
    if (p !== null) {
      // Five steps, each one a push and a landing.
      const s = steps.map((_, k) => ease(span(p, .04 + k * .17, .16 + k * .17)));
      const x = s[0] + s[1] + s[2] - s[3] - s[4], air = Math.max(...s.map((v) => Math.sin(v * Math.PI)));
      const back = p > .53 ? -1 : 1;
      $("xingM").style.transform = `translate(${foot + x * stride}px,${-air * H * .025}px) rotate(${air * 5 * back}deg)`;
      xing.at(p < -.35 ? 0 : s[2] === 1 ? 1 : .3 + .7 * (s[0] + s[1] + s[2]) / 3);
      steps.forEach((e, k) => (e.style.opacity = clamp(s[k] * 2)));
      prints.forEach((e, k) => (e.style.opacity = clamp(s[k] * 3) * (k > 2 ? .9 : .4)));
    }
    // One part of the character for each practice met.
    if (within("xiu") !== null || xiuAt) {
      const met = verbs.filter((e) => e.getBoundingClientRect().top < H * .72).length / verbs.length;
      xiuAt = met; glide(xiu, xiu.rest(met), dt, 260);
      const m = $("map").getBoundingClientRect(), o = still ? 1 : ease(span(m.top, H, H * .35));
      $("map").style.clipPath = `inset(0 0 ${(1 - o) * 100}% 0)`;
    }
    p = within("quote"); night = null;
    if (p !== null) {
      if (still) p = .74;
      // A full stop grows into the night; the night closes to a line: the price.
      const r = 9 + (Math.min(W, H) * .42 - 9) * span(p, -.27, 0) ** 1.6 + Math.hypot(W, H) * span(p, 0, .1) ** 1.6, shut = ease(span(p, .87, .985)), top = $("quote").getBoundingClientRect(), y0 = clamp(top.top, 0, H) + Math.min(0, top.bottom - H);
      $("night").style.clipPath = shut ? `inset(${shut * (H / 2 - 1)}px 0)` : `circle(${r}px at 50% 50%)`;
      $("night").parentNode.style.background = shut ? "var(--white)" : "";
      night = { r, x: W / 2, y: y0 + H * .5, open: 30 > y0 + shut * H / 2 && 30 < y0 + H };
      const say = ease(span(p, .06, .14)) * (1 - ease(span(p, .81, .87)));
      quote.style.opacity = say; quote.nextElementSibling.style.opacity = say * ease(span(p, .6, .7));
      const loose = span(p, .1, .7);
      for (const w of words) {
        const t = ease(clamp(loose * 1.8 - w.late * .8)), k = w.end ? 1.15 : .3 + w.late * .8, q = Math.round(t * 24) / 24;
        w.e.style.transform = `translateY(${w.dy * t * k * .16}em) rotate(${w.turn * t * k * 4}deg) scale(${1 + (w.end ? .06 : 0) * t})`;
        if (w.q !== q) { w.q = q; w.e.style.fontWeight = Math.round(60 + w.heft * 50 * q); }
      }
    }
    // The price is drawn as it is read, and each reminder is quieter.
    for (const v of prices) { const b = v.getBoundingClientRect(); if (b.top < H * 1.1 && b.bottom > -H) v.style.clipPath = still ? "" : `inset(-60px ${(1 - span(b.top, H * .95, H * .4)) * 100}% -60px 0)`; }
    { const b = $("small").parentNode.getBoundingClientRect(); $("small").style.transform = `scale(${1 - .42 * (still ? 1 : ease(span(b.top, H * .8, H * .3)))})`; }
    p = within("juew");
    if (p !== null) {
      ringLine.setAttribute("stroke-dashoffset", 1 - ease(clamp((p + .1) / .55)));
      // Morning: the colour of the page comes back out of the circle.
      $("dawn").style.clipPath = `circle(${still ? 9999 : $("ring").clientWidth * .43 * ease(span(p, .12, .45)) + Math.hypot(W, H) * ease(span(p, .55, .95))}px at 50% ${$("ring").offsetTop || H * (narrow ? .46 : .51)}px)`;
      glide(jue, span(p, .15, .62), dt);
      op("rem", ease(clamp((p + .15) / .2))); op("aw", ease(clamp((p - .1) / .25)));
      op("qui", ease(clamp((p - .4) / .15))); op("i", 1 - .85 * ease(clamp((p - .6) / .25)));
      const v = Math.round((still ? .5 : .5 - .5 * Math.cos(now / 9000 * Math.PI * 2)) * 60);
      $("aw").style.fontWeight = 20 + v * 1.3; $("aw").style.fontStretch = 105 + v * .35 + "%";
    }
    // The verse comes down the screen a phrase at a time, right to left.
    { const b = $("verse").firstElementChild.getBoundingClientRect(), q = still ? 1 : span(b.top, H * .85, H * .22);
      if (b.top < H * 1.2 && b.bottom > -H) lines.forEach((e, k) => { const x = clamp(q * 4 - k); e.style.clipPath = x === 1 ? "" : `inset(-20px -60px ${(1 - x) * 100}% -60px)`; said[k].style.opacity = ease(clamp(x * 2 - 1)); }); }
    for (const { host, mark } of flow) { const b = host.getBoundingClientRect(); if (b.bottom > -H && b.top < H * 1.5) glide(mark, span(b.top, H * .95, H * .62), dt); }
  }

  const lines = [...$("verse").firstElementChild.children], said = [...$("verse").lastElementChild.children];
  let last = performance.now();
  function frame(now) {
    if (signal.aborted) return;
    const at = scrollY / H * PACE, to = still ? [0, 1.5, 2.8, 8.3, 10.9].filter((x) => x <= at + .7).pop() : at, dt = Math.min(250, now - last); last = now;
    const before = v;
    v = still ? to : v + (to - v) * (1 - Math.exp(-dt / 110));
    if (Math.abs(to - v) > 4) v = to;
    // However fast the reader goes, the first sentence and "with love" each get about a second.
    else if (!still && (v > 2.5 && v < 3.9 || v > 7.2 && v < 9.1) && to > v && scrollY < $("top").offsetHeight - H) v = Math.min(v, before + dt * .0014);
    u = tale(v);
    on("a1", u < 4.85); on("a3", u > 3.08 && u < 9.9); on("a2", u > 8.3);
    if (u < 4.85) one(now);
    if (u > 3.08 && u < 10.4) three(now);
    rest(now, dt);
    menu();
    requestAnimationFrame(frame);
  }
  // The index is one verse in four phrases; it shows the phrase being lived.
  // When the whole verse stands at the end, all four light together.
  const phrase = [0, 1, 1, 2, 2, 2, 3, 3];
  const cells = [...document.querySelectorAll("#index a")], parts = ["zhi", "xing", "xiu", "stop", "juew"].map($);
  let here = -1, all = false;
  function menu() {
    const k = parts.filter((e) => e.getBoundingClientRect().top < H * .5).length;
    const now = phrase[k ? 2 + k : u > 8.8 ? 2 : u > 4.4 ? 1 : 0];
    const v = $("verse").getBoundingClientRect(), whole = v.top < H * .55 && v.bottom > H * .3;
    if (whole !== all) { $("index").classList.toggle("whole", whole); all = whole; }
    if (now !== here) { cells.forEach((c, i) => (i === now ? c.setAttribute("aria-current", "true") : c.removeAttribute("aria-current"))); here = now; }
  }
  let was = 0;
  const start = () => { if (signal.aborted) return; measure(); settle(); weigh(.75); was = W; v = scrollY / H * PACE; u = tale(v); requestAnimationFrame(frame); };
  addEventListener("resize", () => { if ($("stage").clientWidth !== was || Math.abs($("stage").clientHeight - H) > 120) { measure(); settle(); was = W; } }, { signal });
  Promise.race([Promise.all([document.fonts.load("200 100px Film Sprat"), document.fonts.load("italic 20px Film Junicode"), document.fonts.load("900 20px Film Poster", "省")]), new Promise((r) => setTimeout(r, 2500))]).then(start);
  return () => {
    quitting.abort();
    root.innerHTML = asRead;
  };
}
