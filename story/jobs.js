/* Farm hands: a new job every few seconds, a new farm after every few jobs. Nobody explains anything, that is the game. */
import { rgb } from './gl.js';
import { drawToy, YOUNG, HOSTS } from './toys.js';
import { createBody, pose } from './pose.js';
import { kit, chicken, goose, moose, sheep } from './nature.js';
import { buildFarm, FARM, SEASONS } from './places.js';
import { createParts, weather, C } from './parts.js';

const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, PI = Math.PI, rand = (a, b) => a + Math.random() * (b - a);
const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, out = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
const near = (a, b) => { let d = (b - a) % (PI * 2); if (d > PI) d -= PI * 2; if (d < -PI) d += PI * 2; return d; };
const LINES = {
  chop: ['The stove says thank you.', 'The log won.'], fill: ['Not a drop wasted.', 'That was the good water.'], pull: ['That’s dinner.', 'It lives there now.'], catch: ['Got her.', 'She does that every day.'],
  goose: ['Nobody does that.', 'Everybody meets the goose.'], carry: ['Not one dropped.', 'Soup it is.'], moose: ['It liked you.', 'I said don’t move.']
};
export const FARMS = [
  { jobs: ['chop', 'fill', 'pull', 'catch'], L: 1, name: 'Farm no. 1', sub: 'Summer. Your first host.', say: 'I shout, you do it.' },
  { jobs: ['goose', 'chop', 'carry', 'pull'], L: 1.2, name: 'Farm no. 2', sub: 'Autumn. New host, new jobs.', say: 'Forget what the last one told you.' },
  { jobs: ['catch', 'carry', 'goose', 'fill', 'chop', 'moose'], L: 1.4, name: 'Farm no. 3', sub: 'Winter. New host again.', say: 'Faster. The sun goes down at four.' }
];

export function createJobs({ G, ui, sound, calm = false }) {
  const K = kit(G, false), fx = createParts(G), me = createBody(0), host = createBody(0), inp = { x: 0, y: 0, a: false, b: false }, learnt = {};
  let mode = 'idle', phase = '', pt = 0, time = 0, farm = 0, list = [], n = 0, job = null, key = '', L = 1, hearts = 3, score = 0, done = 0, dropped = 0, ease = 0, built = -1, endless = false, finish = null, shake = 0, punch = 0, clock = 0, won = false, acc = 0, pens = [], S = SEASONS[0], slow = 0, wait = 0;
  const cam = { e: [0, 8, 16], a: [0, 1, 0], tan: .34 };
  const quake = v => { if (!calm) shake = Math.max(shake, v); };
  const pop = (t, cls, x, y, z) => { const [a, b] = G.project(x, y, z), w = Math.min(.46, t.length * (cls.includes('big') ? .034 : .018)); ui.pop(t, cls, clamp(a, w, 1 - w), clamp(b, .16, .84)); };
  const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch { /* not allowed here */ } };
  const man = (act, x, z, yaw, dt, o = {}) => { pose(me, { x, z, y: 0, vx: 0, vz: 0, yaw, act, t: o.t ?? 0, turn: 16, ...o }, dt, time); me.bare = true; drawToy(G, YOUNG, me); G.fx(15, x, .013, z, .6, C.night, .38); };

  const JOBS = {
    /* press when the closing ring meets the white one */
    chop() {
      const [sx, sz] = FARM.stump, need = L > 1.3 ? 4 : 3, T = 1.18 / L, hit = T * .74, y = .68; let t = -.1, got = 0, swing = 9, stuck = 0, half = [], drop = 0, wob = 0;
      return {
        word: 'CHOP!', tip: ['A', 'when the ring closes'], time: 2.6 + need * 1.45 / L, at: [sx, 1, sz], cam: [[sx + 1.7, 2.35, sz + 4.4], [sx + .12, 1.02, sz - .3], .33], host: [sx + 2.2, sz - 1.1, -.7], peek: () => ({ ready: drop >= 1 && stuck <= 0 && swing > .3, wait: hit - t }),
        down(k) {
          if (k !== 'a' || swing < .3 || stuck > 0 || got >= need) return; swing = 0; const e = Math.abs(t - hit);
          if (e < .17 && drop >= 1) {
            const best = e < .07; got++; score += best ? 60 : 30; sound.chop(got); quake(.3); punch = -.7; slow = .05; buzz(18); fx.burst(sx, y + .1, sz, best ? 20 : 12, [C.wood, C.white], 5, .13); fx.ring(sx, y, sz + .1, best ? C.gold : C.mint, .3, 1.4, .3, false);
            if (best) pop('PERFECT', 'gold', sx, 1.9, sz); for (const s of [-1, 1]) half.push({ s, x: sx + s * .06, y, z: sz, vx: s * rand(2, 2.8), vy: rand(2, 3), r: 0, t: 0 }); drop = -.55; t = 0;
          } else { stuck = .42; wob = 1; sound.clonk(); quake(.15); pop(t < hit ? 'TOO EARLY' : 'TOO LATE', 'red small', sx, 1.9, sz); t = 0; }
        },
        step(dt) { swing += dt; wob = Math.max(0, wob - dt * 2.6); for (const h of half) { h.t += dt; h.vy -= 11 * dt; h.x += h.vx * dt; h.y += h.vy * dt; h.r += dt * 9; if (h.y < .14) { h.y = .14; h.vy *= -.3; h.vx *= .4; h.r = Math.round(h.r / PI) * PI; } } half = half.filter(h => h.t < 1.5); if (got >= need) return swing > .42 ? 'win' : ''; drop = Math.min(1, drop + dt * 5.2); if (stuck > 0) stuck -= dt; else if (drop >= 1) { t += dt; if (t > hit + .32) t = 0; } },
        draw(dt) {
          const down = swing < .2; man(down ? 'chop' : 'up', sx - .02, sz - 1.22, 0, dt, { tool: 'axe', ta: down ? 1.12 : -.62 }); const w = Math.sin(time * 40) * wob * .12;
          if (drop > 0 && got < need) { const q = y + (1 - drop) * .7; K.home().tube(sx, q, sz, .2, .19, .25, '#8a6244', { rz: w }); K.tube(sx, q + .25, sz, .165, .165, .012, '#e8c99a', { rz: w, c: .01 }); }
          for (const h of half) { K.at(h.x, h.y, h.z, 0, 1, 0, h.s * -h.r); K.lo(0, 0, 0, .09, .25, .17, .05, '#8a6244'); K.lo(h.s * -.05, 0, 0, .055, .235, .15, .03, '#efd2a4'); }
          if (phase === 'work' && drop >= 1 && stuck <= 0 && got < need) { const e = hit - t, r = e > 0 ? .4 + e * 1.0 * L : Math.max(.1, .4 + e * .9), ok = Math.abs(e) < .17, q = [sx + .08, y + .16, sz + .55]; G.fx(1, ...q, .42, C.white, .95, 0, 1, .13); G.fx(1, ...q, r + .03, ok ? C.mint : C.gold, 1, 0, 1, .06 / (r + .03)); }
        }
      };
    },
    /* hold to pump, let go between the two gold lines */
    fill() {
      const [px, pz] = FARM.pump, jz = pz + .66, lo = .68, hi = lo + .2 / Math.sqrt(L), H = .86; let v = .05, flow = 0, hold = 0, fin = 0, bad = 0, drip = 0;
      return {
        word: 'FILL!', tip: ['A', 'hold, stop between the lines'], time: 5.4 / Math.sqrt(L), at: [px, .9, pz], cam: [[px + .75, 1.75, pz + 5.0], [px - .16, .86, pz + .2], .285], host: [px + 1.5, pz - .5, -.5], peek: () => ({ v, lo, hi, flow }), down() { },
        step(dt) {
          if (fin) { fin += dt; return fin > .3 ? 'win' : ''; } if (bad) { bad += dt; return bad > .45 ? 'fail' : ''; }
          const on = inp.a; hold = on ? hold + dt : 0; flow += ((on ? .32 + Math.min(.42, hold * .32) : 0) - flow) * (1 - Math.exp(-dt * (on ? 9 : 16))); v += flow * dt * L; if (flow > .1) { drip -= dt; if (drip < 0) { drip = .06; sound.drip(v); fx.add({ k: 2, x: px + rand(-.05, .05), y: .1 + v * H, z: jz + rand(-.05, .05), vx: rand(-1, 1), vy: rand(1, 2), g: 7, life: .3, size: .035, c: C.water }); } }
          if (v > hi) { bad = .01; sound.splash(); fx.burst(px, .1 + H, jz, 22, [C.water, C.white], 3.4, .07, 2); pop('TOO MUCH', 'red', px, 1.9, jz); } else if (!on && flow < .05 && v >= lo) { fin = .01; const best = Math.abs(v - (lo + hi) / 2) < (hi - lo) * .22; score += best ? 80 : 40; fx.ring(px, .1 + v * H, jz, best ? C.gold : C.mint, .3, 1.2, .35, false); if (best) pop('PERFECT', 'gold', px, 1.9, jz); }
        },
        draw(dt) {
          man('pump', px - .98, pz + .05, PI / 2, dt, { t: time, k: flow > .08 ? 1 : 0 }); const w = flow > .08 ? Math.sin(time * 9) : .5; K.home().lo(px - .36, 1.33 + w * .1, pz, .42, .035, .035, .03, '#8f2c20', { rz: -.1 - w * .26, gloss: .5 }); K.ball(px, 1.35, pz, .08, '#8f2c20', { gloss: .5 });
          K.lo(px, .8 - .02, jz - .22, .05, .05, .06, .04, '#8f2c20'); if (flow > .05) { const b = .1 + v * H; K.lo(px, (b + .82) / 2, jz - .1, .035 + flow * .03, (.84 - b) / 2, .035 + flow * .03, .03, '#9fe0f7', { gloss: .9, glow: .25 }); }
          K.tube(px, .05, jz, .4, .4, .045, '#9aa3ad', { gloss: .7 }); K.tube(px, .09 + Math.min(v, 1) * H / 2, jz, .33, .33, Math.min(v, 1) * H / 2, bad ? '#6fc3e6' : '#4fb4e0', { gloss: .9, glow: .12, c: .03 }); K.ring(px, .1 + H, jz, .37, .028, '#9aa3ad', { rx: PI / 2, gloss: .8 }); for (let i = 0; i < 6; i++) K.lo(px + Math.cos(i * 1.047 + .5) * .37, .09 + H / 2, jz + Math.sin(i * 1.047 + .5) * .37, .012, H / 2, .012, .01, '#c4ccd6', { gloss: .8 });
          const ok = v >= lo && v <= hi; for (const q of [lo, hi]) K.ring(px, .1 + q * H, jz, .385, .02, ok ? '#4dffd0' : '#ffc21f', { rx: PI / 2, glow: ok ? .9 : .5 }); G.fx(6, px + .62, .1 + (lo + hi) / 2 * H, jz, .13, ok ? C.mint : C.gold, 1, -PI / 2);
        }
      };
    },
    /* hammer the button until it lets go */
    pull() {
      const z = 2.21, size = [.75, 1, 1.75], need = [3, 4, Math.round(7 * Math.sqrt(L))], X = i => 5.6 + i * .95; let i = 0, p = 0, jolt = 0, free = 0;
      const carrot = (x, y, s, lean = 0, turn = 0) => { K.at(x, y, z + .02, 0, s, turn, lean); K.tube(0, 0, 0, .015, .13, .26, '#ff7a1f', { c: .02, gloss: .35 }); K.lo(0, .27, 0, .125, .05, .125, .045, '#ff7a1f', { gloss: .35 }); for (const q of [-.07, .08]) K.lo(0, q, .06 + q * .3, .07, .008, .03, .006, '#d95f12'); for (let a = 0; a < 5; a++) K.lo(Math.cos(a * 1.26) * .07, .46, Math.sin(a * 1.26) * .07, .03, .2, .03, .025, a % 2 ? '#4f9a3c' : '#6cbb4c', { rz: -Math.cos(a * 1.26) * .42, rx: Math.sin(a * 1.26) * .42 }); };
      return {
        word: 'PULL!', tip: ['A', 'as fast as you can'], time: 7.3 / Math.sqrt(L), at: [6.5, .8, z], cam: [[6.2, 2.5, z + 5.0], [6.45, .85, z - .1], .33], host: [8.6, 1.7, -.5],
        down(k) { if (k !== 'a' || free || i > 2) return; p += 1 / need[i]; jolt = 1; sound.tug(p); buzz(8); fx.burst(X(i), .12, z, 4, [C.soil, rgb('#5a3b26')], 2.6, .07, 2); punch = -.15; if (p >= 1) { free = .001; score += 30 + i * 15; sound.plop(i); quake(.15 + i * .14); fx.burst(X(i), .3, z, 14, [C.soil, rgb('#5a3b26'), rgb('#a5744c')], 4, .08, 2); fx.dust(X(i), z, 6, rgb('#b98a5c')); if (i === 2) pop('GIANT!', 'gold', X(i), 2.6, z); } },
        step(dt) { jolt *= Math.exp(-dt * 12); if (free) { free += dt; if (free > (i === 2 ? .5 : .34)) { if (i === 2) return 'win'; i++; p = 0; free = 0; } } else p = Math.max(0, p - dt * .15 * L); },
        draw(dt) {
          const x = X(Math.min(i, 2)), up = free ? out(free / .16) : 0, s = size[i], l = .26 * s; man(free ? 'lift' : 'pull', x, z - .56 - (free ? .1 : 0), 0, dt, { t: free, k: clamp(p, 0, 1), q: jolt }); const e = Math.sin(time * 50) * .012 * (p > 0 ? 1 : 0);
          for (let j = i; j < 3; j++) if (j > i) carrot(X(j), .02 - .26 * size[j] + .16, size[j]); if (free) carrot(x, lerp(l * .6, 1.95 + l * .5, up), s, 0, 0); else carrot(x + e, .02 - l + .16 + p * l * 1.3 + jolt * .04, s, e * 2);
          if (!free) for (let a = 0; a < 6; a++) K.home().lo(x + Math.cos(a * 1.05) * .2 * s, .13, z + Math.sin(a * 1.05) * .2 * s, .07, .05 + p * .04, .07, .045, '#6a4630');
        }
      };
    },
    /* run, and jump the last metre */
    catch() {
      const [cx, cz, w, d] = FARM.pen, num = L > 1.3 ? 2 : 1, p = { x: cx + 1.5, z: cz + .7, vx: 0, vz: 0, yaw: -PI / 2 }, birds = []; for (let i = 0; i < num; i++) birds.push({ x: cx - 1.1 + i * 1.5, z: cz - .4 - i * .5, yaw: rand(0, 6), v: 0, zig: rand(0, 6), got: false, s: 1.25, c: i ? '#d98a4a' : undefined, c2: i ? '#b96c30' : undefined, tired: 0 }); let dive = 0, cool = 0, t = 0, held = null, fin = 0;
      const wall = o => { o.x = clamp(o.x, cx - w + .4, cx + w - .4); o.z = clamp(o.z, cz - d + .4, cz + d - .35); if (o.x < cx - 1 && o.z < cz - .65) { if (o.x - (cx - 1) > o.z - (cz - .65)) o.x = cx - 1; else o.z = cz - .65; } };
      const grab = b => { b.got = true; held = b; score += 45; sound.squawk(1); sound.pick(); buzz(20); fx.burst(b.x, .6, b.z, 16, [C.feather, C.white], 3.4, .11, 4); fx.ring(b.x, .02, b.z, C.mint, .3, 1.8, .4); punch = -.7; pop('GOT HER', 'mint', b.x, 1.9, b.z); if (birds.every(o => o.got)) fin = .001; };
      return {
        word: 'CATCH!', tip: ['pad', 'run', 'A', 'jump'], time: (num > 1 ? 9.5 : 7.5) / Math.sqrt(L) + .6, at: [cx, .6, cz], cam: [[cx + .3, 5.1, cz + 6.6], [cx + .15, .35, cz - .05], .35], host: [cx + w + .7, cz + 1.4, -1.9], peek: () => ({ p, birds }),
        down(k) { if (k === 'a' && !dive && cool <= 0 && !fin) { dive = .001; const l = Math.hypot(inp.x, inp.y); p.dx = l > .2 ? inp.x / l : Math.sin(p.yaw); p.dz = l > .2 ? inp.y / l : Math.cos(p.yaw); sound.roll(); fx.dust(p.x, p.z, 5, rgb('#d9b98a')); } },
        step(dt) {
          t += dt; if (fin) { fin += dt; return fin > .45 ? 'win' : ''; } cool -= dt; let sp = 4.1; if (dive) { dive += dt; p.vx = p.dx * 7.4; p.vz = p.dz * 7.4; if (dive > .28) { dive = 0; cool = .32; } } else { const k = cool > 0 ? .25 : 1; p.vx += (inp.x * sp * k - p.vx) * (1 - Math.exp(-dt * 14)); p.vz += (inp.y * sp * k - p.vz) * (1 - Math.exp(-dt * 14)); }
          p.x += p.vx * dt; p.z += p.vz * dt; wall(p); if (Math.hypot(p.vx, p.vz) > .5) p.yaw = Math.atan2(p.vx, p.vz);
          for (const b of birds) {
            if (b.got) continue; const dx = b.x - p.x, dz = b.z - p.z, l = Math.hypot(dx, dz) || .01; if (l < (dive ? .74 : .52)) { grab(b); continue; }
            b.zig += dt * 5; let ax = dx / l, az = dz / l; const e = .9; ax += clamp((cx - w + e - b.x) * 2.4, 0, 3) - clamp((b.x - (cx + w - e)) * 2.4, 0, 3); az += clamp((cz - d + e - b.z) * 2.4, 0, 3) - clamp((b.z - (cz + d - e)) * 2.4, 0, 3); ax += Math.sin(b.zig) * .7 - (dz / l) * .5; az += Math.cos(b.zig * 1.3) * .7 + (dx / l) * .5;
            const q = Math.hypot(ax, az) || 1, scared = clamp((3.3 - l) / 1.5, 0, 1), top = (4.1 + .4 * L) * (1 - clamp((t - 2.6) * .15, 0, .55)); b.v += ((scared * top + .3) - b.v) * (1 - Math.exp(-dt * 7)); b.yaw += near(b.yaw, Math.atan2(ax / q, az / q)) * (1 - Math.exp(-dt * 11)); b.x += Math.sin(b.yaw) * b.v * dt; b.z += Math.cos(b.yaw) * b.v * dt; wall(b); if (scared > .5 && Math.random() < dt * 2.4) sound.squawk(.4);
          }
        },
        draw(dt) {
          man(dive ? 'dive' : fin ? 'lift' : held && !birds.every(o => o.got) ? '' : '', p.x, p.z, fin ? 0 : p.yaw, dt, { vx: fin ? 0 : p.vx, vz: fin ? 0 : p.vz, t: fin || dive });
          for (const b of birds) if (!b.got) chicken(K, { ...b, run: clamp(b.v / 2.5, 0, 1), look: Math.sin(time * 5) * .2 }, time); else if (fin && b === held) chicken(K, { x: p.x, y: 1.75, z: p.z + .1, yaw: Math.sin(time * 8) * .4, s: 1.25, c: b.c, c2: b.c2, flap: 1 }, time);
        }
      };
    },
    /* the goose comes three times */
    goose() {
      const x = .1, z = .9, rush = 4.7 * Math.sqrt(L), num = 3; let g = null, i = 0, roll = 0, side = -1, hurt = 0, fin = 0, gap = .25, zz = 0, vz = 0;
      return {
        word: 'DUCK!', tip: ['B', 'when the ring closes'], time: 30, free: true, at: [x, 1, z], cam: [[x, 2.6, z + 7.2], [x, .95, z - .1], .4], host: [x + 1.9, z - 2.7, -.3], peek: () => ({ g, roll, x }),
        down() { if (hurt || fin || roll) return; roll = .001; vz = zz > .1 ? -1 : 1; sound.roll(); fx.dust(x, z + zz, 6, rgb('#d9b98a')); },
        step(dt) {
          if (hurt) { hurt += dt; if (g) g.x += g.dir * g.v * dt * .4; return hurt > .7 ? 'fail' : ''; } if (roll) { roll += dt; zz = clamp(zz + vz * 2.7 * dt, -.2, .75); if (roll > .56) roll = 0; }
          if (!g) { if (i >= num) { fin += dt; return fin > .25 ? 'win' : ''; } gap -= dt; if (gap <= 0) { side = i === 0 ? 1 : Math.random() < .5 ? -1 : 1; g = { x: x + side * 2.75, z: z + zz, dir: -side, v: 0, t: 0, wind: Math.max(.45, .8 / L), hit: false, tip: 0 }; sound.honk(1); } return; }
          g.t += dt; if (g.t < g.wind) { g.x += side * dt * .35; } else { if (!g.go) { g.go = true; sound.honk(1.3); g.z = z + zz; } g.v += (rush - g.v) * (1 - Math.exp(-dt * 9)); g.x += g.dir * g.v * dt; if (Math.random() < .5) fx.add({ k: 5, x: g.x, y: .1, z: g.z, vy: .4, life: .4, size: .12, grow: .4, a: .35, c: S.snow ? C.white : rgb('#d9b98a') }); }
          const dx = g.x - x; if (!g.hit && Math.abs(dx) < .5 && !roll) { hurt = .001; sound.hurt(); sound.honk(.8); quake(.6); buzz([30, 30, 50]); fx.burst(x, 1, z + zz, 18, [C.feather, C.white], 5, .13, 4); pop('HONK!', 'red big', x, 2.3, z); return; }
          if (!g.hit && dx * g.dir > .5) { g.hit = true; i++; score += 30; sound.cheerlet(i); pop(['MISSED YOU', 'AGAIN!', 'THREE!'][i - 1], 'mint', x, 2.3, z); slow = .06; }
          if (Math.abs(dx) > 3.6 && g.hit) { g = null; gap = .22 / L; }
        },
        draw(dt) {
          const zp = z + zz; if (hurt) { const q = hurt; me.air = q; man('fly', x + (g ? g.dir : 1) * q * 2.4, zp, 0, dt, { y: Math.sin(clamp(q / .7, 0, 1) * PI) * 1.1, spin: q * 9, vx: g ? g.dir : 1, vz: 0 }); } else man(roll && roll < .4 ? 'roll' : fin ? 'party' : 'keeper', x, zp, g ? -g.dir * 1.2 : 0, dt, { t: roll || fin, dir: [0, vz || 1], vz: roll ? vz * 2 : 0 });
          if (g && !g.hit && !hurt) { const q = Math.max(0, (Math.abs(g.x - x) - .5) / Math.max(2.4, g.go ? g.v : rush * .7)), now = g.go && q < .4; if (!roll) { G.fx(11, x, .016, zp, .55, C.white, .6, 0, 1, .16); G.fx(11, x, .017, zp, .55 + q * 1.5, now ? C.mint : C.hot, now ? 1 : .8, 0, 1, now ? .2 : .1); if (now) G.fx(12, x, .015, zp, .53, C.mint, .3); } }
          if (g) { const go = g.t >= g.wind; goose(K, { x: g.x, z: g.z, yaw: g.dir * PI / 2, run: go ? 1 : .25, flap: go ? 1 : clamp(g.t * 3, 0, .8), low: go ? 1 : g.t / g.wind * .5, open: 1 }, time); if (!go) G.fx(7, g.x, 2.1 + Math.sin(time * 18) * .05, g.z, .3, C.red, 1); }
        }
      };
    },
    /* keep the tower straight */
    carry() {
      const x = .3, z0 = -1.6, num = 5, dur = 4.6, w0 = S.snow; let a = rand(-.05, .05) || .04, v = 0, t = 0, fall = null, push = 0, fin = 0, gust = 0, gt = .8; const speed = 1.35;
      const put = (i, X, Y, Z, r) => { if (w0) { K.at(X, Y, Z, 0, 1, 0, -r); K.box(0, 0, 0, .29, .155, .23, .03, i % 2 ? '#c89a66' : '#b98754'); for (const q of [-.07, .07]) K.lo(0, q, .235, .28, .012, .01, .008, '#8a6242'); K.lo(0, .16, 0, .27, .02, .21, .018, '#ffffff'); } else { K.at(X, Y - .16, Z, i, 1, 0, -r); for (const q of [0, .95, 1.9]) K.box(0, .17, 0, .27, .165, .18, .15, i % 2 ? '#f08a2c' : '#e87722', { ry: q, gloss: .3 }); K.lo(0, .35, 0, .03, .05, .03, .025, '#5f7a35'); } };
      return {
        word: 'CARRY!', tip: ['pad', 'keep it straight'], time: dur + 1.5, free: true, at: [x, 1.2, z0], get cam() { const z = z0 + t * speed; return [[x + .25, 2.1, z + 5.9], [x, 1.55, z], .35]; }, host: [x + 1.7, 2.2, -.8], peek: () => ({ a, v }), down() { },
        step(dt) {
          if (fall) { fall.t += dt; for (const q of fall.p) { q.vy -= 12 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.r += q.w * dt; if (q.y < .18) { if (q.vy < -2) { sound.thud(); fx.burst(q.x, .2, q.z, 6, w0 ? [C.white, C.wood] : [rgb('#f08a2c'), C.gold], 3, .1, 2); } q.y = .18; q.vy *= -.25; q.vx *= .5; q.vz *= .5; q.w *= .4; } } return fall.t > .8 ? 'fail' : ''; }
          if (fin) { fin += dt; return fin > .3 ? 'win' : ''; } t += dt; gt -= dt; if (gt < 0) { gt = rand(.7, 1.25) / L; gust = rand(.55, .95) * (Math.random() < .5 ? -1 : 1) * Math.sqrt(L); } gust *= Math.exp(-dt * 3); push += (inp.x - push) * (1 - Math.exp(-dt * 16));
          v += (a * 2.3 * L + gust + push * 3.4) * dt; v *= Math.exp(-dt * 1.7); a += v * dt; if (Math.abs(a) > .6) { let X = x, Y = 1.12, Z = z0 + t * speed + .55; fall = { t: 0, p: [] }; for (let i = 0; i < num; i++) { const r = a * (.35 + i * .24); fall.p.push({ x: X, y: Y, z: Z, r, vx: v * (.5 + i * .55) + a * 3, vy: rand(0, 1.6), vz: rand(-.2, 1.2), w: a * 6 }); X += Math.sin(r) * .33; Y += Math.cos(r) * .33; } sound.honk(.5); sound.clonk(); quake(.35); buzz([20, 40, 30]); pop('WHOOPS', 'red big', x, 2.6, z0 + t * speed); }
          if (t > dur) { fin = .001; score += 90; fx.confetti(24, x, z0 + t * speed); }
        },
        draw(dt) {
          const z = z0 + t * speed; man(fall ? 'miss' : 'carry', x - .3, z, 0, dt, { vz: fall || fin || phase === 'cue' ? 0 : speed * 1.5, lean: a, t: fall ? fall.t : 0 }); if (fall) { fall.p.forEach((q, i) => put(i, q.x, q.y, q.z, q.r)); return; }
          let X = x + Math.sin(a) * .05, Y = 1.12 + Math.abs(Math.sin(me.step)) * .04, Z = z + .55; for (let i = 0; i < num; i++) { const r = a * (.35 + i * .24); put(i, X, Y, Z, r); X += Math.sin(r) * .33; Y += Math.cos(r) * .33; }
          const m = clamp(Math.abs(a) / .6, 0, 1); if (phase === 'work' && m > .45) G.fx(7, x - Math.sign(a) * 1.0, 1.9, z + .4, .26, C.red, m);
        }
      };
    },
    /* the only job where the right thing is to do nothing */
    moose() {
      const x = -.5, z = 1.1, dur = 5.6; let t = 0, bad = 0, beat = 0, sn = false; const M = { x: 6, z: z + .02, yaw: -PI / 2, step: 0, walk: 1, dip: .1, look: 0, s: 1 };
      return {
        word: 'DON’T MOVE!', tip: ['no', 'button'], time: dur, late: true, at: [x, 1.4, z], get cam() { const q = smooth((t - 1.4) / 1.8); return [[lerp(.9, .35, q), lerp(2.1, 1.9, q), z + lerp(7.4, 5.0, q)], [lerp(.9, .25, q), lerp(1.3, 1.4, q), z], .36]; }, host: [x - 2.4, z - 2.2, .7],
        down() { if (!bad && t > .12) { bad = .001; sound.moo(1.5); sound.hurt(); quake(.7); buzz([50, 30, 60]); fx.burst(x + .4, 1.4, z, 18, [C.white, C.sky], 5, .14, 2); pop('IT SAW YOU', 'red big', x, 2.6, z); } },
        step(dt) {
          t += dt; if (bad) { bad += dt; return bad > .85 ? 'fail' : ''; } if (Math.hypot(inp.x, inp.y) > .3) { this.down(); return; }
          const to = t < 1.7 ? lerp(5.4, 1.62, smooth(t / 1.7)) : t < 4.5 ? 1.62 - smooth((t - 1.9) / .7) * .22 : lerp(1.4, 6, smooth((t - 4.5) / 1.4)); const v = Math.abs(to - M.x) / dt; if (t < .02) M.x = to; M.step += Math.min(v, 5) * dt * 2.6; M.walk = clamp(v / 2, 0, 1); M.x = to; M.dip = t < 1.6 ? .12 : t < 4.4 ? .3 + Math.sin(t * 5) * .04 : .05; M.look = t > 1.9 && t < 4.3 ? Math.sin(t * 2.2) * .22 : 0; M.sniff = t > 1.9 && t < 4.2 ? Math.sin(t * 24) : 0; M.yaw = t > 4.5 ? -PI / 2 + smooth((t - 4.5) / .7) * PI : -PI / 2; M.blink = (t % 1.3) < .09;
          beat -= dt; if (beat < 0) { beat = t > 1.6 && t < 4.3 ? .42 : .7; sound.heart(); if (t > 1.8 && t < 4.3) { sound.sniff(); fx.add({ k: 5, x: M.x - 1.62, y: 1.72, z: z + .1, vx: -.7, vy: .25, life: .7, size: .1, grow: .5, a: .5, c: C.white }); } }
          if (!sn && t > 4.25) { sn = true; sound.moo(1); fx.burst(M.x - 1.5, 1.7, z, 26, [C.white, C.sky], 4, .09, 2); pop('ACHOO', 'big', x + .3, 2.7, z); me.flash = .5; score += 120; }
        },
        draw(dt) { const k = clamp((t - 1) / 1, 0, 1); if (bad) man('fly', x - bad * 2.6, z, PI / 2, dt, { y: Math.sin(clamp(bad / .85, 0, 1) * PI) * 1.3, spin: bad * 8, vx: -1, vz: 0 }); else man('stiff', x, z, 1.05, dt, { k: t < 4.4 ? k : 0, look: -.25 }); moose(K, bad ? { ...M, dip: -.25, yaw: M.yaw, walk: 0 } : M, time); }
      };
    }
  };

  /* ---------- what else goes on around the job ---------- */
  function around(dt) {
    if (key !== 'catch') for (const c of pens) { c.t -= dt; if (c.t < 0) { c.t = rand(.6, 2.4); c.go = Math.random() < .5 ? rand(.4, .9) : 0; if (c.go) c.to = rand(0, 6.3); } if (c.go) { c.yaw += near(c.yaw, c.to) * dt * 6; c.x = clamp(c.x + Math.sin(c.yaw) * dt * c.go, FARM.pen[0] - 2, FARM.pen[0] + 2); c.z = clamp(c.z + Math.cos(c.yaw) * dt * c.go, FARM.pen[1] - .4, FARM.pen[1] + 1.5); } chicken(K, { ...c, run: c.go ? .45 : 0, peck: c.go ? 0 : Math.max(0, Math.sin(time * 5 + c.x * 3)) * (Math.sin(time * .7 + c.x) > 0 ? 1 : 0) }, time); }
    sheep(K, { x: -9.3, z: 5.9, yaw: .9 }, time); sheep(K, { x: -7.9, z: 6.9, yaw: 2.1, s: .85 }, time + 2); if (key !== 'moose' && !S.snow) moose(K, { x: 2.6, y: -.55, z: -12, yaw: -1.3, dip: .25 + Math.sin(time * .5) * .2 });
    weather(G, S.name, cam.a[0], cam.a[2], time, S.leaf.map(rgb));
  }
  function hostly(dt) {
    const h = HOSTS[farm % 3], intro = phase === 'farm', last = phase === 'fin', [hx, hz, hy] = last ? [1.25, .1, -.15] : intro ? [.75, -.55, .1] : job && job.host || [2, -2, 0], end = phase === 'end' || last; const act = intro ? (pt < 1.3 ? 'wave' : 'point') : end ? (won ? 'party' : 'crossed') : 'hips';
    pose(host, { x: hx, z: hz, y: 0, vx: 0, vz: 0, yaw: hy, act, t: pt, turn: 8, face: intro ? 'happy' : 'calm' }, dt, time); drawToy(G, h, host); G.fx(15, hx, .013, hz, .6 * h.size / 1.2, C.night, .38);
    if (last) man(won ? 'party' : 'slump', -.35, .3, .1, dt, { t: pt + .3 });
    if (intro) { const q = smooth((pt - .1) / 1.4); man(q < 1 ? '' : 'think', .1, lerp(5.4, 1.35, q), PI + .25, dt, { vz: q < 1 ? -3 : 0 }); }
  }

  /* ---------- one job after the other ---------- */
  function openFarm(f) {
    farm = f; const F = FARMS[f % 3]; S = SEASONS[f % 3]; if (built !== f % 3) { buildFarm(G, f % 3); built = f % 3; } G.env = S.env; fx.clear(); key = ''; job = null; L = (endless && f > 2 ? 1.4 + (f - 2) * .16 : F.L) * Math.pow(.93, ease);
    list = F.jobs.slice(); if (endless && f > 2) { const all = ['chop', 'fill', 'catch', 'carry', 'goose'].concat(f % 3 === 2 ? 'moose' : 'pull'); list = all.sort(() => Math.random() - .5); } n = 0; pens = [0, 1, 2].map(i => ({ x: FARM.pen[0] - .8 + i * .9, z: FARM.pen[1] + .3 + (i % 2) * .7, yaw: i * 2, t: i * .5, go: 0, to: 0, c: i === 1 ? '#d98a4a' : undefined, c2: i === 1 ? '#b96c30' : undefined }));
    phase = 'farm'; pt = 0; hearts = f ? Math.min(3, hearts + 1) : 3; ui.hearts(hearts, 3); ui.score(score, 0); ui.todo(list.length, 0); ui.clock(-1); ui.tip(null); ui.banner(endless && f > 2 ? 'Farm no. ' + (f + 1) : F.name, endless && f > 2 ? 'Same jobs. Faster.' : F.sub, 'farm'); wait = 0; sound.tune('farm', L); me.yaw = PI; Object.assign(cam, { e: [2.4, 7.2, 15], a: [0, .8, 0], tan: .36 });
  }
  function nextJob() {
    key = list[n]; job = JOBS[key](); phase = 'cue'; pt = 0; clock = job.time; const first = !learnt[key], [e, a, tan] = job.cam; cam.e = e.slice(); cam.e[2] += 1.2; cam.a = a.slice(); cam.tan = tan; fx.clear(); wait = first ? 1.45 : .8; ui.word(job.word, first ? 0 : 1); ui.tip(job.tip); ui.clock(job.free ? -1 : 1); sound.cue(); me.pitch = me.roll = 0; me.crouch = .03;
  }
  function finishJob(ok) {
    won = ok; phase = 'end'; pt = 0; ui.tip(null); ui.clock(-1); learnt[key] = ok || learnt[key] || 0; ui.say(LINES[key][ok ? 0 : 1], true); if (ok) { done++; const b = job.free || job.late ? 40 : Math.round(clock / job.time * 80); score += 60 + b; sound.good(Math.min(done, 8)); ui.score(score, 0); } else { hearts--; dropped++; sound.bad(); ui.hearts(hearts, 3, 'hurt'); ui.hit(); } ui.todo(list.length, n + 1, ok);
  }
  function closing(ok) { won = ok; phase = 'fin'; pt = 0; job = null; key = ''; ui.clock(-1); ui.tip(null); if (ok) fx.confetti(calm ? 50 : 150, .4, .4); Object.assign(cam, { e: [1.4, 2.1, 7.4], a: [.45, 1.5, .2], tan: .36 }); }
  function advanceJob() { n++; if (hearts <= 0) { closing(false); mode = 'over'; ease++; sound.tune(''); ui.over({ won: false, score, done, farm: farm + 1, endless }); return; } if (n < list.length) return nextJob(); if (!endless && farm === 2) { closing(true); mode = 'done'; sound.win(); sound.tune(''); ease = 0; const r = { won: true, score, done, stars: dropped === 0 ? 3 : dropped < 3 ? 2 : 1, farm: 3 }; if (finish) finish(r); return; } openFarm(farm + 1); }

  function tick(dt) {
    pt += dt;
    if (phase === 'farm') { if (pt > 1.1 && pt - dt <= 1.1 && farm < 3) ui.say(FARMS[farm].say, true); if (pt > (farm ? 2.9 : 3.3)) nextJob(); }
    else if (phase === 'cue') { if (pt > wait) { phase = 'work'; pt = 0; } }
    else if (phase === 'work') { const r = job.step(dt); if (!job.free) { clock -= dt; ui.clock(clamp(clock / job.time, 0, 1)); } if (r === 'win') finishJob(true); else if (r === 'fail') finishJob(false); else if (clock <= 0 && !job.free) { if (!job.late) pop('TOO SLOW', 'red big', ...job.at); finishJob(!!job.late); } }
    else if (phase === 'end') { if (job.step && pt < .5 && key === 'carry') job.step(dt); if (pt > (won ? .85 : 1.25)) advanceJob(); }
  }
  function camera(dt) {
    let e, a, tan, r = 5; if (phase === 'farm') { const q = smooth(pt / 1.8); e = [lerp(2.4, .5, q), lerp(7.2, 2.5, q), lerp(15, 6.6, q)]; a = [lerp(0, .3, q), lerp(.8, 1.3, q), 0]; tan = .36; r = 9; } else if (phase === 'fin') { e = [.9 + Math.sin(time * .4) * .3, 1.9, 6.2]; a = [.45, won ? .95 : .75, .2]; tan = .36; r = 1.6; } else if (job) [e, a, tan] = job.cam; else return;
    const k = 1 - Math.exp(-r * dt); for (let i = 0; i < 3; i++) { cam.e[i] += (e[i] - cam.e[i]) * k; cam.a[i] += (a[i] - cam.a[i]) * k; } cam.tan += (tan - cam.tan) * k; punch *= Math.exp(-dt * 7); shake *= Math.exp(-dt * 7.5); const w = shake * .2, q = time * 61;
    G.cam.eye = [cam.e[0] + Math.sin(q) * w, cam.e[1] + Math.sin(q * 1.31 + 2) * w, cam.e[2]]; G.cam.at = [cam.a[0] + Math.sin(q * .93 + 4) * w * .8, cam.a[1] + Math.sin(q * 1.17) * w * .8, cam.a[2]]; G.cam.tan = cam.tan * (1 + punch * .06); G.cam.roll = Math.sin(q * .7) * w * .05; S.env.shade = [cam.a[0], cam.a[2] - .5, 8];
    /* the curtain between two jobs */
    const end = phase === 'end' ? clamp((pt - (won ? .67 : 1.07)) / .17, 0, 1) : phase === 'farm' ? clamp((pt - (farm ? 2.72 : 3.12)) / .17, 0, 1) : 0, open = phase === 'cue' || phase === 'farm' || phase === 'fin' ? clamp(pt / .24, 0, 1) : 1, at = job ? job.at : [.3, 1, 0], [u, v] = G.project(...at); G.iris = [clamp(u, .1, .9), 1 - clamp(v, .1, .9), Math.min(out(open), 1 - end) * 1.5, 0];
  }
  function advance(real) {
    real = Math.min(real, .05); time += real; G.time = time; if (slow > 0) slow -= real; acc += real * (slow > 0 ? .12 : 1); let i = 0; while (acc >= 1 / 60 && i++ < 4) { acc -= 1 / 60; if (mode === 'play') tick(1 / 60); } if (i >= 4) acc = 0;
    camera(mode === 'play' ? real : (pt += real, real)); G.look = { focus: .5, blur: .75, bloom: .3, vig: .4 }; G.begin(); if (job && phase !== 'farm') job.draw(real); hostly(real); around(real); fx.step(real); G.render();
  }
  return {
    G, inp, get mode() { return mode; }, get phase() { return phase; }, get key() { return key; }, get job() { return job; }, get level() { return L; }, get score() { return score; },
    labels: () => key === 'goose' ? ['Roll', 'Roll'] : key === 'moose' ? ['No!', 'No!'] : [{ chop: 'Chop', fill: 'Pump', pull: 'Pull', catch: 'Jump' }[key] || 'Do it', ''],
    down(k) { if (mode !== 'play') return; if (phase === 'farm' && pt > .7 && k === 'a') { pt = Math.max(pt, farm ? 2.72 : 3.12); return; } if (phase === 'work') job.down(k); },
    start(o = {}) { endless = !!o.endless; finish = o.done || null; mode = 'play'; if (!o.again) { score = done = dropped = 0; openFarm(o.farm || 0); } else { hearts = 2; if (endless) { score = done = 0; openFarm(0); } else openFarm(farm); } },
    test(k, l = 1, f = 0) { mode = 'play'; openFarm(f); L = l; list = [k]; n = 0; nextJob(); }, leave() { mode = 'idle'; built = -1; }, advance
  };
}
