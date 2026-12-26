/* High above the sea: a paper plane that is big enough for one person and a chicken, or for everybody. */
import { rgb } from './gl.js';
import { kit } from './nature.js';
import { MORNING, EVENING } from './city.js';
import { gust } from './worries.js';

const PI = Math.PI;
/* how high it flies, and which way it points */
export const HIGH = 15, HEAD = 1.12;
const UP = { ...MORNING, fogZ: [30, 118], detail: 0, foam: .12, far: 200, stillShade: false }, DOWN = { ...EVENING, fogZ: [30, 118], detail: 0, foam: 0, far: 200, stillShade: false };
export const SKIES = {
  day: { env: { ...UP, sun: [2.1, 1.76, 1.3], top: rgb('#1f7fe0'), hor: rgb('#d3ecf7'), fog: rgb('#cfe7f3'), deep: rgb('#1f9ac0') }, puff: ['#ffffff', '#eaf4fb', '#d3e4f2'] },
  dawn: { env: { ...UP, light: [-.6, .5, .5], sun: [2.15, 1.3, .95], sky: [.5, .44, .68], top: rgb('#5f78d8'), hor: rgb('#ffc7a2'), fog: rgb('#f4cfbd'), deep: rgb('#7c92c0') }, puff: ['#fff4ea', '#ffdccb', '#f0bfc4'], disc: ['#ffe6b0', 13, 16.6, 3.0] },
  night: { env: { ...DOWN, light: [-.5, .7, .4], sun: [.62, .74, 1.2], sky: [.2, .25, .54], top: rgb('#080d33'), hor: rgb('#3f5298'), fog: rgb('#2f3d78'), deep: rgb('#16245a'), stars: 1, clouds: .15 }, puff: ['#a5b4e4', '#8092cc', '#5f70ad'], disc: ['#fff3cf', -11, 23, 2.2] },
  rain: { env: { ...UP, sun: [.92, .98, 1.08], sky: [.42, .48, .58], top: rgb('#5b6d84'), hor: rgb('#aab7c4'), fog: rgb('#98a7b5'), deep: rgb('#465a6d'), clouds: 1.3 }, puff: ['#c3ced9', '#a3b0bf', '#8794a4'], rain: true },
  dusk: { env: { ...DOWN, light: [-.62, .42, .5], sun: [2.35, 1.25, .78], sky: [.44, .36, .62], top: rgb('#3d3382'), hor: rgb('#ff9f5e'), fog: rgb('#e09a80'), deep: rgb('#6a558e'), stars: .35, clouds: .7 }, puff: ['#ffe0c4', '#ffb99a', '#c98aa4'], disc: ['#ffd08a', 12, 15.4, 4.2] }
};

export function buildSky(G, kind) {
  const K = kit(G), S = SKIES[kind], c = document.createElement('canvas'); G.clearStill(); G.env = S.env; c.width = c.height = 64; G.ground(c, 0, -40, 260, 260);
  /* far away nothing moves: long banks of cloud, and the sun or the moon */
  K.home(); K.seed(kind.length * 31); for (let i = 0; i < 15; i++) { const x = -52 + i * 7.6 + K.rnd() * 4, z = -62 - K.rnd() * 22, y = 5.5 + K.rnd() * 3.4, r = 3.2 + K.rnd() * 3; K.egg(x, y, z, r * 1.9, r * .62, r, S.puff[i % 3], { fine: true }); K.egg(x + r * 1.1, y - .5, z + 1, r * 1.4, r * .5, r, S.puff[1], { fine: true }); }
  if (S.disc) K.ball(S.disc[1], S.disc[2], -78, S.disc[3], S.disc[0], { glow: 1 });
  return { S: { name: 'sky', env: S.env }, kind, K, walls: [], posts: [], inside: () => true };
}

/* one sheet, folded: two wings, a keel, and the lines of the page it once was */
export function glider(K, x, y, z, yaw, pitch, roll) {
  K.at(x, y, z, yaw, 1, pitch, roll); const w = '#ffffff', e = '#dbe4f2', l = '#b9c6de'; K.tube(0, 0, .1, 2.35, .02, 2.9, w, { rx: PI / 2, sz: .022, c: .008, glow: .1 }); K.tube(0, -.42, .1, .5, .02, 2.7, e, { rx: PI / 2, sx: .05, c: .008 }); K.tube(0, .035, .1, .62, .02, 2.86, '#f3f7fd', { rx: PI / 2, sz: .03, c: .006 });
  for (const s of [-1, 1]) { K.bar(0, .06, 2.9, s * 2.24, .06, -2.72, .018, e); K.bar(s * .03, .085, 2.7, s * .62, .075, -2.74, .012, l); K.lo(s * 2.12, .2, -2.2, .02, .22, .5, .012, w, { rz: -s * .3 }); for (let i = 0; i < 5; i++) K.lo(s * (1.05 + i * .07), .068, -2.35 + i * .42, .5 - i * .075, .004, .02, .003, l); }
  K.home();
}
/* clouds going past, wind, rain and stars; also what somebody has thrown overboard */
export function weather(K, G, kind, t, sheets) {
  const S = SKIES[kind]; K.home(); for (let i = 0; i < 13; i++) { const far = i % 3, d = (i * 9.7 + t * (5.2 - far * 1.1)) % 58, x = 29 - d, z = -5 - far * 6.5 - (i * 2.3 % 4), y = HIGH - 4.6 - (i * 1.7 % 3) - far * .6, r = 1.1 + (i * .37 % .9) + far * .5, a = Math.min(1, d / 4, (58 - d) / 4); if (a <= 0) continue; for (const [u, v, w, q] of [[0, 0, 0, 1], [-1.0, -.2, .2, .72], [1.05, -.16, .1, .78], [.35, .42, -.2, .66], [-.5, .3, -.3, .56]]) K.egg(x + u * r, y + v * r, z + w * r, q * r * a, q * r * .78 * a, q * r * a, S.puff[v > .2 ? 0 : v < -.1 ? 2 : 1], { fine: far < 2 }); }
  for (let i = 0; i < 12; i++) { const d = (i * 3.1 + t * 17) % 26, x = 13 - d; G.fx(4, x, HIGH - .8 + (i * 1.37 % 4), -3 + (i * .83 % 5), .5, [1, 1, 1], .22 * Math.sin(d / 26 * PI), PI / 2, .022, 0); }
  if (S.rain) for (let i = 0; i < 90; i++) { const s = 13 + (i % 5), y = HIGH + 6 - ((t * s + i * 1.37) % 11), x = ((i * 2.399) % 1 + (i % 19)) - 9.5; G.fx(4, x, y, -4 + (i % 9) * .8, .11, [.85, .91, 1], .42, .35, .1, 0); }
  for (const p of sheets || []) { const q = t - p.t; if (q < 0 || q > 2.6) continue; gust(K, p.x - q * 3.6 - q * q * 1.6, p.y + Math.sin(q * 5 + p.p) * .35 + q * (.9 - p.p * .25), p.z - q * .8 + Math.sin(q * 4 + p.p * 2) * .5, q * 1.2 + p.p, p.p * 7 | 0); }
}
