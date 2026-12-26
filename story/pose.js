/* Turns what a player is doing into a body: where the hands and feet are, how far it leans, which face it makes. */
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, TAU = Math.PI * 2;
const near = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };

export function createBody(yaw = 0) {
  return { x: 0, y: 0, z: 0, yaw, hr: [-.3, .72, .22], hl: [.3, .72, .22], fr: [-.16, 0, 0, -.2], fl: [.16, 0, 0, .2], step: Math.random() * 6, crouch: 0, pitch: 0, roll: 0, twist: 0, squash: 0, flash: 0, face: 'calm', nod: 0, tilt: 0, look: 0, ax: 0, tip: 0, blink: false, beat: Math.random() * 6, air: 0 };
}

/* s: what to show = { x, z, y, vx, vz, yaw, act, t, k, ball, face } */
export function pose(b, s, dt, time) {
  const to = (key, v, r) => { b[key] += (v - b[key]) * (1 - Math.exp(-r * dt)); };
  const hand = (h, x, y, z, r) => { const k = 1 - Math.exp(-r * dt); h[0] += (x - h[0]) * k; h[1] += (y - h[1]) * k; h[2] += (z - h[2]) * k; };
  b.x = s.x; b.z = s.z; b.yaw += near(b.yaw, s.yaw) * (1 - Math.exp(-(s.turn || 12) * dt));
  const sp = Math.hypot(s.vx, s.vz), run = clamp(sp / 3.4, 0, 1), cy = Math.cos(b.yaw), sy = Math.sin(b.yaw);
  const lx = sp > .05 ? (cy * s.vx - sy * s.vz) / sp : 0, lz = sp > .05 ? (sy * s.vx + cy * s.vz) / sp : 0;
  b.step += sp * dt * 3.5; const p = b.step, br = Math.sin(time * 3 + b.beat);
  const foot = (f, side, ph) => { const w = .16 - .03 * run; f[0] = side * w + lx * Math.sin(ph) * .26 * run; f[1] = Math.max(0, Math.cos(ph)) * .2 * run; f[2] = lz * Math.sin(ph) * .28 * run; f[3] = side * .22 * (1 - run); };
  foot(b.fr, -1, p); foot(b.fl, 1, p + Math.PI);
  let y = s.y || 0, crouch = .035 + .012 * br, roll = -lx * .17 * run, pitch = lz * .16 * run, twist = 0, face = s.face || 'calm', hr = null, hl = null, rate = 16, sq = 0;
  y += Math.abs(Math.sin(p)) * .055 * run; b.ax = 0; b.tip = 0; let nod = 0, tilt = 0, look = s.look || 0;
  const sw = Math.sin(p) * .2 * run;
  hr = [-.3, .72 + br * .012, .22 - sw]; hl = [.3, .72 + br * .012, .22 + sw];
  if (s.ball) { hr = [-.34, .92, .2]; hl = [.28, .74, .26]; }
  const t = s.t, k = s.k || 0;
  switch (s.act) {
    case 'aim': hr = [-.36 - .06 * k, 1.12 + .12 * k, -.2 - .24 * k]; hl = [.18, 1.02, .5]; twist = -.5 * k - .15; crouch = .05 + .06 * k; pitch -= .1 * k; rate = 22; face = 'mean'; break;
    case 'throw': { const a = clamp(t / .09, 0, 1), q = clamp((t - .12) / .2, 0, 1); hr = [-.05 + .16 * q, 1.2 - .5 * q, .62 - .15 * q]; hl = [.36, .8, -.12]; twist = .62 * a * (1 - q * .6); pitch += .26 * (1 - q); rate = 60; face = 'mean'; b.fl[2] += .2 * (1 - q); break; }
    case 'reach': hr = [-.14, .98, .54]; hl = [.14, .98, .54]; crouch = .1; pitch += .1; rate = 45; face = 'mean'; break;
    case 'miss': hr = [-.4, .6, .15]; hl = [.4, .6, .15]; pitch += .18; nod = .3; rate = 14; face = 'ouch'; break;
    case 'got': hr = [-.13, .9, .34]; hl = [.13, .9, .34]; pitch -= .22; crouch = .12; rate = 40; face = 'happy'; break;
    case 'grab': hr = [-.12, .3, .3]; hl = [.12, .3, .3]; crouch = .22; pitch += .5; rate = 26; break;
    case 'roll': { b.ax = Math.atan2(s.dir[0], s.dir[1]); const a = clamp(t / .34, 0, 1); b.tip = a * TAU; y = .02 + Math.sin(a * Math.PI) * .16; crouch = .16; hr = [-.16, .52, .3]; hl = [.16, .52, .3]; b.fr[1] = .22; b.fl[1] = .22; b.fr[2] = .12; b.fl[2] = .12; rate = 40; face = 'mean'; roll = 0; pitch = .3; break; }
    case 'side': roll = -(s.dir ? Math.sign(s.dir[0]) * Math.sign(cy) : 1) * .42; hr = [-.5, 1.05, .1]; hl = [.5, 1.05, .1]; y += Math.sin(clamp(t / .32, 0, 1) * Math.PI) * .22; rate = 26; face = 'ouch'; break;
    case 'hurt': { const a = clamp(t / .42, 0, 1); pitch = -.55 * Math.sin(a * Math.PI); hr = [-.55, 1.15, .1]; hl = [.55, 1.15, .1]; y += Math.sin(a * Math.PI) * .22; rate = 40; face = 'ouch'; break; }
    case 'fly': b.ax = Math.atan2(s.vx, s.vz); b.tip = s.spin; hr = [-.55, 1.1 + Math.sin(time * 22) * .15, .1]; hl = [.55, 1.1 - Math.sin(time * 22) * .15, .1]; b.fr[0] = -.3; b.fl[0] = .3; b.fr[1] = .1; b.fl[1] = .1; rate = 40; face = 'ouch'; break;
    case 'flat': b.ax = b.yaw; b.tip = -Math.PI / 2 * 1; y = -.36; hr = [-.52, 1, .05]; hl = [.52, 1, .05]; b.fr[0] = -.26; b.fl[0] = .26; rate = 14; face = 'ouch'; break;
    case 'slump': hr = [-.26, .5, .12]; hl = [.26, .5, .12]; nod = .42; crouch = .07; pitch += .16; rate = 9; face = 'ouch'; break;
    case 'sit': crouch = .2; b.fr[2] = b.fl[2] = .36; b.fr[0] = -.14; b.fl[0] = .14; hr = [-.18, .66, .3]; hl = [.18, .66, .3]; rate = 9; nod = s.sad ? .4 : 0; if (s.cheer > .3) { const w = Math.sin(time * 11 + b.beat) * .12; hr = [-.36, 1.4 + w, .1]; hl = [.36, 1.4 - w, .1]; y += Math.abs(Math.sin(time * 8 + b.beat)) * .16 * s.cheer; face = 'happy'; } break;
    case 'crossed': hr = [.13, .86, .27]; hl = [-.13, .9, .25]; rate = 12; face = 'mean'; break;
    case 'keeper': { const w = Math.sin(time * 7 + b.beat) * .05; hr = [-.42, .95 + w, .34]; hl = [.42, .95 - w, .34]; crouch = .12 + Math.abs(w); rate = 18; face = 'mean'; break; }
    case 'push': hr = [-.14, .95, .34]; hl = [.14, .95, .34]; pitch = -.34 * (1 - clamp(t / .3, 0, 1)); crouch = .14; rate = 40; face = 'mean'; break;
    case 'jump': { const a = clamp(t / .75, 0, 1); hr = [-.5, 1.35, .1]; hl = [.5, 1.35, .1]; b.fr[1] = b.fl[1] = .14 * Math.sin(a * Math.PI); rate = 20; face = 'mean'; break; }
    case 'party': { const j = Math.abs(Math.sin(t * 6.2)); y += j * .34; const w = Math.sin(t * 12.4) * .1; hr = [-.4, 1.46 + w, .12]; hl = [.4, 1.46 - w, .12]; b.fr[1] = b.fl[1] = j * .08; crouch = .02 + (1 - j) * .07; sq = (1 - j) * .08; rate = 20; face = 'happy'; tilt = Math.sin(t * 6.2) * .12; break; }
    case 'spin': { hr = [-.5, 1.06 + Math.sin(time * 2.1) * .02, .16]; hl = [.31, .54, .06]; crouch = .03; twist = -.16; rate = 22; face = 'happy'; look = Math.sin(time * .7) * .16; tilt = Math.sin(time * 1.1) * .06; break; }
  }
  /* work on the farm, and people who talk. k = how far, q = a short jolt */
  switch (s.act) {
    case 'up': { const w = Math.sin(time * 5) * .02; hr = [-.09, 1.5 + w, -.02]; hl = [.09, 1.42 + w, .04]; pitch = -.16; twist = 0; crouch = .02; rate = 18; face = 'mean'; break; }
    case 'chop': hr = [-.07, .56, .52]; hl = [.07, .62, .46]; pitch = .42; crouch = .12; rate = 70; face = 'mean'; break;
    case 'pull': { const e = Math.sin(time * 34) * .018; hr = [-.08 + e, .3 + .2 * k, .44 - .06 * k]; hl = [.08 + e, .3 + .2 * k, .44 - .06 * k]; pitch = .5 - .5 * k - (s.q || 0) * .22; crouch = .2 - .06 * k; rate = 30; face = k > .05 ? 'ouch' : 'mean'; break; }
    case 'lift': { const j = Math.abs(Math.sin(t * 7)); hr = [-.15, 1.45, .1]; hl = [.15, 1.45, .1]; y += j * .12; crouch = .03; rate = 26; face = 'happy'; tilt = Math.sin(t * 7) * .08; break; }
    case 'pump': { const w = Math.sin(t * 9); hr = [-.2, .92 + (k ? w * .2 : .1), .5]; hl = [.2, .74, .36]; pitch = k ? .12 + w * .1 : .06; crouch = .05 + (k ? .03 * w : 0); rate = 30; face = 'mean'; break; }
    case 'carry': hr = [.0, .74, .44]; hl = [.42, .72, .4]; roll = -(s.lean || 0) * .5; pitch = -.08; rate = 18; look = -.12; tilt = .1; face = Math.abs(s.lean || 0) > .28 ? 'ouch' : 'mean'; break;
    case 'dive': hr = [-.12, 1.02, .52]; hl = [.12, 1.02, .52]; pitch = .95; y = .06 + Math.sin(clamp(t / .3, 0, 1) * Math.PI) * .2; crouch = .12; b.fr[2] = -.3; b.fl[2] = -.22; rate = 40; face = 'mean'; break;
    case 'hold': hr = [-.13, .74, .36]; hl = [.13, .74, .36]; rate = 24; face = 'happy'; break;
    case 'stiff': { const e = Math.sin(time * 47) * .006 * (1 + k * 2); hr = [-.27 + e, .5, .02]; hl = [.27 + e, .5, .02]; crouch = .01; b.fr[0] = -.1 + e; b.fl[0] = .1 + e; b.fr[2] = b.fl[2] = 0; pitch = -.05 - k * .16; rate = 14; face = 'ouch'; break; }
    case 'wave': { const w = Math.sin(time * 11) * .1; hr = [-.4 + w, 1.4, .14]; rate = 18; face = 'happy'; tilt = .07; break; }
    case 'point': hr = [-.16, 1.02, .6]; twist = .22; rate = 18; break;
    case 'hips': hr = [-.27, .58, .1]; hl = [.27, .58, .1]; rate = 12; break;
    case 'phone': hr = [-.33, 1.2, .1]; hl = [.24, .66, .24]; rate = 14; tilt = .1; nod = Math.sin(time * 5.2) * .04; b.ta = -.1; break;
    case 'show': hr = [-.14, .94, .5]; rate = 14; break;
    /* in the boardroom: a hand behind the ear; hands up in front; a cup */
    case 'listen': hr = [-.33, 1.27, .06]; hl = [.24, .62, .2]; pitch = .24; tilt = .2; crouch = .05; rate = 14; look = .18; break;
    case 'guard': hr = [-.17, 1.06, .46]; hl = [.17, 1.0, .46]; crouch = .1; pitch = .05; rate = 34; face = 'mean'; break;
    case 'sip': hr = [-.1, 1.1, .33]; hl = [.24, .7, .2]; pitch = -.12; rate = 12; break;
    /* carrying something flat over the head; standing at the end of a road that isn't there yet */
    case 'above': { const w = Math.sin(time * 5) * .01; hr = [-.33, 1.52 + w, .05]; hl = [.33, 1.52 + w, .05]; rate = 26; break; }
    case 'edge': { const w = Math.sin(time * 19); hr = [-.56, 1.05 + w * .22, .1]; hl = [.56, 1.05 - w * .22, .1]; pitch = .16 + Math.sin(time * 6) * .18; rate = 40; face = 'ouch'; break; }
    /* a rope over the shoulder; and hanging on at the other end of it. k = how hard, q = slipping */
    case 'haul': { const w = Math.sin(time * 7 + b.beat) * .02; hr = [-.12, .98 + w, .3]; hl = [.12, .84 + w, .4]; pitch = .24 + .2 * k - (s.q || 0) * .4; nod = -.3 - .14 * k + (s.q || 0) * .2; crouch = .13 + .05 * k; b.fr[2] -= .24; b.fl[2] += .2; rate = 26; face = k > .3 ? 'mean' : (s.q || 0) > .2 ? 'ouch' : s.face || 'mean'; break; }
    case 'held': { const w = Math.sin(time * 23) * .012; hr = [-.1 + w, .92, .58]; hl = [.1 + w, .92, .58]; pitch = -.3 + .42 * k - (s.q || 0) * .2; crouch = .15; b.fr[2] += .22; b.fl[2] += .1; rate = 30; face = (s.q || 0) > .2 ? 'ouch' : 'mean'; break; }
    case 'think': hr = [.05, 1.0, .33]; hl = [-.02, .72, .3]; rate = 10; tilt = .1; look += .1; break;
    case 'talk': { const w = Math.sin(time * 5.1 + b.beat), v = Math.sin(time * 3.7 + b.beat); hr = [-.27, .84 + w * .08, .36 + v * .05]; hl = [.27, .8 - w * .07, .34]; nod = Math.sin(time * 6.3) * .05; tilt = v * .05; rate = 12; break; }
    /* on the bicycle: k = pedals, tt = time since a throw, td = its side (1 = to his right) */
    case 'ride': { const c = Math.sin(k) * .12, d = Math.cos(k) * .12; b.fr[0] = -.14; b.fl[0] = .14; b.fr[1] = .02 + c; b.fr[2] = .2 + d; b.fl[1] = .02 - c; b.fl[2] = .2 - d; b.fr[3] = b.fl[3] = 0; hr = [-.21, .56, .46]; hl = [.21, .56, .46]; crouch = .0; pitch = .2; roll = 0; y = s.y; rate = 30; look = s.look || 0;
      if (s.tt < .42) { const q = clamp((s.tt - .07) / .1, 0, 1), h = s.td > 0 ? hr : hl, o = s.td > 0 ? -1 : 1; h[0] = o * (.34 + .42 * q); h[1] = 1.12 - .12 * q; h[2] = -.1 + .32 * q; twist = o * (.5 - .8 * q) * .8; look = o * .6; rate = 60; face = 'mean'; } if (s.win) { hr = [-.42, 1.45 + Math.sin(time * 12) * .06, .1]; face = 'happy'; } break; }
    /* on the tram: a racket in his right hand, forehand to the right, backhand to the left */
    case 'racket': { crouch = .09; hr = [-.4, .8, .3]; hl = [.3, .78, .2]; rate = 18; b.ta = .5; b.tz = .5; if (s.tt < .4) { const q = clamp((s.tt - .04) / .12, 0, 1); rate = 60; face = 'mean'; if (s.td > 0) { hr = [-.66 + .5 * q, .86 + .3 * q, -.16 + .72 * q]; twist = -.7 + 1.2 * q; b.tz = 1.5 - 1.3 * q; b.ta = .1 + .7 * q; } else { hr = [.4 - .9 * q, .9 + .24 * q, .34 + .2 * q]; twist = .7 - 1.1 * q; b.tz = -1.3 + 2.2 * q; b.ta = .2 + .5 * q; } } if (s.win) { hr = [-.4, 1.42 + Math.sin(time * 12) * .06, .1]; b.tz = 0; b.ta = 0; face = 'happy'; } break; }
    case 'seat': crouch = .2; b.fr[2] = b.fl[2] = .36; b.fr[0] = -.15; b.fl[0] = .15; b.fr[1] = b.fl[1] = 0; hr = [-.15, .7, .3]; hl = [.15, .66, .32]; rate = 9; nod = .06 + (s.nod || 0); if (s.tell) { const w = Math.sin(time * 4.6), v = Math.sin(time * 2.9); hr = [-.3, .9 + w * .1, .34 + v * .06]; nod = Math.sin(time * 5.7) * .05; tilt = v * .06; } break;
  }
  if (s.face && !['ouch'].includes(face) && s.act !== 'lift') face = s.face;
  if (s.act === 'fly' || s.act === 'flat' || s.act === 'roll') { b.pitch = pitch; b.roll = 0; } else { to('pitch', pitch, 16); to('roll', roll, 14); }
  if (s.ta !== undefined) b.ta = (b.ta ?? s.ta) + (s.ta - (b.ta ?? s.ta)) * (1 - Math.exp(-rate * dt)); b.tool = s.tool; if (s.act !== 'racket') b.tz = 0;
  to('crouch', crouch, 20); to('twist', twist, rate); to('nod', nod, 10); to('tilt', tilt, 10); to('look', look, 8); to('squash', sq, 26); b.y = y;
  hand(b.hr, hr[0], hr[1], hr[2], rate); hand(b.hl, hl[0], hl[1], hl[2], rate);
  b.face = face; b.flash = Math.max(0, b.flash - dt * 7); const bl = (time * .37 + b.beat) % 1.6; b.blink = bl < .05;
  return b;
}
