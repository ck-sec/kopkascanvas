/* The land: one island in the shape of a C around a bay. The ground is painted once in squares, everything that stands on it is a small picture that is drawn once and then only copied. */
import { P, TAU, box, clamp, curve, dark, dice, ease, figure, hyp, mix, oval, pale, sheet, wide, write } from './pen.js';
import { THINGS } from './things.js';

export const SIZE = [62, 43];
const SHORE = [[3.2, 34], [4, 37.6], [8, 39.6], [14.5, 39.4], [22, 39.8], [30, 38.6], [38, 39.4], [46, 37.6], [53, 36], [58, 31.5], [58.6, 24.5], [56, 18.4], [55, 11], [50.5, 6.2], [43, 4.4], [35.5, 5], [28, 4], [21, 4.4], [14, 2.6], [8, 3.8], [5, 8.2], [6.2, 13.2], [10.8, 16.4], [17.4, 17.2], [24, 17.6], [30.4, 18.2], [36.8, 18.4], [40.6, 20], [41.2, 23], [38, 25], [31.6, 25.6], [25, 26], [18, 26.6], [12, 27.6], [6.4, 29.6]];
export const ISLAND = curve(SHORE), GROUND = curve(SHORE.map(([x, y]) => [x, y]));
export const WAY = [[8.6, 34], [12.6, 34.4], [17, 33.4], [21.5, 32.8], [26, 33.6], [30.5, 32.8], [35.4, 32.2], [40.6, 32.4], [44.6, 30.8], [48.8, 28.9], [47.4, 26.2], [46, 22.4], [45.6, 18.6], [45.4, 14.8], [45.2, 11.4], [41, 10.6], [36.4, 13.4], [31, 14.2], [25.6, 13.4], [20.8, 12.4], [16.6, 12.2]];
const ROAD = curve(WAY, false);
/* the seven places: middle, how far they reach, colour of the ground */
export const PLACES = [
  { id: 'camp', x: 8.6, y: 33.4, r: 5.6, ground: '#83c76b' }, { id: 'farm', x: 20.6, y: 32.4, r: 6.4, ground: '#a9dd68' }, { id: 'city', x: 35.2, y: 31.6, r: 6.6, ground: '#9ed873' }, { id: 'castle', x: 50, y: 27, r: 6.6, ground: '#d9da72' },
  { id: 'cloud', x: 46, y: 13.4, r: 6.8, ground: '#e9c9ec' }, { id: 'arena', x: 31, y: 11.4, r: 6.6, ground: '#8fd889' }, { id: 'tower', x: 13.6, y: 9.8, r: 7.4, ground: '#8f7cc0' }
];
/* what stands where: kind, x, y, variant. The number behind it is half the width of the part one can't walk through */
const SOLID = { tree: .34, pine: .3, bush: .42, stump: .34, rock: .42, log: .6, tent: 1.05, sign: .2, post: .12, hay: .56, pumpkin: .26, corn: .2, scarecrow: .2, barn: 1.95, mill: .6, farmhouse: 1.3, house: 1.25, office: 1.75, lamp: .16, table: .5, crate: .38, parcel: .38, papers: 1.1, mailbox: .28, castle: 3.6, column: .32, stand: 2.6, board: 1.1, flag: .12, tower: 2.4, dead: .28, hook: .4, chest: .4, wheelfoot: 1.7, puff: 0 };
const DEEP = { castle: 1.7, tower: 1.5, barn: 1.4, house: 1.1, office: 1.2, farmhouse: 1.1, stand: 1.4, tent: .8, papers: .7, wheelfoot: .5, fence: .1 };
const PUT = [
  /* camp */
  ['tent', 6.7, 32.4], ['log', 10.5, 34.95], ['log', 7.5, 35.2], ['pine', 4.9, 31.6, 0], ['pine', 5.4, 34.2, 1], ['pine', 9.6, 30.4, 1], ['pine', 8.2, 29.9, 0], ['tree', 11.6, 31.2, 4], ['pine', 13, 30.4, 2], ['tree', 14.4, 31.6, 3], ['tree', 5, 37.2, 4], ['pine', 7, 38, 0], ['tree', 9.6, 37.8, 5], ['pine', 11.8, 38.2, 1], ['tree', 13.8, 37.2, 3], ['stump', 11.4, 32.7], ['rock', 4.4, 35.6, 0], ['bush', 12.6, 36.4, 3], ['bush', 8.4, 31.4, 1], ['sign', 13.6, 33.2, '→'],
  /* farm */
  ['farmhouse', 17.8, 30], ['barn', 22.6, 29.9], ['mill', 27.2, 30.6], ['tree', 15.6, 29, 8], ['tree', 20.1, 28.6, 8], ['hay', 25.2, 30.3], ['hay', 25.9, 31.1], ['scarecrow', 20.6, 37.5], ['pumpkin', 16.4, 31.3], ['pumpkin', 19.4, 30.5], ['pumpkin', 16.9, 31.6], ['bush', 25.2, 28.4, 0], ['tree', 28.4, 28.4, 0], ['tree', 29, 36.6, 0], ['bush', 27.4, 36.2, 8], ['crate', 24.7, 30.9],
  /* city */
  ['house', 30.9, 30.2, 0], ['house', 33.6, 29.4, 2], ['office', 37, 29.3], ['wheelfoot', 41.4, 30.2], ['house', 32, 36.6, 3], ['house', 39.6, 36.9, 1], ['house', 36, 37.7, 4], ['lamp', 32.6, 31.1], ['lamp', 39.2, 31], ['lamp', 34, 34.6], ['lamp', 38, 34.6], ['table', 33.9, 30.8, 0], ['table', 40.8, 34.4, 1], ['tree', 42.6, 34.8, 2], ['tree', 29.4, 34.8, 1], ['tree', 43.6, 36, 0], ['bush', 42, 36.4, 9], ['bush', 34.6, 27.2, 0], ['tree', 38.9, 27.2, 2], ['tree', 29.2, 27.6, 1],
  /* castle */
  ['castle', 51.6, 26.8], ['papers', 53.6, 30], ['mailbox', 47.4, 30.8], ['mailbox', 48, 31], ['parcel', 55.6, 29.4], ['parcel', 56.2, 30], ['parcel', 55.6, 30.4], ['crate', 51.4, 31.8], ['tree', 45, 34.2, 5], ['tree', 48.4, 34.6, 3], ['tree', 52, 34.4, 5], ['tree', 55.4, 32.6, 3], ['tree', 43.4, 28.2, 5], ['bush', 49.8, 33.4, 5], ['bush', 44.2, 26.4, 5], ['tree', 43.6, 24.4, 3], ['tree', 57, 26, 5], ['tree', 56.4, 23.2, 3], ['flag', 47, 28.2, 2], ['tree', 49.6, 21.2, 5], ['tree', 53, 21.6, 5], ['tree', 52, 19.2, 3], ['sign', 47, 23.2, '↑'], ['rock', 48.4, 23.4, 0], ['tree', 43.2, 21.4, 5],
  /* cloud gate */
  ['column', 42.6, 16.8], ['column', 48.4, 16.8], ['column', 42.6, 14], ['column', 48.4, 14], ['puff', 51, 15.6, 1], ['puff', 52.4, 12.4, 0], ['puff', 40.4, 16.2, 2], ['puff', 49.4, 9.2, 2], ['puff', 41.4, 7.4, 1], ['tree', 50.4, 18, 6], ['tree', 41, 18.4, 6], ['tree', 53, 16.6, 6], ['tree', 51.6, 9, 6], ['tree', 44.2, 7.2, 6], ['tree', 47.6, 6.6, 6], ['bush', 47.8, 12.2, 6], ['bush', 42.4, 12.4, 6], ['tree', 39.6, 7.6, 6],
  /* arena */
  ['stand', 28.1, 8.4, 0], ['stand', 33.9, 8.4, 1], ['board', 31, 7.4], ['flag', 25.2, 9.6, 0], ['flag', 36.5, 9.6, 1], ['tree', 37.4, 8, 0], ['tree', 24, 7.6, 2], ['tree', 38, 16.2, 1], ['tree', 33.6, 16.8, 0], ['tree', 28.4, 16.6, 2], ['bush', 30.6, 16.4, 0], ['bush', 36.2, 16.4, 9], ['tree', 24.6, 15.8, 0], ['bush', 26.4, 16, 1],
  /* tower */
  ['tower', 13.6, 9.6], ['dead', 18.6, 9.4], ['dead', 9.6, 11.6], ['dead', 20.6, 15], ['dead', 12, 15], ['hook', 17.2, 14.6], ['hook', 9.2, 14.2], ['hook', 21.6, 9.8], ['rock', 18.8, 14.6, 1], ['rock', 10.6, 13.2, 1], ['pine', 21, 7.4, 3], ['pine', 18.4, 6.2, 3], ['pine', 8, 8.4, 3], ['tree', 22.4, 15.6, 7], ['pine', 7.4, 11.2, 3], ['flag', 16.9, 10.2, 3], ['rock', 16.4, 15.6, 1]
];
/* small ground pictures */
const FIELDS = [[16.4, 36.2, 3.4, 2], [21.8, 36.2, 3.8, 2]];

const JARGON = ['synergy', 'leverage', 'paradigm', 'deep dive', 'alignment', 'touch base', 'ecosystem', 'holistic', 'low-hanging fruit', 'circle back'];

export function createLand() {
  const probe = document.createElement('canvas').getContext('2d'); let S = 100, tiles = new Map(), pics = new Map(), stamp = 0; const G = 8;
  const inIsland = (x, y) => probe.isPointInPath(ISLAND, x, y), near = (path, x, y, w) => { probe.lineWidth = w; return probe.isPointInStroke(path, x, y); };
  /* ---------- things ---------- */
  const things = PUT.map(([kind, x, y, v = 0]) => ({ kind, x, y, v, s: SOLID[kind] || 0, d: DEEP[kind] || (SOLID[kind] || 0) * .8, sway: ['tree', 'pine', 'bush', 'corn'].includes(kind) }));
  const add = (kind, x, y, v = 0, more = {}) => { const o = { kind, x, y, v, s: SOLID[kind] || 0, d: DEEP[kind] || .3, ...more }; things.push(o); return o; };
  for (const x of [15.6, 17.6, 19.6, 21.6, 23.6, 25.6]) add('fence', x, 35.7, 0, { s: 1, d: .1 }); for (let i = 0; i < 5; i++) { add('corn', 22.4 + i * .66, 37, 0, { sway: true, s: .2 }); add('corn', 22.7 + i * .66, 37.9, 0, { sway: true, s: .2 }); } for (const [x, y] of [[16.8, 36.8], [17.8, 36.7], [18.8, 36.9], [17.2, 37.7], [18.3, 37.6], [19.3, 37.8]]) add('pumpkin', x, y);
  const theGate = add('gate', 45.35, 14, 0, { s: 0 });
  { const r = dice(77); /* flowers, stones and bushes in the wild parts */ for (let i = 0; i < 46; i++) { const x = 5 + r() * 52, y = 5 + r() * 33; if (!inIsland(x, y) || near(ISLAND, x, y, 1.6) || near(ROAD, x, y, 4.4) || things.some(o => hyp(o.x - x, o.y - y) < 1.9 + o.s * .8) || PLACES.some((p, k) => k !== 0 && hyp(p.x - x, p.y - y) < 4.2)) continue; const p = place(x, y), k = p.id; add(r() < .5 ? 'tree' : 'bush', x, y, { camp: 0, farm: 2, city: 1, castle: 5, cloud: 6, arena: 0, tower: 7 }[k], { sway: true, s: .34, d: .28 }); } }
  things.sort((a, b) => a.y - b.y);
  function place(x, y) { let b = PLACES[0], bd = 1e9; for (const p of PLACES) { const d = hyp(p.x - x, p.y - y) / p.r; if (d < bd) { bd = d; b = p; } } return b; }
  /* ---------- pictures ---------- */
  function pic(kind, v = 0) { const k = kind + '|' + v; let q = pics.get(k); if (!q) { const t = THINGS[kind]; q = { x: t[0], y: t[1], w: t[2] - t[0], h: t[3] - t[1] }; q.cv = sheet(q.w, q.h, S, c => { c.translate(-t[0], -t[1]); figure(c, f => t[4](f, v, c), { w: .046 }); }); pics.set(k, q); } return q; }
  const own = new Map(); /* any other picture that is drawn once: key, size, how */
  function cached(key, w, h, draw) { let q = own.get(key); if (!q) { q = sheet(w, h, S, draw); own.set(key, q); } return q; }
  /* ---------- the ground ---------- */
  const blob = (x, y, r, seed, k = .16) => { const q = dice(seed), pts = []; for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, l = r * (1 - k + q() * k * 2); pts.push([x + Math.cos(a) * l, y + Math.sin(a) * l * .86]); } return curve(pts); };
  const regions = [[8, 33.6, 6, 0, 1], [21, 33, 7.4, 1, 2], [35.4, 32.4, 7.6, 2, 3], [51, 28, 8.4, 3, 4], [47.4, 21, 4.6, 3, 9], [46.4, 12.4, 8, 4, 5], [31, 11.6, 7.4, 5, 6], [13, 9.6, 8.6, 6, 7], [19.6, 13.6, 4, 6, 8]].map(([x, y, r, p, s]) => [blob(x, y, r, s), PLACES[p].ground]);
  function paint(c, gx, gy) {
    const x0 = gx * G, y0 = gy * G; c.lineJoin = c.lineCap = 'round'; c.translate(-x0, -y0); const see = (x, y, r) => x > x0 - r && x < x0 + G + r && y > y0 - r && y < y0 + G + r;
    /* small things at random places. The squares around are asked too, so that nothing is cut off at an edge */
    const each = (n, seed, m, fn) => { for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const d = dice((gx + i + 9) * 71 + (gy + j + 9) * 1931 + seed); for (let q = 0; q < n; q++) { const x = x0 + (i + d()) * G, y = y0 + (j + d()) * G, a = d(), b = d(); if (see(x, y, m)) fn(x, y, a, b); } } };
    c.fillStyle = '#4db4e2'; c.fillRect(x0 - 1, y0 - 1, G + 2, G + 2); c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = .05; each(12, 5, .6, (x, y, a) => { const w = .2 + a * .3; c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x - w / 2, y - .13, x, y); c.quadraticCurveTo(x + w / 2, y - .13, x + w, y); c.stroke(); });
    c.save(); c.translate(0, .62); for (const [w, col] of [[4.4, 'rgba(120,214,238,.45)'], [2.6, 'rgba(150,230,240,.7)'], [1.25, '#dffaf6']]) { c.lineWidth = w; c.strokeStyle = col; c.stroke(ISLAND); } c.fillStyle = '#9b7a5e'; c.fill(ISLAND); c.lineWidth = .07; c.strokeStyle = '#5e4650'; c.stroke(ISLAND); c.restore();
    c.save(); c.translate(0, .3); c.fillStyle = '#c69f72'; c.fill(ISLAND); c.restore();
    c.save(); c.clip(ISLAND); c.fillStyle = '#93d46d'; c.fillRect(x0 - 1, y0 - 1, G + 2, G + 2); for (const [p, col] of regions) { c.fillStyle = mix(col, '#93d46d', .5); c.lineWidth = .7; c.strokeStyle = c.fillStyle; c.stroke(p); c.fillStyle = col; c.fill(p); }
    /* light and dark spots */
    each(9, 77, 2, (x, y, a, b) => { const s = .5 + a * 1.3; c.fillStyle = b < .5 ? 'rgba(255,255,220,.13)' : 'rgba(30,90,80,.075)'; c.beginPath(); c.ellipse(x, y, s, s * .55, 0, 0, TAU); c.fill(); });
    c.lineWidth = 1.5; c.strokeStyle = '#f0d99e'; c.stroke(ISLAND); c.lineWidth = .9; c.strokeStyle = '#faebc0'; c.stroke(ISLAND); c.restore(); c.lineWidth = .07; c.strokeStyle = '#6b5148'; c.stroke(ISLAND);
    /* fields, square and court */
    for (const [x, y, w, h] of FIELDS) { c.fillStyle = '#b07a4a'; c.fill(box(x, y, w, h, .2)); c.strokeStyle = '#8f5f3a'; c.lineWidth = .1; for (let k = y + .3; k < y + h; k += .42) c.stroke(P(`M${x + .2} ${k}L${x + w - .2} ${k}`)); }
    /* the way */
    for (const [w, col] of [[1.86, 'rgba(120,80,50,.42)'], [1.66, '#e6c588'], [1.2, '#f3dca4']]) { c.lineWidth = w; c.strokeStyle = col; c.stroke(ROAD); }
    if (see(35.4, 32.6, 6)) { c.save(); const q = blob(35.6, 32.5, 4.5, 31, .05); c.fillStyle = '#b89c86'; c.lineWidth = .16; c.strokeStyle = '#b89c86'; c.stroke(q); c.fillStyle = '#f1e0cb'; c.fill(q); c.clip(q); c.strokeStyle = '#dcc5ae'; c.lineWidth = .04; for (let k = 1; k < 9; k++) { c.stroke(oval(35.6, 32.5, k * .62, k * .54)); for (let a = 0; a < k * 6; a++) { const b = (a + (k % 2) * .5) / (k * 6) * TAU; c.stroke(P(`M${35.6 + Math.cos(b) * k * .62} ${32.5 + Math.sin(b) * k * .54}L${35.6 + Math.cos(b) * (k + 1) * .62} ${32.5 + Math.sin(b) * (k + 1) * .54}`)); } } c.restore(); }
    if (see(50, 29, 5)) { const q = blob(50.6, 29.2, 3.6, 41, .06); c.fillStyle = '#c9b27c'; c.lineWidth = .16; c.strokeStyle = '#b89a62'; c.stroke(q); c.fillStyle = '#f7e6bb'; c.fill(q); }
    if (see(31, 11.2, 5)) { c.fillStyle = '#b9683c'; c.fill(box(26.2, 8.72, 9.6, 4.26, .3)); c.fillStyle = '#ee9a5c'; c.fill(box(26.3, 8.72, 9.4, 4.14, .26)); c.strokeStyle = '#ffffff'; c.lineWidth = .09; c.stroke(box(26.7, 9.05, 8.6, 3.5, .04)); c.stroke(P('M31 9.05L31 12.55')); c.stroke(oval(31, 10.8, .8, .66)); }
    if (see(45.3, 14, 5)) { c.fillStyle = '#fff3fa'; c.fill(box(44.1, 14.1, 2.5, 3.4, .3)); c.strokeStyle = '#e4c4e0'; c.lineWidth = .05; for (let y = 14.5; y < 17.4; y += .5) c.stroke(P(`M44.1 ${y}L46.6 ${y}`)); }
    if (see(9, 33.6, 2)) { c.fillStyle = 'rgba(90,60,60,.24)'; c.fill(oval(9.1, 34.1, 1.15, .6)); }
    /* grass, flowers, stones */
    each(74, 911, .3, (x, y, k) => { if (!inIsland(x, y) || near(ISLAND, x, y, 1.9)) return; const way = near(ROAD, x, y, 1.75), p = place(x, y); if (way) { if (k < .3) { c.fillStyle = k < .15 ? '#d8b67a' : '#fff1c9'; c.fill(oval(x, y, .05 + k * .2, .04 + k * .1)); } return; } if ((p.id === 'city' && hyp(x - 35.6, y - 32.5) < 4.7) || (p.id === 'castle' && hyp(x - 50.6, y - 29.2) < 3.8) || (p.id === 'arena' && Math.abs(x - 31) < 5 && Math.abs(y - 10.9) < 2.4) || FIELDS.some(q => x > q[0] - .1 && x < q[0] + q[2] + .1 && y > q[1] - .2 && y < q[1] + q[3] + .1)) return;
      const g = p.ground; if (k < .66) { c.strokeStyle = k < .33 ? dark(g, .26) : pale(g, .4); c.lineWidth = .045; c.stroke(P(`M${x - .1} ${y - .1}L${x - .04} ${y}M${x} ${y - .16}L${x} ${y}M${x + .1} ${y - .1}L${x + .04} ${y}`)); } else if (k < .9) { const col = { camp: ['#fff', '#ffd23c'], farm: ['#ffffff', '#ff8f7a'], city: ['#ff6fa8', '#ffd23c'], castle: ['#ff8a3c', '#fff'], cloud: ['#ffffff', '#ff9ad0'], arena: ['#ffffff', '#ff6b5e'], tower: ['#b7ff5a', '#ff6fa8'] }[p.id][k < .78 ? 0 : 1]; c.fillStyle = dark(g, .3); c.fill(oval(x, y + .04, .1, .04)); c.fillStyle = col; for (let a = 0; a < 5; a++) c.fill(oval(x + Math.cos(a * 1.257) * .06, y + Math.sin(a * 1.257) * .05, .043)); c.fillStyle = '#ffb02e'; c.fill(oval(x, y, .03)); } else { c.fillStyle = dark(g, .3); c.fill(oval(x + .02, y + .03, .12, .07)); c.fillStyle = '#d5d0e4'; c.fill(oval(x, y, .11, .07)); } });
    /* shadows of everything that stands here */
    c.fillStyle = 'rgba(38,24,92,.2)'; for (const o of things) { if (!see(o.x, o.y, 5)) continue; const t = THINGS[o.kind], w = o.kind === 'puff' ? .9 : Math.max(o.s, o.kind === 'fence' ? 1 : .2), big = ['house', 'office', 'barn', 'farmhouse', 'castle', 'tower', 'stand', 'mill'].includes(o.kind); c.beginPath(); if (big) { const h = Math.min(1.7, -t[1] * .42); c.moveTo(o.x - w, o.y + .06); c.lineTo(o.x + w, o.y + .06); c.lineTo(o.x + w + h, o.y - h * .5); c.lineTo(o.x + w + h * .7, o.y - h * 1.2); c.lineTo(o.x + w * .6, o.y - .8); c.closePath(); } else if (['tree', 'pine'].includes(o.kind)) c.ellipse(o.x + .34, o.y + .02, .92, .34, 0, 0, TAU); else c.ellipse(o.x + w * .22, o.y + .02, w * 1.18, Math.max(.1, w * .36), 0, 0, TAU); c.fill(); }
  }
  const NX = Math.ceil(SIZE[0] / G), NY = Math.ceil(SIZE[1] / G);
  function tile(x, y, now) { const k = x + ',' + y; let q = tiles.get(k); if (!q && now) { q = { cv: sheet(G, G, Math.min(S, 92), c => paint(c, x, y)), at: 0 }; tiles.set(k, q); if (tiles.size > 24) { let old = null, ok = ''; for (const [n, o] of tiles) if (n !== k && (!old || o.at < old.at)) { old = o; ok = n; } old.cv.width = 0; tiles.delete(ok); } } if (q) q.at = stamp; return q; }

  /* ---------- fog: puffs with empty words in them. gone: how far the fog has lifted at each place ---------- */
  const gone = PLACES.map((p, i) => i < 1 ? 9 : 0), F = 1.75, FX = Math.ceil(SIZE[0] / F) + 2, FY = Math.ceil(SIZE[1] / F) + 2, fogAt = new Float32Array(FX * FY), fogOf = new Uint8Array(FX * FY), fogD = new Float32Array(FX * FY); { const r = dice(9); for (let j = 0; j < FY; j++) for (let i = 0; i < FX; i++) { const x = (i - .5) * F, y = (j - .5) * F, p = place(x, y); fogOf[j * FX + i] = PLACES.indexOf(p); fogD[j * FX + i] = hyp(p.x - x, p.y - y); fogAt[j * FX + i] = r(); } }
  const puff = n => cached('fog' + n, 3.6, 2.5, c => { const r = dice(n * 13 + 3), pts = [[.8, 1.5, .62], [1.5, 1.05, .78], [2.3, 1.1, .74], [2.86, 1.56, .58], [1.8, 1.62, .8], [1.2, 1.76, .56], [2.5, 1.76, .54]].map(([x, y, q]) => [x + (r() - .5) * .16, y + (r() - .5) * .16, q]); const all = () => { c.beginPath(); for (const [x, y, q] of pts) { c.moveTo(x + q, y); c.arc(x, y, q, 0, TAU); } }; c.fillStyle = '#b9abdc'; all(); c.fill(); c.save(); c.clip(); c.translate(-.07, -.17); c.fillStyle = '#ece6fb'; all(); c.fill(); c.translate(-.05, -.16); c.fillStyle = '#fbf9ff'; all(); c.fill(); c.restore(); if (n >= 4) { const w = JARGON[n - 4], it = 'italic 700'; c.save(); c.translate(1.8, 1.6); c.rotate(-.06); write(c, w, 0, 0, .4 * Math.min(1, 2.5 / wide(c, w, .4, it)), '#a292cf', it); c.restore(); } });
  function fog(c, x0, y0, x1, y1, hero, t, thin = 1) {
    const i0 = Math.max(0, Math.floor(x0 / F) - 1), i1 = Math.min(FX - 1, Math.ceil(x1 / F) + 2), j0 = Math.max(0, Math.floor(y0 / F) - 1), j1 = Math.min(FY - 1, Math.ceil(y1 / F) + 2);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const n = j * FX + i, g = gone[fogOf[n]]; let d = clamp((fogD[n] + 2.4 - g * 2) / 2.2, 0, 1); if (g <= 0) d = 1; if (d <= 0) continue; const q = fogAt[n], x = (i - .5) * F + (q - .5) * 1.1 + Math.sin(t * .22 + q * 40) * .32, y = (j - .5) * F + Math.cos(t * .19 + q * 60) * .14; if (hero) { const h = hyp(hero.x - x, (hero.y - .5 - y) * 1.12); d *= ease(clamp((h - 3) / 2.2, 0, 1)); } d *= thin; if (d <= .02) continue; const k = (.75 + q * .5) * (.35 + d * .65), a = Math.min(1, d * 1.6), m = Math.floor(q * 97) % 7, im = puff(m < 2 ? 4 + Math.floor(q * 991) % JARGON.length : Math.floor(q * 991) % 4); c.globalAlpha = a * .95; c.drawImage(im, x - 1.8 * k, y - 1.4 * k, 3.6 * k, 2.5 * k); } c.globalAlpha = 1;
  }
  /* ---------- walking ---------- */
  const wet = new Map();
  function free(x, y) { const k = Math.round(x * 4) * 1000 + Math.round(y * 4); let v = wet.get(k); if (v === undefined) { const a = Math.round(x * 4) / 4, b = Math.round(y * 4) / 4; v = inIsland(a, b) && !near(ISLAND, a, b, 1); wet.set(k, v); } return v; }
  function move(o, dx, dy, r = .28) { let x = o.x + dx, y = o.y + dy; for (const q of things) { if (!q.s || Math.abs(q.x - x) > q.s + r + .1 || y > q.y + r + .3 || y < q.y - q.d - r - .3) continue; const nx = clamp(x, q.x - q.s, q.x + q.s), ny = clamp(y, q.y - q.d, q.y + .04), ax = x - nx, ay = y - ny, l = hyp(ax, ay); if (l < r) { if (l > .001) { x = nx + ax / l * r; y = ny + ay / l * r; } else { const up = y - (q.y - q.d), dn = q.y + .04 - y, le = x - q.x + q.s, ri = q.x + q.s - x, m = Math.min(up, dn, le, ri); if (m === dn) y = q.y + .04 + r; else if (m === up) y = q.y - q.d - r; else if (m === le) x = q.x - q.s - r; else x = q.x + q.s + r; } } }
    /* the gate: two posts, and shut until the monster is gone */
    for (const px of theGate.v ? [-1.5, 1.5] : [-1.5, -.75, 0, .75, 1.5]) { const ax = x - theGate.x - px, ay = (y - theGate.y + .1) * 1.4, l = hyp(ax, ay), m = r + .42; if (l < m && l > .001) { x += ax / l * (m - l); y += ay / l * (m - l); } }
    if (free(x, y)) { o.x = x; o.y = y; } else if (free(x, o.y)) o.x = x; else if (free(o.x, y)) o.y = y; }
  /* ---------- draw everything: cam = { x, y, w, h }, actors = [{ y, draw(c) }] ---------- */
  function draw(c, cam, t, actors = [], o = {}) {
    stamp++; const x0 = cam.x - cam.w / 2, y0 = cam.y - cam.h / 2, x1 = x0 + cam.w, y1 = y0 + cam.h; c.fillStyle = '#4db4e2'; c.fillRect(x0 - .1, y0 - .1, cam.w + .2, cam.h + .2);
    const e = .5 / S; for (let j = Math.max(0, Math.floor(y0 / G)); j <= Math.min(NY - 1, Math.floor(y1 / G)); j++) for (let i = Math.max(0, Math.floor(x0 / G)); i <= Math.min(NX - 1, Math.floor(x1 / G)); i++) c.drawImage(tile(i, j, true).cv, i * G - e, j * G - e, G + e * 2, G + e * 2);
    /* glitter on the water */
    c.strokeStyle = '#ffffff'; c.lineWidth = .055; c.lineCap = 'round'; for (let k = 0; k < 26; k++) { const px = Math.floor(x0 / 6) * 6, py = Math.floor(y0 / 5) * 5, x = px + (k * 7.13 % 18), y = py + (k * 3.77 % 15), a = Math.sin(t * 1.3 + k * 2.1); if (a < .35 || x > x1 || y > y1 || x < x0 || y < y0 || near(ISLAND, x, y, 3.4) || inIsland(x, y)) continue; c.globalAlpha = (a - .35) * .9; c.beginPath(); c.moveTo(x - .24 * a, y); c.quadraticCurveTo(x, y - .14, x + .24 * a, y); c.stroke(); } c.globalAlpha = 1;
    if (o.under) o.under(c);
    const list = []; for (const q of things) { const b = THINGS[q.kind]; if (q.x + b[2] < x0 || q.x + b[0] > x1 || q.y + b[1] > y1 || q.y + b[3] < y0 || q.hide) continue; list.push(q); } for (const a of actors) list.push(a); list.sort((a, b) => a.y - b.y);
    for (const q of list) { if (q.draw) { q.draw(c); continue; } const p = pic(q.kind, q.v); if (q.sway) { const s = Math.sin(t * 1.1 + q.x * 1.7 + q.y) * .012; c.save(); c.transform(1, 0, -s * 1.6, 1, q.x + s * 0, q.y); c.drawImage(p.cv, p.x, p.y, p.w, p.h); c.restore(); } else { const b = q.kind === 'puff' ? Math.sin(t * .7 + q.x) * .07 : 0; c.drawImage(p.cv, q.x + p.x, q.y + p.y + b, p.w, p.h); } if (q.kind === 'mill') { const s = pic('sail'); c.save(); c.translate(q.x, q.y - 2.62); c.rotate(t * .5); c.drawImage(s.cv, s.x, s.y, s.w, s.h); c.restore(); } if (q.kind === 'wheelfoot') wheel(c, q.x, q.y - 3.2, t * .16); }
    /* shadows of clouds */
    c.fillStyle = 'rgba(30,30,100,.075)'; for (let k = 0; k < 3; k++) { const x = ((k * 27 + t * .55) % 74) - 6, y = 8 + k * 13; if (x + 5 < x0 || x - 5 > x1 || y + 3 < y0 || y - 3 > y1) continue; c.beginPath(); c.ellipse(x, y, 3.6, 1.5, 0, 0, TAU); c.ellipse(x + 2.4, y + .5, 2.4, 1.1, 0, 0, TAU); c.fill(); }
    fog(c, x0, y0, x1, y1, o.hero, t, o.fog ?? 1);
  }
  function wheel(c, x, y, a) { const s = pic('wheel'), b = pic('wheelbox'); c.save(); c.translate(x, y); c.save(); c.rotate(a); c.drawImage(s.cv, s.x, s.y, s.w, s.h); c.restore(); for (let i = 0; i < 10; i++) { const q = a + i * TAU / 10; c.drawImage(b.cv, Math.cos(q) * 2.4 + b.x, Math.sin(q) * 2.4 + b.y, b.w, b.h); } c.restore(); }
  return {
    things, places: PLACES, gone, gate: theGate, move, free, draw, pic, cached, fog, puff, tile, NX, NY, G, wheel, add(kind, x, y, v, m) { const o = add(kind, x, y, v, m); things.sort((a, b) => a.y - b.y); return o; },
    /* how many points of the screen one unit has; pictures are made new when it changes a lot */
    scale(s) { if (Math.abs(s - S) / S < .12) return; S = s; for (const q of pics.values()) q.cv.width = 0; for (const q of own.values()) q.width = 0; pics = new Map(); own.clear(); for (const q of tiles.values()) q.cv.width = 0; tiles = new Map(); }, get S() { return S; },
    /* paints one missing square near a point, so that walking stays smooth */
    ahead(x, y, r = 11) { let best = null, bd = r; for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { if (tiles.has(i + ',' + j)) continue; const d = hyp((i + .5) * G - x, (j + .5) * G - y); if (d < bd) { bd = d; best = [i, j]; } } if (best) tile(best[0], best[1], true); return !!best; }
  };
}
