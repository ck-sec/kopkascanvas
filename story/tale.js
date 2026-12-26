/* The stage manager of the story: who stands where, who says what, where the camera looks and what you can walk up to. The chapters themselves are in tales.js. */
import { rgb } from './gl.js';
import { drawToy } from './toys.js';
import { createBody, pose } from './pose.js';
import { kit, chicken } from './nature.js';
import { plane } from './folk.js';
import { createParts, C } from './parts.js';
import { createTales } from './tales.js';

const clamp = (v, a, b) => v < a ? a : v > b ? b : v, PI = Math.PI, near = (a, b) => { let d = (b - a) % (PI * 2); if (d > PI) d -= PI * 2; if (d < -PI) d += PI * 2; return d; }, facing = (p, q) => Math.atan2(q.x - p.x, q.z - p.z);
export const ME = 'Christoph';

export function createTale({ G, ui, sound, calm = false }) {
  const K = kit(G, false), fx = createParts(G), inp = { x: 0, y: 0, a: false, b: false }, voice = { [ME]: 1, Chicken: 2.6 }, places = {};
  let at = '', here = null, world = null, time = 0, people = [], hero = null, hen = null, free = false, spots = [], goal = null, goalTip = '', near1 = null, timers = [], iris = 0, irisTo = 1, irisMid = null, steps = 0, paper = null;
  let shake = 0; const cam = { e: [0, 2, 7], a: [0, 1.5, 0], tan: .36 }; let view = { e: [0, 2, 7], a: [0, 1.5, 0], tan: .36, r: 3 };

  /* ---------- for the chapters ---------- */
  /* everybody off, the next place on */
  function go(name) {
    timers = []; people = []; spots = []; hero = hen = goal = near1 = paper = null; free = false; fx.clear(); ui.tip(null); ui.talkOff(); here = places[name]; if (at !== name) { at = name; world = here.build(); }
    G.env = here.env || world.S.env; G.look = { focus: .5, blur: .75, bloom: .32, vig: .4, ...here.look };
  }
  function person(look, x, z, yaw, o = {}) { const p = { look, x, z, y: 0, yaw, vx: 0, vz: 0, act: '', t: 0, b: createBody(yaw), ...o }; people.push(p); return p; }
  const act = (p, name, tool) => { p.act = name; p.t = 0; if (tool !== undefined) p.tool = tool; }, chick = (x, z, yaw = 0) => (hen = { x, z, yaw, v: 0, t: 0, peck: 0, s: 1.1 });
  const wait = s => new Promise(r => timers.push({ t: s, r }));
  /* a pause that A can cut short */
  const rest = s => new Promise(r => timers.push({ t: s, r, soft: true }));
  const walk = (p, x, z, sp = 2.4, back = false) => new Promise(r => { p.path = { x, z, sp, back, r }; });
  const shot = (e, a, tan = .36, r = 3, cut = false) => { view = { e, a, tan, r }; if (cut) { cam.e = e.slice(); cam.a = a.slice(); cam.tan = tan; } };
  async function curtain(open, mid) { irisMid = mid || null; irisTo = open ? 1 : 0; await wait(open ? .1 : .5); }
  async function say(p, name, text, options) { if (p) p.talk = true; const r = await ui.talk(name, text, options, voice[name] || 1, () => { if (p) p.talk = false; }); if (p) p.talk = false; return r; }
  /* both figures from the side, high enough for the text below them */
  function two(p, q, d = G.aspect > 1.02 ? 5.9 : 5.2, turn = .7) { const x = (p.x + q.x) / 2, z = (p.z + q.z) / 2; let nx = -(q.z - p.z), nz = q.x - p.x; const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l; if (nz < 0) { nx = -nx; nz = -nz; } const a = Math.atan2(nx, nz) * turn; shot([x + Math.sin(a) * d, 1.75, z + Math.cos(a) * d], [x, .7, z], .33, 4.5); }
  /* both turn to each other; whoever came too close takes a step back. mark = where p has to stand, seen from q */
  async function meet(p, q, d, mark) { if (mark) { shot([q.x + mark[0] / 2, 2.1, q.z + 6.4], [q.x + mark[0] / 2, .9, q.z], .33, 3); if ((p.x - q.x) * mark[0] < 0) await walk(p, q.x, q.z + 1.15, 3.4); await walk(p, q.x + mark[0], q.z + mark[1], 3.4); } p.yaw = facing(p, q); q.yaw = facing(q, p); const l = Math.hypot(q.x - p.x, q.z - p.z) || 1; if (l < 1.15) walk(p, q.x - (q.x - p.x) / l * 1.35, q.z - (q.z - p.z) / l * 1.35, 2, true); two(p, q, d); }
  /* Walk about: look at things and talk to people for as long as you like, until you reach the one who moves the story on.
     list: [x, z, reach, label, name, line, line ...], or [person, reach, name, [line ...], [line the second time ...]]; a line in an array is his own */
  async function roam(target, tip, list) {
    const make = l => typeof l[0] === 'number' ? { x: l[0], z: l[1], r: l[2], label: l[3], name: l[4], talks: [l.slice(5)] } : { p: l[0], x: l[0].x, z: l[0].z, r: l[1], label: 'Talk', name: l[2], talks: l.slice(3) };
    const run = async s => { free = false; const talk = s.talks[Math.min(s.n, s.talks.length - 1)]; s.n++; if (s.p) { s.p.yaw = facing(s.p, hero); hero.yaw = facing(hero, s.p); } for (const l of talk) await (Array.isArray(l) ? say(hero, ME, l[0]) : say(s.p, s.name, l)); free = true; };
    spots = list.map(l => { const s = { ...make(l), n: 0 }; s.run = () => run(s); return s; }); const done = new Promise(r => { goal = { ...target, run: r }; if (target.p) { goal.x = target.p.x; goal.z = target.p.z; } }); spots.unshift(goal); goalTip = tip; free = true; ui.tip(['pad', tip]); await done; free = false; goal = null; ui.tip(null);
  }
  /* a paper plane that flies through the scene */
  const toss = (from, to, T) => new Promise(r => { paper = { from, to, T, t: 0, r }; });

  const T = {
    G, K, ui, sound, fx, calm, places, voice, go, person, act, chick, wait, rest, walk, shot, curtain, say, two, meet, roam, toss, facing, quake(q) { if (!calm) shake = Math.max(shake, q); }, black() { iris = 0; irisTo = 0; }, ready() { irisTo = 1; iris = Math.max(iris, .02); irisMid = null; },
    get hero() { return hero; }, set hero(p) { hero = p; }, get hen() { return hen; }, get at() { return at; }, get time() { return time; }, get free() { return free; }, get cam() { return cam; }
  };
  const tales = createTales(T);

  /* ---------- moving about ---------- */
  function free1(o, r) {
    for (const [x, z, a, b] of world.walls || []) { const dx = o.x - x, dz = o.z - z, px = a + r - Math.abs(dx), pz = b + r - Math.abs(dz); if (px > 0 && pz > 0) { if (px < pz) o.x += px * Math.sign(dx || 1); else o.z += pz * Math.sign(dz || 1); } }
    const round = (x, z, q) => { const dx = o.x - x, dz = o.z - z, l = Math.hypot(dx, dz) || .01; if (l < q + r) { o.x = x + dx / l * (q + r); o.z = z + dz / l * (q + r); } };
    for (const [x, z, q] of world.posts || []) round(x, z, q); for (const p of people) if (p !== o && p.solid) round(p.x, p.z, p.solid);
  }
  function move(dt) {
    for (const p of people) {
      p.t += dt; if (p.path) { const q = p.path, dx = q.x - p.x, dz = q.z - p.z, l = Math.hypot(dx, dz), s = q.sp * dt; if (l <= s) { p.x = q.x; p.z = q.z; p.vx = p.vz = 0; p.path = null; q.r(); } else { p.vx = dx / l * q.sp; p.vz = dz / l * q.sp; p.x += p.vx * dt; p.z += p.vz * dt; if (!q.back) p.yaw = Math.atan2(dx, dz); } }
      else if (p === hero && free) {
        const l = Math.min(1, Math.hypot(inp.x, inp.y)), sp = 3.9 * l, a = Math.atan2(inp.x, inp.y), k = 1 - Math.exp(-dt * 12); p.vx += (l > .15 ? Math.sin(a) * sp : 0) * k - p.vx * k; p.vz += (l > .15 ? Math.cos(a) * sp : 0) * k - p.vz * k; const x = p.x, z = p.z; p.x += p.vx * dt; p.z += p.vz * dt; free1(p, .34);
        if (world.inside && !world.inside(p.x, p.z)) { if (world.inside(p.x, z)) p.z = z; else if (world.inside(x, p.z)) p.x = x; else { p.x = x; p.z = z; } } if (Math.hypot(p.vx, p.vz) > .4) p.yaw = Math.atan2(p.vx, p.vz);
        steps += Math.hypot(p.x - x, p.z - z); if (steps > .92) { steps = 0; sound.step(world.S.snow); if (!calm && here.dust) fx.add({ k: 5, x: p.x, y: .06, z: p.z, vy: .3, life: .4, size: .1, grow: .35, a: .22, c: rgb(here.dust) }); }
      } else { p.vx *= Math.exp(-dt * 12); p.vz *= Math.exp(-dt * 12); }
    }
    if (hen) {
      hen.t += dt; if (hen.follow && hero) { const dx = hero.x - hen.x, dz = hero.z - hen.z, l = Math.hypot(dx, dz), want = l > 1.7 ? Math.min(4.2, (l - 1.3) * 2.2) : 0; hen.v += (want - hen.v) * (1 - Math.exp(-dt * 8)); if (l > .4) hen.yaw += near(hen.yaw, Math.atan2(dx, dz)) * (1 - Math.exp(-dt * 9)); hen.x += Math.sin(hen.yaw) * hen.v * dt; hen.z += Math.cos(hen.yaw) * hen.v * dt; free1(hen, .2); }
      hen.peck = hen.v < .3 && !hen.sit && !hen.talk ? Math.max(0, Math.sin(hen.t * 6)) * (Math.sin(hen.t * .9) > .2 ? 1 : 0) : 0;
    }
    if (paper) { paper.t += dt; if (paper.t >= paper.T) { const r = paper.r; paper = null; r(); } }
    if (free && hero) {
      let best = null, bd = 9; for (const s of spots) { const l = Math.hypot(s.x - hero.x, s.z - hero.z) / s.r; if (l < 1 && l < bd) { best = s; bd = l; } } if (best !== near1) { near1 = best; ui.tip(best ? ['A', best.label] : goal ? ['pad', goalTip] : null); }
      const w = { side: 7.5, up: 3.8, back: 8.6, eye: 1.72, ...here.walk }, x = clamp(hero.x, -w.side, w.side); shot([x, w.up, hero.z + w.back], [x, w.eye, hero.z - .3], .36, 4);
    } else if (near1) near1 = null;
  }

  function draw(dt) {
    G.begin();
    for (const p of people) {
      /* nobody stands in front of the camera while others talk */
      if (!free && !p.talk && Math.hypot(p.x - cam.e[0], p.z - cam.e[2]) < 2.6) continue;
      const seat = p.act === 'seat', what = p.act || (p.talk && !p.path ? 'talk' : ''); pose(p.b, { x: p.x, z: p.z, y: p.y, vx: p.vx, vz: p.vz, yaw: p.yaw, act: what, t: p.t, turn: 9, tell: seat && p.talk && !p.tool, look: seat ? p.look1 || 0 : 0, face: p.talk ? 'happy' : p.act === 'party' ? 'happy' : 'calm', tool: p.tool, ta: p.ta, nod: 0 }, dt, time);
      p.b.bare = !!p.bare || seat; p.b.toast = p.toast; if (p.talk) { const m = Math.sin(time * 21) > 0; p.b.face = m ? 'happy' : 'calm'; } drawToy(G, p.look, p.b); G.fx(15, p.x, .013, p.z, .6 * p.look.size / 1.25, C.night, .4);
    }
    if (hen) { const b = Math.sin(time * 2) * .5; chicken(K, { ...hen, y: (hen.y || 0) - (hen.sit ? .14 : 0), run: clamp(hen.v / 2.6, 0, 1), flap: hen.talk ? .7 : clamp(hen.v / 2.6 - .5, 0, 1), look: hen.sit ? Math.sin(time * .7) * .5 : b * .3 }, time); G.fx(15, hen.x, .013 + (hen.y || 0), hen.z, .3, C.night, .35); }
    if (paper) { const { from: a, to: b, T: l, t } = paper, q = t / l, y = a[1] + (b[1] - a[1]) * q + Math.sin(q * PI) * .7; plane(K, a[0] + (b[0] - a[0]) * q + Math.sin(q * 7) * .2, y, a[2] + (b[2] - a[2]) * q, Math.atan2(b[0] - a[0], b[2] - a[2]), -.35 * Math.cos(q * PI), Math.sin(q * 9) * .35, 1.5); }
    here.live && here.live(time, dt);
    if (free && goal) G.fx(7, goal.x, 2.55 + Math.sin(time * 4) * .08, goal.z, .3, C.gold, 1); if (free && near1 && near1 !== goal) G.fx(6, near1.x, 2.0 + Math.sin(time * 5) * .07, near1.z, .17, C.white, .95, PI);
    fx.step(dt);
  }

  function advance(real) {
    real = Math.min(real, .05); time += real; G.time = time; ui.tick(real); for (let i = timers.length - 1; i >= 0; i--) { timers[i].t -= real; if (timers[i].t <= 0) { const t = timers.splice(i, 1)[0]; t.r(); } }
    move(real); const k = 1 - Math.exp(-view.r * real), sway = calm ? 0 : 1; for (let i = 0; i < 3; i++) { cam.e[i] += (view.e[i] - cam.e[i]) * k; cam.a[i] += (view.a[i] - cam.a[i]) * k; } cam.tan += (view.tan - cam.tan) * k;
    shake *= Math.exp(-real * 5); const jolt = shake * .12; G.cam.eye = [cam.e[0] + (free ? 0 : Math.sin(time * .3) * .1 * sway) + Math.sin(time * 61) * jolt, cam.e[1] + (free ? 0 : Math.sin(time * .23) * .05 * sway) + Math.sin(time * 79) * jolt, cam.e[2]]; G.cam.at = cam.a.slice(); G.cam.tan = cam.tan; G.cam.roll = 0; if (!here.shade) world.S.env.shade = [cam.a[0], hero && free ? hero.z - 1.5 : cam.a[2] - .5, free ? 10 : 8];
    iris += clamp(irisTo - iris, -real * 2.6, real * 1.9); const mid = irisMid || (hero ? (([u, v]) => [clamp(u, .15, .85), clamp(v, .2, .7)])(G.project(hero.x, 1.2, hero.z)) : [.5, .5]), q = iris * iris * (3 - 2 * iris); G.iris = [mid[0], 1 - mid[1], q * 1.6, 0];
    if (iris > 0 || irisTo > 0) { draw(real); G.render(); } else { G.begin(); G.iris = [.5, .5, 0, 1]; G.render(); }
  }
  return {
    ...tales, G, inp, advance, get place() { return at.startsWith('camp') ? 'camp' : world && world.S.name; }, get free() { return free; }, set points(n) { T.points = n; }, set crowned(v) { T.crowned = !!v; }, get hero() { return hero; }, get people() { return people; }, get hen() { return hen; }, get iris() { return iris; }, set iris(v) { iris = v; }, get goal() { return goal; }, get world() { return world; }, get near() { return near1; }, get spots() { return spots; },
    close: () => curtain(false), open() { irisTo = 1; }, reset() { at = ''; timers = []; free = false; ui.talkOff(); ui.tip(null); },
    labels: () => [free ? (near1 ? near1.label : '') : 'Next', ''],
    down(k) { if (free && k === 'a' && near1) { const s = near1; sound.next(); ui.tip(null); s.run(); } else if (!free) for (const t of timers) if (t.soft) t.t = Math.min(t.t, .02); }
  };
}
