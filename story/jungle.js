/* The board in the jungle: its ground and frame, the plants around it, the huts, the gate, and everything that moves on it. */
import { rgb } from './gl.js';
import { kit, tuft, chicken } from './nature.js';
import { painter } from './places.js';
import { UV } from './toys.js';

const PI = Math.PI, INK = '#17171c';
export const CELL = 1.6, COLS = 6, ROWS = 7, X = c => (c - (COLS - 1) / 2) * CELL, Z = r => ((ROWS - 1) / 2 - r) * CELL + .2;
export const JUNGLE = { kind: 'land', light: [-.5, .8, .4], sun: [2.25, 1.86, 1.16], sky: [.34, .52, .5], gnd: [.16, .24, .1], rim: [.4, .6, .4], fog: rgb('#1f6a58'), fogZ: [30, 80], top: rgb('#2c8f8a'), hor: rgb('#c6ecc2'), deep: rgb('#12807c'), exp: .84, clouds: .6, far: 120, stillShade: true, detail: .8 };
const LEAF = ['#2f8f4a', '#3da552', '#267a44', '#58b557'], DARK = ['#1c5f3f', '#226b45', '#195539'], POP = ['#ff6b8a', '#ffb03a', '#c77dff', '#ff7f50'];
/* the colours of the postal companies; none of them is a real one */
export const MAIL = [['#ffcf3a', '#2b2d38'], ['#e8503a', '#ffffff'], ['#2f7fd8', '#ffffff'], ['#3fae6a', '#ffffff'], ['#8a5fd0', '#ffffff'], ['#ff8f3a', '#2b2d38'], ['#1fa7a0', '#ffffff'], ['#d8437f', '#ffffff']];

/* ---------- plants ---------- */
export function palm(K, x, z, s, lean = .3, turn = 0) {
  let a = x, y = 0, b = z; const dx = Math.sin(turn) * lean, dz = Math.cos(turn) * lean; K.home();
  for (let i = 0; i < 6; i++) { const u = a + dx * (.25 + i * .13) * s, v = y + .62 * s, w = b + dz * (.25 + i * .13) * s; K.bar(a, y, b, u, v, w, (.17 - i * .013) * s, i % 2 ? '#9a7850' : '#866642', { gloss: .05 }); a = u; y = v; b = w; }
  for (let i = 0; i < 9; i++) { const q = i * .698 + turn, c = Math.sin(q), d = Math.cos(q), g = LEAF[i % 4], o = { sp: -.8, ph: x + i }; for (const [r, h, l, w, t] of [[.62, .12, .62, .25, .08], [1.42, -.12, .52, .23, .5], [2.0, -.58, .36, .15, 1.0]]) K.egg(a + c * r * s, y + h * s, b + d * r * s, w * s, .05 * s, l * s, g, { ry: q, rx: t, ...o }); }
  for (const [c, d] of [[.14, .1], [-.13, .12], [.02, -.15]]) K.ball(a + c * s, y - .1 * s, b + d * s, .13 * s, '#6b4a2e');
}
/* big leaves that grow from one spot */
export function fern(K, x, z, s, n = 7, c = LEAF) { K.home(); for (let i = 0; i < n; i++) { const q = i * 6.283 / n + x * 3, a = Math.sin(q), b = Math.cos(q), g = c[i % c.length], o = { sp: -1.1, ph: x * 2 + i }; K.egg(x + a * .36 * s, .34 * s, z + b * .36 * s, .2 * s, .045 * s, .46 * s, g, { ry: q, rx: -.62, ...o }); K.egg(x + a * .88 * s, .5 * s, z + b * .88 * s, .19 * s, .04 * s, .36 * s, g, { ry: q, rx: .3, ...o }); } }
/* a plant with a few huge leaves */
export function broad(K, x, z, s, c = LEAF) { K.home(); for (let i = 0; i < 5; i++) { const q = i * 1.257 + z, a = Math.sin(q), b = Math.cos(q), h = (.9 + (i % 3) * .28) * s, g = c[i % c.length], o = { sp: -.9, ph: x + i }; K.bar(x, 0, z, x + a * .5 * s, h, z + b * .5 * s, .04 * s, '#4f9a4a'); K.egg(x + a * 1.02 * s, h + .02, z + b * 1.02 * s, .42 * s, .05 * s, .66 * s, g, { ry: q, rx: .32, ...o }); K.egg(x + a * 1.02 * s, h + .055 * s, z + b * 1.02 * s, .035 * s, .03 * s, .6 * s, '#a8dc7a', { ry: q, rx: .32, ...o }); } }
export function giant(K, x, z, s) { K.home(); K.tube(x, 3 * s, z, .7 * s, .42 * s, 3 * s, '#7a5f42', { c: .12 }); for (let i = 0; i < 5; i++) { const q = i * 1.26 + x; K.lo(x + Math.cos(q) * .62 * s, .34 * s, z + Math.sin(q) * .62 * s, .5 * s, .42 * s, .13 * s, .11 * s, '#6a5238', { ry: -q, rz: -.5 }); } for (const [a, y, b, r] of [[0, 6.4, 0, 1.9], [-1.3, 5.7, .5, 1.3], [1.4, 5.8, .3, 1.4], [.3, 5.4, 1.2, 1.1]]) K.big(x + a * s, y * s, z + b * s, r * s, r * .72 * s, r * s, r * .7 * s, DARK[(a > 0 ? 1 : 0) + (b > .4 ? 1 : 0)], { sp: -.5, ph: x }); for (let i = 0; i < 4; i++) { const a = x + (i - 1.5) * .8 * s, l = (1.1 + (i * 7 % 3) * .5) * s; K.lo(a, 5.0 * s - l, z + .9 * s, .03 * s, l, .03 * s, .02, '#3f8f4a', { sp: -1.5, ph: i }); for (let k = 1; k < 5; k++) K.egg(a + (k % 2 ? .1 : -.1) * s, 5.0 * s - l * k * .45, z + .92 * s, .12 * s, .05 * s, .07 * s, '#58b557', { sp: -1.5, ph: i }); } }
const bloom = (K, x, z, s, c) => { K.home(); K.lo(x, .2 * s, z, .025 * s, .2 * s, .025 * s, .02, '#3f8f4a'); for (let i = 0; i < 5; i++) { const q = i * 1.257; K.lo(x + Math.sin(q) * .13 * s, .42 * s, z + Math.cos(q) * .13 * s, .075 * s, .025 * s, .12 * s, .02, c, { ry: q, rx: -.35 }); } K.ball(x, .44 * s, z, .06 * s, '#ffe08a'); };
const shroom = (K, x, z, s) => { K.home(); K.tube(x, .16 * s, z, .1 * s, .08 * s, .17 * s, '#f4ead6'); K.box(x, .4 * s, z, .3 * s, .14 * s, .3 * s, .13 * s, '#e8503a'); for (const [a, b] of [[.1, .12], [-.12, .08], [0, -.1]]) K.lo(x + a * s, .53 * s, z + b * s, .05 * s, .02 * s, .05 * s, .018, '#fff3dc'); };
/* an old stone with moss on it */
export const stone = (K, x, z, s, ry) => { K.at(x, 0, z, ry); K.big(0, .34 * s, 0, .52 * s, .42 * s, .5 * s, .16 * s, '#8f978c', { rz: .05 }); K.box(.3 * s, .2 * s, .36 * s, .26 * s, .24 * s, .24 * s, .12 * s, '#7f887f'); K.box(-.04 * s, .74 * s, -.02, .44 * s, .06 * s, .42 * s, .055 * s, '#5fae52'); K.lo(-.3 * s, .5 * s, .47 * s, .13 * s, .24 * s, .05, .04, '#5fae52'); };

/* ---------- things that belong to the game ---------- */
/* a piece of road. bend = curve, a = how far it is turned, gold = somebody has walked on it */
export function slab(K, x, y, z, bend, a, s = 1, gold = 0, rz = 0) {
  K.at(x, y, z, a, s, 0, rz); K.box(0, 0, 0, .74, .085, .74, .07, gold ? '#e8b64a' : '#c8bda2', { gloss: .12 }); K.lo(0, -.06, 0, .76, .05, .76, .04, gold ? '#a8752a' : '#8c8470'); K.pic(0, .09, 0, 1.46, 1.46, bend ? UV.bend : UV.way, { rx: -PI / 2, glow: gold * .55 });
}
/* a bridge needs something to stand on */
export function posts(K, x, z, a) { K.at(x, 0, z, a); for (const s of [-1, 1]) for (const t of [-1, 1]) K.tube(s * .6, -.02, t * .5, .08, .08, .28, '#7a5c3e'); for (const s of [-1, 1]) { K.lo(s * .72, .46, 0, .035, .035, .8, .03, '#a87f55'); for (const t of [-1, 1]) K.lo(s * .72, .3, t * .72, .045, .24, .045, .03, '#8a6242'); } }
/* the frame around the field somebody stands on, and two arrows where the road would come in and go out */
export function mark(K, x, z, y, c, ends, t, on) {
  K.home(); const h = .76 + Math.sin(t * 6) * .02; for (const s of [-1, 1]) { K.lo(x + s * h, y, z, .035, .03, h, .025, c, { glow: .9 }); K.lo(x, y, z + s * h, h, .03, .035, .025, c, { glow: .9 }); }
  if (on) for (const d of ends) { const a = [PI, PI / 2, 0, -PI / 2][d], q = 1.02 + (Math.sin(t * 7) + 1) * .06; K.at(x + Math.sin(a) * q, y + .12, z + Math.cos(a) * q, a); for (const s of [-1, 1]) K.lo(s * .15, 0, -.02, .065, .05, .25, .045, c, { ry: s * -.72, glow: .95 }); }
}
/* a round hut with a flag; home = somebody is still waiting there */
export function hut(K, x, z, col, home, t) {
  K.at(x, 0, z); K.tube(0, .4, 0, .52, .48, .36, '#d9b98a', { c: .06 }); K.tube(0, 1.0, 0, .78, .08, .36, home ? '#b9843f' : '#8f7350', { c: .06 }); K.tube(0, .82, 0, .8, .74, .06, home ? '#a07032' : '#7a6245', { c: .03 }); K.lo(0, .36, .46, .19, .28, .08, .06, '#3a2a1e'); K.lo(.34, .55, .4, .1, .1, .06, .03, home ? '#ffdf94' : '#5b4a3a', { ry: .6, glow: home ? .7 : 0 });
  K.bar(0, 1.3, 0, 0, 2.0, 0, .028, '#6b4630'); if (home) { const w = Math.sin(t * 5 + x) * .16; K.lo(.27, 1.84, 0, .26, .16, .02, .015, col[0], { ry: w }); K.lo(.27, 1.84, .025, .13, .075, .01, .008, col[1], { ry: w }); } else K.lo(.05, 1.6, 0, .045, .3, .02, .015, col[0]);
}
/* the way out: two pillars, a beam, and an idol that looks familiar */
export function gate(K, x, z, open) {
  K.at(x, 0, z); const s = '#9aa196', d = '#7f887f'; for (const q of [-1, 1]) { K.box(q * 1.08, .16, 0, .42, .18, .42, .06, d); K.box(q * 1.08, 1.05, 0, .3, .8, .3, .07, s); K.box(q * 1.08, 1.78, 0, .38, .12, .38, .05, d); K.lo(q * 1.08, 1.1, .31, .13, .5, .02, .015, '#e8c15a', { glow: open ? .8 : .12, gloss: .7 }); K.lo(q * 1.2, 1.5, .3, .09, .34, .05, .04, '#5fae52', { rz: q * .2 }); }
  K.box(0, 2.06, 0, 1.62, .2, .4, .07, s); K.box(-.5, 2.27, .06, .5, .05, .36, .045, '#5fae52'); K.lo(0, 2.06, .41, .34, .13, .02, .015, '#fff3dc'); for (const q of [-1, 1]) K.lo(q * .15, 2.1, .435, .2, .014, .01, .008, '#c03a2e', { rz: -q * .5 });
}
/* the grille in the gate, and one lamp for every hut the road has to pass. k = 1 closed, 0 open */
export function grille(K, x, z, k, lamps) { K.at(x, 0, z); if (k > .02) for (let i = -2; i <= 2; i++) K.lo(i * .33, 1.92 - .9 * k, .02, .05, .92 * k, .05, .035, '#6b4128'); if (k > .1) for (const y of [.55, 1.25]) K.lo(0, 1.92 - (1.92 - y) * k, .06, .8, .05, .04, .03, '#7a4b2c'); lamps.forEach((on, i) => { const a = (i - (lamps.length - 1) / 2) * .5; K.ball(a, 1.78, .5, .13, on ? '#4dffd0' : '#3a4a48', { glow: on ? 1 : 0, gloss: .8 }); if (on) K.G.fx(0, x + a, 1.78, z + .6, .5, [.3, 1, .8], .5); }); }
export const idol = (K, x, z, t) => chicken(K, { x, y: 2.2, z, yaw: Math.sin(t * .4) * .12, s: 1.75, c: '#f2c04a', c2: '#d99a2c' }, 0);

/* ---------- animals ---------- */
/* act: run, sit, grin; k = something in its hands */
export function monkey(K, x, y, z, yaw, t, run, load) {
  const c = '#8a5a34', f = '#e8bd8c', w = Math.sin(t * 17) * run, b = run ? Math.abs(Math.sin(t * 17)) * .13 : Math.abs(Math.sin(t * 7)) * .07; K.at(x, y + b, z, yaw, 1.15, run * .35);
  K.box(0, .36, 0, .17, .2, .15, .13, c); K.lo(0, .34, .1, .11, .14, .07, .06, f); for (const s of [-1, 1]) { K.bar(s * .1, .2, 0, s * .15, .03, .1 + w * s * .16, .05, c); K.lo(s * .15, .03, .16 + w * s * .16, .055, .03, .09, .025, f); if (load) { K.bar(s * .16, .46, .02, s * .3, .92, .06, .045, c); K.ball(s * .3, .97, .06, .06, f); } else { K.bar(s * .16, .46, .02, s * (.3 + (run ? 0 : .06)), run ? .2 : .66 + Math.sin(t * 9 + s) * .16, .16 - w * s * .14, .045, c); K.ball(s * (.31 + (run ? 0 : .06)), run ? .16 : .72 + Math.sin(t * 9 + s) * .16, .18 - w * s * .14, .055, f); } }
  for (let i = 0; i < 4; i++) K.lo(Math.sin(i * .8 + t * 4) * .05 * i, .26 + i * i * .045, -.18 - Math.min(i, 2) * .1, .03, .07, .035, .025, c, { rx: .9 - i * .55 });
  K.box(0, .74, .03, .2, .185, .18, .16, c); K.lo(0, .7, .17, .145, .12, .07, .06, f); for (const s of [-1, 1]) { K.lo(s * .22, .76, .02, .05, .075, .03, .028, f); K.lo(s * .062, .755, .235, .022, .034, .014, .012, INK, { gloss: .8 }); } K.lo(0, .655, .235, .075, .022, .014, .012, run ? '#7a2a22' : '#ffffff'); K.lo(0, .93, .0, .05, .05, .05, .04, c, { rz: .4 });
}
export function rhino(K, x, z, yaw, t) {
  const c = '#8f93a6', d = '#777b90', g = t * 15; K.at(x, Math.abs(Math.sin(g)) * .09, z, yaw, 1.05, Math.sin(g) * .06); K.big(0, .78, -.1, .46, .42, .8, .34, c); K.box(0, .9, -.35, .48, .36, .32, .26, d); for (const [a, b, o] of [[-.28, .42, 0], [.28, .42, PI], [-.28, -.6, PI], [.28, -.6, 0]]) K.lo(a, .24, b + Math.sin(g + o) * .24, .13, .3, .14, .1, d, { rx: -Math.sin(g + o) * .5 });
  K.in(0, .84, .72, .25 + Math.sin(g) * .08); K.box(0, 0, .2, .27, .27, .34, .2, c); K.box(0, -.08, .56, .2, .18, .2, .13, c); K.lo(0, .16, .68, .06, .22, .07, .045, '#f4ead6', { rx: .35 }); K.lo(0, .2, .4, .045, .11, .05, .035, '#f4ead6', { rx: .2 }); for (const s of [-1, 1]) { K.lo(s * .22, .27, -.02, .06, .12, .035, .03, d, { rz: -s * .4 }); K.lo(s * .24, .06, .36, .025, .035, .03, .02, INK, { gloss: .8 }); } K.up(); K.lo(0, .9, -.94, .03, .2, .03, .025, d, { rx: .5 });
}
/* what waits where the road ends. up = how far out of the leaves, bite = mouth closed */
export function croc(K, x, z, yaw, up, bite, t) {
  const c = '#4f9a4a', d = '#3d7f3f'; K.at(x, -.5 + up * .62, z, yaw); const j = bite ? 0 : .55 + Math.sin(t * 9) * .08;
  K.in(0, .32, -.1, -j * .7); K.box(0, .1, .42, .3, .12, .5, .1, c); K.box(0, .16, .84, .24, .1, .14, .08, c); for (const s of [-1, 1]) { K.ball(s * .17, .27, .06, .11, c); K.lo(s * .17, .3, .14, .055, .06, .03, .025, '#ffe45a', { glow: .7 }); K.lo(s * .17, .3, .168, .016, .045, .012, .01, INK); K.ball(s * .1, .27, .88, .04, d); for (let i = 0; i < 4; i++) K.lo(s * .24, -.03, .2 + i * .19, .03, .06, .03, .015, '#ffffff'); } for (const s of [-1, 0, 1]) K.lo(s * .12, -.02, .95, .03, .06, .03, .015, '#ffffff');
  K.up(); K.in(0, .26, -.1, j * .25); K.box(0, -.06, .42, .28, .08, .5, .07, d); K.lo(0, .02, .42, .2, .03, .42, .025, '#e8696a'); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) K.lo(s * .23, .05, .28 + i * .18, .028, .055, .028, .014, '#ffffff'); K.up();
}
/* what grows over a road in a minute */
export function vines(K, x, z, k, t) { K.home(); for (let i = 0; i < 7; i++) { const a = i * .9 + x, r = .62 * k, u = Math.sin(a) * r, w = Math.cos(a) * r; K.bar(x + u, .16, z + w, x - u * .5 + Math.cos(i * 2) * .2, .22 + .24 * k, z - w * .5, .055, DARK[i % 3]); K.lo(x + u * .7, .3 * k + .1, z + w * .7, .15 * k, .025, .22 * k, .02, LEAF[i % 4], { ry: a, rx: -.3 + Math.sin(t * 3 + i) * .1 }); } for (const [a, b] of [[.2, .25], [-.3, -.1]]) K.lo(x + a, .5 * k, z + b, .07 * k, .05 * k, .07 * k, .04, '#ff6b8a'); }
/* somebody who carries the mail, in few pieces, because there are many of them */
export function carrier(K, m, x, y, z, yaw, t, look = 0) {
  const w = Math.sin(t * 9), c = m[0]; K.at(x, y + Math.abs(w) * .05, z, yaw, 1.18); for (const s of [-1, 1]) K.lo(s * .1, .17, s * w * .13, .075, .18, .08, .06, '#3a4466', { rx: -s * w * .6 }); K.box(0, .56, 0, .2, .25, .16, .13, c); K.lo(.2, .48, -.02, .09, .13, .16, .05, m[1] === '#ffffff' ? '#8a5a34' : m[1]); K.box(0, .98, .01, .2, .2, .19, .17, look % 3 ? look % 3 > 1 ? '#8d5a3a' : '#d99a6c' : '#f2c6a0'); K.box(0, 1.12, -.01, .215, .1, .205, .09, c); K.lo(0, 1.08, .22, .15, .02, .09, .018, m[1]);
}

/* ---------- the place itself ---------- */
export function buildJungle(G, L) {
  const S = { name: 'jungle', env: JUNGLE, tuft: '#4fa04a' }, K = kit(G), P = painter(26, 26, 0, 0, 2048), x0 = X(0) - .8, x1 = X(COLS - 1) + .8, z0 = Z(ROWS - 1) - .8, z1 = Z(0) + .8; G.clearStill(); G.env = JUNGLE; K.seed(17 + (L.seed || 0));
  P.fill('#3f7f3c'); P.patches(60, '#2c6134', 1, 3.2, .55); P.patches(50, '#5f9f48', .6, 2.2, .45); P.blades(5200, ['#2c6134', '#6fb552', '#3a7a3c']); P.x.fillStyle = '#6a5a3a'; P.x.beginPath(); P.x.roundRect(x0 - .2, z0 - .2, x1 - x0 + .4, z1 - z0 + .4, .3); P.x.fill(); P.patches(0);
  for (const [c, a, b] of [[L.start, z1, 14], [L.goal, z0, -14]]) { P.way([[X(c), a], [X(c) + (b > 0 ? .4 : -.3), (a + b) / 2], [X(c), b]], .62, '#d9b98a'); P.dots([[X(c), a], [X(c), b]], .5, 60, ['#a9875c', '#f0dcb4'], 1); }
  /* the river takes the paint away */
  if (L.river !== undefined) { const z = Z(L.river), q = P.x; q.save(); for (const [o, col] of [[.92, '#e0c890'], [.8, '#cdb27a']]) { q.fillStyle = col; q.beginPath(); q.moveTo(-14, z - o); for (let a = -14; a <= 14; a += .25) q.lineTo(a, z - o + Math.sin(a * 1.3) * .07); for (let a = 14; a >= -14; a -= .25) q.lineTo(a, z + o + Math.sin(a * 1.1 + 1) * .07); q.fill(); } q.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 9; i++) { const o = .74 - i * .05; q.fillStyle = 'rgba(0,0,0,.3)'; q.beginPath(); q.moveTo(-14, z - o); for (let a = -14; a <= 14; a += .25) q.lineTo(a, z - o + Math.sin(a * 1.3) * .07); for (let a = 14; a >= -14; a -= .25) q.lineTo(a, z + o + Math.sin(a * 1.1 + 1) * .07); q.fill(); } q.restore(); }
  G.ground(P.c, 0, 0, 26, 26);

  /* the fields, a little uneven like old wood */
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (r !== L.river) { K.at(X(c), .02, Z(r), 0, 1, (K.rnd() - .5) * .02, (K.rnd() - .5) * .02); K.lo(0, 0, 0, .755, .06, .755, .05, (r + c) % 2 ? '#7fa65a' : '#73994f', { gloss: .05 }); }
  /* the frame, open where the road comes in and goes out */
  const w = '#6b4128', g = '#e8b64a', rail = (a, b, z) => { if (b - a > .1) { K.home(); K.box((a + b) / 2, .12, z, (b - a) / 2, .2, .2, .08, w); K.lo((a + b) / 2, .33, z, (b - a) / 2 - .06, .02, .05, .015, g, { gloss: .7 }); } };
  for (const [c, z] of [[L.start, z1 + .24], [L.goal, z0 - .24]]) { rail(x0 - .44, X(c) - .72, z); rail(X(c) + .72, x1 + .44, z); } for (const s of [-1, 1]) { const x = s < 0 ? x0 - .24 : x1 + .24; K.home(); if (L.river === undefined) { K.box(x, .12, (z0 + z1) / 2, .2, .2, (z1 - z0) / 2 + .1, .08, w); K.lo(x, .33, (z0 + z1) / 2, .05, .02, (z1 - z0) / 2, .015, g, { gloss: .7 }); } else for (const [a, b] of [[z0 - .1, Z(L.river) - .8], [Z(L.river) + .8, z1 + .1]]) { K.box(x, .12, (a + b) / 2, .2, .2, (b - a) / 2, .08, w); K.lo(x, .33, (a + b) / 2, .05, .02, (b - a) / 2 - .06, .015, g, { gloss: .7 }); } for (const z of [z0 - .24, z1 + .24]) { K.box(x, .2, z, .3, .3, .3, .09, g, { gloss: .6 }); K.ball(x, .56, z, .16, '#4dffd0', { gloss: .9, glow: .25 }); } }
  /* what is in the way */
  L.rocks.forEach(([c, r], i) => { if (i % 3 === 2) { K.home(); K.tube(X(c), .3, Z(r), .5, .42, .3, '#6a5238'); K.tube(X(c), .6, Z(r), .4, .4, .02, '#d8b482', { c: .01 }); shroom(K, X(c) + .42, Z(r) + .34, .9); fern(K, X(c) - .3, Z(r) + .3, .5, 5); } else { stone(K, X(c), Z(r), 1, i * 1.3); fern(K, X(c) + .42, Z(r) + .4, .42, 5); } });

  /* the jungle around it: high at the back and at the sides, low in front so that nothing is hidden */
  const spare = (x, z, q) => Math.abs(x - X(L.goal)) < q && z < z0 || Math.abs(x - X(L.start)) < q && z > z1 || L.river !== undefined && Math.abs(z - Z(L.river)) < 1.1;
  for (const [x, z, s] of [[-8.6, -8.6, 1.0], [-4.2, -10.6, 1.15], [1.2, -11.4, 1.2], [6.4, -10.2, 1.1], [10.2, -7.4, 1.0], [-11.6, -4, 1.05], [12.4, -2, 1.1], [-13, 1.6, 1.1], [13.4, 4.2, 1.1]]) giant(K, x, z, s);
  for (const [x, z, s, l, t] of [[-7.7, -4.6, 1.05, .5, -1.9], [7.9, -4.0, 1.1, .5, 1.9], [-8.0, .4, 1.0, .55, -1.5], [8.0, 1.2, 1.05, .5, 1.6], [-7.5, 5.2, .85, .4, -1.2], [7.6, 5.8, .85, .4, 1.2], [-2.6, -8.6, .95, .4, 3.0], [3.4, -8.8, 1.0, .4, 3.2]]) if (!spare(x, z, 3.1)) palm(K, x, z, s, l, t);
  for (let i = 0; i < 74; i++) { const a = K.rnd() * 6.283, r = 1 + K.rnd() * .55, x = Math.sin(a) * 6.9 * r, z = Math.cos(a) * 7.7 * r + .2; if (Math.abs(x) < 5.9 && Math.abs(z - .2) < 6.6 || spare(x, z, 1.35)) continue; const n = i % 7; if (n < 2) broad(K, x, z, (z > 5 ? .62 : .95) + K.rnd() * .3, n ? LEAF : DARK.concat(LEAF)); else if (n < 4) fern(K, x, z, (z > 5 ? .8 : 1.05) + K.rnd() * .35, 8, n % 2 ? LEAF : DARK.concat(LEAF)); else if (n < 6) bloom(K, x, z, .9 + K.rnd() * .7, POP[i % 4]); else shroom(K, x, z, .8 + K.rnd() * .5); }
  for (let i = 0; i < 40; i++) { const x = (K.rnd() - .5) * 22, z = -7.6 - K.rnd() * 5; if (!spare(x, z, 2.7)) K.home().big(x, .5 + K.rnd() * .6, z - 1.4, 1.1 + K.rnd() * .7, 1.1, 1.0, .9, K.pick(DARK), { sp: -.6, ph: x }); }
  for (let i = 0; i < 90; i++) { const a = K.rnd() * 6.283, x = Math.sin(a) * (6 + K.rnd() * 4), z = Math.cos(a) * (6.6 + K.rnd() * 3); if ((Math.abs(x) > 5.6 || Math.abs(z) > 6.5) && !spare(x, z, 1)) tuft(K, x, z, S.tuft, 1.2 + K.rnd()); }
  gate(K, X(L.goal), z0 - .95, true); idol(K, X(L.goal), z0 - .95, 0);
  return { S, x0, x1, z0, z1 };
}

/* ---------- the other side: a clearing behind the gate, with a tree stump for a table ---------- */
export const DUSK = { ...JUNGLE, light: [-.7, .45, .3], sun: [1.5, .82, .62], sky: [.26, .24, .5], gnd: [.14, .12, .16], rim: [.7, .42, .5], fog: rgb('#4a3a62'), top: rgb('#2a2358'), hor: rgb('#f0a070'), exp: .95, clouds: .5, lamp: [0, 1.5, -1.3, 1.3], lampC: [1.6, 1.1, .5] };
/* where somebody can look out of the leaves */
export const PEEK = [[-4.6, -2.7, .5], [4.7, -2.9, -.5], [-5.4, -.4, .9], [5.5, -.5, -.9], [-3.4, -4.6, .3], [3.5, -4.7, -.3], [-6.2, 1.6, 1.1], [6.2, 1.5, -1.1], [-2.3, -6.3, .1], [2.4, -6.4, -.1], [-7.2, -2.2, .8], [7.2, -2.3, -.8]];
export function buildClearing(G) {
  const S = { name: 'jungle', env: JUNGLE, tuft: '#4fa04a' }, K = kit(G), P = painter(30, 30, 0, 0, 2048); G.clearStill(); G.env = JUNGLE; K.seed(23);
  P.fill('#3f7f3c'); P.patches(60, '#2c6134', 1, 3.2, .55); P.patches(50, '#5f9f48', .6, 2.2, .45); P.blades(6200, ['#2c6134', '#6fb552', '#3a7a3c']); P.way([[0, -15], [.3, -9], [0, -5], [0, 0], [.5, 6], [0, 15]], .75, '#d9b98a'); const x = P.x, g = x.createRadialGradient(0, -.6, 1, 0, -.6, 4.4); g.addColorStop(0, 'rgba(217,185,138,.95)'); g.addColorStop(.7, 'rgba(205,172,122,.8)'); g.addColorStop(1, 'rgba(205,172,122,0)'); x.fillStyle = g; x.fillRect(-5, -5.6, 10, 10); P.dots([[-2.6, -.8], [2.6, -.8]], 2.2, 130, ['#a9875c', '#f0dcb4'], 1); G.ground(P.c, 0, 0, 30, 30);
  gate(K, 0, -5.6, true); idol(K, 0, -5.6, 0); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) stone(K, s * (1.9 + i * 1.0), -5.7 + i * .12, .8 - i * .12, s + i);
  K.home(); K.tube(0, .36, -1.3, 1.05, .82, .38, '#6a5238', { c: .1 }); K.tube(0, .74, -1.3, .8, .8, .03, '#d8b482', { c: .02 }); for (const r of [.62, .42, .22]) K.ring(0, .775, -1.3, r, .012, '#b98f5c', { rx: PI / 2 }); for (let i = 0; i < 5; i++) { const q = i * 1.26 + .5; K.lo(Math.cos(q) * 1.0, .16, -1.3 + Math.sin(q) * 1.0, .4, .2, .12, .1, '#5b4632', { ry: -q, rz: -.4 }); } shroom(K, 1.15, -.65, .8); shroom(K, -1.25, -1.9, .65);
  for (const [a, b, s] of [[-7.4, -8.4, 1.0], [7.6, -8.6, 1.05], [-11, -4, 1.1], [11.4, -4.6, 1.1], [-3.4, -11.6, 1.2], [3.8, -12, 1.15], [-12.5, 2.6, 1.1], [12.8, 2.2, 1.1]]) giant(K, a, b, s); for (const [a, b, s, l, t] of [[-6.2, -5.6, 1.1, .5, -1.9], [6.4, -5.4, 1.1, .5, 1.9], [-8.2, .2, 1.05, .5, -1.5], [8.4, .4, 1.05, .5, 1.6], [-7.4, 4.6, .9, .4, -1.2], [7.6, 5.0, .9, .4, 1.2]]) palm(K, a, b, s, l, t);
  PEEK.forEach(([a, b], i) => { fern(K, a + .3, b + .45, .85 + (i % 3) * .12, 7, i % 2 ? LEAF : DARK.concat(LEAF)); broad(K, a - .55, b - .2, .7 + (i % 2) * .2, i % 3 ? LEAF : DARK.concat(LEAF)); });
  for (let i = 0; i < 46; i++) { const q = K.rnd() * 6.283, r = 6.6 + K.rnd() * 3.4, a = Math.sin(q) * r, b = Math.cos(q) * r * .9 - .6; if (Math.abs(a) < 1.9 || b > 4.5 && Math.abs(a) < 5) continue; const n = i % 6; if (n < 2) broad(K, a, b, .9 + K.rnd() * .4); else if (n < 4) fern(K, a, b, 1.0 + K.rnd() * .4, 8, n % 2 ? LEAF : DARK.concat(LEAF)); else bloom(K, a, b, .9 + K.rnd() * .7, POP[i % 4]); }
  for (let i = 0; i < 34; i++) { const a = (K.rnd() - .5) * 26, b = -8.6 - K.rnd() * 6; if (Math.abs(a) > 2.2) K.home().big(a, .6 + K.rnd() * .7, b, 1.2 + K.rnd() * .8, 1.2, 1.1, 1, K.pick(DARK), { sp: -.6, ph: a }); } for (let i = 0; i < 60; i++) { const q = K.rnd() * 6.283, r = 4.2 + K.rnd() * 4, a = Math.sin(q) * r, b = Math.cos(q) * r - .6; if (Math.abs(a) > 1.2) tuft(K, a, b, S.tuft, 1.1 + K.rnd()); }
  return { S, walls: [], posts: [[0, -1.3, 1.02], [-1.1, -5.6, .5], [1.1, -5.6, .5]], inside: (a, b) => Math.hypot(a, (b + .4) * .95) < 4.3 || Math.abs(a) < .8 && b < 0 && b > -5 };
}
