"use strict";
/* The penguin as one inline SVG that moves.

     const pen = Penguin(host, { size: 160 });    // size = his height in px when he stands
     pen.draw({ run: 1, phase: .3, wind: 1, t: 2.4 });

   draw() takes, all optional and all blending smoothly:
     run, slide, hop, wave   0 to 1, how much of that pose. All 0 = he stands. wave = the right wing. hop lifts him by a fifth of his height.
     phase                   where he is in the run (or the wave), 0 to 1, then it starts again
     dir                     1 looks right, -1 left; values in between turn him like a sheet of paper
     look                    [x, y] from -1 to 1, y down · blink 0 to 1 = eyes closed · squash .9 = flat and wide, 1.1 = tall
     wind, t                 the end of the scarf: 0 hangs, 1 flies behind him; t = seconds, for its waves
     joy, talk               0 to 1: happy closed eyes, open beak
     sit, perch, hold, lift, push, read, knit, scope, think, fall, down   0 to 1, how much of that pose, see POSES
     aim                     { la, lb, ra, rb, hr, br ... } added on top of any pose: that is how the wings knit, fish or juggle
     move                    [x, y] moves him away from the things around him, for example onto a podium

   Things he uses go into three groups of the same picture, in its units: pen.back is behind him, pen.held is in front of his
   belly and under his near wing, pen.front is in front of everything. After draw(), pen.left and pen.right are the places [x, y]
   of the tips of his near and his far wing. pen.show(false) hides him, but not his things.

   Where he stands: the point (0, 0) of the viewBox is on the ground, between his feet. In px, measured from the top
   left corner of the svg, that is pen.x and pen.y. So this puts his feet on a lane at X, Y:
     pen.svg.style.transform = `translate(${X - pen.x}px, ${Y - pen.y}px)`;
   pen.w and pen.h are the size of the svg in px. pen.stride is the way in px he covers in one run cycle: move him by
   that much per phase and the foot on the ground stays almost still (it drifts by less than a tenth of his height a step).

   Inside, everything is in units of the picture he was traced from. He is about 675 units tall. */
function Penguin(host, { size = 160 } = {}) {
  const BLUE = "#2d4bd7", NAVY = "#22359b", RED = "#e5232a", DARK = "#b5161d", ORANGE = "#ff7a0a", INK = "#14284b", WHITE = "#fff";
  const VB = [-460, -880, 940, 1000], TALL = 675, k = size / TALL;

  /* ---------- outlines: x,y pairs of a curve. A start point, then two handles and an end point for each piece ---------- */
  const BODY = [174,-452, 198,-422,218,-392,219.5,-350, 220.6,-318,217.5,-282,212.8,-244.2, 208,-204,198.5,-162.5,178.7,-128.6, 163,-101.5,140,-74.5,104.8,-54.5, 74.4,-37.4,37.2,-29,1,-29,
    -34.7,-29,-70.6,-35.3,-102.1,-46.9, -136,-59.4,-167,-78.5,-189.1,-98.9, -212.7,-120.5,-234,-143.5,-244.4,-162.8, -247.4,-168.4,-249.4,-173,-249,-177, -248.5,-183,-243.5,-184.8,-238.9,-186.8,
    -228,-191.5,-215,-197,-209.1,-209.8, -206.9,-214.3,-205.5,-232,-199.4,-253.8, -191.2,-283,-180,-316,-164,-348, -146,-384,-116,-422,-86,-452, -52,-486,138,-488,174,-452];
  const BELLY = [6.2,-348.9, -14.9,-320.6,-36.7,-280.5,-50.3,-244.5, -60.9,-216.4,-70.1,-186.1,-70.7,-154, -71.3,-128.3,-66.9,-100.7,-48.6,-77.7, -30.7,-55.3,-4.3,-44.4,28,-44.3,
    63.5,-44.1,101.4,-60.4,127.6,-82.5, 163.9,-113.2,184.5,-155.2,194.8,-203.6, 200.8,-231.6,202.5,-258.6,202.5,-284, 202.5,-306,201,-324,199.3,-338.3, 197,-362,186,-384,174,-396, 128,-414,58,-402,38,-386, 26,-374,16,-362,6.2,-348.9];
  const HEAD = [-111.7,-502.2, -100.5,-544.8,-85.2,-580.7,-59.8,-609, -30.3,-641.9,9.6,-661.1,57,-661.1, 105.4,-661.1,147.9,-641.3,174.6,-612.1, 198.6,-585.9,219.5,-537,221.4,-479, 222.2,-455,221.8,-446,220,-434,
    217,-396,176,-364,122,-364, 56,-364,-16,-398,-66,-436, -100,-446,-125,-460,-118,-481, -116.4,-487,-114,-493.5,-111.7,-502.2];
  const WRAP = [-111.8,-501.8, -108,-492,-66,-462,-7.1,-438.6, 34.1,-423.1,80.3,-412.5,126,-412.2, 168,-412,205,-424,220.8,-439, 221.6,-444,221.6,-448,222,-451.5, 230,-449.5,239,-440,237,-427.1, 235.1,-414,229.5,-406.2,230.6,-397,
    232,-386,238.5,-372.5,226.8,-358.3, 212,-341,174,-329.5,120,-329.6, 83.1,-329.6,43.9,-336.3,7.6,-349, -40,-365.7,-65,-385,-93.2,-399.8, -114,-410.7,-130,-414.5,-145,-416.9, -149.4,-422.5,-150.5,-435.5,-144.9,-446,
    -141,-453.5,-135.7,-459.5,-134.7,-468, -133.8,-476,-134.4,-478,-133.7,-482.1, -132.4,-490.5,-127.6,-498.2,-121.2,-500.7, -117.5,-502.2,-114,-503,-111.8,-501.8];
  const BEAK = [112.2,-471.9, 112.6,-481,126.1,-497.2,143.9,-498.7, 154.4,-499.6,164,-495,172.5,-489.1, 183.1,-483.2,197.7,-472.1,197.1,-466, 196.9,-464.2,198.3,-459.6,178.1,-453.7, 158.7,-448,148.7,-448.6,146,-448.5, 123.8,-447.7,111.8,-464.2,112.2,-471.9];
  const WING_L = [-147.1,-409.4, -170,-403,-191,-394,-212.1,-379.1, -237,-361.3,-253,-341,-266.7,-317.8, -276,-302,-284.6,-286,-283.8,-273, -283.2,-263,-279,-258.3,-271,-258.9, -259,-259.8,-246,-267.7,-229.2,-277.4,
    -211,-287.7,-200,-294.5,-183.9,-300, -156,-309.2,-124,-312.5,-96.4,-315.4, -74,-318,-62,-342,-66,-368, -71,-402,-108,-420.5,-147.1,-409.4];
  const WING_R = [225.8,-355.6, 235.1,-351.3,253.1,-345.6,273,-347.1, 290.6,-348.5,307.5,-355.5,322.8,-359.8, 330,-361.8,339,-363.8,345.6,-361.2, 351.1,-358.8,353,-353.8,353.1,-348, 353.2,-337.6,344.9,-320.6,330.2,-303.8,
    309.6,-280.3,282.6,-266.5,272,-262.4, 248.9,-253.7,231.8,-251.5,215,-252.1, 186,-253,164,-268,162,-298, 160,-330,190,-371,225.8,-355.6];
  /* The same outlines when he lies on his belly, drawn as he lies there: ground at 0, head to the right. */
  const LYING = [240,-128, 240,-92,226,-56,190,-32, 150,-6,76,-1,16,-1, -30,0,-76,-2,-120,-12, -152,-19,-184,-32,-206,-52, -226,-70,-238,-94,-236,-120,
    -234,-146,-222,-166,-206,-184, -202,-189,-200,-192,-204,-197, -212,-206,-228,-214,-240,-224, -245,-228,-248,-232,-247,-237, -245,-243,-240,-244,-234,-244,
    -218,-244,-204,-240,-188,-241, -178,-242,-166,-246,-152,-251, -112,-266,-64,-290,-20,-312, 18,-330,60,-352,100,-356, 190,-340,240,-190,240,-128];
  const LYING_BELLY = [96,-186, 62,-176,30,-164,-4,-154, -34,-145,-66,-140,-96,-132, -128,-123,-160,-110,-176,-88, -188,-70,-184,-52,-160,-38,
    -128,-21,-86,-14,-44,-11, -14,-9,14,-8,40,-12, 66,-16,96,-23,122,-35, 146,-46,164,-62,172,-82, 176,-92,176,-98,172,-104, 162,-118,146,-134,130,-150, 118,-162,108,-174,96,-186];
  const LYING_WRAP = [62,-356, 58,-314,68,-278,92,-244, 116,-210,148,-186,186,-172, 208,-164,234,-160,256,-160, 260,-160,264,-160,268,-158, 281,-152,284,-136,276,-125, 268,-114,268,-108,270,-98,
    273,-79,256,-66,230,-69, 200,-72,174,-80,150,-92, 126,-104,104,-122,84,-146, 52,-186,34,-222,22,-266, 16,-286,8,-300,3,-312, 0,-321,2,-330,8,-336, 13,-341,20,-343,25,-347, 29,-350,30,-352,32,-355, 36,-362,42,-367,50,-367, 57,-367,62,-362,62,-356];
  /* The shadow under the near wing: from the wing pit along the body to the tip. What sticks out of the body is cut off. */
  const SHADE_L = [-96.4,-315.4, -104.2,-304.7,-120.9,-294.1,-131.1,-288.1, -143.6,-280.8,-171,-269.5,-194.9,-263.6, -222,-257,-252,-252,-271,-258.9];
  /* The far wing gets dark where it is close to the body, scarf or head: inside this line (points of a smooth curve, body space). */
  const NEAR = [[0,-2],[110,-30],[186,-88],[230,-146],[251,-196],[256,-228],[252.5,-255.8],[243.5,-282],[238,-306],[233.7,-331],[231,-353.5],[238,-374],[246,-398],[252,-428],[242,-456],[236,-486],[228,-536],[206,-588],[176,-634],[120,-672],[57,-686],
    [-20,-672],[-90,-620],[-128,-540],[-150,-480],[-172,-420],[-196,-352],[-228,-262],[-262,-190],[-250,-130],[-190,-72],[-100,-20]];

  /* One foot seen from two sides, from the leg down the heel, round the three toes and back up. Same number of points,
     so one view can turn into the other. Origin = ankle, x runs along the foot to the toes, y to the sole. */
  const turn = (pts, ox, oy, deg) => { const c = cos(deg * RAD), s = sin(deg * RAD), o = []; for (let i = 0; i < pts.length; i += 2) { const x = pts[i] - ox, y = pts[i + 1] - oy; o.push(x * c - y * s, x * s + y * c); } return o; };
  const { sin, cos, PI, min, max } = Math, RAD = PI / 180, TAU = 2 * PI;
  const PUSH = turn([195.7,614.8, 189,621,186,627.5,182.8,634.5, 179,642.5,175.5,652,172.6,661.8, 169.3,672.5,167.6,680,166.8,688.1, 166,695.5,168.2,700,172.9,700.4, 177.5,700.8,181.5,697.5,185.2,694.8, 185.6,703,187.5,713.2,192.5,714.6,
    199.5,716.3,206,706,210.4,700.6, 212,704,214.5,709.6,219.5,710.2, 227.2,710.9,232.9,692.9,235.8,682.9, 237.6,676.8,239.2,670,240.2,664.8, 241.3,658.6,242,653.5,242.7,648.8], 212, 650, -108);
  const SIDE = turn([494.2,663.8, 503.8,673.4,510.3,684,511,689, 511.8,701.9,515.9,709.9,526,709, 537,707.5,554,699.2,569.7,689.6, 600.8,670.2,621.6,651.1,620.9,644.1, 620.3,638.6,614.5,639.8,609.8,639.8, 611.5,636.4,614.5,632.3,613.3,627.8,
    610.9,619.5,594,629,588.2,631.4, 587.8,627.8,588.6,622.3,580.1,622.2, 572,622.2,560,631.6,548.8,642.3, 543.5,647.3,539,651.7,535.6,655, 532,650,529,645,526.5,642], 524, 672, 32.5);

  /* ---------- numbers ---------- */
  const clamp = (v, a = 0, b = 1) => min(b, max(a, +v || 0)), mix = (a, b, w) => a + (b - a) * w;
  const blend = (a, b, w) => { if (!w) return a; const o = {}; for (const q in a) o[q] = mix(a[q], b[q], w); return o; };
  const f1 = v => Math.round(v * 10) / 10, f3 = v => Math.round(v * 1000) / 1000;
  const bez = (p, i, u) => { const v = 1 - u, a = v * v * v, b = 3 * v * v * u, c = 3 * v * u * u, d = u * u * u; return [a * p[i] + b * p[i + 2] + c * p[i + 4] + d * p[i + 6], a * p[i + 1] + b * p[i + 3] + c * p[i + 5] + d * p[i + 7]]; };
  const dots = (p, n, from = 0, to = (p.length - 2) / 6) => { const o = []; for (let s = from; s < to; s++) for (let j = 0; j < n; j++) o.push(bez(p, s * 6, j / n)); o.push([p[to * 6], p[to * 6 + 1]]); return o; };
  const cross = (a, b, c, d) => { // where the piece a-b meets the piece c-d: how far along each, or null
    const rx = b[0] - a[0], ry = b[1] - a[1], sx = d[0] - c[0], sy = d[1] - c[1], n = rx * sy - ry * sx; if (!n) return null;
    const u = ((c[0] - a[0]) * sy - (c[1] - a[1]) * sx) / n, v = ((c[0] - a[0]) * ry - (c[1] - a[1]) * rx) / n; return u >= 0 && u <= 1 && v >= 0 && v <= 1 ? [u, v] : null; };
  const inside = (p, poly) => { let r = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if (a[1] > p[1] !== b[1] > p[1] && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) r = !r; } return r; };
  const smooth = (P, n, round) => { // dots on a smooth curve through the points P
    const o = [], m = P.length, g = i => round ? P[(i + m) % m] : P[min(m - 1, max(0, i))];
    for (let i = 0; i < (round ? m : m - 1); i++) { const a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2); for (let j = 0; j < n; j++) o.push(bez([...b, b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, ...c], 0, j / n)); } return o; };

  /* ---------- the figure ---------- */
  const NS = "http://www.w3.org/2000/svg";
  const add = (to, tag, at) => { const n = document.createElementNS(NS, tag); n.was = {}; for (const a in at) n.setAttribute(a, at[a]); to.appendChild(n); return n; };
  const set = (n, a, v) => { if (n.was[a] !== v) { n.was[a] = v; n.setAttribute(a, v); } }; // only what changed
  const svg = add(host, "svg", { viewBox: VB.join(" "), width: f1(VB[2] * k), height: f1(VB[3] * k), "aria-hidden": "true", focusable: "false", style: "display:block;overflow:visible" });
  const root = add(svg, "g", {}), part = (name, fill, to = root) => add(to, "path", { "data-part": name, fill });
  const curve = (pts, fn) => { let s = ""; for (let i = 0; i < pts.length; i += 2) { const p = fn ? fn(pts[i], pts[i + 1]) : [pts[i], pts[i + 1]]; s += (i ? i % 6 === 2 ? "C" : " " : "M") + f1(p[0]) + " " + f1(p[1]); } return s + "Z"; };
  const pt = p => f1(p[0]) + " " + f1(p[1]);
  const poly = P => P.length ? "M" + P.map(p => f1(p[0]) + " " + f1(p[1])).join("L") + "Z" : "";
  const back = add(root, "g", {}), wingR = part("wing-right", BLUE), shadeR = part("wing-right", NAVY), footR = part("foot-right", ORANGE), footL = part("foot-left", ORANGE);
  const bodyG = add(root, "g", {}), body = part("body", BLUE, bodyG), belly = part("belly", WHITE, bodyG), shadeL = part("wing-left", NAVY), heldLow = add(root, "g", {}), wingL = part("wing-left", BLUE), heldHigh = add(root, "g", {});
  const nape = part("scarf", RED), headG = add(root, "g", {}), head = part("head", BLUE, headG), end = part("scarf-end", RED), fold = part("scarf-end", DARK), wrap = part("scarf", RED), faceG = add(root, "g", {});
  const z = size < 72 ? 1.18 : 1; // as a small marker he gets slightly bigger eyes
  /* white: middle x, y, half width, half height · pupil: distance from the middle x, y, half width, half height */
  const eyes = [[63, -515.6, 26.3 * z, 28 * z, 5.8, .5, 15.4 * z, 17.6 * z], [z > 1 ? 190 : 192.2, -514.2, 16.7 * z, 26.6 * z, 2.2, .9, 10 * z, 16.7 * z]].map((e, i) => { const g = add(faceG, "g", { "data-part": i ? "eye-right" : "eye-left" });
    return { e, white: add(g, "ellipse", { fill: WHITE }), pupil: add(g, "ellipse", { fill: INK }), lid: add(g, "path", { fill: BLUE }), lash: add(g, "path", { fill: "none", stroke: INK, "stroke-linecap": "round" }) }; });
  const jaw = part("beak", "#e86800", faceG), mouth = part("beak", "#7d1a1c", faceG), beak = part("beak", ORANGE, faceG), front = add(root, "g", {});
  head.setAttribute("d", curve(HEAD)); beak.setAttribute("d", curve(BEAK));
  const WR = dots(WING_R, 6).slice(1), DIM = smooth(NEAR, 3, true), SL = dots(SHADE_L, 7), WLOW = dots(WING_L, 6, 4, 7).reverse();

  /* ---------- poses ----------
     All zeros = the traced picture. b.. body: place, turn, width, height · h.. head and s.. scarf, both turning round the neck ·
     l.. near wing and r.. far wing: shoulder, turn, bow · n.. near foot and f.. far foot: ankle, direction of the toes,
     1 = seen from above with spread toes or 0 = from the side, then where the leg starts inside the body · bl = how much he lies · e = direction of the scarf's end */
  const PIC = { bx: 0, by: 0, br: 0, bw: 1, bh: 1, bl: 0, hx: 0, hy: 0, hr: 0, sx: 0, sy: 0, sr: 0, lx: 0, ly: 0, la: 0, lb: 0, ld: 1, rx: 0, ry: 0, ra: 0, rb: 0, nx: -180, ny: -64, na: 108, np: 1, nh: -142, nv: -124, fx: 132, fy: -42, fa: -32.5, fp: 0, fh: 88, fv: -94, e: 0 };
  const STAND = { ...PIC, by: -10, br: -6, hr: 2, la: -26, lb: 8, ld: .8, ra: 60, rb: 6, nx: -78, ny: -39, na: 6, np: 0, nh: -86, nv: -110, fx: 66, fy: -43, fa: 4, fp: 0, fh: 52, fv: -100 };
  /* On his belly and in the air the feet hang on the body, so there their places are given in the body's own space. */
  const SLIDE = { ...PIC, bx: -70, br: 78, bl: 1, hx: -20, hy: 0, hr: -82, sx: 0, sy: -12, sr: -34, lx: 97, ly: 8, la: -31, lb: -10, ld: 1, rx: -170, ry: -30, ra: 112, rb: 0, nx: 112, ny: -46, na: 96, np: 1, nh: 95, nv: -90, fx: 48, fy: -44, fa: 108, fp: 1, fh: 60, fv: -92 };
  const HOP = { ...PIC, by: -140, br: -3, bw: .96, bh: 1.05, hy: -6, la: 80, lb: 26, lx: -8, ly: -8, rx: 24, ry: -18, ra: -46, rb: 22, nx: -92, ny: 0, na: 106, np: 1, nh: -66, nv: -80, fx: 70, fy: 4, fa: 74, fp: 1, fh: 50, fv: -80, e: -62 };

  /* The actions. The first group moves the whole figure, the second only wings and head, so one of each can be combined:
     { perch: 1, read: 1 } = he sits on something and reads. Feet are given on the ground like in STAND. */
  const POSES = {
    sit:   { by: 4, br: -9, bh: .97, bw: 1.03, hr: 7, la: -40, lb: 10, ra: 66, nx: 96, ny: -34, na: -58, np: .75, nh: 40, nv: -78, fx: 196, fy: -38, fa: -52, fp: .7, fh: 120, fv: -84 },  // on the ground, feet in front
    perch: { by: -92, br: -6, bh: .97, bw: 1.03, hr: 5, la: -34, lb: 10, ra: 62, nx: 100, ny: -66, na: 14, np: .25, nh: 62, nv: -84, fx: 190, fy: -76, fa: 4, fp: .15, fh: 134, fv: -92 },   // on something 120 high, feet hanging over the edge
    push:  { bx: 14, br: 15, hr: -9, sr: -4, la: -142, lb: -14, lx: 66, ly: 34, ld: .1, ra: 22, rb: -26, rx: 8, ry: 10, nx: -150, ny: -56, na: 58, np: .4, nh: -104, nv: -112, fx: 44, fy: -43, fa: 0, fp: 0, fh: 34, fv: -100 }, // leans on something
    fall:  { bx: -30, by: -46, br: -34, hr: 14, la: 74, lb: 22, ra: -58, rb: 18, rx: 18, ry: -14, nx: 128, ny: -118, na: -64, np: .9, nh: 30, nv: -70, fx: 226, fy: -150, fa: -50, fp: .85, fh: 118, fv: -80 }, // slips, the feet fly forward
    down:  { bx: -56, by: 18, br: -46, hr: 34, sr: 6, la: 26, lb: 14, ra: 30, rb: 10, nx: 122, ny: -74, na: -84, np: 1, nh: 22, nv: -66, fx: 206, fy: -96, fa: -76, fp: 1, fh: 108, fv: -78 }, // sits there after the fall

    hold:  { la: -30, lb: 8, ra: -6, rb: -18, rx: 6, ry: -4 },                                          // far wing in front of him, something in it
    lift:  { hr: -3, la: 92, lb: 24, lx: -4, ly: -10, ra: -66, rb: 20, rx: 18, ry: -20 },               // both wings up
    read:  { hr: 9, la: -118, lb: -16, lx: 44, ly: 34, ld: .1, ra: 78, rb: 30, rx: 0, ry: 6 },          // both wings in front of the belly
    knit:  { hr: 10, la: -128, lb: -12, lx: 50, ly: 40, ld: .1, ra: 40, rb: 24, rx: 0, ry: 8 },
    scope: { hr: -2, la: -30, lb: 8, ra: -44, rb: 16, rx: 18, ry: -44 },                                // something at his eye
    think: { hr: -6, la: -40, lb: 8, ra: -74, rb: -58, rx: -2, ry: -14 }                                // far wing at his chin
  };
  const some = (a, b, w) => { const o = { ...a }; for (const q in b) o[q] = mix(a[q], b[q], w); return o; };

  const wave = (p, d = 0) => sin(TAU * (p - d)) + sin(TAU * d);        // starts at 0 like the picture; d = how late it follows
  const swing = (p, d = 0) => (cos(TAU * d) - cos(TAU * (p - d))) / 2; // 0 at phase 0, about 1 at phase .5
  const CYCLE = 837, APART = 30; // the way one run cycle covers while the foot on the ground stays almost still; how far the feet are apart
  /* The way of the near foot: phase, ankle x, height of its lowest point above the ground, direction, view. It lands on the
     heel at .5, stays put while he passes over it, rolls over the toes and leaves the ground at 0. The far foot does the
     same half a cycle later. */
  const PATH = [[0, -180, 0, 108, 1], [.1, -168, 28, 128, 1], [.24, -66, 48, 70, .6], [.38, 72, 40, 0, .1], [.5, 102, 0, -32.5, 0], [.57, 63, 0, -3, 0], [.66, -12, 0, 0, 0], [.75, -87, 0, 0, 0], [.82, -136, 0, 14, .1], [.88, -153, 0, 40, .4], [.94, -164, 0, 74, .75]];
  const foot = p => { // smooth closed curve through PATH
    const n = PATH.length; let i = 0; while (i < n - 1 && PATH[i + 1][0] <= p) i++;
    const key = j => { const q = PATH[(j + n) % n]; return [q[0] + Math.floor(j / n), ...q.slice(1)]; }, a = key(i - 1), b = key(i), c = key(i + 1), d = key(i + 2), h = c[0] - b[0], u = (p - b[0]) / h, u2 = u * u, u3 = u2 * u;
    return [1, 2, 3, 4].map(m => { const s = (c[m] - a[m]) / (c[0] - a[0]) * h, e = (d[m] - b[m]) / (d[0] - b[0]) * h; return (2 * u3 - 3 * u2 + 1) * b[m] + (u3 - 2 * u2 + u) * s + (3 * u2 - 2 * u3) * c[m] + (u3 - u2) * e; }); };
  const SIDE_DOTS = dots(SIDE, 3), PUSH_DOTS = dots(PUSH, 3);
  const under = (deg, view) => { // how far a foot reaches below its ankle
    const c = cos(deg * RAD), s = sin(deg * RAD); let y = 0; for (let i = 0; i < SIDE_DOTS.length; i++) y = max(y, mix(SIDE_DOTS[i][0], PUSH_DOTS[i][0], view) * s + mix(SIDE_DOTS[i][1], PUSH_DOTS[i][1], view) * c); return y; };
  const running = p => {
    const n = foot(p), f = foot((p + .5) % 1), p2 = 2 * p % 1;
    return { ...PIC, bx: 9 * wave(p), by: -14 * wave(p2, .35), br: 7 * wave(p, .02), hr: -4 * wave(p, .07), sr: -2 * wave(p, .06), sy: 4 * wave(p2, .1),
      la: -28 * swing(p, .05) + 6 * wave(p2, .1), lb: 12 * wave(p, .08), ra: 50 * swing(p, .05) - 6 * wave(p2, .1), rb: -12 * wave(p, .08),
      nx: n[0], ny: -max(0, n[1]) - under(n[2], n[3] = clamp(n[3])), na: n[2], np: n[3], fx: f[0] + APART, fy: -max(0, f[1]) - 5 - under(f[2], f[3] = clamp(f[3])), fa: f[2], fp: f[3],
      nh: .71 * n[0] - 14, nv: .092 * n[0] - 107, fh: .71 * (f[0] + APART) - 6, fv: .092 * (f[0] + APART) - 106 };
  };

  const MID = [10, -214], NECK = [56, -440], ARM_L = [-107, -369], ARM_R = [196, -306];
  /* Turns a wing round its shoulder and bends it like a bow: the farther out, the more. ax, ay = direction of the tip. */
  const flex = ([px, py], ax, ay, to, deg, bow, len) => {
    const c = cos(deg * RAD), s = sin(deg * RAD), q = bow * RAD / len;
    return (x, y) => { x -= px; y -= py; let u = x * ax + y * ay, v = y * ax - x * ay; const w = max(u, 0) * q;
      if (w > 1e-4 || w < -1e-4) { u = sin(w) / q - v * sin(w); v = (1 - cos(w)) / q + v * cos(w); }
      x = u * ax - v * ay; y = u * ay + v * ax; return [to[0] + x * c - y * s, to[1] + x * s + y * c]; }; };

  /* the lying outlines in the body's own space, as the sliding pose needs them */
  const lay = pts => turn(pts, MID[0] + SLIDE.bx, -209 * sin(SLIDE.br * RAD), -SLIDE.br).map((v, i) => v + MID[i % 2]), BODY_L = lay(LYING), BELLY_L = lay(LYING_BELLY);
  const WRAP_L = (() => { const p = NECK[0] + SLIDE.sx - MID[0], q = NECK[1] + SLIDE.sy - MID[1], c = cos(SLIDE.br * RAD), s = sin(SLIDE.br * RAD);
    return turn(LYING_WRAP, MID[0] + SLIDE.bx + p * c - q * s, -209 * s + p * s + q * c, -SLIDE.br - SLIDE.sr).map((v, i) => v + NECK[i % 2]); })();
  let lies = -1, rim; const own_ = [...root.children].filter(n => ![back, heldLow, heldHigh, front].includes(n));
  const last = {}, moved = (what, ...v) => { const o = last[what]; last[what] = v; return !o || v.some((x, i) => x !== o[i]); }; // saves the work for parts that stand still
  const pen = { svg, root, show: v => own_.forEach(n => { n.style.display = v ? "" : "none"; }), back, held: heldLow, over: heldHigh, front, poses: Object.keys(POSES), left: [0, 0], right: [0, 0], x: -VB[0] * k, y: -VB[1] * k, w: VB[2] * k, h: VB[3] * k, stride: CYCLE * k };
  pen.draw = ({ dir = 1, run = 0, phase = 0, slide = 0, hop = 0, wave: hi = 0, look = [0, 0], blink = 0, joy = 0, talk = 0, squash = 1, wind = 0, t = 0, aim, move, ...more } = {}) => {
    const p = ((phase % 1) + 1) % 1; run = clamp(run); slide = clamp(slide); hop = clamp(hop); hi = clamp(hi); wind = clamp(wind); blink = clamp(blink);
    const lx = clamp(look[0], -1), ly = clamp(look[1], -1);
    let feet = { ...blend(STAND, running(p), run) }; for (const n in POSES) if (more[n]) feet = some(feet, POSES[n], clamp(more[n]));
    const q = { ...blend(blend(feet, SLIDE, slide), HOP, hop) }; // stand > run > slide > hop > wave
    if (hi) { q.br -= 2 * hi; q.hr += 4 * hi; q.ra = mix(q.ra, -46 + 19 * sin(TAU * p), hi); q.rb = mix(q.rb, 12 + 22 * sin(TAU * (p - .14)), hi); q.rx = mix(q.rx, 28, hi); q.ry = mix(q.ry, -24, hi); }
    if (aim) for (const n in aim) { q[n] += aim[n]; if (n in feet && /^[nf]/.test(n)) feet[n] += aim[n]; }
    if (move) for (const n of ["b", "n", "f"]) { q[n + "x"] += move[0]; q[n + "y"] += move[1]; if (n !== "b") { feet[n + "x"] += move[0]; feet[n + "y"] += move[1]; } }
    set(root, "transform", `scale(${f3(dir / squash)} ${f3(squash)})`);

    /* body: turned round its middle. The middle sinks as he lies down, so that the belly ends up on the ground. */
    const a = q.br * RAD, ca = cos(a), sa = sin(a), bx = MID[0] + q.bx, by = q.by - Math.hypot(185 * ca * q.bh, 209 * sa * q.bw) - 29 * (1 - slide) - 200 * slide * (1 - slide);
    const at = (x, y) => { x = (x - MID[0]) * q.bw; y = (y - MID[1]) * q.bh; return [bx + x * ca - y * sa, by + x * sa + y * ca]; };
    const own = p => { const x = p[0] - bx, y = p[1] - by; return [(x * ca + y * sa) / q.bw + MID[0], (y * ca - x * sa) / q.bh + MID[1]]; }; // back into the body's own space
    const lean = `translate(${f1(bx)} ${f1(by)}) rotate(${f1(q.br)}) scale(${f3(q.bw)} ${f3(q.bh)}) translate(${-MID[0]} ${-MID[1]})`; for (const n of [bodyG, shadeL, shadeR]) set(n, "transform", lean);
    const pose = [bx, by, q.br, q.bw, q.bh, q.bl];
    if (lies !== q.bl) {
      lies = q.bl; const b = BODY.map((v, i) => mix(v, BODY_L[i], lies)), w = WRAP.map((v, i) => mix(v, WRAP_L[i], lies)), n = i => f1(w[i * 6]) + " " + f1(w[i * 6 + 1]); rim = dots(b, 5);
      set(body, "d", curve(b)); set(belly, "d", curve(BELLY.map((v, i) => mix(v, BELLY_L[i], lies)))); set(wrap, "d", curve(w)); set(nape, "d", `M${n(15)}L${n(4)}C${w.slice(26, 32).map(f1).join(" ")}L${n(12)}Z`); }

    /* head and scarf turn round the neck */
    const m = at(NECK[0] + q.sx, NECK[1] + q.sy), sr = q.br + q.sr, neck = (x, y, r) => { const n = at(NECK[0] + x, NECK[1] + y); return `translate(${f1(n[0])} ${f1(n[1])}) rotate(${f1(r)}) translate(${-NECK[0]} ${-NECK[1]})`; };
    const nod = neck(q.hx, q.hy, q.br + q.hr + lx * 1.5 + ly * 2); set(headG, "transform", nod); set(faceG, "transform", nod); const tie = neck(q.sx, q.sy, sr); set(wrap, "transform", tie); set(nape, "transform", tie);

    /* face */
    const shutBy = max(blink, joy); if (moved("eyes", lx, ly, blink, joy)) eyes.forEach(({ e: [cx, cy, rx, ry, dx, dy, pw, ph], white, pupil, lid, lash }, i) => {
      const X = cx + lx * (i && lx > 0 ? 4 : 9), Y = cy + ly * 7, w = rx - lx * (i ? 3 : -1), r = f1(X - w - 1.5), R = f1(X + w + 1.5), y = f1(Y);
      let u = (dx + lx * rx * .22) / (w - pw - 2.5), v = (dy + ly * ry * .28) / (ry - ph - 2.5); const far = max(1, Math.hypot(u, v)); u *= (w - pw - 2.5) / far; v *= (ry - ph - 2.5) / far; // the pupil stays inside the white
      set(white, "cx", f1(X)); set(white, "cy", y); set(white, "rx", f1(w)); set(white, "ry", f1(ry)); set(pupil, "cx", f1(X + u)); set(pupil, "cy", f1(Y + v)); set(pupil, "rx", f1(pw)); set(pupil, "ry", f1(ph));
      const h = (ry + 1.5) * 4 / 3, shut = ry * .62 * (1 - 2.1 * joy), blink = shutBy, up = f1(Y + mix(-h, shut, blink)), low = f1(Y + mix(h, shut, blink)), arc = (a, b, c) => `M${r} ${y}C${r} ${a} ${R} ${a} ${R} ${y}C${R} ${b} ${r} ${b} ${r} ${y}Z`; // both lids close to one curved line
      set(lid, "d", blink > .01 ? arc(f1(Y - h), up) + arc(low, f1(Y + h)) : ""); set(lash, "d", blink > .5 ? `M${f1(X - w * .92)} ${f1(Y + 2)}C${f1(X - w * .55)} ${up} ${f1(X + w * .55)} ${up} ${f1(X + w * .92)} ${f1(Y + 2)}` : ""); set(lash, "stroke-width", f1(clamp((blink - .5) / .4) * 7 * z * z)); });
    const beakAt = `translate(${f1(lx * 12)} ${f1(ly * 9)})`; set(beak, "transform", beakAt + (talk ? ` rotate(${f1(-7 * talk)} 116 -470)` : "")); // the lower half drops, the upper one lifts a little
    if (moved("talk", talk)) { const y = 34 * talk; set(jaw, "d", talk > .02 ? `M118 -470C120 ${f1(-452 + y)} 134 ${f1(-438 + y)} 152 ${f1(-437 + y)}C168 ${f1(-437 + y)} 178 ${f1(-446 + y * .8)} 184 -462Z` : ""); set(mouth, "d", talk > .02 ? `M122 -474C126 ${f1(-462 + y * .8)} 138 ${f1(-456 + y * .8)} 152 ${f1(-456 + y * .8)}C165 ${f1(-456 + y * .8)} 172 ${f1(-460 + y * .7)} 179 -468Z` : ""); }
    set(jaw, "transform", beakAt); set(mouth, "transform", beakAt);

    /* near wing and the shadow under it */
    if (moved("left", ...pose, q.lx, q.ly, q.la, q.lb, q.ld)) {
      const fl = flex(ARM_L, -.888, .46, at(ARM_L[0] + q.lx, ARM_L[1] + q.ly), q.br + q.la, q.lb, 190); set(wingL, "d", curve(WING_L, fl)); pen.left = fl(-268, -276);
      const low = WLOW.map(b => own(fl(b[0], b[1]))), sh = SL.map(b => own(fl(b[0], b[1]))).map((b, i, l) => { const c = low[Math.round(i / (l.length - 1) * (low.length - 1))]; return [mix(c[0], b[0], q.ld), mix(c[1], b[1], q.ld)]; });
      const cut = P => { for (let i = 1; i < P.length; i++) for (let j = 1; j < rim.length; j++) { const c = cross(P[i - 1], P[i], rim[j - 1], rim[j]); if (c) return { i, j, p: [mix(P[i - 1][0], P[i][0], c[0]), mix(P[i - 1][1], P[i][1], c[0])] }; } return null; }; // where a line leaves the body
      const c1 = cut(sh), c2 = cut(low); let D = [];
      if (inside(sh[0], rim)) D = !c1 ? [...sh, ...low.reverse()] : [...sh.slice(0, c1.i), c1.p, ...(!c2 ? [] : c2.j >= c1.j ? rim.slice(c1.j, c2.j + 1) : rim.slice(c2.j, c1.j).reverse()), low[c2 ? max(0, c2.i - 2) : 6]];
      set(shadeL, "d", poly(D)); }

    /* far wing, dark where it is close to the body: the part of its outline inside DIM, closed along DIM */
    if (moved("right", ...pose, q.rx, q.ry, q.ra, q.rb)) {
      const fr = flex(ARM_R, .97, -.243, at(ARM_R[0] + q.rx, ARM_R[1] + q.ry), q.br + q.ra, q.rb, 160), W = WR.map(b => own(fr(b[0], b[1]))), nW = W.length, nD = DIM.length; set(wingR, "d", curve(WING_R, fr)); pen.right = fr(336, -338);
      const io = W.map(b => inside(b, DIM)), next = i => (i + 1) % nW, leaves = io.findIndex((v, i) => v && !io[next(i)]), enters = io.findIndex((v, i) => !v && io[next(i)]); let D = [];
      if (leaves < 0) D = io[0] ? W : []; else {
        const hit = i => { for (let j = 0; j < nD; j++) { const c = cross(W[i], W[next(i)], DIM[j], DIM[(j + 1) % nD]); if (c) return [j, mix(W[i][0], W[next(i)][0], c[0]), mix(W[i][1], W[next(i)][1], c[0])]; } return [0, ...W[i]]; }, A = hit(enters), B = hit(leaves);
        D.push(A.slice(1)); for (let i = next(enters); ; i = next(i)) { D.push(W[i]); if (i === leaves) break; } D.push(B.slice(1));
        const up = (A[0] - B[0] + nD) % nD, down = nD - up; for (let j = 1; j <= min(up, down); j++) D.push(DIM[up <= down ? (B[0] + j) % nD : (B[0] - j + 1 + nD) % nD]); }
      set(shadeR, "d", poly(D)); }

    /* feet */
    const leg = (node, w) => { // w = n or f
      let P = [feet[w + "x"], feet[w + "y"]], g = feet[w + "a"]; for (const [s, v] of [[SLIDE, slide], [HOP, hop]]) if (v) { const b = at(s[w + "x"], s[w + "y"]); P = [mix(P[0], b[0], v), mix(P[1], b[1], v)]; g = mix(g, s[w + "a"] + q.br, v); }
      const c = cos(g * RAD), s = sin(g * RAD), v = q[w + "p"]; if (slide || hop) P[1] = min(P[1], -under(g, v)); const F = PUSH.map((b, i) => mix(SIDE[i], b, v)), h1 = at(q[w + "h"] + 24, q[w + "v"]), h2 = at(q[w + "h"] - 24, q[w + "v"]);
      const to = (x, y) => [P[0] + x * c - y * s, P[1] + x * s + y * c], n = F.length, grow = (i, j) => { const l = 34 / Math.hypot(F[i] - F[j], F[i + 1] - F[j + 1]); return pt(to(F[i] + (F[i] - F[j]) * l, F[i + 1] + (F[i + 1] - F[j + 1]) * l)); }; // the leg goes on in the direction the foot ends in
      set(node, "d", curve(F, to).slice(0, -1) + `C${grow(n - 2, n - 4)} ${pt(h1)} ${pt(h1)}L${pt(h2)}C${pt(h2)} ${grow(0, 2)} ${pt(to(F[0], F[1]))}Z`); };
    leg(footL, "n"); leg(footR, "f");

    /* The scarf's end: eight links, each with its own direction (0 = straight back, 90 = up, -90 = down). */
    const c = cos(sr * RAD), s = sin(sr * RAD), dir8 = [], A = [], B = [], FLY = [-.6, 9.8, 24.8, 35.1, 29.6, 18.2, 5.8, 1];
    for (let i = 0; i < 8; i++) { const w = TAU * (i - 3.1) / 7.6, fly = FLY[i] + q.e + 18 * (.35 + .65 * min(1, i / 3)) * (cos(w - TAU * 1.5 * t) - cos(w)); dir8.push(mix(-88 + 3 * sin(t * 1.7 - i * .5) + i * 1.4, fly, wind)); }
    const drop = clamp(-dir8[0] / 88), rx = mix(-128, -92, drop) + 16 * q.bl - NECK[0], ry = mix(-450.2, -424, drop) + 30 * q.bl - NECK[1]; // it starts hidden under the scarf
    let X = m[0] + rx * c - ry * s, Y = m[1] + rx * s + ry * c;
    for (let i = 0; i <= 8; i++) { const h = (dir8[max(0, i - 1)] + dir8[min(7, i)]) / 2 * RAD, dx = cos(h), dy = sin(h), w = i < 4 ? mix(34.9, 39.8, i / 4) : mix(39.8, 37.8, (i - 4) / 4), l = i === 8 ? 20.5 - .5 * max(0, dir8[7] - q.e - 6) * wind : 0;
      A.push([X + dy * w + dx * l, Y - dx * w + dy * l]); B.push([X - dy * w - dx * l, Y + dx * w - dy * l]); if (i < 8) { X -= 28.4 * cos(dir8[i] * RAD); Y -= 28.4 * sin(dir8[i] * RAD); } }
    const ctl = (P, i) => { const a = P[max(i - 1, 0)], b = P[i], c = P[i + 1], d = P[min(i + 2, 8)]; return [...b, b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, ...c]; };
    const go = (P, i) => { const c = ctl(P, i); return "C" + c.slice(2).map(f1).join(" "); }, back8 = (P, i) => { const c = ctl(P, i); return "C" + [c[4], c[5], c[2], c[3], c[0], c[1]].map(f1).join(" "); };
    let d = "M" + pt(A[1]); for (let i = 1; i < 8; i++) d += go(A, i); d += "L" + pt(B[8]); for (let i = 7; i > 1; i--) d += back8(B, i);
    const cutAt = (P, i, u) => { const c = ctl(P, i), l = (k, m) => [mix(c[k], c[m], u), mix(c[k + 1], c[m + 1], u)], a = l(0, 2), b = l(2, 4), e = l(4, 6), n = [mix(a[0], b[0], u), mix(a[1], b[1], u)], o = [mix(b[0], e[0], u), mix(b[1], e[1], u)]; return [a, n, [mix(n[0], o[0], u), mix(n[1], o[1], u)]]; }; // the first part of a link's curve
    const [a1, a2, pa] = cutAt(A, 1, .35), [b1, b2, pb] = cutAt(B, 2, .15), mx = (pa[0] + pb[0]) / 2 + (pb[1] - pa[1]) * .14, my = (pa[1] + pb[1]) / 2 - (pb[0] - pa[0]) * .14;
    set(end, "d", d + "Z"); set(fold, "d", "M" + pt(A[0]) + go(A, 0) + `C${pt(a1)} ${pt(a2)} ${pt(pa)}Q${f1(mx)} ${f1(my)} ${pt(pb)}C${pt(b2)} ${pt(b1)} ${pt(B[2])}` + back8(B, 1) + back8(B, 0) + "Z");
    return pen;
  };
  return pen;
}
