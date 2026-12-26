/* Puts the match on screen: camera, figures, effects, sound and the short texts. The rules live in match.js. */
import { rgb } from './gl.js';
import { createMatch, rules, step, crossing, heat, stars, DT, BALL } from './match.js';
import { drawToy, drawBall, CAPTAIN, RIVALS, MATES } from './toys.js';
import { createBody, pose } from './pose.js';
import { buildArena } from './arena.js';

const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, PI = Math.PI;
const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const C = { white: rgb('#ffffff'), mint: rgb('#4dffd0'), red: rgb('#ff3b30'), hot: rgb('#ff6a1f'), gold: rgb('#ffc93d'), sky: rgb('#8fd3ff'), night: rgb('#03051c'), dust: rgb('#c9d6ff'), aut: rgb('#e01226') };
const PAPER = ['#e01226', '#ffffff', '#ffc93d', '#4dffd0', '#ff7ab8'].map(rgb);

const HALL = { light: [.38, .84, .5], sun: [1.75, 1.58, 1.36], sky: [.5, .58, .82], gnd: [.13, .16, .4], rim: [.6, .8, 1.35], fog: [.012, .018, .07], fogZ: [20, 34], exp: .92, soft: 2.1 };
export function createGame({ G, ui, sound, calm = false }) {
  const inp = { x: 0, y: 0, a: false, b: false }, press = { a: false, b: false };
  let shownUi = false, mode = 'title', m = null, time = 0, acc = 0, scale = 1, holdT = 0, holdK = 1, shake = 0, punch = 0, cheer = .15, tries = 0, round = 1, seed = 7, learnt = {}, hintNow = '', overT = 0, flown = 0, shown = false;
  let me, them, mates, vis, parts = [];
  const cam = { ex: 0, ey: 1.7, ez: 6.4, ax: 0, ay: 1.1, az: 0, tan: .3 };

  function setup() {
    m = createMatch(rules(round, tries), seed++ * 7919 + (Date.now() & 0xffff)); them = m.foes.map(() => createBody(0)); vis = m.balls.map(() => ({ a: Math.random() * 6, h: 0, ox: 0, oy: 0, oz: 0, trail: [], flash: 0 }));
    parts = []; acc = 0; scale = 1; holdT = 0; shake = punch = 0; overT = 0; flown = 0; shown = false;
    if (shownUi) { ui.hearts(3, 3); ui.score(0, 0); ui.foes(m.foes.map(f => f.cap ? 'cap' : 'in')); ui.duel(-1); }
  }
  me = createBody(0); mates = MATES.map(() => createBody(PI / 2)); setup();

  /* ---------- small pictures that fly around ---------- */
  const add = o => { if (parts.length < 420) parts.push({ vx: 0, vy: 0, vz: 0, g: 0, t: 0, life: .5, size: .1, grow: 0, a: 1, rot: 0, vr: 0, wide: 1, drag: 0, extra: 0, k: 0, c: C.white, ...o }); };
  function burst(x, y, z, n, c, sp, size, k = 3) { for (let i = 0; i < n; i++) { const a = Math.random() * PI * 2, e = Math.random() * 1.4 - .3, v = sp * (.5 + Math.random() * .7); add({ k, x, y, z, vx: Math.cos(a) * Math.cos(e) * v, vy: Math.sin(e) * v + 1, vz: Math.sin(a) * Math.cos(e) * v, g: 7, life: .35 + Math.random() * .35, size: size * (.6 + Math.random() * .8), rot: Math.random() * 6, vr: (Math.random() - .5) * 14, c: Array.isArray(c[0]) ? c[Math.random() * c.length | 0] : c, drag: 2 }); } }
  const ring = (x, y, z, c, from, to, life, floor = true, extra = .22) => add({ k: floor ? 11 : 1, x, y, z, size: from, grow: (to - from) / life, life, c, extra });
  function dust(x, z, n = 7) { for (let i = 0; i < n; i++) { const a = Math.random() * PI * 2; add({ k: 5, x: x + Math.cos(a) * .2, y: .1, z: z + Math.sin(a) * .2, vx: Math.cos(a) * 1.6, vy: .5 + Math.random() * .5, vz: Math.sin(a) * 1.6, life: .5, size: .14, grow: .5, a: .4, c: C.dust, drag: 3 }); } }
  function confetti(n) { for (let i = 0; i < n; i++) add({ k: 4, x: (Math.random() - .5) * 9, y: 5 + Math.random() * 4, z: -5 + Math.random() * 9, vx: Math.random() - .5, vy: -1 - Math.random(), vz: Math.random() - .5, g: .5, life: 3.4 + Math.random() * 1.6, size: .07, wide: 1.4, vr: (Math.random() - .5) * 6, rot: Math.random() * 6, flip: 6 + Math.random() * 6, c: PAPER[i % PAPER.length], drag: .4 }); }
  const slow = (k, t) => { if (!calm || k > .3) { holdK = k; holdT = t; } };
  const quake = v => { if (!calm) shake = Math.max(shake, v); };
  const pop = (text, cls, x, y, z) => { const [a, b] = G.project(x, y, z), w = Math.min(.46, text.length * (cls.includes('big') ? .034 : .018)); ui.pop(text, cls, clamp(a, w, 1 - w), clamp(b, .15, .84)); };
  const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch { /* not allowed here */ } };

  function happen(e) {
    const p = m.p;
    switch (e.k) {
      case 'go': sound.whistle(1); ui.banner('DODGE!', '', 'go'); cheer = 1; sound.cheer(.6); break;
      case 'throw': sound.whoosh(e.fire ? 1 : e.power, false); punch = -.35; ring(p.x + .25, 1.1, p.z - .4, e.fire ? C.gold : C.mint, .15, .7, .22, false); learnt.throw = 1; break;
      case 'reach': sound.reach(); break;
      case 'roll': sound.roll(); dust(p.x, p.z, 5); learnt.roll = 1; break;
      case 'pick': sound.pick(); break;
      case 'wind': sound.warn(e.kind === 'heater'); break;
      case 'foeThrow': sound.whoosh(e.kind === 'heater' ? .9 : .3, true); break;
      case 'bounce': sound.bounce(e.v); if (e.v > 3) ring(e.x, .02, e.z, C.white, .12, .5, .25, true, .16); break;
      case 'wall': sound.bounce(4); break;
      case 'thud': sound.bounce(6); dust(e.x, e.z, 6); break;
      case 'caught': {
        learnt.catch = 1; sound.caught(e.perfect, m.combo); sound.cheer(e.perfect ? .95 : .7); cheer = 1; buzz(e.perfect ? [12, 30, 22] : 16); punch = -1; slow(e.perfect ? .22 : .4, e.perfect ? .34 : .2);
        me.flash = .7; ring(e.x, .02, e.z, e.perfect ? C.gold : C.mint, .3, 2.6, .5); burst(e.x, 1.1, e.z - .5, e.perfect ? 26 : 14, e.perfect ? [C.gold, C.white] : [C.mint, C.white], e.perfect ? 7 : 5, .16);
        add({ k: 0, x: e.x, y: 1.1, z: e.z - .5, size: 1.15, life: .22, c: e.perfect ? C.gold : C.mint, a: .7 });
        pop(e.perfect ? 'PERFECT CATCH' : 'CAUGHT!', e.perfect ? 'gold big' : 'mint big', e.x, 2.5, e.z);
        if (e.from && !e.from.cap) pop('OUT!', 'white', e.from.x, 2.2, e.from.z); if (e.back) ui.say('Heart back');
        break;
      }
      case 'out': {
        const last = m.phase === 'won'; sound.out(1, m.combo); sound.cheer(.8); cheer = 1; buzz(28); quake(e.of > 1 ? .5 : .32); punch = -.6; if (e.n === 1) slow(last ? .12 : .04, last ? .9 : .075);
        const f = m.foes.find(o => o.st === 'out' && Math.abs(o.x - e.x) < .01); if (f) them[f.id].flash = 1;
        burst(e.x, 1.1, e.z, 18, e.fire ? [C.gold, C.hot, C.white] : [C.white, C.gold], 7, .2); ring(e.x, 1.1, e.z, C.white, .2, 1.7, .24, false, .3); ring(e.x, .02, e.z, C.white, .3, 2, .4); add({ k: 0, x: e.x, y: 1.1, z: e.z + .3, size: 1.5, life: .16, c: C.white });
        pop(e.of > 1 && e.n === e.of ? (e.of === 2 ? 'DOUBLE!' : 'TRIPLE!') : e.counter ? 'COUNTER!' : 'OUT!', (e.of > 1 ? 'gold' : 'white') + ' big', e.x, 2.3, e.z); break;
      }
      case 'hurt': sound.hurt(); sound.cheer(.45, -1); buzz([40, 30, 60]); quake(.75); slow(.05, .11); me.flash = 1; ui.hit(); burst(e.x, 1.1, e.z, 14, [C.red, C.white], 5, .18); ring(e.x, .02, e.z, C.red, .3, 2, .4); pop(e.early ? 'TOO EARLY' : 'OUCH', 'red', e.x, 2.4, e.z); break;
      case 'close': sound.close(); pop('CLOSE!', 'small', e.x, 2.3, e.z); break;
      case 'block': sound.block(); quake(.25); pop('BLOCKED', 'small', e.x, 2.3, e.z); ring(e.x, 1, e.z - .4, C.sky, .2, 1, .25, false); break;
      case 'foeBlock': sound.block(); pop('BLOCKED', 'small', e.x, 2.3, e.z); ring(e.x, 1, e.z + .4, C.sky, .2, 1, .25, false); ui.say('Throw at someone with empty hands, or hold for full power'); break;
      case 'stolen': sound.block(); sound.cheer(.4, -1); pop('CAUGHT IT', 'red', e.x, 2.4, e.z); ui.say(e.back ? 'They caught your ball. One of them is back' : 'They caught your ball. Hold A for a harder throw'); break;
      case 'slow': sound.whistle(1); ui.say('Too long! The referee took the ball'); break;
      case 'duel': sound.cheer(1); cheer = 1; ui.banner('CAPTAIN’S DUEL', 'He catches everything. Keep throwing.', 'duel'); break;
      case 'land': sound.land(); quake(.9); dust(e.x, e.z, 16); ring(e.x, .02, e.z, C.gold, .4, 4, .5); ui.duel(3); break;
      case 'guard': sound.guard(e.rally); sound.cheer(.5); quake(.3); punch = -.4; burst(e.x, 1.1, e.z + .4, 10, [C.white, C.sky], 5, .16); ring(e.x, 1.1, e.z + .4, C.white, .2, 1.2, .25, false); ui.duel(e.left); pop(e.left ? 'HE HOLDS' : 'HE’S SHAKING', e.left ? 'small' : 'gold', e.x, 2.7, e.z); break;
      case 'won': sound.hush(); break;
      case 'lost': sound.whistle(2); sound.lose(); slow(.18, .7); break;
    }
    if (['caught', 'out', 'hurt', 'close', 'guard', 'stolen'].includes(e.k)) ui.score(m.score, m.combo);
    if (e.k === 'caught' || e.k === 'hurt') ui.hearts(p.hearts, m.cfg.hearts, e.k);
    if (['out', 'caught', 'stolen', 'duel', 'land'].includes(e.k)) ui.foes(m.foes.map(f => f.cap ? (f.st === 'out' ? 'gone' : f.st === 'watch' ? 'cap' : 'cap on') : f.st === 'out' || f.st === 'leave' || f.st === 'bench' ? 'gone' : 'in'));
  }

  /* One line of help at a time, only until it has been understood once. */
  function help() {
    let h = ''; const p = m.p;
    if (mode === 'play' && m.phase === 'play') {
      const coming = m.balls.some(b => b.live && b.by !== 'p');
      if (!learnt.catch && coming && !p.ball) h = 'catch'; else if (!learnt.throw && p.ball) h = 'throw'; else if (!p.ball && !learnt.throw && m.t < 6) h = 'run'; else if (m.hits > 0 && !learnt.roll) h = 'roll';
    }
    if (h !== hintNow) { hintNow = h; ui.hint(h); }
  }

  function tick() {
    const i = mode === 'play' ? { x: inp.x, y: inp.y, a: inp.a || press.a, b: inp.b || press.b } : { x: 0, y: 0, a: false, b: false }; press.a = press.b = false;
    for (const e of step(m, i)) happen(e);
    m.balls.forEach((b, n) => {
      const v = vis[n], sp = Math.hypot(b.vx, b.vz); if (!b.holder) { v.a += sp * DT / BALL * (b.live ? .55 : 1); if (sp > .2) v.h = Math.atan2(b.vx, b.vz); }
      v.ox *= .8; v.oy *= .8; v.oz *= .8;
      if (b.live) { v.trail.push(b.x + v.ox, b.y + v.oy, b.z + v.oz); if (v.trail.length > 42) v.trail.splice(0, 3); } else if (v.trail.length) v.trail.splice(0, 6);
      if (b.live && (b.fire || b.hot) && Math.random() < .7) add({ k: 0, x: b.x, y: b.y, z: b.z, vx: (Math.random() - .5) * 1.4, vy: Math.random() * 1.2, vz: (Math.random() - .5) * 1.4, life: .3, size: .22, grow: -.5, c: b.fire ? C.gold : C.hot, a: .8 });
    });
  }

  function aimCamera(dt) {
    if (G.spy) { Object.assign(G.cam, G.spy(m)); return; }
    const p = m.p; const tall = clamp((1.1 - G.aspect) / .34, 0, 1); let e, a, tan = .3, r = 4.5; const eye = (x, d = 1) => [x, lerp(9.2, 12.2, tall) * d, lerp(12, 9.5, tall) * lerp(1, d, .5)], at = x => [x, lerp(.2, 0, tall), lerp(-1.3, -.55, tall)];
    if (mode === 'title') { const s = Math.sin(time * .22) * .45; e = [lerp(.7, .5, tall) + s, 1.8, lerp(7, 7.3, tall)]; a = [lerp(-1.27, -.16, tall) + s * .3, lerp(1.3, 2, tall), 2.2]; tan = lerp(.29, .27, tall); r = 3; }
    else if (m.phase === 'ready') { const k = smooth(m.pt / 1.7); const E = eye(0), L = at(0); e = [lerp(2.6, 0, k), lerp(2.2, E[1], k), lerp(5.6, E[2], k)]; a = [lerp(-.4, 0, k), lerp(1, L[1], k), L[2]]; r = 7; }
    else if (m.phase === 'won') { e = [p.x + .55, 1.9, p.z + 4.3]; a = [p.x + .02, 1.35, p.z]; tan = .29; r = flown < 1.15 ? 0 : 3.2; if (flown < 1.15) { const c = m.foes.find(f => f.cap); e = [c.x * .55, 2.7, c.z + 5.6]; a = [c.x * .8, 1.3, c.z]; r = 5; } }
    else if (m.phase === 'lost') { e = [p.x * .5, 4.4, p.z + 5.4]; a = [p.x * .8, .5, p.z - 1.2]; r = 2.4; }
    else if (m.duel) { e = eye(p.x * .45, .84); a = at(p.x * .3); a[1] += .25; tan = .278; r = 3; }
    else { e = eye(p.x * .24); a = at(p.x * .3); }
    const k = 1 - Math.exp(-r * dt); cam.ex += (e[0] - cam.ex) * k; cam.ey += (e[1] - cam.ey) * k; cam.ez += (e[2] - cam.ez) * k; cam.ax += (a[0] - cam.ax) * k; cam.ay += (a[1] - cam.ay) * k; cam.az += (a[2] - cam.az) * k; cam.tan += (tan - cam.tan) * k;
    punch *= Math.exp(-dt * 7); shake *= Math.exp(-dt * 7.5); const w = shake * .22, n = time * 61;
    G.cam.eye = [cam.ex + Math.sin(n) * w, cam.ey + Math.sin(n * 1.31 + 2) * w, cam.ez]; G.cam.at = [cam.ax + Math.sin(n * .93 + 4) * w * .8, cam.ay + Math.sin(n * 1.17) * w * .8, cam.az];
    G.cam.tan = cam.tan * (1 + punch * .055 + (m.p.st === 'charge' ? -.03 * m.p.charge : 0)); G.cam.roll = Math.sin(n * .7) * w * .05;
  }

  function people(dt) {
    const p = m.p, title = mode === 'title', won = m.phase === 'won' && flown > 1.05; let s;
    /* the captain */
    const act = title ? 'spin' : won ? 'party' : m.phase === 'lost' && m.pt > .35 ? 'flat' : { charge: 'aim', throw: 'throw', catch: p.t < .27 ? 'reach' : 'miss', got: 'got', roll: 'roll', hurt: 'hurt' }[p.st] || '';
    const f = p.aim, yaw = title ? .1 : won ? 0 : f && p.st !== 'roll' ? Math.atan2((f.x - p.x) * .8, f.z - p.z) : PI;
    s = { x: title ? -.05 : p.x, z: title ? 2.2 : p.z, y: act === 'flat' ? -.48 : 0, vx: title || won ? 0 : p.vx, vz: title || won ? 0 : p.vz, yaw, act, t: act === 'party' ? flown : p.t, k: p.st === 'charge' ? .35 + .65 * p.charge : 0, ball: !!p.ball, dir: p.dir, turn: won ? 7 : 14 };
    pose(me, s, dt, time); me.both = !title && !won && !!p.ball && (p.st === 'got' || (p.st === 'move' && p.held < .3)); const hide = p.inv > 0 && m.phase === 'play' && p.st !== 'hurt' && Math.sin(time * 38) > .35;
    if (!hide) drawToy(G, CAPTAIN, me); G.fx(15, me.x, .012, me.z, .62, C.night, .62);
    if (title) drawBall(G, { x: me.grip[0], y: me.grip[1] + .15, z: me.grip[2] - .1 }, { a: .35, h: time * 9 }, 1.1);
    /* the others */
    m.foes.forEach((o, i) => {
      const b = them[i]; if (title && !o.cap) { pose(b, { x: -2.6 + i * 1.3, z: -2.6 - (i % 2) * .9, vx: 0, vz: 0, yaw: .1, act: i === 1 ? 'crossed' : '', t: 0, face: 'mean' }, dt, time); drawToy(G, RIVALS[i], b); G.fx(15, b.x, .012, b.z, .58, C.night, .6); return; }
      let a = '', y = Math.atan2(p.x - o.x, p.z - o.z), yy = 0, sad = false; const v = Math.hypot(o.vx, o.vz);
      if (o.st === 'fetch' && v > .6) y = Math.atan2(o.vx, o.vz);
      else if (o.st === 'pick') a = 'grab'; else if (o.st === 'wind') a = 'aim'; else if (o.st === 'after' || (o.cap && o.st === 'guard' && o.t < .25 && o.rally >= 0 && m.balls.some(q => q.by === o && q.live))) a = 'throw'; else if (o.st === 'dodge') a = 'side';
      else if (o.st === 'out') { if (o.caught) a = 'slump'; else if (o.y > .02 || o.t < .2) { a = 'fly'; b.air += o.spin * dt; yy = o.y; } else { a = 'flat'; b.air = 0; yy = .32 - .62 * RIVALS[i].size; } }
      else if (o.st === 'leave') { a = 'slump'; if (v > .3) y = Math.atan2(o.vx, o.vz); } else if (o.st === 'bench') { a = 'sit'; y = -PI / 2; yy = 0; sad = true; }
      else if (o.st === 'watch') { a = 'crossed'; y = 0; yy = o.y; } else if (o.st === 'enter') { a = 'jump'; yy = o.y; } else if (o.st === 'guard') a = 'keeper'; else if (o.st === 'stagger') a = 'push';
      if (o.y && !yy && a !== 'flat') yy = o.y; if (m.phase === 'lost' && ['', 'keeper'].includes(a)) { a = 'party'; y = 0; }
      pose(b, { x: o.x, z: o.z, y: yy, vx: o.vx, vz: o.vz, yaw: y, act: a, t: a === 'party' ? m.pt + i * .13 : o.t, k: o.st === 'wind' ? clamp(o.t / o.wind * 1.2, 0, 1) : 0, ball: !!o.ball, dir: [o.dodge || 1, 0], spin: b.air, sad, face: 'mean' }, dt, time);
      b.both = o.st === 'stagger' || o.st === 'pick'; drawToy(G, RIVALS[i], b); if (o.y < 1.5) G.fx(15, o.x, .012, o.z, .6 * (1 - o.y * .3), C.night, .6 * (o.st === 'watch' ? 0 : 1));
      if (o.st === 'wind') { const hot = o.kind === 'heater', k = clamp(o.t / o.wind, 0, 1), dx = p.x - o.x, dz = p.z - o.z, l = Math.hypot(dx, dz); G.fx(0, b.grip[0], b.grip[1], b.grip[2] + .1, .35 + k * .4, hot ? C.red : C.hot, .45 + k * .5); if (o.kind !== 'lob') G.fx(14, o.x + dx / 2, .014, o.z + dz / 2, l / 2, hot ? C.red : C.hot, k * (hot ? .4 : .24), Math.atan2(-dx, -dz), (hot ? .11 : .07) / l); G.fx(7, b.x, 2.62 * RIVALS[i].size / 1.27 + Math.sin(time * 18) * .05, b.z, .3, hot ? C.red : C.gold, 1); }
    });
    mates.forEach((b, i) => { pose(b, { x: -4.15, z: -4.35 + i * 1.05, vx: 0, vz: 0, yaw: PI / 2, act: 'sit', t: 0, cheer: Math.max(cheer, won ? 1 : 0) }, dt, time); drawToy(G, MATES[i], b); });
  }

  /* light from the lamps high up, only seen when the camera is low */
  function lamps() { if (cam.ey < 6) for (let i = 0; i < 7; i++) for (let j = 0; j < 2; j++) G.fx(0, -9.4 + i * 3 + j * .9, 7.2, -14.2, 1.5, C.dust, .5); }

  function balls() {
    const p = m.p; if (mode === 'title') return;
    m.balls.forEach((b, i) => {
      const v = vis[i];
      if (b.holder) { const g = b.holder === 'p' ? me.grip : them[b.holder.id].grip; v.px = g[0]; v.py = g[1]; v.pz = g[2]; v.was = true; drawBall(G, { x: g[0], y: g[1], z: g[2] }, v); if (b.holder === 'p' && (p.fire || p.charge > 0 && p.st === 'charge')) { const k = p.fire ? 1 : p.charge; G.fx(0, g[0], g[1], g[2] + .15, .4 + k * .5 + Math.sin(time * 30) * .04, p.fire ? C.gold : k >= 1 ? C.white : C.mint, .3 + k * .55); } return; }
      if (v.was) { v.was = false; v.ox = v.px - b.x; v.oy = v.py - b.y; v.oz = v.pz - b.z; }
      const x = b.x + v.ox, y = b.y + v.oy, z = b.z + v.oz; drawBall(G, { x, y, z }, v); const hi = clamp(1 - (y - BALL) * .22, .3, 1); G.fx(15, x, .013, z, .34 * (1.25 - hi * .25), C.night, .75 * hi);
      const T = v.trail, n = T.length / 3, c = b.by === 'p' ? (b.fire ? C.gold : C.mint) : b.hot ? C.red : b.lob ? C.sky : C.hot; for (let j = 0; j < n; j++) { const q = (j + 1) / n; G.fx(0, T[j * 3], T[j * 3 + 1], T[j * 3 + 2], (.12 + .3 * q) * (b.fire || b.hot ? 1.5 : 1), c, q * q * (b.fire || b.hot ? .75 : .5)); }
      if (b.live) G.fx(0, x, y, z, b.fire || b.hot ? .75 : .5, c, .5);
      if (b.live && b.by !== 'p' && m.phase === 'play') {
        const q = crossing(b, p.z); if (q && q.t < 1.15 && Math.abs(q.x) < 4) {
          const t = Math.max(0, q.t - .42 / Math.max(3, Math.abs(b.vz))), off = Math.abs(q.x - p.x), hit = off < .62, now = hit && t < .3, fade = clamp((1.15 - q.t) * 5, 0, 1), k = hit ? 1 : .45, col = now && !p.ball ? C.mint : hit ? (b.hot ? C.red : C.hot) : C.white;
          G.fx(11, q.x, .016, p.z, .52, col, .5 * fade * k, 0, 1, .16); G.fx(11, q.x, .017, p.z, .52 + t * 1.7, col, (now ? 1 : .75) * fade * k, 0, 1, now ? .2 : .09); if (now) G.fx(12, q.x, .015, p.z, .5, col, .3);
        }
      }
    });
    const f = p.aim; if (p.ball && f && m.phase === 'play') { const open = f.cap || !f.ball || f.st === 'wind' || p.fire || p.charge >= .9, c = f.st === 'wind' ? C.gold : open ? C.mint : C.white, k = p.st === 'charge' ? p.charge : 0; G.fx(11, f.x, .018, f.z, .82 - k * .16 + Math.sin(time * 7) * .025, c, open ? .95 : .4, 0, 1, .13 + k * .1); if (f.st !== 'wind') G.fx(6, f.x, 2.6 * RIVALS[f.id].size / 1.27 + Math.sin(time * 7) * .07, f.z, .2, c, open ? 1 : .45, PI); }
  }

  function sparks(dt) {
    for (let i = parts.length - 1; i >= 0; i--) { const q = parts[i]; q.t += dt; if (q.t >= q.life) { parts[i] = parts[parts.length - 1]; parts.pop(); continue; } const d = Math.exp(-q.drag * dt); q.vx *= d; q.vz *= d; q.vy = q.vy * (q.flip ? d : 1) - q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; if (q.flip && q.y < .03) { q.y = .03; q.vx = q.vz = q.vy = 0; q.g = 0; } q.rot += q.vr * dt; q.size = Math.max(0, q.size + q.grow * dt); const k = 1 - q.t / q.life; G.fx(q.k, q.x, q.y, q.z, q.size, q.c, q.a * Math.min(1, k * 2.2), q.rot, q.flip ? q.wide * Math.abs(Math.cos(q.t * q.flip)) + .1 : q.wide, q.extra); }
    if (m.phase === 'lost' && m.pt > .5) for (let i = 0; i < 4; i++) { const a = time * 4 + i * PI / 2; G.fx(3, me.x + Math.cos(a) * .5, 1 + Math.sin(time * 6 + i) * .05, me.z - .75 + Math.sin(a) * .22, .17, C.gold, .95, a); }
  }

  /* real = seconds since the last picture */
  function advance(real) {
    real = Math.min(real, .05); time += real; if (holdT > 0) { holdT -= real; scale = holdK; } else scale += (1 - scale) * (1 - Math.exp(-real * 16));
    let k = scale;
    if (mode === 'play' && m.phase === 'play') {
      if (!learnt.catch && !m.p.ball) for (const b of m.balls) if (b.live && b.by !== 'p') { const q = crossing(b, m.p.z); if (q && q.t < .55 && Math.abs(q.x - m.p.x) < .8) k = Math.min(k, .5); }
      const last = m.duel && m.foes.find(f => f.cap && f.guard <= 0); if (last) for (const b of m.balls) if (b.live && b.by === 'p' && b.z < last.z + 3.4 && b.z > last.z) k = Math.min(k, .28);
      sound.stands(heat(m), m.duel); m.next = Math.max(m.next, mode === 'play' ? m.next : 1);
    }
    acc += real * k; let n = 0; while (acc >= DT && n++ < 5) { acc -= DT; if (mode === 'play') tick(); } if (n >= 5) acc = 0;
    if (mode === 'play') help();
    cheer += ((m.phase === 'won' ? 1 : .1 + heat(m) * .25) - cheer) * (1 - Math.exp(-real * 1.1)); G.cheer = .03 + cheer * .2; G.time = time;
    if (m.phase === 'won') { flown += real; if (flown > 1.1 && !shown) { shown = true; confetti(calm ? 60 : 190); sound.win(); sound.cheer(1); ui.banner('AUSTRIA WINS!', '', 'win'); } if (flown > 3.3 && mode === 'play') { mode = 'over'; const r = result(); round++; tries = 0; ui.over(true, r); } }
    if (m.phase === 'lost') { overT += real; if (overT > 1.7 && mode === 'play') { mode = 'over'; tries++; ui.over(false, result()); } }
    aimCamera(real); G.begin(); const d = real * (holdT > 0 ? Math.max(.15, holdK) : 1); lamps(); people(d); balls(); sparks(d); G.render();
  }
  function result() { return { round, stars: stars(m), score: m.score, catches: m.catches, perfects: m.perfects, outs: m.outs, time: m.t }; }

  return {
    G, inp, learnt, get mode() { return mode; }, get match() { return m; },
    /* a button went down: remembered until the next step, so even a very short tap counts */
    down(k) { if (k === 'a') press.a = true; if (k === 'b') press.b = true; },
    /* put the hall up again after another place was on screen */
    enter() { shownUi = true; buildArena(G); G.env = HALL; G.look = { focus: .5, blur: 0, bloom: .22, vig: .3 }; G.iris = [.5, .5, 3, 0]; },
    leave() { shownUi = false; mode = 'idle'; ui.duel(-1); ui.hint(''); ui.foes([]); sound.hush(); }, reset() { round = 1; tries = 0; },
    labels: () => [m.p.ball ? 'Throw' : 'Catch', 'Dodge'], get paused() { return m.phase === 'won'; },
    title() { mode = 'title'; setup(); m.phase = 'ready'; sound.hall(.1); },
    play() { setup(); mode = 'play'; ui.banner(round > 1 ? 'ROUND ' + round : 'READY?', round > 1 ? 'They got faster.' : '', 'ready'); sound.hall(.5); },
    advance
  };
}
