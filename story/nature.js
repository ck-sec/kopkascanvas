/* The world outside: trees, buildings, tools and animals, all put together from rounded shapes. */
import { BOX, MID, LOW, CYL, RING, ident, place, rgb } from './gl.js';
const ID = ident(), M = ident(), P = ident(), Q = ident(), PI = Math.PI;
const col = c => typeof c === 'string' ? rgb(c) : c;

/* A small set of building blocks. still = drawn once and kept, otherwise built again for every picture. */
export function kit(G, still = true) {
  let p = ID, seed = 11;
  const K = {
    G, rnd: () => (seed = seed * 16807 % 2147483647) / 2147483647, seed(n) { seed = n; },
    pick: a => a[K.rnd() * a.length | 0],
    /* everything after this is placed inside a group */
    at(x, y, z, ry = 0, s = 1, rx = 0, rz = 0, sq = 0) { place(P, ID, x, y, z, rx, ry, rz, s * (1 + sq * .5), s * (1 - sq), s * (1 + sq * .5)); p = P; return K; },
    in(x, y, z, rx = 0, ry = 0, rz = 0) { place(Q, P, x, y, z, rx, ry, rz); p = Q; return K; },
    up() { p = P; return K; }, home() { p = ID; return K; },
    add(k, x, y, z, a, b, c, r, colour, o = 0) { G.add(k, place(M, p, x, y, z, o.rx || 0, o.ry || 0, o.rz || 0, o.sx || 1, 1, o.sz || 1), a, b, c, r, col(colour), o.gloss ?? .1, o.glow || 0, o.skin || 0, still, o.ph || 0, o.sp || 0); return K; },
    box: (x, y, z, a, b, c, r, colour, o) => K.add(MID, x, y, z, a, b, c, r, colour, o),
    big: (x, y, z, a, b, c, r, colour, o) => K.add(BOX, x, y, z, a, b, c, r, colour, o),
    lo: (x, y, z, a, b, c, r, colour, o) => K.add(LOW, x, y, z, a, b, c, r, colour, o),
    /* an egg: a ball with three different radii */
    egg(x, y, z, a, b, c, colour, o = 0) { G.add(o.fine ? BOX : LOW, place(M, p, x, y, z, o.rx || 0, o.ry || 0, o.rz || 0, a, b, c), 1, 1, 1, 1, col(colour), o.gloss ?? .1, o.glow || 0, 0, still, o.ph || 0, (o.sp || 0)); return K; },
    ball: (x, y, z, r, colour, o) => K.add(r > .5 ? BOX : r > .16 ? MID : LOW, x, y, z, r, r, r, r, colour, o),
    /* cone or tube: radius at the bottom, radius at the top, half the height */
    tube: (x, y, z, r1, r2, h, colour, o = 0) => K.add(CYL, x, y, z, r1, r2, h, o.c ?? .04, colour, o),
    ring: (x, y, z, r, t, colour, o) => K.add(RING, x, y, z, r, t, 0, 0, colour, o),
    /* a round bar from one point to another */
    bar(x, y, z, a, b, c, r, colour, o = 0) { const u = a - x, v = b - y, w = c - z, l = Math.hypot(u, v, w) || .001; G.add(LOW, place(M, p, (x + a) / 2, (y + b) / 2, (z + c) / 2, Math.acos(v / l), Math.atan2(u, w)), r, l / 2 + r * .6, r, r, col(colour), o.gloss ?? .3, o.glow || 0, 0, still, 0, 0); return K; },
    /* a picture from the texture, w wide and h high */
    pic(x, y, z, w, h, uv, o = 0) { G.pic(place(M, p, x, y, z, o.rx || 0, o.ry || 0, o.rz || 0), w, h, uv, o.glow || 0, null, still); return K; }
  };
  return K;
}

/* ---------- plants and stones ---------- */
export function pine(K, x, z, s, S) {
  const g = K.pick(S.pine), o = { sp: -.9, ph: x + z }, d = K.rnd() * .1; K.home();
  K.tube(x, .35 * s, z, .16 * s, .12 * s, .4 * s, '#6b4630');
  for (let i = 0; i < 4; i++) { const y = (.95 + i * .68) * s, r = (.98 - i * .22 + d) * s; K.tube(x, y, z, r, r * .12, .5 * s, g, { ...o, c: .07 * s }); if (S.snow) K.tube(x, y + .13 * s, z, r * .8, r * .1, .39 * s, '#eaf2fb', { ...o, c: .07 * s }); }
}
export function tree(K, x, z, s, S) {
  K.home(); const o = { sp: -1.1, ph: x * 2 + z }; K.tube(x, .7 * s, z, .15 * s, .09 * s, .75 * s, '#7a563c');
  if (S.bare) { for (const [a, b, l] of [[.5, 1.5, .5], [-.55, 1.35, .45], [.2, 1.8, .4]]) K.lo(x + a * .4 * s, b * s, z, .035 * s, l * s, .035 * s, .03 * s, '#7a563c', { rz: -a }); K.ball(x, 1.95 * s, z, .3 * s, '#eef4fb'); return; }
  for (const [a, b, c, r] of [[0, 1.95, 0, .72], [-.48, 1.6, .18, .5], [.5, 1.65, .1, .52], [.08, 1.55, .45, .46]]) K.ball(x + a * s, b * s, z + c * s, r * s, K.pick(S.leaf), o);
}
export function bush(K, x, z, s, S) { K.home(); for (const [a, c, r] of [[0, 0, .36], [.3, .08, .27], [-.3, .05, .28]]) K.ball(x + a * s, r * .72 * s, z + c * s, r * s, S.snow ? '#e4edf7' : K.pick(S.leaf), { sp: -1.4, ph: x }); }
export function rock(K, x, z, s, c = '#9aa3a8') { K.home(); K.box(x, .16 * s, z, .34 * s, .24 * s, .28 * s, .15 * s, c, { ry: K.rnd() * 3, rz: .2, gloss: .15 }); if (K.rnd() < .6) K.lo(x + .36 * s, .08 * s, z + .12 * s, .16 * s, .13 * s, .15 * s, .09 * s, c, { ry: 1 }); }
export function tuft(K, x, z, c, s = 1) { K.home(); for (let i = 0; i < 3; i++) K.lo(x + (i - 1) * .05 * s, .09 * s, z + K.rnd() * .06, .016 * s, (.1 + K.rnd() * .06) * s, .016 * s, .012 * s, c, { rz: (1 - i) * .28, sp: -2.2, ph: x * 3 }); }
export function flower(K, x, z, c) { K.home(); K.lo(x, .1, z, .012, .1, .012, .01, '#4f8a3a', { sp: -2, ph: x }); K.lo(x, .22, z, .055, .045, .055, .04, c, { sp: -2, ph: x }); K.lo(x, .255, z, .024, .02, .024, .018, '#ffe08a', { sp: -2, ph: x }); }
export function fence(K, x0, z0, x1, z1, c = '#c9a883') {
  K.home(); const l = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(l / 1.15)), a = Math.atan2(x1 - x0, z1 - z0);
  for (let i = 0; i <= n; i++) K.lo(x0 + (x1 - x0) * i / n, .36, z0 + (z1 - z0) * i / n, .06, .4, .06, .04, c);
  for (const y of [.3, .57]) K.lo((x0 + x1) / 2, y, (z0 + z1) / 2, .028, .05, l / 2, .025, c, { ry: a });
}
export function mountain(K, x, z, r, h, c, cap) { K.home(); K.tube(x, h * .5 - .3, z, r, r * .05, h * .5, c, { c: .3 }); K.tube(x, h * .815, z, r * .36, r * .045, h * .205, cap, { c: .25 }); K.tube(x + r * .42, h * .3 - .3, z + r * .2, r * .62, r * .05, h * .33, c, { c: .3 }); K.tube(x + r * .42, h * .56, z + r * .2, r * .22, r * .04, h * .12, cap, { c: .2 }); K.tube(x - r * .5, h * .24 - .3, z + r * .1, r * .6, r * .06, h * .27, c, { c: .3 }); }

/* ---------- buildings ---------- */
export function barn(K, x, z, S, ry = 0) {
  K.at(x, 0, z, ry); const w = 2.35, d = 2.1, h = 1.15, c = S.barn, t = '#f4efe6', roof = S.snow ? '#eaf2fb' : '#5d6570';
  K.box(0, .12, 0, w + .06, .16, d + .06, .04, '#8d8a86'); K.big(0, h + .1, 0, w, h, d, .05, c);
  /* the wall under the roof, narrower towards the top */
  for (let i = 0; i < 9; i++) { const y = i / 8, a = y < .45 ? .97 - y * .66 : .67 * (1 - (y - .45) / .55); K.lo(0, h * 2 + .1 + y * 1.5, 0, w * a, .11, d - .02, .02, c); }
  for (const s of [-1, 1]) {
    K.box(s * (w - .3), h * 2 + .5, 0, .06, .53, d + .24, .05, roof, { rz: s * .72 }); K.box(s * .84, h * 2 + 1.3, 0, .06, 1.0, d + .24, .05, roof, { rz: s * 1.1 });
    K.lo(s * (w - .3), h * 2 + .5, d + .2, .1, .55, .05, .03, t, { rz: s * .72 }); K.lo(s * .84, h * 2 + 1.3, d + .2, .1, 1.0, .05, .03, t, { rz: s * 1.1 });
    K.lo(s * (w - .06), h + .1, d + .02, .08, h, .05, .03, t); K.lo(s * 1.62, 1.25, d + .02, .26, .3, .03, .02, '#fff2c4', { glow: S.glow || 0 }); for (const [a, b] of [[.3, .035], [.035, .34]]) K.lo(s * 1.62, 1.25, d + .05, a, b, .02, .01, t);
  }
  for (let i = -4; i <= 4; i++) if (Math.abs(i) > 2) K.lo(i * .5, h + .1, d + .005, .012, h - .1, .012, .005, S.barnDark);
  /* door */
  K.lo(0, .92, d + .03, .98, .98, .04, .02, t); K.lo(0, .9, d + .06, .88, .9, .03, .02, c); K.lo(0, .9, d + .09, .04, .9, .02, .01, t);
  for (const s of [-1, 1]) for (const r of [.72, -.72]) K.lo(s * .45, .9, d + .09, .04, .92, .02, .01, t, { rz: r * .62 });
  K.lo(0, 2.95, d + .02, .42, .42, .04, .03, t); K.lo(0, 2.95, d + .05, .33, .33, .04, .02, S.glow ? '#ffd88a' : '#3c2a20', { glow: S.glow || 0 });
}
export function cabin(K, x, z, S, ry = 0) {
  K.at(x, 0, z, ry); const w = 1.95, d = 1.45, roof = S.snow ? '#eaf2fb' : '#3f7564';
  for (let i = 0; i < 7; i++) { const y = .2 + i * .27, c = i % 2 ? '#a8744a' : '#b58053'; K.box(0, y, d, w + .16, .14, .13, .12, c); K.box(0, y, -d, w + .16, .14, .13, .12, c); K.box(-w, y, 0, .13, .14, d + .14, .12, c); K.box(w, y, 0, .13, .14, d + .14, .12, c); }
  for (let i = 0; i < 6; i++) for (const e of [-1, 1]) K.lo(0, 2.05 + i * .19, e * (d - .05), (w - .06) * (1 - i / 6), .11, .1, .05, '#a8744a');
  for (const s of [-1, 1]) K.box(s * 1.08, 2.62, .12, 1.42, .08, d + .55, .06, roof, { rz: -s * .56 }); K.box(0, 3.4, .12, .12, .09, d + .58, .06, S.snow ? '#fff' : '#33604f');
  K.lo(-.75, .82, d + .13, .4, .72, .05, .03, '#5b3a26'); K.lo(-.75, .82, d + .16, .33, .65, .04, .03, '#8a3b2c'); K.ball(-.52, .8, d + .22, .04, '#e8c15a', { gloss: .8 });
  K.lo(.75, 1.1, d + .13, .5, .42, .05, .03, '#f4efe6'); K.lo(.75, 1.1, d + .16, .42, .34, .04, .02, '#ffdf94', { glow: S.glow || .25 }); K.lo(.75, 1.1, d + .2, .03, .36, .02, .01, '#f4efe6'); K.lo(.75, 1.1, d + .2, .44, .03, .02, .01, '#f4efe6');
  K.box(.75, .62, d + .28, .52, .09, .12, .05, '#7a4b30'); if (!S.snow) for (let i = 0; i < 5; i++) K.ball(.35 + i * .2, .78, d + .3, .08, ['#ff6b6b', '#ffd166', '#ff9ecd'][i % 3]);
  K.box(1.15, 3.15, -.5, .22, .62, .22, .04, '#8d8a86'); K.box(1.15, 3.78, -.5, .27, .06, .27, .03, S.snow ? '#fff' : '#77736f'); K.box(-.75, .08, d + .5, .62, .08, .32, .04, '#9b7350');
}
export function truck(K, x, z, ry, S) {
  K.at(x, 0, z, ry); const c = '#5fb0b7', w = '#f4efe6', k = '#22242a';
  K.big(0, .62, -.15, .74, .26, 1.75, .12, c, { gloss: .5 }); K.big(0, .78, .98, .62, .26, .72, .2, c, { gloss: .5 }); K.big(0, 1.14, .02, .68, .44, .58, .2, c, { gloss: .5 }); K.box(0, 1.2, .1, .6, .24, .55, .12, '#223b4a', { gloss: .9 }); K.box(0, 1.2, .02, .71, .24, .38, .1, '#223b4a', { gloss: .9 }); K.box(0, 1.52, 0, .62, .07, .5, .06, w);
  for (const s of [-1, 1]) { K.box(s * .7, .95, -1.15, .06, .16, .72, .05, c, { gloss: .5 }); for (const b of [.95, -1.1]) { K.tube(s * .72, .34, b, .34, .34, .13, k, { rz: PI / 2, c: .07 }); K.tube(s * .84, .34, b, .17, .17, .04, w, { rz: PI / 2, c: .02 }); K.big(s * .7, .56, b, .17, .2, .44, .16, c, { gloss: .5 }); } K.ball(s * .43, .8, 1.68, .12, '#fff6d0', { gloss: .9, glow: .3 }); }
  K.box(0, .95, -1.86, .7, .16, .05, .04, c, { gloss: .5 }); K.box(0, .72, 1.7, .26, .13, .05, .03, w, { gloss: .8 }); K.box(0, .42, 1.76, .72, .07, .07, .05, w, { gloss: .8 }); K.box(0, .42, -1.9, .72, .07, .07, .05, w, { gloss: .8 });
  if (S.snow) { K.box(0, 1.6, 0, .6, .08, .48, .07, '#fff'); K.box(0, 1.06, 1, .55, .06, .6, .06, '#fff'); } else for (const [a, b] of [[-.3, -1.4], [.25, -1.2], [-.1, -.85]]) K.box(a, 1.02, b, .3, .18, .22, .08, '#dcbb62', { ry: a });
}
export function sign(K, x, z, S) { K.at(x, 0, z, -.12); for (const s of [-1, 1]) K.lo(s * .62, .62, 0, .06, .66, .06, .04, '#8a6242'); K.box(0, 1.02, .04, .92, .42, .06, .05, '#caa273'); K.lo(0, 1.02, .1, .8, .31, .02, .02, '#f4e3c3'); for (const [y, w] of [[1.14, .55], [1.0, .62], [.88, .4]]) K.lo(0, y, .125, w, .028, .008, .006, '#5b3a26'); if (S.snow) K.box(0, 1.46, .04, .95, .07, .13, .06, '#fff'); }

/* ---------- things to work with ---------- */
export function stump(K, x, z) { K.home(); K.tube(x, .2, z, .44, .38, .22, '#7a563c'); K.tube(x, .41, z, .35, .35, .02, '#dcb989', { c: .01 }); K.ring(x, .43, z, .2, .012, '#b98f5e', { rx: PI / 2 }); }
export function log(K, x, y, z, l, r, ry, c = '#8a6244') { K.home(); const e = Math.cos(ry) * l, f = Math.sin(ry) * l; K.tube(x, y, z, r, r, l, c, { rz: PI / 2, ry, c: r * .25 }); for (const s of [-1, 1]) K.tube(x + s * e, y, z - s * f, r * .84, r * .84, .02, '#e0be8e', { rz: PI / 2, ry, c: .01 }); }
export function woodpile(K, x, z, S) { for (let j = 0; j < 4; j++) for (let i = 0; i < 6 - (j > 2 ? 2 : 0); i++) { K.home(); const a = x + (i - 2.5 + (j % 2) * .5 - (j > 2 ? -.6 : 0)) * .34, r = .16 + K.rnd() * .02; K.tube(a, .17 + j * .29, z, r, r, .42, K.pick(['#7f5a3e', '#8d6647', '#775238']), { rx: PI / 2, c: .04 }); K.tube(a, .17 + j * .29, z + .42, r * .84, r * .84, .015, K.pick(['#e6c597', '#dab483']), { rx: PI / 2, c: .01 }); } K.home(); for (const s of [-1, 1]) K.lo(x + s * 1.22, .62, z, .05, .66, .05, .03, '#6b4630'); if (S.snow) K.box(x, 1.24, z, .95, .08, .42, .07, '#fff'); }
export function pump(K, x, z) { K.home(); K.tube(x, .06, z, .42, .42, .07, '#9b9893'); K.tube(x, .62, z, .13, .11, .56, '#c8402f', { gloss: .5 }); K.tube(x, 1.2, z, .17, .15, .08, '#c8402f', { gloss: .5 }); K.tube(x, .92, z + .24, .055, .05, .17, '#c8402f', { rx: PI / 2 - .25, gloss: .5 }); K.tube(x, 1.33, z, .05, .03, .08, '#c8402f', { gloss: .5 }); }
export function bales(K, x, z, S) { for (const [a, y, b, r] of [[0, .5, 0, .3], [1.15, .5, .12, -.2], [.55, 1.38, .05, .1]]) { K.home(); K.tube(x + a, y, z + b, .5, .5, .42, '#dcb95c', { rx: PI / 2, ry: r, c: .08 }); K.ring(x + a + Math.sin(r) * .42, y, z + b + .425, .3, .018, '#c29d45', { ry: r }); K.ring(x + a + Math.sin(r) * .42, y, z + b + .425, .14, .018, '#c29d45', { ry: r }); if (S.snow && y > 1) K.box(x + a, y + .47, z + b, .34, .07, .4, .06, '#fff'); } }
export function pumpkin(K, x, z, s = 1) { K.home(); for (const a of [0, .95, 1.9]) K.box(x, .2 * s, z, .3 * s, .2 * s, .19 * s, .17 * s, '#f08a2c', { ry: a, gloss: .3 }); K.lo(x, .43 * s, z, .035 * s, .07 * s, .035 * s, .03 * s, '#5f7a35', { rz: .3 }); }
export function cabbage(K, x, z) { K.home(); K.ball(x, .16, z, .2, '#9fce6a'); for (let i = 0; i < 5; i++) { const a = i * 1.257; K.lo(x + Math.cos(a) * .19, .12, z + Math.sin(a) * .19, .14, .035, .11, .03, '#6fae52', { ry: -a, rz: .7 }); } }
export function canoe(K, x, y, z, ry) { K.at(x, y, z, ry); const c = '#d6402f'; K.big(0, .12, 0, .36, .17, 1.35, .16, c, { gloss: .5 }); for (const s of [-1, 1]) K.box(0, .22, s * 1.42, .13, .2, .3, .12, c, { rx: s * .5, gloss: .5 }); K.box(0, .24, 0, .27, .07, 1.2, .06, '#e8cfa4'); for (const b of [-.6, .5]) K.lo(0, .3, b, .3, .025, .09, .02, '#8a6242'); }
export function pier(K, x, z, l, S) { K.home(); for (let i = 0; i < l / .34; i++) K.lo(x, .2, z - i * .34, .62, .045, .15, .03, i % 3 ? '#b98f63' : '#a87f55'); for (let i = 0; i <= l / 1.3; i++) for (const s of [-1, 1]) K.tube(x + s * .62, .08, z - i * 1.3, .07, .07, .42, '#7a563c'); if (S.snow) K.box(x, .26, z - l + .5, .5, .03, .4, .03, '#fff'); }
export function tent(K, x, z, ry) { K.at(x, 0, z, ry); for (const s of [-1, 1]) K.box(s * .52, .74, 0, .05, .95, 1.1, .05, s < 0 ? '#f0a13a' : '#e68a26', { rz: s * .62 }); for (let i = 0; i < 6; i++) K.lo(0, .16 + i * .22, -1, .95 * (1 - i / 6.6), .12, .04, .03, '#d97d1f'); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) K.lo(s * (.62 - i * .1), .16 + i * .22, 1.02, .3 * (1 - i / 7.4), .12, .04, .03, '#e9942f'); K.lo(0, 1.5, 0, .05, .05, 1.16, .04, '#fff2d8'); }

/* ---------- animals, drawn again for every picture ---------- */
const INK = '#17171c';
export function chicken(K, a, t) {
  const run = a.run || 0, s = a.s || 1, bob = Math.abs(Math.sin(t * 16)) * .05 * run, f = a.flap ?? run; K.at(a.x, (a.y || 0) + bob, a.z, a.yaw, s, a.tip || 0, a.roll || 0); const w = a.c || '#fbf6ea', w2 = a.c2 || '#e9dfc8';
  for (const d of [-1, 1]) { const g = Math.sin(t * 16 + (d > 0 ? PI : 0)) * .13 * run; K.lo(d * .08, .1, g * .6, .018, .1, .018, .015, '#f0a030', { rx: -g * 3 }); K.lo(d * .08, .015, g + .03, .045, .014, .06, .012, '#f0a030'); }
  K.add(MID, 0, .32, -.02, .175, .165, .23, .16, w); K.lo(0, .44, -.24, .07, .13, .07, .06, w2, { rx: -.55 }); K.lo(.05, .42, -.24, .05, .11, .05, .045, w, { rx: -.75, rz: -.3 }); K.lo(-.05, .42, -.24, .05, .11, .05, .045, w, { rx: -.75, rz: .3 });
  for (const d of [-1, 1]) K.lo(d * (.17 + .06 * f), .34 + .05 * f, -.02, .035, .1, .15, .03, w2, { rz: d * (.12 + (f ? .8 + Math.sin(t * 34) * .7 : 0) * f), rx: .1 });
  const pk = a.peck || 0; K.in(0, .42 - pk * .2, .15 + pk * .08, pk * 1.1, a.look || 0); K.lo(0, .1, .02, .085, .17, .085, .08, w); if (a.bow) { for (const d of [-1, 1]) K.lo(d * .055, .07, .125, .045, .038, .02, .015, a.bow, { rz: d * .5 }); K.ball(0, .07, .135, .024, a.bow); } K.ball(0, .24, .045, .1, w); if (a.crown) { K.tube(0, .345, .035, .088, .1, .034, '#efb93f', { gloss: .9, c: .01 }); for (let i = 0; i < 6; i++) { const q = i * 1.047, x = Math.sin(q), z = Math.cos(q); K.tube(x * .093, .405, .035 + z * .093, .03, .004, .04, '#efb93f', { gloss: .9, c: .004 }); K.ball(x * .097, .447, .035 + z * .097, .014, '#fff0b8', { gloss: 1 }); K.ball(x * .1, .35, .035 + z * .1, .014, i % 2 ? '#e8344a' : '#38d6c4', { gloss: 1, glow: .2 }); } } K.lo(0, .235, .16, .03, .025, .055, .02, '#f0a030'); K.lo(0, .17, .13, .022, .04, .02, .018, '#e23b35'); if (!a.crown) for (const [b, h] of [[.08, .03], [.03, .045], [-.02, .035]]) K.lo(0, .34, b, .02, h, .026, .018, '#e23b35');
  for (const d of [-1, 1]) K.lo(d * .078, .26, .1, .014, .018, .014, .012, INK, { gloss: .8 }); K.up();
}
export function goose(K, a, t) {
  const r = a.run || 0, f = a.flap || 0, low = a.low || 0; K.at(a.x, (a.y || 0) + Math.abs(Math.sin(t * 15)) * .06 * r, a.z, a.yaw, 1.25, a.tip || 0, a.roll || 0); const w = '#ffffff', g = '#dfe6ee';
  for (const d of [-1, 1]) { const q = Math.sin(t * 15 + (d > 0 ? PI : 0)) * .16 * r; K.lo(d * .1, .1, q * .6, .024, .11, .024, .02, '#f08a24', { rx: -q * 3 }); K.lo(d * .1, .018, q + .05, .07, .016, .08, .014, '#f08a24'); }
  K.add(MID, 0, .36, -.04, .2, .18, .32, .17, w); K.lo(0, .44, -.36, .1, .07, .13, .06, w, { rx: .5 });
  for (const d of [-1, 1]) { const q = .5 + Math.sin(t * 26) * .6; if (f) for (const [n, l, z] of [[0, .3, .06], [1, .24, -.08], [2, .17, -.2]]) K.lo(d * (.18 + l * Math.cos(q) * .8), .44 + l * Math.sin(q) * .8 - n * .015, z, l, .032, .09, .03, n ? g : w, { rz: d * q }); else K.lo(d * .2, .4, -.05, .05, .12, .23, .045, g, { rz: d * .1 }); }
  K.in(0, .44, .2, low * 1.35, a.look || 0); for (let i = 0; i < 4; i++) K.lo(0, .06 + i * .12, .03 + (1 - low) * Math.sin(i * 1.1) * .03, .068, .09, .068, .06, w); K.lo(0, .56, .05, .085, .08, .11, .075, w); K.lo(0, .54, .2, .042, .03, .085, .026, '#f08a24'); if (a.open) K.lo(0, .485, .17, .036, .018, .07, .016, '#d9701a', { rx: .5 });
  for (const d of [-1, 1]) { K.lo(d * .078, .585, .1, .014, .018, .014, .012, INK, { gloss: .8 }); if (r || f) K.lo(d * .07, .62, .1, .03, .009, .012, .008, INK, { rz: d * .5 }); } K.up();
}
export function sheep(K, a, t) {
  K.at(a.x, 0, a.z, a.yaw, a.s || 1); const w = '#f6efe0', k = '#3a3337', e = Math.sin(t * 1.4 + a.x) * .5 + .5; for (const [x, z] of [[-.17, .24], [.17, .24], [-.17, -.26], [.17, -.26]]) K.lo(x, .16, z, .05, .18, .05, .04, k);
  K.add(BOX, 0, .55, 0, .34, .29, .46, .27, w); for (const [x, y, z, r] of [[.2, .74, .2, .2], [-.2, .74, .16, .2], [.2, .72, -.22, .21], [-.2, .74, -.24, .2], [0, .82, 0, .22], [0, .6, -.46, .16], [.28, .52, 0, .18], [-.28, .52, 0, .18]]) K.ball(x, y, z, r, w);
  K.in(0, .7 - e * .22, .46, .35 + e * .5); K.lo(0, .04, .14, .13, .14, .18, .11, k); K.ball(0, .17, .02, .13, w); for (const d of [-1, 1]) { K.lo(d * .17, .08, .06, .08, .03, .045, .025, k, { rz: -d * .4 }); K.lo(d * .085, .09, .27, .026, .03, .02, .018, '#fff'); K.lo(d * .085, .088, .285, .012, .016, .012, .01, INK); } K.up();
}
/* the moose: s = size, dip = how far the head is down, walk = steps */
export function moose(K, a) {
  const c = '#6b4a36', d2 = '#553828', l = '#a48a72', w = a.walk || 0, p = a.step || 0; K.at(a.x, a.y || 0, a.z, a.yaw, a.s || 1, 0, a.roll || 0);
  for (const [x, z, h] of [[-.22, .5, 0], [.22, .5, PI], [-.22, -.52, PI], [.22, -.52, 0]]) { const q = Math.sin(p + h) * .3 * w; K.lo(x, .92, z + q * .3, .1, .4, .12, .09, d2, { rx: -q }); K.lo(x, .34, z + q * .9, .065, .36, .07, .055, l, { rx: -q * .6 }); K.lo(x, .05, z + q * 1.25 + .02, .085, .06, .11, .045, '#2c211c'); }
  K.add(BOX, 0, 1.42, -.02, .33, .36, .78, .3, c); K.add(BOX, 0, 1.68, .36, .27, .28, .4, .25, d2); K.lo(0, 1.5, -.82, .06, .11, .05, .04, d2);
  const dip = a.dip || 0; K.in(0, 1.72, .66, .32 + dip * .95, a.look || 0); K.add(MID, 0, .06, .2, .19, .22, .36, .18, c); K.add(MID, 0, .12, .62, .16, .17, .26, .14, c); K.add(MID, 0, .02, .92 + (a.sniff || 0) * .04, .155, .155, .2, .14, '#7d5a44'); K.lo(0, -.18, .4, .05, .17, .06, .045, d2);
  for (const d of [-1, 1]) { K.lo(d * .075, .06, 1.1, .035, .028, .02, .018, '#33221a'); K.lo(d * .17, .22, .6, .036, .045, .04, .032, INK, { gloss: .9 }); K.lo(d * .185, .235, .625, .012, .012, .012, .01, '#fff'); K.lo(d * .24, .3, .34, .13, .045, .07, .04, c, { rz: d * .5 }); K.lo(d * .3, .5, .42, .18, .04, .045, .035, '#e3cfa6', { rz: d * .55 }); K.lo(d * .72, .78, .4, .3, .05, .22, .045, '#e3cfa6', { rz: d * .42 }); for (let i = 0; i < 4; i++) K.lo(d * (.6 + i * .13), .96 + i * .04, .52 - i * .1, .03, .14, .03, .025, '#e3cfa6', { rz: -d * (.05 + i * .1), rx: .25 }); K.lo(d * .5, .68, .62, .03, .13, .03, .025, '#e3cfa6', { rx: .8 }); }
  if (a.blink) for (const d of [-1, 1]) K.lo(d * .178, .225, .6, .036, .05, .045, .032, c); K.up();
}

/* a camp fire: flames, glow and sparks. k = how big it burns */
export function fire(K, x, z, t, k = 1) {
  const G = K.G; K.home(); for (let i = 0; i < 7; i++) { const a = i * .9, w = Math.sin(t * (7 + i) + i * 2.1), h = (.34 + .13 * w - (i % 3) * .05) * k, r = i === 0 ? 0 : .13; K.tube(x + Math.cos(a) * r, .1 + h, z + Math.sin(a) * r, (.15 - (i % 3) * .02) * k, .012, h, ['#ffd95e', '#ff9a2e', '#ff6a1f'][i % 3], { glow: .8, rz: w * .12, c: .05 }); }
  G.fx(0, x, .55, z, 1.5 * k + Math.sin(t * 11) * .06, [1, .45, .12], .34); G.fx(0, x, .4, z, .7 * k, [1, .75, .35], .5); G.fx(10, x, .02, z, 3.6 * k + Math.sin(t * 9) * .1, [1, .4, .1], .2);
  for (let i = 0; i < 9; i++) { const q = (t * (.35 + i * .03) + i * .37) % 1; G.fx(0, x + Math.sin(i * 9 + t * 1.3) * (.12 + q * .4), .4 + q * 2.6, z + Math.cos(i * 5 + t) * (.1 + q * .25), .03 * (1 - q) + .012, [1, .6, .2], (1 - q) * .95); }
}
