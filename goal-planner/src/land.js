/* The place where everything happens: grid paper for a sky, icebergs, a strip of sea and snow in front. It is one long picture
   in layers that repeats without a seam. When the camera moves on, the layers move at different speeds.

     const land = Land(host);
     land.size(1440, 900, { scale: 1, ground: 800 });   // px. ground = where the penguin's feet are
     land.to(2600);                                     // the camera, in px of the snow in front

   Land.still(w, h, { ground, scale, at, sun: { x, y, r, colour, rays } }) returns the same picture as one SVG text, for a video
   or a poster. The sun gets paler by itself, so its colour is a lane's colour. */
const Land = (() => {
  const { round, floor, sin, abs, min, max, ceil } = Math, C = Ice.colours, GRID = 64;
  const SKY = "#cfe3fb", RULE = "#b3d0f6", rnd = i => { const v = abs(sin(i * 78.233 + 1.7) * 43758.5453); return v - floor(v); };
  const p = (d, fill, more = "") => `<path d="${d}" fill="${fill}" ${more}/>`;
  /* Icebergs. x = left end, y = water line, w = width; two of them are pointed, one is flat on top. The light comes from the left. */
  const A = "#e6f1fd", B = "#c4dcf8", D = "#a5caf3", W = "#ffffff";
  const BERG = [
    (x, y, w, h) => { const q = (a, b) => `${round(x + a * w)} ${round(y - b * h)}`; return p(`M${q(0, 0)}L${q(.12, .34)}L${q(.2, .38)}L${q(.36, .92)}L${q(.44, 1)}L${q(.56, .74)}L${q(.68, .62)}L${q(.82, .3)}L${q(1, 0)}Z`, B) + p(`M${q(0, 0)}L${q(.12, .34)}L${q(.2, .38)}L${q(.36, .92)}L${q(.44, 1)}L${q(.4, .56)}L${q(.28, .3)}L${q(.32, 0)}Z`, A) + p(`M${q(.56, .74)}L${q(.68, .62)}L${q(.82, .3)}L${q(1, 0)}L${q(.7, 0)}L${q(.62, .34)}Z`, D) + p(`M${q(.36, .92)}L${q(.44, 1)}L${q(.51, .85)}L${q(.46, .8)}L${q(.42, .86)}L${q(.38, .76)}L${q(.31, .73)}Z`, W); },
    (x, y, w, h) => { const q = (a, b) => `${round(x + a * w)} ${round(y - b * h)}`; return p(`M${q(0, 0)}L${q(.03, .62)}L${q(.1, .86)}L${q(.38, 1)}L${q(.78, .94)}L${q(.95, .7)}L${q(1, 0)}Z`, B) + p(`M${q(.03, .62)}L${q(.1, .86)}L${q(.38, 1)}L${q(.78, .94)}L${q(.95, .7)}L${q(.7, .74)}L${q(.42, .8)}L${q(.2, .68)}Z`, W) + p(`M${q(0, 0)}L${q(.03, .62)}L${q(.2, .68)}L${q(.42, .8)}L${q(.36, .4)}L${q(.4, 0)}Z`, A) + p(`M${q(.7, .74)}L${q(.95, .7)}L${q(1, 0)}L${q(.74, 0)}Z`, D); },
    (x, y, w, h) => { const q = (a, b) => `${round(x + a * w)} ${round(y - b * h)}`; return p(`M${q(0, 0)}L${q(.16, .5)}L${q(.24, .44)}L${q(.42, .82)}L${q(.5, .6)}L${q(.64, 1)}L${q(.78, .56)}L${q(.88, .4)}L${q(1, 0)}Z`, B) + p(`M${q(0, 0)}L${q(.16, .5)}L${q(.24, .44)}L${q(.42, .82)}L${q(.36, .36)}L${q(.3, 0)}Z`, A) + p(`M${q(.5, .6)}L${q(.64, 1)}L${q(.6, .4)}L${q(.52, 0)}L${q(.44, 0)}Z`, A) + p(`M${q(.78, .56)}L${q(.88, .4)}L${q(1, 0)}L${q(.8, 0)}Z`, D) + p(`M${q(.57, .8)}L${q(.64, 1)}L${q(.7, .8)}L${q(.66, .74)}L${q(.62, .8)}Z`, W) + p(`M${q(.36, .7)}L${q(.42, .82)}L${q(.455, .72)}L${q(.41, .66)}Z`, W); }
  ];
  /* one long row of icebergs with gaps */
  const row = (from, to, y, big, seed) => { let o = "", x = from, i = seed; while (x < to - big * 1.2) { const w = big * (.7 + 1.1 * rnd(i)), h = w * (.3 + .34 * rnd(i + 9)); o += BERG[i % 3](x, y, w, h); x += w * (.8 + 1.15 * rnd(i + 21)); i++; } return o; };
  /* the snow in front: a soft line that ends as high as it began, places where it shines, and cracks */
  const hills = (from, to, y, h, step, seed) => { const m = Math.max(3, round((to - from) / step)), w = (to - from) / m, at = i => y - h * rnd(seed + i % m); let d = `M${from} ${y + 2600}L${from} ${round(at(0))}`; for (let i = 0; i < m; i++) { const x = from + i * w; d += `C${round(x + w * .45)} ${round(at(i))} ${round(x + w * .55)} ${round(at(i + 1))} ${round(x + w)} ${round(at(i + 1))}`; } return d + `V${y + 2600}Z`; };
  const snow = (from, to, y, seed) => {
    let o = p(hills(from, to, y + 6, 24, 330, seed), "#a9cdf5") + p(hills(from, to, y + 17, 24, 330, seed), "#f3f8ff");
    for (let x = from + 60, i = seed; x < to - 260; x += 210 + 260 * rnd(i), i++) { const yy = y + 60 + 150 * rnd(i + 3), w = 90 + 170 * rnd(i + 7);
      o += i % 4 === 0 ? `<g transform="translate(${round(x)} ${round(yy)}) scale(${(.5 + .5 * rnd(i)).toFixed(2)})">${Ice.svg("crack")}</g>` : `<path d="M${round(x)} ${round(yy)}q${round(w / 2)} -${round(10 + 8 * rnd(i))} ${round(w)} 0q-${round(w / 2)} ${round(5 + 5 * rnd(i))} -${round(w)} 0Z" fill="#dcebfc"/>`; }
    return o; };
  const sea = (from, to, y, h) => { let o = `<rect x="${from}" y="${y}" width="${to - from}" height="${h}" fill="#5d9ceb"/><rect x="${from}" y="${y}" width="${to - from}" height="5" fill="#8fbff5"/>`; for (let x = from, i = 3; x < to - 90; x += 70 + 130 * rnd(i), i++) o += `<rect x="${round(x)}" y="${round(y + 14 + (h - 26) * rnd(i + 2))}" width="${round(26 + 70 * rnd(i + 4))}" height="5" rx="2.5" fill="#fff" opacity="${(.35 + .4 * rnd(i)).toFixed(2)}"/>`; return o; };
  const floes = (from, to, y, seed) => { let o = ""; for (let x = from + 80, i = seed; x < to - 220; x += 320 + 420 * rnd(i), i++) { const w = 90 + 120 * rnd(i + 2); o += `<path d="M${round(x)} ${y}L${round(x + 12)} ${y + 13}L${round(x + w - 10)} ${y + 13}L${round(x + w)} ${y}Z" fill="#8dbdf3"/><path d="M${round(x - 4)} ${y + 2}L${round(x + 16)} ${y - 8}L${round(x + w - 22)} ${y - 9}L${round(x + w + 4)} ${y + 2}Z" fill="#fff"/>`; } return o; };

  const layers = (len, y) => ({ far: row(0, len, y - 128, 300, 4), mid: sea(0, len, y - 130, 60) + floes(0, len, y - 104, 5), near: snow(0, len, y - 78, 11) });

  const land = host => {
    const NS = "http://www.w3.org/2000/svg", grid = document.createElement("div"); grid.className = "gridpaper"; host.append(grid);
    const SPEED = { far: .16, mid: .34, near: 1 }, L = {}; for (const k in SPEED) { const s = document.createElementNS(NS, "svg"); s.setAttribute("aria-hidden", "true"); s.style.cssText = "position:absolute;left:0;top:0;overflow:visible;will-change:transform"; host.append(s); L[k] = s; }
    const me = { at: 0, len: 1,
      size(w, h, { scale: k = 1, ground = h - 100, cell = 0 } = {}) {
        const y = 700, len = Math.ceil(max(2600, w / k + 400)), l = layers(len, y); me.len = len * k;
        for (const n in L) { const s = L[n]; s.setAttribute("width", 10); s.setAttribute("height", 10); s.innerHTML = `<g transform="translate(0 ${(ground - y * k).toFixed(1)}) scale(${k})">${l[n]}<g transform="translate(${len} 0)">${l[n]}</g></g>`; }
        const c = me.cell = cell || max(40, min(GRID, round(w / 30))); grid.style.backgroundSize = `${c}px ${c}px`; return me.to(me.at); },
      to(x) { me.at = x; const back = (v, m) => ((v % m) + m) % m; for (const n in L) L[n].style.transform = `translate3d(${(-back(x * SPEED[n], me.len)).toFixed(1)}px,0,0)`; grid.style.transform = `translate3d(${(-back(x * .08, me.cell || 64)).toFixed(1)}px,0,0)`; return me; } };
    return me;
  };
  const pale = c => "#" + [1, 3, 5].map(i => round(parseInt(c.slice(i, i + 2), 16) * .46 + 255 * .54).toString(16).padStart(2, "0")).join("");
  const disc = ({ x, y, r, colour = "#ffce00", rays = false }) => { let o = ""; if (rays) { for (let i = 0; i < 24; i++) { const a = (i * 15 - 2) * Math.PI / 180, b = a + 7.5 * Math.PI / 180, at = (v, q) => `${(x + Math.cos(v) * r * q).toFixed(1)} ${(y + sin(v) * r * q).toFixed(1)}`; o += `M${at(a, 1.4)}L${at(a, 6)}L${at(b, 6)}L${at(b, 1.4)}Z`; } o = p(o, "#fff", 'opacity=".34"'); } return o + `<circle cx="${x}" cy="${y}" r="${(r * 1.29).toFixed(1)}" fill="#fff" opacity=".34"/><circle cx="${x}" cy="${y}" r="${r}" fill="${pale(colour)}"/>`; };
  land.still = (w, h, { ground = h * .86, scale = 1, at = 0, sky = SKY, rule = RULE, cell = GRID, sun = null } = {}) => { const l = layers(w / scale + 5200, 700), v = (n, s) => `<g transform="translate(${(-at * 1300 * s - 40).toFixed(1)} ${(ground - 700 * scale).toFixed(1)}) scale(${scale})">${l[n]}</g>`; let g = ""; for (let x = .5; x < w; x += cell) g += `M${x} 0V${h}`; for (let y = .5; y < h; y += cell) g += `M0 ${y}H${w}`;
    return `<rect width="${w}" height="${h}" fill="${sky}"/>${sun ? disc(sun) : ""}<path d="${g}" stroke="${rule}" stroke-width="2.5"/>` + v("far", .16) + v("mid", .34) + v("near", 1); };
  land.colours = { SKY, RULE }; return land;
})();
