/* The dodgeball match: who stands where, who throws, who is out. No drawing and no page access in here, so it can be tested on its own. */
export const DT = 1 / 60;
export const BALL = .19;
export const COURT = { w: 3.05, near: [.75, 4.25], far: [-4.6, -.75], wall: { x: 4.1, near: 5.3, far: -6 } };
const CATCH = .27, PERFECT = .09, MISS = .24, ROLL = .34, G = 9.5;

const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const hyp = Math.hypot;

/* Small repeatable random numbers, so a match can be replayed in a test. */
function random(seed) {
  let s = seed >>> 0;
  return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

export const FINAL = {
  foes: 5, captain: 3, hearts: 3, balls: 5,
  tempo: [2, .95], wind: [.68, .44], speed: [7.6, 11.4], lead: [.05, .7],
  lob: .26, heater: .13, pair: .26, react: .75, grab: .16
};

/* Every round is faster than the one before. After a loss the next try gets a little easier. */
export function rules(round = 1, ease = 0) {
  const r = Math.min(9, round - 1), e = Math.min(3, ease), F = FINAL;
  return {
    ...F, first: round === 1 && !ease ? 2.6 : 1.1,
    tempo: F.tempo.map(v => v * Math.pow(.9, r) * (1 + e * .2)), wind: F.wind.map(v => v * Math.pow(.95, r) * (1 + e * .07)), speed: F.speed.map(v => v * (1 + r * .055) * (1 - e * .05)),
    lob: Math.min(.5, F.lob * Math.pow(.85, r) + e * .06), heater: (F.heater + r * .045) * (1 - e * .28), pair: Math.min(.7, F.pair + r * .07) * (1 - e * .25), react: Math.min(.92, F.react + r * .025) * (1 - e * .1)
  };
}

export function createMatch(cfg = FINAL, seed = Date.now()) {
  const m = {
    cfg, r: random(seed), t: 0, phase: 'ready', pt: 0, ev: [], last: { a: false, b: false }, buf: { a: 0, b: 0 },
    score: 0, combo: 0, top: 0, outs: 0, catches: 0, perfects: 0, hits: 0, next: cfg.first || .9, dry: 0,
    p: { x: 0, z: 3.4, vx: 0, vz: 0, st: 'move', t: 0, ball: null, charge: 0, hearts: cfg.hearts, inv: 0, dir: [0, 0], fire: false, held: 0, aim: null, cool: 0, press: 9 },
    foes: [], balls: []
  };
  for (let i = 0; i < cfg.balls; i++) m.balls.push({ id: i, x: (i - (cfg.balls - 1) / 2) * 1.15, y: BALL, z: 0, vx: 0, vy: 0, vz: 0, g: G, live: false, by: null, holder: null, fire: false, hot: false, idle: 0, passed: false });
  for (let i = 0; i < cfg.foes; i++) m.foes.push({
    id: i, x: (i - (cfg.foes - 1) / 2) * 1.2, z: -3.9 - (i % 2) * .4, y: 0, vx: 0, vy: 0, vz: 0, st: 'roam', t: 0, ball: null, tx: 0, tz: -3.5, want: null, kind: 'fast', wind: .6, spin: 0, dodge: 0, wait: 0, bench: 0, lane: i
  });
  if (cfg.captain) m.foes.push({ id: cfg.foes, cap: true, guard: cfg.captain, x: 0, z: -7.1, y: .55, vx: 0, vy: 0, vz: 0, st: 'watch', t: 0, ball: null, tx: 0, tz: -3.6, want: null, kind: 'fast', wind: .6, spin: 0, dodge: 0, wait: 0, bench: 0, rally: 0 });
  return m;
}

const GONE = { out: 1, leave: 1, bench: 1, watch: 1, enter: 1 };
export const active = m => m.foes.filter(f => !GONE[f.st]);
export const heat = m => clamp(m.outs / Math.max(1, m.cfg.foes - 1) * .75 + m.t / 90 * .45, 0, 1);
const say = (m, k, o) => m.ev.push({ k, ...o });

function points(m, n) { m.score += Math.round(n * (1 + (m.combo - 1) * .5)); }
function chain(m) { m.combo++; if (m.combo > m.top) m.top = m.combo; }

/* Where and when will a flying ball cross the line z? */
export function crossing(b, z) {
  if (Math.abs(b.vz) < .5) return null;
  const t = (z - b.z) / b.vz;
  return t < -.05 ? null : { t, x: b.x + b.vx * t };
}

function launch(b, x, y, z, tx, ty, tz, v, g) {
  const d = hyp(tx - x, tz - z), t = d / v;
  b.x = x; b.y = y; b.z = z; b.vx = (tx - x) / t; b.vz = (tz - z) / t; b.vy = (ty - y + .5 * g * t * t) / t; b.g = g;
  b.holder = null; b.live = true; b.idle = 0; b.passed = false;
}

/* ---------- the captain ---------- */
function pickTarget(m, ix) {
  const p = m.p, all = active(m); if (!all.length) return null;
  let best = null, bs = 1e9;
  const want = p.x * .75 + ix * 2.1;
  for (const f of all) { const s = Math.abs(f.x - want) + (f === p.aim ? -.45 : 0) + (f.st === 'wind' ? -.3 : 0) + Math.abs(f.z) * .05; if (s < bs) { bs = s; best = f; } }
  return best;
}

function throwBall(m) {
  const p = m.p, b = p.ball, f = p.aim, fire = p.fire, v = fire ? 19 : lerp(12, 17, p.charge);
  const x = p.x + .25, z = p.z - .35;
  let tx = f ? f.x : p.x, tz = f ? f.z : -4.5;
  if (f) { const t = hyp(tx - x, tz - z) / v; tx = clamp(tx + f.vx * t * .8, -COURT.w, COURT.w); }
  launch(b, x, 1.2, z, tx, .95, tz, v, 3);
  b.by = 'p'; b.fire = fire; b.hot = false; b.power = p.charge;
  p.ball = null; p.st = 'throw'; p.t = 0; p.held = 0; p.fire = false;
  say(m, 'throw', { fire, power: p.charge });
  for (const o of active(m)) {
    if (o.cap || o.st === 'wind' || o.st === 'pick' || fire) continue;
    const c = crossing(b, o.z); if (!c || Math.abs(c.x - o.x) > .75) continue;
    const q = (v - 12) / 5, r = m.r();
    if (!o.ball && q < .35 && r < m.cfg.grab) { o.grab = true; continue; }
    if (r < m.cfg.react * (1 - q * .6)) { o.wait = .13 + m.r() * .1; o.dodge = o.x >= c.x ? 1 : -1; if (Math.abs(o.x + o.dodge) > COURT.w) o.dodge *= -1; }
  }
}

function stepPlayer(m, i) {
  const p = m.p, B = m.buf;
  if (i.a && !m.last.a) { B.a = .14; p.press = 0; } else { B.a = Math.max(0, B.a - DT); p.press += DT; }
  if (i.b && !m.last.b) B.b = .14; else B.b = Math.max(0, B.b - DT);
  m.last.a = i.a; m.last.b = i.b;
  p.t += DT; p.inv = Math.max(0, p.inv - DT); p.cool = Math.max(0, p.cool - DT);
  let ix = i.x, iz = i.y; const l = hyp(ix, iz); if (l > 1) { ix /= l; iz /= l; }
  let top = 4.8;
  const roll = () => {
    B.b = 0; p.st = 'roll'; p.t = 0; p.charge = 0;
    const d = l > .25 ? [ix / Math.min(1, l), iz / Math.min(1, l)] : [p.x > 0 ? -1 : 1, 0], n = hyp(d[0], d[1]) || 1;
    p.dir = [d[0] / n, d[1] / n]; say(m, 'roll');
  };
  if (p.st === 'move') {
    if (B.b && !p.cool) roll();
    else if (B.a) { B.a = 0; p.t = 0; if (p.ball) { p.st = 'charge'; p.charge = 0; } else { p.st = 'catch'; say(m, 'reach'); } }
  } else if (p.st === 'charge') {
    top = 3; p.charge = Math.min(1, p.charge + DT / .5);
    if (B.b && !p.cool) roll(); else if (!i.a) throwBall(m);
  } else if (p.st === 'throw') { top = 2.6; if (p.t > .18) p.st = 'move'; }
  else if (p.st === 'catch') { top = p.t < CATCH ? 2.8 : 1.6; if (p.t > CATCH + MISS) p.st = 'move'; }
  else if (p.st === 'got') { top = 1.6; if (p.t > .14) p.st = 'move'; }
  else if (p.st === 'hurt') { top = 0; if (p.t > .42) p.st = 'move'; }
  if (p.st === 'roll') {
    const s = 7.8 * (1 - .45 * (p.t / ROLL)); p.vx = p.dir[0] * s; p.vz = p.dir[1] * s;
    if (p.t > ROLL) { p.st = 'move'; p.cool = .16; p.vx *= .4; p.vz *= .4; }
  } else {
    const k = 1 - Math.exp(-DT * (p.st === 'hurt' ? 5 : 17));
    p.vx += (ix * top - p.vx) * k; p.vz += (iz * top - p.vz) * k;
  }
  p.x = clamp(p.x + p.vx * DT, -COURT.w, COURT.w); p.z = clamp(p.z + p.vz * DT, COURT.near[0], COURT.near[1]);
  p.aim = pickTarget(m, ix);
  if (p.ball) {
    p.held += DT; p.ball.x = p.x + .3; p.ball.y = .95; p.ball.z = p.z;
    if (p.held > 7 && p.st === 'move' && m.phase === 'play') { drop(m, p.ball, 0, -5.5); p.ball = null; p.held = 0; p.fire = false; say(m, 'slow'); }
  } else if (p.st === 'move' && !B.a) {
    for (const b of m.balls) if (!b.holder && !b.live && b.y < .9 && b.roll !== 'away' && hyp(b.x - p.x, b.z - p.z) < .72) { take(b, 'p'); p.ball = b; p.held = 0; say(m, 'pick'); break; }
  }
}

function take(b, who) { b.holder = who; b.live = false; b.fire = false; b.hot = false; b.by = null; b.idle = 0; b.roll = null; b.vx = b.vy = b.vz = 0; }
function drop(m, b, vx, vz, vy = 2.2) { b.holder = null; b.live = false; b.fire = false; b.hot = false; b.g = G; b.vx = vx; b.vz = vz; b.vy = vy; b.y = Math.max(b.y, .7); b.idle = 0; b.roll = vz < 0 ? 'away' : null; }

function hurt(m, b) {
  const p = m.p, d = Math.sign(b.vx) || 1;
  if (p.ball && !b.hot && p.st !== 'charge') {
    say(m, 'block', { x: p.x, z: p.z }); drop(m, p.ball, -d * 1.4, -2.6, 3.4); p.ball.roll = null; p.ball = null; p.held = 0; p.fire = false; p.inv = .35; p.vz = 2.4;
    b.live = false; b.g = G; b.vx = d * 1.8; b.vz = -2.2; b.vy = 3.2; return;
  }
  const early = p.st === 'catch' && p.t >= CATCH;
  if (p.ball) { drop(m, p.ball, -d, -1.5); p.ball.roll = null; p.ball = null; p.held = 0; }
  p.hearts--; m.hits++; m.combo = 0; p.fire = false; p.inv = 1.5; p.st = 'hurt'; p.t = 0; p.vx = d * 1.5; p.vz = 4.5; p.charge = 0;
  b.live = false; b.g = G; b.vx = d * 1.2; b.vz = -2.4; b.vy = 4; b.hot = false;
  say(m, 'hurt', { early, kind: b.by && b.by.kind, x: p.x, z: p.z, left: p.hearts });
  if (p.hearts <= 0) { m.phase = 'lost'; m.pt = 0; say(m, 'lost'); }
}

function catchBall(m, b) {
  const p = m.p, f = b.by, perfect = p.t <= PERFECT;
  take(b, 'p'); p.ball = b; p.held = 0; p.st = 'got'; p.t = 0; p.vz = 2.6;
  chain(m); m.catches++; if (perfect) m.perfects++;
  points(m, perfect ? 300 : 200);
  p.fire = perfect;
  const back = p.hearts < m.cfg.hearts; if (back) p.hearts++;
  say(m, 'caught', { perfect, x: p.x, z: p.z, back, from: f });
  if (f && f.cap) f.rally++; else if (f && !GONE[f.st]) knock(m, f, 0, 0, true);
}

/* ---------- the other team ---------- */
function knock(m, f, vx, vz, caught) {
  if (f.ball) { drop(m, f.ball, m.r() - .5, 1.2); f.ball.roll = null; f.ball = null; }
  if (f.want) f.want = null;
  f.st = 'out'; f.t = 0; f.caught = caught; f.vx = caught ? 0 : vx * .32; f.vz = caught ? 0 : vz * .32; f.vy = caught ? 3 : 4.6; f.spin = caught ? 0 : (m.r() < .5 ? -1 : 1) * (4 + m.r() * 4);
  m.outs++; f.bench = m.foes.filter(o => o.st === 'bench' || o.st === 'leave' || o.st === 'out').length - 1;
  if (active(m).length) return;
  const c = m.foes.find(o => o.st === 'watch');
  if (c) { c.st = 'enter'; c.t = 0; m.duel = true; say(m, 'duel'); } else { m.phase = 'won'; m.pt = 0; say(m, 'won'); }
}

function rejoin(m) {
  const f = m.foes.find(o => o.st === 'bench'); if (!f) return false;
  f.st = 'roam'; f.t = 0; f.y = 0; f.tx = 1.8; f.tz = -3; f.back = true; m.outs--; return true;
}

/* The team spreads out: whoever is left shares the width of the court. */
function laneX(m, f) { const all = active(m).filter(o => !o.cap), n = all.length, i = Math.max(0, all.indexOf(f)); return n < 2 ? 0 : lerp(-COURT.w + .35, COURT.w - .35, i / (n - 1)); }
function spot(m, f) { const w = active(m).length < 3 ? 1.6 : .75; f.tx = clamp(laneX(m, f) + (m.r() * 2 - 1) * w, -COURT.w, COURT.w); f.tz = lerp(-4.5, -2.1, m.r()); f.t = 0; f.until = .7 + m.r() * 1.3; }

function startWind(m, f, kind) {
  const h = heat(m), W = m.cfg.wind;
  f.st = 'wind'; f.t = 0; f.kind = kind; f.wind = lerp(W[0], W[1], h) * (kind === 'heater' ? 1.35 : kind === 'lob' ? .85 : 1); f.vx = f.vz = 0;
  say(m, 'wind', { kind, x: f.x, z: f.z });
}

function foeThrow(m, f) {
  const p = m.p, b = f.ball, h = heat(m), S = m.cfg.speed, L = m.cfg.lead, x = f.x - .25, z = f.z + .35;
  const v = f.kind === 'heater' ? 14.5 + h : f.kind === 'lob' ? hyp(p.x - x, p.z - z) / 1.2 : f.cap ? 9 + Math.min(6, f.rally * 1.25) : lerp(S[0], S[1], h) * (.93 + m.r() * .14);
  const t = hyp(p.x - x, p.z - z) / v, lead = f.kind === 'lob' ? .15 : lerp(L[0], L[1], h) * (.4 + m.r() * .6);
  const tx = clamp(p.x + p.vx * t * lead + (m.r() - .5) * .35, -COURT.w - .3, COURT.w + .3);
  launch(b, x, 1.25, z, tx, .9, p.z, v, f.kind === 'lob' ? G : 3);
  b.by = f; b.hot = f.kind === 'heater'; b.lob = f.kind === 'lob'; b.fire = false;
  f.ball = null; f.st = 'after'; f.t = 0;
  say(m, 'foeThrow', { kind: f.kind, x: f.x, z: f.z });
}

function stepFoe(m, f) {
  f.t += DT;
  const move = (tx, tz, s) => { const dx = tx - f.x, dz = tz - f.z, d = hyp(dx, dz), k = 1 - Math.exp(-DT * 9), q = d > .06 ? Math.min(s, d * 7) / d : 0; f.vx += (dx * q - f.vx) * k; f.vz += (dz * q - f.vz) * k; return d; };
  if (f.st === 'out') {
    f.vy -= 13 * DT; f.y += f.vy * DT; f.x += f.vx * DT; f.z += f.vz * DT;
    if (f.y < 0) { f.y = 0; if (f.vy < -2.4) { f.vy *= -.38; say(m, 'thud', { x: f.x, z: f.z }); } else f.vy = 0; f.vx *= .7; f.vz *= .7; }
    f.x = clamp(f.x, -3.7, 3.7); f.z = clamp(f.z, -5.6, 0);
    if (f.t > (f.caught ? .7 : 1.25)) { f.st = 'leave'; f.t = 0; f.y = 0; }
    return;
  }
  if (f.st === 'leave') { const tx = 3.85, tz = -4.3 + f.bench * .82; const d = move(tx, tz, 3.4); f.x += f.vx * DT; f.z += f.vz * DT; if (d < .15) { f.st = 'bench'; f.vx = f.vz = 0; f.x = tx; f.z = tz; } return; }
  if (f.st === 'bench' || f.st === 'watch') return;
  if (f.st === 'enter') { const k = clamp(f.t / .75, 0, 1); f.z = lerp(-7.1, -3.4, k); f.y = lerp(.55, 0, k) + Math.sin(k * Math.PI) * 1.9; if (k >= 1) { f.y = 0; f.st = 'guard'; f.t = 0; say(m, 'land', { x: f.x, z: f.z }); } return; }
  if (f.cap) { stepCaptain(m, f, move); return; }
  if (f.wait > 0) { f.wait -= DT; if (f.wait <= 0 && f.st !== 'wind') { f.st = 'dodge'; f.t = 0; } }
  /* in the first seconds the ball in front of the captain is left to him */
  const mine = m.balls.filter(b => !b.holder && !b.live && b.z < .4 && b.y < 1.2 && !(m.t < 3 && Math.abs(b.x - m.p.x) < .9));
  if (f.st === 'roam') {
    if (f.until === undefined) spot(m, f);
    const free = mine.filter(b => !m.foes.some(o => o !== f && o.want === b));
    if (free.length && m.phase === 'play') { let bb = null, bd = 1e9; for (const b of free) { const d = hyp(b.x - f.x, b.z - f.z); if (d < bd) { bd = d; bb = b; } } const closer = active(m).some(o => o !== f && o.st === 'roam' && hyp(bb.x - o.x, bb.z - o.z) < bd - .05); if (!closer) { f.st = 'fetch'; f.want = bb; f.t = 0; } }
    if (move(f.tx, f.tz, 1.9) < .2 || f.t > f.until) spot(m, f);
  } else if (f.st === 'fetch') {
    const b = f.want;
    if (!b || b.holder || b.live || b.z > .5) { f.st = 'roam'; f.want = null; spot(m, f); }
    else if (move(clamp(b.x, -COURT.w, COURT.w), clamp(b.z, COURT.far[0], COURT.far[1]), m.t < 2 ? 4.3 : 3.5) < .75 && hyp(b.x - f.x, b.z - f.z) < .8) { take(b, f); f.ball = b; f.want = null; f.st = 'pick'; f.t = 0; }
  } else if (f.st === 'pick') { move(f.x, f.z, 0); if (f.t > .2) { spot(m, f); f.st = 'hold'; f.tz = -1.4 - m.r() * 2.2; } }
  else if (f.st === 'hold') { if (move(f.tx, f.tz, 2.5) < .2) { const t = f.t; spot(m, f); f.t = t; f.tz = -1.3 - m.r() * 2.4; } }
  else if (f.st === 'wind') { move(f.x, f.z, 0); if (f.t >= f.wind) foeThrow(m, f); }
  else if (f.st === 'after') { move(f.x, f.z - .4, 1.2); if (f.t > .35) { f.st = 'roam'; spot(m, f); } }
  else if (f.st === 'dodge') { f.vx = f.dodge * 5.2 * (1 - f.t); f.vz = 0; if (f.t > .32) { f.st = f.ball ? 'hold' : 'roam'; f.want = null; if (!f.ball) spot(m, f); else { f.tx = f.x; f.tz = f.z; } } }
  if (f.st !== 'dodge') for (const o of m.foes) if (o !== f && o.st !== 'out' && o.st !== 'bench' && o.st !== 'leave') { const dx = f.x - o.x, dz = f.z - o.z, d = hyp(dx, dz); if (d < 1.05 && d > .01) { f.vx += dx / d * (1.05 - d) * 1.6; f.vz += dz / d * (1.05 - d) * .8; } }
  f.x = clamp(f.x + f.vx * DT, -COURT.w - .1, COURT.w + .1); f.z = clamp(f.z + f.vz * DT, COURT.far[0], COURT.far[1]);
  if (f.ball) { f.ball.x = f.x - .3; f.ball.y = .95; f.ball.z = f.z; }
}

/* Their captain fights alone: he catches what you throw and sends it straight back, faster every time. */
function stepCaptain(m, f, move) {
  const free = m.balls.filter(b => !b.holder && !b.live && b.z < .4 && b.y < 1.2);
  if (f.st === 'guard') {
    let tx = f.x * .5 + m.p.x * .35, tz = -3.5;
    const b = m.balls.find(o => o.live && o.by === 'p');
    if (b) { const c = crossing(b, f.z); if (c) tx = c.x; }
    else if (free.length && !f.ball && f.t > .5) { let bb = free[0]; for (const o of free) if (hyp(o.x - f.x, o.z - f.z) < hyp(bb.x - f.x, bb.z - f.z)) bb = o; tx = bb.x; tz = bb.z; if (hyp(bb.x - f.x, bb.z - f.z) < .8) { take(bb, f); f.ball = bb; f.st = 'hold'; f.t = 0; f.rally = 0; } }
    move(clamp(tx, -COURT.w, COURT.w), clamp(tz, COURT.far[0], COURT.far[1]), b ? 7 : 3.6);
  } else if (f.st === 'stagger') { move(f.x, f.z - 1.2, 3); if (f.t > .3) { f.st = 'hold'; f.t = 0; } }
  else if (f.st === 'hold') { move(clamp(m.p.x * .4, -2, 2), -2.9, 2.6); if (f.t > (f.rally ? .16 : .7) && m.phase === 'play') { startWind(m, f, 'fast'); f.wind = Math.max(.3, .56 - f.rally * .07); } }
  else if (f.st === 'wind') { move(f.x, f.z, 0); if (f.t >= f.wind) { foeThrow(m, f); f.st = 'guard'; f.t = 0; } }
  f.x = clamp(f.x + f.vx * DT, -COURT.w, COURT.w); f.z = clamp(f.z + f.vz * DT, COURT.far[0], COURT.far[1]);
  if (f.ball) { f.ball.x = f.x - .3; f.ball.y = .95; f.ball.z = f.z; }
}

/* Decides who throws next, and how. It gets faster the fewer of them are left. */
function direct(m) {
  const c = m.cfg, h = heat(m); m.next -= DT;
  const ready = active(m).filter(f => !f.cap && f.st === 'hold' && f.t > .2), busy = active(m).filter(f => f.st === 'wind').length;
  if (m.next <= 0) {
    if (ready.length && busy < (h > .55 ? 2 : 1)) {
      const n = Math.floor(m.r() * ready.length), f = ready[n], r = m.r();
      const first = m.catches + m.hits === 0 && m.t < 7;
      startWind(m, f, first ? 'lob' : r < c.lob * (1 - h * .6) ? 'lob' : r < c.lob + c.heater * (.4 + h * 1.4) ? 'heater' : 'fast');
      m.next = lerp(c.tempo[0], c.tempo[1], h) * (.75 + m.r() * .5);
      if (ready.length > 1 && m.r() < c.pair * (.25 + h * 1.3)) m.next = .16 + m.r() * .16;
    } else m.next = .08;
  }
  /* Keep both sides supplied: a ball that nobody uses is rolled over to the team without one. */
  const theirs = m.balls.some(b => b.live || (b.holder && b.holder !== 'p') || (!b.holder && (b.z < .4 || b.roll === 'away')));
  m.dry = theirs ? 0 : m.dry + DT;
  const spare = m.balls.filter(b => !b.holder && !b.live && b.z >= .4 && b.roll !== 'away');
  if (spare.length && (m.dry > .8 || spare.length + (m.p.ball ? 1 : 0) > 3)) {
    let far = spare[0]; for (const b of spare) if (hyp(b.x - m.p.x, b.z - m.p.z) > hyp(far.x - m.p.x, far.z - m.p.z)) far = b;
    far.roll = 'away'; far.vz = -5.2; far.vx = -far.x * .3; far.vy = 2.4; m.dry = 0; say(m, 'return', { x: far.x, z: far.z });
  }
  const mineFree = spare.length || m.p.ball || m.balls.some(b => b.live);
  m.thirst = mineFree ? 0 : (m.thirst || 0) + DT;
}

/* ---------- balls ---------- */
function stepBall(m, b) {
  if (b.holder) return;
  const pz = b.z, px = b.x;
  b.vy -= b.g * DT; b.x += b.vx * DT; b.y += b.vy * DT; b.z += b.vz * DT; b.idle += DT;
  if (b.y < BALL) {
    b.y = BALL; const hard = b.vy < -1.4;
    if (b.live) { b.live = false; b.hot = false; b.fire = false; b.g = G; }
    if (hard) say(m, 'bounce', { x: b.x, z: b.z, v: -b.vy });
    b.vy = hard ? -b.vy * .56 : 0; if (hard) { b.vx *= .8; b.vz *= .8; }
  }
  if (b.y <= BALL + .001) {
    const k = Math.exp(-DT * (b.roll === 'away' ? .25 : 1.5)); b.vx *= k; b.vz *= k;
    const edge = COURT.w - .1;
    if (b.x > edge) b.vx -= 5 * DT; if (b.x < -edge) b.vx += 5 * DT;
    if (b.z > COURT.near[1] - .1) b.vz -= 5 * DT; if (b.z < COURT.far[0] + .1) b.vz += 5 * DT;
    if (Math.abs(b.z) < .5 && !b.roll && b.idle > 2) b.vz += (b.z >= 0 ? 1 : -1) * 1.6 * DT;
  }
  if (b.roll === 'away' && b.z < -1.2) { b.roll = null; }
  const X = COURT.wall;
  if (Math.abs(b.x) > X.x) { b.x = Math.sign(b.x) * X.x; b.vx *= -.5; wall(m, b); }
  if (b.z > X.near) { b.z = X.near; b.vz *= -.34; wall(m, b); }
  if (b.z < X.far) { b.z = X.far; b.vz *= -.42; wall(m, b); }
  if (!b.live) return;
  if (b.by === 'p') {
    for (const f of active(m)) {
      const d = hyp(b.x - f.x, b.z - f.z);
      if (d < (f.cap ? .7 : .52) && b.y < 1.75) {
        if (f.cap && f.guard > 0) {
          if (f.ball) { drop(m, f.ball, 1.5, 1); f.ball.roll = null; }
          f.guard -= b.fire ? 2 : 1; f.rally++; take(b, f); f.ball = b; f.st = 'stagger'; f.t = 0; chain(m); points(m, 100);
          say(m, 'guard', { x: f.x, z: f.z, left: Math.max(0, f.guard), rally: f.rally }); return;
        }
        if (f.grab && !f.ball && f.st !== 'wind') {
          f.grab = false; take(b, f); f.ball = b; f.want = null; f.st = 'hold'; f.t = 0; f.tx = f.x; f.tz = -2; m.combo = 0;
          say(m, 'stolen', { x: f.x, z: f.z, back: rejoin(m) }); return;
        }
        if (f.ball && f.st !== 'wind' && !b.fire && b.power < .9) {
          say(m, 'foeBlock', { x: f.x, z: f.z }); drop(m, f.ball, (m.r() - .5) * 2, 1, 3); f.ball.roll = null; f.ball = null; f.st = 'after'; f.t = 0; f.vz = -2.5;
          b.live = false; b.g = G; b.vx = (m.r() - .5) * 2; b.vz = 3.4; b.vy = 3.4; return;
        }
        const vx = b.vx, vz = b.vz, all = b.fire ? active(m).filter(o => hyp(o.x - f.x, o.z - f.z) < 1.15) : [f];
        b.live = false; b.fire = false; b.g = G; b.vx = -vx * .06 + (m.r() - .5) * 1.4; b.vz = 1.7 + m.r(); b.vy = 5;
        let n = 0; for (const o of all) { chain(m); n++; points(m, 100 * n + (o.st === 'wind' ? 50 : 0)); const c = o.st === 'wind'; say(m, 'out', { x: o.x, z: o.z, n, of: all.length, counter: c, fire: all.length > 1 || b.fire }); knock(m, o, o === f ? vx : (o.x - f.x) * 9, vz, false); }
        return;
      }
    }
    return;
  }
  /* A ball from the other team: catch it, block it, or get out of the way. */
  const p = m.p, dx = b.x - p.x, dz = b.z - p.z;
  if (m.phase !== 'play') return;
  if (p.st === 'catch' && p.t < CATCH && Math.abs(dx) < .82 && dz > -.95 && dz < .35 && b.y < 2.1) { catchBall(m, b); return; }
  const rolling = p.st === 'roll' && p.t < ROLL * .92;
  if (!rolling && p.inv <= 0 && hyp(dx, dz) < .4 && b.y < 1.7) { hurt(m, b); return; }
  if (!b.passed && pz < p.z && b.z >= p.z) {
    b.passed = true; const x = px + (b.x - px) * ((p.z - pz) / (b.z - pz || 1)), near = Math.abs(x - p.x);
    if (near < .85 && p.inv <= 0 && b.y < 1.8) { points(m, 25); say(m, 'close', { x: p.x, z: p.z, roll: p.st === 'roll' }); }
  }
}
function wall(m, b) { if (b.live) { b.live = false; b.hot = false; b.fire = false; b.g = G; say(m, 'wall', { x: b.x, z: b.z }); } }

/* One step of 1/60 s. i = { x, y, a, b }. Returns what happened, for sound and pictures. */
export function step(m, i) {
  m.ev = []; m.pt += DT;
  if (m.phase === 'ready') { m.last.a = i.a; m.last.b = i.b; if (m.pt > (m.cfg.ready || 2.1)) { m.phase = 'play'; m.pt = 0; say(m, 'go'); } return m.ev; }
  if (m.phase === 'play') { m.t += DT; stepPlayer(m, i); }
  for (const f of m.foes) stepFoe(m, f);
  if (m.phase === 'play') direct(m);
  for (const b of m.balls) stepBall(m, b);
  return m.ev;
}

export function stars(m) { return m.phase !== 'won' ? 0 : clamp(m.p.hearts, 1, 3); }
