/* All six games: where they are on the island, what they are called, and a small picture for the menu. */
import { V, at, clamp, put, shadow } from './art.js';
import { createChickens } from './chickens.js';
import { createPlane } from './plane.js';
import { createPages } from './pages.js';
import { createPrice } from './price.js';
import { createDodge } from './dodge.js';
import { createKing } from './king.js';

/* less: a smaller number is better */
export const GAMES = {
  chickens: { name: 'Five chickens', place: 'farm', at: [9.6, 18.4], make: createChickens, less: true, pic: [8.4, 20.9, 6, [['hen1', 6.9, 20.6, 1], ['hen2', 10.4, 21.7, 1], ['ram', 9.6, 23, -1], ['r2', 8.4, 22, 1]]] },
  plane: { name: 'Fly, flyer!', place: 'town', at: [31.4, 19.4], make: createPlane, less: true, pic: [31, 15.6, 6.6, [['plane', 29.7, 14, 1.2]]] },
  road: { name: '600 pages', place: 'castle', at: [31.8, 10.2], make: createPages, less: true, pic: [33.4, 8.6, 6.6, [['paper', 32.2, 11, .9], ['post0', 34.8, 11, 1]]] },
  duel: { name: 'Too Expensive', place: 'cloud', at: [8.6, 10.4], make: createPrice, less: true, pic: [7.6, 7.8, 6.6, [['p2', 7.6, 9.6, 1]]] },
  dodge: { name: 'Dodgeball', place: 'court', at: [18.4, 22.4], make: createDodge, pic: [20.6, 22.4, 6.8, [['thrown', 18.8, 23.2, 1], ['ball', 20.8, 22, 1.4], ['rm2', 22.5, 23.4, -1], ['rw0', 23.4, 21.8, -1]]] },
  king: { name: 'The Phish King', place: 'king', at: [21, 11.1], make: createKing, less: true, pic: [21, 7.4, 7.4, [['ka', 21, 9.6, 1]]] }
};
/* a look at the place, in daylight */
export function thumb(e, id, g, W) { const [x, y, w, who] = GAMES[id].pic, c = e.getContext('2d'), old = { ...V }, b = W.bright; V.S = e.width / w; V.w = w; V.h = w * e.height / e.width; V.x = x; V.y = y; V.ox = e.width / 2 - x * V.S; V.oy = e.height / 2 - y * V.S; W.draw(c, null, who.map(([n, x, y, s]) => ({ x, y, draw(c) { shadow(c, x, y, .5); put(c, n, x, y, s); } }))); Object.assign(V, old); W.bright = b; }
