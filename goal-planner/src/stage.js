/* The world around the box: landscape, snowflakes, the scarf at the edge and the penguin. The screen code only says which
   scene is on and what happens in it:

     Stage.show("fish", { bucket: [...] }, 1)      he walks on to the next place (1) or back (-1) and does that there
     Stage.set({ bucket: [...] })                  changes something in the scene that is on
     Stage.play("pull", 1500, { colour }, 0)       lets a value run from 0 to 1 once, then leaves it at the last number
     Stage.scarf([...colours])
     Stage.sun("#ffce00", .8, true)                a big winter sun behind him: colour, how high, with rays
     Stage.layout("normal" | "wide" | "poster", h) where the box is and how high it has to be (0 = as high as possible);
                                                   writes --bx --by --bw --bh for the styles */
const LANES = ["#4d92df", "#319156", "#fe7400", "#ffce00", "#ffffff", "#ff6ea3", "#2d4bd7"], RED = "#e5232a";
const Stage = (() => {
  const { sin, cos, PI, min, max, abs, round } = Math, $ = s => document.querySelector(s), clamp = (v, a = 0, b = 1) => min(b, max(a, v)), mix = (a, b, w) => a + (b - a) * w;
  const soft = u => { u = clamp(u); return u * u * (3 - 2 * u); }, out = u => 1 - (1 - clamp(u)) ** 3;
  const calm = matchMedia("(prefers-reduced-motion: reduce)"), WALK = 1000;
  /* How far each scene reaches to the left and right of him, in his units */
  const REACH = { wave: [-290, 400], fish: [-345, 590], flag: [-300, 640], read: [-290, 340], scope: [-310, 500], clock: [-290, 570], mug: [-290, 480], stack: [-300, 730], knit: [-430, 330], trophy: [-420, 420], slip: [-300, 420], sleep: [-330, 460], juggle: [-460, 520], robot: [-290, 660], skill: [-290, 660], draw: [-320, 780], phone: [-290, 480], chest: [-300, 340] };
  /* What he holds or wears is only there while he is. The things on the ground stay. */
  const HAND = ["rod", "bobber", "scope", "mug", "cover", "book", "needles", "trophy", "cap", "zzz", "phone", "bubble", "skill", "pencil"], hold = (s, on) => { if (s.hands) s.hands.forEach(n => { n.style.opacity = on ? "" : 0; }); };
  const TALL = { trophy: 1130, juggle: 1010, flag: 960, sleep: 620, draw: 560 };
  let land, scarf, runner, hung = "", geo = {}, kind = "poster", need = 0, cur = null, old = null, cam = 0, from = 0, goal = 0, t0 = 0, way = 0, state = {}, was = {}, tweens = {}, shown = 0, dir = 1, start = null;

  /* ---------- where everything is ---------- */
  function layout(k = kind, high = need) {
    kind = k; need = high; const W = innerWidth, H = innerHeight, side = W >= 1000 && W > H * .9 || W >= 640 && W > H * 1.25, low = H < 560, slim = H < 700, tight = +document.documentElement.dataset.tight || 0, tab = !side && W >= 640 && H >= 860, css = (n, v) => document.documentElement.style.setProperty(n, round(v) + "px"), free = k === "poster" && Stage.free ? (side ? (low ? 0 : H < 650 ? 1 : H < 860 ? 2 : 3) : tab ? 3 : H < 600 ? 0 : H < 740 ? 1 : W < 342 ? 2 : 3) : ""; /* how much of the downloads fits on the first page */ let x, y, w, h, zone, ground, size;
    if (side) {
      const bar = low ? 52 : slim ? 72 : 84, foot = low ? 16 : slim ? 22 : clamp(H * .05, 30, 60), left = low ? 18 : clamp(W * .1, 116, 196), room = H - bar - foot;
      if (k === "poster") { w = low && free === 0 ? clamp(W * .44, 330, 372) : clamp(W * .31, low ? 330 : 380, 470); h = low ? 228 : free ? [0, 342, H < 800 ? 390 : 440, 520][free] : clamp(H * .39, 326, 362); x = low ? 18 : clamp(W * .05, 48, 110); y = H - foot - h; }
      else if (k === "wide") { x = left; w = min(1240, W - left - clamp(W * .18, low ? 120 : 176, 350)); h = min(room, need ? 860 : 780); }
      else { x = left; w = low ? clamp(W * .58, 380, 620) : clamp(W * .47, 560, 760); h = min(room, need ? 820 : 690); }
      if (k !== "poster") { y = bar + (room + h) / 2; if (need) h = clamp(need, 200, h); y -= h; } // the lower edge stays where it is, so the buttons don't move
      ground = H - (low ? 34 : clamp(H * .11, 66, 120)); zone = [x + w + 14, W - 14]; size = clamp(H * .34, 130, 380);
    } else {
      const bar = tab ? 84 : 58, safe = tab ? 30 : 10, scene = tab ? clamp(H * .2, 170, 300) : k === "wide" ? clamp(H - 700, 88, 170) : clamp(H - 610, 112, 270);
      w = tab ? clamp(W * .8, 560, 840) : min(W - 20, 660); x = (W - w) / 2; h = k === "poster" ? (free === "" ? (tab ? 300 : 262) : tab ? 444 : [276, 332, 382, 404][free]) : H - bar - scene - safe; if (need && k !== "poster") h = clamp(need, 200, k === "wide" ? h : H - bar - safe - (tab ? clamp(H * .16, 150, 230) : (tight > 1 ? clamp(H - 726, 82, 118) : clamp(H - 690, 96, 154)))); // he makes room for long texts
      y = H - safe - h; ground = y - (tab ? 36 : 25); zone = tab ? [W * .1, W * .94] : [64, W - 14]; size = min((y - bar - 14) * .74, tab ? 460 : 300);
    }
    geo = { W, H, side, low, tab, free, big: side || tab, x, y, w, h, zone, ground, size, k, land: side ? max(.62, H / 900) : tab ? .92 : .6 };
    document.documentElement.dataset.free = free; css("--bx", x); css("--by", y); css("--bw", w); css("--bh", h); css("--vw", W); css("--vh", H); css("--ground", ground);
    document.documentElement.dataset.side = geo.big ? "1" : ""; document.documentElement.dataset.tab = tab ? "1" : ""; document.documentElement.dataset.low = low && side ? "1" : ""; document.documentElement.dataset.mid = side && !low && H < 800 ? "1" : "";
    if (scarf) { const sw = side ? (low ? 0 : clamp(W * .058, 66, 104)) : tab ? 48 : 34, sx = side ? clamp(W * .1, 116, 196) / 2 : tab ? x / 2 - 2 : 33, long = side ? H * .72 : max(60, y - 40), key = [sw, sx, W, H].join(); if (hung !== key) { hung = key; scarf.size({ x: sx, w: sw || 1, h: H, max: long, calm: calm.matches }); $("#scarf").hidden = !sw; } else scarf.max(long); }
    shine(); return geo;
  }
  /* The sun stands behind the ice, above the sea. It gets its colour and its height from the step. */
  let glow = null;
  function shine() {
    if (!glow) return; const { W, H, side, land: k, ground, zone: z } = geo, sea = ground - 128 * k, top = geo.big ? 84 : 54, poster = kind === "poster", s = $("#sun").style; let up = glow.up, r = side ? min((z[1] - z[0]) * .42, (sea - top) * .52, 320) : min(W * .31, (sea - top) * .54, 290), x = (z[0] + z[1]) / 2 + (glow.up - .8) * r * .5 * (side ? 1 : 1.6);
    if (poster) { r = side ? min(H * .2, W * .13) : W * .165; x = W * (side ? .872 : .27); } else if (!side && r < 24) r = 0; else if (!side && r < geo.size * .56) { x += W * .25; r *= .76; up = 1.4; } // in a narrow strip it stands next to him and higher, on small phones it stays away
    const y = sea - r * up; s.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${(r / 200).toFixed(3)})`; s.setProperty("--sun", glow.c); $("#sun").classList.toggle("rays", !!glow.rays);
  }
  const sun = (c, up = .8, rays = false) => { glow = { c, up, rays }; shine(); };
  function spot(name, tall) { tall = tall || TALL[name] || 720; // size and place of a scene, so that everything he uses fits into the free space
    const [l, r] = REACH[name] || [-300, 400], z = geo.zone, room = z[1] - z[0], top = geo.side ? 90 : geo.tab ? 84 : 58, k = min(geo.size / 675, room * .98 / (r - l), (geo.ground - top) / tall); return { size: 675 * k, x: (z[0] + z[1]) / 2 - k * (l + r) / 2, y: geo.ground, k };
  }
  /* Moves a scene that is already on to where it belongs in the layout of now. */
  const put = (s, p, smooth) => { const k = p.size / s.size; Object.assign(s, { x1: p.x, y1: p.y, k1: k }); s.base = `translate(${(p.x - s.x * k).toFixed(1)}px,${(p.y - s.y * k).toFixed(1)}px) scale(${k.toFixed(4)})`; s.host.style.transition = smooth && !calm.matches ? "transform .6s cubic-bezier(.4,0,.2,1)" : ""; s.host.style.transform = s.base; };
  let later = 0; const settle = tall => { if (!cur || cur.lanes || way) return; put(cur, spot(cur.name, tall), true); if (land.ground === geo.ground) return; const l = $("#land"); if (calm.matches) return lay(); void l.offsetWidth; l.style.transition = "transform .6s cubic-bezier(.4,0,.2,1)"; l.style.transform = `translateY(${geo.ground - land.ground}px)`; clearTimeout(later); later = setTimeout(() => { if (!way) lay(); }, 640); };
  const lay = (ground = geo.ground) => { clearTimeout(later); $("#land").style.transition = ""; land.ground = ground; $("#land").style.transform = ""; land.size(geo.W, geo.H, { scale: geo.land, ground }); };
  function resize() {
    lay();
    if (cur && cur.lanes) { cur.host.remove(); cur = Intro(state.names); cur.t0 = -1e5; } else if (cur) { const p = state, n = cur.name; cur.host.remove(); cur = make(n); state = p; }
    if (old) { old.host.remove(); old = null; } way = 0; runner.svg.style.display = "none"; if (cur) { cur.pen.show(true); hold(cur, true); } paint(performance.now() / 1000);
  }

  /* ---------- the first picture: seven lanes, once ---------- */
  const bend = t => .55 * t + .45 * soft(t);
  function walk(x, y, a, parts) { // a path made of lines and bends
    const P = [{ x, y, a, s: 0 }]; let s = 0;
    for (const [len, turn] of parts) { if (len <= 0) continue; const n = Math.ceil(len / (turn ? 5 : 24)), d = len / n, a0 = a;
      for (let i = 0; i < n; i++) { const m = a0 + turn * bend((i + .5) / n); x += cos(m) * d; y += sin(m) * d; s += d; a = a0 + turn * bend((i + 1) / n); P.push({ x, y, a, s }); } }
    return P; }
  function curve(R, H, wide) { // out of a straight line, round a bend, back round the other one. Fits height and width
    const make = turn => { const B = R * turn, b = walk(0, 0, 0, [[B, turn]]).at(-1), L = max(0, (H - 2 * b.y) / sin(turn)); return [[B, turn], [L, 0], [B, -turn]]; }, box = p => { const w = walk(0, 0, 0, p), xs = w.map(q => q.x); return { lo: min(...xs), hi: max(...xs), end: w.at(-1) }; };
    let best = null; for (let d = 100; d < 173; d += 2) { const p = make(d * PI / 180), b = box(p), off = abs(b.hi - b.lo - wide); if (!best || off < best.off) best = { p, b, off }; } return best; }
  function Intro(names = []) {
    const { W, H, side, ground, free, x: bx, w: bw, y: by } = geo, host = document.createElement("div"), cv = document.createElement("canvas"); host.className = "scene"; host.append(cv); $("#pen").append(host);
    const small = !side, top0 = small ? round(W * (free < 2 && free !== "" ? .23 : .3)) + 14 : H * .045, lane = small ? clamp(min((ground - top0) / 24, (ground - top0 - 54) / 22.2, W / 26), 6, geo.tab ? 27 : 18) : clamp(min(H / 31, W / 56), 9, 32), gap = max(2, lane * .16), wide = 7 * lane + 6 * gap, hw = wide / 2, foot = lane * .5;
    const x0 = small ? (geo.tab ? 74 : 50) : bx + clamp(W * .036, 40, 62), y0 = top0 + hw, y1 = ground + foot - hw, R = hw * 1.18 + 4, edge = (small ? W - 12 : W * .74) - hw, left = small ? 12 + hw : bx + bw + 26 + hw, c = curve(R, y1 - y0, max(20, edge - left)), rest = small ? W - lane * 5.4 : W * .885, xa = min(edge - c.b.hi, rest - 20 - c.b.end.x);
    const P = walk(x0, y0, 0, [[xa - x0, 0], ...c.p, [max(20, rest - (xa + c.b.end.x)), 0]]), len = P.at(-1).s, d = min(devicePixelRatio || 1, 2), g = cv.getContext("2d"), order = dayOrder(); cv.width = W * d; cv.height = H * d; cv.style.cssText = `width:${W}px;height:${H}px`; g.scale(d, d);
    const E = LANES.map((_, i) => { const a = -hw + i * (lane + gap), b = a + lane; return P.map(q => [q.x - sin(q.a) * a, q.y + cos(q.a) * a, q.x - sin(q.a) * b, q.y + cos(q.a) * b]); });
    const at = s => { let i = 0; while (i < P.length - 2 && P[i + 1].s < s) i++; const a = P[i], b = P[i + 1], u = clamp((s - a.s) / (b.s - a.s)); return { i, x: mix(a.x, b.x, u), y: mix(a.y, b.y, u), a: mix(a.a, b.a, u) }; };
    const size = wide * (small ? 1.5 : 1.42), pen = Penguin(host, { size }), me = { host, pen, name: "hello", lanes: true, t0: 0, base: "", x1: rest, y1: ground, k1: 1, x: rest, y: ground, size };
    pen.svg.style.transformOrigin = `${pen.x}px ${pen.y}px`; let drawn = -1;
    const tag = document.createElement("div"); tag.className = "days"; host.append(tag); const f = small ? min(max(11, lane * .8), lane + gap) : lane * .8;
    tag.innerHTML = order.map((k, i) => `<b style="top:${(y0 - hw + i * (lane + gap)).toFixed(1)}px;width:${x0 - 9}px;font-size:${f}px;line-height:${lane}px">${DAY[k]}</b>`).join("") + [0, 1, 2, 3, 4, 5, 6].map(i => `<i${order[i] % 5 === 1 ? ' class="w"' : ""} style="top:${(y0 - hw + i * (lane + gap)).toFixed(1)}px;left:${x0 + lane * (small ? .5 : .8)}px;font-size:${max(min(8, lane), lane * .78).toFixed(1)}px;line-height:${lane}px;--i:${i}">${names[order[i]] || ""}</i>`).join("");
    me.draw = (t, s) => {
      if (!me.t0) me.t0 = t; const u = calm.matches ? 9 : t - me.t0, k = u / 2.1, head = len * (k >= 1 ? 1 : k < .1 ? k * k * 5 * .9 : clamp(.045 + (k - .1) * 1.0611)), tail = s.tail ? len * soft(s.tail) : 0, q = at(head), stand = soft((u - 1.95) / .45);
      if (head !== drawn || tail) { drawn = tail ? -1 : head; g.clearRect(0, 0, W, H); const a = at(tail).i; E.forEach((e, i) => { g.beginPath(); g.moveTo(e[a][0], e[a][1]); for (let j = a + 1; j <= q.i; j++) g.lineTo(e[j][0], e[j][1]); const o = -hw + i * (lane + gap), n = [-sin(q.a), cos(q.a)]; g.lineTo(q.x + n[0] * o, q.y + n[1] * o); g.lineTo(q.x + n[0] * (o + lane), q.y + n[1] * (o + lane)); for (let j = q.i; j >= a; j--) g.lineTo(e[j][2], e[j][3]); g.closePath(); g.fillStyle = LANES[order[i]]; g.fill(); }); }
      const lift = hw - foot, turn = q.a * 180 / PI * (1 - stand), px = q.x - sin(q.a) * (hw * .15) * (1 - stand), py = mix(q.y + cos(q.a) * lift * .9, ground, stand), flip = cos(q.a) < 0 ? -1 : 1;
      pen.draw({ slide: 1 - stand, wave: soft((u - 2.5) / .3) * (1 - soft((u - 5.2) / .5)), phase: u * 1.2, wind: mix(1, .15, stand), joy: stand > .5 && u < 3.6 ? 1 : 0, talk: u > 2.4 && u < 5 ? .5 + .3 * sin(u * 8) : 0, blink: (u % 3.9) < .15 && u > 5 ? 1 : 0, t });
      pen.svg.style.transform = `translate(${(px - pen.x).toFixed(1)}px,${(py - pen.y).toFixed(1)}px) rotate(${turn.toFixed(1)}deg)` + (flip < 0 && stand < .5 ? " scale(1,-1)" : ""); tag.classList.toggle("on", u > .35 && !tail); return u < 2.6 || tail > 0;
    };
    return me;
  }

  /* ---------- scenes ---------- */
  function make(name) { const p = spot(name), k = geo.k, host = document.createElement("div"); host.className = "scene"; $("#pen").append(host); const s = Scene(host, name, { size: p.size }); s.pen.svg.style.transform = `translate(${(p.x - s.pen.x).toFixed(1)}px,${(p.y - s.pen.y).toFixed(1)}px)`; const hands = [...host.querySelectorAll("[data-thing], .hand")].filter(n => name === "juggle" || n.matches(".hand") || HAND.includes(n.dataset.thing)); return { host, name, k, base: "", x1: p.x, y1: p.y, k1: 1, pen: s.pen, hands, x: p.x, y: p.y, size: p.size, draw: (t, o) => { s.draw(t, o); return false; } }; }
  function show(name, params = {}, d = 1) {
    if (cur && cur.name === name) { state = { ...params }; tweens = {}; settle(); if (calm.matches) paint(performance.now() / 1000); return; }
    if (old) old.host.remove(); old = cur; cur = name === "hello" ? Intro(params.names) : make(name); was = state; state = { ...params }; tweens = {}; dir = d;
    if (!old || calm.matches) { if (old) old.host.remove(); old = null; if (land.ground !== geo.ground) lay(); paint(performance.now() / 1000); return; }
    clearTimeout(later); $("#land").style.transition = old.host.style.transition = ""; start = { x: old.x1, y: old.y1, size: old.size * old.k1 }; from = way ? cam : goal; goal = from + d * max(geo.W * (geo.side ? .72 : 1.05), 460); way = 1; t0 = performance.now(); old.pen.show(false); cur.pen.show(false); hold(old, false); hold(cur, false); runner.svg.style.display = ""; cur.host.style.transform = `translateX(${d * 3000}px)`;
  }
  const set = p => { Object.assign(state, p); if (calm.matches) paint(performance.now() / 1000); };
  const play = (key, ms, p = {}, end = 1, then) => { Object.assign(state, p); if (calm.matches) { state[key] = end; paint(performance.now() / 1000); if (then) then(); return; } tweens[key] = { t0: performance.now() + (way ? max(0, WALK - (performance.now() - t0)) : 0), ms, end, then }; state[key] = 0; };

  function paint(t) {
    const ms = t * 1000; let busy = false;
    for (const k in tweens) { const w = tweens[k], u = clamp((ms - w.t0) / w.ms); state[k] = u; busy = true; if (u >= 1) { state[k] = w.end; delete tweens[k]; if (w.then) w.then(); } }
    if (way) { busy = true;
      const u = clamp((ms - t0) / WALK), e = u < .5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u); cam = mix(from, goal, e); land.to(cam);
      const level = mix(start.y, cur.y, e), rise = y => (level - y).toFixed(1); $("#land").style.transform = `translateY(${rise(land.ground)}px)`;
      if (old) { old.host.style.transform = `translate(${(from - cam).toFixed(1)}px,${rise(start.y)}px) ${old.base}`; old.draw(t, old.lanes ? { tail: u * 1.25 } : was); } cur.host.style.transform = `translate(${(goal - cam).toFixed(1)}px,${rise(cur.y)}px)`;
      const k = mix(start.size, cur.size, soft(u)) / 300, x = mix(start.x, cur.x, soft(u)), y = level, pace = soft(min(u * 6, (1 - u) * 5)); runner.draw({ run: pace, phase: (cam - from) / (runner.stride * k) * dir * .8, dir, wind: pace, t, blink: 0 }); runner.svg.style.transform = `translate(${(x - runner.x).toFixed(1)}px,${(y - runner.y).toFixed(1)}px) scale(${k.toFixed(3)})`;
      if (u >= 1) { way = 0; if (old) old.host.remove(); old = null; cur.pen.show(true); hold(cur, true); runner.svg.style.display = "none"; cur.host.style.transform = cur.base; if (land.ground !== cur.y) lay(cur.y); if (cur.y !== geo.ground) settle(); }
    }
    if (cur && cur.draw(t, state)) busy = true; if (scarf) scarf.draw(t); return busy;
  }
  function loop(ms) { requestAnimationFrame(loop); if (calm.matches || (!paint.busy && ms - shown < 31)) return; shown = ms; paint.busy = paint(ms / 1000); }

  function flakes() { const box = $("#snow"), n = geo.side ? 18 : 10; box.innerHTML = Array.from({ length: n }, (_, i) => { const r = 5 + (i * 7 % 11), s = 15 + (i * 5 % 13); return `<svg viewBox="-60 -60 120 120" width="${r * 2.2}" height="${r * 2.2}" style="left:${(i * 61.8) % 100}%;--y:${(i * 37.3 + 9) % 96};--s:${s}s;--d:-${(i * 3.7) % s}s;--w:${(i % 2 ? 1 : -1) * (14 + i * 3)}px">${Ice.flake(50, r > 10 ? 9 : 13, i % 3)}</svg>`; }).join(""); }

  return { calm, layout, show, set, play, sun, get geo() { return geo; }, get name() { return cur && cur.name; }, get walking() { return !!way; },
    hop() { if (cur && !calm.matches) { cur.host.classList.remove("hop"); void cur.host.offsetWidth; cur.host.classList.add("hop"); } },
    scarf: r => { scarf.rows(r); if (calm.matches) scarf.draw(performance.now() / 1000); },
    init() { layout(); land = Land($("#land")); scarf = Scarf($("#scarf")); layout(); const h = document.createElement("div"); h.className = "scene run"; $("#pen").append(h); runner = Penguin(h, { size: 300 }); runner.svg.style.display = "none"; runner.svg.style.transformOrigin = `${runner.x}px ${runner.y}px`; resize(); flakes(); requestAnimationFrame(loop);
      let w = innerWidth, hh = innerHeight; addEventListener("resize", () => { if (innerWidth === w && innerHeight === hh) return; if (Stage.hold && Stage.hold()) return; const wide = innerWidth !== w; w = innerWidth; hh = innerHeight; layout(); resize(); if (wide) flakes(); if (Stage.onsize) Stage.onsize(); });
      let mx = 0; addEventListener("pointermove", e => { scarf.touch(e.clientX, e.clientY, e.clientX - mx); mx = e.clientX; }, { passive: true }); },
    settle, refit() { layout(); resize(); } };
})();
