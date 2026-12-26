/* Game 5: dodgeball, six against two. Walk out of the way, A catches, A throws. Whoever catches a ball sends the thrower out, like in the real rules. */
import { INK, TAU, clamp, dice, hyp, lerp, sheet, write } from './pen.js';
import { ball as picture } from './stuff.js';

export function dodge(g) {
  const { sound, land } = g, G = { onDone: null, labels: ['Catch', ''], tune: 'arena' }; let v = null, X = 4, T = -2, M = 0, B = 4;
  /* the court: X half as wide, T the line at the top, M the middle, B the line at the bottom */
  const size = () => { v = g.view(8.4, 8.6); X = Math.min(v.w / 2 - .35, 4.7); T = -v.h / 2 + 2.45; B = v.h / 2 - .25; M = T + (B - T) * .46; }; size();
  let on = false, t = 0, hearts = 3, down = 0, over = 0, catching = 0, tired = 0, safe = 0, gap = 1.3, slow = 1, lesson = 0, heat = .3, bg = null, bgKey = '', aim = null, throws = 0, rest = 2.5;
  const man = (look, x, y, side) => ({ look, x, y, side, d: side > 0 ? 'u' : 'd', step: 0, on: false, gx: x, gy: y, wait: 0, wind: 0, thr: 0, hold: null, out: 0, run: 0, dir: 1, mood: null });
  const me = man('team', -.4, M + 2, 1), seven = man('seven', 2, M + 2.4, 1), foes = ['green', 'green6', 'green2', 'green4', 'green3', 'green5'].map((l, i) => man(l, (i % 3 - 1) * 2.7 + (i > 2 ? .5 : -.5), T + (i > 2 ? 1.75 : .7), -1)), balls = [-2.4, 0, 2.4].map(x => ({ x, y: M, z: 0, vx: 0, vy: 0, vz: 0, a: 0, by: null, hot: false, hand: null, pass: 0, old: [] }));
  const alive = () => foes.filter(f => !f.out), far = (a, b) => hyp(a.x - b.x, a.y - b.y), nearest = (list, o) => list.reduce((a, b) => !a || far(b, o) < far(a, o) ? b : a, null), loose = side => balls.filter(b => !b.hand && !b.hot && !b.pass && (side > 0 ? b.y > M - .15 : b.y < M + .15)), pop = (s, o, cls) => g.pop(s, o.x / v.w + .5, (o.y - 1.9) / v.h + .5, cls);

  function walk(o, x, y, sp, dt) { const dx = x - o.x, dy = y - o.y, l = hyp(dx, dy); o.on = l > .07; if (!o.on) { o.step = 0; return true; } const k = Math.min(l, sp * dt); o.x += dx / l * k; o.y += dy / l * k; o.step = (o.step + k * .62) % 1; return false; }
  function take(o, b) { b.hand = o; o.hold = b; b.hot = false; b.pass = 0; b.by = null; b.old.length = 0; sound.pick(); }
  function send(o, x, y, sp) { const b = o.hold; o.hold = null; o.thr = .3; b.hand = null; b.by = o; b.hot = true; b.z = .8; b.x = o.x; b.y = o.y - o.side * .2; const l = hyp(x - b.x, y - b.y) || 1; b.vx = (x - b.x) / l * sp; b.vy = (y - b.y) / l * sp; b.vz = 0; sound.whoosh(.5, o.side < 0); return l / sp; }
  function drop(b, k = .22) { b.hot = false; b.vx *= -k; b.vy *= -k; b.vz = 2.6; b.old.length = 0; sound.bounce(5); }
  /* somebody of the others is out */
  function gone(f, why) { f.out = .001; f.wind = 0; if (f.hold) { const b = f.hold; f.hold = null; b.hand = null; b.x = f.x; b.y = f.y; b.vx = (Math.random() - .5) * 2; b.vy = 3.4; b.vz = 2.4; } const n = 6 - alive().length; heat = .3 + n * .14; sound.hall(heat); sound.out(1, Math.min(4, n)); sound.cheer(.4 + n * .1); g.stop = .09; g.shake(.35); g.burst(f.x, f.y - .9, 16, { v: 5, up: 2, col: ['#ffd23c', '#ffffff', '#ff8fb8'], kind: 'star', r: .13 }); pop(why || 'OUT!', f, 'gold'); if (n === 6) { over = .001; g.hint(''); sound.win(3); sound.whistle(3); g.banner('We win!', '', 'gold'); for (const p of [-1, 0, 1]) g.burst(p * X * .7, T, 20, { v: 5, up: 2, col: ['#ff6fa8', '#ffd23c', '#4dffd0', '#ffffff'], kind: 'paper', r: .12, life: 1.9, g: 4 }); } }
  function throwNow() { const goal = aim; if (!goal) return; const both = seven.hold && !seven.out, close = far(me, goal), k = Math.random(), sure = both || goal.wind || !throws++, runs = !sure && !goal.hold && k < clamp(.34 + (close - 2.6) * .12, .3, .75), sec = send(me, goal.x, goal.y, 12.5); goal.block = !sure && goal.hold && k < .62; if (runs) { goal.run = sec + .12; goal.dir = goal.x > X - 1.2 ? -1 : goal.x < 1.2 - X ? 1 : Math.random() < .5 ? -1 : 1; }
    /* number 7 throws together with you: nobody gets away from two balls */
    if (both) { rest = 5.5; g.wait(.1).then(() => { if (seven.hold) { const q = goal.out ? alive().sort((a, b) => far(a, seven) - far(b, seven))[0] : goal; if (q) send(seven, q.x, q.y, 13); } }); pop('Together!', seven, 'mint'); } }
  function hurt(b) { hearts--; safe = 1.5; drop(b); b.vy = Math.abs(b.vy) + .6; sound.hurt(); g.shake(.55); g.stop = .09; g.burst(me.x, me.y - .8, 10, { v: 4, col: ['#ffffff', '#ff8f8f'], r: .1 }); if (hearts > 0) pop('Ouch!', me, 'small'); else { hearts = 2; down++; pop('Number 7 covers you!', me, 'mint'); } }

  G.start = () => { size(); me.y = M + 2; seven.y = M + 2.4; for (const b of balls) b.y = M; sound.tune('arena'); sound.hall(.35); }; G.end = () => { sound.hush(); };
  G.go = async () => { g.banner('Ready?'); await g.wait(.75); on = true; sound.whistle(1); g.banner('Go!', '', 'gold'); await g.wait(.7); g.banner(''); };
  G.update = real => {
    size(); const dt = real * slow; g.chips(g.hearts(hearts, 3), `Out ${6 - alive().length}/6`); for (const o of [me, seven, ...foes]) o.thr = Math.max(0, o.thr - dt); if (!on) return; t += dt; safe = Math.max(0, safe - dt); catching = Math.max(0, catching - dt); tired = Math.max(0, tired - dt); G.labels[0] = me.hold ? 'Throw' : 'Catch';
    if (over) { over += real; me.on = seven.on = false; for (const f of foes) leave(f, dt); fly(dt); if (over > 2.1) { on = false; sound.hall(.2); G.onDone({ stars: down ? 1 : hearts === 3 ? 3 : 2, score: hearts - down * 2 + 10, text: down ? 'Won, with a lot of help from number 7' : hearts === 3 ? 'Nobody hit you once' : `Won with ${hearts} heart${hearts > 1 ? 's' : ''} left` }); } return; }
    /* you */
    let { x, y } = g.pad; const l = hyp(x, y); if (l > 1) { x /= l; y /= l; } if (l > .15) { const s = 5.2 * dt * (catching > 0 ? .4 : 1); me.x = clamp(me.x + x * s, .35 - X, X - .35); me.y = clamp(me.y + y * s, M + .62, B); me.on = true; me.step = (me.step + s * .62) % 1; if (Math.floor(me.step * 2) !== me.half) { me.half = Math.floor(me.step * 2); sound.step(0); } } else { me.on = false; me.step = 0; }
    aim = me.hold ? alive().reduce((a, f) => !a || Math.abs(f.x - me.x - x * 2.4) < Math.abs(a.x - me.x - x * 2.4) ? f : a, null) : null;
    if (g.pad.hitA) { if (me.hold) throwNow(); else if (tired <= 0) { catching = .4; tired = .62; sound.reach(); } }
    if (!me.hold) for (const b of loose(1)) if (hyp(b.x - me.x, (b.y - me.y) * .9) < .72) { take(me, b); break; }
    mate(dt); for (const f of foes) if (f.out) leave(f, dt); else foe(f, dt); order(dt); fly(dt);
    /* the first ball that comes at you: time goes slow, so that you can see how catching works */
    const c = balls.find(b => b.hot && b.by.side < 0 && b.at === me), near = c ? far(c, me) : 9; let want = 1; if (c && lesson < 2 && !me.hold && near < 2.5) { lesson = 1; want = near < 1 || catching > 0 ? 1 : .22; } else if (lesson === 1) lesson = 2; slow += (want - slow) * Math.min(1, real * 16); g.hint(lesson === 1 ? `${g.keyA()}<span>Catch!</span>` : me.hold && throws < 2 ? `${g.keyA()}<span>Throw!</span>` : !me.hold && !throws ? `${g.padKey}<span>Get a ball!</span>` : '');
  };
  /* number 7 gets the balls you leave, gives you one or throws together with you */
  function mate(dt) {
    rest -= dt; const list = loose(1), b = nearest(list, seven), mine = nearest(list, me); if (seven.hold) { if (!me.hold && !me.pass && far(me, seven) > .3 && !mine) { const q = seven.hold; seven.hold = null; seven.thr = .25; q.hand = null; q.pass = .001; q.x0 = seven.x; q.y0 = seven.y; pop('Here!', seven, 'mint small'); sound.fling(1); rest = 1.2; } }
    else if (b && rest <= 0 && (b !== mine || me.hold || far(b, me) > far(b, seven) + 1.4)) { walk(seven, b.x, clamp(b.y, M + .6, B), 4.4, dt); if (far(b, seven) < .8) take(seven, b); return; }
    const hot = balls.find(q => q.hot && q.by.side < 0 && Math.abs(q.x + q.vx / Math.max(1, q.vy) * (seven.y - q.y) - seven.x) < .8 && seven.y - q.y < 3 && seven.y > q.y); if (hot && !seven.run) { seven.run = .4; seven.dir = hot.x > seven.x ? -1 : 1; if (seven.x * seven.dir > X - .9) seven.dir *= -1; } if (seven.run > 0) { seven.run = Math.max(0, seven.run - dt); walk(seven, clamp(seven.x + seven.dir * 2, .35 - X, X - .35), seven.y, 5, dt); return; }
    seven.wait -= dt; if (seven.wait < 0) { seven.wait = .7 + Math.random(); const s = me.x > 0 ? -1 : 1; seven.gx = s * (.9 + Math.random() * (X - 1.6)); seven.gy = M + 1.2 + Math.random() * (B - M - 1.4); } walk(seven, seven.gx, seven.gy, 2.6, dt);
  }
  function foe(f, dt) {
    if (f.run > 0) { f.run = Math.max(0, f.run - dt); walk(f, clamp(f.x + f.dir * 3, .4 - X, X - .4), f.y, 5.6, dt); return; }
    if (f.wind > 0) { f.on = false; f.step = 0; f.wind -= dt; if (f.wind > .14) f.at = [f.goal.x, f.goal.y]; if (f.wind <= 0) { f.wind = 0; const n = 6 - alive().length, b = f.hold; send(f, f.at[0], f.at[1], 7.3 + n * .5); b.at = f.goal; } return; }
    if (!f.hold) { const l = loose(-1).filter(b => nearest(alive().filter(q => !q.hold && !q.run), b) === f), b = nearest(l, f); if (b) { walk(f, b.x, clamp(b.y, T + .3, M - .45), 3.9, dt); if (far(b, f) < .62) take(f, b); return; } }
    f.wait -= dt; if (f.wait < 0) { f.wait = .5 + Math.random() * .9; const i = foes.indexOf(f); f.gx = clamp((i % 3 - 1) * 2.6 + (Math.random() - .5) * 2.6, .4 - X, X - .4); f.gy = T + .5 + Math.random() * (M - T - 1.3); } walk(f, f.gx, f.gy, 2.5, dt);
  }
  /* who throws next. Never all at once, but faster towards the end */
  function order(dt) { gap -= dt; if (gap > 0) return; const list = alive().filter(f => f.hold && !f.wind && !f.run); if (!list.length) return; const n = 6 - alive().length, two = n > 2 && list.length > 1 ? 2 : 1; for (let i = 0; i < two; i++) { const f = list[i]; f.goal = !i && (lesson < 2 || Math.random() < .8) || two > 1 && i ? me : seven; if (two > 1 && !i) f.goal = me; f.wind = .62 - n * .03 + i * .24; f.at = [f.goal.x, f.goal.y]; sound.warn(f.goal === me); } gap = 1.2 - n * .09 + Math.random() * .35; }
  function leave(f, dt) { if (!f.out) return; f.out += dt; if (f.out < .55) { f.on = false; return; } const s = f.x < 0 ? -1 : 1; walk(f, s * (v.w / 2 + 1.4), f.y, 4, dt); }
  function fly(dt) {
    for (const b of balls) {
      if (b.hand) { const o = b.hand; b.x = o.x; b.y = o.y; continue; }
      if (b.pass) { b.pass += dt / .38; const k = Math.min(1, b.pass); b.x = lerp(b.x0, me.x, k); b.y = lerp(b.y0, me.y, k); b.z = .8 + Math.sin(k * Math.PI) * .9; b.a += dt * 9; if (k >= 1) { b.pass = 0; if (me.hold) { b.vx = b.vy = 0; b.vz = 1; } else { take(me, b); } } continue; }
      b.x += b.vx * dt; b.y += b.vy * dt; b.a += (Math.abs(b.vx) + Math.abs(b.vy)) * dt * 2.4;
      if (b.hot) {
        b.old.unshift([b.x, b.y]); if (b.old.length > 7) b.old.pop();
        if (b.by.side > 0) { const f = alive().find(q => hyp(q.x - b.x, q.y - b.y) < .55); if (f && f.block && f.hold) { f.block = 0; drop(b); b.vy = Math.abs(b.vy) + 2.2; b.vx = (Math.random() - .5) * 3; sound.block(); g.shake(.2); g.burst(b.x, b.y - .8, 8, { v: 3, r: .09 }); pop('Blocked!', f, 'small'); } else if (f) { drop(b); b.vy = Math.abs(b.vy) * .9 + .8; gone(f); } }
        else { const d = hyp(me.x - b.x, me.y - b.y); if (catching > 0 && d < 1) { const f = b.by, q = catching > .24 || d > .7; take(me, b); catching = 0; tired = 0; me.thr = 0; sound.caught(q, 2); g.burst(me.x, me.y - 1, 10, { v: 3.4, col: ['#ffd23c', '#ffffff'], kind: 'star', r: .1 }); pop('Caught!', me, 'mint'); if (!f.out) gone(f); lesson = 2; } else if (d < .5 && !safe) hurt(b); }
        if (b.hot && (b.y < T - .25 || b.y > B + .3 || Math.abs(b.x) > X + .15)) { if (b.y < T - .25 || b.y > B + .3) { b.vx *= .3; b.vy *= -.24; } else { b.vx *= -.3; b.vy *= .3; } b.hot = false; b.vz = 1.6; b.old.length = 0; sound.bounce(6); }
      } else { b.vz -= 13 * dt; b.z += b.vz * dt; if (b.z < 0) { b.z = 0; b.vz = b.vz < -1.2 ? -b.vz * .55 : 0; if (b.vz) sound.bounce(2.5); } const k = Math.exp(-dt * (b.z > .02 ? .5 : 2.2)); b.vx *= k; b.vy *= k; if (Math.abs(b.x) > X - .25) { b.x = Math.sign(b.x) * (X - .25); b.vx *= -.5; } if (b.y < T + .35) { b.y = T + .35; b.vy = Math.abs(b.vy) * .5; } if (b.y > B - .05) { b.y = B - .05; b.vy = -Math.abs(b.vy) * .5; } }
    }
  }
  /* the hall, drawn once */
  function hall() {
    const k = `${g.cv.width}x${g.cv.height}`; if (bg && bgKey === k) return bg; bgKey = k; bg = sheet(v.w, v.h, v.S, c => {
      c.translate(v.w / 2, v.h / 2); c.fillStyle = '#d99a62'; c.fillRect(-v.w / 2, -v.h / 2, v.w, v.h); const r = dice(5); for (let y = T - .8; y < v.h / 2; y += .42) for (let x = -v.w / 2 - r() * 2; x < v.w / 2; x += 2.4) { c.fillStyle = ['#e0a46b', '#d6955c', '#dc9e65'][Math.floor(r() * 3)]; c.fillRect(x, y, 2.36, .4); }
      c.fillStyle = '#6f7fdc'; c.fillRect(-X, T - .1, X * 2, M - T + .1); c.fillStyle = '#4f9be6'; c.fillRect(-X, M, X * 2, B - M + .12); c.fillStyle = 'rgba(255,255,255,.07)'; for (let i = 0; i < 9; i++) if (i % 2) c.fillRect(-X + i * X * 2 / 9, T - .1, X * 2 / 9, B - T + .22);
      c.strokeStyle = '#ffffff'; c.lineWidth = .09; c.strokeRect(-X, T - .1, X * 2, B - T + .22); c.lineWidth = .12; c.beginPath(); c.moveTo(-X, M); c.lineTo(X, M); c.stroke(); c.lineWidth = .05; c.globalAlpha = .7; for (const y of [M - .62, M + .62]) { c.setLineDash([.2, .16]); c.beginPath(); c.moveTo(-X, y); c.lineTo(X, y); c.stroke(); } c.setLineDash([]); c.globalAlpha = 1;
      /* boards with empty words around the court */
      const y = T - .92; c.fillStyle = INK; c.fillRect(-v.w / 2, y - .05, v.w, .72); let x = -v.w / 2 - .4, i = 0; const ads = [['SYNERGY', '#e2564a'], ['WIN-WIN', '#1c8a56'], ['PLAIN WORDS', '#3558b0'], ['QUICK WINS', '#ef7b45'], ['DEEP DIVE', '#7c5bd6']]; while (x < v.w / 2) { const [s, col] = ads[i++ % 5], w = .5 + s.length * .2; c.fillStyle = col; c.fillRect(x, y, w, .6); write(c, s, x + w / 2, y + .41, .3, '#ffffff'); x += w + .05; }
    }); return bg;
  }
  G.draw = (c, dt) => {
    g.begin(v); const party = over || 0; /* the stands behind the court move a little */ c.fillStyle = '#4a3f7a'; c.fillRect(-v.w / 2, -v.h / 2, v.w, 3); const n = Math.ceil(v.w / 4.6) + 1; for (let i = 0; i < n; i++) { const p = land.pic('stand', i % 2), x = (i - (n - 1) / 2) * 4.7; c.drawImage(p.cv, x + p.x * .95, T - .78 + p.y * .95 - Math.abs(Math.sin(g.t * (4 + heat * 5) + i * 1.7)) * (.05 + heat * .12), p.w * .95, p.h * .95); }
    const im = hall(); c.save(); c.beginPath(); c.rect(-v.w / 2, T - .97, v.w, v.h); c.clip(); c.drawImage(im, -v.w / 2, -v.h / 2, v.w, v.h); c.restore();
    /* where a throw will go */
    for (const f of foes) if (f.wind > 0) { const k = 1 - f.wind / .62, [ax, ay] = f.at; c.strokeStyle = `rgba(255,70,80,${.35 + k * .55})`; c.lineWidth = .1 + k * .05; c.lineCap = 'round'; c.setLineDash([.02, .27]); c.lineDashOffset = -g.t * 5; c.beginPath(); c.moveTo(f.x, f.y); c.lineTo(ax, ay); c.stroke(); c.setLineDash([]); if (f.goal === me) { c.lineWidth = .07; c.beginPath(); c.ellipse(ax, ay, .62, .24, 0, 0, TAU); c.stroke(); } }
    if (aim) { const s = 1 + Math.sin(g.t * 9) * .07; c.lineWidth = .15; c.strokeStyle = INK; c.beginPath(); c.ellipse(aim.x, aim.y, .62 * s, .25 * s, 0, 0, TAU); c.stroke(); c.lineWidth = .08; c.strokeStyle = '#ffd23c'; c.stroke(); }
    const list = []; for (const o of [me, seven, ...foes]) if (Math.abs(o.x) < v.w / 2 + 1) list.push({ y: o.y, draw: () => person(c, o, party) }); for (const b of balls) if (!b.hand) list.push({ y: b.y + .01, draw: () => flying(c, b) }); list.sort((a, b) => a.y - b.y); for (const q of list) q.draw(); g.drawBits(c, dt);
    if (lesson === 1) { c.save(); c.translate(me.x, me.y - 2.3 - Math.abs(Math.sin(g.t * 8)) * .12); g.bubble(c, 'A!', 0); c.restore(); }
  };
  function person(c, o, party) {
    c.save(); c.translate(o.x, o.y); if (o === me && safe && Math.sin(g.t * 34) > .2) c.globalAlpha = .4; g.shadow(c, .42); let p = { step: o.on ? o.step : null, mood: o.mood || 'open' };
    if (o.out && o.out < .55) { p = { mood: 'sad', arms: [[2.4], [-2.4]], pose: 'up' }; c.translate(0, -Math.sin(o.out / .55 * Math.PI) * .7); c.rotate(o.out * 1.2 * o.dir); } else if (o.out) p.mood = 'sad'; else if (party && o.side > 0) { p = { mood: 'happy', arms: [[2.5], [-2.5]], pose: 'up' }; c.translate(0, -Math.abs(Math.sin(party * 8 + (o === me ? 0 : 1))) * .5); } else if (o.wind > 0) p = { mood: 'angry', arms: [[2.75, .36], [-1.1]], pose: 'aim' }; else if (o.thr > 0) p = { mood: 'angry', arms: [[.7, .4], [-.7]], pose: 'thrown' }; else if (o === me && catching > 0) p = { arms: [[1.75, .36], [-1.75, .36]], pose: 'catch' }; else if (o.hold) p = { ...p, arms: [[1.5, .32], [-.35]], pose: 'hold' };
    const d = party && o.side > 0 ? 'd' : o.out ? o.x < 0 ? 'l' : 'r' : o.d; g.folk(c, o.look, d, p); if (o.hold) { const up = o.wind > 0, s = o.side; c.translate(s * -.02 + (up ? .36 : .44) * (s > 0 ? 1 : 1), up ? -1.62 : -.88); picture(c, o.hold.a, col(o.hold)); } c.restore(); if (o.wind > 0) { c.save(); c.translate(o.x, o.y - 1.95); g.bubble(c, '!', 0); c.restore(); }
  }
  const col = b => ['#ff5a4d', '#ffcf4a', '#ff6fa8'][balls.indexOf(b)];
  function flying(c, b) { c.fillStyle = 'rgba(38,24,92,.25)'; c.beginPath(); c.ellipse(b.x, b.y, .22, .08, 0, 0, TAU); c.fill(); if (b.hot) b.old.forEach(([x, y], i) => { c.globalAlpha = .42 * (1 - i / 7); c.fillStyle = b.by.side > 0 ? '#ffffff' : '#ffb0a8'; c.beginPath(); c.arc(x, y - b.z, .24 * (1 - i / 9), 0, TAU); c.fill(); }); c.globalAlpha = 1; c.save(); c.translate(b.x, b.y - b.z - .16); const s = b.hot ? 1.18 : 1; c.scale(s, s); picture(c, b.a, col(b)); c.restore(); }
  /* for tests: a careful player */
  G.auto = (dt, H) => { if (!on || over) { H.lean(0, 0); return; } const b = balls.filter(q => q.hot && q.by.side < 0 && q.y < me.y + .3 && Math.abs(q.x + q.vx * (me.y - q.y) / Math.max(1, q.vy) - me.x) < .8).sort((a, q) => q.y - a.y)[0]; H.key('a', false); G.sleep = Math.max(0, (G.sleep || 0) - dt); if (b && !me.hold) { H.lean(0, 0); if (far(b, me) < 1.7 * (.6 + slow * .4) && !tired) H.key('a', true); return; } if (b) { H.lean(b.x > me.x && me.x > 1 - X || me.x > X - 1 ? -1 : 1, 0); return; } if (me.hold) { const q = aim; if (q && me.y > M + 1.1) H.lean(clamp((q.x - me.x) * 1.2, -1, 1), -1); else H.lean(0, 0); if (q && (me.y <= M + 1.4 || far(q, me) < 3) && !G.sleep) { G.sleep = .5; H.key('a', true); } return; } const l = nearest(loose(1), me); if (l) { const d = far(l, me) || 1; H.lean((l.x - me.x) / d, (l.y - me.y) / d); } else { const dx = clamp(-me.x, -1, 1), dy = clamp(M + 1.9 - me.y, -1, 1); H.lean(Math.abs(dx) > .3 ? dx : 0, Math.abs(dy) > .3 ? dy : 0); } };
  G.peek = () => ({ hearts, down, left: alive().length, t, hold: !!me.hold }); return G;
}
