/* The figures: how they are built and how they move. All poses are worked out from what the match says, there are no stored animations. */
import { BOX, MID, LOW, CYL, RING, ident, place, point, rgb } from './gl.js';
import { BALL } from './match.js';
import { HAN, drawHan } from './han.js';

const SKIN = ['#f2c6a0', '#d99a6c', '#8d5a3a', '#f6d3b3', '#b5764c'].map(rgb);
const WHITE = rgb('#f7f7f4'), INK = rgb('#15151a'), ROSE = rgb('#d4675c');
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;

export const CAPTAIN = { skin: SKIN[0], hair: rgb('#3a2417'), style: 'side', shirt: rgb('#e01226'), shorts: WHITE, sock: rgb('#e01226'), shoe: WHITE, sole: rgb('#e01226'), glasses: rgb('#cfd8df'), stache: rgb('#4a2f1f'), band: WHITE, back: 'me', crest: 'aut', size: 1.3, wide: 1 };
const GOLD = rgb('#ffb703'), GREEN = rgb('#0b7a45');
const aus = o => ({ shirt: GOLD, shorts: GREEN, sock: GREEN, shoe: WHITE, sole: GREEN, size: 1.27, wide: 1, ...o });
export const RIVALS = [
  aus({ skin: SKIN[3], hair: rgb('#f3cf6d'), style: 'long', num: 0, size: 1.23 }),
  aus({ skin: SKIN[2], hair: rgb('#1d1512'), style: 'afro', num: 1 }),
  aus({ skin: SKIN[1], hair: rgb('#2b1a12'), style: 'bun', num: 2, size: 1.19 }),
  aus({ skin: SKIN[0], hair: rgb('#c4562a'), style: 'curly', num: 3, wide: 1.1 }),
  aus({ skin: SKIN[4], hair: rgb('#20140f'), style: 'cap', cap: GREEN, num: 4, size: 1.32 }),
  aus({ skin: SKIN[3], hair: rgb('#b8451f'), style: 'mohawk', beard: rgb('#b8451f'), num: 5, size: 1.55, wide: 1.18, band: WHITE })
];
const aut = o => ({ shirt: CAPTAIN.shirt, shorts: WHITE, sock: CAPTAIN.shirt, shoe: WHITE, sole: CAPTAIN.shirt, size: 1.2, wide: 1, ...o });
export const MATES = [aut({ skin: SKIN[3], hair: rgb('#e9c06a'), style: 'bun' }), aut({ skin: SKIN[1], hair: rgb('#1c120d'), style: 'curly' }), aut({ skin: SKIN[0], hair: rgb('#6b3e22'), style: 'long' }), aut({ skin: SKIN[2], hair: rgb('#120c0a'), style: 'bald', beard: rgb('#120c0a') })];

/* the people of the first chapter: him at the time, today at the camp fire, and three hosts who are made up for the game */
const JEANS = rgb('#3f5f8f'), BOOT = rgb('#7a4a2b'), DARKSOLE = rgb('#2e2420');
export const YOUNG = { skin: SKIN[0], hair: rgb('#3a2417'), style: 'toque', cap: rgb('#e23b35'), shirt: rgb('#3f8f7a'), plaid: rgb('#2f6f60'), shorts: JEANS, sock: JEANS, shoe: BOOT, sole: DARKSOLE, glasses: rgb('#2b2d33'), size: 1.26, wide: 1, pack: rgb('#f08a2c') };
export const TODAY = { ...YOUNG, style: 'side', stache: rgb('#4a2f1f'), shirt: rgb('#24305e'), plaid: undefined, hood: rgb('#1b2549'), glasses: rgb('#cfd8df'), pack: undefined, size: 1.3 };
/* 2017 to 2019: him as a student with a second job, and two made-up people */
export const STUDENT = { ...YOUNG, style: 'side', plaid: undefined, shirt: rgb('#f0b23a'), hood: rgb('#d8962a'), shoe: rgb('#f7f7f4'), sole: rgb('#d8d4cd'), pack: rgb('#3a5f9a'), pack2: rgb('#2c4a7c'), size: 1.28 };
export const PLAYER = { ...STUDENT, shirt: WHITE, hood: undefined, shorts: rgb('#2f7d5a'), sock: SKIN[0], pack: undefined, band: rgb('#2f7d5a') };
export const FOUNDER = { skin: SKIN[3], hair: rgb('#2a1c14'), style: 'curly', shirt: rgb('#2b2d38'), hood: rgb('#20222b'), shorts: rgb('#8f8a7c'), sock: rgb('#8f8a7c'), shoe: rgb('#e8503a'), sole: WHITE, beard: rgb('#33231a'), size: 1.34, wide: 1.02 };
export const MATE = { skin: SKIN[0], hair: rgb('#17131a'), style: 'bun', shirt: WHITE, shorts: rgb('#2f7d5a'), sock: SKIN[0], shoe: WHITE, sole: rgb('#2f7d5a'), band: rgb('#2f7d5a'), size: 1.18, wide: 1 };
export const COLLEAGUES = [{ skin: SKIN[2], hair: rgb('#1a120e'), style: 'bun', shirt: rgb('#d86a9a'), shorts: rgb('#3d3f55'), sock: rgb('#3d3f55'), shoe: WHITE, sole: ROSE, glasses: GOLD, size: 1.2, wide: 1 }, { skin: SKIN[3], hair: rgb('#c4562a'), style: 'long', shirt: rgb('#4f9a6c'), shorts: JEANS, sock: JEANS, shoe: BOOT, sole: DARKSOLE, size: 1.24, wide: 1 }];
/* the evening of the prize: both of them in a tie, somebody with a microphone, somebody from the balcony */
export const TIED = { ...STUDENT, shirt: rgb('#232a4a'), hood: undefined, shorts: rgb('#232a4a'), sock: rgb('#232a4a'), shoe: INK, sole: INK, pack: undefined, tie: rgb('#f0b23a') };
export const FOUNDER2 = { ...FOUNDER, tie: rgb('#e8503a') };
export const SPEAKER = { skin: SKIN[2], hair: rgb('#1a100c'), style: 'long', shirt: rgb('#7a3f9a'), shorts: rgb('#2a2438'), sock: rgb('#2a2438'), shoe: INK, sole: INK, size: 1.26, wide: 1 };
export const NEIGHBOUR = { skin: SKIN[0], hair: rgb('#dcd7cf'), style: 'bun', shirt: rgb('#3f8296'), shorts: rgb('#5b4a63'), sock: rgb('#5b4a63'), shoe: BOOT, sole: DARKSOLE, glasses: GOLD, size: 1.12, wide: 1.05 };
export const COOK = { skin: SKIN[0], hair: rgb('#2b2422'), style: 'peak', cap: WHITE, shirt: rgb('#d9e4ea'), bib: rgb('#e23b2e'), shorts: rgb('#3d3f55'), sock: rgb('#3d3f55'), shoe: INK, sole: INK, size: 1.2, wide: 1.08 };
/* 2021: him between a meeting and a jungle, and three heads of a post office who do not exist */
export const GUIDE = { ...STUDENT, shirt: rgb('#e6eef7'), hood: undefined, tie: rgb('#1f9c90'), shorts: rgb('#8a7a58'), sock: rgb('#8a7a58'), shoe: BOOT, sole: DARKSOLE, pack: rgb('#1f9c90'), pack2: rgb('#17776e') };
export const POSTS = [
  { skin: SKIN[3], hair: rgb('#e6e0d4'), style: 'fur', cap: rgb('#e0a81e'), fur: rgb('#f6eedd'), shirt: rgb('#ffcf3a'), hood: rgb('#f6eedd'), shorts: rgb('#2b2d38'), sock: rgb('#2b2d38'), shoe: BOOT, sole: DARKSOLE, beard: rgb('#efe9dd'), pack: rgb('#8a5a34'), pack2: rgb('#6f4526'), size: 1.3, wide: 1.12 },
  { skin: SKIN[2], hair: rgb('#1a100c'), style: 'straw', cap: rgb('#f0dca0'), shirt: rgb('#2f7fd8'), shorts: rgb('#e9e2d0'), sock: SKIN[2], shoe: rgb('#c98f55'), sole: DARKSOLE, pack: rgb('#8a5a34'), pack2: rgb('#6f4526'), size: 1.2, wide: 1.02 },
  { skin: SKIN[1], hair: rgb('#2b1a12'), style: 'peak', cap: rgb('#e8503a'), shirt: rgb('#e8503a'), tie: rgb('#ffffff'), shorts: rgb('#2b2d38'), sock: rgb('#2b2d38'), shoe: INK, sole: INK, glasses: rgb('#2b2d33'), pack: rgb('#8a5a34'), pack2: rgb('#6f4526'), size: 1.24, wide: 1 }
];
export const OFFICE = { ...GUIDE, pack: undefined, shoe: rgb('#7a4a2b'), shorts: rgb('#2f3a56'), sock: rgb('#2f3a56') };
export const LEADER = { skin: SKIN[4], hair: rgb('#d8d2ca'), style: 'long', shirt: rgb('#3a4a78'), tie: rgb('#e23b6e'), shorts: rgb('#2a3558'), sock: rgb('#2a3558'), shoe: INK, sole: INK, glasses: rgb('#e23b6e'), size: 1.22, wide: 1 };
export const HOSTS = [
  { skin: SKIN[0], hair: rgb('#b9b3ab'), style: 'straw', cap: rgb('#e8c878'), shirt: rgb('#f3e3c2'), bib: rgb('#4c74ad'), shorts: rgb('#4c74ad'), sock: rgb('#4c74ad'), shoe: rgb('#5a8a3c'), sole: DARKSOLE, size: 1.18, wide: 1.06 },
  { skin: SKIN[3], hair: rgb('#8f3f1c'), style: 'peak', cap: rgb('#2d6b4a'), shirt: rgb('#c93f2f'), plaid: rgb('#8c241c'), shorts: rgb('#6d5a45'), sock: rgb('#6d5a45'), shoe: BOOT, sole: DARKSOLE, beard: rgb('#a34a20'), size: 1.52, wide: 1.16 },
  { skin: SKIN[1], hair: rgb('#f2f0ea'), style: 'fur', cap: rgb('#8a6a4c'), shirt: rgb('#7a4fa3'), hood: rgb('#e8dccb'), shorts: rgb('#3d3f55'), sock: rgb('#3d3f55'), shoe: rgb('#5b4636'), sole: DARKSOLE, glasses: rgb('#e8c15a'), size: 1.08, wide: 1.12 }
];
const R = ident(), H = ident(), M = ident(), Q = ident(), ID = ident(), T2 = ident();
const v3 = () => [0, 0, 0];
const A = v3(), B = v3(), K = v3();

/* a round stick between two points of the figure */
function stick(G, P, a, b, r, c, gloss, flash, skin) {
  let x = b[0] - a[0], y = b[1] - a[1], z = b[2] - a[2]; const l = Math.hypot(x, y, z) || .001; x /= l; y /= l; z /= l;
  let ux = -z, uz = x, n = Math.hypot(ux, uz); if (n < .001) { ux = 1; uz = 0; n = 1; } ux /= n; uz /= n;
  const wx = -uz * y, wy = uz * x - ux * z, wz = ux * y;
  Q[0] = ux; Q[1] = x; Q[2] = wx; Q[3] = (a[0] + b[0]) / 2; Q[4] = 0; Q[5] = y; Q[6] = wy; Q[7] = (a[1] + b[1]) / 2; Q[8] = uz; Q[9] = z; Q[10] = wz; Q[11] = (a[2] + b[2]) / 2;
  for (let i = 0; i < 12; i += 4) for (let j = 0; j < 4; j++) M[i + j] = P[i] * Q[j] + P[i + 1] * Q[4 + j] + P[i + 2] * Q[8 + j] + (j === 3 ? P[i + 3] : 0);
  G.add(LOW, M, r, l / 2 + r, r, r, c, gloss, flash, skin);
}
/* upper and lower part with a bend in the middle */
function limb(G, P, a, b, len, ox, oy, oz, r1, r2, c1, c2, flash, s1, s2) {
  const x = b[0] - a[0], y = b[1] - a[1], z = b[2] - a[2], d = Math.hypot(x, y, z) || .001, h = Math.sqrt(Math.max(0, len * len - d * d)) / 2;
  const k = (ox * x + oy * y + oz * z) / (d * d); let px = ox - x * k, py = oy - y * k, pz = oz - z * k; const n = Math.hypot(px, py, pz) || 1; px /= n; py /= n; pz /= n;
  K[0] = (a[0] + b[0]) / 2 + px * h; K[1] = (a[1] + b[1]) / 2 + py * h; K[2] = (a[2] + b[2]) / 2 + pz * h;
  stick(G, P, a, K, r1, c1, .2, flash, s1); stick(G, P, K, b, r2, c2, .2, flash, s2);
}

const HAIR = {
  side(b, c) { b(BOX, 0, .075, -.035, .305, .215, .27, .2, c); b(BOX, -.04, .275, .13, .215, .075, .13, .07, c, -.25, 0, .12); b(MID, .13, .265, .1, .13, .07, .13, .06, c, -.2, 0, -.2); b(BOX, 0, -.07, -.17, .27, .13, .12, .11, c); },
  long(b, c) { b(BOX, 0, .08, -.04, .31, .22, .27, .2, c); b(BOX, 0, -.16, -.17, .3, .3, .13, .12, c); b(MID, -.29, -.1, .03, .055, .24, .09, .05, c); b(MID, .29, -.1, .03, .055, .24, .09, .05, c); b(MID, .08, .23, .17, .2, .07, .1, .06, c, -.2, 0, -.18); },
  afro(b, c) { b(BOX, 0, .17, -.07, .41, .36, .37, .34, c); },
  bun(b, c) { b(BOX, 0, .075, -.045, .305, .215, .27, .2, c); b(MID, 0, .36, -.12, .13, .12, .13, .12, c); b(MID, 0, .22, .15, .24, .06, .09, .055, c, -.3); },
  curly(b, c) { for (const [x, y, z, r] of [[0, .24, .1, .15], [-.19, .2, .06, .14], [.19, .2, .06, .14], [-.12, .25, -.12, .17], [.13, .25, -.12, .17], [-.24, .05, -.12, .13], [.24, .05, -.12, .13], [0, .06, -.23, .19]]) b(MID, x, y, z, r, r, r, r, c); },
  cap(b, c, L) { b(BOX, 0, .11, -.02, .312, .2, .3, .19, L.cap); b(MID, 0, .03, -.33, .2, .025, .15, .024, L.cap, .18); b(MID, 0, .32, -.02, .03, .02, .03, .02, WHITE); b(BOX, 0, -.08, -.17, .27, .11, .12, .1, c); },
  mohawk(b, c) { for (let i = 0; i < 6; i++) { const a = -.75 + i * .52; b(MID, 0, Math.cos(a) * .27 + .02, Math.sin(-a) * .27 + .02, .06, .13, .1, .055, c, -a); } },
  peak(b, c, L) { b(BOX, 0, .0, -.085, .3, .21, .205, .17, c); b(BOX, 0, .13, -.03, .306, .17, .29, .165, L.cap); b(MID, 0, .1, .33, .21, .024, .14, .023, L.cap, .16); b(MID, 0, .305, -.03, .03, .02, .03, .02, WHITE); b(BOX, 0, -.08, -.17, .27, .11, .12, .1, c); },
  toque(b, c, L) { b(BOX, 0, .215, -.035, .31, .16, .285, .155, L.cap); b(BOX, 0, .165, -.015, .322, .056, .3, .054, L.cap2 || WHITE); b(MID, 0, .4, -.03, .085, .085, .085, .08, WHITE); b(MID, 0, .1, .235, .17, .05, .035, .034, c, -.1); b(BOX, 0, .0, -.085, .3, .21, .205, .17, c); b(BOX, 0, -.08, -.16, .275, .11, .12, .1, c); },
  straw(b, c, L) { b(BOX, 0, -.02, -.1, .3, .25, .2, .18, c); b(BOX, 0, .2, -.01, .25, .14, .24, .12, L.cap); b(CYL, 0, .115, 0, .5, .47, .022, .02, L.cap, .06); b(BOX, 0, .145, -.01, .262, .035, .25, .03, ROSE); b(MID, -.29, -.12, .02, .06, .2, .07, .05, c); b(MID, .29, -.12, .02, .06, .2, .07, .05, c); },
  fur(b, c, L) { b(BOX, 0, .0, -.085, .3, .21, .205, .17, c); b(BOX, 0, .24, -.03, .29, .13, .27, .12, L.cap); b(BOX, 0, .185, -.01, .335, .075, .305, .07, L.fur || rgb('#d9c3a2')); for (const s of [-1, 1]) b(MID, s * .3, -.08, -.02, .06, .17, .1, .055, L.cap); b(BOX, 0, -.09, -.17, .27, .13, .12, .11, c); },
  bald() { }
};

/* Draws one figure. p = pose, L = look. */
export function drawToy(G, L, p) {
  const f = p.flash || 0, S = L.size, c = p.crouch || 0, sq = p.squash || 0;
  place(T2, ID, p.x, p.y + .62 * S, p.z, 0, p.ax || 0, 0);
  place(R, T2, 0, 0, 0, p.tip || 0, p.yaw - (p.ax || 0), p.roll || 0, S * L.wide * (1 + sq * .5), S * (1 - sq), S * L.wide * (1 + sq * .5));
  place(R, R, 0, -.62, 0);
  if (p.pitch) place(R, R, 0, .3, 0, p.pitch), place(R, R, 0, -.3, 0);
  const low = -c, chest = .74 - c;
  const box = (k, x, y, z, a, b, d, r, col, gloss = .25, skin = 0, rx = 0, ry = 0, rz = 0) => G.add(k, place(M, R, x, y, z, rx, ry, rz), a, b, d, r, col, gloss, f, skin);
  const tw = p.twist || 0;
  /* legs */
  for (const s of [-1, 1]) {
    const F = s < 0 ? p.fr : p.fl; A[0] = s * .115; A[1] = .4 + low; A[2] = 0; B[0] = F[0]; B[1] = F[1] + .13; B[2] = F[2] - .02;
    limb(G, R, A, B, .36, s * .15, 0, 1, .095, .078, L.shorts, L.sock, f, 0, 0);
    const toe = clamp(-F[1] * .9, -.5, .3);
    box(MID, F[0], F[1] + .075, F[2] + .045, .098, .072, .165, .068, L.shoe, .45, 0, -toe, F[3] || 0);
    box(LOW, F[0], F[1] + .022, F[2] + .045, .102, .024, .172, .022, L.sole, .3, 0, -toe, F[3] || 0);
  }
  box(MID, 0, .44 + low, 0, .215, .125, .172, .12, L.shorts, .2);
  /* body */
  place(H, R, 0, chest, 0, 0, tw, 0); G.add(BOX, place(M, H, 0, 0, 0), .248, .262, .182, .165, L.shirt, .22, f, 0);
  const on = (k, x, y, z, a, b, d, r, col, rx = 0, rz = 0) => G.add(k, place(M, H, x, y, z, rx, 0, rz), a, b, d, r, col, .15, f, 0);
  if (L.plaid) { on(LOW, 0, .02, 0, .035, .255, .189, .03, L.plaid); for (const s of [-1, 1]) on(LOW, s * .135, .0, 0, .026, .235, .18, .022, L.plaid); for (const y of [-.12, .04]) on(MID, 0, y, 0, .254, .026, .188, .024, L.plaid); }
  if (L.bib) { on(MID, 0, -.13, 0, .256, .14, .19, .12, L.bib); on(LOW, 0, .06, .1, .15, .1, .092, .04, L.bib); for (const s of [-1, 1]) { on(LOW, s * .14, .16, .0, .034, .1, .19, .03, L.bib); on(LOW, s * .115, .11, .19, .02, .02, .012, .01, GOLD); } }
  if (L.hood) { on(MID, 0, .2, -.1, .2, .09, .13, .08, L.hood); on(LOW, 0, .235, .03, .17, .04, .15, .035, L.hood); }
  if (L.tie) { on(LOW, 0, .2, .165, .15, .05, .04, .03, WHITE); on(LOW, 0, .17, .19, .035, .032, .02, .015, L.tie); on(LOW, 0, .02, .188, .042, .13, .014, .012, L.tie); }
  if (L.pack && !p.bare) { on(BOX, 0, .02, -.3, .2, .24, .13, .11, L.pack); on(MID, 0, -.06, -.42, .14, .11, .06, .05, L.pack2 || rgb('#c76a1c')); on(MID, 0, .3, -.27, .21, .065, .075, .06, rgb('#4f7fb5')); for (const s of [-1, 1]) on(LOW, s * .15, .06, .0, .034, .2, .2, .03, rgb('#8c4a18')); }
  if (L.back) G.pic(place(M, H, 0, .015, 0, 0, Math.PI), .36, .36, UV[L.back], f, [.248, .262, .182, .165]);
  if (L.crest) G.pic(place(M, H, 0, .035, 0), .2, .1, UV[L.crest], f, [.248, .262, .182, .165]);
  if (L.num !== undefined) G.pic(place(M, H, 0, .02, 0), .25, .25, UV['n' + L.num], f, [.248, .262, .182, .165]);
  /* arms */
  const ct = Math.cos(tw), st = Math.sin(tw);
  for (const s of [-1, 1]) {
    const h = s < 0 ? p.hr : p.hl; A[0] = s * .25 * ct; A[1] = chest + .15; A[2] = -s * .25 * st; B[0] = h[0]; B[1] = h[1] + low; B[2] = h[2];
    limb(G, R, A, B, .47, s * .7, -.6, -.35, .085, .064, L.shirt, L.skin, f, 0, 1);
    box(MID, h[0], h[1] + low, h[2], .096, .09, .096, .088, L.skin, .25, 1);
    if (L.band && s > 0) { K[0] = lerp(A[0], K[0], .6); K[1] = lerp(A[1], K[1], .6); K[2] = lerp(A[2], K[2], .6); box(LOW, K[0], K[1], K[2], .1, .055, .1, .05, L.band, .3); }
  }
  /* head */
  const lh = p.look || 0, nod = p.nod || 0;
  place(H, R, 0, 1.24 + low + (p.pop || 0), .015, nod, tw * .3 + lh, p.tilt || 0);
  const part = (k, x, y, z, a, b, d, r, col, rx = 0, ry = 0, rz = 0, gloss = .2, skin = 0) => G.add(k, place(M, H, x, y, z, rx, ry, rz), a, b, d, r, col, gloss, f, skin);
  part(BOX, 0, 0, 0, .285, .272, .268, .25, L.skin, 0, 0, 0, .25, 1);
  const egg = (x, y, z, a, b, d, col, gloss = .3) => G.add(LOW, place(M, H, x, y, z, 0, 0, 0, a, b, d), 1, 1, 1, 1, col, gloss, f, 0);
  for (const s of [-1, 1]) part(LOW, s * .288, -.02, 0, .045, .07, .055, .045, L.skin, 0, 0, 0, .2, 1);
  HAIR[L.style](part, L.hair, L);
  part(LOW, 0, -.035, .275, .042, .036, .04, .035, L.skin, 0, 0, 0, .3, 1);
  const face = p.face || 'calm', blink = p.blink ? .12 : 1;
  for (const s of [-1, 1]) {
    if (face === 'ouch') { part(LOW, s * .105, .035, .262, .05, .011, .014, .01, INK, 0, 0, s * .55); part(LOW, s * .105, .035, .262, .05, .011, .014, .01, INK, 0, 0, -s * .55); }
    else if (face === 'happy' && !L.glasses) part(LOW, s * .105, .04, .262, .045, .013, .014, .012, INK, 0, 0, -s * .3);
    else { egg(s * .105, .03, .256, .036, .056 * blink, .024, INK, .8); if (blink === 1) egg(s * .105 - .012, .052, .277, .012, .013, .007, WHITE); }
    const br = face === 'mean' ? -.32 : face === 'ouch' ? .35 : face === 'happy' ? .12 : -.08;
    part(LOW, s * .108, face === 'happy' ? .125 : .108, .262, .056, .015, .018, .013, L.stache || L.hair, 0, 0, -s * br);
    if (L.glasses) { G.add(RING, place(M, H, s * .108, .028, .292, 0, s * .12, 0, 1.08, 1, 1), .083, .0105, 0, 0, L.glasses, .9, f); part(LOW, s * .235, .04, .2, .008, .009, .1, .007, L.glasses, 0, s * .35, 0, .9); }
  }
  if (L.glasses) part(LOW, 0, .04, .302, .03, .009, .009, .008, L.glasses, 0, 0, 0, .9);
  if (L.beard) { part(BOX, 0, -.155, .07, .235, .14, .215, .12, L.beard); part(LOW, 0, -.1, .27, .1, .032, .03, .028, L.beard); }
  if (L.stache) { part(LOW, -.045, -.092, .27, .055, .021, .022, .02, L.stache, 0, 0, .2); part(LOW, .045, -.092, .27, .055, .021, .022, .02, L.stache, 0, 0, -.2); }
  if (face === 'happy') { part(LOW, 0, -.145, .245, .075, .042, .03, .03, rgb('#6d1f22')); part(LOW, 0, -.12, .262, .06, .014, .018, .012, WHITE); }
  else if (face === 'ouch') part(LOW, 0, -.15, .245, .045, .052, .03, .03, rgb('#6d1f22'));
  else if (face === 'mean') part(LOW, 0, -.14, .258, .05, .017, .015, .012, WHITE);
  else part(LOW, 0, -.14, .26, .042, .01, .012, .008, rgb('#7c3a30'));
  if (p.tool) {
    const one = p.tool !== 'axe', x = one ? p.hr[0] : (p.hr[0] + p.hl[0]) / 2, y = (one ? p.hr[1] : (p.hr[1] + p.hl[1]) / 2) + low, z = one ? p.hr[2] + .04 : (p.hr[2] + p.hl[2]) / 2; place(H, R, x, y, z, p.ta || 0, 0, p.tz || 0);
    const t = (k, a, b, c, d, e, g, r, col, gloss = .2, rx = 0) => G.add(k, place(M, H, a, b, c, rx), d, e, g, r, col, gloss, f, 0);
    if (p.tool === 'axe') { t(LOW, 0, .26, 0, .03, .5, .036, .025, rgb('#c98f55')); t(MID, 0, .68, .05, .05, .1, .15, .035, rgb('#c23b32'), .5); t(LOW, 0, .68, .2, .022, .13, .05, .02, rgb('#dfe6ec'), .9); p.tip3 = point(H, 0, .7, .2, p.tip3 || v3()); }
    if (p.tool === 'racket') { t(LOW, 0, .1, 0, .026, .16, .026, .02, rgb('#26262c')); t(LOW, 0, .3, 0, .016, .1, .016, .012, rgb('#e23b2e'), .6); G.add(RING, place(M, H, 0, .58, 0, 0, 0, 0, .84, 1, 1), .21, .022, 0, 0, rgb('#e23b2e'), .7, f); for (let i = -2; i <= 2; i++) { t(LOW, i * .06, .58, 0, .004, .19 - Math.abs(i) * .025, .004, .003, WHITE); t(LOW, 0, .58 + i * .07, 0, .165 - Math.abs(i) * .02, .004, .004, .003, WHITE); } }
    if (p.tool === 'cup') { t(LOW, 0, .07, .02, .055, .075, .055, .04, WHITE, .5); t(LOW, 0, .142, .02, .045, .006, .045, .005, rgb('#6b4128')); }
    if (p.tool === 'phone') { t(LOW, 0, .06, 0, .06, .13, .018, .015, INK, .8); t(LOW, 0, .06, -.018, .048, .11, .006, .005, rgb('#8fd6ff')); }
    if (p.tool === 'plane') { for (const q of [-1, 1]) G.add(LOW, place(M, H, q * .1, .13, .02, 0, q * .24, q * .22), .11, .008, .22, .006, WHITE, .1, .3); t(LOW, 0, .08, .04, .007, .05, .25, .005, rgb('#dfe6f6')); }
    if (p.tool === 'stick') { t(LOW, 0, .42, 0, .014, .46, .014, .012, rgb('#8a5f3c')); t(MID, 0, .9, 0, .062, .075, .062, .05, p.toast ? rgb('#e8b878') : rgb('#fff8ee')); }
  }
  /* where a ball sits when this figure holds one */
  const both = p.both ? 1 : 0; p.grip = point(R, both ? (p.hr[0] + p.hl[0]) / 2 : p.hr[0] - .02, (both ? (p.hr[1] + p.hl[1]) / 2 : p.hr[1]) + low + (both ? .02 : .13), (both ? (p.hr[2] + p.hl[2]) / 2 + .08 : p.hr[2] + .07), p.grip || v3());
}

export const UV = {};
/* Numbers, names and boards, painted once onto one picture. */
export function paint(font) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 2048; const x = c.getContext('2d');
  const uv = (n, a, b, w, h) => { UV[n] = [a / 1024, b / 2048, (a + w) / 1024, (b + h) / 2048]; };
  const text = (t, cx, cy, size, col, maxw) => { x.font = `800 ${size}px ${font}`; x.fillStyle = col; x.textAlign = 'center'; x.textBaseline = 'middle'; const w = x.measureText(t).width; x.save(); x.translate(cx, cy); if (maxw && w > maxw) x.scale(maxw / w, 1); x.fillText(t, 0, 0); x.restore(); };
  text('KOPKA', 128, 52, 62, '#fff', 220); text('2', 128, 160, 190, '#fff'); uv('me', 0, 0, 256, 256);
  [4, 7, 10, 13, 9, 1].forEach((n, i) => { const a = 256 + (i % 3) * 128, b = (i / 3 | 0) * 128; text(n, a + 64, b + 70, 118, '#0b6b3d', 110); uv('n' + i, a, b, 128, 128); });
  text('AUT', 760, 66, 92, '#fff', 180); uv('aut', 664, 18, 192, 96);
  const board = (n, y, bg, draw) => { x.fillStyle = bg; x.fillRect(0, y, 1024, 120); draw(y + 62); uv(n, 0, y, 1024, 120); };
  board('b0', 260, '#d3122a', y => { text('AUSTRIA', 256, y, 92, '#fff', 460); text('AUSTRIA', 768, y, 92, '#fff', 460); });
  board('b1', 384, '#ffc21f', y => { text('AUSTRALIA', 256, y, 88, '#0b6b3d', 470); text('AUSTRALIA', 768, y, 88, '#0b6b3d', 470); });
  board('b2', 508, '#0f1230', y => { text("KOPKA'S CANVAS", 512, y, 92, '#6fe0d4', 920); });
  board('b3', 632, '#0f1230', y => { text('DODGEBALL WORLD CHAMPIONSHIPS', 512, y, 74, '#fff', 980); });
  /* neon characters, two rows of six */
  Object.keys(HAN).forEach((k, i) => { const a = (i % 6) * 168, b = 760 + (i / 6 | 0) * 168; drawHan(x, k, a + 18, b + 18, 132, ['#ff3d72', '#2fd0ff', '#ffb02e', '#46f08a', '#c86bff'][i % 5], 9); uv('han-' + k, a, b, 168, 168); });
  /* speech bubbles for people at a window */
  const bubble = (n, i, bg, ink, draw) => { const a = i * 128, b = 1104; x.save(); x.translate(a, b); x.fillStyle = 'rgba(8,11,46,.9)'; const shape = o => { x.beginPath(); x.roundRect(10 - o, 6 - o, 108 + o * 2, 88 + o * 2, 34 + o); x.moveTo(46 - o * 1.4, 90); x.lineTo(64, 122 + o * 1.6); x.lineTo(82 + o * 1.4, 90); x.fill(); }; shape(5); x.fillStyle = bg; shape(0); x.fillStyle = x.strokeStyle = ink; draw(); x.restore(); uv(n, a, b, 128, 128); };
  const mark = (s, y, size) => () => { x.font = `800 ${size}px ${font}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, 64, y); };
  bubble('ask', 0, '#4dffd0', '#06123a', mark('?', 54, 92)); bubble('zz', 1, '#aeb6d6', '#39406b', () => { mark('z', 58, 60)(); x.font = `800 36px ${font}`; x.fillText('z', 92, 34); });
  bubble('dots', 2, '#aeb6d6', '#39406b', () => { for (const d of [36, 64, 92]) { x.beginPath(); x.arc(d, 50, 9, 0, 7); x.fill(); } }); bubble('note', 3, '#aeb6d6', '#39406b', () => { x.lineWidth = 8; x.beginPath(); x.moveTo(56, 70); x.lineTo(56, 24); x.lineTo(86, 32); x.lineTo(86, 44); x.stroke(); x.beginPath(); x.ellipse(47, 72, 13, 10, -.3, 0, 7); x.fill(); });
  bubble('yes', 4, '#ffcf4a', '#7a1c10', () => { x.translate(64, 52); x.scale(2.7, 2.7); x.beginPath(); x.moveTo(0, 11); x.bezierCurveTo(-16, 1, -13, -13, -5.6, -12); x.bezierCurveTo(-2, -11.6, 0, -8, 0, -6.6); x.bezierCurveTo(0, -8, 2, -11.6, 5.6, -12); x.bezierCurveTo(13, -13, 16, 1, 0, 11); x.fill(); });
  bubble('no', 5, '#ff6a5e', '#3a0a10', () => { x.lineWidth = 14; x.lineCap = 'round'; x.beginPath(); x.moveTo(44, 32); x.lineTo(84, 70); x.moveTo(84, 32); x.lineTo(44, 70); x.stroke(); });
  /* what somebody is really worried about: money, safety, rules, nerves */
  const worry = (n, a, b, bg, ink, draw) => { x.save(); x.translate(a, b); const shape = o => { x.beginPath(); x.roundRect(10 - o, 5 - o, 108 + o * 2, 92 + o * 2, 40 + o); x.fill(); x.beginPath(); x.arc(46, 106, 9 + o, 0, 7); x.arc(34, 121, 4.5 + o * .7, 0, 7); x.fill(); }; x.fillStyle = 'rgba(8,11,46,.92)'; shape(5); x.fillStyle = bg; shape(0); x.fillStyle = x.strokeStyle = ink; x.lineCap = x.lineJoin = 'round'; x.translate(64, 51); draw(); x.restore(); uv(n, a, b, 128, 128); };
  worry('t-money', 640, 128, '#ffd34d', '#6b3f06', () => { x.beginPath(); x.arc(0, 0, 33, 0, 7); x.fill(); x.fillStyle = '#ffd34d'; x.beginPath(); x.arc(0, 0, 25, 0, 7); x.fill(); x.fillStyle = '#6b3f06'; x.fillRect(-5, -15, 10, 30); });
  worry('t-safe', 768, 128, '#8fc2ff', '#12316b', () => { x.lineWidth = 9; x.beginPath(); x.arc(0, -10, 16, Math.PI, 0); x.lineTo(16, 2); x.moveTo(-16, -10); x.lineTo(-16, 2); x.stroke(); x.beginPath(); x.roundRect(-27, -4, 54, 38, 9); x.fill(); x.fillStyle = '#8fc2ff'; x.beginPath(); x.arc(0, 11, 6, 0, 7); x.fill(); x.fillRect(-3, 12, 6, 13); });
  worry('t-rules', 896, 128, '#ffffff', '#27396f', () => { x.beginPath(); x.roundRect(-24, -33, 48, 64, 5); x.fill(); x.fillStyle = '#fff'; for (const [y, w] of [[-20, 32], [-9, 32], [2, 22]]) x.fillRect(-16, y, w, 5); x.fillStyle = '#e8372c'; x.beginPath(); x.arc(15, 21, 13, 0, 7); x.fill(); x.fillRect(7, 26, 6, 16); x.fillRect(17, 26, 6, 16); });
  worry('t-nerves', 896, 0, '#ffa9bd', '#a3123a', () => { x.save(); x.scale(2.6, 2.6); x.beginPath(); x.moveTo(0, 12); x.bezierCurveTo(-17, 2, -14, -13, -6, -12); x.bezierCurveTo(-2, -11.6, 0, -8, 0, -6.6); x.bezierCurveTo(0, -8, 2, -11.6, 6, -12); x.bezierCurveTo(14, -13, 17, 2, 0, 12); x.fill(); x.restore(); x.strokeStyle = '#ffa9bd'; x.lineWidth = 5; x.beginPath(); x.moveTo(-34, 0); x.lineTo(-14, 0); x.lineTo(-6, -13); x.lineTo(5, 12); x.lineTo(12, 0); x.lineTo(34, 0); x.stroke(); });
  /* signs over the shops */
  ['CAFÉ', 'BÜCHER', 'BLUMEN', 'TRAFIK', 'WÜRSTEL', 'APOTHEKE', 'MODE', 'BROT', 'NOODLES', 'TAILOR', 'HOTEL', 'OPEN 24H'].forEach((w, i) => { const a = (i % 4) * 256, b = 1244 + (i / 4 | 0) * 72, hk = i > 7; if (hk) { x.shadowColor = ['#ff3d72', '#2fd0ff', '#ffb02e', '#46f08a'][i % 4]; x.shadowBlur = 14; } text(w, a + 128, b + 38, 56, '#ffffff', 236); x.shadowBlur = 0; uv('w' + i, a + 2, b + 2, 252, 68); });
  /* what is on the big screen behind a stage */
  const slide = (n, i, bg, bg2, draw) => { const a = (i % 2) * 512, b = 1464 + (i >> 1) * 290, g = x.createLinearGradient(a, b, a + 300, b + 288); g.addColorStop(0, bg); g.addColorStop(1, bg2); x.fillStyle = g; x.fillRect(a, b, 512, 288); draw(a + 256, b); uv(n, a + 2, b + 2, 508, 284); };
  slide('prize', 0, '#1d2766', '#0d1240', (a, b) => { text('STATE PRIZE', a, b + 108, 72, '#ffcf4a', 450); text('for Digitalization 2019', a, b + 178, 38, '#ffffff', 440); });
  slide('final', 1, '#ffcf4a', '#ff9d3d', (a, b) => { text('FINALIST', a, b + 124, 108, '#14194a', 470); text('Workheld', a, b + 212, 50, '#14194a', 440); });
  slide('forum', 2, '#1378a8', '#0a2a5c', (a, b) => { x.fillStyle = 'rgba(255,255,255,.17)'; for (let i = -8; i <= 8; i++) for (let j = -8; j <= 8; j++) { const q = i * i + j * j; if (q < 66) { x.beginPath(); x.arc(a + Math.sin(i / 8.4 * 1.45) * 128, b + 150 + Math.sin(j / 8.4 * 1.45) * 128, 2.2 + (66 - q) / 26, 0, 7); x.fill(); } } text('Towards Global', a, b + 104, 56, '#ffffff', 450); text('Digital Readiness', a, b + 162, 56, '#ffcf4a', 450); text('World Leaders Forum, Frankfurt 2022', a, b + 228, 25, '#ffffff', 440); });
  /* the whole masterclass on one small picture */
  { const a = 768, b = 1104, g = x.createLinearGradient(a, b, a + 200, b + 128); g.addColorStop(0, '#1f9c90'); g.addColorStop(1, '#0c4a58'); x.fillStyle = g; x.fillRect(a, b, 256, 128); [['1', 'Listen'], ['2', 'Listen'], ['3', 'Answer']].forEach(([n, w], i) => { const y = b + 28 + i * 37; x.fillStyle = i === 2 ? '#ffcf4a' : '#ffffff'; x.beginPath(); x.arc(a + 52, y - 1, 14, 0, 7); x.fill(); text(n, a + 52, y, 21, '#0c4a58'); x.font = `800 34px ${font}`; x.textAlign = 'left'; x.fillStyle = i === 2 ? '#ffcf4a' : '#ffffff'; x.fillText(w, a + 80, y); }); uv('class', a + 2, b + 2, 252, 124); }
  /* two pieces of road: straight on, and a bend from the top to the right */
  const road = (n, a, line) => { const b = 1758; x.save(); x.beginPath(); x.rect(a, b, 256, 256); x.clip(); x.translate(a, b); for (const [w, c] of [[136, 'rgba(110,82,46,.35)'], [118, '#9c7848'], [104, '#e6c98f'], [74, '#f3deb0']]) { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); line(0); x.stroke(); } let s = 7; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 46; i++) { const o = (rnd() - .5) * 92, q = rnd() * 256, k = rnd() * 1.57, r = 128 + o; x.fillStyle = ['#d6b67a', '#c9a567', '#fbeccb'][i % 3]; x.beginPath(); x.ellipse(n === 'way' ? 128 + o : 256 - r * Math.cos(k), n === 'way' ? q : r * Math.sin(k), 3 + rnd() * 7, 3 + rnd() * 4, rnd() * 3, 0, 7); x.fill(); } x.strokeStyle = '#ffffff'; x.lineWidth = 9; x.lineCap = 'round'; x.setLineDash([22, 29]); x.lineDashOffset = -14; x.beginPath(); line(1); x.stroke(); x.restore(); uv(n, a + 1, b + 1, 254, 254); };
  road('way', 512, () => { x.moveTo(128, 0); x.lineTo(128, 256); }); road('bend', 768, () => { x.arc(256, 0, 128, Math.PI, Math.PI / 2, true); });
  return c;
}

/* ---------- the ball ---------- */
const CREAM = rgb('#fff6e8'), STRIPE = rgb('#ff5a36');
export function drawBall(G, b, sp, k = 1) {
  place(M, ID, b.x, b.y, b.z, sp.a, sp.h, 0, 1, 1, 1);
  const r = BALL * 1.12 * k; G.add(BOX, M, r, r, r, r, CREAM, .55, sp.flash || 0, 0);
  G.add(RING, M, r * .985, r * .13, 0, 0, STRIPE, .5, sp.flash || 0); place(M, M, 0, 0, 0, 0, Math.PI / 2, 0); G.add(RING, M, r * .985, r * .13, 0, 0, STRIPE, .5, sp.flash || 0);
}
