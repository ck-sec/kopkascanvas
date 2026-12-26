/* Two cities to ride through: Vienna by bike and Hong Kong on top of a tram. Each is made of a few pieces of street that are built once and stand behind each other again and again. */
import { rgb } from './gl.js';
import { kit, tree, bush } from './nature.js';
import { UV } from './toys.js';

const PI = Math.PI;
export const LEN = 28, EDGE = 5.2;
const LEAF = { leaf: ['#7dbb52', '#92c95c', '#6aa848'] }, DUSK = { leaf: ['#3f6f5a', '#4a7d62', '#35604f'] };

/* ---------- light ---------- */
export const MORNING = { kind: 'land', light: [.62, .62, .3], sun: [1.95, 1.56, 1.12], sky: [.46, .57, .8], gnd: [.27, .23, .19], rim: [.6, .5, .42], fog: rgb('#dfe9ea'), fogZ: [40, 128], top: rgb('#2f8fe0'), hor: rgb('#d3ebf6'), deep: rgb('#2a86a8'), exp: .82, clouds: .9, far: 170, stillShade: true, detail: .5 };
export const EVENING = { kind: 'land', light: [-.55, .5, .35], sun: [1.02, .58, .62], sky: [.25, .28, .62], gnd: [.2, .14, .22], rim: [.6, .4, .8], fog: rgb('#8d5f93'), fogZ: [30, 118], top: rgb('#1d2766'), hor: rgb('#ff9c7d'), deep: rgb('#223a7a'), exp: .98, clouds: .45, stars: .7, far: 170, stillShade: true, detail: .5, lampC: [2.4, 1.5, .7] };
export const NEON = { kind: 'land', light: [.35, .8, .35], sun: [.26, .3, .62], sky: [.15, .12, .34], gnd: [.2, .07, .2], rim: [.75, .3, .95], fog: rgb('#3a2270'), fogZ: [26, 108], top: rgb('#080a2a'), hor: rgb('#6a2f86'), deep: rgb('#120d2c'), exp: 1.18, stars: .6, clouds: 0, far: 170, stillShade: false, detail: .6, foam: 0, lampC: [2.2, .9, 1.5] };

/* ---------- the street, painted once and repeated ---------- */
function street(G, kind) {
  const n = 1024, W = 34, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), k = n / W; x.setTransform(k, 0, 0, n / LEN, n / 2, n / 2); let s = 9; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647, hk = kind === 'hk';
  x.fillStyle = hk ? '#3a3550' : '#cdbd9f'; x.fillRect(-W, -LEN, W * 2, LEN * 2); x.fillStyle = hk ? '#4a4565' : '#ddd0b4'; for (const a of [-1, 1]) x.fillRect(a < 0 ? -5.4 : 3.3, -LEN, 2.1, LEN * 2);
  x.strokeStyle = hk ? '#39344f' : '#c2b293'; x.lineWidth = .035; for (const a of [-1, 1]) { for (let i = -14; i <= 14; i++) { x.beginPath(); x.moveTo(a * 3.4, i); x.lineTo(a * 5.4, i); x.stroke(); } x.beginPath(); x.moveTo(a * 4.35, -LEN); x.lineTo(a * 4.35, LEN); x.stroke(); }
  x.fillStyle = hk ? '#2b2840' : '#a49a90'; x.fillRect(-3.3, -LEN, 6.6, LEN * 2);
  if (!hk) for (let r = 0; r < LEN / .35; r++) for (let i = 0; i < 19; i++) { const q = rnd(); x.fillStyle = q < .33 ? '#a79d92' : q < .66 ? '#9d938a' : '#afa69a'; x.beginPath(); x.roundRect(-3.28 + i * .347 + (r % 2) * .17, -LEN / 2 + r * .35 + .02, .315, .31, .07); x.fill(); }
  else { for (let i = 0; i < 60; i++) { x.fillStyle = rnd() < .5 ? '#312d48' : '#262338'; x.beginPath(); x.ellipse((rnd() - .5) * 6, (rnd() - .5) * LEN, .3 + rnd() * .8, .2 + rnd() * .5, 0, 0, 7); x.fill(); } x.fillStyle = '#f2d25a'; for (let i = 0; i < 7; i++) { x.fillRect(-2.55, -LEN / 2 + i * 4 + .4, .13, 2.1); x.fillRect(2.42, -LEN / 2 + i * 4 + .4, .13, 2.1); } }
  /* tram rails */
  for (const a of hk ? [-.72, .72] : [.95, 2.15]) { x.fillStyle = hk ? '#1d1a2e' : '#847b74'; x.fillRect(a - .09, -LEN, .18, LEN * 2); x.fillStyle = hk ? '#8f8ab0' : '#d8d4cd'; x.fillRect(a - .035, -LEN, .07, LEN * 2); }
  if (hk) { x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 20; i++) { const a = (rnd() - .5) * 6, b = (rnd() - .5) * (LEN - 4), r = .3 + rnd() * .8, g = x.createRadialGradient(a, b, 0, a, b, r); g.addColorStop(0, 'rgba(0,0,0,.62)'); g.addColorStop(.7, 'rgba(0,0,0,.5)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.beginPath(); x.ellipse(a, b, r, r * 1.6, 0, 0, 7); x.fill(); } }
  G.ground(c, 0, -LEN / 2, W, LEN, true);
}

/* ---------- Vienna ---------- */
export const WALLS = [['#ecc66c', '#fff6e2'], ['#e8b04a', '#fff3d6'], ['#eadcc3', '#ffffff'], ['#e59a7c', '#fff1e8'], ['#b4cd9e', '#fbfff4'], ['#a5c3d8', '#ffffff'], ['#efb592', '#fff6ee'], ['#cbb2dc', '#ffffff']]; export const ROOF = ['#b0573f', '#9c4a38', '#7c8a86', '#a8604a']; const SHADE = ['#d8443a', '#2f7d5a', '#2f6fa8', '#e0962c', '#8a4fa0'];
/* one house with its front at z = 0, facing +z; returns the windows somebody could look out of */
function house(K, side, z, w, floors, lit, slots, seed) {
  const [wall, trim] = WALLS[seed % WALLS.length], roof = ROOF[(seed * 3 + 1) % ROOF.length], H = 2.05 + floors * 1.62, n = Math.max(2, Math.round(w / 1.45)), sx = side * EDGE, glass = lit ? '#ffd890' : '#5b7f9a', stand = () => K.at(sx, 0, z, side < 0 ? PI / 2 : -PI / 2); stand();
  K.lo(0, H / 2, -1.5, w / 2 - .02, H / 2, 1.5, .05, wall); K.lo(0, .98, -1.45, w / 2 + .01, .98, 1.5, .05, seed % 2 ? '#b9a88e' : '#a89a8a'); K.lo(0, 2.02, .03, w / 2 + .04, .08, .1, .04, trim); K.lo(0, H - .02, .06, w / 2 + .06, .12, .16, .06, trim); if (floors > 2) K.lo(0, 2.05 + 1.62 * (floors - 1), .02, w / 2 + .02, .045, .07, .03, trim);
  K.lo(0, H + .62, -.62, w / 2 + .03, .07, .98, .05, roof, { rx: .78 }); K.lo(0, H + 1.26, -2, w / 2 + .02, .08, .8, .05, roof);
  for (let i = 0; i < 2; i++) { const a = (i - .5) * w * .5; K.lo(a, H + .68, -.32, .32, .36, .36, .06, trim); K.lo(a, H + .7, .06, .2, .24, .03, .02, glass, { gloss: .8, glow: lit && i ? .55 : 0 }); } K.lo(w * .3, H + 1.7, -1.7, .2, .5, .22, .03, '#a8705a'); K.lo(w * .3, H + 2.24, -1.7, .25, .05, .27, .03, '#7c5a4c');
  for (let f = 0; f < floors; f++) for (let i = 0; i < n; i++) {
    const a = (i - (n - 1) / 2) * (w / n), y = 2.95 + f * 1.62, on = lit && K.rnd() < .62; K.lo(a, y, .02, .4, .58, .05, .03, trim); K.lo(a, y, .045, .3, .48, .035, .02, on ? '#ffd890' : lit ? '#3c4a7a' : glass, { gloss: .85, glow: on ? .5 : 0 }); K.lo(a, y + .12, .07, .3, .022, .02, .01, trim); if (f < 1) K.lo(a, y + .7, .07, .46, .05, .1, .04, trim);
    if (f < 2) slots.push({ side, z: z - side * -a * 1, y: y - .08 });
    if (!f && (seed + i) % 3 === 0) { K.lo(a, y - .62, .16, .4, .1, .11, .04, '#a35f3c'); for (let q = 0; q < 4; q++) K.lo(a - .28 + q * .19, y - .48, .18, .09, .08, .08, .06, ['#ff5f6d', '#ffd166', '#ff9ecd', '#ffffff'][(q + seed) % 4]); }
  }
  /* the shop on the ground floor */
  const c = SHADE[seed % SHADE.length], sw = w / 2 - .75; K.lo(-w / 2 + .55, .78, .04, .34, .74, .06, .03, '#5a3a2a'); K.lo(-w / 2 + .55, .86, .09, .25, .5, .03, .02, '#caa66a', { glow: lit ? .4 : .05 }); K.lo(.5, .86, .04, sw, .62, .05, .03, trim); K.lo(.5, .86, .075, sw - .09, .53, .035, .02, lit ? '#ffe2a0' : '#7fa3b4', { gloss: .8, glow: lit ? .6 : .1 });
  const m = 6; for (let i = 0; i < m; i++) K.lo(.5 + (i - (m - 1) / 2) * (sw * 2 / m), 1.5, .42, sw / m + .004, .035, .46, .03, i % 2 ? '#fff8ea' : c, { rx: .42 }); K.lo(.5, 1.84, .09, sw * .82, .17, .04, .03, c); K.pic(.5, 1.84, .14, Math.min(1.7, sw * 1.5), .36, UV['w' + (seed * 5 + 2) % 8]);
}
const lamp = (K, x, z, lit) => { K.home(); K.tube(x, .12, z, .13, .1, .12, '#2f4a44'); K.tube(x, 1.35, z, .05, .035, 1.3, '#2f4a44'); K.lo(x, 2.62, z, .3, .03, .03, .02, '#2f4a44'); for (const s of [-1, 1]) K.lo(x + s * .27, 2.44, z, .11, .14, .11, .1, lit ? '#ffe6a0' : '#fff7e0', { glow: lit ? 1 : .25 }); };
const pillar = (K, x, z) => { K.home(); K.tube(x, .16, z, .56, .56, .16, '#8b8780'); K.tube(x, 1.3, z, .48, .48, 1.05, '#f4ead6'); K.tube(x, 2.42, z, .58, .56, .08, '#3d7a62'); K.tube(x, 2.66, z, .46, .1, .2, '#3d7a62'); K.lo(x, 2.96, z, .08, .1, .08, .07, '#e8c15a', { gloss: .8 }); for (const [a, y, c, q] of [[-.5, 1.5, '#e8503a', .42], [.35, 1.35, '#2f7fb8', .5], [1.15, 1.6, '#f0b23a', .36], [-1.2, 1.3, '#7a4fa3', .46]]) K.at(x, 0, z, a).lo(0, y, .47, .2, q, .02, .015, c); K.home(); };
const cafe = (K, x, z) => { for (const [a, c] of [[0, '#e8503a'], [1.9, '#fff3dc']]) { K.home(); K.tube(x, .4, z - a, .04, .04, .4, '#3a3a40'); K.tube(x, .8, z - a, .36, .36, .025, '#fff8ea', { c: .02 }); K.lo(x + .08, .87, z - a, .05, .05, .05, .04, '#ffffff'); K.lo(x - .1, .85, z - a + .1, .09, .015, .09, .012, '#c98f55'); for (const s of [-1, 1]) { K.lo(x, .34, z - a + s * .52, .15, .03, .15, .025, '#c23b32'); K.lo(x, .58, z - a + s * .66, .15, .22, .025, .02, '#c23b32'); K.lo(x, .16, z - a + s * .52, .1, .16, .1, .02, '#3a3a40'); } if (!a) { K.tube(x, 1.55, z, .025, .025, .8, '#e6e0d4'); K.tube(x, 2.2, z, .92, .05, .19, c); } } };
const post = (K, x, z) => { K.home(); K.lo(x, .62, z, .2, .34, .16, .05, '#f7c325'); K.lo(x, 1.0, z, .22, .05, .18, .04, '#f7c325'); K.lo(x, .74, z + .17, .13, .02, .01, .008, '#2b2b30'); K.lo(x, .2, z, .05, .22, .05, .03, '#3a3a40'); };
/* in short parts, because the world is bent and a long box would stay straight */
function kerbs(K, hk) { K.home(); const n = 7, h = LEN / n / 2; for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const z = -(i * 2 + 1) * h; K.lo(s * 3.4, .07, z, .09, .09, h + .01, .02, hk ? '#6d668c' : '#efe6d4'); K.lo(s * 4.4, .05, z, .95, .07, h + .01, .02, hk ? '#4d4768' : '#dccfb4'); } }
/* a cathedral with a tiled roof, seen across a square */
function cathedral(K, side) {
  const x = side * 13, z = -14, s = '#d9cdb8', d = '#b9ab95'; K.home(); K.lo(x + side * 3, 4.5, z - 2, 3.6, 4.5, 7, .1, s); for (let i = 0; i < 7; i++) for (let j = 0; j < 8; j++) K.lo(x + side * 3 - side * (3.5 - i * .52), 9.2 + i * .72, z - 8.4 + j * 1.75, .3, .44, .88, .03, ['#2f7d5a', '#f2c14a', '#f7f1e2', '#1f5a48'][Math.abs(i - Math.abs(j % 4 - 2) * 1) % 4], { rz: side * -.62 });
  K.lo(x, 5.5, z + 6.4, 2.1, 5.5, 2.1, .1, s); for (const a of [-1, 1]) for (const b of [-1, 1]) { K.lo(x + a * 1.9, 6.4, z + 6.4 + b * 1.9, .4, 6.4, .4, .08, d); K.tube(x + a * 1.9, 13.9, z + 6.4 + b * 1.9, .42, .03, 1.2, s); } K.lo(x, 13.4, z + 6.4, 1.5, 2.6, 1.5, .1, s); K.tube(x, 19.6, z + 6.4, 1.6, .06, 4, s); K.tube(x, 24, z + 6.4, .06, .03, .6, '#e8c15a', { gloss: .8 }); for (const y of [15.6, 17.4, 19.2]) K.ring(x, y, z + 6.4, 1.75 - (y - 15.6) * .3, .12, d, { rx: PI / 2 });
  for (const y of [3.4, 7.6, 12.4]) K.lo(x - side * 1.05 * (y > 12 ? 1.45 : 2.05), y, z + 6.4, .06, 1.3, .5, .05, '#5b6f86', { gloss: .8 }); for (let i = 0; i < 5; i++) { K.lo(x - side * .62, 3.6, z + 2.6 - i * 2.5, .06, 1.7, .45, .05, '#5b6f86', { gloss: .8 }); K.lo(x - side * .8, 3.6, z + 1.35 - i * 2.5, .5, 3.6, .22, .06, d); }
}
/* the big wheel behind the trees */
function wheel(K, side) {
  const x = side * 15, z = -15, y = 10.6, R = 8.6, c = '#c9c2b8'; for (const s of [-1, 1]) { K.home(); K.ring(x, y, z + s * .8, R, .1, c); K.ring(x, y, z + s * .8, R * .8, .06, c); for (let i = 0; i < 12; i++) { const a = i * PI / 6; K.lo(x + Math.cos(a) * R * .5, y + Math.sin(a) * R * .5, z + s * .8, .035, R * .5, .035, .02, c, { rz: a - PI / 2 }); } K.bar(x - 4.6, 0, z + s * 2.2, x, y, z + s * 1.1, .2, '#a49a90'); K.bar(x + 4.6, 0, z + s * 2.2, x, y, z + s * 1.1, .2, '#a49a90'); }
  K.home(); K.tube(x, y, z, .5, .5, 1.4, '#8f867c', { rx: PI / 2 }); for (let i = 0; i < 12; i++) { const a = i * PI / 6 + .26, q = x + Math.cos(a) * R, h = y + Math.sin(a) * R; K.lo(q, h - .55, z, .62, .55, .72, .1, '#d8443a', { gloss: .4 }); K.lo(q, h - .5, z, .64, .2, .6, .05, '#fff2d0', { glow: .35 }); K.lo(q, h - .02, z, .66, .08, .76, .05, '#fff8ea'); }
}
function viennaPiece(G, i, lit) {
  const S = lit ? DUSK : LEAF; return G.piece([8, 14, 1050, 120, 30], LEN, () => {
    const K = kit(G), slots = []; K.seed(101 + i * 37); kerbs(K);
    const row = (side, widths, from = 0) => { let z = -from; widths.forEach((w, j) => { if (w > 0) house(K, side, z - w / 2, w, 2 + (i + j + (side > 0 ? 1 : 0)) % 2, lit, slots, i * 3 + j * 2 + (side > 0 ? 1 : 0)); z -= Math.abs(w); }); };
    if (i === 3) { row(-1, [6.4, -15.2, 6.4]); row(1, [7.2, 6.6, 7.4, 6.8]); cathedral(K, -1); for (const [x, z] of [[-6.4, -9], [-6.6, -19]]) tree(K, x, z, 1.15, S); cafe(K, -4.5, -11); K.home(); K.tube(-7.6, .3, -14, 1.1, 1.0, .3, '#b9ab95'); K.tube(-7.6, .7, -14, .9, .9, .02, '#5fb0d0', { c: .01, gloss: .9 }); K.tube(-7.6, 1.2, -14, .16, .1, .8, '#b9ab95'); K.tube(-7.6, 1.7, -14, .5, .1, .1, '#b9ab95'); }
    else if (i === 4) { row(-1, [7.2, 6.4, 7.6, 6.8]); row(1, [6.2, -15.6, 6.2]); wheel(K, 1); for (let n = 0; n < 4; n++) tree(K, 6.6 + (n % 2) * 1.2, -8 - n * 4, 1.2, S); for (let n = 0; n < 5; n++) bush(K, 5.9, -7 - n * 3.3, 1, S); }
    else { row(-1, [[7.4, 6.6, 7.2, 6.8], [6.4, 7.6, 6.8, 7.2], [6.8, 6.2, 8, 7]][i]); row(1, [[6.6, 7.4, 6.6, 7.4], [7.6, 6.4, 7.4, 6.6], [7, 7.6, 6.4, 7]][i]); if (i !== 1) { tree(K, -4.35, -4 - i, .95, S); tree(K, 4.35, -18 + i, .95, S); } if (i === 1) { pillar(K, 4.4, -7); cafe(K, -4.55, -16); } if (i === 0) { cafe(K, 4.55, -8); post(K, -4.3, -13); } if (i === 2) pillar(K, -4.4, -15); }
    lamp(K, -3.75, -9.5, lit); lamp(K, 3.75, -23, lit); return { slots };
  });
}

/* ---------- Hong Kong ---------- */
const TOWER = ['#4a4f7c', '#5a4a78', '#3f5a7a', '#6a4a6a', '#45486e'], TUBE = ['#ff3d72', '#2fd0ff', '#ffb02e', '#46f08a', '#c86bff'];
function tower(K, side, z, w, h, seed) {
  K.at(side * (EDGE + .2), 0, z, side < 0 ? PI / 2 : -PI / 2); const c = TOWER[seed % 5], n = Math.max(3, Math.round(w / .95)); K.lo(0, h / 2, -2, w / 2 - .03, h / 2, 2, .06, c); K.lo(0, h + .15, -2, w / 2 + .05, .16, 2.05, .06, '#2b2c4c');
  const rows = Math.min(9, (h - 3.2) / 1.25 | 0); for (let f = 0; f < rows; f++) { const y = 3.6 + f * 1.25; for (let i = 0; i < n; i++) if (K.rnd() < .78) { const q = K.rnd(), on = q < .55; K.lo((i - (n - 1) / 2) * (w / n), y, .02, .31, .36, .04, .02, on ? K.pick(['#ffe2a0', '#ffd27a', '#cfefff', '#ffc7a0']) : '#23264a', { gloss: .8, glow: on ? .62 : 0 }); if (q > .8 && f < 5) K.lo((i - (n - 1) / 2) * (w / n) + .1, y - .5, .15, .2, .13, .13, .03, '#9a9cb8'); } if (f % 2) K.lo(0, y - .62, .05, w / 2, .05, .1, .03, '#34365c'); }
  for (const s of [-1, 1]) if ((seed + (s > 0 ? 1 : 0)) % 2) K.lo(s * (w / 2 - .06), h * .5 + 1.2, .06, .05, h * .5 - 1.4, .05, .04, TUBE[(seed + 2) % 5], { glow: .9 });
  /* bright shops below */
  K.lo(0, 1.25, .02, w / 2 - .12, 1.1, .06, .03, K.pick(['#ffcf8a', '#ffb98a', '#bfe6ff', '#ffd9a0']), { glow: .42 }); for (let i = 0; i < 4; i++) { const a = (i - 1.5) * w * .22; K.lo(a, .72, .12, .3, .6, .1, .04, K.pick(['#7a3a52', '#3a4f7a', '#6a4a2a', '#2f5a5a'])); K.lo(a, 1.5, .1, .28, .1, .05, .03, K.pick(['#ff7a4a', '#5fd0ff', '#ffd76a', '#ff6fa8']), { glow: .5 }); } K.lo(0, 2.5, .3, w / 2 - .05, .26, .34, .05, TUBE[seed % 5], { glow: .35 }); K.pic(0, 2.5, .66, 1.9, .5, UV['w' + (8 + seed % 4)], { glow: .9 });
}
/* signs without a word, for the look: they hang over the street from the houses */
const blank = (K, side, z, y, h, c) => { K.home(); K.bar(side * EDGE, y + h * .7, z, side * 3.6, y + h * .7, z, .035, '#8d8fb0'); K.lo(side * 4.0, y, z, .42, h, .08, .05, '#1b1c3a'); K.lo(side * 4.0, y, z + .09, .36, h - .07, .02, .02, c, { glow: .5 }); for (let i = 0; i < h / .42; i++) K.lo(side * 4.0, y - h + .3 + i * .8, z + .12, .22, .05, .01, .01, '#ffffff', { glow: 1 }); };
function hongkongPiece(G, i) {
  return G.piece([8, 14, 1050, 90, 30], LEN, () => {
    const K = kit(G), slots = []; K.seed(211 + i * 53); kerbs(K, true); let k = i * 4;
    for (const side of [-1, 1]) { let z = 0; for (const w of [[7, 6.4, 7.4, 7.2], [6.2, 7.8, 6.8, 7.2], [7.4, 7, 6.2, 7.4], [6.6, 7.4, 7, 7]][(i + (side > 0 ? 2 : 0)) % 4]) { if (i === 3 && side > 0 && z < -6 && z > -21) { z -= w; k++; continue; } tower(K, side, z - w / 2, w, 12 + (k * 7) % 13, k); z -= w; k++; } }
    for (const [side, z, y, h, c] of [[-1, -5, 7.2, 1.3, 1], [1, -11, 7.8, 1.6, 0], [-1, -19, 8.2, 1.2, 3], [1, -25, 7.0, 1.2, 2]]) if (!(i === 3 && side > 0)) blank(K, side, z - i, y, h, TUBE[(c + i) % 5]);
    if (i === 3) { /* the harbour: water lights, a boat with red sails, the other shore */ K.home(); for (let n = 0; n < 9; n++) { const h = 6 + (n * 5) % 11; K.lo(40 + (n % 3) * 5, h / 2, 2 - n * 4.4, 1.6, h / 2, 1.5, .1, '#3a3c70'); for (let q = 0; q < 4; q++) K.lo(38.3 + (n % 3) * 5, 2 + q * h * .2, 2 - n * 4.4 + (q % 2) * .6, .05, .16, .5, .03, TUBE[(n + q) % 5], { glow: .9 }); }
      K.at(15, 0, -14, .5, 1.5); K.lo(0, .5, 0, .8, .42, 2.3, .2, '#6b3a26'); K.lo(0, .95, -1.9, .7, .3, .5, .1, '#7f4a30'); for (const [z, h] of [[-.9, 2.6], [.7, 2.1]]) { K.tube(0, 1 + h, z, .06, .05, h, '#4a2a1c'); for (let q = 0; q < 5; q++) K.lo(.1, 1.7 + q * h * .32, z + .1, .05, h * .15, .95 - Math.abs(q - 1.6) * .16, .04, q % 2 ? '#e0402f' : '#c8321f', { glow: .12 }); } K.home(); for (let n = 0; n < 6; n++) { K.tube(5.6, .5, -8 - n * 2.4, .06, .06, .5, '#8d8fb0'); } K.lo(5.6, 1.0, -14, .06, .05, 6.6, .03, '#c7c9e6'); }
    /* wires with lanterns */
    for (const z of [-8, -21]) { K.home(); for (let n = 0; n < 7; n++) { const x = -3.6 + n * 1.2, y = 9.4 - Math.cos((n - 3) / 3 * 1.4) * .7; K.lo(x, y, z, .17, .21, .17, .15, '#ff4a3a', { glow: .7 }); K.lo(x, y - .3, z, .02, .12, .02, .015, '#ffcf4a', { glow: .6 }); if (n) K.bar(x - 1.2, 9.7 - Math.cos((n - 4) / 3 * 1.4) * .7, z, x, y + .3, z, .012, '#8d8fb0'); } }
    return { slots };
  });
}

/* ---------- both together ---------- */
const kept = {};
/* the pieces are kept, so that a second visit starts at once */
export function buildCity(G, kind) {
  G.clearStill(); street(G, kind === 'hk' ? 'hk' : 'wien'); const key = kind; if (!kept[key] || kept[key].G !== G) kept[key] = { G, list: kind === 'hk' ? [0, 1, 2, 3].map(i => hongkongPiece(G, i)) : [0, 1, 2, 3, 4].map(i => viennaPiece(G, i, kind === 'evening')) };
  const list = kept[key].list, S = { name: kind, env: kind === 'hk' ? NEON : kind === 'evening' ? EVENING : MORNING }; G.env = S.env;
  const row = []; let turn = 0; const next = () => { const o = list.length - 1; let i = turn % 7 === 3 ? o : turn % 7 === 5 && kind !== 'hk' ? o - 1 : [0, 1, 2, 1, 0, 2, 1][turn % 7]; turn++; return list[i]; };
  return { S, list,
    /* keeps enough street in front of z; calls back for every new piece */
    roll(z, ahead = 5, fresh) { while (row.length && row[0].z - LEN > z + 14) row.shift(); while (!row.length || row[row.length - 1].z - LEN > z - LEN * ahead) { const at = row.length ? row[row.length - 1].z - LEN : z + 14, p = { ...next(), x: 0, y: 0, z: at }; row.push(p); fresh && fresh(p); } G.sets = row; G.mid = [0, z - 30]; }, row };
}
