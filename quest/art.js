/* The drawings. Every figure is cut out of a few large pictures, atlas.js says where. All sizes are in map units, the feet are at 0, 0. */
import { PICS, F } from './atlas.js';

export { F };
export const INK = '#1d1838', TAU = Math.PI * 2, hyp = Math.hypot, clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, k) => a + (b - a) * k, ease = k => k * k * (3 - 2 * k), rnd = (a, b) => a + Math.random() * (b - a), any = l => l[Math.random() * l.length | 0];
const pics = [], tiles = [], TILES = ['ground0', 'ground1', 'ground2', 'ground3'];
let bloom = null;
const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => { (i.decode ? i.decode().catch(() => { /* it is drawn anyway */ }) : Promise.resolve()).then(() => ok(i)); }; i.onerror = () => no(new Error('missing: ' + src)); i.src = src; });
/* loads everything and says how far it is */
export async function loadArt(step) {
  const all = [...PICS, ...TILES, 'bloom']; let n = 0;
  await Promise.all(all.map(async (k, i) => { let im; try { im = await load(`art/${k}.webp`); } catch { im = await load(`art/${k}.webp?2`); } if (i < PICS.length) pics[i] = im; else if (k === 'bloom') bloom = im; else tiles[i - PICS.length] = im; step(++n / all.length); }));
}

/* what the picture shows: S pixels for one unit, the point x, y is in the middle */
export const V = { S: 40, x: 0, y: 0, w: 10, h: 10, ox: 0, oy: 0 };
export const seen = (x, y, r) => Math.abs(x - V.x) < V.w / 2 + r && Math.abs(y - V.y) < V.h / 2 + r;
/* puts one figure on the picture. sx, sy: stretch, a negative sx is the mirror image. lean: like a tree in the wind */
export function put(c, n, x, y, sx = 1, sy = Math.abs(sx), rot = 0, lean = 0) {
  const f = F[n], S = V.S; if (rot) { const k = Math.cos(rot) * S, s = Math.sin(rot) * S; c.setTransform(k * sx, s * sx, -s * sy, k * sy, V.ox + x * S, V.oy + y * S); } else c.setTransform(S * sx, 0, -S * lean * sy, S * sy, V.ox + x * S, V.oy + y * S);
  c.drawImage(pics[f[0]], f[1], f[2], f[3], f[4], -f[5], -f[6], f[7], f[8]);
}
/* only the upper part of a figure, for people who stand in the wheat or for a tower that gets smaller. k: how much of it from the top (or from the bottom) */
export function part(c, n, x, y, s, k, low) { const f = F[n], S = V.S, m = Math.abs(s); c.setTransform(S * s, 0, 0, S * m, V.ox + x * S, V.oy + y * S); if (low) c.drawImage(pics[f[0]], f[1], f[2] + f[4] * (1 - k), f[3], f[4] * k, -f[5], -f[6] + f[8] * (1 - k), f[7], f[8] * k); else c.drawImage(pics[f[0]], f[1], f[2], f[3], f[4] * k, -f[5], -f[6], f[7], f[8] * k); }
/* a transform for things that are drawn with lines */
export const at = (c, x, y, s = 1) => c.setTransform(V.S * s, 0, 0, V.S * s, V.ox + x * V.S, V.oy + y * V.S);
export function ground(c) { c.setTransform(V.S, 0, 0, V.S, V.ox, V.oy); for (let i = 0; i < 4; i++) { const x = i % 2 * 21, y = (i >> 1) * 14; if (x + 21.1 > V.x - V.w / 2 && x < V.x + V.w / 2 && y + 14.1 > V.y - V.h / 2 && y < V.y + V.h / 2) c.drawImage(tiles[i], x, y, 2024 / 96, 1352 / 96); } }
/* the King's dead land in bloom, it grows out of the middle */
export function heal(c, k, box) { if (k <= 0) return; const [x, y, w, h] = box; at(c, 0, 0); if (k < 1) { c.save(); c.beginPath(); c.arc(x + w / 2, y + h / 2, k * w * .62, 0, TAU); c.clip(); c.drawImage(bloom, x, y, w, h); c.restore(); } else c.drawImage(bloom, x, y, w, h); }
/* a flat shadow, a little to the right because the light comes from the left */
export function shadow(c, x, y, w, a = .3, k = .36) { c.setTransform(V.S * w, 0, 0, V.S * w * k, V.ox + (x + w * .16) * V.S, V.oy + y * V.S); c.fillStyle = `rgba(26,18,60,${a})`; c.beginPath(); c.arc(0, 0, 1, 0, TAU); c.fill(); }

/* ---------- words as ready pictures ---------- */
const words = new Map(), FONT = '"Bricolage Grotesque", "Arial Black", system-ui, sans-serif'; export const font = (px, w = 800, it = '') => `${it} ${w} ${px}px ${FONT}`;
export function word(text, o = {}) {
  const key = text + (o.k || ''); let q = words.get(key); if (q) return q; const px = 44, e = document.createElement('canvas'), c = e.getContext('2d'), f = font(px, o.w || 800, o.it ? 'italic' : ''); c.font = f; const line = o.line ? px * .24 : 0, w = c.measureText(text).width, pad = o.box ? px * .5 : line + 3; e.width = Math.ceil(w + pad * 2); e.height = Math.ceil(px * (o.box ? 1.62 : 1.3) + line); c.font = f; c.textBaseline = 'middle'; c.lineJoin = 'round';
  if (o.box) { const h = e.height - 12, r = h * .42; c.beginPath(); c.moveTo(r + 3, 3); c.lineTo(e.width - r - 3, 4); c.quadraticCurveTo(e.width - 3, 5, e.width - 3, h / 2); c.quadraticCurveTo(e.width - 3, h, e.width - r, h - 1); c.lineTo(e.width / 2 + 8, h); c.lineTo(e.width / 2 - 3, h + 10); c.lineTo(e.width / 2 - 9, h); c.lineTo(r, h - 2); c.quadraticCurveTo(3, h, 3, h / 2); c.quadraticCurveTo(3, 4, r + 3, 3); c.closePath(); c.fillStyle = o.box; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke(); }
  if (line) { c.lineWidth = line * 2; c.strokeStyle = o.line; c.strokeText(text, pad, e.height / 2); } c.fillStyle = o.col || INK; c.fillText(text, pad, o.box ? (e.height - 12) / 2 + 3 : e.height / 2); q = { e, w: e.width / px, h: e.height / px }; if (words.size > 220) words.clear(); words.set(key, q); return q;
}
/* h: height of the letters in units */
export function say(c, q, x, y, h, rot = 0, sq = 1) { const S = V.S * h, k = Math.cos(rot) * S, s = Math.sin(rot) * S; c.setTransform(k * sq, s * sq, -s, k, V.ox + x * V.S, V.oy + y * V.S); c.drawImage(q.e, -q.w / 2, -q.h / 2, q.w, q.h); }
/* somebody's head for the talk window and the small badges */
export function face(e, n, size, bg = '#ffe9b8') { const f = F[n], c = e.getContext('2d'); e.width = e.height = size; const p = FACES[n.replace(/\d$/, '')] || FACES[n] || [.5, .02, .56], q = f[4] * p[2], sx = f[1] + f[5] / f[7] * f[3] - q / 2 + (p[0] - .5) * f[3], sy = f[2] + f[4] * p[1] - q * .06; c.fillStyle = bg; c.fillRect(0, 0, size, size); c.drawImage(pics[f[0]], sx, sy, q, q, 0, 0, size, size); return e; }
const FACES = { farmer: [.5, 0, .66], founder: [.58, 0, .56], post: [.42, 0, .56], courier: [.6, 0, .54], gate: [.46, 0, .52], boy: [.5, .02, .56], seven: [.52, 0, .52], coach: [.5, 0, .5], granny: [.55, 0, .6], k: [.42, .02, .56], p: [.5, .08, .7], hen: [.76, 0, .62], sd: [.5, .01, .56], talk: [.42, .01, .56], arms: [.46, .01, .56], cheer: [.5, .01, .56], hit: [.3, .01, .56] };
/* the same, for a transform that is already set */
export const pic = (c, n, x, y) => { const f = F[n]; c.drawImage(pics[f[0]], f[1], f[2], f[3], f[4], x, y, f[7], f[8]); };
/* the large picture a figure comes from */
export const art = n => pics[F[n][0]];
/* one thing alone on a small picture of the page */
export function icon(e, n, size = 160) { const f = F[n], c = e.getContext('2d'), k = Math.min(size / f[3], size / f[4]) * .94; e.width = e.height = size; c.drawImage(pics[f[0]], f[1], f[2], f[3], f[4], (size - f[3] * k) / 2, (size - f[4] * k) / 2, f[3] * k, f[4] * k); return e; }
