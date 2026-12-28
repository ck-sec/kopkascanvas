/* The King's goblins: one swings a sign full of big words, one throws letters, one is the manager with the megaphone. And everything on the island that breaks, rings or rolls away when the ball hits it. */
import { INK, TAU, any, at, clamp, hyp, put, rnd, say, seen, shadow, word } from './art.js';

/* what stands on the signs, and what it means */
export const WORDS = [['SYNERGY', 'Teamwork!'], ['ASAP', 'Soon!'], ['LEVERAGE', 'Use it!'], ['KPI', 'A number!'], ['PIVOT', 'New plan!'], ['BUY-IN', 'A yes!'], ['ALIGN', 'Agree!'], ['PARADIGM', 'A habit!'], ['ROI', 'Worth it?'], ['BANDWIDTH', 'Time!'], ['QUICK WIN', 'Easy!'], ['DEEP DIVE', 'Look closer!'], ['TOUCH BASE', 'Let’s talk!'], ['HEADWINDS', 'Trouble!'], ['GO LIVE', 'Start!'], ['SCALABLE', 'It can grow!']];
const BOARD = { g1s: [.674, -1.489, .143], g1r: [-.193, -1.405, -.8], g1a: [.174, -1.554, .715] }, SHOUTS = ['URGENT!!!', 'ASAP!!!', 'BY FRIDAY!', 'CALL ME!', 'NEW SLIDES!'], VIOLET = ['#b79bff', '#8f6fe0', '#6a4fc0'];

export function createFoes(g, W, H) {
  const { sound } = g, E = { list: [], shots: [], drops: [], rings: [], junk: [], hits: 0, onHit: null, onPick: null, onThing: null, calmDown: 0 }; let deck = [];
  const next = () => { if (!deck.length) deck = [...WORDS].sort(() => Math.random() - .5); return deck.pop(); };
  E.clear = () => { E.list.length = E.shots.length = E.drops.length = E.rings.length = E.junk.length = 0; };
  E.add = (kind, x, y, o = {}) => { const [w, plain] = next(), e = { kind, n: 'g' + kind, x, y, hx: x, hy: y, vx: 0, vy: 0, z: 0, vz: 0, f: any([-1, 1]), st: 'idle', t: rnd(.2, 1.6), hp: kind === 3 ? 3 : 1, foe: true, r: kind === 3 ? .72 : .5, top: 2.4, w, plain, step: rnd(0, 6), sq: 0, rot: 0, see: 5.4, pop: 0, ...o }; e.hit = (b, dx, dy) => { strike(e, dx, dy, b.hot); }; e.draw = c => draw(c, e); E.list.push(e); return e; };
  /* somebody got one */
  function strike(e, dx, dy, hot = 0) {
    if (e.off) return; E.hits++; e.sq = .3; sound.thud(); if (--e.hp > 0) { e.st = 'dizzy'; e.t = .55; e.vx = dx * 7; e.vy = dy * 7; e.vz = 3; g.shake(.22); g.freeze(.045); sound.grow && sound.block(); g.pop(['Ouch!', 'Hey!'][e.hp % 2], e.x, e.y - 2.3, { h: .42 }); return; }
    e.off = true; e.st = 'fly'; e.t = 0; const v = 8 + hot; e.vx = dx * v; e.vy = dy * v * .8; e.vz = 8.5; e.spin = (dx < 0 ? -1 : 1) * rnd(7, 11); e.f = dx > 0 ? (e.kind === 1 ? -1 : 1) : (e.kind === 1 ? 1 : -1); g.shake(e.kind === 3 ? .6 : .3); g.freeze(e.kind === 3 ? .11 : .06); sound.squeal ? sound.squeal() : sound.squawk(1.5); g.ring(e.x, e.y - .8, 1.5, { col: '#fff6d8' });
    if (e.kind === 1) { E.junk.push({ n: 'broken', x: e.x + .5 * e.f, y: e.y, z: 1.4, vx: dx * 3 + rnd(-1, 1), vy: dy * 2, vz: 6, a: 0, w: rnd(-9, 9), t: 0, life: 1 }); g.burst(e.x, e.y - 1.4, 7, { v: 4, up: 2, g: 11, r: .12, col: '#a8703f', kind: 'wood', life: .7 }); g.pop(e.plain, e.x, e.y - 1.9, { col: '#ffe066', h: .5, life: 1.25, up: .7 }); } else if (e.kind === 2) { g.burst(e.x, e.y - 1, 9, { v: 4.4, up: 2.5, g: 5, r: .14, col: '#fff8e6', kind: 'paper', life: 1 }); g.pop('No spam!', e.x, e.y - 1.9, { col: '#ffe066', h: .48, up: .7 }); } else { g.pop('No meeting!', e.x, e.y - 2.4, { col: '#ffe066', h: .62, life: 1.4 }); for (let i = 0; i < 4; i++) E.drop(e.x, e.y); g.slow = g.calm ? 0 : .2; }
    if (E.onHit) E.onHit(e);
  }
  E.strike = strike;
  E.drop = (x, y, kind = 'watch') => { const a = rnd(0, TAU); E.drops.push({ kind, x, y, z: .5, vx: Math.cos(a) * rnd(1, 2.6), vy: Math.sin(a) * rnd(1, 2.2), vz: rnd(4, 6.5), t: 0 }); };
  E.letter = (x, y, tx, ty, o = {}) => { const l = hyp(tx - x, ty - y) || 1, v = o.v || 5.6, s = { x, y, z: o.z ?? .75, vx: (tx - x) / l * v, vy: (ty - y) / l * v, t: 0, a: rnd(0, 6), r: .36, top: 3, life: o.life || 2.4, n: o.n || 'letter', foe: true, s: o.s || 1, ...o }; s.hit = (b, dx, dy) => { if (o.hit) return o.hit(s, dx, dy); s.off = true; sound.flip ? sound.flip() : sound.pick(); g.burst(s.x, s.y - s.z, 8, { v: 3.6, up: 1.5, r: .12, col: '#fff8e6', kind: 'paper', life: .7 }); }; E.shots.push(s); return s; };
  E.shout = (x, y, max = 3.2, v = 5.6, o = {}) => E.rings.push({ x, y, r: .4, max, v, ...o });
  /* a place wakes up: they all run */
  E.flee = (x, y, r) => { for (const e of E.list) if (!e.off && hyp(e.x - x, e.y - y) < r + 1.5) { e.st = 'flee'; e.t = rnd(.9, 1.5); const l = hyp(e.x - x, e.y - y) || 1; e.vx = (e.x - x) / l * 6.5; e.vy = (e.y - y) / l * 6.5; } for (const s of E.shots) s.off = true; };
  /* ---------- things on the map ---------- */
  function touch(t, b, dx) {
    t.w = 1; if (t.hit === 2) { t.gone = true; W.footprints(); const wood = t.n === 'crate'; sound.crash(); g.shake(.2); g.freeze(.035); g.burst(t.x, t.y - .5, 12, { v: 4.6, up: 3, g: 12, r: wood ? .13 : .15, col: wood ? ['#b57b47', '#8f5b32'] : ['#f08a2c', '#ffb14d', '#8fb04a'], kind: wood ? 'wood' : 'leaf', life: .8 }); g.burst(t.x, t.y - .3, 5, { v: 1.4, r: .16, g: 0, col: '#e9d6ab', kind: 'puff', life: .5 }); if (t.gift || Math.random() < .55) E.drop(t.x, t.y); }
    else if (t.n === 'mushroom') { sound.flap(); } else if (t.n === 'lamp') { sound.ding(3); if (!t.lit) g.burst(t.x, t.y - 2 * t.s, 9, { v: 2.6, r: .1, col: '#ffd23c', kind: 'star' }); t.lit = true; } else if (t.n === 'mailbox') { sound.bell(); g.burst(t.x, t.y - 1.3, 8, { v: 4, up: 4, g: 6, r: .14, col: '#fff8e6', kind: 'paper', life: 1.2 }); if (!t.used) { t.used = true; E.drop(t.x, t.y); } } else if (t.n === 'sign') { sound.block(); t.f = -t.f; } else if (t.n === 'light') { W.flash = 1; sound.bell(); } else sound.block(); if (E.onThing) E.onThing(t, b, dx);
  }
  E.touch = touch; let props = []; E.props = () => { props = W.things.filter(t => t.hit).map(t => ({ x: t.x, y: t.y - (t.b > 1 ? .4 : 0), r: Math.max(.34, Math.min(1.5, (t.b || .4) * t.s)) + .1, top: 3.4, t, get off() { return t.gone; }, hit(b, dx) { touch(t, b, dx); } })); };
  /* everything the ball can hit now */
  E.targets = () => { const l = []; for (const e of E.list) if (!e.off) l.push(e); for (const s of E.shots) if (!s.off) l.push(s); for (const p of props) if (!p.t.gone && Math.abs(p.x - H.x) < 11 && Math.abs(p.y - H.y) < 11) l.push(p); return l; };

  /* ---------- one step ---------- */
  function walk(e, x, y, v, dt) { const dx = x - e.x, dy = y - e.y, l = hyp(dx, dy); if (l < .08) return true; const k = Math.min(1, dt * 9); e.vx += (dx / l * v - e.vx) * k; e.vy += (dy / l * v - e.vy) * k; const hit = W.move(e, e.vx * dt, e.vy * dt); if (Math.abs(dx) > .15) e.f = dx > 0 ? 1 : -1; e.step += dt * v * 1.7; e.go = true; return hit || l < v * dt * 1.5; }
  function think(e, dt) {
    e.t -= dt; e.go = false; e.sq *= Math.exp(-dt * 9); e.pop = Math.min(1, e.pop + dt * 4); const dx = H.x - e.x, dy = H.y - e.y, d = hyp(dx, dy); if (e.vz || e.z > 0) { e.vz -= 20 * dt; e.z = Math.max(0, e.z + e.vz * dt); if (e.z === 0) { e.vz = 0; e.sq = .2; } }
    if (e.st === 'fly') { e.t += dt * 2; e.rot += e.spin * dt; e.x += e.vx * dt; e.y += e.vy * dt; if (e.t > .72) { e.dead = true; g.burst(e.x, e.y - e.z - .6, 9, { v: 2.2, g: -1, r: .22, col: VIOLET, kind: 'puff', life: .55 }); g.burst(e.x, e.y - e.z - .6, 6, { v: 4, g: 3, r: .11, col: '#ffd23c', kind: 'star', life: .6 }); } return; }
    if (e.st === 'flee') { if (Math.random() < .3) g.burst(e.x, e.y, 1, { v: .8, g: 0, r: .1, col: '#e9d6ab', kind: 'puff', life: .4 }); W.move(e, e.vx * dt, e.vy * dt); e.f = e.vx > 0 ? 1 : -1; e.step += dt * 13; e.go = true; if (e.t <= 0) { e.off = e.dead = true; g.burst(e.x, e.y - .8, 8, { v: 2, g: -1, r: .2, col: VIOLET, kind: 'puff', life: .5 }); } return; }
    if (e.st === 'dizzy') { W.move(e, e.vx * dt, e.vy * dt); e.vx *= 1 - dt * 5; e.vy *= 1 - dt * 5; if (e.t <= 0) { e.st = 'chase'; e.t = .6; } return; }
    /* the ball knocks them over, and so does whoever dives into them */
    if (H.st === 'dash' && d < e.r + .42 && !H.tackled.includes(e)) { H.tackled.push(e); const l = hyp(H.dx, H.dy) || 1; strike(e, H.dx / l, H.dy / l, 1); return; }
    const busy = !H.free || g.talk || E.calmDown > 0; if (busy && e.st !== 'idle') { e.st = 'idle'; e.t = .8; }
    if (e.st === 'idle') { if (e.t <= 0) { e.t = rnd(1.2, 2.8); const a = rnd(0, TAU); e.gx = e.hx + Math.cos(a) * 1.5; e.gy = e.hy + Math.sin(a) * 1.2; } if (e.gx != null && walk(e, e.gx, e.gy, 1.4, dt)) e.gx = null; if (!busy && d < e.see) { e.st = 'see'; e.t = .34; e.vz = 4.4; e.f = dx > 0 ? 1 : -1; g.pop('!', e.x, e.y - 2.1, { col: '#ff6a55', h: .75, life: .6, up: .3 }); sound.blip(1.7); } return; }
    if (e.st === 'see') { if (e.t <= 0) { e.st = 'chase'; e.t = e.kind === 1 ? 9 : rnd(.5, 1.1); } return; } if (d > 9.5) { e.st = 'idle'; return; }
    if (e.st === 'wind') { e.f = dx > 0 ? 1 : -1; if (e.t > 0) return; e.st = 'rest'; e.sq = -.25; if (e.kind === 1) { e.t = .75; e.vx = dx / (d || 1) * 5; e.vy = dy / (d || 1) * 5; sound.whoosh(.35); if (d < 1.35 && H.z < .9) H.hurt(dx, dy); } else if (e.kind === 2) { e.t = .5; const k = d / 6.2; E.letter(e.x + .5 * e.f, e.y, H.x + H.vx * k * .55, H.y + H.vy * k * .55, { z: .9 }); sound.fling(.4); } else { e.t = .8; E.shout(e.x + .6 * e.f, e.y - .2); sound.roar ? sound.roar() : sound.horn(); g.shake(.25); g.pop(any(SHOUTS), e.x + .5 * e.f, e.y - 2.2, { col: '#ff8a6b', h: .6 }); } return; }
    if (e.st === 'rest') { if (e.kind === 1 && e.t > .55) W.move(e, e.vx * dt, e.vy * dt); if (e.t <= 0) { e.st = 'chase'; e.t = e.kind === 2 ? rnd(.9, 1.5) : e.kind === 3 ? 1.9 : 9; } return; }
    /* chase: the sign runs at you, the letters keep away, the manager comes slowly */
    if (e.kind === 1) { if (d < 1.12) { e.st = 'wind'; e.t = .36; e.sq = .12; } else walk(e, H.x, H.y, 4.1 * (e.fast || 1), dt); } else if (e.kind === 2) { if (e.t <= 0 && d < 7.2 && seen(e.x, e.y, 0)) { e.st = 'wind'; e.t = .46; e.sq = .1; } else if (d > 5.6) walk(e, H.x, H.y, 3.2, dt); else if (d < 3.4) walk(e, e.x - dx, e.y - dy, 3.4, dt); e.f = dx > 0 ? 1 : -1; } else { if (e.t <= 0 && d < 4.2) { e.st = 'wind'; e.t = .62; e.sq = .14; sound.warn && sound.warn(); } else if (d > 1.6) walk(e, H.x, H.y, 1.7, dt); }
  }
  E.update = dt => {
    E.calmDown = Math.max(0, E.calmDown - dt); for (const e of E.list) think(e, dt); E.list = E.list.filter(e => !e.dead);
    /* they don't stand inside each other */
    for (let i = 0; i < E.list.length; i++) for (let j = i + 1; j < E.list.length; j++) { const a = E.list[i], b = E.list[j]; if (a.off || b.off) continue; const dx = b.x - a.x, dy = b.y - a.y, l = hyp(dx, dy); if (l < .8 && l > .01) { const k = (.8 - l) * dt * 4 / l; W.move(a, -dx * k, -dy * k); W.move(b, dx * k, dy * k); } }
    for (const s of E.shots) { if (s.off) continue; s.t += dt; if (s.think) s.think(s, dt); s.x += s.vx * dt; s.y += s.vy * dt; s.a += dt * 7; if (s.t > s.life || !W.land(s.x, s.y) && s.wall) { s.off = true; g.burst(s.x, s.y - s.z, 3, { v: 1, r: .12, col: '#fff8e6', kind: 'puff', life: .3 }); continue; } if (s.own) continue; const d = hyp(s.x - H.x, s.y - H.y); if (d < .5 && H.z < 1.1) { if (H.st === 'dash') s.hit(null, H.dx, H.dy); else if (H.hurt(s.vx, s.vy)) { s.off = true; g.burst(s.x, s.y - s.z, 6, { v: 3, r: .12, col: '#fff8e6', kind: 'paper', life: .6 }); } } } E.shots = E.shots.filter(s => !s.off);
    for (const r of E.rings) { r.r += r.v * dt; const dx = H.x - r.x, dy = (H.y - r.y) * 1.35, d = hyp(dx, dy); if (!r.done && Math.abs(d - r.r) < .32 && H.z < .35) { if (H.st === 'dash') r.done = true; else if (H.hurt(dx, dy, r)) r.done = true; } } E.rings = E.rings.filter(r => r.r < r.max);
    for (const q of E.drops) { q.t += dt; q.vz -= 18 * dt; q.z += q.vz * dt; if (q.z < 0) { q.z = 0; q.vz = Math.abs(q.vz) > 2 ? -q.vz * .45 : 0; q.vx *= .5; q.vy *= .5; } const dx = H.x - q.x, dy = H.y - q.y, d = hyp(dx, dy); if (q.t > .45 && d < 2.2) { q.vx = dx / (d || 1) * 8; q.vy = dy / (d || 1) * 8; if (d < .5) { q.off = true; sound.pick(); sound.ding(5); g.burst(H.x, H.y - 1.2, 6, { v: 3, r: .1, col: '#ffd23c', kind: 'star' }); if (E.onPick) E.onPick(q); } q.x += q.vx * dt; q.y += q.vy * dt; } else W.move(q, q.vx * dt, q.vy * dt); if (q.t > 14) q.off = true; } E.drops = E.drops.filter(q => !q.off);
    for (const j of E.junk) { j.t += dt; j.vz -= 17 * dt; j.z += j.vz * dt; j.x += j.vx * dt; j.y += j.vy * dt; j.a += j.w * dt; if (j.z < 0) { j.z = 0; j.vz *= -.4; j.vx *= .5; j.w *= .4; } } E.junk = E.junk.filter(j => j.t < j.life);
    if (H.st === 'dash') for (const p of props) { if (p.t.gone || p.t.hit !== 2) continue; if (hyp(p.x - H.x, p.y - H.y) < p.r + .5) touch(p.t, null, H.dx); }
    /* mushrooms are trampolines */
    if (H.z <= .05 && H.free) for (const p of props) if (p.t.n === 'mushroom' && hyp(p.x - H.x, p.y - H.y) < .52 * p.t.s + .1) { p.t.w = 1.4; H.jump(9.4); H.vx *= 1.25; H.vy *= 1.25; }
  };
  /* ---------- drawing ---------- */
  function draw(c, e) {
    const n = e.n + (e.st === 'fly' || e.st === 'dizzy' ? 'h' : e.st === 'wind' || e.st === 'rest' && e.t > .3 ? 'a' : e.go || e.st === 'chase' && e.kind === 1 ? 'r' : 's'), hop = e.go ? Math.abs(Math.sin(e.step)) * .15 : 0, breathe = e.go ? 0 : Math.sin(g.t * 3 + e.step) * .018, pop = e.pop < 1 ? 1 - Math.cos(e.pop * 9) * (1 - e.pop) : 1, sq = e.sq + breathe, wind = e.st === 'wind' ? -.16 * e.f : 0, rot = e.rot + wind + (e.go ? Math.sin(e.step) * .05 : 0), y = e.y - e.z - hop, m = e.f * (e.st === 'fly' ? 1 : 1);
    if (e.st !== 'fly') shadow(c, e.x, e.y, (e.kind === 3 ? .72 : .46) / (1 + e.z * .3), .3); if (e.st === 'wind' && e.t < .2 && Math.sin(g.t * 60) > 0) c.globalAlpha = .7; const sx = m * (1 - sq * .7) * pop, sy = (1 + sq) * pop; if (e.st === 'fly') { put(c, n, e.x, y - .7, sx, sy, rot); } else put(c, n, e.x, y, sx, sy, rot); c.globalAlpha = 1;
    const b = BOARD[n]; if (b) { const q = word(e.w, { col: '#3b1d10', k: 'sign' }), h = Math.min(.3, .78 / q.w), k = Math.cos(rot), s = Math.sin(rot), px = b[0] * sx, py = b[1] * sy; say(c, q, e.x + px * k - py * s, y + px * s + py * k, h, b[2] * e.f + rot); }
  }
  E.actors = () => { const l = []; for (const e of E.list) if (seen(e.x, e.y, 3)) l.push(e); for (const q of E.drops) l.push({ y: q.y, draw: c => { shadow(c, q.x, q.y, .25, .25); const k = q.t > 11 && Math.sin(q.t * 22) > 0 ? .4 : 1; c.globalAlpha = k; put(c, 'watch', q.x, q.y - q.z - .05 - Math.sin(q.t * 5) * .05, .72 * Math.cos(Math.sin(q.t * 3) * .7), .72); c.globalAlpha = 1; W.lights.push({ x: q.x, y: q.y - .4, r: 1.1, a: .5, shine: .55, sa: .35 }); } }); return l; };
  /* above everybody: letters, rings, broken signs */
  E.above = c => {
    for (const r of E.rings) { at(c, r.x, r.y - .1); const k = 1 - r.r / r.max; c.save(); c.scale(1, .74); c.lineCap = 'round'; for (const [w, col] of [[.3, INK], [.17, r.col || '#ff8a6b']]) { c.globalAlpha = Math.min(1, k * 2.4); c.lineWidth = w * (.5 + k * .8); c.strokeStyle = col; c.beginPath(); for (let a = 0; a < 40; a++) { const q = r.r + Math.sin(a * 5 + g.t * 20) * .07; c[a ? 'lineTo' : 'moveTo'](Math.cos(a / 40 * TAU) * q, Math.sin(a / 40 * TAU) * q); } c.closePath(); c.stroke(); } c.restore(); c.globalAlpha = 1; }
    for (const s of E.shots) { if (!seen(s.x, s.y, 1)) continue; shadow(c, s.x, s.y, .24 * s.s, .26); put(c, s.n, s.x, s.y - s.z, s.s * 1.15, s.s * 1.15, Math.sin(s.a) * .5); W.lights.push({ x: s.x, y: s.y - s.z, r: 1, a: .55, cold: true, shine: .6, sa: .3 }); }
    for (const j of E.junk) { c.globalAlpha = clamp((j.life - j.t) * 5, 0, 1); put(c, j.n, j.x, j.y - j.z, 1, 1, j.a); } c.globalAlpha = 1;
  };
  return E;
}
