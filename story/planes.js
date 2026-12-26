/* Paper planes: ride through the city and throw to the people who are looking for something. In Hong Kong the right people are the right words: read the signs. */
import { rgb } from './gl.js';
import { drawToy, STUDENT, PLAYER, UV } from './toys.js';
import { createBody, pose } from './pose.js';
import { kit, chicken } from './nature.js';
import { buildCity, LEN, EDGE } from './city.js';
import { FOLK, bust, walker, bike, tram, carriage, works, scooter, bundle, cup, plane, tennis, pigeon, deck, washing, neon } from './folk.js';
import { createParts, C } from './parts.js';
import { HAN } from './han.js';

const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, PI = Math.PI, rand = (a, b) => a + Math.random() * (b - a), any = a => a[Math.random() * a.length | 0], ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
export const STAGES = [
  { kind: 'morning', goal: 12, v: 7, name: 'Vienna, 2017', sub: 'Throw to people with a question.' },
  { kind: 'hk', goal: 8, v: 6.4, name: 'Hong Kong, 2019', sub: 'Read the signs.' },
  { kind: 'evening', goal: 20, v: 8.8, name: 'Vienna, 2019', sub: 'More people. Less time.' }
];
const LESSON = ['tea', 'water', 'fire', 'mountain', 'moon', 'cow'], BORED = ['zz', 'dots', 'note'], NO = ['NO, THANKS', 'NOT NOW', 'I’M FINE'], TOP = 3.3, REACH = 17;

export function createPlanes({ G, ui, sound, calm = false }) {
  const K = kit(G, false), fx = createParts(G), me = createBody(PI), inp = { x: 0, y: 0, a: false, b: false };
  let mode = 'idle', phase = '', pt = 0, time = 0, city = null, stage = 0, S = STAGES[0], hk = false, endless = false, finish = null, lap = 0, speedUp = 1, ease0 = 0;
  let x = 0, vx = 0, z = 0, v = 0, pedal = 0, safe = 0, hearts = 3, stock = 8, got = 0, total = 0, score = 0, chain = 0, wrong = 0, lost = 0, tt = 9, td = 1, cool = 0, shake = 0, slow = 0, acc = 0, squeal = 0, since = 0;
  let marks = [], shots = [], blocks = [], gifts = [], crowd = [], birds = [], junk = [], words = [], learnt = {}, pw = 0, pk = 1, want = 0, side0 = 1, piece = 0, nextGift = 0, bored = 0;
  const cam = { x: 0, y: 3.5, tan: .42, bx: 0 };
  const quake = q => { if (!calm) shake = Math.max(shake, q); }, buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch { /* not allowed here */ } };
  const pop = (t, cls, a, b, c) => { const [p, q] = G.project(a, b, c), w = Math.min(.46, t.length * (cls.includes('big') ? .034 : cls.includes('small') ? .017 : .021)); ui.pop(t, cls, clamp(p, w, 1 - w), clamp(q, .2, .8)); };
  const mult = () => Math.min(4, 1 + (chain / 4 | 0)), wordNow = () => words[want % words.length];

  /* ---------- what waits along the street ---------- */
  function fresh(p) {
    const n = piece++; if (n < 1) return;
    if (hk) { for (let d = 4; d < LEN; d += 6.6 - Math.min(1, speedUp - 1) * .8) { side0 = Math.random() < .62 ? -side0 : side0; marks.push(plan({ side: side0, x: side0 * 3.15, y: TOP + rand(1.3, 2.9), z: p.z - d, st: 0, t: 0 })); } }
    else {
      const gap = 6.4 - Math.min(1.4, total * .02); for (let d = rand(1, 3); d < LEN - 1; d += gap) {
        side0 = Math.random() < .66 ? -side0 : side0; const s = p.slots.filter(q => q.side === side0 && Math.abs(q.z + d) < 2.4 && !marks.some(m => m.side === side0 && Math.abs(m.z - p.z - q.z) < 6)); if (!s.length) continue; const q = any(s), yes = bored >= 2 || Math.random() < (n < 3 ? .8 : .58); bored = yes ? 0 : bored + 1;
        marks.push({ side: side0, x: side0 * EDGE, y: q.y, z: p.z + q.z, st: 0, t: rand(0, 5), kind: yes ? 'ask' : any(BORED), who: any(FOLK) });
      }
    }
    /* things in the way */
    if (n > 1 || lap) for (let d = rand(4, 9); d < LEN - 2; d += rand(11, 17) / Math.min(1.35, speedUp * (n > 6 ? 1.12 : 1))) {
      const b = { z: p.z - d, t: 0 }; if (hk) { const w = any([-1, 0, 1]); Object.assign(b, { kind: 'wash', a: w < 0 ? -2.6 : w ? .12 : -.52, b: w < 0 ? -.12 : w ? 2.6 : .52, l: .3, v: 0 }); }
      else { const k = any(n < 4 ? ['works', 'works', 'cart'] : ['works', 'cart', 'tram', 'scooter', 'scooter']); Object.assign(b, k === 'tram' ? { kind: k, x: 1.55, w: 1.05, l: 4.2, v: 3.4, z: b.z - 4 } : k === 'cart' ? { kind: k, x: any([-1.9, 0, 1.7]), w: .74, l: 1.9, v: -2.2 } : k === 'works' ? { kind: k, x: any([-2.1, 0, 2]), w: .72, l: .3, v: 0 } : { kind: k, x: any([-2.3, -.9, .6]), w: .3, l: .6, v: 5, who: any(FOLK) }); if (k === 'tram') d += 7; }
      if (!blocks.some(q => Math.abs(q.z - b.z) < 5 + (q.l || 0) + b.l)) blocks.push(b);
    }
    if (--nextGift <= 0) { nextGift = hk ? 3 : 1.4 + Math.random() * .6; const lane = hk ? any([-.85, 0, .85]) : any([-2, 0, 2]), a = p.z - rand(5, 20); gifts.push({ kind: hk || hearts < 3 && Math.random() < .5 ? 'cup' : 'paper', x: lane, z: a }); if (!hk && hearts < 3) gifts.push({ kind: 'paper', x: any([-2, 0, 2]), z: a - 9 }); }
    if (!hk) for (let i = 0; i < 2; i++) crowd.push({ side: any([-1, 1]), z: p.z - rand(0, LEN), v: rand(-1.1, 1.1), who: any(FOLK), t: rand(0, 9) });
    if (!hk && Math.random() < .6) { const a = rand(-2, 2), q = p.z - rand(4, 24); for (let i = 0; i < 5; i++) birds.push({ x: a + rand(-.8, .8), y: 0, z: q + rand(-.8, .8), yaw: rand(0, 6), fly: 0, t: rand(0, 9) }); }
  }
  /* which word goes on the next sign: one or two others, then the right one */
  function plan(m) { const w = words[pw % words.length], n = words[(pw + 1) % words.length]; if (pk > 0) { pk--; m.key = any(Object.keys(HAN).filter(k => k !== w && k !== n)); } else { m.key = w; m.word = pw; pw++; pk = Math.random() < .45 ? 2 : 1; } return m; }
  function replan() { pw = want; pk = Math.random() < .5 ? 1 : 0; for (const m of marks) if (!m.st && z - m.z > 21) { m.word = undefined; plan(m); } }
  const showWord = () => { const k = wordNow(); ui.want(k, HAN[k], !(learnt[k] >= 1) || since > 1); };

  /* ---------- throwing ---------- */
  function toss(side) {
    if (phase !== 'ride' || cool > 0 || safe > 1.05) return; if (!hk && stock <= 0) { cool = .3; pop('NO PAPER', 'red small', x, 2.6, z); sound.clonk(); return; }
    cool = .2; tt = 0; td = side; if (!hk) { stock--; ui.bag(stock); } sound.fling(hk); let m = null; for (const q of marks) if (q.side === side && !q.st && z - q.z > 1.2 && z - q.z < REACH && (!m || q.z > m.z)) m = q;
    const from = [x + side * .55, (hk ? TOP : .42) + 1.5, z - .5], to = m ? [m.x - side * .15, m.y + (hk ? 0 : .3), m.z + .1] : [side * (EDGE - .1), (hk ? TOP : 0) + rand(2.2, 4), z - rand(8, 12)], d = Math.hypot(to[0] - from[0], to[1] - from[1], to[2] - from[2]); if (m) { m.st = 1; m.far = z - m.z; } shots.push({ from, to, m, side, t: 0, T: clamp(d / (hk ? 34 : 27), .16, .62) });
  }
  function arrive(s) {
    const m = s.m; if (!m) { chain = 0; ui.score(score, 1); wrong++; pop('NOBODY THERE', 'red small', ...s.to); if (hk) sound.clonk(); else junk.push({ x: s.to[0], y: s.to[1], z: s.to[2], vx: -s.side * 1.4, vy: 1, t: 0 }); return; }
    m.t = 0; const good = hk ? m.key === wordNow() : m.kind === 'ask';
    if (good) {
      m.st = 2; got++; total++; chain++; const long = m.far > 14, k = mult(); score += (50 + (long ? 50 : 0)) * k; ui.score(score, k); ui.goal(got, S.goal, hk ? 'words' : 'customers'); sound.ding(Math.min(chain, 12), long); buzz(16); fx.burst(m.x - m.side * .3, m.y + .4, m.z + .3, 12, hk ? [C.gold, C.white, C.sky] : [C.gold, C.mint, C.white], 4.4, .12); fx.ring(m.x - m.side * .3, m.y + .3, m.z + .3, C.gold, .3, 1.7, .35, false);
      if (hk) { const w = wordNow(); learnt[w] = (learnt[w] || 0) + 1; pop(HAN[w].say + '!', 'gold big', m.x, m.y + .9, m.z); want++; since = 0; if (pw < want) pw = want; if (got < S.goal) showWord(); } else pop(long ? 'LONG SHOT' : k > 1 && chain % 4 === 0 ? '×' + k : '+1', long || chain % 4 === 0 ? 'gold' : 'mint', m.x, m.y + 1, m.z);
      if (got >= S.goal) finishStage();
    } else {
      m.st = 3; chain = 0; wrong++; ui.score(score, 1); sound.nope(); if (hk) { pop('“' + m.key.toUpperCase() + '”', 'red', m.x, m.y + .9, m.z); hurt(false); since = 2; showWord(); } else { pop(any(NO), 'red small', m.x, m.y + 1, m.z); junk.push({ x: m.x - m.side * .4, y: m.y + .2, z: m.z + .2, vx: -m.side * 2.2, vy: 1.6, t: 0 }); }
    }
  }
  function hurt(crash) {
    hearts--; lost++; ui.hearts(hearts, 3, 'hurt'); ui.hit(); buzz(crash ? [40, 40, 70] : 40); chain = 0; ui.score(score, 1); if (crash) { safe = 1.7; v *= .3; quake(1); slow = .09; sound.crash(); sound.squawk(1); squeal = .9; me.flash = 1; fx.burst(x, (hk ? TOP : 0) + 1, z - .5, 16, [C.feather, C.white, C.gold], 4, .12, 4); pop('OUCH', 'red big', x, (hk ? TOP : 0) + 2.4, z); } else sound.bad();
    if (hearts <= 0) { phase = 'down'; pt = 0; sound.lose(); sound.tune(''); ui.tip(null); }
  }
  function finishStage() { phase = 'home'; pt = 0; ui.tip(null); ui.want(null); sound.win(); ui.banner(hk ? 'Eight words!' : got + ' customers!', hk ? 'You can read a little Chinese now.' : S.kind === 'morning' ? 'This morning there were none.' : 'And they tell their neighbours.', 'done'); for (const m of marks) if (!m.st && m.kind) { m.st = 2; m.t = -rand(0, .8); } }

  /* ---------- one stage ---------- */
  function openStage(i) {
    stage = i; S = STAGES[i % 3]; hk = S.kind === 'hk'; city = buildCity(G, S.kind); marks = []; shots = []; blocks = []; gifts = []; crowd = []; birds = []; junk = []; fx.clear(); piece = 0; nextGift = hk ? 2 : 1; bored = 0; x = vx = 0; z = 0; v = 3; safe = 0; got = 0; stock = 8; chain = 0; tt = 9; since = 0; phase = 'intro'; pt = 0; cam.x = 0;
    speedUp = (1 + lap * .16) * Math.pow(.92, ease0); if (hk) { words = lap ? Object.keys(HAN).sort(() => Math.random() - .5) : LESSON.concat(['tea', 'fire', 'cow', 'water']); pw = want = 0; pk = 0; }
    city.roll(z, 5, fresh); ui.hearts(hearts, 3); ui.score(score, 1); ui.goal(0, S.goal, hk ? 'words' : 'customers'); ui.bag(hk ? -1 : stock); ui.want(null); ui.tip(null); ui.clock(-1); ui.duel(-1); ui.foes([]); ui.banner(S.name, S.sub, 'city'); sound.tune(hk ? 'hk' : 'wien', S.kind === 'evening' ? 1.1 : 1);
  }
  function tick(dt) {
    pt += dt; tt += dt; cool -= dt; safe = Math.max(0, safe - dt); squeal = Math.max(0, squeal - dt); const max = hk ? 1.02 : 2.85, run = phase === 'ride' || phase === 'intro', push = phase === 'ride' ? clamp(-inp.y, -1, 1) : 0;
    const goal = phase === 'down' ? 0 : phase === 'home' ? S.v * .8 : S.v * speedUp * (1 + Math.min(.22, got * .013)) * (1 + push * (push > 0 ? .2 : .32)); v += (goal - v) * (1 - Math.exp(-dt * (phase === 'down' ? 5 : 1.9))); z -= v * dt; pedal += v * dt * 2.1;
    vx += ((run ? inp.x : 0) * (hk ? 4.4 : 6.6) - vx) * (1 - Math.exp(-dt * 13)); if (phase !== 'down') x = clamp(x + vx * dt, -max, max); if (Math.abs(x) >= max) vx *= .5;
    if (phase === 'intro' && pt > 2.3) { phase = 'ride'; pt = 0; if (hk) showWord(); ui.tip(['B', 'left', 'A', 'right']); } if (phase === 'ride' && pt > 5 && pt - dt <= 5) ui.tip(null); if (phase === 'ride' && stock <= 0 && !hk && Math.random() < dt) ui.say('Paper! Ride over the bundle.');
    for (const s of shots) { s.t += dt; if (s.t >= s.T) { s.done = true; if (phase !== 'down') arrive(s); } } shots = shots.filter(s => !s.done);
    for (const m of marks) { m.t += dt; if (hk && !m.st && m.z > z + .6) { m.st = 4; if (m.word === want && phase === 'ride') { since++; if (since > 1) showWord(); chain = 0; ui.score(score, 1); replan(); } } }
    for (const b of blocks) {
      b.z += b.v * dt; b.t += dt; const h = hk ? x > b.a - .3 && x < b.b + .3 : Math.abs(x - b.x) < b.w + .3; if (phase === 'ride' && safe <= 0 && h && Math.abs(z - b.z) < b.l + (hk ? .25 : .75)) hurt(true); if (b.kind === 'tram' && !b.rang && z - b.z < 24) { b.rang = true; sound.tram(); } if (b.kind === 'scooter' && !b.rang && z - b.z < 15) { b.rang = true; sound.beep(); }
    }
    for (const g of gifts) if (!g.got && Math.abs(g.x - x) < (hk ? .62 : .95) && Math.abs(g.z - z) < .8 && phase === 'ride') { g.got = true; sound.pick(); fx.burst(g.x, (hk ? TOP : 0) + .7, g.z, 10, [C.white, C.gold], 3, .1); if (g.kind === 'paper') { stock = Math.min(12, stock + 5); ui.bag(stock, true); pop('+5 PAPER', 'mint', g.x, 1.7, g.z); } else { if (hearts < 3) { hearts++; ui.hearts(hearts, 3, 'caught'); } else score += 100; ui.score(score, mult()); pop(hk ? 'TEA!' : 'MELANGE!', 'gold', g.x, (hk ? TOP : 0) + 1.7, g.z); } }
    for (const w of crowd) { w.z += w.v * dt; w.t += dt; } for (const b of birds) { b.t += dt; if (!b.fly && Math.hypot(b.x - x, b.z - z) < 4.2 + (b.t % 1)) { b.fly = .01; b.yaw = Math.atan2(b.x - x, -1.5) + PI; b.side = b.x > x ? 1 : -1; if (Math.random() < .4) sound.flap(); } if (b.fly) { b.fly += dt; b.x += b.side * dt * 3.2; b.y += dt * 4.4; b.z -= dt * 6; } }
    for (const j of junk) { j.t += dt; j.vy -= 7 * dt; j.x += j.vx * dt; j.y += j.vy * dt; if (j.y < .06) { j.y = .06; j.vy = 0; j.vx *= .9; } }
    const old = q => q.z < z + 9; marks = marks.filter(old); blocks = blocks.filter(b => b.z < z + 11); gifts = gifts.filter(g => old(g) && !g.got); crowd = crowd.filter(old); birds = birds.filter(b => old(b) && b.fly < 2); junk = junk.filter(j => old(j) && j.t < 4); city.roll(z, 5, fresh);
    if (phase === 'home' && !calm) for (let i = 0; i < 2; i++) fx.add({ k: 4, x: x + rand(-4.5, 4.5), y: rand(4, 7) + (hk ? TOP : 0), z: z - rand(5, 20), vx: rand(-.5, .5), vy: -1.6, vz: 0, g: .4, life: 2.6, size: .085, wide: 1.4, vr: rand(-3, 3), rot: rand(0, 6), flip: rand(6, 12), c: [C.aut, C.white, C.gold, C.mint][Math.random() * 4 | 0], drag: .4 });
    if (phase === 'home' && pt > 3.2) { const r = { won: true, stage, score, total, stars: lost === 0 && wrong < 3 ? 3 : lost < 3 ? 2 : 1 }; if (endless) { lap = (stage + 1) / 3 | 0; hearts = Math.min(3, hearts + 1); openStage(stage + 1); } else { mode = 'done'; ease0 = 0; sound.tune(''); finish && finish(r); } }
    if (phase === 'down' && pt > 1.5) { mode = 'over'; ease0++; ui.over({ won: false, score, total, stage, got, goal: S.goal, hk }); }
  }

  /* ---------- the picture ---------- */
  function rider(dt) {
    const down = phase === 'down', win = phase === 'home', lean = down ? Math.min(1.25, pt * 5) : clamp(-vx * .055, -.4, .4); if (safe > 0 && !down && Math.sin(time * 38) > .2) { me.flash = .55; }
    if (hk) { deck(K, 0, TOP, z); pose(me, { x, z, y: TOP, vx: vx, vz: 0, yaw: PI, act: down ? 'slump' : 'racket', t: pt, tt, td, win, tool: 'racket', turn: 20 }, dt, time); if (!down) me.roll = -vx * .04; me.bare = true; drawToy(G, PLAYER, me); G.fx(5, x, TOP + .06, z, .55, C.night, .5); chicken(K, { x: -.1, y: TOP + .5, z: z - 3.1, yaw: squeal > 0 ? time * 9 : PI + Math.sin(time * .8) * .5, flap: squeal > 0 ? 1 : 0, s: .95 }, time); G.env.lamp = [x * .5, TOP + 2.6, z - 3.4, 1.5]; }
    else { const q = down ? .25 : 0; bike(K, x, q * .2, z, PI, lean, pedal * 1.15, clamp(vx * .05, -.3, .3), { look: squeal > 0 ? Math.sin(time * 30) * .7 : Math.sin(time * .9) * .35, flap: squeal > 0 ? 1 : 0 }, time); const sx = Math.sin(-lean) * .55; pose(me, { x: x + sx * .4, z: z + .28, y: .43 - (down ? Math.min(.3, pt) : 0), vx: 0, vz: 0, yaw: PI, act: 'ride', t: pt, k: pedal, tt, td, win, turn: 20, look: 0 }, dt, time); me.roll = down ? -lean : -lean * .9; me.bare = true; if (down) me.face = 'ouch'; drawToy(G, STUDENT, me); G.fx(15, x, .02, z - .1, .85, C.night, .4); if (S.kind === 'evening') { G.env.lamp = [x, 1.2, z - 3.2, 1.1]; G.fx(10, x, .03, z - 3.4, 1.7, [1, .85, .5], .3); } }
  }
  function mark(m) {
    if (hk) { neon(K, m, UV['han-' + m.key]); const r = z - m.z; if (!m.st && r > 1.2 && r < REACH) G.fx(0, m.x, m.y, m.z + .05, 1.5, [.7, .75, 1], .2); return; }
    const o = m.side < 0 ? PI / 2 : -PI / 2; K.at(m.x - m.side * .02, m.y, m.z, o); K.lo(0, .06, .03, .33, .5, .05, .02, S.kind === 'evening' ? '#ffcf80' : '#33405e', S.kind === 'evening' ? { glow: .5 } : 0); for (const s of [-1, 1]) K.lo(s * .56, .08, .13, .18, .5, .025, .02, '#4f8a6a', { ry: s * .5 }); K.lo(0, -.44, .16, .44, .04, .16, .03, '#fff6e2');
    K.at(m.x - m.side * .14, m.y - .3, m.z, o); const mood = m.st === 2 && m.t > 0 ? 'happy' : m.kind === 'ask' ? 'ask' : 'bored'; const r = z - m.z; if (r > 32) { K.lo(0, .05, 0, .27, .28, .17, .13, m.who.top); K.lo(0, .5, .02, .2, .24, .18, .15, m.who.skin); K.lo(0, .64, -.02, .21, .12, .19, .1, m.who.hair); } else bust(K, m.who, mood, time + m.z); const near = !m.st && r > 1.2 && r < REACH, icon = m.st === 2 && m.t > 0 ? 'yes' : m.st === 3 ? 'no' : m.kind, k = (near ? 1.32 + Math.sin(time * 9) * .06 : 1.0) * (m.st > 1 ? 1 + Math.max(0, .4 - Math.abs(m.t - .1) * 2) : 1); if (m.st !== 1 && (m.st < 2 || m.t < 2.4)) K.home().pic(m.x - m.side * .75, m.y + 1.02 + Math.sin(time * 3 + m.z) * .05, m.z + .35, k, k, UV[icon], { glow: 1 });
  }
  function draw(dt) {
    G.begin(); rider(dt); for (const m of marks) if (m.z > z - 62) mark(m);
    for (const b of blocks) if (b.z > z - 70) { if (b.kind === 'tram') tram(K, b.x, b.z, b.l, S.kind === 'evening'); else if (b.kind === 'cart') carriage(K, b.x, b.z, time); else if (b.kind === 'works') works(K, b.x, b.z, time); else if (b.kind === 'scooter') scooter(K, b.x, b.z, time, b.who); else washing(K, b.a, b.b, TOP, b.z, time); if (b.kind !== 'wash') G.fx(15, b.x, .02, b.z, b.w * 1.5 + b.l * .2, C.night, .4); }
    for (const g of gifts) if (g.z > z - 60) { if (g.kind === 'paper') bundle(K, g.x, g.z, time); else cup(K, g.x, hk ? TOP : 0, g.z, time, hk); if (hk) { K.home(); K.bar(-5, TOP + 3.4, g.z, 5, TOP + 3.4, g.z, .02, '#8d8fb0'); K.bar(g.x, TOP + 3.4, g.z, g.x, TOP + .7, g.z, .012, '#8d8fb0'); } G.fx(10, g.x, hk ? TOP + .1 : .03, g.z, .8, C.gold, .35); G.fx(7, g.x, (hk ? TOP : 0) + 1.35 + Math.sin(time * 5) * .08, g.z, .2, C.gold, 1); }
    for (const w of crowd) if (w.z > z - 45) walker(K, w.who, w.side * 4.35, w.z, w.v > 0 ? 0 : PI, w.t); for (const b of birds) if (b.z > z - 34) pigeon(K, b.x, b.y, b.z, b.yaw, b.t, b.fly > 0);
    for (const s of shots) { const q = s.t / s.T, e = q, a = Math.sin(q * PI), px = lerp(s.from[0], s.to[0], e) + s.side * a * -.3, py = lerp(s.from[1], s.to[1], e) + a * (hk ? .5 : .9), pz = lerp(s.from[2], s.to[2], e); if (hk) tennis(K, px, py, pz, time); else plane(K, px, py, pz, Math.atan2(s.to[0] - s.from[0], s.to[2] - s.from[2]), -.5 * Math.cos(q * PI), Math.sin(q * PI * 2) * .7, 1.7); if (Math.random() < .6) fx.add({ k: 2, x: px, y: py, z: pz, life: .22, size: hk ? .08 : .05, c: hk ? rgb('#d8f03c') : C.white, a: .55 }); }
    for (const j of junk) K.home().box(j.x, j.y, j.z, .1, .09, .1, .06, '#f4f6ff', { ry: j.t * 5, rx: j.t * 7 }); fx.step(dt);
  }
  function camera(dt) {
    const up = hk ? TOP : 0, k = 1 - Math.exp(-dt * 7), fast = v / S.v; cam.x += (x * (hk ? .5 : .74) - cam.x) * k; shake *= Math.exp(-dt * 7.5); const w = shake * .22, q = time * 61, intro = phase === 'intro' ? 1 - ease(pt / 1.9) : 0, home = phase === 'home' ? ease(pt / 1.4) : 0, wide = clamp((G.aspect - .8) / .3, 0, 1);
    cam.bx += ((Math.sin(z * .011) + Math.sin(z * .027) * .6) * .00085 - cam.bx) * (1 - Math.exp(-dt * 2)); G.bend = [cam.bx, -.0021 + Math.sin(z * .008) * .0005, z + 4]; const tan = .415 + clamp(fast - 1, -.3, .4) * .05; cam.tan += (tan - cam.tan) * (1 - Math.exp(-dt * 3));
    G.cam.eye = [cam.x + Math.sin(q) * w + intro * 2.6 - home * .8, up + 3.45 + Math.sin(q * 1.3) * w + intro * 3.6 - home * .7, z + 6.3 + wide * .75 + intro * 4 - home * .6]; G.cam.at = [cam.x * .82 + Math.sin(q * .9) * w, up + 1.95 - wide * .42 + home * .5, z - 6]; G.cam.tan = cam.tan; G.cam.roll = clamp(-vx * .0045, -.03, .03); G.env.shade = [cam.x * .5, z - 3.6, 12.5]; G.look = { focus: .47, blur: .62, bloom: hk ? .6 : S.kind === 'evening' ? .55 : .3, vig: .4 };
    const out = phase === 'home' ? clamp((pt - 2.7) / .45, 0, 1) : 0, open = phase === 'intro' ? clamp(pt / .6, 0, 1) : 1; G.iris = [.5, .45, open * open * (1 - out) * 1.5, 0];
  }
  function advance(real) {
    real = Math.min(real, .05); time += real; G.time = time; if (slow > 0) slow -= real; acc += real * (slow > 0 ? .15 : 1); let i = 0; while (acc >= 1 / 60 && i++ < 4) { acc -= 1 / 60; if (mode === 'play') tick(1 / 60); } if (i >= 4) acc = 0;
    if (mode !== 'play' && phase === 'home') { G.begin(); G.iris = [.5, .5, 0, 1]; G.render(); return; } camera(real); draw(real); G.render();
  }
  return {
    G, inp, get mode() { return mode; }, get phase() { return phase; }, get score() { return score; }, get got() { return got; }, get hearts() { return hearts; }, get view() { return { x, z, v, marks, blocks, gifts, stock, want: wordNow(), hk, reach: REACH }; }, get stats() { return { wrong, lost, total, stage, score, got, time: pt }; },
    labels: () => ['Right', 'Left'], down(k) { if (mode === 'play') { if (phase === 'intro' && pt > .8) { pt = Math.max(pt, 2.3); return; } toss(k === 'a' ? 1 : -1); } },
    start(o = {}) { endless = !!o.endless; finish = o.done || null; mode = 'play'; if (!o.again) { score = total = lost = wrong = 0; lap = 0; hearts = 3; learnt = {}; openStage(o.stage || 0); } else { hearts = 3; if (endless) { score = total = lost = wrong = lap = 0; openStage(0); } else openStage(stage); } },
    leave() { mode = 'idle'; G.sets = []; G.bend = [0, 0, 0]; ui.goal(-1); ui.bag(-1); ui.want(null); }, advance
  };
}
