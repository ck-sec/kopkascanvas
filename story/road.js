/* One road: run across the board and lay it, piece by piece, before the mail gets there. The jungle does what it can. */
import { rgb } from './gl.js';
import { drawToy, GUIDE, POSTS } from './toys.js';
import { createBody, pose } from './pose.js';
import { kit } from './nature.js';
import { createParts, C } from './parts.js';
import { buildJungle, CELL, COLS, ROWS, X, Z, MAIL, slab, posts, mark, hut, grille, monkey, rhino, croc, vines, carrier } from './jungle.js';

const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, PI = Math.PI, ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, any = a => a[Math.random() * a.length | 0];
/* directions: 0 away from us, 1 right, 2 towards us, 3 left */
const DC = [0, 1, 0, -1], DR = [1, 0, -1, 0], back = d => (d + 2) % 4, near = (a, b) => { let d = (b - a) % (PI * 2); if (d > PI) d -= PI * 2; if (d < -PI) d += PI * 2; return d; };
const BIG = { ...GUIDE, size: 1.42 };
export const BOARDS = [
  { name: 'The first road', sub: 'Lay it before the mail gets there.', start: 1, goal: 4, rocks: [[3, 2], [0, 4], [4, 4]], huts: [], v: .3, lead: 8, grace: 1.9, first: [0, 0, 1, 1, 0, 1], events: [] },
  { name: 'One road for all', sub: 'The gate waits for every hut.', start: 4, goal: 1, rocks: [[1, 1], [4, 5]], huts: [[2, 2, 1], [4, 4, 1]], river: 3, v: .35, lead: 8, grace: 1.7, first: [0, 1, 0, 1, 0, 0], events: [[13, 'monkey'], [23, 'vine'], [31, 'monkey']] },
  { name: 'Sixty-seven', sub: 'Everybody is watching now.', start: 0, goal: 5, rocks: [[2, 1], [4, 2], [0, 5]], huts: [[1, 3, 4], [4, 4, 4], [2, 6, 4]], v: .35, lead: 9, grace: 1.8, first: [0, 1, 1, 0, 1, 0], events: [[12, 'stampede'], [22, 'vine'], [31, 'monkey'], [42, 'stampede']], all: 67 }
];
const RHYME = { monkey: ['Small hands, long tail, a friendly grin.', 'Your road is gone if you let them in.'], vine: ['It’s green, it’s quick, it never sleeps.', 'What you don’t cut, the jungle keeps.'], stampede: ['The ground is humming. Can you hear?', 'Three heavy guests. Keep that row clear.'], river: ['A bend is pretty, a bend is neat.', 'But only straight ones keep dry feet.'] };

export function createRoad({ G, ui, sound, calm = false }) {
  const K = kit(G, false), fx = createParts(G), me = createBody(0), lead = createBody(0), inp = { x: 0, y: 0, a: false, b: false };
  let mode = 'idle', phase = '', pt = 0, time = 0, L = BOARDS[0], stage = 0, endless = false, finish = null, lap = 0, ease0 = 0, acc = 0, slow = 0, shake = 0;
  let grid = [], path = [], open = null, done = false, hand = null, queue = [], flyT = 1;
  let p = { c: 0, r: 0, nc: 0, nr: 0, q: 1, T: .18, d: 0, buf: -1, bt: 0, hop: 1, stun: 0 }, cell = [0, 0];
  let s = -1.4, wait = 0, edge = 0, hold = 0, jaw = 0, bite = 0, jump = 1, jumpFrom = 0, hurry = 0, hearts = 3, score = 0, count = 1, tail = 2, best = 0, lost = 0, evs = [], evT = 0, guests = [], herd = null, huts = [], miss = [], run = -1, told = {}, bars = 1;
  const cam = { x: 0 };
  const quake = q => { if (!calm) shake = Math.max(shake, q); }, buzz = v => { try { navigator.vibrate && navigator.vibrate(v); } catch { /* not allowed here */ } };
  const pop = (t, cls, a, b, c) => { const [u, v] = G.project(a, b, c), w = Math.min(.46, t.length * (cls.includes('big') ? .034 : cls.includes('small') ? .017 : .021)); ui.pop(t, cls, clamp(u, w, 1 - w), clamp(v, .16, .84)); };
  const at = (c, r) => grid[r * COLS + c], inside = (c, r) => c >= 0 && c < COLS && r >= 0 && r < ROWS, rock = (c, r) => L.rocks.some(o => o[0] === c && o[1] === r) || huts.some(o => o.c === c && o.r === r), ends = t => t.bend ? [t.a, (t.a + 1) % 4] : [t.a % 2, t.a % 2 + 2];

  /* ---------- the road ---------- */
  /* follows the road from the start to the place where it stops */
  const left = () => huts.filter(h => h.home && !path.some(q => Math.abs(h.c - q.c) + Math.abs(h.r - q.r) === 1));
  function trace() { route(); miss = left(); }
  function route() {
    path = []; done = false; open = null; let c = L.start, r = 0, from = 2;
    for (;;) {
      if (!inside(c, r) || rock(c, r)) { open = { c, r, from, wall: true }; return; } const t = at(c, r); if (!t || t.vine >= 1) { open = { c, r, from, vine: !!t }; return; }
      const e = ends(t); if (!e.includes(from)) { open = { c, r, from, bad: true }; return; } const out = e[0] === from ? e[1] : e[0]; path.push({ c, r, from, out, t }); if (c === L.goal && r === ROWS - 1 && out === 0) { miss = left(); if (!miss.length) done = true; else open = { c, r: ROWS, from: 2, wall: true, shut: true }; return; } c += DC[out]; r += DR[out]; from = back(out);
    }
  }
  /* where the road would come from if a piece lay here; -1 = no road next to it */
  const inlet = (c, r) => { const i = path.findIndex(q => q.c === c && q.r === r); return i >= 0 ? path[i].from : open && open.c === c && open.r === r ? open.from : -1; };
  const good = (c, r, d) => { const a = c + DC[d], b = r + DR[d]; if (c === L.goal && r === ROWS - 1 && d === 0) return -50; if (!inside(a, b) || rock(a, b) || at(a, b) && path.some(q => q.c === a && q.r === b)) return 99; const h = miss.map(q => Math.abs(q.c - a) + Math.abs(q.r - b)).sort((m, n) => m - n)[0]; return Math.min(Math.abs(L.goal - a) + (ROWS - 1 - b), h === undefined ? 99 : h + 1); };
  /* turns a piece so that it fits to the road, if there is one here */
  function fit(t, c, r) { const f = inlet(c, r); if (f < 0) return; if (!t.bend) t.a = f % 2; else { const a = f, b = (f + 3) % 4; if (t.a === a || t.a === b) { if (good(c, r, t.a === a ? (f + 1) % 4 : (f + 3) % 4) < 99) return; } t.a = good(c, r, (f + 1) % 4) <= good(c, r, (f + 3) % 4) ? a : b; } }
  function another() { if (!queue.length && L.first && !lap) queue = L.first.slice(); while (queue.length < 6) { const n = queue.length, l = queue[n - 1], m = queue[n - 2]; queue.push(l === m && l !== undefined ? 1 - l : Math.random() < .52 ? 1 : 0); } const b = queue.shift(); hand = { bend: b, a: hand ? hand.a : 0, va: 0 }; flyT = 0; }
  const NO = (t, y = 1.9) => { pop(t, 'red small', X(cell[0]), y, Z(cell[1])); sound.nope(); };
  function lay() {
    if (phase !== 'build' || p.stun > 0) return; const [c, r] = cell, t = at(c, r); if (done) return;
    if (t && t.vine > 0) { t.vine = 0; score += 30; ui.score(score, 1); sound.chop(1); fx.burst(X(c), .4, Z(r), 14, [rgb('#3da552'), rgb('#7ed36a'), rgb('#ff6b8a')], 4, .12, 4); pop('CUT', 'mint', X(c), 1.6, Z(r)); trace(); p.hop = 0; return; }
    if (t && t.gold) { NO('ALREADY WALKED ON'); return; } if (r === L.river && hand.bend) { NO('NO BENDS ON WATER'); return; }
    if (t) { const b = t.bend; t.bend = hand.bend; hand.bend = b; fit(t, c, r); t.new = 0; fit(hand, c, r); sound.lay(1); } else { grid[r * COLS + c] = { bend: hand.bend, a: hand.a, va: hand.va, new: 0, gold: 0, vine: 0 }; another(); sound.lay(0); best = Math.max(best, path.length); }
    p.hop = 0; buzz(14); const n = path.length, was = open, shut = open && open.shut; trace(); if (open && open.shut && !shut) { pop('SOMEBODY IS MISSING', 'red small', X(L.goal), 2.2, Z(ROWS - 1)); sound.nope(); } fx.dust(X(c), Z(r), 6, C.dust); if (path.length > n || done) { score += 5; ui.score(score, 1); if (edge > .5 && was) { score += 40; ui.score(score, 1); pop('JUST IN TIME', 'gold', X(c), 1.9, Z(r)); sound.good(2); edge = 0; } }
    if (done) { hurry = 0; sound.good(5); const left = Math.max(0, path.length - s); score += Math.round(left) * 20; ui.score(score, 1); pop('THROUGH!', 'gold big', X(L.goal), 2.4, Z(ROWS - 1)); ui.tip(null); guests.forEach(g => { if (g.st !== 'gone') flee(g); }); }
  }
  function turn() {
    if (phase !== 'build' || p.stun > 0) return; const [c, r] = cell, t = at(c, r), o = t && !t.gold && !(t.vine > 0) ? t : t ? null : hand; if (!o) { NO(t.gold ? 'ALREADY WALKED ON' : 'CUT IT FIRST'); return; }
    const f = inlet(c, r); if (o.bend && f >= 0) o.a = o.a === f ? (f + 3) % 4 : f; else o.a = (o.a + 1) % (o.bend ? 4 : 2); sound.turn(); if (o === t) trace();
  }

  /* ---------- walking ---------- */
  const want = () => { const a = Math.abs(inp.x), b = Math.abs(inp.y); return Math.max(a, b) < .45 ? -1 : a > b ? inp.x > 0 ? 1 : 3 : inp.y < 0 ? 0 : 2; };
  function steer(dt) {
    const d = want(); if (d >= 0 && d !== p.last) { p.buf = d; p.bt = .2; } p.last = d; p.bt -= dt; if (p.bt <= 0) p.buf = -1; if (p.stun > 0) { p.stun -= dt; return; }
    if (p.q < 1) { p.q += dt / p.T; if (p.q >= 1) { p.c = p.nc; p.r = p.nr; } } if (p.q >= 1) { const over = p.q > 1 && p.q < 2 ? p.q - 1 : 0, w = d >= 0 ? d : p.buf; p.q = 1; if (w >= 0) { p.buf = -1; p.d = w; const c = p.c + DC[w], r = p.r + DR[w]; if (inside(c, r) && !rock(c, r)) { p.nc = c; p.nr = r; p.q = Math.min(.5, over); p.T = r === L.river && !at(c, r) || p.r === L.river && !at(p.c, p.r) ? .3 : .175; if (r === L.river && !at(c, r)) sound.splash2(); else sound.step(false); } } }
    const n = p.q < .5 ? [p.c, p.r] : [p.nc, p.nr]; if (n[0] !== cell[0] || n[1] !== cell[1]) { cell = n; if (!at(...cell)) fit(hand, ...cell); }
  }
  const mine = () => { const q = clamp(p.q, 0, 1); return [lerp(X(p.c), X(p.nc), q), lerp(Z(p.r), Z(p.nr), q)]; };

  /* ---------- the mail ---------- */
  /* where somebody is after s fields of road */
  function where(q) {
    if (q < 0) return [X(L.start), Z(0) + CELL / 2 - q * CELL, PI]; if (q >= path.length) { if (!path.length) return [X(L.start), Z(0) + CELL / 2 - Math.min(q, .25) * CELL, PI]; const e = path[path.length - 1], o = q - path.length, k = done ? o : Math.min(o, .3); return [X(e.c) + DC[e.out] * CELL * (.5 + k), Z(e.r) - DR[e.out] * CELL * (.5 + k), Math.atan2(DC[e.out], -DR[e.out])]; }
    const e = path[q | 0], f = q % 1, x = X(e.c), z = Z(e.r), h = CELL / 2, ax = DC[e.from] * h, az = -DR[e.from] * h, bx = DC[e.out] * h, bz = -DR[e.out] * h, u = (1 - f) * (1 - f), w = f * f; return [x + ax * u + bx * w, z + az * u + bz * w, Math.atan2(bx * f - ax * (1 - f), bz * f - az * (1 - f))];
  }
  function march(dt) {
    if (wait > 0) { wait -= dt; if (!stage && !path.length) wait = Math.max(wait, 5); /* nobody starts before the first piece lies there */ ui.clock(clamp(wait / L.lead, 0, 1)); if (wait <= 0) { ui.clock(-1); sound.horn(); pop('HERE THEY COME', 'gold', X(L.start), 1.6, Z(0) + 1.2); } s = Math.min(-.55, s + dt * .12); return; }
    if (jump < 1) { jump += dt / .55; s = lerp(jumpFrom, jumpFrom - 1.15, ease(jump)); return; } if (hold > 0) { hold -= dt; return; }
    if (done) hurry = Math.min(1, hurry + dt * 1.6); const v = L.v * (1 + lap * .14) * Math.pow(.9, ease0) * (1 + hurry * 9), end = path.length, was = Math.floor(s);
    if (s < end || done) { s += v * dt; if (!done && s > end) s = end; edge = Math.max(0, edge - dt * 3); } else { if (!edge) sound.gasp(); edge += dt; if (edge > L.grace) chomp(); }
    const i = Math.floor(s); if (i > was && i >= 0 && i < path.length) { const e = path[i]; e.t.gold = .01; score += 10; ui.score(score, 1); sound.tock(i); for (const h of huts) if (h.home && Math.abs(h.c - e.c) + Math.abs(h.r - e.r) === 1) join(h); }
    if (done && s > path.length + .4 && phase === 'build') through();
  }
  function join(h) { h.home = false; h.t = 0; count += h.n; tail = Math.min(9, tail + 2); score += 150; ui.score(score, 1); ui.goal(count, L.of, L.of > 1 ? 'companies' : 'company'); pop('+' + h.n, 'gold big', X(h.c), 2.2, Z(h.r)); sound.cheerlet(2); fx.burst(X(h.c), 1.2, Z(h.r), 16, [rgb(MAIL[h.k][0]), C.white, C.gold], 4.5, .12, 4); }
  function chomp() { const [x, z] = where(s); hearts--; lost++; edge = 0; bite = .5; jump = 0; jumpFrom = s; hold = 2.6; path.forEach((q, i) => { if (i > s - 1.2) q.t.gold = 0; }); ui.hearts(hearts, 3, 'hurt'); ui.hit(); sound.chomp(); quake(.8); slow = .07; buzz([40, 40, 70]); pop('SNAP!', 'red big', x, 1.9, z); if (hearts <= 0) { phase = 'down'; pt = 0; sound.lose(); sound.tune(''); ui.tip(null); ui.clock(-1); } }
  function through() { phase = 'home'; pt = 0; run = L.all ? 0 : -1; sound.win(); ui.tip(null); ui.clock(-1); ui.banner(L.all ? 'One road.' : lost ? 'Made it!' : 'Dry feet!', L.all ? 'And now everybody walks it.' : count > 1 ? count + ' companies on the same road.' : 'The first one is on the other side.', 'done'); if (L.all) sound.drum(); }

  /* ---------- the jungle answers ---------- */
  function tell(k) { if (told[k] && Math.random() < .5) return; told[k] = 1; ui.rhyme(...RHYME[k]); sound.omen(); }
  const loose = n => path.map((q, i) => ({ ...q, i })).filter(q => q.i > s + n && !(q.t.vine > 0) && !q.t.busy);
  function events(dt) {
    evT += dt; if (done) return; while (evs.length && evs[0][0] <= evT) { const k = evs[0][1]; if (begin(k)) evs.shift(); else { evs[0][0] = evT + 1; break; } } if (endless && !evs.length) evs.push([evT + 7 + Math.random() * 4 - Math.min(3, lap * .5), any(lap ? ['monkey', 'vine', 'stampede'] : ['monkey', 'vine'])]);
  }
  function begin(k) {
    if (k === 'stampede') { if (herd) return false; const rows = [...new Set(loose(.6).map(q => q.r))].filter(r => r !== L.river), r = rows.length ? any(rows) : 1 + Math.random() * (ROWS - 2) | 0; if (r === L.river) return false; herd = { r, t: 0, side: Math.random() < .5 ? -1 : 1, hit: {} }; tell(k); sound.rumble(); return true; }
    const l = loose(k === 'vine' ? 1.6 : 1.9); if (!l.length) return false; const q = l[Math.min(l.length - 1, k === 'vine' ? Math.random() * l.length | 0 : l.length - 1)]; tell(k);
    if (k === 'vine') q.t.vine = .01; else { const sd = X(q.c) < 0 ? -1 : 1; q.t.busy = true; guests.push({ st: 'run', x: sd * 7.6, z: Z(q.r) - 1.5, c: q.c, r: q.r, tile: q.t, t: 0, yaw: 0, sd }); sound.monkey(); } return true;
  }
  function flee(g, load) { g.st = 'flee'; g.load = load; g.tile.busy = false; g.t = 0; }
  function guest(g, dt) {
    g.t += dt; const [x, z] = mine(), tx = g.st === 'flee' ? g.sd * 8.4 : X(g.c), tz = g.st === 'flee' ? g.z : Z(g.r), dx = tx - g.x, dz = tz - g.z, l = Math.hypot(dx, dz);
    if (g.st === 'run' || g.st === 'flee') { const v = (g.st === 'flee' ? 7.5 : 5.2) * dt; if (l > v) { g.x += dx / l * v; g.z += dz / l * v; g.yaw = Math.atan2(dx, dz); } else if (g.st === 'flee') { g.st = 'gone'; } else { g.st = 'sit'; g.t = 0; g.yaw = 0; g.x = tx; g.z = tz; } }
    if (g.st === 'run' || g.st === 'sit') { if (at(g.c, g.r) !== g.tile || g.tile.gold) return flee(g); if (Math.hypot(x - g.x, z - g.z) < 1.75 && p.stun <= 0) { score += 50; ui.score(score, 1); pop('SHOO!', 'mint', g.x, 1.8, g.z); sound.monkey(1); fx.dust(g.x, g.z, 8); return flee(g); } }
    if (g.st === 'sit' && g.t > 3.3) { grid[g.r * COLS + g.c] = undefined; trace(); pop('HEY!', 'red', g.x, 1.9, g.z); sound.monkey(); sound.nope(); flee(g, g.tile); if (cell[0] === g.c && cell[1] === g.r) fit(hand, ...cell); }
  }
  const HERD = 14.5; const beast = i => herd.side * (-9 - i * 2.3) + herd.side * Math.max(0, herd.t - 2.1) * HERD;
  function stampede(dt) {
    const h = herd; h.t += dt; if (h.t < 2.1) { quake(.08 + h.t * .06); return; } quake(.5); const [x, z] = mine();
    for (let i = 0; i < 3; i++) { const b = beast(i); for (let c = 0; c < COLS; c++) if (!h.hit[c] && Math.abs(b - X(c)) < .5) { h.hit[c] = 1; const t = at(c, h.r); if (t && !t.gold) { t.a = (t.a + 1) % (t.bend ? 4 : 2); t.new = .6; trace(); sound.lay(1); fx.dust(X(c), Z(h.r), 5); } } if (p.stun <= 0 && !h.me && Math.abs(b - x) < .9 && Math.abs(z - Z(h.r)) < .8) { h.me = 1; p.stun = 1.15; me.t0 = 0; buzz(60); sound.hurt(); pop('OUCH', 'red big', x, 2, z); fx.burst(x, 1, z, 12, [C.white, C.gold], 4, .12); } }
    if (h.t > 4.4) herd = null;
  }

  /* ---------- one board ---------- */
  function solve(o) { const seen = new Set(), key = (c, r) => r * COLS + c, no = new Set([...o.rocks, ...o.huts].map(q => key(q[0], q[1]))), hit = new Set(); let n = 0; const go = (c, r, from) => { if (++n > 4000 || c < 0 || r < 0 || c >= COLS || r >= ROWS || no.has(key(c, r)) || seen.has(key(c, r))) return false; const add = o.huts.filter(h => !hit.has(h) && Math.abs(h[0] - c) + Math.abs(h[1] - r) === 1); add.forEach(h => hit.add(h)); seen.add(key(c, r)); if (c === o.goal && r === ROWS - 1 && hit.size === o.huts.length) return true; for (const d of [0, 1, 3, 2]) { if (d === from || r === o.river && d % 2) continue; if (go(c + DC[d], r + DR[d], back(d))) return true; } seen.delete(key(c, r)); add.forEach(h => hit.delete(h)); return false; }; return go(o.start, 0, 2); }
  function shuffle(n) {
    for (let i = 0; i < 300; i++) { const river = n % 3 === 1 ? 2 + Math.random() * 3 | 0 : undefined, o = { start: Math.random() * COLS | 0, goal: Math.random() * COLS | 0, rocks: [], huts: [], river, seed: n * 7 + i }, free = (c, r) => r !== river && !(c === o.start && r < 2) && !(c === o.goal && r > ROWS - 3) && ![...o.rocks, ...o.huts].some(q => Math.abs(q[0] - c) + Math.abs(q[1] - r) < 2); if (Math.abs(o.start - o.goal) < 2) continue; let k = 0; while (o.rocks.length < 3 && k++ < 60) { const c = Math.random() * COLS | 0, r = 1 + Math.random() * (ROWS - 1) | 0; if (free(c, r)) o.rocks.push([c, r]); } k = 0; while (o.huts.length < 2 && k++ < 60) { const c = Math.random() * COLS | 0, r = 1 + Math.random() * (ROWS - 2) | 0; if (free(c, r)) o.huts.push([c, r, 1 + n]); } if (solve(o)) return o; } return null;
  }
  function openBoard(i) {
    stage = i; L = i < 3 ? BOARDS[i] : { ...BOARDS[1], events: [], first: null, ...shuffle(i), name: 'Board ' + (i + 1), sub: 'The jungle has moved.', v: .4, lead: 6.5, grace: 1.5 }; if (endless) L = { ...L, all: 0, events: i < 3 ? L.events : [] }; lap = Math.max(0, i - 2);
    buildJungle(G, L); huts = L.huts.map(([c, r, n], k) => ({ c, r, n, k: (k * 3 + i + 1) % MAIL.length, home: true, t: 0 })); L.of = 1 + huts.reduce((a, h) => a + h.n, 0); if (L.all) L.of = L.all; grid = []; guests = []; herd = null; fx.clear(); evs = (L.events || []).map(e => e.slice()); evT = 0; told = {}; queue = []; hand = null; count = 1; tail = 2; run = -1; s = -1.5; bars = 1; wait = L.lead * (1 + ease0 * .15); edge = hold = jaw = bite = hurry = 0; jump = 1; shake = 0; best = 0;
    p = { c: L.start, r: 0, nc: L.start, nr: 0, q: 1, T: .18, d: 0, buf: -1, bt: 0, hop: 1, stun: 0, last: -1 }; cell = [L.start, 0]; trace(); another(); fit(hand, ...cell); Object.assign(me, createBody(PI)); Object.assign(lead, createBody(PI)); phase = 'intro'; pt = 0;
    ui.hearts(hearts, 3); ui.score(score, 1); ui.goal(L.of > 1 ? 1 : -1, L.of, 'companies'); ui.tip(null); ui.clock(-1); ui.duel(-1); ui.foes([]); ui.bag(-1); ui.want(null); ui.banner(L.name, L.sub, 'city'); sound.tune('jungle', 1 + Math.min(i, 5) * .06);
  }
  function tick(dt) {
    pt += dt; if (phase === 'intro') { if (pt > 2.7) { phase = 'build'; pt = 0; if (!stage || endless && stage < 2) ui.tip(['A', 'lay', 'B', 'turn']); else if (L.river !== undefined) tell('river'); } return; }
    if (phase === 'build') { steer(dt); march(dt); if (phase === 'build') events(dt); if (pt > 9 && pt - dt <= 9) ui.tip(null); } else if (phase === 'down') { if (pt > 1.6) { mode = 'over'; ease0++; ui.over({ won: false, score, count, of: L.of, stage, laid: best, endless }); } } else home(dt);
    for (const g of guests) guest(g, dt); guests = guests.filter(g => g.st !== 'gone'); if (herd) stampede(dt); p.hop = Math.min(1, p.hop + dt * 5); flyT = Math.min(1, flyT + dt * 5); bite = Math.max(0, bite - dt); for (const h of huts) h.t += dt;
    for (const t of grid) if (t) { t.new = Math.min(1, t.new + dt * 5.5); t.va += near(t.va, -t.a * PI / 2) * (1 - Math.exp(-dt * 20)); if (t.gold) t.gold = Math.min(1, t.gold + dt * 3); if (t.vine > 0 && t.vine < 1) { t.vine = Math.min(1, t.vine + dt / 1.3); if (t.vine >= 1) trace(); } } hand.va += near(hand.va, -hand.a * PI / 2) * (1 - Math.exp(-dt * 20));
    const go = phase === 'build' && wait <= 0 && !done && s > path.length - 1.15 && jump >= 1; jaw += ((go || bite > 0 ? 1 : 0) - jaw) * (1 - Math.exp(-dt * (go ? 5 : 8)));
  }
  /* the end of a board; at the last one all of them come */
  function home(dt) {
    s += dt * 3.4; if (run >= 0) { run += dt * 9; const n = clamp((run - path.length - 1) / .42 | 0, 0, L.all - count); ui.goal(count + n, L.all, 'companies'); if (n > (home.n || 0)) sound.tock(n % 12); home.n = n; if (n >= L.all - count && !home.done) { home.done = pt; sound.win(); fx.confetti(90, 0, 0); ui.banner('67 of 67', 'One road.', 'done'); } } if (!calm && Math.random() < .5) fx.add({ k: 4, x: X(L.goal) + (Math.random() - .5) * 5, y: 5, z: Z(ROWS - 1) - .8 + Math.random() * 3, vx: Math.random() - .5, vy: -1.6, g: .4, life: 2.4, size: .085, wide: 1.4, vr: 2, rot: Math.random() * 6, flip: 8, c: any([C.mint, C.white, C.gold]), drag: .4 });
    if (run < 0 ? pt > 3 : home.done && pt > home.done + 2.6) { home.done = home.n = 0; const r = { won: true, stage, score, count, stars: lost === 0 ? 3 : lost < 3 ? 2 : 1 }; if (endless) { hearts = Math.min(3, hearts + 1); openBoard(stage + 1); } else { mode = 'done'; ease0 = 0; sound.tune(''); finish && finish(r); } }
  }

  /* ---------- the picture ---------- */
  function draw(dt) {
    G.begin(); const [x, z] = mine(), low = phase !== 'intro' || pt > 1.4;
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) { const t = at(c, r); if (!t) continue; const q = t.new, y = .13 + (1 - ease(q)) * (q < .5 ? .5 : .1), g = t.gold ? .5 + .5 * Math.sin(Math.min(1, t.gold) * PI) + 0 : 0; if (r === L.river) posts(K, X(c), Z(r), t.va); slab(K, X(c), y + (r === L.river ? .1 : 0), Z(r), t.bend, t.va, 1 + Math.sin(q * PI) * .1, t.gold ? Math.max(.35, g) : 0); if (t.vine > 0) vines(K, X(c), Z(r), t.vine, time); }
    bars += ((done || phase === 'home' ? 0 : 1) - bars) * (1 - Math.exp(-dt * 5)); grille(K, X(L.goal), Z(ROWS - 1) - 1.75, bars, huts.map(h => !miss.includes(h)));
    for (const h of huts) { hut(K, X(h.c), Z(h.r), MAIL[h.k], h.home, time); if (h.home) for (let i = 0; i < Math.min(2, h.n); i++) carrier(K, MAIL[(h.k + i) % MAIL.length], X(h.c) + (i ? -.52 : .5), Math.abs(Math.sin(time * 5 + i * 2)) * .12, Z(h.r) + .52, .2 - i * .5, 0, h.k + i); if (h.home) { const ok = !miss.includes(h); if (ok) G.fx(1, X(h.c), 2.5, Z(h.r), .26, C.gold, .95, 0, 1, .3); else G.fx(7, X(h.c), 2.6 + Math.sin(time * 5 + h.c) * .1, Z(h.r), .36, C.white, 1); } }
    /* where he stands, and what he would lay here */
    const t0 = at(...cell), show = phase === 'build' && !done; if (show) { const f = inlet(...cell), o = t0 && !t0.gold ? t0 : hand, c = t0 ? t0.gold ? '#ff6a5e' : '#8fd3ff' : cell[1] === L.river && hand.bend ? '#ff6a5e' : f >= 0 ? '#ffcf4a' : '#ffffff'; mark(K, X(cell[0]), Z(cell[1]), .24, c, ends(o), time, !(t0 && t0.gold)); if (open && !open.wall && (open.c !== cell[0] || open.r !== cell[1])) { K.home(); for (const s of [-1, 1]) { K.lo(X(open.c) + s * .7, .12, Z(open.r), .025, .02, .7, .015, '#ffcf4a', { glow: .5 }); K.lo(X(open.c), .12, Z(open.r) + s * .7, .7, .02, .025, .015, '#ffcf4a', { glow: .5 }); } } }
    /* him, with the next piece over his head */
    const v = p.q < 1 && phase === 'build' ? CELL / p.T * .55 : 0, wade = cell[1] === L.river && !t0 ? -.24 : t0 ? .2 : .08, hop = Math.sin(p.hop * PI) * .42, stun = p.stun > 0; me.y0 = lerp(me.y0 ?? wade, wade, 1 - Math.exp(-dt * 16));
    if (low) { const win = phase === 'home' || done; pose(me, { x, z, y: me.y0 + hop, vx: DC[p.d] * v, vz: -DR[p.d] * v, yaw: win || phase === 'intro' ? .1 : [PI, PI / 2, 0, -PI / 2][p.d], act: stun ? 'hurt' : win ? 'party' : phase === 'down' ? 'slump' : 'above', t: stun ? .4 : pt, turn: 16 }, dt, time); me.bare = false; drawToy(G, BIG, me); G.fx(15, x, .1, z, .62, C.night, .45); if (!win && phase === 'build' && !stun) { const e = ease(flyT), rx = rack(0); slab(K, lerp(rx[0], x, e), lerp(.5, 2.38 + me.y0 + hop, e) + Math.sin(e * PI) * .9 + Math.sin(time * 5) * .03, lerp(rx[1], z + .04, e), hand.bend, hand.va, lerp(.8, .62, e), 0); } }
    if (phase === 'build' && !done) for (let i = 0; i < 2; i++) { const [a, b] = rack(i), k = 1 - ease(flyT); slab(K, a + (i ? 0 : 0) + k * 1.35 * side(), .34 + (i ? 0 : .05), b, queue[i], 0, .72 - i * .1, 0); }
    /* the mail */
    const n = Math.min(tail, count > 1 ? 9 : 2), [lx, lz, ly] = where(s), scared = edge > 0 || jump < 1, up = jump < 1 ? Math.sin(jump * PI) * .9 : 0, moving = !scared && hold <= 0 && wait <= 0 ? 1 : 0; pose(lead, { x: lx, z: lz, y: .16 + up, vx: Math.sin(ly) * 1.6 * moving * (1 + hurry), vz: Math.cos(ly) * 1.6 * moving * (1 + hurry), yaw: ly, act: jump < 1 ? 'hurt' : edge > 0 ? 'edge' : phase === 'home' ? 'party' : '', t: jump < 1 ? jump * .4 : pt, turn: 10 }, dt, time); if (phase !== 'home' || s < path.length + 2.4) drawToy(G, POSTS[0], lead); G.fx(15, lx, .12, lz, .55, C.night, .45);
    for (let i = 1; i <= n; i++) { const q = s - i * .5; if (q > path.length + 2.4) continue; const [a, b, y] = where(q); carrier(K, MAIL[(i * 2 - 1) % MAIL.length], a, .16 + (scared ? Math.abs(Math.sin(time * 11 + i)) * .12 : 0), b, y, moving ? time * (1 + hurry * .6) + i * .4 : 0, i); }
    if (run >= 0) for (let i = 0; i < 67; i++) { const q = run - i * .42; if (q < -4 || q > path.length + 2.6) continue; const [a, b, y] = where(q); carrier(K, MAIL[i % MAIL.length], a + Math.sin(i * 2.4) * .22, .16, b + Math.cos(i * 1.7) * .2, y, time * 1.7 + i, i); }
    if (jaw > .03 && (open || bite > 0)) { const [a, b, y] = where(path.length + .3), e = path[path.length - 1], dx = e ? DC[e.out] : 0, dz = e ? -DR[e.out] : -1; croc(K, a + dx * .95, b + dz * .95, y + PI, jaw, bite > .1, time); }
    for (const g of guests) { monkey(K, g.x, g.st === 'sit' ? .22 : .05, g.z, g.yaw, time, g.st === 'sit' ? 0 : 1, g.load); if (g.load) slab(K, g.x, 1.32, g.z, g.load.bend, time * 2, .6); if (g.st === 'sit') { G.fx(1, g.x, 1.75, g.z, .32, C.red, .95, 0, 1, .28); G.fx(2, g.x, 1.75, g.z, .3 * (1 - g.t / 3.3), C.red, .9); } G.fx(15, g.x, .1, g.z, .4, C.night, .4); }
    if (herd) { const a = herd.t < 2.1, z = Z(herd.r); if (a) { K.home(); const o = Math.sin(herd.t * 14) > -.2 ? 1 : .2; for (const s of [-1, 1]) K.lo(0, .2, z + s * .76, COLS * .8, .025, .035, .02, '#ff5a3a', { glow: o }); for (let i = 0; i < 5; i++) { const u = ((i / 5 + herd.t * .7) % 1 - .5) * COLS * CELL * herd.side; K.at(u, .26, z, herd.side * PI / 2); for (const s of [-1, 1]) K.lo(s * .2, 0, -.02, .07, .03, .33, .025, '#ff5a3a', { ry: s * -.72, glow: o }); } } else for (let i = 0; i < 3; i++) { const b = beast(i); if (Math.abs(b) < 13) { rhino(K, b, z + (i - 1) * .12, herd.side * PI / 2, time + i); if (Math.random() < .5) fx.add({ k: 5, x: b - herd.side * .9, y: .3, z: z + Math.random() - .5, vy: .8, life: .6, size: .25, grow: .8, a: .35, c: rgb('#d9b98a') }); } } }
    fx.step(dt);
  }
  const side = () => L.start < COLS / 2 ? 1 : -1, rack = i => [X(L.start) + side() * (2.1 + i * 1.35), Z(0) + 1.62];
  function camera(dt) {
    const [x] = mine(), k = 1 - Math.exp(-dt * 4); cam.x += (x - cam.x) * k; shake *= Math.exp(-dt * 7); const w = shake * .2, q = time * 61, a = G.aspect, i = phase === 'intro' ? 1 - ease((pt - 1.0) / 1.6) : 0, h = phase === 'home' ? ease(pt / 1.6) * (run >= 0 ? .5 : 1) : 0, gx = X(L.goal);
    const tan = a < 1.02 ? .243 : .3, E = [cam.x * .05, 20.6, 12.4], A = [cam.x * .05, 0, a < 1.02 ? -.35 : .05], I = [gx * .3 - 1.5 + pt * .5, 4.4, 5.6], J = [gx * .7, 1.9, -8], H = [gx * .5, 10.5, 6.6], B = [gx * .8, .6, -4.4], mix = (e, m, n) => e.map((v, j) => lerp(lerp(v, m[j], i), n[j], h));
    const e = mix(E, I, H), t = mix(A, J, B); G.cam.eye = [e[0] + Math.sin(q) * w, e[1] + Math.sin(q * 1.3) * w, e[2]]; G.cam.at = [t[0] + Math.sin(q * .9) * w, t[1], t[2]]; G.cam.tan = lerp(lerp(tan, .42, i), .34, h); G.cam.roll = 0; G.env.shade = [0, -.3, lerp(10.4, 13, i)]; G.look = { focus: .5, blur: .5, bloom: .3, vig: .45 };
    const out = phase === 'home' && (run < 0 ? pt > 2.5 : home.done && pt > home.done + 2.1) ? clamp((pt - (run < 0 ? 2.5 : home.done + 2.1)) / .45, 0, 1) : 0, opn = phase === 'intro' ? clamp(pt / .6, 0, 1) : 1; G.iris = [.5, .45, opn * opn * (1 - out) * 1.5, 0];
  }
  function advance(real) {
    real = Math.min(real, .05); time += real; G.time = time; if (slow > 0) slow -= real; acc += real * (slow > 0 ? .15 : 1); let i = 0; while (acc >= 1 / 60 && i++ < 4) { acc -= 1 / 60; if (mode === 'play') tick(1 / 60); } if (i >= 4) acc = 0;
    if (mode !== 'play' && phase === 'home') { G.begin(); G.iris = [.5, .5, 0, 1]; G.render(); return; } camera(real); draw(real); G.render();
  }
  return {
    G, inp, get mode() { return mode; }, get phase() { return phase; }, get score() { return score; }, get hearts() { return hearts; }, get view() { return { L, miss, force: k => begin(k), grid, path, open, done, hand, queue, cell, p, s, wait, edge, guests, herd, huts, at, inlet, ends, count, good }; }, get stats() { return { stage, lost, score, count, laid: path.length, s: +s.toFixed(1), time: +pt.toFixed(1), hearts }; },
    labels() { const t = at(...cell); return phase === 'build' ? [t ? t.vine > 0 ? 'Cut' : t.gold ? '' : 'Swap' : 'Lay', t && (t.gold || t.vine > 0) ? '' : 'Turn'] : ['', '']; }, down(k) { if (mode !== 'play') return; if (phase === 'intro') { if (pt > .8) pt = Math.max(pt, 2.2); return; } if (k === 'a') lay(); else turn(); },
    start(o = {}) { endless = !!o.endless; finish = o.done || null; mode = 'play'; hearts = 3; if (!o.again) { score = lost = 0; lap = 0; openBoard(o.stage || 0); } else if (endless) { score = lost = lap = 0; openBoard(0); } else openBoard(stage); },
    leave() { mode = 'idle'; ui.goal(-1); ui.clock(-1); ui.rhyme(); }, advance
  };
}
