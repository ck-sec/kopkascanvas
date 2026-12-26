/* What sits on the other side of the table: four worries and the oldest one of all. They get bigger when nobody listens and smaller when somebody does. */

const PI = Math.PI, INK = '#17171c', GOLD = '#efb93f';

/* An eye that can look around. m = mood: 'loud', 'calm', 'ouch', 'sad'; lid = how far it is closed, 0 to 1 */
export function eye(K, x, y, z, r, o, lid = 0, c = '#ffffff', iris = '#2b2d38') {
  const s = Math.sign(x) || 0, a = o.look[0] * r * .42, b = o.look[1] * r * .36; if (o.mood === 'ouch') { for (const q of [-1, 1]) K.lo(x, y, z + r * .8, r * .78, r * .16, r * .2, r * .14, INK, { rz: q * .55 }); return; }
  if (o.blink || lid > .95) { K.lo(x, y, z + r * .75, r * .8, r * .13, r * .2, r * .12, INK); return; }
  K.egg(x, y, z, r, r * 1.08, r * .8, c, { gloss: .7 }); K.egg(x + a, y + b, z + r * .56, r * .5, r * .56, r * .34, iris, { gloss: .9 }); K.egg(x + a - r * .16, y + b + r * .2, z + r * .86, r * .15, r * .17, r * .08, '#ffffff', { glow: .6 }); return s;
}
/* eyebrows say most of it */
export function brow(K, x, y, z, w, o, c, up = 0) { const s = Math.sign(x), q = { loud: -.42, calm: .12, sad: .5, ouch: .4 }[o.mood] || 0; K.lo(x, y + up + (o.mood === 'calm' ? w * .3 : 0), z, w, w * .3, w * .3, w * .26, c, { rz: -s * q }); }
/* a short arm from the side, w = waving */
export function arm(K, s, x, y, z, w, c, h, r = .07) { const a = s * (x + .2 + Math.abs(w) * .1), b = y - .16 + w * .55, d = z + .18; K.bar(s * x, y, z, a, b, d, r, c); K.ball(a + s * .02, b, d + .03, r * 1.45, h || c); return [a, b, d]; }
const feet = (K, x, z, r, c) => { for (const s of [-1, 1]) K.lo(s * x, r * .5, z, r * 1.1, r * .62, r * 1.6, r * .5, c); };

/* o: x y z yaw s, sq = squeezed flat, open = mouth 0 to 1, mood, look [x, y], blink, w = arms, t */
const DRAW = {
  /* a purse that opens its mouth very wide */
  price(K, o) {
    const c = '#c93d63', d = '#a52c4f', j = o.open; feet(K, .24, .12, .13, '#7d1f3c'); K.big(0, .38, 0, .6, .32, .4, .27, c, { gloss: .35 }); K.big(0, .54, -.02, .52, .3, .34, .22, c, { gloss: .35 }); for (let i = 0; i < 9; i++) { const q = -1.05 + i * .262; K.lo(Math.sin(q) * .53, .24 - Math.cos(q) * .06 + .02, .1 + Math.cos(q) * .3, .035, .012, .012, .01, '#ffb3c4', { ry: q }); }
    K.lo(0, .5, .375, .13, .16, .03, .03, d); K.ring(0, .5, .41, .07, .02, GOLD, { gloss: .9 });
    K.lo(0, .82, .02, .56, .055, .34, .05, GOLD, { gloss: .9 }); K.lo(0, .865, .02, .49, .02, .28, .015, '#3d0b1c'); for (const [a, b, h] of [[-.22, .06, .1], [.18, -.02, .13], [0, .14, .07]]) K.tube(a, .87 + h * .4, b, .12, .12, h * .5, GOLD, { gloss: .9, c: .015 });
    K.in(0, .87, -.3, -j * .78); K.big(0, .15, .32, .55, .15, .33, .14, c, { gloss: .35 }); K.lo(0, .035, .32, .57, .05, .35, .045, GOLD, { gloss: .9 }); if (j > .1) K.lo(0, -.012, .34, .5, .012, .29, .01, '#7d1f3c'); for (const s of [-1, 1]) { K.ball(s * .07, .03, .69, .085, GOLD, { gloss: 1 }); eye(K, s * .235, .35 + j * .07, .5, .17, o); brow(K, s * .245, .53 + j * .07, .64, .15, o, '#5e1229'); } K.up();
    for (const s of [-1, 1]) arm(K, s, .55, .5, .02, o.w * (s < 0 ? 1 : .8), c, '#e8648a');
  },
  /* a padlock that sees everything */
  safe(K, o) {
    const c = '#3f74c4', l = '#74aef0'; feet(K, .22, .06, .12, '#24477e'); K.ring(0, 1.05 + o.open * .1, -.02, .3, .085, '#d3dcea', { gloss: .9 }); K.big(0, .56, 0, .54, .46, .3, .17, c, { gloss: .55 }); K.big(0, .57, .1, .455, .375, .24, .13, l, { gloss: .55 }); for (const a of [-1, 1]) for (const b of [-1, 1]) K.ball(a * .4, .57 + b * .32, .3, .035, '#e8eef8', { gloss: .9 });
    /* one eye, and the keyhole is its pupil */
    if (o.mood === 'ouch') { for (const q of [-1, 1]) K.lo(0, .66, .36, .2, .038, .05, .03, INK, { rz: q * .55 }); } else if (o.blink) K.lo(0, .64, .36, .23, .035, .05, .03, INK); else { const a = o.look[0] * .1, b = o.look[1] * .07; K.egg(0, .66, .26, .265, .27, .15, '#ffffff', { gloss: .7 }); K.egg(a, .66 + b, .355, .15, .155, .075, '#1fa7a0', { gloss: .8 }); K.egg(a, .69 + b, .4, .062, .064, .045, INK); K.lo(a, .62 + b, .415, .03, .062, .025, .018, INK); K.egg(a - .07, .74 + b, .43, .03, .034, .016, '#ffffff', { glow: .6 }); }
    const q = { loud: .1, calm: -.06, sad: 0 }[o.mood] || 0; for (const s of [-1, 1]) K.lo(s * .13, .955 - (o.mood === 'loud' ? .02 : -.02), .3, .16, .042, .06, .035, '#24477e', { rz: s * (q + (o.mood === 'sad' ? -.35 : .12)) }); K.lo(0, .3, .345, .13 + o.open * .03, .022 + o.open * .06, .03, .02, '#152c54'); if (o.open < .2) for (const a of [-.07, 0, .07]) K.lo(a, .3, .37, .008, .035, .012, .006, '#e8eef8');
    const h = arm(K, 1, .5, .56, 0, o.w, c, '#5b92de'); K.bar(h[0], h[1], h[2] + .04, h[0] + .04, h[1] + .3, h[2] + .1, .028, GOLD, { gloss: .9 }); K.ring(h[0] + .05, h[1] + .4, h[2] + .11, .09, .03, GOLD, { gloss: .9 }); arm(K, -1, .5, .56, 0, o.w * .7, c, '#5b92de');
  },
  /* a rubber stamp with a cap, and it means it */
  stamp(K, o) {
    const w = '#c08a52', d = '#9a6a3a', n = o.open; K.big(0, .07, 0, .56, .07, .4, .05, '#d3342a'); K.big(0, .28, 0, .54, .15, .38, .08, w, { gloss: .5 }); K.lo(0, .28, .375, .34, .085, .02, .015, '#f7ecd4'); for (const a of [-.2, 0, .2]) K.lo(a, .28, .395, .06, .012, .008, .006, '#d3342a'); K.tube(0, .5, 0, .2, .15, .12, d, { gloss: .4, c: .04 });
    K.in(0, .58, 0, 0, 0, Math.sin(o.t * 2.2) * .04); K.big(0, .3, 0, .37, .34, .34, .31, w, { gloss: .5 }); for (const s of [-1, 1]) { eye(K, s * .15, .34, .25, .118, o); brow(K, s * .16, .5, .32, .125, o, '#4a2e16'); K.egg(s * .1, .17, .345, .125, .05, .045, '#4a2e16', { rz: -s * .22 }); } K.ball(0, .235, .37, .062, '#dba36a'); K.lo(0, .08, .325, .1, .02 + n * .06, .025, .018, '#5a1a14'); K.ring(.15, .34, .36, .14, .016, GOLD, { gloss: .9 }); K.bar(.27, .28, .36, .33, .02, .3, .009, GOLD);
    K.big(0, .62, -.01, .4, .1, .37, .09, '#27396f'); K.lo(0, .54, -.01, .385, .045, .355, .04, '#18244c'); K.lo(0, .53, .36, .25, .022, .13, .018, '#18244c', { rx: .22 }); K.ball(0, .64, .36, .06, GOLD, { gloss: .9 }); K.up();
    const h = arm(K, -1, .5, .34, .06, o.w, w, '#dba36a'); K.lo(h[0] - .06, h[1] + .14, h[2] + .02, .15, .19, .014, .01, '#fbfaf5', { rz: .15 }); for (let i = 0; i < 4; i++) K.lo(h[0] - .06, h[1] + .23 - i * .06, h[2] + .036, .1, .009, .006, .004, i ? '#8b93a8' : '#d3342a', { rz: .15 }); arm(K, 1, .5, .34, .06, o.w * .8, w, '#dba36a');
  },
  /* a snail with a clock on its back. It's never late, it says */
  later(K, o) {
    const c = '#a98be0', l = '#c9b4f2', a = o.t * .25, q = o.t * .9; K.egg(0, .2, .04, .44, .22, .7, c); K.egg(0, .06, .1, .54, .075, .84, l);
    K.tube(0, .76, -.18, .62, .62, .17, '#7a5bbd', { rx: PI / 2, c: .06, gloss: .5 }); K.tube(0, .76, -.02, .52, .52, .05, '#fff8ea', { rx: PI / 2, c: .02 }); K.ring(0, .76, .03, .54, .06, GOLD, { gloss: .9 }); for (let i = 0; i < 12; i++) K.lo(Math.sin(i * PI / 6) * .42, .76 + Math.cos(i * PI / 6) * .42, .04, i % 3 ? .013 : .022, i % 3 ? .03 : .05, .01, .008, '#4a3a78', { rz: -i * PI / 6 }); K.bar(0, .76, .05, Math.sin(a) * .24, .76 + Math.cos(a) * .24, .05, .026, '#4a3a78'); K.bar(0, .76, .07, Math.sin(q) * .37, .76 + Math.cos(q) * .37, .07, .016, '#d3342a'); K.ball(0, .76, .08, .045, GOLD);
    K.big(0, .32, .56, .26, .24, .22, .2, c); for (const s of [-1, 1]) { const u = Math.sin(o.t * 1.3 + s) * .03; K.bar(s * .1, .48, .56, s * .22 + u, .86, .62, .042, c); eye(K, s * .22 + u, .95, .6, .135, o, 0); if (o.mood !== 'ouch' && !o.blink) K.egg(s * .22 + u, 1.0 + (o.mood === 'loud' ? .02 : o.mood === 'calm' ? .05 : 0), .6, .148, .105, .125, c); }
    K.egg(0, .22, .765, .07 + o.open * .03, .02 + o.open * .1, .03, '#4a2a6a'); for (const s of [-1, 1]) K.ball(s * .16, .27, .73, .045, '#ff9ec4'); K.in(-.34, 1.36, -.12, 0, 0, .5); K.tube(0, .1, 0, .22, .03, .24, '#5fc7b8', { c: .03 }); K.lo(0, -.1, 0, .24, .055, .24, .05, '#ffffff'); K.bar(0, .32, 0, -.2, .3, .06, .035, '#5fc7b8'); K.ball(-.24, .24, .08, .07, '#ffffff'); K.up();
  },
  /* the oldest one: four drawers, no computer. pull = how far each drawer is out */
  old(K, o) {
    const c = '#7c8b74', d = '#66745f', l = '#94a38a', P = o.pull || [0, 0, 0, 0], dust = '#d9d6c6'; for (const a of [-1, 1]) for (const b of [-1, 1]) K.lo(a * .56, .06, b * .4, .12, .07, .12, .05, '#3f4a3c'); K.big(0, 1.36, 0, .74, 1.28, .56, .07, c, { gloss: .4 }); K.big(0, 2.66, 0, .8, .06, .62, .05, d, { gloss: .4 });
    for (let i = 0; i < 4; i++) { const y = .42 + i * .625, z = .55 + P[i] * .75, face = i === 3, mouth = i === 1; if (P[i] > .02) { K.big(0, y - .05, .3 + P[i] * .4, .58, .2, .3 + P[i] * .36, .03, '#4c5847'); for (let k = 0; k < 6; k++) K.lo((k % 2 ? .04 : -.03), y + .1 + (k % 3) * .02, .2 + P[i] * .75 - k * .1, .5, .2, .012, .01, ['#e9d8a6', '#f7f1e0', '#d9b98a', '#c9d6c0'][k % 4]); } K.big(0, y, z, .655, .275, .07, .035, l, { gloss: .4 }); if (!face && !mouth) { K.lo(0, y + .08, z + .08, .2, .075, .014, .01, '#fbf6e6'); K.lo(0, y + .08, z + .1, .14, .01, .004, .003, '#8b93a8'); K.lo(0, y - .1, z + .1, .16, .035, .035, .03, '#c9ced8', { gloss: .9 }); } if (mouth) { K.lo(0, y + .02, z + .078, .5, .13 + o.open * .07, .02, .016, '#2c332a'); for (let k = 0; k < 7; k++) K.lo(-.36 + k * .12, y + .115 + o.open * .05, z + .1, .046, .045, .012, .01, '#fbf6e6'); for (let k = 0; k < 7; k++) K.lo(-.36 + k * .12, y - .08 - o.open * .05, z + .1, .046, .04, .012, .01, '#fbf6e6'); } }
    /* a face that has seen a lot of paper */
    const z = .62 + P[3] * .75; for (const s of [-1, 1]) { eye(K, s * .27, 2.31, z, .17, o, 0, '#fffbe8', '#3a3222'); K.ring(s * .27, 2.31, z + .13, .205, .024, '#5a4a2e', { gloss: .8 }); const u = { loud: -.34, calm: .1, sad: .42, ouch: .3 }[o.mood] || 0; K.lo(s * .29, 2.56, z + .1, .2, .062, .09, .055, dust, { rz: -s * u }); K.lo(s * .43, 2.58, z + .08, .09, .045, .08, .04, dust, { rz: -s * (u + .3) }); for (const [a, b, r, q] of [[.13, 1.98, .19, .25], [.34, 1.92, .15, .5]]) K.lo(s * a, b, .68, r, .075, .075, .065, dust, { rz: -s * q }); } K.lo(0, 2.33, z + .15, .06, .02, .02, .015, '#5a4a2e'); K.egg(0, 2.12, .7, .095, .1, .1, l);
    K.lo(0, .44, .64 + P[0] * .75, .1, .09, .03, .025, '#a3182c'); K.lo(0, .2, .64 + P[0] * .75, .075, .17, .025, .02, '#a3182c');
    /* what has collected on top of it */
    K.lo(-.42, 2.8, .02, .27, .07, .36, .02, '#d9b98a', { ry: .15 }); K.lo(-.4, 2.93, .0, .26, .05, .34, .02, '#e9d8a6', { ry: -.12 }); K.lo(-.41, 3.03, .02, .25, .04, .33, .02, '#c9d6c0', { ry: .2 }); K.tube(.44, 2.82, -.1, .2, .17, .11, '#b4562e'); for (let i = 0; i < 6; i++) { const q = i * 1.05; K.egg(.44 + Math.sin(q) * .16, 3.06, -.1 + Math.cos(q) * .16, .05, .2, .035, i % 2 ? '#8a9a5a' : '#a0985a', { ry: q, rx: .5 }); } K.bar(.05, 2.74, .2, .12, 3.2, .05, .03, '#8a6a2e', { gloss: .8 }); K.bar(.12, 3.2, .05, .02, 3.42, .34, .03, '#8a6a2e', { gloss: .8 }); K.tube(0, 3.36, .42, .2, .08, .1, '#2f6b52', { rx: .5, gloss: .6 }); K.ball(0, 3.3, .47, .085, '#ffe6a0', { glow: 1 });
    for (const [a, b, u, v] of [[.8, 2.6, .8, 1.9], [.8, 2.6, .66, 2.05], [.8, 2.35, .72, 2.25], [.8, 2.1, .76, 2.0]]) K.bar(a - .02, b, .5, u - .02, v, .62, .006, '#eef0e6'); for (const [a, b, r] of [[-.64, .27, .1], [-.55, .16, .12], [-.68, .14, .09], [.7, 1.24, .06], [.72, 1.17, .05]]) K.egg(a, b, .56, r, r * .7, .06, '#5d7f4a');
    /* arms made of folders */
    for (const s of [-1, 1]) { const w = o.w * (s < 0 ? 1 : .9), g = Math.sin(o.t * 2 + s) * .06; let a = s * .76, b = 1.72, e = .1; for (let i = 0; i < 5; i++) { a += s * (.13 - i * .012); b += -.1 + w * .3 + g * .3; e += .1; K.lo(a, b, e, .1, .13, .035, .02, i % 2 ? '#e9d8a6' : '#d9b98a', { rz: s * (-.5 + w * .5), ry: s * .4 }); } K.box(a + s * .08, b - .06 + w * .12, e + .08, .13, .11, .13, .07, '#4c5847'); K.lo(a + s * .08, b - .02 + w * .12, e + .2, .1, .025, .05, .02, '#c9ced8', { gloss: .9 }); }
  }
};
export const NAMES = { price: 'Too Expensive', safe: 'Is It Safe', stamp: 'No Stamp, No Deal', later: 'Maybe Next Year', old: 'The Old Way' };
/* how high it is when nothing is scaled, for bubbles, rings and hits */
export const TALL = { price: 1.35, safe: 1.4, stamp: 1.35, later: 1.4, old: 2.75 };
export function worry(K, kind, o) { K.at(o.x, o.y, o.z, o.yaw || 0, o.s, o.rx || 0, o.rz || 0, o.sq || 0); DRAW[kind](K, { look: [0, 0], mood: 'loud', open: 0, w: 0, t: 0, ...o }); K.home(); }

/* ---------- what flies across the table ---------- */
export function coin(K, x, y, z, s, a, b = 0) { K.at(x, y, z, a, s, b); K.tube(0, 0, 0, .2, .2, .045, GOLD, { rx: PI / 2, gloss: .95, glow: .12 }); K.ring(0, 0, .04, .15, .02, '#fff0b8', { gloss: .9 }); K.lo(0, 0, .05, .03, .09, .012, .01, '#a8741a'); K.home(); }
export function key(K, x, y, z, s, a, b = 0) { K.at(x, y, z, a, s, 0, b); K.ring(0, .24, 0, .13, .045, GOLD, { gloss: .95 }); K.bar(0, .1, 0, 0, -.3, 0, .038, GOLD, { gloss: .95 }); K.lo(.08, -.2, 0, .07, .03, .03, .015, GOLD); K.lo(.08, -.3, 0, .09, .03, .03, .015, GOLD); K.home(); }
export function folder(K, x, y, z, s, a, b, i = 0) { K.at(x, y, z, a, s, b); K.lo(0, 0, 0, .34, .025, .25, .012, ['#e9d8a6', '#d9b98a', '#c9d6c0', '#e8b8a0'][i % 4]); K.lo(-.2, .012, -.26, .11, .02, .05, .01, ['#e9d8a6', '#d9b98a', '#c9d6c0', '#e8b8a0'][i % 4]); K.lo(.02, .03, .02, .27, .008, .19, .005, '#ffffff'); K.home(); }
export function alarm(K, x, y, z, s, a, shake) { K.at(x + Math.sin(shake * 60) * .03, y, z, a, s, 0, Math.sin(shake * 47) * .16); K.tube(0, .24, 0, .24, .24, .1, '#e8503a', { rx: PI / 2, gloss: .7, c: .03 }); K.tube(0, .24, .1, .19, .19, .012, '#fff8ea', { rx: PI / 2, c: .01 }); K.bar(0, .24, .12, 0, .37, .12, .014, INK); K.bar(0, .24, .12, .09, .24, .12, .014, INK); for (const q of [-1, 1]) { K.egg(q * .15, .49, 0, .1, .075, .1, GOLD, { rz: -q * .5, gloss: .9 }); K.bar(q * .12, .06, 0, q * .2, -.03, 0, .03, '#8a2a1e'); } K.home(); }
export function gust(K, x, y, z, k, i) { K.at(x, y, z, k * 7 + i * 2, 1, k * 5 + i); K.lo(0, 0, 0, .16, .008, .11, .005, i % 3 ? '#fbfaf5' : '#ffd9d4'); K.lo(0, .012, 0, .1, .004, .012, .003, '#d3342a'); K.home(); }
/* his answers: a small start, a key, a certificate, a cup of tea and a hand on the shoulder */
export function answer(K, kind, x, y, z, s, a, t) {
  if (kind === 'money') { for (let i = 0; i < 3; i++) { K.at(x, y - .12 + i * .1, z, a + i, s, .5); K.tube(0, 0, 0, .2, .2, .04, GOLD, { gloss: .95, c: .012, glow: .15 }); } K.home(); }
  if (kind === 'safe') { K.at(x, y, z, a, s); K.box(0, -.06, 0, .22, .19, .11, .07, '#4dd0b8', { gloss: .7, glow: .1 }); K.ring(0, .17, 0, .14, .04, '#e8eef8', { gloss: .9 }); K.lo(0, -.05, .12, .035, .07, .02, .015, '#0d5a50'); K.home(); }
  if (kind === 'rules') { K.at(x, y, z, a, s, -.2); K.lo(0, 0, 0, .27, .33, .02, .012, '#fffaf0'); for (let i = 0; i < 4; i++) K.lo(0, .2 - i * .09, .024, .19 - (i % 2) * .04, .012, .004, .003, i ? '#9aa3b8' : '#27396f'); K.tube(.14, -.2, .03, .085, .085, .015, '#e23b2e', { rx: PI / 2, c: .01, glow: .2 }); for (const q of [-1, 1]) K.lo(.14 + q * .035, -.32, .02, .03, .08, .008, .006, '#e23b2e', { rz: q * .25 }); K.home(); }
  if (kind === 'nerves') { const b = 1 + Math.sin(t * 9) * .06; K.at(x, y, z, a, s * b); for (const q of [-1, 1]) K.egg(q * .115, .07, 0, .155, .16, .115, '#ff5a78', { gloss: .7, glow: .22, rz: q * .35 }); K.box(0, -.05, 0, .125, .125, .1, .07, '#ff5a78', { gloss: .7, glow: .22, rz: PI / 4 }); K.home(); }
}

/* ---------- on stage ---------- */
/* the worries that are in the room: how they grow, hop, walk and talk. now.list = who's there */
export function troupe({ G, K, sound }, now, night) {
  return {
    /* kind, where, how big; to = the size it grows or shrinks to */
    mon(kind, x, y, z, s, o = {}) { const m = { kind, x, y, z, s, to: s, sq: 0, hop: 0, open: 0, mood: 'loud', w: .3, ph: now.list.length * 2.3 + 1, look: [0, -.2], pull: [0, 0, 0, 0], ...o }; now.list.push(m); return m; },
    worries(t, dt) {
      const e = G.cam.eye; for (const m of now.list) {
        m.s += (m.to - m.s) * (1 - Math.exp(-dt * 6)); m.sq *= Math.exp(-dt * 6); m.hop = Math.max(0, m.hop - dt * 1.4); m.open += ((m.talk ? Math.abs(Math.sin(t * 15)) * .85 : m.wide || 0) - m.open) * Math.min(1, dt * 20); m.pull = m.pull.map(p => p * Math.exp(-dt * (m.keep ? 0 : 1.6)));
        if (m.path) { const dx = m.path[0] - m.x, dz = m.path[1] - m.z, l = Math.hypot(dx, dz), s = (m.sp || 1.9) * dt; if (l < s) m.path = null; else { m.x += dx / l * s; m.z += dz / l * s; if (!m.hop) { m.hop = .5; sound.step(false); } } }
        const h = Math.abs(Math.sin(m.hop * Math.PI * 3)) * .32 * Math.min(1, m.hop * 3); worry(K, m.kind, { x: m.x, y: m.y + h + (m.up || 0), z: m.z, yaw: m.yaw ?? Math.atan2(e[0] - m.x, e[2] - m.z) * .7, s: m.s, sq: m.sq + Math.sin(t * 3.4 + m.ph) * .022, mood: m.mood, open: m.open, look: m.look, blink: m.shut || (t * .31 + m.ph) % 1.9 < .06, w: m.w + Math.sin(t * 2.4 + m.ph) * .2 + (m.talk ? Math.sin(t * 9) * .3 : 0), t: t + m.ph, pull: m.pull }); if (m.y > -1 && !m.fly) G.fx(15, m.x, m.y + .012, m.z, .6 * m.s, night, .4);
      }
    }
  };
}
