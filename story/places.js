/* The places of the story: the farm in three seasons and the camp fire by the lake. Each one paints its ground, puts up its scenery and says where you can walk. */
import { rgb } from './gl.js';
import { kit, pine, tree, bush, rock, tuft, flower, fence, mountain, barn, cabin, truck, sign, stump, log, woodpile, pump, bales, pumpkin, cabbage, canoe, pier, tent } from './nature.js';

const FLOWERS = ['#ffffff', '#ff9ecd', '#ffd166', '#b79cff', '#ff7f6b'];
export const SEASONS = [
  { name: 'summer', grass: '#78ab4b', dark: '#568c3a', light: '#92bd5b', dirt: '#c79a68', soil: '#7b5237', sand: '#e6cf9c', pine: ['#2f7048', '#3a8053', '#296243'], leaf: ['#66aa45', '#7fbb4f', '#5a9b40'], tuft: '#5a9a37', barn: '#b8372c', barnDark: '#9c2c23',
    env: { kind: 'land', light: [-.5, .72, .5], sun: [2.15, 1.86, 1.42], sky: [.46, .6, .86], gnd: [.24, .27, .14], rim: [.4, .5, .6], fog: rgb('#c4e2f2'), fogZ: [32, 130], top: rgb('#3f97dd'), hor: rgb('#cfe9f4'), deep: rgb('#2a86a8'), exp: .82, clouds: .95, far: 150, stillShade: true } },
  { name: 'autumn', grass: '#a3954f', dark: '#80793d', light: '#b9a45c', dirt: '#b98a5c', soil: '#6d4730', sand: '#dcc190', pine: ['#33654a', '#3e7355', '#2d5a42'], leaf: ['#e8912d', '#d95f2b', '#f0b93c', '#c94a2c'], tuft: '#a08a35', barn: '#37708f', barnDark: '#2c5c77',
    env: { kind: 'land', light: [-.74, .5, .42], sun: [2.5, 1.66, .92], sky: [.48, .5, .66], gnd: [.27, .22, .13], rim: [.75, .5, .3], fog: rgb('#f3d9b4'), fogZ: [28, 125], top: rgb('#6f9fcb'), hor: rgb('#fbe0b2'), deep: rgb('#3b7f93'), exp: .82, clouds: .7, far: 150, stillShade: true } },
  { name: 'winter', grass: '#edf3fa', dark: '#cfdded', light: '#ffffff', dirt: '#bccadb', soil: '#a9b7ca', sand: '#dfe8f2', pine: ['#2d5a50', '#35665a', '#264e46'], leaf: ['#e4edf7'], tuft: '#a9a38a', barn: '#a03a35', barnDark: '#85302c', snow: true, bare: true, glow: .9,
    env: { kind: 'land', light: [.62, .46, .5], sun: [1.12, .86, .92], sky: [.42, .5, .84], gnd: [.27, .3, .44], rim: [.5, .5, .85], fog: rgb('#c9c3e2'), fogZ: [26, 120], top: rgb('#5a6fb4'), hor: rgb('#f1c9cf'), deep: rgb('#3d6a94'), exp: .86, clouds: .5, far: 150, stillShade: true } }
];
export const NIGHT = { kind: 'land', light: [.45, .62, -.35], sun: [.2, .27, .5], sky: [.055, .08, .19], gnd: [.03, .035, .06], rim: [.16, .24, .55], fog: rgb('#1d2c5e'), fogZ: [26, 150], top: rgb('#070b2a'), hor: rgb('#2a3f7c'), deep: rgb('#0c2348'), exp: 1.25, stars: 1.5, clouds: 0, far: 150, stillShade: true, lamp: [0, .75, 0, 1], lampC: [3.1, 1.32, .42], shade: [0, -.5, 7] };

/* A painter that works in world units. */
export function painter(w, d, cx, cz, n = 1024) {
  const c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'); x.setTransform(n / w, 0, 0, n / d, n / 2 - cx * n / w, n / 2 - cz * n / d); let s = 5; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
  const mix = (a, k) => a + Math.round(k * 255).toString(16).padStart(2, '0');
  const P = { c, x, rnd,
    fill(col) { x.fillStyle = col; x.fillRect(cx - w, cz - d, w * 2, d * 2); },
    blob(a, b, r, col, k, sy = 1) { x.save(); x.translate(a, b); x.scale(1, sy); const g = x.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, mix(col, k)); g.addColorStop(.6, mix(col, k * .6)); g.addColorStop(1, mix(col, 0)); x.fillStyle = g; x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill(); x.restore(); },
    patches(n, col, r0, r1, k) { for (let i = 0; i < n; i++) P.blob(cx + (rnd() - .5) * w, cz + (rnd() - .5) * d, r0 + rnd() * (r1 - r0), col, k * (.5 + rnd() * .5), .55 + rnd() * .4); },
    blades(n, cols) { x.lineWidth = .035; x.lineCap = 'round'; for (let i = 0; i < n; i++) { const a = cx + (rnd() - .5) * w, b = cz + (rnd() - .5) * d; x.strokeStyle = mix(cols[rnd() * cols.length | 0], .4 + rnd() * .3); x.beginPath(); x.moveTo(a, b); x.lineTo(a + (rnd() - .5) * .1, b - .1 - rnd() * .12); x.stroke(); } },
    /* a soft trodden way through a list of points */
    way(pts, r, col) { for (const [q, k] of [[1.35, .22], [1.12, .45], [.92, .75], [.7, .9]]) { x.strokeStyle = mix(col, k); x.lineWidth = r * 2 * q; x.lineCap = x.lineJoin = 'round'; x.beginPath(); pts.forEach(([a, b], i) => { if (!i) x.moveTo(a, b); else { const [e, f] = pts[i - 1]; x.quadraticCurveTo(e, f, (a + e) / 2, (b + f) / 2); } }); x.lineTo(...pts[pts.length - 1]); x.stroke(); } },
    dots(pts, r, n, cols, spread) { for (let i = 0; i < n; i++) { const q = rnd() * (pts.length - 1), j = q | 0, k = q - j, a = pts[j][0] + (pts[j + 1][0] - pts[j][0]) * k + (rnd() - .5) * r * 2 * spread, b = pts[j][1] + (pts[j + 1][1] - pts[j][1]) * k + (rnd() - .5) * r * 2 * spread; x.fillStyle = mix(cols[rnd() * cols.length | 0], .5); x.beginPath(); x.ellipse(a, b, .03 + rnd() * .06, .02 + rnd() * .04, rnd() * 3, 0, 7); x.fill(); } },
    /* water: takes the paint away towards the lake, softly at the edge */
    lake(edge, sand) { const top = cz - d; x.save(); for (const [o, k] of [[1.1, .35], [.75, .6], [.45, .95]]) { x.fillStyle = mix(sand, k); x.beginPath(); x.moveTo(cx - w, top); for (let a = cx - w; a <= cx + w; a += .3) x.lineTo(a, edge(a) + o); x.lineTo(cx + w, top); x.fill(); } x.globalCompositeOperation = 'destination-out'; for (let i = 0; i <= 14; i++) { x.fillStyle = 'rgba(0,0,0,.2)'; x.beginPath(); x.moveTo(cx - w, top); for (let a = cx - w; a <= cx + w; a += .3) x.lineTo(a, edge(a) + .18 - i * .1); x.lineTo(cx + w, top); x.fill(); } x.restore(); } };
  return P;
}
const far = (K, S, night) => {
  const m = night ? ['#26345f', '#2c3c6b', '#223059'] : S.snow ? ['#8792b3', '#7c88ab', '#939dbb'] : ['#7c93a6', '#6d879b', '#8a9fb0'], cap = night ? '#6f83bd' : '#ffffff';
  for (const [x, z, r, h, i] of [[-34, -72, 20, 24, 0], [-13, -78, 19, 29, 1], [9, -74, 20, 23, 2], [31, -76, 22, 27, 0], [55, -70, 20, 21, 1], [-58, -68, 22, 20, 2]]) mountain(K, x, z, r, h, m[i], cap);
  const g = night ? '#16233f' : S.snow ? '#dfe8f2' : S.name === 'autumn' ? '#8e8a45' : '#5b8f4a'; K.home(); K.big(-22, -.3, -40, 26, 1.1, 4, 1, g); K.big(24, -.3, -42, 30, 1.4, 5, 1.2, g); K.big(2, -.4, -46, 30, 1.4, 4, 1.1, g);
  K.seed(77); for (let i = 0; i < 30; i++) { const x = -46 + i * 3.2 + K.rnd() * 1.6, s = 1.7 + K.rnd() * 1.3, z = -39 - K.rnd() * 4, c = K.pick(night ? ['#122038', '#16263f'] : S.pine); K.home(); K.tube(x, s * 1.3, z, .75 * s, .04, 1.2 * s, c); }
};

/* ---------- the farm ---------- */
export const FARM = { stump: [-3.1, -2.7], pump: [2.4, -3.3], bed: [6.6, 2.0], pen: [-6.7, 1.9, 2.6, 2.0], lane: 6.4, fireplace: [0, 0] };
export const shore = x => -8.9 + Math.sin(x * .45) * .5 + Math.sin(x * 1.1 + 2) * .2;
export function buildFarm(G, i) {
  const S = SEASONS[i], K = kit(G), P = painter(26, 26, 0, 0); G.clearStill(); G.env = S.env; K.seed(23 + i);
  P.fill(S.grass); P.patches(46, S.dark, 1, 3.2, .5); P.patches(40, S.light, .6, 2.4, .5); if (!S.snow) P.blades(5200, [S.dark, S.light, S.tuft]); else P.blades(260, ['#a9a38a', '#c4d3e6']);
  const road = [[1.2, 14], [.6, 9], [.2, 5], [.4, 1.5], [0, -1.6]], w1 = [[0, -1], [-1.6, -2], [-3.1, -2.8]], w2 = [[.3, -1], [1.6, -2.2], [2.4, -2.6], [5.4, -2.7]], w3 = [[.3, 2.4], [-2, 2.2], [-3.9, 2]], w4 = [[.4, 2.4], [2.4, 2.2], [4.4, 2]], w5 = [[-.2, -1.4], [-1, -4.6], [-1.6, -8.2]], w6 = [[-2.8, -2.8], [-5, -3], [-7.4, -3.4]];
  P.way(road, 1.05, S.dirt); for (const w of [w1, w2, w3, w4, w5, w6]) P.way(w, .5, S.dirt); P.blob(0, -1.2, 2.6, S.dirt, .9, .7); P.blob(-3.1, -2.9, 1.7, S.dirt, .8, .75); P.blob(2.4, -3.1, 1.2, S.dirt, .8, .75);
  P.dots(road, 1, 240, ['#8a6242', '#e8caa0', '#a9a29a'], .9); P.x.strokeStyle = S.snow ? '#9fb0c6aa' : '#9a7048aa'; P.x.lineWidth = .16; for (const o of [-.42, .42]) { P.x.beginPath(); road.forEach(([a, b], n) => n ? P.x.lineTo(a + o, b) : P.x.moveTo(a + o, b)); P.x.stroke(); }
  P.blob(-6.7, 1.9, 3.3, S.dirt, .75, .75); P.dots([[-8.8, 1.9], [-4.6, 1.9]], 1.6, 160, ['#e0c25c', '#8a6242'], 1);
  for (let r = 0; r < 3; r++) { P.x.fillStyle = S.soil; P.x.beginPath(); P.x.roundRect(4.5, .85 + r * 1.0, 4.4, .72, .3); P.x.fill(); }
  P.lake(shore, S.sand); G.ground(P.c, 0, 0, 26, 26);

  far(K, S); K.seed(31 + i);
  barn(K, 7.0, -5.6, S, -.1); cabin(K, -7.3, -5.7, S, .16); woodpile(K, -3.5, -5.3, S); stump(K, ...FARM.stump); pump(K, ...FARM.pump); truck(K, 4.3, 6.6, -.55, S); sign(K, -1.9, 7.9, S); if (i < 2) bales(K, 9.6, -2.2, S);
  pier(K, -1.6, -8.5, 4.2, S); canoe(K, .1, i === 2 ? .1 : -.02, i === 2 ? -7.9 : -9.9, .5);
  /* chicken yard */
  const [px, pz, pw, pd] = FARM.pen, c = S.snow ? '#b89c80' : '#c9a883'; fence(K, px - pw, pz - pd, px + pw, pz - pd, c); fence(K, px - pw, pz + pd, px + pw, pz + pd, c); fence(K, px - pw, pz - pd, px - pw, pz + pd, c); fence(K, px + pw, pz - pd, px + pw, pz - .5, c); fence(K, px + pw, pz + .5, px + pw, pz + pd, c);
  K.at(px - 1.75, 0, pz - 1.3, .2); K.box(0, .62, 0, .55, .36, .42, .05, S.barn); for (const s of [-1, 1]) { K.box(s * .32, 1.12, 0, .4, .04, .54, .03, S.snow ? '#fff' : '#f4efe6', { rz: -s * .62 }); K.lo(s * .45, .16, .3, .04, .18, .04, .03, '#7a563c'); K.lo(s * .45, .16, -.3, .04, .18, .04, .03, '#7a563c'); } K.lo(0, .55, .43, .17, .2, .02, .02, '#2c1d16'); K.lo(0, .2, .72, .14, .02, .38, .015, '#a87f55', { rx: .62 });
  /* the vegetable garden */
  for (let r = 0; r < 3; r++) { K.home(); K.box(6.7, .04, 1.21 + r, 2.15, .1, .27, .1, S.soil); for (let n = 0; n < 8; n++) { const x = 4.85 + n * .53, z = 1.21 + r; if (i === 1 && r === 0) { if (n % 2) pumpkin(K, x, z, .85); } else if (r === 2 || i === 2) { if (i < 2) cabbage(K, x, z); else if (n % 3 === 0) K.home().ball(x, .13, z, .14, '#fff'); } else for (let q = 0; q < 5; q++) K.home().lo(x + Math.cos(q * 1.26) * .06, .27, z + Math.sin(q * 1.26) * .06, .02, .17, .02, .015, q % 2 ? '#4f9a3c' : '#63ad48', { rz: -Math.cos(q * 1.26) * .5, rx: Math.sin(q * 1.26) * .5, sp: -2, ph: x }); } }
  fence(K, 4.1, 3.75, 9.2, 3.75, c); fence(K, 9.2, .4, 9.2, 3.75, c);
  /* woods around it */
  for (const [x, z, s] of [[-10.4, -7.4, 1.5], [-12, -5.2, 1.8], [-11.4, -2.6, 1.35], [-13.6, -1, 1.9], [-12.4, 1.4, 1.6], [-14.4, 3.6, 2], [-13.4, 7.4, 1.7], [10.8, -7.6, 1.6], [12.6, -5.6, 1.9], [11.6, -3.4, 1.4], [13.6, -1.2, 1.9], [12.2, 1.6, 1.5], [14.2, 4.6, 2], [12.8, 7.4, 1.6], [3.4, -7.7, 1.15], [-4.9, -8, 1.2], [-15.6, -8, 1.7], [15.8, -8, 1.9]]) pine(K, x, z, s, S);
  for (const [x, z, s] of [[-10.2, 4.6, 1.05], [10.7, 5.6, 1.15], [-10.4, -.4, .95], [10.6, -.6, 1.0], [-9.4, 9.8, 1.2], [9.6, 9.6, 1.2]]) tree(K, x, z, s, S);
  for (const [x, z, s] of [[-4.9, -4.1, 1], [4.4, -4.4, .9], [-9.9, -3.4, 1.1], [9.9, 4.6, 1], [-3.3, 5.6, .9], [7.2, 8.4, 1.1], [-5.6, 5.2, 1]]) bush(K, x, z, s, S);
  for (const [x, z, s] of [[-3.4, -8.3, 1.1], [1.6, -8.4, 1], [5.4, -8.7, 1.3], [-6.6, -8.7, 1.2], [8.4, -8.6, 1.1], [2.6, 5, .7], [-2.6, .4, .6], [-9.4, 7.2, .8]]) rock(K, x, z, s, S.snow ? '#b4c0d2' : '#a2a9a8');
  const clear = (x, z) => Math.abs(x) < 1.7 && z > -2.6 || Math.hypot(x, z + 1.2) < 3 || x > 4 && x < 9.4 && z > .3 && z < 3.9 || Math.abs(x - px) < 2.7 && Math.abs(z - pz) < 2.1 || z < -8.2 || x > 4 && x < 10 && z < -3 || x < -4.6 && x > -10 && z < -3.7;
  for (let n = 0; n < (S.snow ? 26 : 150); n++) { const x = (K.rnd() - .5) * 23, z = -8 + K.rnd() * 18; if (!clear(x, z)) tuft(K, x, z, S.tuft, .8 + K.rnd() * .7); }
  if (!i) for (let n = 0; n < 95; n++) { const x = (K.rnd() - .5) * 22, z = -8 + K.rnd() * 18; if (!clear(x, z)) flower(K, x, z, K.pick(FLOWERS)); }
  if (i === 1) for (let n = 0; n < 120; n++) K.home().lo((K.rnd() - .5) * 22, .02, -8 + K.rnd() * 18, .06, .008, .045, .007, K.pick(S.leaf), { ry: K.rnd() * 3 });
  return { S, walls: [[7.0, -5.6, 2.6, 2.4], [-7.3, -5.7, 2.3, 1.9], [-3.5, -5.3, 1.3, .6], [6.7, 2.2, 2.4, 1.5], [px, pz - pd, pw, .12], [px, pz + pd, pw, .12], [px - pw, pz, .12, pd], [px + pw, pz - 1.25, .12, .75], [px + pw, pz + 1.25, .12, .75], [px - 1.75, pz - 1.3, .7, .6], [10.1, -2.2, 1.2, .7]],
    posts: [[...FARM.stump, .5], [...FARM.pump, .5], [4.3, 6.6, 1.45], [4.9, 7.6, .9], [3.7, 5.6, .9], [-1.9, 7.9, .8], [-3.3, 5.6, .4], [-5.6, 5.2, .4], [-10.2, 4.6, .5], [10.7, 5.6, .5], [2.6, 5, .35], [3.4, -7.7, .5], [-4.9, -8, .5], [-4.9, -4.1, .4], [4.4, -4.4, .4]],
    inside: (x, z) => x > -10.9 && x < 10.9 && z < 9.4 && z > shore(x) + .75 || Math.abs(x + 1.6) < .42 && z > -12.3 && z < -7 };
}

/* ---------- the camp fire: where the story is told ---------- */
export function buildCamp(G, snow = false) {
  const S = { ...SEASONS[snow ? 2 : 0], pine: ['#1f4a44', '#24544c', '#1a413c'], leaf: ['#2f5e44'], tuft: '#3f6d42' }, K = kit(G), P = painter(26, 26, 0, 0); G.clearStill(); G.env = NIGHT; K.seed(51); const edge = x => -3.6 + Math.sin(x * .6 + 1) * .35 + Math.sin(x * 1.5) * .12;
  if (snow) { P.fill('#dfe7f3'); P.patches(46, '#c3d1e6', 1, 3, .5); P.patches(30, '#f6faff', .6, 2, .5); } else { P.fill('#4d7f45'); P.patches(46, '#39653a', 1, 3, .5); P.patches(30, '#648f4c', .6, 2, .5); P.blades(4200, ['#39653a', '#6f9a55', '#4a7a3d']); } P.blob(0, 0, 3, '#b08a5e', .95, .72); P.blob(0, 0, 1.6, '#caa273', .8, .7); P.blob(0, 0, .7, '#3a2a22', .9, .8); P.dots([[-2, 0], [2, 0]], 1.2, 130, ['#8a6242', '#d8b98c', '#77706a'], 1); P.lake(edge, snow ? '#d5deeb' : '#c9ab78'); G.ground(P.c, 0, 0, 26, 26);
  far(K, S, true); K.seed(9);
  for (let i = 0; i < 10; i++) { const a = i * .628; rock(K, Math.cos(a) * .62, Math.sin(a) * .62, .42, '#8b8780'); } for (const r of [.4, 1.5, 2.6]) log(K, 0, .12, 0, .42, .075, r, '#5b3f2d');
  log(K, -1.85, .24, .1, .8, .25, 1.35); log(K, 1.85, .24, .1, .8, .25, 1.75); tent(K, 4.5, -1.6, -.55); canoe(K, -4.1, .08, -2.5, 1.15);
  for (const [x, z, s] of [[-6.2, -1.4, 1.35], [-7.8, -3, 1.7], [-7.4, .8, 1.5], [-9.6, -.6, 1.9], [6.9, -3.2, 1.6], [7.8, -.4, 1.45], [9.4, -2.2, 1.9], [-10.8, -3.6, 2], [11.4, -3.8, 2.1], [6.2, 1.8, 1.2], [-6, 3, 1.3]]) pine(K, x, z, s, S);
  for (const [x, z, s] of [[-3, -3, 1], [2.4, -3.2, 1.2], [3.2, -3, .7], [-5.2, -3.1, 1.1], [3.4, 1.7, .6]]) rock(K, x, z, s, snow ? '#a9b6c9' : '#7f8a96');
  if (snow) { K.home(); for (const [x, z, a] of [[4.5, -1.6, -.55]]) { K.at(x, 0, z, a); for (const q of [-1, 1]) K.box(q * .4, 1.02, 0, .035, .6, 1.13, .03, '#eef4fb', { rz: q * .62 }); } }
  for (let n = 0; n < (snow ? 12 : 90); n++) { const x = (K.rnd() - .5) * 15, z = -2.8 + K.rnd() * 7; if (Math.hypot(x, z * 1.3) > 3) tuft(K, x, z, S.tuft, .8 + K.rnd() * .6); }
  return { S };
}
