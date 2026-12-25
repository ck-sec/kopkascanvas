/* The seven lanes that run through the page. Every element with data-track gets one canvas with its piece of the track and
   the penguin at the front of it. How far the lanes have grown depends only on how far the page is scrolled.

     data-track="hero"    starts at the left like the picture on the first screen, S-curve, leaves on the right
     data-track="s"       comes in on the right, S-curve, leaves on the left
     data-track="merge"   the same, and the seven lanes become the one red one
     data-track="split"   the same, and the red one becomes seven lanes
     data-track="glide"   comes in on the right and glides down to the left, without the S
     data-track="end"     comes in on the right and stops: the penguin stands there and waves */
const LANES = ["#4d92df", "#319156", "#fe7400", "#ffce00", "#ffffff", "#ff6ea3", "#2d4bd7"], RED = "#e5232a";
const Track = (() => {
  const { sin, cos, PI, min, max, abs, exp } = Math, clamp = (v, a = 0, b = 1) => min(b, max(a, v)), mix = (a, b, t) => a + (b - a) * t;
  const soft = t => t * t * (3 - 2 * t), step = (a, b, v) => soft(clamp((v - a) / (b - a)));
  const calm = matchMedia("(prefers-reduced-motion: reduce)"), all = [];
  let raf = 0, last = 0, awake = 0;

  /* A path made of lines and bends. A bend turns a little slower at both ends, so the curve looks drawn and not constructed. */
  const bend = t => .55 * t + .45 * soft(t);
  function walk(x, y, a, parts) {
    const P = [{ x, y, a, s: 0 }]; let s = 0;
    for (const [len, turn] of parts) {
      if (len <= 0) continue;
      const n = Math.ceil(len / (turn ? 5 : 24)), d = len / n, a0 = a;
      for (let i = 0; i < n; i++) { const m = a0 + turn * bend((i + .5) / n); x += cos(m) * d; y += sin(m) * d; s += d; a = a0 + turn * bend((i + 1) / n); P.push({ x, y, a, s }); }
    }
    return P;
  }
  /* Out of a straight line, round a bend, straight on, back round the other bend. Fits the wanted height and width. */
  function curve(R, H, wide) {
    const make = turn => { const B = R * turn, b = walk(0, 0, 0, [[B, turn]]).at(-1), L = max(0, (H - 2 * b.y) / sin(turn)); return [[B, turn], [L, 0], [B, -turn]]; };
    const box = p => { const w = walk(0, 0, 0, p), xs = w.map(q => q.x); return { lo: min(...xs), hi: max(...xs), end: w.at(-1) }; };
    let best = null; for (let d = 100; d < 173; d += 2) { const p = make(d * PI / 180), b = box(p), off = abs(b.hi - b.lo - wide); if (!best || off < best.off) best = { p, b, off }; }
    return best;
  }

  class Piece {
    constructor(el) {
      this.el = el; this.kind = el.dataset.track; this.c = document.createElement("canvas"); this.c.setAttribute("aria-hidden", "true"); this.pit = document.createElement("div"); this.pit.className = "pen"; el.append(this.c, this.pit);
      this.s = 0; this.phase = 0; this.pace = 0; this.t0 = 0; this.build();
    }
    build() {
      const r = this.el.getBoundingClientRect(), W = this.W = Math.round(r.width), H = this.H = Math.round(r.height), k = this.kind, small = W < 700;
      if (!W || !H) return;
      const lane = this.lane = k === "hero" ? clamp(min(H / 30, W / 19), 10, 32) : k === "glide" || k === "end" ? (small ? 15 : clamp(W / 66, 17, 23)) : min(H / 30.5, small ? 16 : 24), gap = this.gap = max(2, lane * .17), wide = 7 * lane + 6 * gap, hw = this.hw = wide / 2;
      this.size = (k === "hero" ? 1.34 : 1.42) * wide;
      const top = hw + 4, foot = this.size * .07, R = hw * (k === "hero" ? 1.18 : 1.2) + 4, out = this.size * .9;
      let P;
      if (k === "hero") {
        const x0 = this.x0 = small ? 50 : W * .083, run = H - top - hw - foot, far = small ? W - x0 * .3 - wide - 8 : W * .33 - wide, c = curve(R, run, far);
        const edge = (small ? W - 10 : W * .655) - hw, xa = edge - c.b.hi;
        P = walk(x0, top, 0, [[xa - x0, 0], ...c.p, [max(20, W + out - (xa + c.b.end.x)), 0]]);
        this.rest = P.findIndex(q => q.s > 0 && q.x >= (small ? W - this.size * .7 : min(W * .855, W - this.size * .66)) && q.s > (xa - x0) + c.p[0][0] + c.p[1][0]); if (this.rest < 0) this.rest = P.length - 1; this.rest = P[this.rest].s;
      } else if (k === "glide" || k === "end") {
        const turn = 62 * PI / 180, B = R * 1.15 * turn, b = walk(0, 0, 0, [[B, turn]]).at(-1), drop = H - top - hw - foot, L = max(0, (drop - 2 * b.y) / sin(turn)), w = 2 * b.x + L * cos(turn), x1 = W * (small ? .5 : .58) + w / 2;
        const stop = k === "end" ? W * (small ? .42 : .4) : -out; P = walk(W + out, top, PI, [[W + out - x1, 0], [B, -turn], [L, 0], [B, turn], [max(10, x1 - w - stop), 0]]);
      } else {
        const c = curve(R, H - top - hw - foot, small ? W - wide - 14 : W * .5), xa = W / 2 + (c.b.hi + c.b.lo) / 2; // mirrored: x runs to the left
        P = walk(W + out, top, PI, [[W + out - xa, 0], ...c.p.map(([l, t]) => [l, -t]), [max(20, xa - c.b.end.x + out), 0]]);
      }
      this.P = P; this.len = P.at(-1).s; if (!this.rest) this.rest = this.len;
      /* The two edges of every lane at every point of the path */
      const items = dayOrder().map(i => LANES[i]); if (k === "merge" || k === "split") items.splice(4, 0, RED); this.items = items;
      this.E = items.map(() => new Float32Array(P.length * 4));
      P.forEach((q, j) => {
        const u = q.s / this.len, one = k === "merge" ? step(.3, .74, u) : k === "split" ? 1 - step(.26, .7, u) : 0, thin = k === "hero" ? 1 - .12 * step(.12, .42, u) : 1;
        const w = items.map(c => (c === RED ? one * lane * 5.2 : lane * (1 - one)) * thin), g = gap * (1 - one) * thin; let off = -(w.reduce((a, b) => a + b, 0) + g * (items.length - 1)) / 2; const nx = -sin(q.a), ny = cos(q.a);
        w.forEach((v, i) => { this.E[i].set([q.x + nx * off, q.y + ny * off, q.x + nx * (off + v), q.y + ny * (off + v)], j * 4); off += v + g; });
      });
      const d = this.d = min(devicePixelRatio || 1, 2); this.c.width = W * d; this.c.height = H * d; this.c.style.width = W + "px"; this.c.style.height = H + "px";
      if (!this.pen || abs(this.pen.size0 - this.size) > 6) { this.pit.textContent = ""; this.pen = Penguin(this.pit, { size: this.size }); this.pen.size0 = this.size; this.pen.svg.style.transformOrigin = `${this.pen.x}px ${this.pen.y}px`; }
      this.top = r.top + scrollY; this.drawn = -1; if (calm.matches) this.s = this.goal(); this.draw(0);
    }
    goal() { // where the front should be for the current scroll position
      const vh = innerHeight, still = calm.matches;
      if (this.kind === "hero") { const t = clamp((scrollY - 10) / (this.H * .5)); return still ? this.rest : mix(this.rest, this.len, soft(t)); }
      if (still) return this.kind === "end" ? this.len : this.len * .5;
      return this.len * clamp((scrollY + vh * .78 - this.top) / (this.H + vh * .08)); // high enough to stay above the menu at the bottom
    }
    at(s) { const P = this.P; let a = 0, b = P.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (P[m].s <= s) a = m; else b = m; } const t = clamp((s - P[a].s) / (P[b].s - P[a].s || 1)); return { j: a, t, s, x: mix(P[a].x, P[b].x, t), y: mix(P[a].y, P[b].y, t), a: mix(P[a].a, P[b].a, t) }; }
    draw(now) {
      const stand = calm.matches ? 1 : this.stand || 0, q = this.at(this.s), back = this.at(max(0, this.s - this.size * .16)), g = this.c.getContext("2d"), full = this.s >= this.len - 1 || calm.matches, n = full ? this.P.length - 1 : back.j, steepness = step(.16, .6, abs(Math.atan2(sin(q.a), abs(cos(q.a))))) * (1 - stand);
      const key = full ? 1e9 : this.s, tips = full ? 0 : steepness; if (key !== this.drawn || tips !== this.tips) {
        /* Only the stretch between the old and the new front is cleared and drawn again. The rest of the lanes stays as it is. */
        const all = this.drawn < 0, was = min(this.drawn, this.len), a = this.at(max(0, min(was, this.s) - this.size * .62 - 30)).j, b = min(this.P.length - 1, this.at(min(this.len, full ? this.len : max(was, this.s))).j + 1), d = this.d; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
        for (const e of [this.E[0], this.E.at(-1)]) for (let j = a; j <= b; j++) for (const k of [0, 2]) { const x = e[j * 4 + k], y = e[j * 4 + k + 1]; x0 = min(x0, x); x1 = max(x1, x); y0 = min(y0, y); y1 = max(y1, y); }
        const r = all ? [0, 0, this.c.width, this.c.height] : [Math.floor(x0 * d) - 2, Math.floor(y0 * d) - 2, Math.ceil((x1 - x0) * d) + 5, Math.ceil((y1 - y0) * d) + 5];
        this.drawn = key; this.tips = tips; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.beginPath(); g.rect(...r); g.clip(); g.clearRect(...r); g.setTransform(d, 0, 0, d, 0, 0);
        const mid = (this.items.length - 1) / 2;
        this.items.forEach((c, i) => {
          const e = this.E[i], tip = full || !steepness ? back : this.at(max(0, back.s - this.size * .42 * steepness * (abs(i - mid) / mid) ** 1.6)), m = full ? n : tip.j;
          g.fillStyle = c; g.beginPath(); g.moveTo(e[0], e[1]); for (let j = 1; j <= m; j++) g.lineTo(e[j * 4], e[j * 4 + 1]);
          if (!full) { const f = [0, 1, 2, 3].map(k => mix(e[m * 4 + k], e[min(m + 1, this.P.length - 1) * 4 + k], tip.t)); g.lineTo(f[0], f[1]); g.lineTo(f[2], f[3]); }
          for (let j = m; j >= 0; j--) g.lineTo(e[j * 4 + 2], e[j * 4 + 3]); g.fill();
        }); g.restore();
      }
      const c = cos(q.a), dir = clamp(c * 6, -1, 1), raw = Math.atan2(sin(q.a), abs(c)), tilt = clamp(raw, -1.2, 1.2) * (1 - .88 * stand) * (dir < 0 ? -1 : 1), steep = step(.16, .6, abs(raw)) * (1 - stand), // when the page stands still, he gets up
        off = this.hw * 1.05, X = q.x - sin(tilt) * off, Y = q.y + cos(tilt) * off;
      const quick = clamp(this.pace / 260), idle = now / 1000, hero = this.kind === "hero", jog = hero && now && now - this.t0 < 9000 ? 1 : 0, go = max(quick, calm.matches && !hero ? 1 : 0, hero ? jog : 0), blink = idle % 4.3 > 4.15 ? 1 : 0;
      const wave = this.kind === "end" && this.s > this.len - 3 ? 1 : 0; this.waved = mix(this.waved || 0, wave, .12); this.goes = mix(this.goes ?? go, hero && calm.matches ? 1 : go, .14);
      this.pen.draw({ dir, run: this.goes, phase: wave ? idle * .9 % 1 : this.phase % 1, slide: steep, wave: this.waved, blink, look: [quick > .1 ? .3 : sin(idle * .7) * .5, steep * .3], wind: max(.35 + .65 * this.goes, steep), t: idle, squash: 1 + .02 * sin(idle * 2.2) * (1 - this.goes) });
      this.pen.svg.style.transform = `translate(${X - this.pen.x}px, ${Y - this.pen.y}px) rotate(${tilt * 57.2958}deg)`;
    }
    tick(now, dt) {
      const vh = innerHeight, y = this.top - scrollY; if (y > vh * 1.1 || y + this.H < -vh * .25) { if (y > vh) this.s = 0; else if (this.s !== this.len) { this.s = this.len; this.draw(now); } return false; }
      if (!this.t0) this.t0 = now;
      let want = this.goal(); const hero = this.kind === "hero", intro = hero && now - this.t0 < 2300; const before = this.s;
      if (intro && scrollY < 20) this.s = this.rest * soft(clamp((now - this.t0) / 2100)); else this.s += (want - this.s) * (1 - exp(-dt / 110));
      if (abs(want - this.s) < .4 && !intro) this.s = want;
      const v = abs(this.s - before) / max(dt, 1) * 1000; this.pace = mix(this.pace, v, .25); const rests = this.pace < 14; this.stand = mix(this.stand || 0, rests ? 1 : 0, rests ? .07 : .3); if (abs(this.stand - (rests ? 1 : 0)) < .01) this.stand = rests ? 1 : 0; const jog = hero && !intro && now - this.t0 < 9000 && v < 20;
      this.phase += (this.s - before) / this.pen.stride * (1) + (jog ? dt / 1000 * 1.25 : 0); if (this.phase < 0) this.phase += 1e4;
      this.draw(now); return true;
    }
  }
  function loop(now) { const dt = min(50, now - last || 16); last = now; let on = false; for (const p of all) on = p.tick(now, dt) || on; raf = on && !document.hidden && (now - awake < 14000 || now / 1000 % 4.3 > 4) ? requestAnimationFrame(loop) : 0; } // after a while without scrolling he stands still, that saves battery
  const wake = () => { awake = performance.now(); if (!raf && !calm.matches) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  const place = () => { for (const p of all) p.top = p.el.getBoundingClientRect().top + scrollY; };
  const redo = () => { place(); for (const p of all) { const r = p.el.getBoundingClientRect(); if (Math.round(r.width) !== p.W || abs(Math.round(r.height) - p.H) > 1) p.build(); } wake(); };
  return {
    start() { document.querySelectorAll("[data-track]").forEach(el => all.push(new Piece(el))); addEventListener("scroll", wake, { passive: true }); addEventListener("resize", redo); document.addEventListener("visibilitychange", () => { if (!document.hidden) wake(); }); calm.addEventListener("change", () => all.forEach(p => p.build())); const size = new ResizeObserver(redo); size.observe(document.body); all.forEach(p => size.observe(p.el)); wake(); },
    all, calm, wake, place
  };
})();
