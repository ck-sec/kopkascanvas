/* Small pictures that fly around: sparks, dust, rings, paper, snow. */
import { rgb } from './gl.js';
export const C = { white: rgb('#ffffff'), mint: rgb('#4dffd0'), red: rgb('#ff3b30'), hot: rgb('#ff6a1f'), gold: rgb('#ffc93d'), sky: rgb('#8fd3ff'), night: rgb('#03051c'), dust: rgb('#c9d6ff'), aut: rgb('#e01226'), wood: rgb('#e6c08a'), soil: rgb('#7b5237'), water: rgb('#7fd0f0'), feather: rgb('#fbf6ea') };
export const PAPER = ['#e01226', '#ffffff', '#ffc93d', '#4dffd0', '#ff7ab8'].map(rgb);
export function createParts(G) {
  let parts = []; const PI = Math.PI;
  const add = o => { if (parts.length < 420) parts.push({ vx: 0, vy: 0, vz: 0, g: 0, t: 0, life: .5, size: .1, grow: 0, a: 1, rot: 0, vr: 0, wide: 1, drag: 0, extra: 0, k: 0, c: C.white, ...o }); };
  return {
    add, clear() { parts = []; },
    burst(x, y, z, n, c, sp, size, k = 3) { for (let i = 0; i < n; i++) { const a = Math.random() * PI * 2, e = Math.random() * 1.4 - .3, v = sp * (.5 + Math.random() * .7); add({ k, x, y, z, vx: Math.cos(a) * Math.cos(e) * v, vy: Math.sin(e) * v + 1, vz: Math.sin(a) * Math.cos(e) * v, g: 7, life: .35 + Math.random() * .35, size: size * (.6 + Math.random() * .8), rot: Math.random() * 6, vr: (Math.random() - .5) * 14, c: Array.isArray(c[0]) ? c[Math.random() * c.length | 0] : c, drag: 2 }); } },
    ring(x, y, z, c, from, to, life, floor = true, extra = .22) { add({ k: floor ? 11 : 1, x, y, z, size: from, grow: (to - from) / life, life, c, extra }); },
    dust(x, z, n = 7, c = C.dust) { for (let i = 0; i < n; i++) { const a = Math.random() * PI * 2; add({ k: 5, x: x + Math.cos(a) * .2, y: .1, z: z + Math.sin(a) * .2, vx: Math.cos(a) * 1.6, vy: .5 + Math.random() * .5, vz: Math.sin(a) * 1.6, life: .5, size: .14, grow: .5, a: .4, c, drag: 3 }); } },
    confetti(n, x = 0, z = -.5) { for (let i = 0; i < n; i++) add({ k: 4, x: x + (Math.random() - .5) * 9, y: 5 + Math.random() * 4, z: z + (Math.random() - .5) * 9, vx: Math.random() - .5, vy: -1 - Math.random(), vz: Math.random() - .5, g: .5, life: 3.4 + Math.random() * 1.6, size: .07, wide: 1.4, vr: (Math.random() - .5) * 6, rot: Math.random() * 6, flip: 6 + Math.random() * 6, c: PAPER[i % PAPER.length], drag: .4 }); },
    step(dt) { for (let i = parts.length - 1; i >= 0; i--) { const q = parts[i]; q.t += dt; if (q.t >= q.life) { parts[i] = parts[parts.length - 1]; parts.pop(); continue; } const d = Math.exp(-q.drag * dt); q.vx *= d; q.vz *= d; q.vy = q.vy * (q.flip ? d : 1) - q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; if (q.flip && q.y < .03) { q.y = .03; q.vx = q.vz = q.vy = 0; q.g = 0; } q.rot += q.vr * dt; q.size = Math.max(0, q.size + q.grow * dt); const k = 1 - q.t / q.life; G.fx(q.k, q.x, q.y, q.z, q.size, q.c, q.a * Math.min(1, k * 2.2), q.rot, q.flip ? q.wide * Math.abs(Math.cos(q.t * q.flip)) + .1 : q.wide, q.extra); } }
  };
}
/* what falls from the sky around a point: leaves in autumn, snow in winter */
export function weather(G, kind, x, z, t, cols) {
  if (kind === 'winter') for (let i = 0; i < 90; i++) { const s = .5 + (i % 7) * .09, y = 7 - ((t * s + i * .77) % 7), a = i * 2.399, r = 1 + (i % 13) * .75; G.fx(2, x + Math.cos(a) * r + Math.sin(t * .8 + i) * .3, y, z + Math.sin(a) * r, .028 + (i % 3) * .01, C.white, .9); }
  if (kind === 'autumn') for (let i = 0; i < 16; i++) { const s = .55 + (i % 5) * .08, y = 6 - ((t * s + i * 1.7) % 6), a = i * 2.399, r = 1.5 + (i % 7) * 1.2; G.fx(4, x + Math.cos(a) * r + Math.sin(t * 1.3 + i) * .6, y, z + Math.sin(a) * r, .075, cols[i % cols.length], 1, t * 2 + i, .3 + Math.abs(Math.sin(t * 2.4 + i)) * 1.1); }
}
