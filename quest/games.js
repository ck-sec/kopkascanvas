/* The six games, for the story and for "Just the games". at: where you stand on the map. open: places without fog. less: a smaller number is better. */
import { chickens } from './chickens.js';
import { plane } from './plane.js';
import { road } from './road.js';
import { duel } from './duel.js';
import { dodge } from './dodge.js';
import { chicken, king, pricey } from './beasts.js';
import { person, LOOKS } from './folk.js';
import { ball, letter, plane as paper } from './stuff.js';
import { INK, TAU, box, dice } from './pen.js';

export const GAMES = {
  chickens: { name: 'Five chickens', make: chickens, at: [19, 33.6], open: ['farm'], less: true },
  plane: { name: 'Paper plane', make: plane, at: [36, 32.6], open: ['city'] },
  road: { name: '600 pages', make: road, at: [49, 29.6], open: ['castle'], less: true },
  duel: { name: 'Too Expensive', make: duel, opt: { kind: 'pricey' }, at: [45.3, 16.5], open: ['cloud'] },
  dodge: { name: 'Dodgeball', make: dodge, at: [30, 14.4], open: ['arena'] },
  king: { name: 'The Phish King', make: duel, opt: { kind: 'king', party: true }, at: [16, 14], open: ['tower'] }
};

/* the small pictures in the menu, 3 units wide and 2 high, 0,0 in the middle at the bottom */
const at = (c, x, y, s, fn) => { c.save(); c.translate(x, y); c.scale(s, s); fn(); c.restore(); }, shade = (c, x, y, w) => { c.fillStyle = 'rgba(38,24,92,.22)'; c.beginPath(); c.ellipse(x, y, w, w * .3, 0, 0, TAU); c.fill(); };
const THUMBS = {
  chickens(c, land) { c.fillStyle = '#8fd46a'; c.fillRect(-2, -2, 4, 2); c.fillStyle = '#a5df80'; for (const [x, y] of [[-1.1, -.3], [.5, -.9], [1.2, -.2], [-.4, -1.2]]) { c.beginPath(); c.ellipse(x, y, .4, .1, 0, 0, TAU); c.fill(); } for (const x of [-1.2, -.3, .6, 1.5]) land(c, 'fence', x, -1.25, .5); shade(c, -.5, -.42, .5); at(c, -.62, -.38, .82, () => person(c, LOOKS.me, 'r', { lean: 1.05, mood: 'happy', arms: [[-2.6, .34], [-2.8, .36]] })); for (const [x, y, col, d] of [[.72, -.5, '', 1], [1.2, -.95, '#c98242', 1], [.25, -1.05, '#ffcf4a', -1]]) { shade(c, x, y, .18); at(c, x, y, .72, () => { c.scale(d, 1); chicken(c, 'r', { step: .2, flap: .66, wow: 1, col }); }); } },
  plane(c, land) { const q = c.createLinearGradient(0, -2, 0, 0); q.addColorStop(0, '#6db6ee'); q.addColorStop(1, '#ffd0a4'); c.fillStyle = q; c.fillRect(-2, -2, 4, 2); land(c, 'puff', 1, -1.45, .3); land(c, 'puff', -1.1, -1.6, .22); [-1.25, -.45, .4, 1.22].forEach((x, i) => land(c, 'house', x, .72 + (i % 2) * .2, .36, i)); at(c, .05, -1.05, .95, () => { c.rotate(-.14); at(c, -.08, .02, .62, () => chicken(c, 'r', { sit: true, flap: .66 })); paper(c); }); },
  road(c, land) { c.fillStyle = '#c98a55'; c.fillRect(-2, -2, 4, 2); c.fillStyle = '#b87a48'; for (const y of [-1.6, -1.1, -.6, -.1]) c.fillRect(-2, y, 4, .03); const tile = (x, y, a, bend) => at(c, x, y, .74, () => { c.rotate(a); c.lineWidth = .06; c.strokeStyle = INK; c.stroke(box(-.5, -.5, 1, 1, .06)); c.fillStyle = '#fffdf6'; c.fill(box(-.5, -.5, 1, 1, .06)); c.fillStyle = '#cfc8d8'; for (let i = 0; i < 6; i++) c.fillRect(-.4, -.36 + i * .14, .3 + (i * 7 % 4) * .12, .04); for (const [w, col] of [[.4, '#8a5a1c'], [.31, '#ffcf4a']]) { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); if (bend) { c.moveTo(.5, 0); c.quadraticCurveTo(0, 0, 0, .5); } else { c.moveTo(-.5, 0); c.lineTo(.5, 0); } c.stroke(); } }); tile(-1.12, -.6, 0, 0); tile(-.36, -.6, Math.PI, 1); tile(-.36, -1.36, 0, 1); tile(.4, -1.36, 0, 0); tile(.46, -.56, .3, 1); land(c, 'castle', 1.2, -.7, .19); land(c, 'mailbox', -1.3, -.86, .5); },
  duel(c, land) { const q = c.createLinearGradient(0, -2, 0, 0); q.addColorStop(0, '#c9a8f0'); q.addColorStop(1, '#ffe3ef'); c.fillStyle = q; c.fillRect(-2, -2, 4, 2); land(c, 'puff', -1.1, -1.3, .4); land(c, 'puff', 1.15, -1.45, .34); c.fillStyle = '#fdf0f8'; c.fillRect(-2, -.5, 4, .5); shade(c, 0, -.2, .8); at(c, 0, -.2, .46, () => pricey(c, { mood: 'angry', t: 1, label: '€9999' })); },
  dodge(c) { c.fillStyle = '#6f7fdc'; c.fillRect(-2, -2, 4, 1.1); c.fillStyle = '#4f9be6'; c.fillRect(-2, -.9, 4, .9); c.fillStyle = '#ffffff'; c.fillRect(-2, -.93, 4, .06); for (const [x, y, l, p] of [[-.95, -1.12, 'green', {}], [.95, -1.2, 'green2', {}], [0, -1.02, 'green4', { mood: 'angry', arms: [[2.75, .36], [-1.1]] }]]) { shade(c, x, y, .25); at(c, x, y, .52, () => person(c, LOOKS[l], 'd', { mood: 'open', ...p })); } shade(c, -.75, -.08, .32); at(c, -.75, -.06, .78, () => person(c, LOOKS.team, 'u', { arms: [[1.75, .36], [-1.75, .36]] })); shade(c, .85, -.12, .3); at(c, .85, -.1, .74, () => person(c, LOOKS.seven, 'u', {})); at(c, .02, -.62, 1, () => ball(c, .4)); },
  king(c) { const q = c.createLinearGradient(0, -2, 0, 0); q.addColorStop(0, '#241a52'); q.addColorStop(1, '#7a4fae'); c.fillStyle = q; c.fillRect(-2, -2, 4, 2); c.fillStyle = '#fff3c4'; c.beginPath(); c.arc(-1.05, -1.5, .26, 0, TAU); c.fill(); const r = dice(4); c.fillStyle = '#ffffff'; for (let i = 0; i < 22; i++) { c.beginPath(); c.arc(-1.5 + r() * 3, -2 + r(), .008 + r() * .012, 0, TAU); c.fill(); } c.fillStyle = '#6a56a0'; c.fillRect(-2, -.42, 4, .42); shade(c, 0, -.12, .8); at(c, 0, -.12, .43, () => king(c, { mood: 'smug', t: 1 })); for (const [x, y, a] of [[-1.1, -.7, -.3], [1.1, -.95, .35], [1.02, -.36, -.2]]) at(c, x, y, .5, () => { c.rotate(a); letter(c); }); }
};
export function thumb(cv, id, land) { const c = cv.getContext('2d'); c.setTransform(cv.width / 3, 0, 0, cv.width / 3, cv.width / 2, cv.height); THUMBS[id](c, (x, kind, a, b, s, v = 0) => { const p = land.pic(kind, v); x.drawImage(p.cv, a + p.x * s, b + p.y * s, p.w * s, p.h * s); }); }
