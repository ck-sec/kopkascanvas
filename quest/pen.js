/* Drawing like in a comic: every figure has one thick outline around it, thin lines inside, a light side at the upper left and a dark side at the lower right. */
export const INK = '#2b1a3f', TAU = Math.PI * 2;
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t), hyp = Math.hypot;
export const out3 = t => 1 - (1 - t) ** 3, back = t => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2;
/* repeatable random numbers, so that the land looks the same on every visit */
export const dice = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), mixed = {};
/* a colour on its way to another one */
export function mix(a, b, t) { const k = a + b + t; if (mixed[k]) return mixed[k]; const x = hex(a), y = hex(b); return mixed[k] = '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); }
export const dark = (c, t = .24) => mix(c, '#3a1c5c', t), pale = (c, t = .3) => mix(c, '#fff6dc', t);
/* shapes, always as paths that can be used again */
export const P = s => new Path2D(s);
export function oval(x, y, rx, ry = rx, a = 0) { const p = new Path2D(); p.ellipse(x, y, rx, ry, a, 0, TAU); return p; }
export function box(x, y, w, h, r = .05) { const p = new Path2D(); if (p.roundRect) p.roundRect(x, y, w, h, r); else p.rect(x, y, w, h); return p; }
export function poly(...n) { const p = new Path2D(); p.moveTo(n[0], n[1]); for (let i = 2; i < n.length; i += 2) p.lineTo(n[i], n[i + 1]); p.closePath(); return p; }
/* a round line through points, closed or open */
export function curve(pts, closed = true, k = 1 / 6) {
  const p = new Path2D(), n = pts.length, at = i => closed ? pts[(i + n) % n] : pts[clamp(i, 0, n - 1)]; p.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < (closed ? n : n - 1); i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2); p.bezierCurveTo(b[0] + (c[0] - a[0]) * k, b[1] + (c[1] - a[1]) * k, c[0] - (d[0] - b[0]) * k, c[1] - (d[1] - b[1]) * k, c[0], c[1]); }
  if (closed) p.closePath(); return p;
}
/* Draws a figure in two rounds: first the outline of everything, then the colours. draw(f) gets the tools. */
export function figure(c, draw, o = {}) {
  const W = o.w ?? .042, line = o.line || INK, thin = o.thin ?? W * .62; c.lineJoin = c.lineCap = 'round';
  for (const pass of [0, 1]) {
    const f = {
      c, pass,
      /* a filled shape. side = how far the dark side reaches in, in = thin line around it inside the figure */
      fill(p, col, q = {}) {
        if (!pass) { if (q.free) return; c.strokeStyle = line; c.lineWidth = W * 2 * (q.k || 1); c.stroke(p); return; }
        const s = q.side ?? .05; c.save(); if (q.in !== 0) { c.strokeStyle = q.line || dark(col, .62); c.lineWidth = (q.in || thin) * 2; c.stroke(p); }
        if (s) { c.fillStyle = q.dark || dark(col); c.fill(p); c.clip(p); c.translate(-s, -s * 1.1); c.fillStyle = col; c.fill(p); if (q.glow) { c.translate(s * 1.9, s * 2); c.fillStyle = col; } } else { c.fillStyle = col; c.fill(p); } c.restore();
      },
      /* only a colour, no outline: patterns, cheeks, light */
      flat(p, col, a = 1) { if (!pass) return; c.save(); c.globalAlpha *= a; c.fillStyle = col; c.fill(p); c.restore(); },
      line(p, col = line, w = thin * 1.4) { if (!pass) return; c.strokeStyle = col; c.lineWidth = w; c.stroke(p); },
      /* a thick line with an outline: arms, legs, poles */
      limb(p, col, w, q = {}) { if (!pass) { c.strokeStyle = line; c.lineWidth = w + W * 2; c.stroke(p); return; } c.strokeStyle = q.line || dark(col, .62); c.lineWidth = w + thin * 2; if (q.in !== 0) c.stroke(p); c.strokeStyle = q.dark || dark(col); c.lineWidth = w; c.stroke(p); c.save(); c.translate(-w * .13, -w * .1); c.strokeStyle = col; c.lineWidth = w * .72; c.stroke(p); c.restore(); },
      /* the rest is drawn inside this shape */
      inside(p, fn) { if (!pass) return; c.save(); c.clip(p); fn(); c.restore(); },
      at(x, y, a, fn, sx = 1, sy = sx) { c.save(); c.translate(x, y); if (a) c.rotate(a); if (sx !== 1 || sy !== 1) c.scale(sx, sy); fn(); c.restore(); }
    };
    c.save(); draw(f); c.restore();
  }
}
/* Writes into a picture. Browsers set letters badly in sizes below one pixel (Safari pulls them apart), so the text is drawn large and then made small. */
const BIG = 40, type = w => `${w} ${BIG}px "Bricolage Grotesque", sans-serif`;
export function write(c, s, x, y, size, col, w = 800, align = 'center') { c.save(); c.translate(x, y); c.scale(size / BIG, size / BIG); c.font = type(w); c.textAlign = align; c.fillStyle = col; c.fillText(s, 0, 0); c.restore(); }
export function wide(c, s, size, w = 800) { c.save(); c.font = type(w); const n = c.measureText(s).width * size / BIG; c.restore(); return n; }
/* pictures that are drawn once and then only copied */
export function sheet(w, h, res, draw) { const cv = document.createElement('canvas'); cv.width = Math.max(1, Math.ceil(w * res)); cv.height = Math.max(1, Math.ceil(h * res)); const c = cv.getContext('2d'); c.scale(res, res); draw(c); return cv; }
