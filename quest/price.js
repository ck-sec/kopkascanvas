/* "Too Expensive": it shouts, you listen. Whoever hits it only makes the price go up. */
import { F, INK, TAU, V, any, clamp, hyp, put, rnd, say, seen, shadow, word } from './art.js';

const YARD = [3.4, 8.9, 11, 11.7], WHY = [['Because … everything costs money!', 500], ['Because I don’t know what I get!', 250], ['Because … nobody ever asked me.', 100]];
export function createPrice(g, W, H, E, Q, o) {
  const { sound } = g, M = { map: true, labels: ['Throw', 'Roll'], zoom: .96 }, p = { x: 7.5, y: 9.3, z: 0, vz: 0, f: 1, st: 'in', t: 1.1, price: 1000, s: 1, to: 1, sq: 0, n: 0, r: 1, top: 3, wob: 0 }; let t = 0, asked = 0, over = 0, wrong = 0, hint = 0, shown = 1000;
  const chips = up => g.chips(`€${p.price.toLocaleString('en')}`, o.solo ? `${Math.floor(t)} s` : '', up), size = () => clamp(.62 + p.price / 2400, .66, 1.35);
  M.start = () => { g.banner('TOO EXPENSIVE!', 'Dodge the shouting. Then go close and ask', 'red'); g.wait(2).then(() => { if (!over) g.banner(''); }); sound.tune('duel'); sound.roar(); chips(); p.to = p.s = size(); H.onA = ask; };
  M.end = () => { H.onA = null; g.hint(''); };
  p.hit = (b, dx, dy) => { wrong++; p.price = Math.min(3000, p.price + 250); p.to = size(); p.sq = .25; p.n = 0; g.pop('+ €250!', p.x, p.y - 3 * p.s, { col: '#ff8a7a', h: .7 }); sound.grow(); g.shake(.25); chips(true); if (wrong === 1 || wrong === 4) { g.banner('', ''); g.hint('<span>Hitting makes it worse. Ask it!</span>'); hint = 3; } if (p.st === 'tired') { p.st = 'mad'; p.t = .5; } };
  M.targets = () => over ? [] : [p];
  /* A next to the monster is a question */
  function ask() { if (over || hyp(H.x - p.x, (H.y - p.y) * 1.1) > 2.1 || p.st !== 'tired' || asked >= 3) return false; const [text, price] = WHY[asked++], run = g.run; p.st = 'talk'; p.t = 2.2; H.free = false; H.pose = 'talk'; H.left = p.x < H.x; g.freeze(.04); say2('Why?', H.x, H.y - 2.2, '#fff8e6', INK, 1.5); sound.cue(); g.wait(.55).then(() => { if (run !== g.run) return; say2(text, p.x, p.y - 2.9 * p.s - .1, '#ffd9b0', INK, 1.65); sound.ear(); p.price = price; p.to = size(); p.sq = -.2; sound.shrink(asked); chips(true); g.burst(p.x, p.y - 1.4, 14, { v: 3.6, up: 1, col: ['#ffd23c', '#fff'], kind: 'star' }); });
    g.wait(2).then(() => { if (run !== g.run) return; H.free = true; H.pose = null; H.inv = 1; if (asked === 3) end(); else { p.st = 'mad'; p.t = .35; } }); return true; }
  const lines = []; const say2 = (text, x, y, box, col, life) => lines.push({ q: word(text, { box, col, k: 'say' + box }), x, y, t: 0, life });
  function end() { over = 1; p.st = 'calm'; p.price = 99; p.to = .9; chips(true); sound.win(); if (!g.calm) g.slow = .4; g.shake(.3); g.burst(p.x, p.y - 1, 26, { v: 5, up: 2, col: ['#ffd23c', '#fff', '#ff8fb8'], kind: 'star', r: .13 }); g.banner('A FAIR PRICE!', '', 'gold'); say2('Oh. That’s fair, actually.', p.x, p.y - 1.7, '#fff8e6', INK, 2.2); const s = Math.round(t); g.wait(2).then(() => { g.banner(''); M.onDone({ stars: s < 22 && !wrong ? 3 : s < 36 ? 2 : 1, score: s, text: `${s} seconds` }); }); }
  /* the shouting: one, two or three rings, and it jumps after you */
  const LOUD = ['TOO EXPENSIVE!', 'WAY TOO MUCH!', 'NO BUDGET!'];
  M.update = dt => {
    if (!over) { const s = Math.floor(t); t += dt; if (o.solo && s !== Math.floor(t)) chips(); } if (hint > 0) { hint -= dt; if (hint <= 0) g.hint(''); } p.t -= dt; p.s += (p.to - p.s) * Math.min(1, dt * 7); p.sq *= Math.exp(-dt * 8); shown += (p.price - shown) * Math.min(1, dt * 9); for (const l of lines) l.t += dt; while (lines.length && lines[0].t > lines[0].life) lines.shift(); if (p.vz || p.z > 0) { p.vz -= 21 * dt; p.z += p.vz * dt; if (p.z <= 0) { p.z = 0; p.vz = 0; p.sq = .24; if (!over) { g.shake(.45); sound.thud(); g.burst(p.x, p.y, 10, { v: 2.4, up: .8, g: 0, r: .2, col: '#fff', kind: 'puff', life: .5 }); } } }
    if (over) return; const dx = H.x - p.x, dy = H.y - p.y, d = hyp(dx, dy) || 1; if (p.st !== 'talk') p.f = dx > 0 ? 1 : -1;
    if (p.st === 'in' && p.t <= 0) { p.st = 'mad'; p.t = .3; }
    if (p.st === 'mad' && p.t <= 0) { p.n = 0; p.shouts = 1 + asked; p.st = 'jump'; p.t = .1; }
    if (p.st === 'jump') { if (p.t <= 0 && !p.vz && !p.z) { p.vz = 7.6; const k = Math.min(1, 2.6 / d), a = clamp(p.x + dx * k, YARD[0], YARD[2]), b = clamp(p.y + dy * k, YARD[1], YARD[3]); p.jx = (a - p.x) / .72; p.jy = (b - p.y) / .72; p.st = 'air'; sound.whoosh(.5); } }
    else if (p.st === 'air') { if (p.vz) W.land(p.x + p.jx * dt, p.y + p.jy * dt) && (p.x += p.jx * dt, p.y += p.jy * dt); else { p.st = 'breath'; p.t = .42; if (d < 1 && H.st !== 'dash') H.hurt(dx, dy); } }
    else if (p.st === 'breath' && p.t <= 0) { p.st = 'shout'; p.t = .5; p.n++; E.shout(p.x, p.y - .3, 5.6, 5.2 + asked * .5, { col: '#ff6a4a' }); sound.roar(); g.shake(.4); g.pop(any(LOUD), p.x, p.y - 2.9 * p.s, { col: '#ff8a6b', h: .62 }); }
    else if (p.st === 'shout' && p.t <= 0) { if (p.n < p.shouts) { p.st = p.n % 2 ? 'breath' : 'jump'; p.t = .5; } else { p.st = 'tired'; p.t = 3.4; sound.shrink(0); } }
    else if (p.st === 'tired') { if (Math.random() < dt * 5) g.burst(p.x + rnd(-.8, .8), p.y - 2.2 * p.s, 1, { v: .8, up: 1.4, g: 5, r: .08, col: '#9fdcff', life: .6 }); if (p.t <= 0) { p.st = 'mad'; p.t = .1; } }
    if (d < .95 * p.s && p.z < .3 && !['tired', 'talk', 'in'].includes(p.st) && H.st !== 'dash' && H.z < .5) H.hurt(dx, dy);
  };
  M.actors = () => [{ y: p.y, draw: c => { const n = over ? 'p4' : p.st === 'tired' || p.st === 'talk' ? 'p3' : p.st === 'shout' || p.st === 'air' ? 'p2' : 'p1', s = p.s * (over ? 1.35 : 1), b = Math.sin(g.t * (p.st === 'tired' ? 9 : 4)) * (p.st === 'tired' ? .035 : .015), sq = p.sq + b, br = p.st === 'breath' ? .1 : 0, hop = over ? Math.abs(Math.sin(g.t * 7)) * .25 : 0; shadow(c, p.x, p.y, 1 * s / (1 + p.z * .3), .32); put(c, n, p.x + (p.st === 'shout' ? Math.sin(g.t * 60) * .04 : 0), p.y - p.z - hop, s * (1 - sq * .7 + br) * (n === 'p1' || over ? 1 : p.f), s * (1 + sq - br), 0);
      /* the number on the label */
      const L = { p1: [.09, -.87, 1.18, 0], p2: [.1, -.86, 1.02, -.04], p3: [.33, -.86, 1.02, -.24], p4: [-.03, -.4, .52, 0] }[n], f = n === 'p1' || over ? 1 : p.f, q = word('€' + Math.round(shown / 10) * 10, { col: '#a02318', k: 'price' }); if (!over || true) { const qq = over ? word('€99', { col: '#1d6b3a', k: 'price' }) : q, h = Math.min(.62, L[2] / qq.w) * s; say(c, qq, p.x + L[0] * f * s, p.y - p.z - hop + L[1] * s * (1 + sq - br), h, L[3] * f); } } }];
  M.top = c => { for (const l of lines) { const k = Math.min(1, l.t * 8), s = .4 * (k < 1 ? k * 1.1 : 1); if (seen(l.x, l.y, 6)) say(c, l.q, clamp(l.x, V.x - V.w / 2 + l.q.w * .2 + .1, V.x + V.w / 2 - l.q.w * .2 - .1), Math.max(l.y, V.y - V.h / 2 + 1.3), s); } if (!over && p.st === 'tired') { const near = hyp(H.x - p.x, (H.y - p.y) * 1.1) < 2.1, b = Math.abs(Math.sin(g.t * 6)) * .15; say(c, word(near ? 'A: Why?' : 'Go and ask!', { box: near ? '#e4322f' : '#fff3d0', col: near ? '#fff' : '#b3201a', k: 'ask' + near }), p.x, p.y - 2.75 * p.s - b - .5, near ? .56 : .44); } };
  M.camera = () => ({ x: (H.x * 1.4 + p.x) / 2.4, y: (H.y * 1.4 + p.y) / 2.4, vx: 0, vy: 0 }); M.yard = [2, 4.5, 12.7, 12.6]; return M;
}
