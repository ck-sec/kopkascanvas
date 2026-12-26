/* Game 1: five chickens in the yard. Run after them, press A to dive. Whoever is caught sits on your head. */
import { TAU, clamp, hyp } from './pen.js';

const YARD = [15.4, 27, 31.3, 35.15], COLS = ['', '#c98242', '#ffcf4a', '#8d7bb5', ''];
export function chickens(g, W) {
  const h = W.hero, { sound, land } = g, G = { onMap: true, onDone: null }; let birds = [], got = 0, t = 0, dive = 0, rest = 0, dx = 0, dy = 0, over = 0, on = false;
  G.start = () => { g.scene = W; W.mode = G; W.free = false; land.gone[1] = Math.max(land.gone[1], 5); W.stack = 0; W.bird = false; W.cols = []; sound.tune('farm'); h.x = 19; h.y = 33.6; h.d = 'r'; W.gather(); W.cam.x = 21; W.cam.y = 33; const f = W.people.find(p => p.look === 'farmer'); if (f) { f.x = 17.4; f.y = 31.8; f.mood = 'wow'; f.hop = true; }
    birds = [[22.4, 32], [25.2, 34.5], [21.6, 34.9], [26.2, 32.1], [16.6, 34.7]].map(([x, y], i) => ({ x, y, vx: 0, vy: 0, d: 'l', step: Math.random(), v: 4.35 + i * .13, tricks: [0, 1, 0, 1, 1][i], fl: 0, col: COLS[i], wow: 0, wait: Math.random(), kind: 'chicken', flap: 0 })); };
  G.go = () => { on = true; g.banner('Catch!', '', 'gold'); sound.cue(); g.wait(.75).then(() => g.banner('')); g.hint(`${g.padKey}<span>Run</span>${g.keyA()}<span>Dive</span>`); };
  G.update = dt => {
    const f = W.people.find(p => p.look === 'farmer'); if (!on) { h.on = false; for (const b of birds) roam(b, dt, 99); return; } t += dt; g.chips(`Chickens ${got}/5`, `${Math.floor(t)} s`);
    if (over) { over -= dt; h.on = false; if (over <= 0) { on = false; h.pose = null; if (f) f.hop = false; G.onDone({ stars: t < 17 ? 3 : t < 28 ? 2 : 1, score: Math.round(t * 10) / 10, text: `${t.toFixed(1)} seconds` }); } return; }
    if (rest > 0) { rest -= dt; h.on = false; if (rest <= 0) h.pose = null; }
    else if (dive > 0) { dive -= dt; const v = 10.5 * (.35 + dive * 2.6); land.move(h, dx * v * dt, dy * v * dt); if (Math.random() < .5) g.burst(h.x, h.y, 1, { v: .8, up: .5, g: 0, r: .1, col: '#f7e9c4', kind: 'puff', life: .4 }); if (dive <= 0) { rest = .26; g.shake(.12); sound.thud(); } }
    else { W.steer(dt, 5.1); if (g.pad.hitA) { let x = g.pad.x, y = g.pad.y; const l = hyp(x, y); if (l < .2) { x = { l: -1, r: 1 }[h.d] || 0; y = { u: -1, d: 1 }[h.d] || 0; /* straight at a chicken that is close */ let best = null, bd = 2.6; for (const b of birds) { const q = hyp(b.x - h.x, b.y - h.y); if (q < bd) { bd = q; best = b; } } if (best) { x = (best.x - h.x) / bd; y = (best.y - h.y) / bd; } } else { x /= l; y /= l; } dx = x; dy = y; if (Math.abs(x) > Math.abs(y) * .7) h.d = x < 0 ? 'l' : 'r'; else h.d = y < 0 ? 'u' : 'd'; dive = .3; h.pose = 'dive'; h.lean = 'lr'.includes(h.d) ? 1.05 : 0; h.arms = 'lr'.includes(h.d) ? [[-2.6, .34], [-2.8, .36]] : [[2.7, .34], [-2.7, .34]]; h.on = false; sound.fling(1); if (t > 3) g.hint(''); } }
    h.x = clamp(h.x, YARD[0] - .4, YARD[1] + .4); h.y = clamp(h.y, YARD[2] - .4, YARD[3] + .15);
    for (const b of birds) { const q = hyp(b.x - h.x, (b.y - h.y) * 1.1); roam(b, dt, q); if (q < (dive > 0 ? .8 : .42)) catchIt(b); }
    birds = birds.filter(b => !b.got);
  };
  function roam(b, dt, q) {
    /* some know a trick: at the last moment they flutter off to the side */
    if (b.tricks && on && q < (dive > 0 ? 1.45 : 1)) { b.tricks--; b.fl = .44; const s = Math.random() < .5 ? -1 : 1, ux = (b.x - h.x) / Math.max(.2, q), uy = (b.y - h.y) / Math.max(.2, q); b.vx = (ux * .5 - uy * s) * 7.6; b.vy = (uy * .5 + ux * s) * 6; sound.squawk(1); g.burst(b.x, b.y - .4, 7, { v: 2.6, up: 1, g: 3, r: .08, col: b.col || '#ffffff', kind: 'feather', life: .7 }); }
    if (b.fl > 0) { b.fl -= dt; b.x += b.vx * dt; b.y += b.vy * dt; edge(b); b.on = true; b.wow = 1; b.flap = Math.round((Math.sin(g.t * 34) + 1) * 1.5) / 3; if (Math.abs(b.vx) > .2) b.d = b.vx < 0 ? 'l' : 'r'; return; }
    let ax = 0, ay = 0; if (q < 3.1 && dive <= 0 || q < 2) { const k = 1 - q / 3.3; ax += (b.x - h.x) / Math.max(.3, q) * (2 + k * 4); ay += (b.y - h.y) / Math.max(.3, q) * (2 + k * 4); /* never into a corner: slide along the edge */ const cx = (YARD[0] + YARD[1]) / 2, cy = (YARD[2] + YARD[3]) / 2, ex = Math.max(0, Math.abs(b.x - cx) - 4.4), ey = Math.max(0, Math.abs(b.y - cy) - 1.05); ax -= Math.sign(b.x - cx) * ex * 4; ay -= Math.sign(b.y - cy) * ey * 7; b.wait = .3; if (!b.wow) { b.wow = 1; if (Math.random() < .4) sound.squawk(.6); } } else { b.wow = 0; b.wait -= dt; if (b.wait < 0) { b.wait = .8 + Math.random() * 1.6; const a = Math.random() * TAU; b.gx = Math.random() < .4 ? 0 : Math.cos(a) * 1.4; b.gy = b.gx ? Math.sin(a) : 0; } ax += (b.gx || 0) - b.vx; ay += (b.gy || 0) - b.vy; }
    for (const o of birds) if (o !== b) { const l = hyp(o.x - b.x, o.y - b.y); if (l < .8 && l > .01) { ax += (b.x - o.x) / l * 3; ay += (b.y - o.y) / l * 3; } }
    b.vx += ax * dt * 4.4; b.vy += ay * dt * 4.4; const m = b.wow ? b.v : 1.2, l = hyp(b.vx, b.vy); if (l > m) { b.vx *= m / l; b.vy *= m / l; } b.x += b.vx * dt; b.y += b.vy * dt; edge(b);
    const s = hyp(b.vx, b.vy); b.on = s > .25; b.step = (b.step + s * dt * 1.15) % 1; b.flap = b.wow ? .33 + .33 * Math.round((Math.sin(g.t * 22 + b.v * 9) + 1) / 2) : 0; if (Math.abs(b.vx) > .2) b.d = b.vx < 0 ? 'l' : 'r';
  }
  function edge(b) { if (b.x < YARD[0]) { b.x = YARD[0]; b.vx = Math.abs(b.vx); } if (b.x > YARD[1]) { b.x = YARD[1]; b.vx = -Math.abs(b.vx); } if (b.y < YARD[2]) { b.y = YARD[2]; b.vy = Math.abs(b.vy); } if (b.y > YARD[3]) { b.y = YARD[3]; b.vy = -Math.abs(b.vy); } }
  function catchIt(b) { b.got = true; got++; W.stack = got; W.cols.push(b.col); g.stop = .07; g.shake(.2); sound.squawk(1); sound.ding(got * 2, got === 5); g.burst(b.x, b.y - .5, 16, { v: 4, up: 2, g: 5, r: .1, col: b.col || '#ffffff', kind: 'feather', life: .8 }); const v = W.view(); g.pop(['One!', 'Two!', 'Three!', 'Four!', 'FIVE!'][got - 1], (h.x - W.cam.x) / v.w + .5, (h.y - 2.4 - got * .3 - W.cam.y) / v.h + .5, got === 5 ? 'gold big' : 'gold'); if (dive > 0) { dive = 0; rest = .08; } if (got === 5) { over = 1.5; h.pose = 'up'; h.arms = [[2.5], [-2.5]]; h.d = 'd'; h.lean = 0; h.mood = 'happy'; sound.win(3); g.hint(''); g.wait(2.5).then(() => { h.mood = null; }); } }
  G.actors = () => birds.filter(b => !b.got).map(b => W.being(b)); /* afterwards four of them walk around in the yard again */
  G.end = () => { h.pose = null; h.mood = null; W.stack = 0; W.cols = null; const f = W.people.find(p => p.look === 'farmer'); if (f) { f.hop = false; f.x = 20.3; f.y = 32.6; W.put(19, 32.9, 'r'); W.cam.y = 32.2 + W.view().h * .14; } [[23, 34.2], [24.4, 32.4], [17, 34], [21.6, 35]].forEach(([x, y], i) => W.addPerson({ kind: 'chicken', x, y, col: COLS[i], zone: 1, roam: 1.2, d: i % 2 ? 'l' : 'r' })); };
  G.peek = () => ({ birds, got, t, on }); G.tune = 'farm'; return G;
}
