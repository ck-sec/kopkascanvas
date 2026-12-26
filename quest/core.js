/* What every part of the game uses: windows with text, small signs, trophies, waiting, the swirl into a game, and people as ready-made pictures. */
import { INK, P, TAU, clamp, ease, figure, hyp, wide, write } from './pen.js';
import { LOOKS, person } from './folk.js';
import { chicken, cow, sheep } from './beasts.js';

const $ = id => document.getElementById(id);
export const CUP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 2h12v2h4v3.5c0 3-2 5-4.6 5.4A6 6 0 0 1 13.4 16v2.5H17V22H7v-3.5h3.6V16a6 6 0 0 1-4-3.1C4 12.5 2 10.5 2 7.5V4h4V2zm0 4.3H4.3v1.2c0 1.4.7 2.4 1.9 2.9A9 9 0 0 1 6 8.5V6.3zm12 0v2.2c0 .7 0 1.3-.2 1.9 1.2-.5 1.9-1.5 1.9-2.9V6.3H18z"/></svg>';
export const STAR = c => `<svg class="${c}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.5l3.2 6.8 7.3.9-5.4 5 1.5 7.3L12 17.8l-6.6 3.7 1.5-7.3-5.4-5 7.3-.9z"/></svg>`;

export function createCore({ cv, land, sound, calm, keep }) {
  const c = cv.getContext('2d'), g = { cv, c, land, sound, calm, keep, t: 0, pad: { x: 0, y: 0, a: false, b: false, hitA: false, hitB: false }, touch: false, scene: null, talk: null, shakeV: 0, stop: 0, run: 0 };
  /* ---------- waiting inside the story ---------- */
  let waits = []; g.until = fn => { const run = g.run; return new Promise(ok => waits.push({ fn, ok, run })); }; g.wait = s => { let left = s; return g.until(dt => (left -= dt) <= 0); };
  g.newRun = () => { g.run++; waits = []; g.closeTalk(); g.banner(''); g.hint(''); $('pops').textContent = ''; $('toast').hidden = true; cover = null; g.stop = 0; g.shakeV = 0; return g.run; };
  /* ---------- the picture: one unit is as large as on the map ---------- */
  g.view = (w, h) => { const S = Math.min(cv.width / w, cv.height / h); return { S, w: cv.width / S, h: cv.height / S }; };
  g.shake = v => { if (!calm) g.shakeV = Math.max(g.shakeV, v); };
  /* ---------- small signs on top of the picture ---------- */
  g.banner = (text, sub = '', cls = '') => { const b = $('banner'); b.hidden = true; if (!text) return; b.className = 'banner ' + cls + (text.length > 11 ? ' long' : ''); b.children[0].textContent = text; b.children[1].textContent = sub; void b.offsetWidth; b.hidden = false; };
  g.hint = html => { const h = $('hint'), s = html || ''; if (h.dataset.s === s) return; h.dataset.s = s; h.hidden = !s; h.innerHTML = s; };
  g.pop = (text, x, y, cls = '') => { const b = document.createElement('b'); b.textContent = text; b.className = cls.split(' ').filter(Boolean).map(k => 'p-' + k).join(' '); b.style.left = clamp(x * 100, 8, 92) + '%'; b.style.top = clamp(y * 100, 6, 92) + '%'; $('pops').append(b); setTimeout(() => b.remove(), 850); };
  g.chips = (l, r, up) => { const h = $('hud'); h.hidden = l == null; if (l == null) return; for (const [i, s] of [l, r].entries()) { const e = h.children[i]; if (e.dataset.s !== s) { e.dataset.s = s; e.innerHTML = s; if (up) { e.classList.remove('up'); void e.offsetWidth; e.classList.add('up'); } } } };
  g.hearts = (n, of) => Array.from({ length: of }, (_, i) => `<i class="${i < n ? '' : 'no'}"></i>`).join('');
  /* a trophy: title and one true line. It goes away by itself */
  let toastAt = 0; const queue = []; g.toast = t => queue.push(t);
  function toasts(dt) { const b = $('toast'); if (toastAt > 0) { toastAt -= dt; if (toastAt < .3) b.classList.add('off'); if (toastAt <= 0) b.hidden = true; } else if (queue.length && !g.talk && !cover) { const t = queue.shift(); b.className = 'toast'; b.innerHTML = CUP + '<div><small></small><b></b><p></p></div>'; b.querySelector('small').textContent = t.small || 'Trophy'; b.querySelector('b').textContent = t.name; b.querySelector('p').textContent = t.real; b.hidden = false; toastAt = 2.6 + t.real.length * .034; sound.item(); if (g.cups) g.cups(); } }
  g.noToast = () => { queue.length = 0; toastAt = 0; $('toast').hidden = true; }; g.toastBusy = () => toastAt > 0 || queue.length > 0;
  /* ---------- windows with text ---------- */
  const box0 = $('talk');
  function setText(p, s, n) { p.textContent = s.slice(0, n); if (n < s.length) { const r = document.createElement('span'); r.className = 'rest'; r.textContent = s.slice(n); p.append(r); } }
  let shut = 0; function open(who, o) { box0.className = 'talk win' + (g.t - shut < .2 ? ' still' : ''); box0.innerHTML = ''; if (who) { const b = document.createElement('b'); b.className = 'name'; b.textContent = who; box0.append(b); } if (o.top) box0.classList.add('top'); box0.hidden = true; void box0.offsetWidth; box0.hidden = false; }
  const line = cls => { const p = document.createElement('p'); p.className = cls || ''; box0.append(p); return p; };
  g.closeTalk = () => { if (!box0.hidden) shut = g.t; box0.hidden = true; g.talk = null; };
  /* one window. o: pitch of the voice, actor whose mouth moves */
  g.say = (who, text, o = {}) => new Promise(ok => { open(who, o); g.talk = { text, n: 0, p: line(o.cls), o, ok, age: 0, run: g.run }; });
  /* what they say, the stamp, and what it means */
  g.jargon = (who, jar, plain, o = {}) => new Promise(ok => { open(who, o); g.talk = { text: jar, n: 0, p: line('jar'), o, ok, plain, age: 0, run: g.run }; });
  /* a question with answers; gives back the number */
  g.ask = (who, text, options, o = {}) => new Promise(ok => { open(who, o); g.talk = { text, n: 0, p: line(o.cls), o, ok, options, pick: 0, age: 0, run: g.run }; });
  function showOptions(k) { const d = document.createElement('div'); d.className = 'cmds' + (k.o.one ? ' one' : k.options.some(s => s.length > 14) ? ' long' : ''); k.options.forEach((s, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = s; b.dataset.i = i; if (!i) b.className = 'sel'; d.append(b); }); box0.append(d); k.list = d; if (k.o.onpick) k.o.onpick(0); }
  function stamp(k) { box0.classList.add('plain'); const s = document.createElement('b'); s.className = 'stamp'; s.textContent = 'In plain words'; box0.append(s); sound.stampdown(); g.shake(.12); k.text = k.plain; k.plain = ''; k.n = 0; k.age = 0; k.p = line('big'); k.said = true; }
  function talkOn(dt) {
    const k = g.talk; if (!k) return; k.age += dt; if (k.hold) { k.hold -= dt; if (k.hold <= 0) { k.hold = 0; stamp(k); } return; }
    if (k.n < k.text.length) { const before = Math.floor(k.n); k.n = Math.min(k.text.length, k.n + dt * (k.said ? 54 : 78)); const now = Math.floor(k.n); if (now !== before) { setText(k.p, k.text, now); if (now % 3 === 0 && k.text[now - 1] !== ' ') sound.blip(k.o.pitch || 1); } if (k.o.actor) k.o.actor.talk = Math.abs(Math.sin(g.t * 17)); if (k.n >= k.text.length) typed(k); } else { if (k.o.actor) k.o.actor.talk = 0; if (k.o.auto && !k.options && k.age > k.o.auto) { g.closeTalk(); k.ok(); } }
  }
  function typed(k) { setText(k.p, k.text, k.text.length); if (k.o.actor) k.o.actor.talk = 0; if (k.plain) { k.hold = .45; return; } if (k.options) showOptions(k); else if (!k.more && !k.o.auto) { const i = document.createElement('i'); i.className = 'more'; box0.append(i); k.more = true; } k.age = 0; }
  /* A was pressed, or a finger touched the picture */
  g.talkPress = () => { const k = g.talk; if (!k) return false; if (k.hold) { k.hold = 0; stamp(k); return true; } if (k.n < k.text.length) { if (k.age < .12) return true; k.n = k.text.length; typed(k); return true; } if (k.options) { g.talkPick(k.pick); return true; } if (k.age < .08) return true; sound.next(); g.closeTalk(); k.ok(); return true; };
  g.talkPick = i => { const k = g.talk; if (!k || !k.options || k.n < k.text.length || k.age < .15) return; sound.ui(1); if (k.o.keep) { g.talk = null; k.list.remove(); } else g.closeTalk(); k.ok(+i); };
  g.talkMove = (x, y) => { const k = g.talk; if (!k || !k.list) return false; const n = k.options.length, b = k.list.children, cols = n > 1 && b[0].offsetTop === b[1].offsetTop ? 2 : 1, col = k.pick % cols; let p = k.pick; if (x && cols > 1) p += col ? -1 : 1; if (y) p += y * cols; if (p < 0 || p >= n) p = y ? (p + n) % n : k.pick; if (p !== k.pick) { k.pick = p; [...k.list.children].forEach((b, i) => b.classList.toggle('sel', i === p)); sound.next(); if (k.o.onpick) k.o.onpick(p); } return true; };
  /* ---------- the swirl: the picture turns into itself, then the next one opens ---------- */
  let cover = null; const snap = document.createElement('canvas'), sc = snap.getContext('2d');
  g.change = (fn, kind = 'swirl') => { const run = g.run; g.closeTalk(); g.hint(''); if (kind === 'swirl') { const k = Math.min(1, 640 / cv.width); snap.width = Math.max(1, cv.width * k | 0); snap.height = Math.max(1, cv.height * k | 0); sc.drawImage(cv, 0, 0, snap.width, snap.height); sound.whoosh(.9); } return new Promise(ok => { cover = { p: 0, kind, fn, ok, run, out: false }; }); };
  g.covered = () => !!cover;
  function covering(dt) { const k = cover; if (!k) return; k.p += dt / (k.out ? .36 : k.kind === 'swirl' ? .62 : .34); if (k.p >= 1) { if (!k.out) { k.out = true; k.p = 0; if (k.run === g.run) k.fn(); } else { cover = null; k.ok(); } } }
  function drawCover() { const k = cover; if (!k) return; const W = cv.width, H = cv.height, R = hyp(W, H) / 2, p = clamp(k.p, 0, 1); c.setTransform(1, 0, 0, 1, 0, 0);
    if (!k.out && k.kind === 'swirl') { const n = calm ? 1 : 11, q = ease(p); for (let i = 0; i < n; i++) { const r = R * (1 - i / n); c.save(); c.beginPath(); c.arc(W / 2, H / 2, r, 0, TAU); c.clip(); c.translate(W / 2, H / 2); c.rotate(calm ? 0 : q * q * (i + 1) * .42); const s = 1 + q * .7; c.scale(s, s); c.drawImage(snap, -W / 2, -H / 2, W, H); c.restore(); } c.fillStyle = `rgba(11,16,70,${clamp((p - .45) * 1.9, 0, 1)})`; c.fillRect(0, 0, W, H); return; }
    const o = k.out ? 1 - ease(p) : ease(p), r = R * 1.02 * (1 - o); c.fillStyle = '#0b1046'; c.beginPath(); c.rect(0, 0, W, H); if (r > 0) c.arc(W / 2, H / 2, r, 0, TAU, true); c.fill(); }
  /* ---------- people and animals as pictures ---------- */
  const seen = new Map(); let born = 0;
  function keepPic(key, w, h, draw) { let q = seen.get(key); if (!q || q.S !== land.S) { const e = document.createElement('canvas'); e.width = Math.ceil(w * land.S); e.height = Math.ceil(h * land.S); const x = e.getContext('2d'); x.scale(land.S, land.S); draw(x); q = { cv: e, S: land.S, at: 0 }; seen.set(key, q); if (seen.size > 170) { let ok = '', at = 1e9; for (const [k, o] of seen) if (o.at < at && k !== key) { at = o.at; ok = k; } seen.get(ok).cv.width = 0; seen.delete(ok); } } q.at = ++born; return q.cv; }
  /* to the left = to the right in a mirror, only the number on a shirt stays readable */
  g.folk = (x, look, d, p = {}) => { const L = LOOKS[look], left = d === 'l', dd = left ? 'r' : d, flip = left && !!L.no; if (p.raw) { x.save(); if (left) x.scale(-1, 1); person(x, L, dd, { ...p, flip }); x.restore(); return; } const st = p.step == null ? -1 : Math.floor(((p.step % 1) + 1) % 1 * 8), talk = p.talk > .66 ? 1 : p.talk > .25 ? .5 : 0, key = look + (flip ? d : dd) + st + (p.mood || '') + talk + (p.pose || ''), im = keepPic(key, 2.5, 2.7, k => { k.translate(1.25, 2.55); person(k, L, dd, { ...p, flip, step: st < 0 ? null : st / 8, talk, t: st < 0 ? 0 : st / 8 * 1.2566 }); }); x.save(); if (left) x.scale(-1, 1); x.drawImage(im, -1.25, -2.55, 2.5, 2.7); x.restore(); };
  g.beast = (x, kind, d, p = {}) => { const left = d === 'l', dd = left ? 'r' : d, st = p.step == null ? -1 : Math.floor(((p.step % 1) + 1) % 1 * 8), fl = p.flap ? Math.round(p.flap * 3) / 3 : 0, q = { ...p, step: st < 0 ? null : st / 8, flap: fl }; const im = keepPic(kind + dd + st + fl + (p.wow ? 'w' : '') + (p.sit ? 's' : '') + (p.col || '') + Math.round((p.nod || 0) * 30), 2.6, 2.1, k => { k.translate(1.3, 1.9); if (kind === 'chicken') chicken(k, dd, q); else if (kind === 'cow') cow(k, q); else sheep(k, q); }); x.save(); if (left) x.scale(-1, 1); x.drawImage(im, -1.3, -1.9, 2.6, 2.1); x.restore(); };
  g.shadow = (x, w = .38, a = .22) => { x.fillStyle = `rgba(38,24,92,${a})`; x.beginPath(); x.ellipse(0, .02, w, w * .3, 0, 0, TAU); x.fill(); };
  /* a speech bubble with one or two words */
  g.bubble = (x, text, jar) => { const key = (jar ? 'j' : 'n') + text; let q = seen.get(key); if (!q || q.S !== land.S) { const type = jar ? 'italic 700' : 800, w = wide(c, text, .3, type) + .42; keepPic(key, w + .2, .86, k => { k.translate(.1 + w / 2, .74); figure(k, f => { const b = P(`M${-w / 2 + .2} -.62L${w / 2 - .2} -.62C${w / 2 + .05} -.62 ${w / 2 + .05} -.14 ${w / 2 - .2} -.14L.1 -.14L-.04 .04L-.1 -.14L${-w / 2 + .2} -.14C${-w / 2 - .05} -.14 ${-w / 2 - .05} -.62 ${-w / 2 + .2} -.62Z`); f.fill(b, jar ? '#e9e0ff' : '#ffffff', { side: .03, in: 0 }); }, { w: .04 }); write(k, text, 0, -.27, .3, jar ? '#7a5fc0' : INK, type); }); q = seen.get(key); q.w = w + .2; } q.at = ++born; x.drawImage(q.cv, -q.w / 2, -.74, q.w, .86); };
  /* small things that fly around: stars, dust, feathers */
  g.bits = []; g.burst = (x, y, n, o = {}) => { for (let i = 0; i < n; i++) { const a = o.a == null ? Math.random() * TAU : o.a + (Math.random() - .5) * (o.wide || 1), v = (o.v || 3) * (.4 + Math.random() * .8); g.bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * (o.flat || 1) - (o.up || 0), g: o.g ?? 6, r: (o.r || .1) * (.6 + Math.random() * .8), col: Array.isArray(o.col) ? o.col[Math.random() * o.col.length | 0] : o.col || '#ffd23c', life: (o.life || .6) * (.6 + Math.random() * .7), t: 0, kind: o.kind || 'dot', a: Math.random() * TAU, w: (Math.random() - .5) * 9 }); } if (g.bits.length > 260) g.bits.splice(0, g.bits.length - 260); };
  g.drawBits = (x, dt) => { for (const b of g.bits) { b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += b.g * dt; b.vx *= 1 - dt * 1.6; b.a += b.w * dt; const k = 1 - b.t / b.life; if (k <= 0) continue; const r = b.r * (b.kind === 'puff' ? 1 + b.t * 2.4 : Math.min(1, k * 2)); x.globalAlpha = b.kind === 'puff' ? k * .8 : Math.min(1, k * 2.4); x.fillStyle = b.col; if (b.kind === 'star') { x.save(); x.translate(b.x, b.y); x.rotate(b.a); x.beginPath(); for (let i = 0; i < 10; i++) { const q = i % 2 ? r * .45 : r, a = i * Math.PI / 5; x.lineTo(Math.cos(a) * q, Math.sin(a) * q); } x.closePath(); x.lineWidth = r * .34; x.strokeStyle = INK; x.lineJoin = 'round'; x.stroke(); x.fill(); x.restore(); } else if (b.kind === 'feather' || b.kind === 'paper') { x.save(); x.translate(b.x, b.y); x.rotate(b.a); x.beginPath(); if (b.kind === 'paper') x.rect(-r, -r * .7, r * 2, r * 1.4); else x.ellipse(0, 0, r * 1.7, r * .6, 0, 0, TAU); x.lineWidth = .03; x.strokeStyle = 'rgba(43,26,63,.6)'; x.stroke(); x.fill(); x.restore(); } else { x.beginPath(); x.arc(b.x, b.y, r, 0, TAU); x.fill(); } } x.globalAlpha = 1; g.bits = g.bits.filter(b => b.t < b.life); };
  /* ---------- one picture ---------- */
  g.advance = real => {
    let dt = Math.min(real, .05); if (g.stop > 0) { g.stop -= real; dt = 0; } g.t += dt;
    if (dt > 0) { covering(dt); toasts(dt); const list = waits; waits = []; for (const w of list) { if (w.run !== g.run) continue; if (w.fn(dt)) w.ok(); else waits.push(w); } if (g.scene) g.scene.update(dt); } talkOn(real > .05 ? .05 : real);
    c.setTransform(1, 0, 0, 1, 0, 0); if (g.shakeV > .004) { const s = g.shakeV * cv.height * .045; g.shakeV *= Math.exp(-real * 9); g.jx = Math.sin(g.t * 91) * s; g.jy = Math.cos(g.t * 77) * s; } else g.shakeV = g.jx = g.jy = 0;
    if (g.scene) g.scene.draw(c, dt); drawCover(); g.pad.hitA = g.pad.hitB = false;
  };
  /* starts a picture with its own units, middle at 0, 0 */
  g.begin = (v, x = 0, y = 0) => { c.setTransform(v.S, 0, 0, v.S, cv.width / 2 - x * v.S + (g.jx || 0), cv.height / 2 - y * v.S + (g.jy || 0)); };
  /* A picture of the keys for the hint line */
  g.keyA = () => '<kbd>A</kbd>'; g.padKey = '<i class="pad"></i>';
  return g;
}
