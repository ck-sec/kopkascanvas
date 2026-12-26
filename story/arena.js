/* The hall for the match against Australia: boards, stands, crowd, benches. */
import { MID, LOW, CYL, ident, place, rgb } from './gl.js';
import { UV } from './toys.js';
const ID = ident(), M = ident();

export function buildArena(G) {
  G.clearStill();
  const add = (k, x, y, z, a, b, c, r, col, gloss = .2, rx = 0, ry = 0, rz = 0, ph = 0, sp = 0) => G.add(k, place(M, ID, x, y, z, rx, ry, rz), a, b, c, r, rgb(col), gloss, 0, 0, true, ph, sp);
  const DARK = '#1a1f4d', STEP = '#262c66', EDGE = '#3b43a0';
  let s = 7; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
  const RED = ['#8f1020', '#a9a9b4', '#7d0c1b', '#a52a3a'], GOLD = ['#a87706', '#0a5234', '#a88a2c', '#0b6340'], TONE = ['#a98468', '#97694a', '#5f3d29', '#ab8d76', '#402819'];
  const fan = (x, y, z, set, ry) => {
    const ph = rnd() * 6.3, sp = 5 + rnd() * 4, h = .2 + rnd() * .05, c = set[rnd() * set.length | 0], t = TONE[rnd() * TONE.length | 0];
    add(LOW, x, y + h, z, .17, h, .14, .13, c, .15, 0, ry, 0, ph, sp); add(LOW, x, y + h * 2 + .15, z, .145, .15, .14, .13, t, .2, 0, ry, 0, ph, sp);
    if (rnd() < .6) add(LOW, x, y + h * 2 + .215, z - .02, .155, .1, .15, .09, ['#21140e', '#120d0b', '#8f662c', '#552c15', c][rnd() * 5 | 0], .15, 0, ry, 0, ph, sp);
  };
  /* boards around the court */
  const board = (x, z, ry, w, n) => { G.pic(place(M, ID, x, .42, z, 0, ry, 0), w, w * 120 / 1024, UV[n], .85, null, true); };
  add(MID, 0, .4, -6.52, 6.4, .44, .1, .05, DARK); board(-4.05, -6.4, 0, 4.2, 'b0'); board(0, -6.4, 0, 3.7, 'b2'); board(4.05, -6.4, 0, 4.2, 'b1');
  for (const d of [-1, 1]) { add(MID, d * 6.2, .4, -1, .1, .44, 5.6, .05, DARK); board(d * 6.08, -4.1, -d * Math.PI / 2, 4.4, d < 0 ? 'b0' : 'b1'); board(d * 6.08, .5, -d * Math.PI / 2, 4.4, 'b3'); }
  /* stands */
  for (let i = 0; i < 7; i++) {
    const y = .5 + i * .52, z = -7.3 - i * .95; add(MID, 0, y - .5, z, 12, .5, .5, .06, i % 2 ? STEP : DARK); add(LOW, 0, y - .02, z + .46, 12, .025, .025, .02, EDGE, .4);
    for (let x = -8.4; x <= 8.4; x += .52) if (rnd() < .9) fan(x + rnd() * .12 + (i % 2) * .26, y, z - .05, x + rnd() * 3 - 1.5 < 0 ? RED : GOLD, 0);
  }
  for (const d of [-1, 1]) for (let i = 0; i < 5; i++) {
    const y = .5 + i * .5, x = d * (7 + i * .95); add(MID, x, y - .5, -1.6, .5, .5, 6.2, .06, i % 2 ? STEP : DARK); add(LOW, x - d * .46, y - .02, -1.6, .025, .025, 6.2, .02, EDGE, .4);
    for (let z = -6.6; z <= 3.2; z += .55) if (rnd() < .88) fan(x, y, z + rnd() * .15, d < 0 ? RED : GOLD, -d * Math.PI / 2);
  }
  /* lamps */
  for (let i = 0; i < 7; i++) { const x = -9 + i * 3; add(MID, x, 7.2, -14.6, 1.05, .34, .12, .08, '#2a3170', .3); for (let j = 0; j < 4; j++) add(LOW, x - .72 + j * .48, 7.2, -14.45, .17, .17, .08, .08, '#ffffff', .9, 0, 0, 0, 0, 0); }
  /* benches */
  for (const d of [-1, 1]) { add(MID, d * 4.15, .3, -2.75, .26, .05, 2.15, .05, d < 0 ? '#c70f22' : '#0b7a45', .4); for (const z of [-4.6, -2.75, -.9]) add(LOW, d * 4.15, .14, z, .05, .14, .05, .03, '#cfd6e6', .6); }
  /* the platform their captain waits on */
  add(CYL, 0, .28, -7.1, .85, .7, .27, .06, '#ffc21f', .4); add(CYL, 0, .02, -7.1, 1.02, .98, .1, .04, '#0b7a45', .4);
}
