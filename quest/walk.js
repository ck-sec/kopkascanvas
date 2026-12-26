/* Walking through the land: you, everybody who comes along, the people you meet, the camera and the arrow to the next place. */
import { INK, P, TAU, ease, figure, hyp, lerp } from './pen.js';
import { pricey, king } from './beasts.js';

export const SPEED = 4.9;
export function createWalk(g) {
  const { land, sound } = g, W = { hero: { x: 8.9, y: 33.3, d: 'd', step: 0, on: false, look: 'me' }, party: [], bird: false, people: [], items: [], cam: { x: 9, y: 33, z: 1 }, target: null, free: false, mode: null, focus: null, fogThin: 1, night: 0, trail: [], onItem: null, light: null, under: null };
  const h = W.hero; let stepAt = 0;
  W.view = () => { const v = g.view(8.7, 8.3), z = W.cam.z; return { S: v.S * z, w: v.w / z, h: v.h / z }; };
  /* put everybody behind you */
  W.gather = () => { W.trail = []; for (let i = 0; i < 90; i++) W.trail.push({ x: h.x - i * .06 * (h.d === 'l' ? -1 : 1), y: h.y, d: h.d }); };
  W.put = (x, y, d = 'd') => { h.x = x; h.y = y; h.d = d; h.step = 0; h.on = false; W.gather(); W.cam.x = x; W.cam.y = y - .6; };
  const face = (o, dx, dy) => { if (Math.abs(dx) > Math.abs(dy) * .8) o.d = dx < 0 ? 'l' : 'r'; else o.d = dy < 0 ? 'u' : 'd'; };
  W.face = (o, q) => face(o, q.x - o.x, q.y - o.y);
  /* somebody walks somewhere by themselves */
  W.go = (o, x, y, v = SPEED) => g.until(dt => { const dx = x - o.x, dy = y - o.y, l = hyp(dx, dy); if (l < .05) { o.on = false; o.step = 0; return true; } const k = Math.min(l, v * dt); face(o, dx, dy); o.x += dx / l * k; o.y += dy / l * k; o.on = true; o.step = ((o.step || 0) + k * .62) % 1; if (o === h) tracks(); return false; });
  W.look = (x, y, s = 1, z = 1) => { const a = { ...W.cam }; let t = 0; W.focus = { x: a.x, y: a.y, z: a.z }; return g.until(dt => { t = Math.min(1, t + dt / s); const k = ease(t); W.focus.x = lerp(a.x, x, k); W.focus.y = lerp(a.y, y, k); W.focus.z = lerp(a.z, z, k); return t >= 1; }); };
  W.back = () => { W.focus = null; };
  function tracks() { const f = W.trail[0]; if (!f || hyp(f.x - h.x, f.y - h.y) > .055) { W.trail.unshift({ x: h.x, y: h.y, d: h.d }); if (W.trail.length > 130) W.trail.pop(); } }
  W.steer = (dt, v = SPEED) => { let { x, y } = g.pad; const l = hyp(x, y); if (l < .15) { h.on = false; h.step = 0; return 0; } if (l > 1) { x /= l; y /= l; } const ox = h.x, oy = h.y; land.move(h, x * v * dt, y * v * dt); const m = hyp(h.x - ox, h.y - oy); face(h, x, y); h.on = true; h.step = (h.step + Math.max(m, v * dt * .35) * .62) % 1; stepAt += m; if (stepAt > .82) { stepAt = 0; sound.step(0); g.burst(h.x, h.y, 2, { v: .7, up: .4, g: 0, r: .07, col: '#f7e9c4', kind: 'puff', life: .35 }); } tracks(); return m; };
  W.update = dt => {
    if (W.mode) W.mode.update(dt); else if (W.free && !g.talk && !g.covered()) W.steer(dt); else if (!W.auto) { h.on = false; h.step = 0; }
    /* people walk around a little */
    for (const p of W.people) { if (p.wave) p.waveT = (p.waveT || 0) + dt; if (p.roam) { p.wait = (p.wait ?? Math.random() * 3) - dt; if (p.goal) { const dx = p.goal[0] - p.x, dy = p.goal[1] - p.y, l = hyp(dx, dy); if (l < .06) { p.goal = null; p.on = false; p.step = 0; p.wait = 1 + Math.random() * 3; } else { const k = Math.min(l, dt * (p.v || 1.1)); face(p, dx, dy); p.x += dx / l * k; p.y += dy / l * k; p.on = true; p.step = ((p.step || 0) + k * .8) % 1; } } else if (p.wait < 0) { const a = Math.random() * TAU, r = Math.random() * p.roam; p.home ||= [p.x, p.y]; p.goal = [p.home[0] + Math.cos(a) * r, p.home[1] + Math.sin(a) * r * .6]; } } }
    /* things to find */
    if (W.free && !g.talk) for (const i of W.items) if (!i.got && hyp(i.x - h.x, i.y - h.y) < .75) { i.got = true; g.burst(i.x, i.y - .4, 14, { v: 4, up: 2, col: ['#ffd23c', '#fff'], kind: 'star', r: .13 }); if (W.onItem) W.onItem(i); }
    /* arrived? */
    const q = W.target; if (q && W.free && !g.talk && !g.covered() && hyp(q.x - h.x, (q.y - h.y) * 1.15) < (q.near || 1.45)) { W.target = null; W.free = false; h.on = false; h.step = 0; face(h, q.x - h.x, q.y - h.y); if (q.then) q.then(); }
    const v = W.view(), c = W.cam, f = W.focus, k = f ? 1 : 1 - Math.exp(-dt * 5), ax = f ? f.x : h.x + (h.on ? { l: -.8, r: .8 }[h.d] || 0 : 0), ay = f ? f.y : h.y - .7 + (g.talk ? v.h * .14 : 0); c.x += (ax - c.x) * k; c.y += (ay - c.y) * k; c.z += ((f ? f.z : 1) - c.z) * k;
    land.scale(Math.round(g.view(8.7, 8.3).S)); if (!W.busy) land.ahead(h.x + (h.d === 'r' ? 4 : h.d === 'l' ? -4 : 0), h.y + (h.d === 'd' ? 4 : h.d === 'u' ? -4 : 0));
  };
  const at = (c, x, y, fn) => { c.save(); c.translate(x, y); fn(); c.restore(); };
  function being(p) {
    return { y: p.y, draw(c) { at(c, p.x, p.y, () => { if (p.kind === 'pricey') { g.shadow(c, .34); c.scale(p.size || .3, p.size || .3); pricey(c, { mood: p.mood || 'calm', t: g.t, label: '€' }); return; } if (p.kind === 'king') { g.shadow(c, 1.3 * (p.size || .8)); c.scale(p.size || .8, p.size || .8); king(c, { mood: p.mood || 'smug', t: g.t }); return; } if (p.kind) { g.shadow(c, p.kind === 'chicken' ? .28 : .6); g.beast(c, p.kind, p.d, { step: p.on ? p.step : null, col: p.col, nod: p.kind === 'chicken' ? 0 : Math.round(Math.max(0, Math.sin(g.t * .8 + p.x) - .3) * 6) / 60, flap: p.flap || 0, wow: p.wow }); return; }
      g.shadow(c); const hop = p.hop ? Math.abs(Math.sin(g.t * 7 + p.x)) * .22 : 0; c.translate(0, -hop); g.folk(c, p.look, p.d, { step: p.on ? p.step : null, mood: p.mood || (Math.sin(g.t * .9 + p.x * 3) > .985 ? 'blink' : 'open'), talk: p.talk || 0, ...(p.hop ? { arms: [[2.5], [-2.5]], pose: 'up' } : p.pose ? { arms: p.arms, pose: p.pose } : {}) }); }); } };
  }
  W.being = being;
  /* the bird sits on your head */
  const heroDraw = { get y() { return h.y; }, draw(c) { at(c, h.x, h.y, () => { g.shadow(c); g.folk(c, 'me', h.d, { step: h.on ? h.step : null, mood: h.mood || (Math.sin(g.t * .8) > .985 ? 'blink' : 'open'), talk: h.talk || 0, ...(h.pose ? { arms: h.arms, pose: h.pose, lean: h.lean } : {}) }); if (W.bird || W.stack) { const b = h.on ? -Math.abs(Math.cos(h.step * TAU)) * .05 : 0, n = W.stack || 1; c.translate(h.pose === 'dive' ? (h.d === 'l' ? -1.1 : h.d === 'r' ? 1.1 : 0) : 0, h.pose === 'dive' && 'lr'.includes(h.d) ? -.75 : -1.55 + b); for (let i = 0; i < n; i++) { c.save(); c.translate(Math.sin(g.t * 6 + i * .5) * .035 * i * (h.on ? 1.6 : 1), -i * .44); c.scale(.72, .72); g.beast(c, 'chicken', h.d, { sit: true, col: W.cols ? W.cols[i] : null, flap: h.on && (h.step + i * .2) % .5 < .12 ? .33 : 0 }); c.restore(); } } }); } };
  W.draw = (c, dt) => {
    const v = W.view(), cam = W.cam; g.begin(v, cam.x, cam.y); const list = [], jar = [];
    if (!W.hideHero) list.push(heroDraw); W.party.forEach((p, i) => { const q = W.trail[Math.min(W.trail.length - 1, Math.round((i + 1) * 14.5))] || h; if (!p.solo) { const m = hyp(q.x - p.x, q.y - p.y); p.on = h.on && m > .001; p.step = p.on ? (h.step + .21 * (i + 1)) % 1 : 0; p.x = q.x; p.y = q.y; p.d = q.d; } list.push(being(p)); });
    for (const p of W.people) { if (Math.abs(p.x - cam.x) > v.w / 2 + 3 || Math.abs(p.y - cam.y) > v.h / 2 + 4) continue; list.push(being(p)); if ((p.jar || p.word) && p !== W.target && !g.talk && !W.mode && !W.quiet) jar.push(p); }
    list.push({ y: 34.2, draw: fire }); for (const i of W.items) if (!i.got) list.push({ y: i.y, draw(c) { at(c, i.x, i.y, () => glint(c, i)); } }); if (W.mode && W.mode.actors) list.push(...W.mode.actors());
    land.draw(c, { x: cam.x, y: cam.y, w: v.w, h: v.h }, g.t, list, { hero: W.fogHero === false ? null : h, fog: W.fogThin, under: W.under });
    g.drawBits(c, dt);
    /* words over people: empty ones in the fog, real ones after it */
    for (const p of jar) { const k = ((g.t * .32 + p.x * .37 + p.y * .21) % 1 + 1) % 1; if (k > .62) continue; const s = Math.min(1, k * 9, (.62 - k) * 9), txt = land.gone[p.zone] > 2 ? p.word : p.jar; if (!txt) continue; at(c, p.x, p.y - (p.kind ? 1.25 : p.look === 'boy' ? 1.4 : 1.95), () => { c.scale(s, s); g.bubble(c, txt, land.gone[p.zone] <= 2); }); }
    if (W.mode && W.mode.over) W.mode.over(c);
    if (W.night > 0) { c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = W.tint || '#6a6fc8'; c.globalAlpha = W.night; c.fillRect(cam.x - v.w, cam.y - v.h, v.w * 2, v.h * 2); c.restore(); if (W.glow) W.glow(c); }
    if (W.target && W.free && !g.talk) pointer(c, v);
  };
  function glint(c, i) { const s = Math.sin(g.t * 3 + i.x); g.shadow(c, .2 + s * .02); c.translate(0, -.5 - s * .07); c.save(); c.rotate(g.t * .7); c.fillStyle = 'rgba(255,244,190,.5)'; for (let k = 0; k < 6; k++) { c.rotate(TAU / 6); c.beginPath(); c.moveTo(0, 0); c.lineTo(-.1, -.62); c.lineTo(.1, -.62); c.fill(); } c.restore(); figure(c, f => { const p = new Path2D(); for (let k = 0; k < 10; k++) { const r = k % 2 ? .13 : .29, a = k * Math.PI / 5 - Math.PI / 2; p.lineTo(Math.cos(a) * r, Math.sin(a) * r); } p.closePath(); f.fill(p, '#ffd23c', { side: .04 }); f.flat(new Path2D('M-.09-.1L-.02-.14L-.05-.02Z'), '#fff', .9); }, { w: .045 }); }
  /* the marker over the next person; at the edge an arrow, when they are not in the picture */
  function pointer(c, v) {
    const q = W.target, cam = W.cam, top = q.high || 2.05, x = q.x - cam.x, y = q.y - top - cam.y, mx = v.w / 2 - .62, my = v.h / 2 - .75, off = Math.abs(x) > mx || y < -my || y > my; const b = Math.abs(Math.sin(g.t * 4)) * .16;
    if (!off) at(c, q.x, q.y - top - b, () => figure(c, f => { f.fill(P('M-.24-.62C-.24-.8.24-.8.24-.62L.24-.36C.24-.2.12-.18.08-.16L0-.02L-.08-.16C-.12-.18-.24-.2-.24-.36Z'), '#ffd23c', { side: .04 }); f.flat(P('M-.045-.64L.045-.64L.03-.4L-.03-.4Z'), INK); f.flat(P('M-.04-.34L.04-.34L.04-.26L-.04-.26Z'), INK); }, { w: .045 }));
    else { const a = Math.atan2(q.y - .8 - cam.y, x), k = Math.min(mx / Math.max(.001, Math.abs(Math.cos(a))), my / Math.max(.001, Math.abs(Math.sin(a)))); at(c, cam.x + Math.cos(a) * k, cam.y + Math.sin(a) * k, () => { c.rotate(a); c.translate(b * .9 - .1, 0); figure(c, f => f.fill(P('M-.34-.16L.02-.16L.02-.36L.42 0L.02.36L.02.16L-.34.16Z'), '#ffd23c', { side: .04 }), { w: .05 }); }); }
  }
  /* the camp fire is always moving, so it is drawn new each time */
  function fire(c) { const x = 9.1, y = 34.12; if (Math.abs(x - W.cam.x) > 8 || Math.abs(y - W.cam.y) > 8) return; const t = g.t; at(c, x, y, () => figure(c, f => { f.limb(P('M-.42 .06L.4 -.1M.42 .06L-.4 -.1'), '#9a6238', .13); const fl = (w, hh, col, k) => { const s = Math.sin(t * 9 + k) * .07, r = Math.sin(t * 13 + k * 2) * .06; f.fill(P(`M${-w} -.12C${-w * 1.2} ${-hh * .45} ${-w * .3 + s} ${-hh * .5} ${s} ${-hh - r}C${w * .3 + s} ${-hh * .6} ${w * 1.25} ${-hh * .5} ${w} -.12C${w * .5} .04 ${-w * .5} .04 ${-w} -.12Z`), col, { side: 0, in: 0 }); }; fl(.36, 1, '#ff7a2e', 0); if (f.pass) { fl(.24, .68, '#ffb52e', 1.4); fl(.13, .38, '#fff0a0', 2.6); } }, { w: .045 })); }
  W.addPerson = p => { W.people.push(p); return p; };
  return W;
}
