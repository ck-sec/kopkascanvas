/* The Phish King and everything that hangs on his lines: a very big fish, letters on legs, baits, hooks, and the very small machine inside him. */
import { eye, brow, arm, coin, alarm, answer } from './worries.js';

const PI = Math.PI, GOLD = '#efb93f', INK = '#1d1f2b', STEEL = '#d5deea', lerp = (a, b, k) => a + (b - a) * k;
const SKIN = '#5a44b4', DARK = '#33246f', LIP = '#7d66d6', BELLY = '#a892ee', MOUTH = '#260a34', TOOTH = '#fff4da', VELVET = '#b3243c', FUR = '#fff7ea';

/* ---------- the king ---------- */
/* where the end of his rod is, before he is turned and moved. cast = how far he has thrown it back or forward, -1 to 1 */
const rod = (o, t) => { const c = o.cast || 0; return [(o.lean ?? 1.5) + Math.sin(t * .9) * .14, 4.75 + Math.sin(t * 1.7) * .07 - Math.abs(c) * .5, 1.75 + c * 1.7]; };
export function tip(o, t) { const [a, b, c] = rod(o, t), s = o.s || 1, y = o.yaw || 0; return [o.x + (Math.cos(y) * a + Math.sin(y) * c) * s, o.y + b * s, o.z + (Math.cos(y) * c - Math.sin(y) * a) * s]; }

/* o: x y z yaw pitch roll s sq, open = mouth 0 to 1, mood, look, blink, w = fins, cast, lure = its light, crown = false once it's gone */
export function king(K, o, t) {
  const m = o.open || 0, q = { look: [0, 0], mood: 'loud', ...o }, fine = { fine: true, gloss: .5 }, up = m * .16, lo = m * .5; K.at(o.x, o.y, o.z, o.yaw || 0, o.s || 1, o.pitch || 0, o.roll || 0, o.sq || 0);
  /* a coat with a fur collar, as kings have */
  K.egg(0, 1.25, -1.3, 2.62, 2.0, 1.3, VELVET, fine); K.egg(0, 1.42, -.15, 2.0, 1.75, 1.6, SKIN, fine); K.egg(0, .85, .2, 1.86, 1.15, 1.45, BELLY, fine); K.ring(0, 1.3, -.72, 1.96, .3, FUR, { gloss: 0 });
  for (let i = 0; i < 11; i++) { const a = -.35 + i * .385; K.lo(Math.cos(a) * 2.02, 1.3 + Math.sin(a) * 2.02, -.45, .055, .13, .05, .04, INK, { rz: a - PI / 2 }); }
  /* spots, and a seam down his forehead like on a toy */
  for (const [a, b, c, r] of [[-1.5, 2.15, .55, .17], [-1.25, 2.55, .3, .11], [1.48, 2.2, .5, .13], [1.3, 2.55, .15, .18], [-1.72, 1.65, .7, .1], [1.75, 1.6, .65, .12]]) K.egg(a, b, c, r, r, r * .7, DARK); for (let i = 0; i < 6; i++) K.lo(0, 3.04 - i * .13, .82 + i * .085, .085, .017, .03, .012, DARK, { rx: -.7 });
  /* the mouth takes up most of him */
  K.egg(0, 1.02 - m * .18, .98, 1.46, .3 + m * .5, .72, MOUTH, { fine: true, gloss: .2 }); if (m > .25) K.egg(0, .78 - m * .4, 1.2, .72, .13, .5, '#d1386b', { gloss: .6 });
  K.egg(0, 1.55 + up, .92, 1.6, .44, .92, LIP, fine); K.egg(0, .56 - lo, 1.0, 1.64, .4, .98, LIP, fine);
  for (let i = -4; i <= 4; i++) { const a = i * .33, x = Math.sin(a) * 1.5, z = .92 + Math.cos(a) * .84, h = .17 + (i * i * 7 % 5) * .028; K.tube(x, .87 - lo + h * .5, z - .02, .115, .012, h, TOOTH, { c: .02, gloss: .6, rx: -.12, rz: -a * .12 }); if (i < 4) { const b = a + .165; K.tube(Math.sin(b) * 1.46, 1.26 + up - h * .4, .9 + Math.cos(b) * .82, .012, .1, h * .82, TOOTH, { c: .02, gloss: .6, rz: -b * .1 }); } }
  for (const s of [-1, 1]) {
    /* eyes under heavy lids, a cheek, a very well kept moustache */
    K.egg(s * .8, 2.2, .86, .48, .46, .38, SKIN, { gloss: .5 }); eye(K, s * .8, 2.24, 1.0, .35, q, 0, '#fffbd9', '#3a1f10'); if (q.mood !== 'ouch' && !q.blink) K.egg(s * .8, 2.47 + (q.mood === 'calm' ? .08 : 0), 1.02, .39, .2, .36, DARK, { gloss: .5, rz: -s * (q.mood === 'loud' ? .3 : 0) }); brow(K, s * .82, 2.78, 1.2, .4, q, INK); K.egg(s * 1.42, 1.32, .98, .24, .19, .2, '#c86fc9');
    let a = [s * .12, 1.36 + up, 1.86]; for (let i = 1; i < 8; i++) { const u = i / 7, b = [s * (.12 + u * 1.5), 1.36 + up - Math.sin(Math.min(1, u * 1.5) * PI) * .2 + Math.max(0, u - .55) * 1.1 + Math.sin(t * 2.1 + i * .6 + s) * .025 * i / 3, 1.86 - u * u * .42]; K.bar(...a, ...b, .105 - i * .011, INK, { gloss: .6 }); a = b; }
    /* fins like hands */
    const w = (o.w || 0) + Math.sin(t * 1.9 + s) * .1; K.in(s * 1.92, 1.0, .35, 0, -s * .35, s * (w * .9 - .1)); for (let i = 0; i < 4; i++) K.egg(s * (.42 + i * .05), .42 - i * .27, .08 + i * .05, .56 - i * .06, .12, .08, i % 2 ? LIP : BELLY, { rz: s * (.72 - i * .42), gloss: .4 }); K.egg(s * .14, .06, .02, .3, .42, .14, LIP, { gloss: .4 }); K.up();
    K.lo(s * .14, 1.86 + up, 1.72, .05, .035, .03, .025, DARK, { rz: s * .5 });
  }
  for (let i = 0; i < 5; i++) K.tube(0, 3.05 - i * .28, -.55 - i * .34, .16, .02, .42 - i * .05, i % 2 ? LIP : BELLY, { rx: -.5 - i * .22, c: .02 });
  /* a valve on his cheek. Strange thing to have on a king */
  K.tube(1.83, 1.95, .62, .15, .13, .07, '#efe2bd', { rz: -1.1, gloss: .6, c: .03 }); K.tube(1.92, 2.0, .65, .075, .06, .05, '#d8c794', { rz: -1.1, c: .02 });
  if (o.crown !== false) { K.in(.16, 3.13, -.12, .05, 0, -.13); crownIn(K); K.up(); }
  /* the rod, with a light at the end */
  if (o.rod !== false) { const [a, b, c] = rod(o, t); let p = [0, 2.95, .72]; for (let i = 1; i <= 8; i++) { const u = i / 8, v = 1 - u, g = [2 * v * u * a * .12 + u * u * a, v * v * 2.95 + 2 * v * u * (b + .55) + u * u * b, v * v * .72 + 2 * v * u * .95 + u * u * c]; K.bar(...p, ...g, .1 - i * .0075, i % 2 ? '#8a6a3c' : '#a5824c', { gloss: .4 }); p = g; } K.ball(a, b - .02, c, .17, '#f4ffb0', { glow: 1 }); }
  K.home();
}
export function crownIn(K) { K.tube(0, .1, 0, .74, .8, .17, GOLD, { gloss: .95, c: .04 }); K.egg(0, .24, 0, .66, .3, .66, VELVET); K.ring(0, -.02, 0, .77, .06, '#fff0b8', { rx: PI / 2, gloss: .9 }); for (let i = 0; i < 7; i++) { const a = i * PI * 2 / 7, x = Math.sin(a), z = Math.cos(a); K.tube(x * .76, .44, z * .76, .2, .02, .25, GOLD, { gloss: .95, c: .01, rx: z * .16, rz: -x * .16 }); K.ball(x * .82, .72, z * .82, .075, '#fff0b8', { gloss: 1, glow: .15 }); K.ball(x * .81, .12, z * .81, .075, i % 2 ? '#e8344a' : '#38d6c4', { gloss: 1, glow: .25 }); } }
export function crown(K, x, y, z, yaw, s, rx = 0, rz = 0) { K.at(x, y, z, yaw, s, rx, rz); crownIn(K); K.home(); }

/* ---------- hooks, lines and what hangs on them ---------- */
/* a hook in whatever group is on: the eye at the top, the point on the right */
function hookIn(K, x, y, z, s, ry = 0) { const c = Math.cos(ry), d = Math.sin(ry), at = (a, b) => [x + a * c * s, y + b * s, z - a * d * s]; let p = at(0, .3); K.ring(...at(0, .36), .055 * s, .018 * s, STEEL, { gloss: .95, ry }); for (let i = 0; i <= 8; i++) { const q = i / 8 * PI, g = i ? at(.13 - Math.cos(q) * .13, -.06 - Math.sin(q) * .15) : at(0, -.06); K.bar(...p, ...g, .026 * s, STEEL, { gloss: .95 }); p = g; } const e = at(.26, .1); K.bar(...p, ...e, .024 * s, STEEL, { gloss: .95 }); K.bar(...e, ...at(.18, .0), .016 * s, STEEL, { gloss: .95 }); }
export function hook(K, x, y, z, s, a = 0) { K.at(x, y, z, a, 1); hookIn(K, 0, 0, 0, s); K.home(); }
/* fishing line: hangs a little, and shines when there's light on it */
export function line(K, a, b, sag, c = '#dff6ff', glow = .5, r = .012) { K.home(); let p = a; for (let i = 1; i <= 9; i++) { const u = i / 9, g = [lerp(a[0], b[0], u), lerp(a[1], b[1], u) - Math.sin(u * PI) * sag, lerp(a[2], b[2], u)]; K.bar(...p, ...g, r, c, { glow, gloss: .9 }); p = g; } }
/* what people bite on */
export const BAITS = ['money', 'hurry', 'fear', 'love', 'gift'];
export function gift(K, x, y, z, s, a, t = 0) { K.at(x, y, z, a, s, Math.sin(t * 3) * .1); K.box(0, 0, 0, .26, .2, .24, .04, '#35c9b4', { gloss: .5 }); K.lo(0, .2, 0, .29, .05, .27, .03, '#2aa896', { gloss: .5 }); K.lo(0, .02, 0, .05, .215, .25, .02, '#ff5a8a'); K.lo(0, .02, 0, .27, .215, .05, .02, '#ff5a8a'); for (const q of [-1, 1]) K.egg(q * .11, .32, 0, .12, .07, .06, '#ff5a8a', { rz: q * .5 }); K.home(); }
export function trophy(K, x, y, z, s, a) { K.at(x, y, z, a, s); const o = { gloss: .95, glow: .16, c: .02 }; K.tube(0, .2, 0, .12, .26, .2, GOLD, o); K.tube(0, .39, 0, .265, .265, .02, '#fff0b8', o); K.tube(0, -.06, 0, .035, .04, .1, GOLD, o); K.tube(0, -.18, 0, .17, .13, .04, GOLD, o); K.lo(0, -.27, 0, .2, .06, .2, .03, '#5b3a22', { gloss: .5 }); for (const q of [-1, 1]) K.ring(q * .29, .22, 0, .1, .026, GOLD, { gloss: .95, glow: .16 }); K.home(); }
export function bait(K, kind, x, y, z, s, t) {
  const a = t * 2.2; if (kind === 'money') coin(K, x, y, z, 1.5 * s, a); else if (kind === 'hurry') alarm(K, x, y - .28 * s, z, 1.15 * s, Math.sin(t * 2) * .5, t % 1.4 < .5 ? t : 0); else if (kind === 'fear') answer(K, 'safe', x, y, z, 1.25 * s, Math.sin(t * 2) * .6, t); else if (kind === 'love') answer(K, 'nerves', x, y, z, 1.25 * s, Math.sin(t * 2) * .6, t); else if (kind === 'gift') gift(K, x, y, z, 1.05 * s, a * .5, t); else if (kind === 'cup') trophy(K, x, y, z, 1.25 * s, a * .6); else if (kind === 'letter') { K.at(x, y, z, Math.sin(t * 2) * .5, s); K.box(0, 0, 0, .34, .24, .03, .02, '#ffd75a', { gloss: .8, glow: .25 }); K.bar(-.32, .2, .03, 0, -.02, .035, .012, '#b57d14'); K.bar(.32, .2, .03, 0, -.02, .035, .012, '#b57d14'); K.tube(0, -.02, .04, .07, .07, .012, '#d3342a', { rx: PI / 2 }); K.home(); }
  hook(K, x - .06 * s, y - .34 * s, z, .95 * s, .4);
}

/* ---------- the mail ---------- */
const HATS = {
  bank(K) { K.tube(0, 1.01, 0, .27, .27, .022, INK, { c: .01, gloss: .5 }); K.tube(0, 1.17, 0, .175, .19, .15, INK, { c: .02, gloss: .5 }); K.tube(0, 1.06, 0, .183, .183, .03, '#8a3fd0', { c: .01 }); for (const s of [-1, 1]) K.lo(s * .06, .42, .09, .055, .04, .02, .015, '#8a3fd0', { rz: s * .3 }); },
  boss(K) { for (const s of [-1, 1]) K.ring(s * .14, .74, .15, .105, .016, INK, { gloss: .9 }); K.bar(-.04, .75, .155, .04, .75, .155, .012, INK); K.lo(0, .43, .085, .04, .03, .02, .014, '#e8503a'); K.lo(0, .31, .085, .05, .1, .015, .012, '#e8503a'); K.egg(0, .985, -.01, .3, .06, .1, '#5b3a24'); },
  post(K) { K.egg(0, 1.01, -.01, .27, .13, .2, '#ffcf3a'); K.lo(0, .985, .17, .2, .02, .1, .018, INK, { rx: .15 }); K.ball(0, 1.05, .18, .04, '#e8503a'); K.lo(0, .985, 0, .275, .03, .2, .028, '#e0a81e'); },
  guard(K) { K.egg(0, 1.0, -.01, .28, .16, .21, '#2f5fc4', { gloss: .6 }); K.lo(0, .98, .16, .22, .02, .09, .018, '#1b2f66'); K.lo(0, 1.07, .19, .055, .06, .02, .02, GOLD, { gloss: .9 }); K.ball(0, 1.17, 0, .035, GOLD); },
  prince(K) { K.tube(0, 1.04, 0, .2, .22, .06, GOLD, { gloss: .95, c: .01 }); for (let i = 0; i < 5; i++) { const a = i * 1.257; K.tube(Math.sin(a) * .2, 1.14, Math.cos(a) * .2, .06, .008, .07, GOLD, { gloss: .95, c: .005 }); } K.lo(0, .66, -.1, .53, .36, .03, .03, '#8a3fd0'); },
  party(K) { K.in(.04, .97, 0, 0, 0, -.12); K.tube(0, .2, 0, .19, .012, .22, '#ff4f8b', { c: .01 }); for (const [y, r] of [[.09, .152], [.22, .098]]) K.tube(0, y, 0, r + .012, r, .02, '#ffd84a', { c: .006 }); K.ball(0, .43, 0, .055, '#4dffd0'); K.up(); },
  straw(K) { K.tube(0, .99, 0, .36, .36, .018, '#e8c878', { c: .01 }); K.egg(0, 1.04, 0, .2, .13, .19, '#e8c878'); K.tube(0, 1.015, 0, .205, .205, .02, '#c93f2f', { c: .006 }); },
  team(K) { K.lo(0, .935, 0, .487, .04, .087, .03, '#e01226'); K.lo(0, .935, 0, .489, .013, .089, .01, '#ffffff'); K.ball(.36, 1.05, 0, .1, '#e01226', { gloss: .5 }); },
  dust(K) { K.lo(-.24, 1.01, 0, .17, .05, .035, .02, '#c9a878'); for (const [a, b, u, v] of [[.47, .97, .2, .97], [.47, .97, .3, .8], [.47, .97, .46, .68], [.33, .97, .4, .87], [.4, .87, .46, .82]]) K.bar(a, b, .078, u, v, .078, .005, '#eef0e6'); K.egg(-.05, .99, .02, .1, .02, .05, '#e4dfcf'); },
  hen(K) { for (const [a, b, r] of [[-.09, 1.02, .07], [0, 1.06, .085], [.09, 1.02, .07]]) K.ball(a, b, 0, r, '#e8372c'); K.lo(0, .6, .11, .05, .035, .07, .025, '#f0a030'); K.lo(.38, 1.04, -.02, .035, .14, .02, .015, '#ffffff', { rz: -.5 }); },
  me(K) { K.egg(-.02, .985, 0, .4, .09, .12, '#3a2417', { rz: .06 }); K.egg(.26, .97, .03, .18, .08, .1, '#3a2417', { rz: -.35 }); for (const s of [-1, 1]) { K.ring(s * .14, .74, .15, .105, .014, '#cfd8df', { gloss: .9 }); K.lo(s * .05, .615, .1, .055, .02, .02, .016, '#4a2f1f', { rz: -s * .2 }); } },
  robot(K) { K.bar(0, .97, 0, .03, 1.18, 0, .014, '#8b93a8'); K.ball(.03, 1.21, 0, .05, '#ff5a4a', { glow: .9 }); K.tube(-.3, 1.05, 0, .07, .09, .07, '#ffffff', { c: .01 }); K.ring(-.2, 1.05, 0, .04, .014, '#ffffff'); K.tube(-.3, 1.115, 0, .075, .075, .006, '#6b4128', { c: .003 }); },
  late(K) { for (const s of [-1, 1]) { K.bar(s * .13, .96, 0, s * .2, 1.14, .03, .02, '#a98be0'); K.ball(s * .2, 1.17, .03, .05, '#a98be0'); } K.tube(.37, 1.03, 0, .11, .11, .04, GOLD, { rx: PI / 2, c: .01 }); K.tube(.37, 1.03, .03, .09, .09, .02, '#fff8ea', { rx: PI / 2, c: .004 }); K.bar(.37, 1.03, .055, .37, 1.09, .055, .008, INK); K.bar(.37, 1.03, .055, .41, 1.03, .055, .008, INK); },
  stamp(K) { K.egg(0, 1.0, -.01, .28, .1, .19, '#27396f'); K.lo(0, .97, .15, .2, .018, .09, .015, '#18244c'); K.ball(0, 1.04, .16, .035, GOLD); K.tube(-.2, .47, .085, .1, .1, .008, '#d3342a', { rx: PI / 2, c: .002 }); },
  love(K) { for (const s of [-1, 1]) K.egg(s * .06, 1.06, 0, .085, .09, .05, '#ff5a78', { rz: s * .35, gloss: .6 }); K.lo(0, 1.0, 0, .062, .062, .04, .03, '#ff5a78', { rz: PI / 4, gloss: .6 }); }
};
/* L: hat, c = colour, air = striped edge. o: x y z yaw s run ph open look w wet, bad = there's a hook in its back, shine = how much light is on it */
export function letter(K, L, o, t) {
  const r = o.run || 0, h = t * 11 + (o.ph || 0), q = { look: [0, 0], mood: 'calm', ...o }, c = o.wet ? '#a9c3cf' : L.c || '#fbf1d8', d = L.d || '#d8c49a'; K.at(o.x, (o.y || 0) + Math.abs(Math.sin(h)) * .1 * r, o.z, o.yaw || 0, o.s || 1, o.rx || 0, (o.rz || 0) + Math.sin(h) * .07 * r, o.sq || 0);
  for (const s of [-1, 1]) { const g = Math.sin(h + (s > 0 ? PI : 0)) * .17 * r, u = Math.max(0, Math.cos(h + (s > 0 ? PI : 0))) * .08 * r; K.bar(s * .17, .36, 0, s * .18, .1 + u, g, .032, INK); K.lo(s * .18, .055 + u, g + .04, .085, .052, .13, .045, L.shoe || INK, { gloss: .5 }); }
  K.box(0, .66, 0, .48, .33, .072, .045, c); K.lo(0, .66, .068, .435, .285, .008, .006, o.wet ? '#b9d0da' : L.p || c);
  if (L.air) for (let i = 0; i < 9; i++) for (const y of [.36, .96]) K.lo(-.4 + i * .1, y, .0, .03, .028, .075, .008, i % 2 ? '#d3342a' : '#2f5fc4', { rz: .4 });
  /* the stamp in front; on its back the flap with a seal, or with something else */
  K.lo(.35, .86, .078, .07, .08, .006, .004, L.st || '#e8503a'); K.lo(.35, .86, .085, .048, .058, .003, .002, '#ffe9c9'); for (const s of [-1, 1]) K.bar(s * .44, .95, -.074, 0, .62, -.09, .014, d);
  if (o.bad) { hookIn(K, -.1, .62, -.14, .8, .5); K.tube(0, .62, -.085, .07, .07, .012, '#3d2c86', { rx: PI / 2, c: .004 }); } else { K.tube(0, .62, -.09, .095, .095, .016, '#e23b2e', { rx: PI / 2, c: .008, glow: .15 }); for (const s of [-1, 1]) K.egg(s * .025, .635, -.112, .032, .034, .012, '#ffb3a8', { rz: -s * .4 }); K.lo(0, .612, -.112, .024, .024, .01, .006, '#ffb3a8', { rz: PI / 4 }); }
  for (const s of [-1, 1]) { eye(K, s * .14, .74, .065, .088, q); K.egg(s * .24, .61, .076, .045, .028, .012, '#ffb0a0'); arm(K, s, .47, .58, .01, (o.w || 0) * (s < 0 ? 1 : .8), INK, '#fffaf0', .03); } if (L.hat !== 'hen') K.egg(0, .57, .078, .05 + (o.open || 0) * .015, .012 + (o.open || 0) * .05, .014, '#6a2436');
  HATS[L.hat] && HATS[L.hat](K); if (o.wet) { K.egg(.1, .99, .02, .16, .05, .1, '#4f8a4a', { rz: .2 }); K.lo(-.22, .92, .09, .03, .1, .012, .01, '#4f8a4a', { rz: .15 }); } K.home();
}
/* the point in its back where the line starts */
export const back = o => [o.x - Math.sin(o.yaw || 0) * .16 * (o.s || 1), (o.y || 0) + .92 * (o.s || 1), o.z - Math.cos(o.yaw || 0) * .16 * (o.s || 1)];

/* ---------- what's left of him ---------- */
/* a little machine that writes to everybody. k = how fast */
export function machine(K, x, y, z, yaw, s, t, k = 1) {
  K.at(x, y + Math.abs(Math.sin(t * 18)) * .015 * k, z, yaw, s, 0, Math.sin(t * 23) * .02 * k); K.box(0, .3, 0, .42, .28, .32, .07, '#6f7d92', { gloss: .5 }); K.box(0, .2, .24, .4, .1, .16, .05, '#8996aa', { gloss: .5 }); for (let i = 0; i < 10; i++) K.lo(-.27 + (i % 5) * .135, .31 - (k && (t * 17 + i * 3) % 10 < 1 ? .025 : 0), .2 + (i / 5 | 0) * .12, .05, .025, .045, .015, '#fff4da'); K.tube(0, .62, -.08, .075, .075, .4, '#3b4354', { rz: PI / 2, c: .02 }); for (const q of [-1, 1]) K.tube(q * .44, .62, -.08, .1, .1, .035, '#e8503a', { rz: PI / 2, c: .01 });
  const p = k ? t * 1.6 % 1 : .55; K.lo(0, .72 + p * .2, -.06, .26, .1 + p * .2, .008, .005, '#fffaf0', { rx: -.12 }); for (let i = 0; i < 1 + p * 4; i++) K.lo(-.04, .7 + i * .075, -.035, .17 - (i % 2) * .05, .009, .004, .003, '#8b93a8', { rx: -.12 }); K.bar(.3, .56, -.2, .36, .88, -.24, .014, '#3b4354'); K.ball(.36, .91, -.24, .05, '#ff3b30', { glow: k && t * 3 % 1 < .5 ? 1 : .1 }); K.home();
}
/* a window that nobody has opened */
export function popup(K, x, y, z, s, a, t, i = 0, tilt = 0) {
  K.at(x, y, z, a, s, tilt); const c = ['#2f7fe0', '#e0397a', '#1fa88a'][i % 3], f = Math.sin(t * 9) > 0; K.box(0, 0, 0, .74, .5, .05, .04, '#f3f6fb'); K.box(0, .4, .02, .74, .12, .05, .04, c); K.lo(.6, .4, .08, .075, .075, .02, .02, '#ff3b30', { glow: .3 }); for (const q of [-1, 1]) K.lo(.6, .4, .105, .05, .011, .006, .004, '#ffffff', { rz: q * PI / 4, glow: .5 }); for (const q of [-.6, -.48, -.36]) K.ball(q, .4, .075, .028, '#ffffff');
  if (i % 3 === 0) { for (let n = 0; n < 5; n++) { const b = n * 1.257; K.tube(-.4 + Math.sin(b) * .1, .02 + Math.cos(b) * .1, .06, .06, .012, .07, '#ffb703', { rz: -b, c: .004, glow: .3 }); } } else if (i % 3 === 1) { K.lo(-.4, .08, .06, .035, .13, .02, .02, '#ff3b30', { glow: .3 }); K.ball(-.4, -.13, .06, .042, '#ff3b30', { glow: .3 }); } else { K.tube(-.4, .0, .06, .15, .15, .02, GOLD, { rx: PI / 2, glow: .2 }); K.lo(-.4, .0, .09, .022, .075, .01, .008, '#8a5a10'); }
  for (let n = 0; n < 3; n++) K.lo(.14 - (n === 2 ? .1 : 0), .13 - n * .13, .055, n === 2 ? .26 : .36, .03, .006, .005, '#9aa6ba'); K.lo(.2, -.33, .06, .3, .085, .02, .04, f ? '#ffcf4a' : c, { glow: f ? .5 : .15 }); K.home();
}
