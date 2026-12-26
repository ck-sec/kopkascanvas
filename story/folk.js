/* What moves in the two cities: people at windows and on the pavement, bicycle, trams, carriage, pigeons, paper planes. */
import { RING } from './gl.js';
import { UV } from './toys.js';
import { chicken } from './nature.js';

const PI = Math.PI, INK = '#17171c';
export const FOLK = [
  { skin: '#f2c6a0', hair: '#7a4a2a', cut: 1, top: '#e8503a' }, { skin: '#d99a6c', hair: '#1d1512', cut: 0, top: '#3f8f7a' }, { skin: '#f6d3b3', hair: '#d9d4cc', cut: 2, top: '#7a4fa3', specs: 1 }, { skin: '#8d5a3a', hair: '#1a100c', cut: 3, top: '#f0b23a' },
  { skin: '#f2c6a0', hair: '#c4562a', cut: 1, top: '#2f6fa8' }, { skin: '#b5764c', hair: '#2b1a12', cut: 2, top: '#d86a9a' }, { skin: '#f6d3b3', hair: '#f0cf72', cut: 0, top: '#4f9a4c' }, { skin: '#e8b48c', hair: '#4a4a52', cut: 4, top: '#8a5a3a', specs: 1 }
];
/* head and shoulders; mood: ask, bored, happy, cross */
export function bust(K, L, mood, t) {
  const up = mood === 'happy' ? Math.abs(Math.sin(t * 9)) * .1 : 0, turn = mood === 'ask' ? Math.sin(t * 2.2) * .5 : 0; K.lo(0, up, 0, .27, .26, .17, .13, L.top); K.box(0, .47 + up, .02, .2, .21, .19, .17, L.skin, { ry: turn });
  const h = L.hair, y = .47 + up; if (L.cut !== 4) K.box(0, y + .1, -.03, .215, .16, .19, .13, h, { ry: turn }); if (L.cut === 1) for (const s of [-1, 1]) K.lo(s * .19, y - .08, -.03, .05, .2, .11, .045, h); if (L.cut === 2) K.ball(0, y + .3, -.05, .11, h); if (L.cut === 3) K.box(0, y + .16, -.05, .27, .22, .23, .19, h); if (L.cut === 4) for (const s of [-1, 1]) K.lo(s * .19, y - .02, -.04, .04, .1, .1, .035, h);
  const c = Math.cos(turn), n = Math.sin(turn); for (const s of [-1, 1]) K.lo(s * .075 * c + .19 * n, y + .02, .02 + .19 * c - s * .075 * n, .024, mood === 'bored' ? .008 : .036, .014, .012, INK, { gloss: .8 }); if (L.specs) for (const s of [-1, 1]) K.add(RING, s * .08 * c + .21 * n, y + .02, .03 + .2 * c - s * .08 * n, .062, .01, 0, 0, '#e8e2d4', { ry: turn }); if (mood === 'happy') K.lo(.19 * n, y - .09, .02 + .19 * c, .05, .03, .015, .014, '#6d1f22');
  if (mood === 'happy') for (const s of [-1, 1]) { K.bar(s * .25, .16 + up, .02, s * .42, .62 + up, .1, .055, L.top); K.ball(s * .43, .7 + up, .1, .075, L.skin); } else if (mood === 'ask') { K.bar(-.25, .1, .06, -.12, .2, .24, .055, L.top); K.ball(-.09, .27, .22, .07, L.skin); K.bar(.25, .1, .06, .3, -.08, .26, .055, L.top); K.ball(.3, -.12, .28, .07, L.skin); } else for (const s of [-1, 1]) { K.bar(s * .25, .1, .06, s * .12, -.06, .26, .055, L.top); K.ball(s * .1, -.08, .28, .07, L.skin); }
}
/* somebody on the pavement */
export function walker(K, L, x, z, yaw, t) {
  const w = Math.sin(t * 7); K.at(x, .12 + Math.abs(w) * .03, z, yaw, 1.1); for (const s of [-1, 1]) K.lo(s * .09, .26, s * w * .14, .075, .27, .08, .06, '#3a4466', { rx: s * w * -.5 }); K.lo(0, .74, 0, .2, .3, .14, .12, L.top); for (const s of [-1, 1]) K.lo(s * .25, .74, -s * w * .1, .055, .24, .06, .05, L.top, { rx: s * w * .5 }); K.box(0, 1.22, 0, .19, .2, .18, .16, L.skin); K.box(0, 1.32, -.03, .2, .13, .18, .11, L.hair);
}

/* ---------- vehicles ---------- */
/* the bicycle, front wheel at +z; a = how far the wheels have turned */
export function bike(K, x, y, z, yaw, lean, a, steer, hen, t) {
  K.at(x, y, z, yaw, 1, 0, lean); const c = '#2fb3a5', m = '#d7dbe0';
  for (const [w, o] of [[-.56, 0], [.62, steer]]) { K.ring(0, .42, w, .39, .042, '#26262c', { ry: PI / 2 + o }); K.ring(0, .42, w, .35, .014, m, { ry: PI / 2 + o }); for (let i = 0; i < 3; i++) K.lo(0, .42, w, .008, .35, .008, .006, m, { rx: a + i * PI / 3 }); K.lo(0, .42, w, .07, .035, .035, .03, m); K.lo(0, .84, w, .05, .015, .17, .012, c); }
  K.bar(0, .4, -.02, 0, .94, -.3, .03, c); K.bar(0, .4, -.02, 0, .82, .46, .034, c); K.bar(0, .8, -.24, 0, .9, .43, .03, c); K.bar(0, .4, -.02, 0, .42, -.56, .022, c); K.bar(0, .8, -.24, 0, .42, -.56, .022, c); K.bar(0, 1.06, .38, 0, .42, .62, .026, m); K.lo(0, 1.0, -.32, .11, .04, .16, .035, '#4a2f22');
  K.bar(-.28, 1.12, .33, .28, 1.12, .33, .022, m); for (const s of [-1, 1]) K.lo(s * .27, 1.12, .33, .06, .032, .032, .028, '#4a2f22'); K.lo(.12, 1.17, .34, .035, .03, .035, .028, '#e8c15a', { gloss: .9 }); K.lo(0, .8, -1.09, .06, .04, .02, .015, '#ff3b30', { glow: .6 }); K.lo(0, .99, .44, .05, .05, .04, .035, '#fff6d0', { glow: .5 });
  K.lo(0, .4, -.02, .035, .09, .09, .03, m); const w = '#c98f52', d = '#a06c38', B = -.86; for (const s of [-1, 1]) K.bar(s * .07, .42, -.56, s * .12, .88, B, .015, m); K.lo(0, .92, B, .27, .03, .21, .02, d); for (const s of [-1, 1]) { K.lo(s * .27, 1.06, B, .02, .15, .21, .015, w); K.lo(0, 1.06, B + s * .205, .27, .15, .02, .015, w); K.lo(0, 1.06, B + s * .222, .27, .025, .012, .008, d); } K.lo(0, 1.21, B, .3, .024, .235, .02, d);
  if (hen) { const q = Math.cos(yaw) * B, r = Math.sin(lean) * .95; chicken(K, { x: x + r * -Math.cos(yaw), y: y + .93, z: z + q, yaw: yaw + PI + (hen.look || 0), s: 1.02, look: (hen.look || 0) * .6, flap: hen.flap, roll: -lean }, t); }
}
const PANE = '#9fd0e4';
/* the red and white tram of Vienna; its back is at +z */
export function tram(K, x, z, l, lit) {
  K.home(); const r = '#d9281f', w = '#f7f1e4'; for (const [y, h, c] of [[.72, .42, r], [1.66, .56, w], [2.4, .22, r]]) K.lo(x, y, z, 1.02, h, l, .12, c, { gloss: .5 }); K.lo(x, .22, z, .9, .16, l - .3, .06, '#2b2b30'); K.lo(x, 2.68, z, .8, .1, l - .5, .08, '#8b8f98'); K.lo(x, 1.66, z, 1.04, .4, l - .28, .05, lit ? '#ffe0a0' : PANE, { gloss: .9, glow: lit ? .5 : .05 }); for (let i = -2; i <= 2; i++) K.lo(x, 1.66, z + i * l * .38, 1.05, .42, .07, .02, w);
  for (const s of [-1, 1]) { K.lo(x, 1.66, z + s * (l - .02), .8, .4, .05, .03, lit ? '#ffe0a0' : PANE, { gloss: .9, glow: lit ? .5 : .05 }); K.lo(x, 2.42, z + s * (l + .01), .46, .13, .03, .02, '#1b1c22'); for (const q of [-1, 1]) K.ball(x + q * .66, .74, z + s * (l + .02), .1, s > 0 ? '#ff5a4a' : '#fff6d0', { glow: .7 }); K.lo(x, .5, z + s * (l + .03), .95, .07, .06, .04, '#3a3a40'); } K.pic(x, 2.42, z + l + .05, .5, .2, UV.n2 || UV.me, { glow: 1 }); K.bar(x, 2.75, z, x, 3.5, z - .5, .03, '#3a3a40'); K.bar(x, 3.5, z - .5, x, 4.0, z + .1, .03, '#3a3a40'); K.lo(x, 4.0, z + .1, .6, .02, .03, .015, '#3a3a40');
}
/* a horse carriage; its back is at +z */
export function carriage(K, x, z, t) {
  K.home(); const b = '#2c2430', r = '#8c2436'; K.lo(x, .92, z, .62, .3, .72, .16, b, { gloss: .7 }); K.lo(x, 1.02, z + .1, .54, .26, .4, .1, r); K.box(x, 1.5, z + .5, .62, .5, .34, .28, b, { gloss: .6 }); K.lo(x, 1.32, z - .85, .34, .1, .24, .06, r); K.lo(x, .62, z + .8, .3, .06, .06, .04, '#e8c15a', { gloss: .9 });
  for (const s of [-1, 1]) { K.ring(x + s * .7, .52, z + .5, .48, .05, '#e8c15a', { ry: PI / 2 }); K.ring(x + s * .66, .4, z - .8, .36, .045, '#e8c15a', { ry: PI / 2 }); for (let i = 0; i < 3; i++) K.lo(x + s * .7, .52, z + .5, .02, .46, .02, .012, '#e8c15a', { rx: t * 4 + i * PI / 3 }); K.ball(x + s * .7, 1.3, z - .3, .09, '#ffe6a0', { glow: .6 }); }
  K.lo(x, 1.68, z - .85, .22, .3, .16, .13, '#3a3a44'); K.box(x, 2.12, z - .85, .17, .18, .17, .15, '#f2c6a0'); K.lo(x, 2.32, z - .85, .26, .025, .26, .02, INK); K.lo(x, 2.42, z - .85, .17, .12, .17, .1, INK);
  for (const s of [-1, 1]) { const g = t * 9 + (s > 0 ? 1.4 : 0), c = s > 0 ? '#8a5a3a' : '#e9e2d6', q = z - 2.3; K.box(x + s * .36, 1.12 + Math.sin(g) * .03, q, .24, .27, .62, .22, c); K.lo(x + s * .36, 1.5, q - .72, .13, .34, .17, .11, c, { rx: .5 }); K.lo(x + s * .36, 1.82, q - .98, .1, .12, .26, .09, c, { rx: .4 }); K.lo(x + s * .36, 1.1, q + .68, .06, .3, .06, .05, INK, { rx: .3 }); for (const [a, b2] of [[-.4, 0], [.4, 2]]) for (const o of [-1, 1]) K.lo(x + s * .36 + o * .12, .48, q + a + Math.sin(g + b2 + o) * .14, .06, .45, .07, .05, c, { rx: Math.sin(g + b2 + o) * .4 }); }
}
export function works(K, x, z, t) { K.home(); for (const y of [.62, .98]) for (let i = 0; i < 5; i++) K.lo(x - .64 + i * .32, y, z, .162, .12, .04, .015, i % 2 ? '#fff8ea' : '#e23b2e'); for (const s of [-1, 1]) { K.lo(x + s * .66, .55, z, .045, .56, .05, .02, '#8b8f98'); K.lo(x + s * .66, .04, z, .06, .04, .3, .03, '#8b8f98'); } K.ball(x, 1.22, z, .1, '#ffb02e', { glow: Math.sin(t * 9) > 0 ? 1 : .1 }); K.lo(x - .1, .16, z - .8, .6, .2, .42, .16, '#7a6a58'); K.tube(x + .5, .22, z - .5, .16, .05, .22, '#ff7a2e'); }
export function scooter(K, x, z, t, L) { K.at(x, 0, z, 0); K.lo(0, .5, .1, .16, .2, .5, .12, '#f7c325', { gloss: .6 }); K.lo(0, .34, .02, .15, .05, .3, .04, '#2b2b30'); for (const s of [-.52, .52]) { K.ring(0, .22, s, .18, .07, '#26262c', { ry: PI / 2 }); } K.bar(0, .4, .5, 0, 1.0, .4, .05, '#f7c325'); K.bar(-.24, 1.0, .38, .24, 1.0, .38, .025, '#2b2b30'); K.ball(0, .86, .52, .09, '#fff6d0', { glow: 1 }); K.lo(0, .95, -.12, .2, .28, .15, .12, L.top); K.box(0, 1.4, -.08, .18, .18, .18, .16, L.skin); K.box(0, 1.46, -.1, .21, .17, .21, .15, '#e23b2e', { gloss: .7 }); for (const s of [-1, 1]) { K.bar(s * .18, 1.08, -.08, s * .22, 1.0, .34, .05, L.top); K.lo(s * .12, .56, .14, .07, .07, .24, .05, '#3a4466'); } K.lo(0, .95, -.52, .26, .25, .22, .04, '#f4f1ea'); }
export function bundle(K, x, z, t) { const y = .34 + Math.sin(t * 4) * .06; K.at(x, y, z, t * 1.6); for (let i = 0; i < 4; i++) K.lo(0, -.12 + i * .08, 0, .26, .038, .34, .015, i % 2 ? '#ffffff' : '#e9eefb'); K.lo(0, 0, 0, .27, .17, .035, .01, '#e23b2e'); K.lo(0, 0, 0, .035, .17, .35, .01, '#e23b2e'); }
export function cup(K, x, y, z, t, tea) { K.at(x, y + .38 + Math.sin(t * 4) * .06, z, t * 1.4); K.tube(0, -.14, 0, .27, .27, .02, '#ffffff', { c: .015 }); K.tube(0, .03, 0, .13, .2, .15, tea ? '#8fd0c4' : '#ffffff'); K.tube(0, .17, 0, .17, .17, .015, tea ? '#b98249' : '#8a5a3a', { c: .01 }); if (!tea) K.ball(0, .2, 0, .1, '#fff8ea'); K.ring(.2, .04, 0, .08, .022, tea ? '#8fd0c4' : '#ffffff'); }

/* ---------- small things in the air ---------- */
export function plane(K, x, y, z, yaw, pitch, roll, s = 1) { K.at(x, y, z, yaw, s, pitch, roll); for (const q of [-1, 1]) { K.lo(q * .13, .035, -.06, .14, .009, .26, .006, '#ffffff', { rz: q * .22, ry: q * .24, glow: .12 }); K.lo(q * .02, -.03, 0, .008, .06, .3, .005, '#dfe6f6'); } K.lo(0, .0, .22, .022, .02, .14, .012, '#ffffff', { glow: .12 }); }
export function tennis(K, x, y, z, t) { K.home(); K.ball(x, y, z, .15, '#d8f03c', { glow: .35 }); K.ring(x, y, z, .125, .03, '#f7ffe0', { rx: t * 9, ry: .6 }); }
export function pigeon(K, x, y, z, yaw, t, fly) { K.at(x, y, z, yaw, 1); const g = '#8d93a8'; K.lo(0, .13, 0, .08, .085, .14, .07, g); K.lo(0, .24, .1, .05, .055, .055, .045, '#5f7a8a'); K.lo(0, .23, .17, .014, .012, .03, .01, '#f0a030'); K.lo(0, .13, -.17, .05, .02, .08, .015, '#6b7088'); for (const s of [-1, 1]) K.lo(s * (fly ? .18 : .08), .15, -.01, fly ? .15 : .025, fly ? .015 : .06, .09, .012, '#aab0c4', { rz: fly ? s * Math.sin(t * 38) * .8 : 0 }); }

/* ---------- on top of the tram in Hong Kong ---------- */
export function deck(K, x, y, z) {
  K.home(); const g = '#1f8a5e', d = '#15694a', w = '#f7f1e4'; K.lo(x, y - .1, z + .6, 1.5, .1, 3.7, .05, '#b08a5e'); for (let i = 0; i < 8; i++) K.lo(x, y + .005, z + 3.9 - i * .92, 1.42, .008, .012, .004, '#8a6844');
  for (const s of [-1, 1]) { K.lo(x + s * 1.5, y - 1.0, z + .6, .08, 1.0, 3.75, .06, g, { gloss: .5 }); K.lo(x + s * 1.5, y + .2, z + .6, .07, .26, 3.75, .05, g, { gloss: .5 }); K.lo(x + s * 1.5, y + .49, z + .6, .09, .045, 3.8, .035, w, { gloss: .6 }); K.lo(x + s * 1.585, y - .75, z + .6, .012, .3, 3.6, .01, '#ffe2a0', { glow: .75 }); }
  K.lo(x, y + .2, z - 3.12, 1.5, .26, .07, .05, g, { gloss: .5 }); K.lo(x, y + .49, z - 3.12, 1.55, .045, .09, .035, w); K.lo(x, y - 1.2, z - 3.1, 1.45, .8, .07, .05, d); for (const s of [-1, 1]) { K.ball(x + s * 1.05, y + .24, z - 3.2, .13, '#fff2c4', { glow: 1 }); }
  for (const [a, b] of [[-.75, 2.6], [.75, 2.6], [-.75, 3.7], [.75, 3.7]]) { K.lo(x + a, y + .32, z + b, .5, .05, .2, .04, '#c98f55'); K.lo(x + a, y + .55, z + b + .2, .5, .16, .035, .03, '#c98f55'); K.lo(x + a, y + .15, z + b, .4, .16, .05, .03, '#5f4630'); }
}
/* the whole tram, waiting at the stop: the open deck on top of a lit saloon */
export function dingding(K, x, z) {
  deck(K, x, 3.3, z); const g = '#1f8a5e', w = '#f7f1e4', l = 3.66, c = z + .6; K.lo(x, 1.0, c, 1.5, .62, l, .1, g, { gloss: .5 }); K.lo(x, 1.62, c, 1.52, .05, l + .02, .03, w); K.lo(x, 2.05, c, 1.46, .46, l - .05, .06, '#ffdf9a', { glow: .6 }); K.lo(x, 2.56, c, 1.52, .08, l + .02, .04, w); K.lo(x, .3, c, 1.3, .14, l - .4, .05, '#221f36'); for (const s of [-1, 1]) for (let i = -3; i <= 3; i++) K.lo(x + s * 1.46, 2.05, c + i * 1.05, .05, .48, .07, .02, g);
  for (const s of [-1, 1]) { K.lo(x + s * 1.42, 2.05, c + l, .1, .48, .06, .03, g); K.ball(x + s * 1.1, .92, c + l + .04, .1, '#ff5a4a', { glow: .8 }); } K.lo(x, 2.05, c + l + .02, .05, .48, .05, .02, g); K.lo(x, .98, c + l + .06, .5, .2, .03, .02, w); K.lo(x, 2.72, c + l + .05, .62, .13, .03, .02, '#14162e'); K.lo(x, 2.72, c + l + .08, .4, .05, .02, .01, '#ffcf4a', { glow: .9 });
}
/* washing on a bamboo pole, across part of the deck: from a to b */
export function washing(K, a, b, y, z, t) { K.home(); const n = Math.max(2, Math.round((b - a) / .62)); K.bar(a - .3, y + 1.62, z, b + .3, y + 1.62, z, .05, '#d8b06a'); for (let i = 0; i < n; i++) { const x = a + (i + .5) * (b - a) / n, c = ['#ff5f6d', '#ffffff', '#5fc3ff', '#ffd166', '#8be08a'][(i * 3 + Math.round(-z)) % 5], w = Math.sin(t * 3 + i) * .12; K.lo(x, y + 1.06, z + w * .4, .22, .42, .03, .025, c, { rx: w, glow: .12 }); for (const s of [-1, 1]) K.lo(x + s * .24, y + 1.32, z + w * .1, .1, .13, .03, .025, c, { rz: s * .5, glow: .12 }); } }
/* a neon sign with one character; on = lit, hit = just struck */
export function neon(K, m, uv) { const x = m.side * 3.15, on = m.st === 3 ? 0 : 1, sw = m.st ? Math.sin(m.t * 18) * Math.exp(-m.t * 4) * .5 : 0; K.home(); K.bar(m.side * 5.3, m.y + .8, m.z, m.side * 2.55, m.y + .8, m.z, .04, '#9a9cc0'); K.at(x, m.y, m.z, sw + m.side * -.12, 1); const c = m.st === 2 ? '#ffcf4a' : on ? '#e9ebff' : '#4a4c6a'; K.lo(0, 0, 0, .72, .72, .07, .06, '#12142e'); for (const s of [-1, 1]) { K.lo(s * .73, 0, .04, .035, .76, .04, .03, c, { glow: on ? .9 : 0 }); K.lo(0, s * .73, .04, .76, .035, .04, .03, c, { glow: on ? .9 : 0 }); } if (on) K.pic(0, 0, .1, 1.34, 1.34, uv, { glow: 1 }); }
