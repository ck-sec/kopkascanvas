/* The people of the land: big heads, small feet, seen from the front, the back or the side. The feet stand at 0, 0; a grown-up is about one and a half units tall. */
import { INK, P, box, dark, figure, oval, pale, write } from './pen.js';

const SKIN = ['#ffd9b8', '#f3b98d', '#c98a5c', '#8d5a3b'];
export const LOOKS = {
  me: { skin: SKIN[0], hair: '#6b3f26', cut: 'quiff', top: '#3558b0', legs: '#4a4a68', shoes: '#8a4b2a', cape: '#e8433f', glasses: 1, tash: '#54301d', hood: 1 },
  farmer: { skin: SKIN[0], hair: '#f0c45a', cut: 'bob', hat: 'straw', top: '#e2574c', bib: '#4f7fd0', legs: '#4f7fd0', shoes: '#7a4a2c' },
  founder: { skin: SKIN[1], hair: '#2e2430', cut: 'short', beard: '#2e2430', hat: 'beanie', cap: '#ef7b45', top: '#f5b93c', legs: '#46506e', shoes: '#f2f2f2', mark: '✈' },
  post: { skin: SKIN[0], hair: '#eef0f6', cut: 'short', tash: '#eef0f6', big: 1, hat: 'peak', cap: '#2f4f9e', top: '#2f4f9e', legs: '#26386e', shoes: '#3a2a3f', gold: 1 },
  courier: { skin: SKIN[2], hair: '#3a2230', cut: 'tail', hat: 'visor', cap: '#23a69a', top: '#23a69a', legs: '#5a4a72', shoes: '#f0a53c', bag: '#c98242' },
  coach: { skin: SKIN[3], hair: '#241a2a', cut: 'curls', band: '#ffffff', top: '#d8343a', legs: '#d8343a', shoes: '#f4f4f4', stripe: 1, whistle: 1 },
  seven: { skin: SKIN[1], hair: '#c9562c', cut: 'spikes', band: '#ffffff', top: '#e23b3b', legs: '#ffffff', shoes: '#e23b3b', no: '7' },
  suit: { skin: SKIN[0], hair: '#8a6a4a', cut: 'side', top: '#5c6683', legs: '#5c6683', shoes: '#2f2a3a', tie: '#d8434f' },
  granny: { skin: SKIN[0], hair: '#dcd8ea', cut: 'bun', top: '#b06fc4', legs: '#7d5a9e', shoes: '#5a3f6e', specs: 1, skirt: 1 },
  lady: { skin: SKIN[3], hair: '#2a1d2c', cut: 'bob', top: '#f08aa8', legs: '#f08aa8', shoes: '#7a3f5e', skirt: 1 },
  boy: { skin: SKIN[1], hair: '#d9893a', cut: 'spikes', top: '#6cc26a', legs: '#5a6fb0', shoes: '#e8604c', small: 1 },
  sailor: { skin: SKIN[2], hair: '#46342e', cut: 'short', beard: '#a8583a', top: '#f4f4f4', legs: '#3b5b9e', shoes: '#4a3a3a', bars: '#3b6fc0' },
  green: { skin: SKIN[1], hair: '#7a4a2a', cut: 'short', band: '#1c8a56', top: '#ffd23c', legs: '#1c8a56', shoes: '#ffffff', no: '4' },
  green2: { skin: SKIN[3], hair: '#241a2a', cut: 'curls', top: '#ffd23c', legs: '#1c8a56', shoes: '#ffffff', no: '9' },
  green3: { skin: SKIN[0], hair: '#e8b84a', cut: 'tail', top: '#ffd23c', legs: '#1c8a56', shoes: '#ffffff', no: '5' },
  green4: { skin: SKIN[2], hair: '#2c2030', cut: 'spikes', band: '#ffffff', top: '#ffd23c', legs: '#1c8a56', shoes: '#ffffff', no: '3' },
  green5: { skin: SKIN[0], hair: '#c9562c', cut: 'bun', top: '#ffd23c', legs: '#1c8a56', shoes: '#ffffff', no: '8' },
  green6: { skin: SKIN[1], hair: '#4a3a34', cut: 'side', beard: '#4a3a34', top: '#ffd23c', legs: '#1c8a56', shoes: '#ffffff', no: '6' },
  team: { skin: SKIN[0], hair: '#6b3f26', cut: 'quiff', top: '#e23b3b', legs: '#ffffff', shoes: '#e23b3b', glasses: 1, tash: '#54301d', no: '2' }
};
const HEAD = P('M-.44-1.13C-.45-1.43-.25-1.53 0-1.53C.25-1.53.45-1.43.44-1.13C.43-.9.27-.77 0-.77C-.27-.77-.43-.9-.44-1.13Z');
const SIDE = P('M-.42-1.14C-.43-1.42-.22-1.53.02-1.53C.27-1.53.42-1.4.42-1.18C.42-1.13.43-1.1.47-1.07C.5-1.04.48-1 .43-1C.42-.86.3-.77.06-.77C-.24-.77-.41-.9-.42-1.14Z');
/* hair: front, back and side */
const CUT = {
  quiff: [P('M-.47-1.02C-.54-1.3-.45-1.55-.2-1.62C-.1-1.72.14-1.74.27-1.65C.48-1.6.55-1.3.47-1.02C.43-1.08.42-1.17.38-1.27C.26-1.24.06-1.28-.1-1.4C-.14-1.32-.26-1.24-.38-1.24C-.4-1.17-.43-1.08-.47-1.02Z'), P('M-.47-1C-.55-1.32-.42-1.62-.08-1.67C.05-1.75.2-1.7.24-1.65C.48-1.58.54-1.3.47-1C.42-.86.3-.82.2-.86C.08-.8-.08-.8-.2-.86C-.3-.82-.42-.86-.47-1Z'), P('M.42-1.25C.52-1.4.46-1.6.28-1.67C.14-1.77-.1-1.73-.22-1.65C-.48-1.6-.56-1.28-.46-.98C-.4-.87-.28-.86-.24-.95C-.22-1.02-.2-1.07-.15-1.1C-.1-1.12-.07-1.07-.05-1.01C-.02-1.1-.02-1.2-.04-1.29C.12-1.23.28-1.22.42-1.25Z')],
  short: [P('M-.46-1.08C-.52-1.42-.3-1.62 0-1.62C.3-1.62.52-1.42.46-1.08C.42-1.14.4-1.24.36-1.32C.16-1.36-.16-1.36-.36-1.32C-.4-1.24-.42-1.14-.46-1.08Z'), P('M-.46-1.04C-.53-1.42-.3-1.62 0-1.62C.3-1.62.53-1.42.46-1.04C.38-.88.2-.86 0-.86C-.2-.86-.38-.88-.46-1.04Z'), P('M.4-1.28C.42-1.52.2-1.63 0-1.62C-.32-1.6-.52-1.36-.44-1.02C-.38-.9-.26-.88-.18-.94C-.16-1.06-.1-1.12-.02-1.1C.04-1.16.04-1.24.04-1.32C.16-1.34.28-1.32.4-1.28Z')],
  side: [P('M-.47-1.06C-.53-1.42-.32-1.63.02-1.63C.34-1.62.53-1.4.46-1.06C.42-1.14.42-1.26.36-1.36C.1-1.28-.2-1.3-.34-1.38C-.38-1.26-.42-1.14-.47-1.06Z'), P('M-.46-1.04C-.53-1.42-.3-1.63 0-1.63C.3-1.63.53-1.42.46-1.04C.38-.88.2-.86 0-.86C-.2-.86-.38-.88-.46-1.04Z'), P('M.42-1.3C.42-1.54.2-1.64 0-1.63C-.32-1.6-.52-1.36-.44-1.02C-.38-.9-.26-.88-.18-.94C-.16-1.06-.1-1.12-.02-1.1C.04-1.16.04-1.26.02-1.34C.16-1.28.3-1.28.42-1.3Z')],
  bob: [P('M-.5-.86C-.6-1.3-.4-1.63 0-1.63C.4-1.63.6-1.3.5-.86C.44-.84.4-.86.38-.92C.42-1.06.4-1.2.34-1.32C.16-1.24-.12-1.24-.34-1.34C-.4-1.2-.42-1.06-.38-.92C-.4-.86-.44-.84-.5-.86Z'), P('M-.5-.84C-.6-1.3-.4-1.63 0-1.63C.4-1.63.6-1.3.5-.84C.3-.76-.3-.76-.5-.84Z'), P('M.4-1.28C.42-1.52.22-1.64 0-1.63C-.38-1.62-.58-1.3-.48-.84C-.36-.76-.16-.78-.06-.86C-.04-1 .02-1.06.06-1.14C.08-1.22.08-1.28.06-1.32C.18-1.28.3-1.27.4-1.28Z')],
  spikes: [P('M-.47-1.04C-.56-1.2-.56-1.34-.52-1.42C-.46-1.42-.44-1.44-.42-1.48C-.44-1.6-.36-1.68-.3-1.72C-.26-1.66-.2-1.64-.16-1.66C-.12-1.76-.02-1.82.06-1.82C.06-1.74.12-1.68.2-1.68C.28-1.74.36-1.72.42-1.68C.4-1.58.44-1.5.52-1.46C.56-1.3.54-1.16.47-1.04C.43-1.12.42-1.2.4-1.28L.26-1.3L.2-1.22L.06-1.34L-.04-1.22L-.18-1.34L-.24-1.24L-.4-1.28C-.42-1.2-.43-1.12-.47-1.04Z'), P('M-.47-1C-.56-1.2-.56-1.34-.52-1.42C-.46-1.42-.44-1.44-.42-1.48C-.44-1.6-.36-1.68-.3-1.72C-.26-1.66-.2-1.64-.16-1.66C-.12-1.76-.02-1.82.06-1.82C.06-1.74.12-1.68.2-1.68C.28-1.74.36-1.72.42-1.68C.4-1.58.44-1.5.52-1.46C.56-1.3.54-1.16.47-1C.36-.84.2-.9.12-.84L0-.9L-.14-.84C-.24-.9-.38-.86-.47-1Z'), P('M.42-1.26C.46-1.42.42-1.56.34-1.66C.28-1.66.22-1.66.18-1.7C.1-1.8 0-1.82-.08-1.8C-.1-1.72-.16-1.66-.22-1.66C-.34-1.66-.42-1.6-.46-1.52C-.44-1.44-.48-1.38-.54-1.34C-.56-1.2-.52-1.08-.46-1.0C-.38-.88-.26-.88-.18-.94C-.16-1.06-.1-1.12-.02-1.1C.04-1.16.06-1.24.06-1.32L.18-1.24L.26-1.32Z')],
  curls: null, tail: null, bun: null
};
CUT.tail = CUT.side; CUT.bun = CUT.side;
const puffs = [[-.4, -1.2, .17], [-.36, -1.42, .19], [-.18, -1.58, .2], [.04, -1.62, .2], [.24, -1.54, .2], [.38, -1.38, .18], [.42, -1.18, .15]];
const curls = d => { const p = new Path2D(), l = d === 'd' ? puffs : d === 'u' ? [...puffs, [-.3, -1.04, .18], [0, -.98, .22], [.3, -1.04, .18], [0, -1.3, .34]] : [[.3, -1.46, .15], [.1, -1.6, .2], [-.14, -1.6, .2], [-.34, -1.44, .2], [-.42, -1.22, .18], [-.38, -1.02, .16], [-.18, -1.26, .24]]; for (const [x, y, r] of l) { p.moveTo(x + r, y); p.arc(x, y, r, 0, 7); } return p; };

/* face: open, blink, happy (closed, laughing), wow, hmm (one brow up), angry, sad */
function face(f, L, d, mood, talk) {
  const s = d === 'r' ? .15 : 0, dx = d === 'r' ? .115 : .165, ex = [s - dx, s + dx], ey = -1.09, big = L.glasses || L.specs; if (d === 'r') { ex[0] = .085; ex[1] = .33; }
  f.flat(oval(ex[0] - .07, -.95, .075, .05), '#ff8f7a', .5); f.flat(oval(ex[1] + (d === 'r' ? .02 : .07), -.95, d === 'r' ? .05 : .075, .05), '#ff8f7a', .5);
  for (const [i, x] of ex.entries()) {
    const w = d === 'r' && i ? .8 : 1;
    if (mood === 'blink') f.line(P(`M${x - .06} ${ey + .01}Q${x} ${ey + .05} ${x + .06} ${ey + .01}`), INK, .035);
    else if (mood === 'happy') f.line(P(`M${x - .065} ${ey + .03}Q${x} ${ey - .07} ${x + .065} ${ey + .03}`), INK, .04);
    else { const k = mood === 'wow' ? 1.18 : 1; f.flat(oval(x, ey, .052 * w * k, .082 * k), INK); f.flat(oval(x - .016, ey - .032, .019, .023), '#fff'); }
    const up = mood === 'wow' ? .06 : mood === 'hmm' && i ? .06 : 0, a = mood === 'angry' ? (i ? -.05 : .05) : mood === 'sad' ? (i ? .05 : -.05) : 0;
    if (!big || mood !== 'open') f.line(P(`M${x - .065} ${ey - .175 - up - a}L${x + .065} ${ey - .175 - up + a}`), dark(L.hair, .3), .034);
  }
  if (L.glasses) { for (const [i, x] of ex.entries()) { f.flat(oval(x, ey, d === 'r' && i ? .1 : .128, .128), '#dff3ff', .28); f.line(oval(x, ey, d === 'r' && i ? .1 : .128, .128), '#3a2a22', .032); } f.line(P(`M${ex[0] + .125} ${ey - .02}Q${(ex[0] + ex[1]) / 2} ${ey - .06} ${ex[1] - (d === 'r' ? .1 : .125)} ${ey - .02}`), '#3a2a22', .03); if (d === 'r') f.line(P(`M${ex[0] - .125} ${ey}L-.14 ${ey - .03}`), '#3a2a22', .03); else { f.line(P(`M${ex[0] - .128} ${ey}L-.42 ${ey - .03}`), '#3a2a22', .03); f.line(P(`M${ex[1] + .128} ${ey}L.42 ${ey - .03}`), '#3a2a22', .03); } }
  if (L.specs) for (const x of ex) f.line(oval(x, ey + .02, .1, .085), '#8a6a3a', .024);
  const mx = s ? .24 : 0, my = -.885;
  if (L.beard) return;
  if (d === 'd') f.line(P(`M-.02 -.99Q0 -.97 .025 -.99`), dark(L.skin, .4), .028);
  if (L.tash) { const k = L.big ? 1.55 : 1; f.flat(P(`M${mx - .125 * k} ${my - .015 + (L.big ? .05 : 0)}C${mx - .09 * k} ${my - .075} ${mx - .03} ${my - .075} ${mx} ${my - .05}C${mx + .03} ${my - .075} ${mx + .09 * k} ${my - .075} ${mx + .125 * k} ${my - .015 + (L.big ? .05 : 0)}C${mx + .08 * k} ${my + .02} ${mx + .03} ${my + .012} ${mx} ${my - .004}C${mx - .03} ${my + .012} ${mx - .08 * k} ${my + .02} ${mx - .125 * k} ${my - .015 + (L.big ? .05 : 0)}Z`), L.tash); if (talk > .2) f.flat(oval(mx, my + .04, .042, .018 + talk * .028), '#8a2f3f'); else if (mood === 'happy') f.line(P(`M${mx - .04} ${my + .028}Q${mx} ${my + .055} ${mx + .04} ${my + .028}`), INK, .022); return; }
  if (talk > .2 || mood === 'wow') f.flat(oval(mx, my - .005, mood === 'wow' ? .045 : .06, .028 + (mood === 'wow' ? .03 : talk * .04)), '#8a2f3f'); else if (mood === 'happy') f.flat(P(`M${mx - .09} ${my - .035}Q${mx} ${my - .02} ${mx + .09} ${my - .035}Q${mx + .06} ${my + .055} ${mx} ${my + .055}Q${mx - .06} ${my + .055} ${mx - .09} ${my - .035}Z`), '#8a2f3f'); else f.line(P(`M${mx - .05} ${my - .01}Q${mx} ${my + (mood === 'sad' || mood === 'angry' ? -.045 : .03)} ${mx + .05} ${my - .01}`), INK, .028);
}
function hat(f, L, d) {
  const h = L.hat, col = L.cap;
  if (h === 'straw') { f.fill(P('M-.36-1.42C-.36-1.76-.2-1.84 0-1.84C.2-1.84.36-1.76.36-1.42Z'), '#f3cf6a'); f.fill(P('M-.37-1.5C-.15-1.42.15-1.42.37-1.5L.38-1.38C.15-1.32-.15-1.32-.38-1.38Z'), '#d9534a', { side: 0 }); f.fill(P('M-.74-1.32C-.6-1.5-.3-1.42 0-1.42C.3-1.42.6-1.5.74-1.32C.6-1.2.3-1.24 0-1.24C-.3-1.24-.6-1.2-.74-1.32Z'), '#f7da83', { side: .03 }); f.line(P('M-.5-1.34C-.2-1.3.2-1.3.5-1.34'), '#d9ac4a', .02); }
  if (h === 'beanie') { f.fill(P('M-.47-1.3C-.5-1.62-.28-1.78 0-1.78C.28-1.78.5-1.62.47-1.3Z'), col); f.fill(box(-.5, -1.38, 1, .17, .08), pale(col, .25), { side: .02 }); f.fill(oval(0, -1.82, .09), pale(col, .5), { side: .02 }); }
  if (h === 'peak') { f.fill(P('M-.44-1.4C-.62-1.62-.4-1.8 0-1.8C.4-1.8.62-1.62.44-1.4Z'), col); f.fill(box(-.45, -1.46, .9, .14, .04), '#f0bd3f', { side: .02 }); if (d === 'd') { f.fill(P('M-.4-1.33C-.2-1.27.2-1.27.4-1.33C.36-1.2.16-1.17 0-1.17C-.16-1.17-.36-1.2-.4-1.33Z'), '#3a2f52', { side: 0 }); f.fill(oval(0, -1.6, .08, .07), '#ffdf7a', { side: .015 }); } if (d === 'r') f.fill(P('M.1-1.34L.45-1.34C.66-1.3.66-1.22.6-1.2C.42-1.22.26-1.24.1-1.34Z'), '#3a2f52', { side: 0 }); }
  if (h === 'visor') { f.fill(P('M-.46-1.33C-.5-1.6-.28-1.72 0-1.72C.28-1.72.5-1.6.46-1.33C.3-1.4-.3-1.4-.46-1.33Z'), col); if (d === 'd') f.fill(P('M-.36-1.4C-.2-1.44.2-1.44.36-1.4C.42-1.28.3-1.22 0-1.22C-.3-1.22-.42-1.28-.36-1.4Z'), dark(col, .2), { side: 0 }); if (d === 'r') f.fill(P('M.2-1.42C.44-1.44.68-1.36.7-1.26C.5-1.24.32-1.26.16-1.32Z'), dark(col, .2), { side: 0 }); }
}
/* One person. d = d (front), u (back), r (side; the left side is the same in a mirror). p: step 0..1, arms, mood … */
export function person(c, L, d = 'd', p = {}) {
  const k = L.small ? .78 : 1; c.save(); c.scale(k, k);
  figure(c, f => {
    const st = p.step ?? null, w = st === null ? 0 : Math.sin(st * 6.2832), up = st === null ? 0 : Math.abs(Math.cos(st * 6.2832)) * .045, bob = (p.bob || 0) - up, side = d === 'r', lean = p.lean || 0, A = p.arms;
    const legs = L.legs, foot = (x, y, a = 0) => f.at(x, y, a, () => f.fill(side ? P('M-.1-.08C-.1-.14.02-.15.06-.12C.14-.11.17-.06.16 0L-.1 0Z') : P('M-.095 0C-.12-.12-.06-.15 0-.15C.06-.15.12-.12.095 0Z'), L.shoes, { side: .025 }));
    f.at(0, 0, lean, () => {
      if (L.cape && d !== 'u') { const s = Math.sin((p.t || 0) * 5) * .03 + (p.fly || 0) * .1; f.fill(side ? P(`M-.02 -.8C-.3 -.78 -.42 -.5 ${-.52 - s * 2 - Math.abs(w) * .08} ${-.2 - s}C${-.4 - s} ${-.13 - s} -.16 -.12 -.02 -.2Z`) : P(`M-.2 -.8C-.34 -.6 -.42 -.36 ${-.42 - s} -.12C-.2 ${-.06 + s} .2 ${-.06 - s} ${.42 + s} -.12C.42 -.36 .34 -.6 .2 -.8Z`), dark(L.cape, .12)); }
      /* legs */
      if (side) { const s = w * .17; f.limb(P(`M.02 ${-.32 + bob}L${-s} -.12`), dark(legs, .12), .15); foot(-s, -Math.max(0, -w) * .07, -Math.max(0, w) * .3); f.limb(P(`M.02 ${-.32 + bob}L${s} -.12`), legs, .16); foot(s, -Math.max(0, w) * .07, -Math.max(0, -w) * .3); }
      else for (const i of [-1, 1]) { const y = Math.max(0, w * i) * -.09; f.limb(P(`M${i * .13} ${-.3 + bob}L${i * .13} ${-.12 + y}`), legs, .17); foot(i * .135, y); }
      const arm = (i, back) => {
        const q = A ? A[i > 0 ? 1 : 0] : null, sw = side ? (back ? -w : w) * .55 : w * i * .22, sx = side ? (back ? .04 : -.02) : i * .24, ang = q ? q[0] : (side ? sw : i * -.32 + sw * .4), len = q ? q[1] ?? .32 : .3, y0 = -.68 + bob, x1 = sx + Math.sin(-ang) * len, y1 = y0 + Math.cos(ang) * len;
        f.limb(P(`M${sx} ${y0}Q${(sx + x1) / 2 + (side ? -.03 : i * .05)} ${(y0 + y1) / 2} ${x1} ${y1}`), back ? dark(L.top, .14) : L.top, .15); f.fill(oval(x1 + Math.sin(-ang) * .05, y1 + Math.cos(ang) * .05, .075), L.skin, { side: .015 }); if (q && q[2]) f.at(x1 + Math.sin(-ang) * .06, y1 + Math.cos(ang) * .06, 0, () => q[2](f));
      };
      if (side) arm(-1, true); else if (d === 'u') { arm(-1); arm(1); }
      /* body */
      const body = side ? P(`M-.17 ${-.8 + bob}C-.24 ${-.6 + bob} -.24 -.4 -.2 ${-.27 + bob}C-.08 ${-.22 + bob} .12 ${-.22 + bob} .22 ${-.27 + bob}C.27 -.42 .22 ${-.62 + bob} .16 ${-.8 + bob}Z`) : P(`M-.2 ${-.82 + bob}C-.28 ${-.68 + bob} -.3 -.42 -.27 ${-.26 + bob}C-.1 ${-.2 + bob} .1 ${-.2 + bob} .27 ${-.26 + bob}C.3 -.42 .28 ${-.68 + bob} .2 ${-.82 + bob}Z`);
      if (L.skirt) f.fill(P(`M-.24 ${-.5 + bob}C-.36 -.3 -.38 -.2 -.38 -.14C-.2 -.08 .2 -.08 .38 -.14C.38 -.2 .36 -.3 .24 ${-.5 + bob}Z`), L.legs);
      f.fill(body, L.top);
      f.inside(body, () => { c.translate(0, bob);
        if (L.bars) for (let y = -.74; y < -.2; y += .13) f.flat(box(-.4, y, .8, .055, 0), L.bars);
        if (L.bib) { f.flat(side ? box(-.12, -.56, .5, .4, .03) : box(-.18, -.6, .36, .5, .04), L.bib); f.flat(box(-.5, -.4, 1, .3, 0), L.bib); f.line(side ? P('M-.02-.56L-.06-.85') : P('M-.14-.6L-.17-.85M.14-.6L.17-.85'), L.bib, .06); if (d === 'd') { f.flat(oval(-.13, -.56, .025), '#ffe08a'); f.flat(oval(.13, -.56, .025), '#ffe08a'); } }
        if (L.stripe) f.line(P(side ? 'M0-.85L0-.2' : 'M-.2-.85L-.25-.2M.2-.85L.25-.2'), '#fff', .035);
        if (L.gold) { f.line(P(d === 'd' ? 'M0-.8L0-.2' : 'M9 9'), dark(L.top, .5), .02); if (d === 'd') for (const y of [-.68, -.54, -.4]) { f.flat(oval(-.09, y, .026), '#ffd15a'); f.flat(oval(.09, y, .026), '#ffd15a'); } f.flat(box(-.5, -.33, 1, .07, 0), '#3a2f52'); }
        if (L.tie && d !== 'u') { const x = side ? .17 : 0; f.flat(P(`M${x - .1} -.84L${x} -.66L${x + .1} -.84Z`), '#fff'); f.flat(P(`M${x - .035} -.8L${x + .035} -.8L${x + .05} -.48L${x} -.42L${x - .05} -.48Z`), L.tie); }
        if (L.hood && d === 'd') { f.line(P('M-.1-.76L-.1-.6M.1-.76L.1-.6'), '#fff', .024); f.line(P('M-.17-.3L-.12-.44L.12-.44L.17-.3'), dark(L.top, .4), .026); }
        if (L.no) { c.save(); if (p.flip) c.scale(-1, 1); write(c, L.no, 0, -.42, .3, L.top === '#ffd23c' ? '#1c8a56' : '#fff'); c.restore(); }
        if (L.mark && d === 'd') { f.flat(P('M-.13-.5L.15-.66L.03-.38L-.02-.48Z'), '#fff'); }
      });
      if (L.whistle && d === 'd') { f.line(P(`M-.1 ${-.8 + bob}L0 ${-.56 + bob}L.1 ${-.8 + bob}`), '#ffe08a', .022); f.flat(oval(0, -.54 + bob, .045), '#ffe08a'); }
      if (L.bag) { f.line(P(side ? `M.1 ${-.8 + bob}L-.16 ${-.42 + bob}` : `M-.18 ${-.8 + bob}L.22 ${-.42 + bob}`), dark(L.bag, .3), .05); f.fill(box(side ? -.34 : .14, -.48 + bob, .26, .22, .05), L.bag, { side: .025 }); }
      if (L.cape && d === 'u') { const s = Math.sin((p.t || 0) * 5) * .03; f.fill(P(`M-.21 ${-.82 + bob}C-.34 -.6 -.42 -.36 ${-.42 - s} -.1C-.2 ${-.03 + s} .2 ${-.03 - s} ${.42 + s} -.1C.42 -.36 .34 -.6 .21 ${-.82 + bob}Z`), L.cape); f.line(P(`M-.1 -.6L-.15 -.14M.1 -.6L.15 -.14`), dark(L.cape, .4), .022); }
      if (L.cape && d !== 'u') { f.fill(side ? P(`M-.2 ${-.84 + bob}C-.1 ${-.7 + bob} .1 ${-.7 + bob} .18 ${-.82 + bob}L.14 ${-.88 + bob}L-.18 ${-.9 + bob}Z`) : P(`M-.26 ${-.82 + bob}C-.16 ${-.68 + bob} .16 ${-.68 + bob} .26 ${-.82 + bob}L.2 ${-.9 + bob}L-.2 ${-.9 + bob}Z`), L.cape, { side: .02 }); f.fill(oval(side ? .12 : 0, -.74 + bob, .045), '#ffd15a', { side: .012 }); }
      if (!side && d === 'd') { arm(-1); arm(1); }
      /* head */
      f.at(p.look || 0, bob * 1.15 + (p.nod || 0), p.tilt || 0, () => {
        const hd = side ? SIDE : HEAD, cut = CUT[L.cut], i = d === 'd' ? 0 : d === 'u' ? 1 : 2;
        if (L.cut === 'tail' && d !== 'u') { const s = w * .05; f.fill(side ? P(`M-.36 -1.42C-.66 -1.5 -.78 ${-1.2 + s} -.66 ${-.94 + s}C-.6 -1.02 -.5 -1.06 -.4 -1.2Z`) : P(`M.3 -1.5C.66 -1.6 .74 ${-1.2 + s} .6 ${-.96 + s}C.56 -1.08 .5 -1.16 .4 -1.24Z`), L.hair); }
        if (L.cut === 'bun') f.fill(oval(side ? -.36 : 0, side ? -1.58 : -1.72, .19, .17), L.hair);
        if (!side) { f.fill(oval(-.44, -1.08, .07, .09), L.skin, { side: .02 }); f.fill(oval(.44, -1.08, .07, .09), L.skin, { side: .02 }); }
        f.fill(hd, L.skin, { side: .05 });
        if (d !== 'u') face(f, L, d, p.mood || 'open', p.talk || 0);
        if (L.beard && d !== 'u') { const b = side ? P('M-.06-1C.02-.98.1-.98.16-1C.24-1.03.36-1.03.45-.99C.5-.8.36-.62.14-.62C-.06-.62-.12-.82-.06-1Z') : P('M-.44-1.1C-.4-1-.3-.97-.2-.99C-.1-1.02.1-1.02.2-.99C.3-.97.4-1 .44-1.1C.48-.78.28-.58 0-.58C-.28-.58-.48-.78-.44-1.1Z'); f.fill(b, L.beard, { side: .04 }); const mx = side ? .26 : 0; if ((p.talk || 0) > .2 || p.mood === 'happy') f.flat(oval(mx, -.86, .07, .03 + (p.talk || 0) * .03), '#8a2f3f'); else f.line(P(`M${mx - .06} -.87Q${mx} -.84 ${mx + .06} -.87`), pale(L.beard, .35), .026); }
        f.fill(cut ? cut[i] : curls(d), L.hair, { side: .055 }); if (L.cut === 'tail' && d === 'u') f.fill(P(`M-.1 -1.3C-.2 -1.1 ${-.14 + w * .06} -.8 ${w * .08} -.7C${.14 + w * .06} -.8 .2 -1.1 .1 -1.3Z`), L.hair);
        if (side) f.fill(oval(-.14, -1.04, .065, .085), L.skin, { side: .02 });
        if (L.cut === 'quiff') f.line(P(side ? 'M.28-1.56C.12-1.62-.06-1.58-.16-1.5' : 'M.3-1.5C.16-1.6 0-1.58-.1-1.5'), pale(L.hair, .28), .03);
        if (L.band) f.fill(side ? P('M-.45-1.34C-.2-1.42.2-1.42.42-1.34L.42-1.23C.2-1.3-.2-1.3-.46-1.22Z') : P('M-.47-1.33C-.2-1.42.2-1.42.47-1.33L.47-1.21C.2-1.3-.2-1.3-.47-1.21Z'), L.band, { side: .015 });
        if (L.hat) hat(f, L, d);
      });
      if (side) arm(1);
    });
  }, { w: .042 / Math.max(.8, k) });
  c.restore();
}
