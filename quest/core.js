/* What every part of the game uses: windows with text, small signs, trophies, waiting, the change from one picture to the next, and everything that flies around. */
import { INK, TAU, V, any, at, clamp, ease, face, hyp, put, rnd, say, word } from './art.js';

const $ = id => document.getElementById(id);
export const CUP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 2h12v2h4v3.5c0 3-2 5-4.6 5.4A6 6 0 0 1 13.4 16v2.5H17V22H7v-3.5h3.6V16a6 6 0 0 1-4-3.1C4 12.5 2 10.5 2 7.5V4h4V2zm0 4.3H4.3v1.2c0 1.4.7 2.4 1.9 2.9A9 9 0 0 1 6 8.5V6.3zm12 0v2.2c0 .7 0 1.3-.2 1.9 1.2-.5 1.9-1.5 1.9-2.9V6.3H18z"/></svg>';
export const STAR = c => `<svg class="${c}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.5l3.2 6.8 7.3.9-5.4 5 1.5 7.3L12 17.8l-6.6 3.7 1.5-7.3-5.4-5 7.3-.9z"/></svg>`;

export function createCore({ cv, sound, calm, keep }) {
  const c = cv.getContext('2d'), g = { cv, c, sound, calm, keep, t: 0, pad: { x: 0, y: 0, a: false, b: false, hitA: false, hitB: false }, touch: false, scene: null, talk: null, shakeV: 0, stop: 0, slow: 0, run: 0 };
  /* ---------- waiting inside the story ---------- */
  let waits = []; g.until = fn => { const run = g.run; return new Promise(ok => waits.push({ fn, ok, run })); }; g.wait = s => { let left = s; return g.until(dt => (left -= dt) <= 0); };
  g.newRun = () => { g.run++; waits = []; g.closeTalk(); g.banner(''); g.hint(''); g.pops.length = 0; g.bits.length = 0; $('toast').hidden = true; cover = null; g.stop = 0; g.slow = 0; g.shakeV = 0; return g.run; };
  g.shake = v => { if (!calm) g.shakeV = Math.max(g.shakeV, v); }; g.freeze = s => { g.stop = Math.max(g.stop, s); };
  /* ---------- small signs on top of the picture ---------- */
  g.banner = (text, sub = '', cls = '') => { const b = $('banner'); b.hidden = true; if (!text) return; b.className = 'banner ' + cls + (text.length > 11 ? ' long' : ''); b.children[0].textContent = text; b.children[1].textContent = sub; void b.offsetWidth; b.hidden = false; };
  g.hint = html => { const h = $('hint'), s = html || ''; if (h.dataset.s === s) return; h.dataset.s = s; h.hidden = !s; h.innerHTML = s; };
  g.chips = (l, r, up) => { const h = $('hud'); h.hidden = l == null; /* they take the place of the clock and the trophies */ $('clock').classList.toggle('off', l != null); $('cups').classList.toggle('off', l != null && !!r); if (l == null) return; for (const [i, s] of [l, r || ''].entries()) { const e = h.children[i]; if (e.dataset.s !== s) { e.dataset.s = s; e.innerHTML = s; if (up) { e.classList.remove('up'); void e.offsetWidth; e.classList.add('up'); } } } };
  g.hearts = (n, of) => Array.from({ length: of }, (_, i) => `<i class="${i < n ? '' : 'no'}"></i>`).join('');
  /* a trophy: title and one true line. It goes away by itself */
  let toastAt = 0; const queue = []; g.toast = t => queue.push(t);
  function toasts(dt) { const b = $('toast'); if (toastAt > 0) { toastAt -= dt; if (toastAt > .5 && g.quiet && g.quiet()) toastAt = .3; if (toastAt < .3) b.classList.add('off'); if (toastAt <= 0) b.hidden = true; } else if (queue.length && !g.talk && !cover && !(g.quiet && g.quiet())) { const t = queue.shift(); b.className = 'toast'; b.innerHTML = '<canvas></canvas><div><small></small><b></b><p></p></div>'; g.icon(b.querySelector('canvas'), 'cup'); b.querySelector('small').textContent = t.small || 'Trophy'; b.querySelector('b').textContent = t.name; b.querySelector('p').textContent = t.real; b.hidden = false; toastAt = 2.6 + t.real.length * .034; sound.item(); if (g.cups) g.cups(); } }
  g.noToast = () => { queue.length = 0; toastAt = 0; $('toast').hidden = true; }; g.toastBusy = () => toastAt > 0 || queue.length > 0;
  /* ---------- windows with text ---------- */
  const box0 = $('talk');
  function setText(p, s, n) { p.textContent = s.slice(0, n); if (n < s.length) { const r = document.createElement('span'); r.className = 'rest'; r.textContent = s.slice(n); p.append(r); } }
  let shut = 0, last = ''; function open(who, o) { box0.className = 'talk win' + (g.t - shut < .2 && last === who ? ' still' : '') + (o.pic ? ' with' : ''); last = who; box0.innerHTML = ''; if (o.pic) { const e = document.createElement('canvas'); e.className = 'who'; face(e, o.pic, 200, o.bg); box0.append(e); } if (who) { const b = document.createElement('b'); b.className = 'name'; b.textContent = who; box0.append(b); } box0.hidden = true; void box0.offsetWidth; box0.hidden = false; }
  const line = cls => { const p = document.createElement('p'); p.className = cls || ''; box0.append(p); return p; };
  g.closeTalk = () => { if (!box0.hidden) shut = g.t; box0.hidden = true; g.talk = null; };
  /* one window. o: pic = whose head, pitch of the voice, who = the figure that hops while it talks */
  g.say = (who, text, o = {}) => new Promise(ok => { open(who, o); g.talk = { text, n: 0, p: line(o.cls), o, ok, age: 0, run: g.run }; });
  /* what they say, the stamp, and what it means */
  g.jargon = (who, jar, plain, o = {}) => new Promise(ok => { open(who, o); g.talk = { text: jar, n: 0, p: line('jar'), o, ok, plain, age: 0, run: g.run }; });
  function stamp(k) { box0.classList.add('plain'); const s = document.createElement('b'); s.className = 'stamp'; s.textContent = 'In plain words'; box0.append(s); sound.stampdown(); g.shake(.16); k.text = k.plain; k.plain = ''; k.n = 0; k.age = 0; k.p = line('big'); k.said = true; if (g.onStamp) g.onStamp(k); }
  function talkOn(dt) {
    const k = g.talk; if (!k) return; k.age += dt; if (k.hold) { k.hold -= dt; if (k.hold <= 0) { k.hold = 0; stamp(k); } return; }
    if (k.n < k.text.length) { const before = Math.floor(k.n); k.n = Math.min(k.text.length, k.n + dt * (k.said ? 54 : 84)); const now = Math.floor(k.n); if (now !== before) { setText(k.p, k.text, now); if (now % 3 === 0 && k.text[now - 1] !== ' ') sound.blip(k.o.pitch || 1); } if (k.o.who) k.o.who.talk = 1; if (k.n >= k.text.length) typed(k); } else { if (k.o.who) k.o.who.talk = 0; if (k.o.auto && k.age > k.o.auto) { g.closeTalk(); k.ok(); } }
  }
  function typed(k) { setText(k.p, k.text, k.text.length); if (k.o.who) k.o.who.talk = 0; if (k.plain) { k.hold = .4; return; } if (!k.more && !k.o.auto) { const i = document.createElement('i'); i.className = 'more'; box0.append(i); k.more = true; } k.age = 0; }
  /* A was pressed, or a finger touched the picture */
  g.talkPress = () => { const k = g.talk; if (!k) return false; if (k.hold) { k.hold = 0; stamp(k); return true; } if (k.n < k.text.length) { if (k.age < .12) return true; k.n = k.text.length; typed(k); return true; } if (k.age < .08) return true; sound.next(); g.closeTalk(); k.ok(); return true; };
  /* ---------- from one picture to the next: ink closes in, and opens again ---------- */
  let cover = null; g.change = (fn, o = {}) => { const run = g.run; g.closeTalk(); g.hint(''); sound.whoosh(.6); return new Promise(ok => { cover = { p: 0, fn, ok, run, out: false, ...o }; }); }; g.covered = () => !!cover;
  function covering(dt) { const k = cover; if (!k) return; k.p += dt / (k.out ? .42 : .36); if (k.p >= 1) { if (!k.out) { k.out = true; k.p = 0; if (k.run === g.run) k.fn(); } else { cover = null; k.ok(); } } }
  const EDGE = Array.from({ length: 26 }, (_, i) => 1 + Math.sin(i * 2.4) * .05 + Math.sin(i * 5.1) * .035);
  function drawCover() { const k = cover; if (!k) return; const w = cv.width, hh = cv.height, R = hyp(w, hh) / 2, p = clamp(k.p, 0, 1), o = k.out ? 1 - ease(p) : ease(p), r = R * 1.1 * (1 - o), cx = w * (k.x ?? .5), cy = hh * (k.y ?? .5); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = INK; c.beginPath(); c.rect(0, 0, w, hh); if (r > 1) { for (let i = 26; i >= 0; i--) { const a = i / 26 * TAU + o * 2, q = r * EDGE[i % 26]; c[i === 26 ? 'moveTo' : 'lineTo'](cx + Math.cos(a) * q, cy + Math.sin(a) * q); } } c.fill('evenodd'); }
  /* ---------- small things that fly around ---------- */
  g.bits = []; g.burst = (x, y, n, o = {}) => { for (let i = 0; i < n; i++) { const a = o.a == null ? Math.random() * TAU : o.a + (Math.random() - .5) * (o.wide || 1), v = (o.v || 3) * (.4 + Math.random() * .8); g.bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * (o.flat || 1) - (o.up || 0), g: o.g ?? 6, r: (o.r || .1) * (.6 + Math.random() * .8), col: Array.isArray(o.col) ? any(o.col) : o.col || '#ffd23c', life: (o.life || .6) * (.6 + Math.random() * .7), t: 0, kind: o.kind || 'dot', a: Math.random() * TAU, w: (Math.random() - .5) * 11 }); } if (g.bits.length > 240) g.bits.splice(0, g.bits.length - 240); };
  g.ring = (x, y, r, o = {}) => g.bits.push({ x, y, vx: 0, vy: 0, g: 0, r, col: o.col || '#fff6d8', life: o.life || .35, t: 0, kind: 'ring', a: 0, w: 0, lw: o.lw || .12 });
  const starPath = new Path2D(); for (let i = 0; i < 10; i++) { const q = i % 2 ? .45 : 1, a = i * Math.PI / 5; starPath.lineTo(Math.cos(a) * q, Math.sin(a) * q); } starPath.closePath(); const leafPath = new Path2D('M-1 0C-.4-.7.5-.6 1 0C.5.6-.4.7-1 0Z');
  g.drawBits = (x, dt) => { let n = 0; for (const b of g.bits) { b.t += dt; if (b.t >= b.life) continue; g.bits[n++] = b; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += b.g * dt; b.vx *= 1 - dt * 1.6; if (b.kind === 'leaf' || b.kind === 'petal') { b.vy = Math.min(b.vy, 1.1); b.vx += Math.sin(b.t * 7 + b.a) * dt * 5; } b.a += b.w * dt; const k = 1 - b.t / b.life, S = V.S, X = V.ox + b.x * S, Y = V.oy + b.y * S; x.fillStyle = x.strokeStyle = b.col;
    if (b.kind === 'ring') { x.setTransform(S, 0, 0, S * .62, X, Y); x.globalAlpha = k; x.lineWidth = b.lw * k + .01; x.beginPath(); x.arc(0, 0, b.r * (1 - k * k * .75), 0, TAU); x.stroke(); continue; }
    if (b.kind === 'puff') { const r = b.r * (1 + b.t * 2.6) * S; x.setTransform(r, 0, 0, r, X, Y); x.globalAlpha = k * .75; x.beginPath(); x.arc(0, 0, 1, 0, TAU); x.fill(); continue; }
    const r = b.r * Math.min(1, k * 2.2) * S; x.globalAlpha = Math.min(1, k * 2.6); if (b.kind === 'dot') { x.setTransform(r, 0, 0, r, X, Y); x.beginPath(); x.arc(0, 0, 1, 0, TAU); x.fill(); continue; } const q = Math.cos(b.a) * r, s = Math.sin(b.a) * r, f = b.kind === 'star' ? 1 : Math.cos(b.a * 1.7 + b.t * 9) * .8 + .1; x.setTransform(q, s, -s * f, q * f, X, Y);
    if (b.kind === 'star') { x.lineWidth = .5; x.lineJoin = 'round'; x.strokeStyle = INK; x.stroke(starPath); x.fill(starPath); } else if (b.kind === 'paper') { x.lineWidth = .16; x.strokeStyle = INK; x.beginPath(); x.rect(-1, -1.3, 2, 2.6); x.fill(); x.stroke(); } else if (b.kind === 'wood') { x.lineWidth = .3; x.strokeStyle = INK; x.beginPath(); x.rect(-1.5, -.5, 3, 1); x.stroke(); x.fill(); } else { x.lineWidth = .22; x.strokeStyle = INK; x.stroke(leafPath); x.fill(leafPath); } } g.bits.length = n; x.globalAlpha = 1; };
  /* words that jump out of the picture */
  g.pops = []; g.pop = (text, x, y, o = {}) => { g.pops.push({ q: word(text, { col: o.col || '#fff', line: o.box ? 0 : INK, box: o.box || 0, k: (o.col || '') + (o.box || '') }), x, y, t: 0, life: o.life || .95, h: o.h || .5, r: rnd(-.09, .09), up: o.up ?? 1 }); if (g.pops.length > 14) g.pops.shift(); };
  g.drawPops = (x, dt) => { let n = 0; for (const p of g.pops) { p.t += dt; if (p.t >= p.life) continue; g.pops[n++] = p; const k = p.t / p.life, s = k < .12 ? k / .12 * 1.25 : k < .22 ? 1.25 - (k - .12) * 2.5 : 1; x.globalAlpha = Math.min(1, (1 - k) * 4); say(x, p.q, clamp(p.x, V.x - V.w / 2 + p.q.w * p.h / 2, V.x + V.w / 2 - p.q.w * p.h / 2), Math.max(p.y - (k ** .6) * p.up, V.y - V.h / 2 + p.h * 2.6), p.h * s, p.r); } g.pops.length = n; x.globalAlpha = 1; };
  /* ---------- one picture ---------- */
  g.advance = real => {
    let dt = Math.min(real, .05); if (g.stop > 0) { g.stop -= real; dt = 0; } if (g.slow > 0) { g.slow -= real; dt *= .3; } g.t += dt;
    if (dt > 0) { covering(dt); toasts(dt); const list = waits; waits = []; for (const w of list) { if (w.run !== g.run) continue; let done = true; try { done = w.fn(dt); } catch (e) { console.error(e); } if (done) w.ok(); else waits.push(w); } if (g.scene) g.scene.update(dt); } talkOn(Math.min(real, .05));
    if (g.shakeV > .004) { const s = g.shakeV * cv.height * .04; g.shakeV *= Math.exp(-real * 9); g.jx = Math.sin(g.t * 91) * s; g.jy = Math.cos(g.t * 77) * s; } else g.shakeV = g.jx = g.jy = 0;
    if (g.scene) g.scene.draw(c, dt); drawCover(); g.pad.hitA = g.pad.hitB = false;
  };
  /* A picture of the keys for the hint line */
  g.keyA = '<kbd>A</kbd>'; g.keyB = '<kbd class="b">B</kbd>'; g.padKey = '<i class="pad"></i>'; g.put = put; g.at = at;
  return g;
}
