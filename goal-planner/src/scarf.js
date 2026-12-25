/* The scarf that hangs down at the edge of the screen. One row = one wish or one thing done, in the colour of its area,
   so it gets longer the more there is in the planner. It is a chain of points under gravity and swings when it grows or when
   the pointer brushes against it.

     const s = Scarf(canvas);
     s.size({ x: 78, w: 84, h: 900, max: 620 });   // px: middle, width, height of the screen, longest it may get
     s.rows(["#4d92df", ...]);                     // from the top to the end that hangs down
     s.draw(t);                                    // once per picture, t in seconds */
const Scarf = canvas => {
  const { sin, cos, min, max, hypot, abs, round } = Math, c = canvas.getContext("2d"), N = 15;
  let X = 0, W = 84, H = 900, MAX = 600, n = 7, rh = 13, list = [], len = 0, speed = 0, last = 0, P = [], brush = 0, still = false;
  const shade = (hex, k) => { const v = parseInt(hex.slice(1).length === 3 ? hex.slice(1).replace(/./g, "$&$&") : hex.slice(1), 16), f = s => { const q = v >> s & 255; return round(k < 0 ? q * (1 + k) : q + (255 - q) * k); }; return `rgb(${f(16)},${f(8)},${f(0)})`; }, tones = {};
  const tone = h => tones[h] || (tones[h] = h === "#ffffff" || h === "#fff" ? ["#c9d9ee", "#ffffff"] : [shade(h, -.24), shade(h, .07)]);
  const goal = () => min(MAX, list.length * rh);
  const me = {
    size({ x, w, h, max: m, calm }) {
      X = x; W = w; H = h; MAX = m; still = !!calm; n = w > 60 ? 7 : 5; rh = w / n * 1.06; const d = min(devicePixelRatio || 1, 2), wide = w * 3.2;
      canvas.width = wide * d; canvas.height = h * d; canvas.style.width = wide + "px"; canvas.style.height = h + "px"; canvas.style.left = x - wide / 2 + "px"; c.setTransform(d, 0, 0, d, 0, 0); me.half = wide / 2;
      P = Array.from({ length: N }, (_, i) => ({ x: 0, y: -24 + i * len / (N - 1), px: 0, py: -24 + i * len / (N - 1) })); if (still) len = goal(); },
    rows(r) { list = r; if (still || !last) return; speed += 40; },
    max(m) { MAX = m; }, get length() { return list.length; },
    touch(x, y, dx) { if (abs(x - X) < W * .9 && y < len + 30) brush = max(-900, min(900, dx * 60)), me.by = y; },
    draw(t) {
      const dt = min(.034, max(.001, t - (last || t - .016))); last = t || .001;
      const g = goal(); if (still) len = g; else { speed += ((g - len) * 60 - speed * 9.5) * dt; len += speed * dt; if (len < 0) len = speed = 0; }
      c.clearRect(-10, 0, W * 4, H + 20); if (len < 4 || !list.length) return;
      const seg = (len + 24) / (N - 1);
      if (still) P.forEach((p, i) => { p.x = 0; p.y = -24 + i * seg; }); else {
        for (let i = 2; i < N; i++) { const p = P[i], vx = (p.x - p.px) * .985, vy = (p.y - p.py) * .985, near = brush ? max(0, 1 - abs(p.y - me.by) / 120) : 0; p.px = p.x; p.py = p.y; p.x += vx + (16 * sin(t * .85 + i * .3) * i / N + brush * near) * dt * dt * (brush ? 1 : 1.6); p.y += vy + 1500 * dt * dt; }
        brush *= .8; if (abs(brush) < 5) brush = 0; P[0].x = P[1].x = 0; P[0].y = -24; P[1].y = -24 + seg;
        for (let k = 0; k < 14; k++) for (let i = 1; i < N; i++) { const a = P[i - 1], b = P[i], dx = b.x - a.x, dy = b.y - a.y, d = hypot(dx, dy) || 1, q = (d - seg) / d; if (i === 1) continue; if (i === 2) { b.x -= dx * q; b.y -= dy * q; } else { a.x += dx * q / 2; a.y += dy * q / 2; b.x -= dx * q / 2; b.y -= dy * q / 2; } }
      }
      const at = s => { const f = max(0, min(N - 1.001, s / seg)), i = f | 0, u = f - i, a = P[i], b = P[i + 1], p = P[max(0, i - 1)], q = P[min(N - 1, i + 2)], u2 = u * u, u3 = u2 * u, h = (m, w) => .5 * (2 * a[m] + (b[m] - p[m]) * u + (2 * p[m] - 5 * a[m] + 4 * b[m] - q[m]) * u2 + (3 * a[m] - p[m] - 3 * b[m] + q[m]) * u3); return [h("x"), h("y")]; };
      const total = len + 24, count = min(list.length, Math.ceil(total / rh)), from = list.length - count; c.save(); c.translate(me.half, 0); c.lineCap = "round"; c.lineJoin = "round";
      const edge = s => { const a = at(s - 2), b = at(s + 2), d = hypot(b[0] - a[0], b[1] - a[1]) || 1, m = at(s); return [m[0], m[1], (b[1] - a[1]) / d, -(b[0] - a[0]) / d]; };
      let lo = edge(total);
      for (let r = 0; r < count; r++) {
        const s1 = total - r * rh, s0 = max(0, s1 - rh), a = edge(s0), b = lo, [dark, light] = tone(list[list.length - 1 - r]); lo = a; const hw = W / 2;
        c.fillStyle = dark; c.beginPath(); c.moveTo(a[0] - a[2] * hw, a[1] - a[3] * hw - .7); c.lineTo(a[0] + a[2] * hw, a[1] + a[3] * hw - .7); c.lineTo(b[0] + b[2] * hw, b[1] + b[3] * hw + .7); c.lineTo(b[0] - b[2] * hw, b[1] - b[3] * hw + .7); c.fill();
        c.strokeStyle = light; c.lineWidth = W / n * .4; c.beginPath(); for (let i = 0; i < n; i++) { const L = (i + .2) / n * W - hw, M = (i + .5) / n * W - hw, R = (i + .8) / n * W - hw, up = .12, dn = .78, q = (o, v) => [a[0] + (b[0] - a[0]) * v + (a[2] + (b[2] - a[2]) * v) * o, a[1] + (b[1] - a[1]) * v + (a[3] + (b[3] - a[3]) * v) * o]; let z = q(L, up); c.moveTo(z[0], z[1]); z = q(M - W * .012, dn); c.lineTo(z[0], z[1]); z = q(R, up); c.moveTo(z[0], z[1]); z = q(M + W * .012, dn); c.lineTo(z[0], z[1]); } c.stroke();
      }
      const e = edge(total), l = W * .27; c.lineWidth = W / n * .36; for (let i = 0; i < n; i++) { const o = (i + .5) / n * W - W / 2, x = e[0] + e[2] * o, y = e[1] + e[3] * o, sw = still ? 0 : 3 * sin(t * 1.7 + i * .8); c.strokeStyle = tone(list[max(0, list.length - 1 - i % 2)])[i % 2]; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + sw * .4 - e[3] * l * .5, y + l * .6, x + sw - e[3] * l, y + l); c.stroke(); }
      c.restore();
    }
  };
  return me;
};
