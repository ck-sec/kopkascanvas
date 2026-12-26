/* A small WebGL2 renderer without any library. Everything solid is an instance of three rounded shapes: box, cylinder, ring. */
export const BOX = 0, MID = 1, LOW = 2, CYL = 3, RING = 4;
const SOLID = 24, FX = 12, PIC = 24;

/* ---------- 3x4 matrices, row by row ---------- */
export const ident = () => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]);
/* o = p * move(x,y,z) * turnY * turnX * turnZ * scale */
export function place(o, p, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
  const cx = Math.cos(rx), nx = Math.sin(rx), cy = Math.cos(ry), ny = Math.sin(ry), cz = Math.cos(rz), nz = Math.sin(rz);
  const a = (cy * cz + ny * nx * nz) * sx, b = (ny * nx * cz - cy * nz) * sy, c = ny * cx * sz;
  const d = cx * nz * sx, e = cx * cz * sy, f = -nx * sz;
  const g = (cy * nx * nz - ny * cz) * sx, h = (ny * nz + cy * nx * cz) * sy, i = cy * cx * sz;
  for (let r = 0; r < 12; r += 4) {
    const u = p[r], v = p[r + 1], w = p[r + 2];
    o[r + 3] = u * x + v * y + w * z + p[r + 3]; o[r] = u * a + v * d + w * g; o[r + 1] = u * b + v * e + w * h; o[r + 2] = u * c + v * f + w * i;
  }
  return o;
}
export function point(m, x, y, z, o) { o[0] = m[0] * x + m[1] * y + m[2] * z + m[3]; o[1] = m[4] * x + m[5] * y + m[6] * z + m[7]; o[2] = m[8] * x + m[9] * y + m[10] * z + m[11]; return o; }
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
function mul4(a, b) { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; }
function look(eye, at, up = [0, 1, 0]) { const z = unit([eye[0] - at[0], eye[1] - at[1], eye[2] - at[2]]), x = unit(cross(up, z)), y = cross(z, x), d = v => -(v[0] * eye[0] + v[1] * eye[1] + v[2] * eye[2]); return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, d(x), d(y), d(z), 1]); }
function persp(tan, aspect, n, f) { return new Float32Array([1 / (tan * aspect), 0, 0, 0, 0, 1 / tan, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]); }
function ortho(w, h, n, f) { return new Float32Array([1 / w, 0, 0, 0, 0, 1 / h, 0, 0, 0, 0, 2 / (n - f), 0, 0, 0, (f + n) / (n - f), 1]); }

/* '#rrggbb' to linear light, because the shading is done in linear light */
const memo = {};
export const rgb = h => memo[h] || (memo[h] = [0, 1, 2].map(i => Math.pow(parseInt(h.length < 6 ? h[i + 1] + h[i + 1] : h.slice(i * 2 + 1, i * 2 + 3), 16) / 255, 2.2)));

/* ---------- shapes ---------- */
function boxMesh(n) {
  const v = [], ix = [], ax = [[0, 1, 2], [1, 2, 0], [2, 0, 1]];
  for (const [a, b, c] of ax) for (const s of [1, -1]) {
    const o = v.length / 4;
    for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) {
      const p = [0, 0, 0]; p[a] = s; p[b] = Math.tan((i / n - .5) * Math.PI / 2); p[c] = Math.tan((j / n - .5) * Math.PI / 2) * s;
      const u = unit(p); v.push(u[0], u[1], u[2], 0);
    }
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const q = o + i * (n + 1) + j; ix.push(q, q + n + 1, q + 1, q + 1, q + n + 1, q + n + 2); }
  }
  return { v, ix };
}
/* a plain box with sharp edges for things far away; the fourth number says which way a side faces */
function plainBox() {
  const v = [], ix = []; for (let a = 0; a < 3; a++) for (const s of [1, -1]) { const o = v.length / 4; for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const p = [0, 0, 0]; p[a] = s; p[(a + 1) % 3] = i * s; p[(a + 2) % 3] = j; v.push(...p, a + 1); } ix.push(o, o + 1, o + 2, o, o + 2, o + 3); }
  return { v, ix };
}
function cylMesh(n) {
  const v = [], ix = [], arc = [[-1, -Math.PI / 2], [0, -Math.PI / 2], [0, -Math.PI / 4], [0, 0], [1, 0], [1, Math.PI / 4], [1, Math.PI / 2], [2, Math.PI / 2]], k = arc.length;
  for (let i = 0; i <= n; i++) for (const [s, p] of arc) v.push(Math.cos(i / n * Math.PI * 2), Math.sin(i / n * Math.PI * 2), s, p);
  for (let i = 0; i < n; i++) for (let j = 0; j < k - 1; j++) { const q = i * k + j; ix.push(q, q + 1, q + k, q + 1, q + k + 1, q + k); }
  return { v, ix };
}
function ringMesh(n, m) {
  const v = [], ix = [];
  for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) v.push(Math.cos(i / n * Math.PI * 2), Math.sin(i / n * Math.PI * 2), Math.cos(j / m * Math.PI * 2), Math.sin(j / m * Math.PI * 2));
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const q = i * (m + 1) + j; ix.push(q, q + m + 1, q + 1, q + 1, q + m + 1, q + m + 2); }
  return { v, ix };
}
function gridMesh(n) {
  const v = [], ix = [];
  for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) v.push(i / n, j / n, 0, 0);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const q = i * (n + 1) + j; ix.push(q, q + n + 1, q + 1, q + 1, q + n + 1, q + n + 2); }
  return { v, ix };
}

/* ---------- shaders ---------- */
const HEAD = `#version 300 es
precision highp float; precision highp int; precision highp sampler2DShadow;
`;
/* the world can bend away in front of you, so a long street curves over a hill */
const BEND = `uniform vec3 uBend; vec4 bent(vec3 w) { float d = max(0., uBend.z - w.z); w.xy += uBend.xy * d * d; return uVP * vec4(w, 1.); }
`;
const SHAPE_V = HEAD + `
layout(location=0) in vec4 a; layout(location=1) in vec4 m0; layout(location=2) in vec4 m1; layout(location=3) in vec4 m2;
layout(location=4) in vec4 P; layout(location=5) in vec4 C; layout(location=6) in vec4 E;
uniform mat4 uVP; uniform int uKind; uniform float uMirror, uTime, uCheer; uniform vec3 uMove;
` + BEND + `out vec3 vP; out vec3 vN; flat out vec4 vC; flat out vec4 vE;
void main() {
  vec3 q, n;
  if (uKind < 3 && a.w > .5) { q = a.xyz * P.xyz; n = vec3(equal(vec3(1., 2., 3.), vec3(a.w))) * a.xyz; }
  else if (uKind < 3) { float r = min(P.w, min(P.x, min(P.y, P.z))); n = a.xyz; q = sign(n) * (P.xyz - r) + n * r; }
  else if (uKind == 3) {
    float top = step(.5, a.z), R = mix(P.x, P.y, top), c = min(P.w, min(R, P.z)), on = step(-.5, a.z) * step(a.z, 1.5);
    float s = a.w + atan((P.x - P.y) / (2. * P.z)) * (1. - abs(a.w) / 1.5708);
    q = vec3(a.x, 0., a.y) * on * (R - c + c * cos(a.w)); q.y = (top * 2. - 1.) * (P.z - c) + c * sin(a.w); n = vec3(a.x * cos(s), sin(s), a.y * cos(s));
  } else { q = vec3(a.xy * (P.x + P.y * a.z), P.y * a.w); n = vec3(a.xy * a.z, a.w); }
  vec4 h = vec4(q, 1.); vec3 w = vec3(dot(m0, h), dot(m1, h), dot(m2, h));
  vec3 c0 = vec3(m0.x, m1.x, m2.x), c1 = vec3(m0.y, m1.y, m2.y), c2 = vec3(m0.z, m1.z, m2.z);
  vN = c0 * n.x / dot(c0, c0) + c1 * n.y / dot(c1, c1) + c2 * n.z / dot(c2, c2);
  if (E.w > 0.) w.y += abs(sin(uTime * E.w + E.z)) * uCheer;
  else if (E.w < 0.) w.x += sin(uTime * -E.w + E.z + w.z * .35) * .045 * max(0., w.y);
  w += uMove; w.y *= uMirror; vN.y *= uMirror; vP = w; vC = C; vE = E;
  gl_Position = bent(w);
}`;
const LIGHT = `
uniform vec3 uCam, uL, uSun, uSky, uGnd, uRim, uFog; uniform vec2 uFogZ; uniform sampler2DShadow uShadow; uniform mat4 uLVP; uniform float uExp, uTexel; uniform vec4 uLamp; uniform vec3 uLampC;
vec3 glow(vec3 p, vec3 n) { vec3 d = uLamp.xyz - p; float q = dot(d, d); return uLampC * (max(0., dot(n, d) / sqrt(q + .01)) * .75 + .25) * uLamp.w / (1. + q * .3); }
float shade(vec3 p, vec3 n) {
  vec4 q = uLVP * vec4(p + n * .035, 1.); vec3 c = q.xyz * .5 + .5; if (c.x < .01 || c.x > .99 || c.y < .01 || c.y > .99 || c.z > 1.) return 1.;
  float s = 0., t = uTexel; c.z -= .0012;
  s += texture(uShadow, c) * 2.;
  s += texture(uShadow, c + vec3(t, t * .4, 0.)); s += texture(uShadow, c + vec3(-t * .4, t, 0.)); s += texture(uShadow, c + vec3(-t, -t * .4, 0.)); s += texture(uShadow, c + vec3(t * .4, -t, 0.));
  return s / 6.;
}
vec3 film(vec3 x) { x *= uExp; x = (x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14); return pow(clamp(x, 0., 1.), vec3(1. / 2.2)); }
`;
const SHAPE_F = HEAD + `
in vec3 vP; in vec3 vN; flat in vec4 vC; flat in vec4 vE; out vec4 o;
` + LIGHT + `
void main() {
  vec3 n = normalize(vN), v = normalize(uCam - vP), base = vC.rgb; float gloss = vC.a;
  float nl = dot(n, uL), wrap = clamp((nl + .3) / 1.3, 0., 1.), lit = mix(1., shade(vP, n), smoothstep(-.1, .25, nl));
  vec3 amb = mix(uGnd, uSky, n.y * .5 + .5) * mix(.62, 1., smoothstep(-.05, .55, vP.y));
  vec3 col = base * (amb + uSun * wrap * wrap * mix(.12, 1., lit) + glow(vP, n));
  col += base * vE.y * vec3(.5, .13, .07) * (1. - abs(nl)) * .8;
  vec3 h = normalize(v + uL); float nv = max(0., dot(n, v)), sp = pow(max(0., dot(n, h)), mix(14., 220., gloss));
  col += uSun * sp * gloss * gloss * .9 * lit;
  vec3 r = reflect(-v, n); float box = smoothstep(.35, .95, r.y) * smoothstep(1.4, .2, abs(r.x));
  col += uSky * box * gloss * .55;
  float f = pow(1. - nv, 3.); col += uRim * f * (.35 + .65 * smoothstep(-.4, .6, n.y)) * (.25 + gloss * .5) ;
  col = mix(col, base * 1.6 + .25, vE.x);
  col = mix(col, uFog, smoothstep(uFogZ.x, uFogZ.y, distance(uCam, vP)));
  o = vec4(film(col), 1.);
}`;
const DEPTH_F = HEAD + `void main() {}`;
const FLOOR_V = HEAD + `layout(location=0) in vec4 a; uniform mat4 uVP; out vec3 vP; void main() { vP = vec3(mix(-16., 16., a.x), 0., mix(-16., 12., a.y)); gl_Position = uVP * vec4(vP, 1.); }`;
const FLOOR_F = HEAD + `
in vec3 vP; out vec4 o; uniform float uTime, uGlow;
` + LIGHT + `
float line(float d, float w) { float f = fwidth(d); return 1. - smoothstep(w - f, w + f, abs(d)); }
float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
void main() {
  vec2 p = vP.xz; float W = 3.35, N = 4.75, F = -5.1;
  float inside = step(abs(p.x), W) * step(F, p.y) * step(p.y, N);
  vec3 deck = vec3(.022, .028, .14), court = vec3(.02, .105, .56);
  float far = step(p.y, 0.); court = mix(court, vec3(.024, .085, .47), far);
  float neutral = smoothstep(.62, .6, abs(p.y)); court = mix(court, vec3(.05, .2, .74), neutral * .7);
  vec3 c = mix(deck, court, inside);
  float bx = max(abs(p.x) - W, max(p.y - N, F - p.y)), white = line(bx, .05);
  white = max(white, line(p.y, .045) * step(abs(p.x), W)); white = max(white, (line(abs(p.y) - .62, .022)) * step(abs(p.x), W) * .75);
  c = mix(c, vec3(.92, .95, 1.), white);
  c *= .96 + .08 * hash(floor(p * 90.));
  vec3 n = vec3(0., 1., 0.), v = normalize(uCam - vP); float lit = shade(vP, n);
  vec3 col = c * (uSky * .95 + uSun * .82 * mix(.2, 1., lit));
  vec2 s = p - vec2(uCam.x * .4, -1.2); col += vec3(.5, .62, 1.) * exp(-dot(s * vec2(.32, .3), s * vec2(.32, .3))) * .07;
  float edge = smoothstep(9.5, 3.4, length(p * vec2(1., .78) - vec2(0., -.2))); col *= mix(.42, 1., edge);
  col = mix(col, uFog, smoothstep(uFogZ.x, uFogZ.y, distance(uCam, vP)));
  float fr = pow(1. - max(0., v.y), 2.4);
  o = vec4(film(col), 1. - clamp(.05 + fr * .42, 0., .3));
}`;
const NOISE = `
float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y); }
`;
/* outdoors: a painted ground. Where the painting is transparent there is water. */
const LAND_V = HEAD + `layout(location=0) in vec4 a; uniform mat4 uVP; uniform vec2 uMid; out vec3 vP; ` + BEND + `void main() { vP = vec3(uMid.x + (a.x * 2. - 1.) * 90., 0., uMid.y + (a.y * 2. - 1.) * 90.); gl_Position = bent(vP); }`;
const LAND_F = HEAD + `
in vec3 vP; out vec4 o; uniform sampler2D uGround; uniform vec4 uBox; uniform float uTime, uDetail, uFoam; uniform vec3 uTop, uHor, uDeep;
` + LIGHT + NOISE + `
void main() {
  vec2 p = vP.xz; vec4 t = texture(uGround, (p - uBox.xy) / uBox.zw + .5); float a = t.a, far = distance(uCam, vP), lit = shade(vP, vec3(0., 1., 0.));
  vec3 c = pow(t.rgb / max(a, .02), vec3(2.2)), v = normalize(uCam - vP); float near = smoothstep(30., 9., far);
  c *= 1. + uDetail * ((noise(p * 1.3) - .5) * .22 + (noise(p * 6.) - .5) * .2 * near + (hash(floor(p * 46.)) - .5) * .13 * near);
  vec3 up = vec3(0., 1., 0.), col = c * (uSky * .95 + uSun * .85 * mix(.16, 1., lit) + glow(vP, up));
  float wet = smoothstep(.56, .46, a);
  if (wet > 0.) {
    float w1 = noise(p * 2.2 + vec2(uTime * .35, uTime * .2)), w2 = noise(p * vec2(2.4, 4.6) - vec2(uTime * .3, -uTime * .45)); float calm = mix(.42, .05, smoothstep(9., 46., far)); vec3 n = normalize(vec3((w1 - .5) * calm, 1., (w2 - .5) * calm)), q = reflect(-v, n);
    float fr = pow(1. - max(0., dot(n, v)), 3.); vec3 wc = uDeep * (.75 + .5 * a + .35 * w1 * w2) * (uSky + uSun * .55 * mix(.35, 1., lit));
    wc = mix(wc, mix(uHor, uTop, smoothstep(0., .6, q.y)), .16 + fr * .55); wc += uSun * pow(max(0., dot(n, normalize(v + uL))), 160.) * 1.4;
    wc = mix(wc, vec3(.95, 1., 1.) * (uSky + uSun * .5), smoothstep(.3, .44, a + (w1 - .5) * .16) * .75 * uFoam); col = mix(col, wc, wet);
  }
  col = mix(col, uFog, smoothstep(uFogZ.x, uFogZ.y, far)); o = vec4(film(col), 1.);
}`;
const SKY_V = HEAD + `layout(location=0) in vec4 a; uniform vec3 uF, uR, uU; out vec3 vD; void main() { vec2 q = a.xy * 2. - 1.; vD = uF + uR * q.x + uU * q.y; gl_Position = vec4(q, .99999, 1.); }`;
const SKY_F = HEAD + `
in vec3 vD; out vec4 o; uniform vec3 uTop, uHor; uniform float uStars, uClouds, uTime;
` + LIGHT + NOISE + `
void main() {
  vec3 d = normalize(vD); float h = d.y; vec3 c = mix(uHor, uTop, smoothstep(0., .5, h)); float s = max(0., dot(d, uL));
  c += uSun * (pow(s, 7.) * .12 + pow(s, 420.) * 1.6);
  if (h > 0. && uClouds > 0.) { vec2 q = d.xz / (h + .16) * 1.1 + uTime * .012; float k = noise(q * 1.6) * .6 + noise(q * 3.4) * .3 + noise(q * 7.) * .12; c = mix(c, vec3(1.) * (uSky * .7 + uSun * .5), smoothstep(.52, .7, k) * uClouds * smoothstep(.02, .22, h)); }
  if (uStars > 0.) { vec2 g = vec2(atan(d.x, -d.z) * 24., h * 34.), i = floor(g), f = fract(g) - .5 - (vec2(hash(i + 7.), hash(i + 3.)) - .5) * .7; float r = hash(i); c += uStars * smoothstep(.1, .0, length(f)) * step(.62, r) * (.55 + .45 * sin(uTime * 1.7 + r * 60.)) * smoothstep(-.02, .15, h); }
  o = vec4(film(c) + (hash(gl_FragCoord.xy) - .5) / 200., 1.);
}`;
/* the finished picture: soft at the top and bottom like a photo of a model, a little glow, and a round curtain between scenes */
const FULL_V = HEAD + `layout(location=0) in vec4 a; out vec2 vU; void main() { vU = a.xy; gl_Position = vec4(a.xy * 2. - 1., 0., 1.); }`;
const BLUR_F = HEAD + `in vec2 vU; out vec4 o; uniform sampler2D uA; uniform vec2 uStep; void main() { vec3 c = texture(uA, vU).rgb * .227; c += (texture(uA, vU + uStep * 1.385).rgb + texture(uA, vU - uStep * 1.385).rgb) * .316; c += (texture(uA, vU + uStep * 3.231).rgb + texture(uA, vU - uStep * 3.231).rgb) * .0703; o = vec4(c, 1.); }`;
const LAST_F = HEAD + `
in vec2 vU; out vec4 o; uniform sampler2D uA, uB; uniform vec4 uLook, uIris; uniform vec3 uTint; uniform float uAsp;
void main() {
  vec3 a = texture(uA, vU).rgb, b = texture(uB, vU).rgb; float m = smoothstep(.12, .52, abs(vU.y - uLook.x)) * uLook.y; vec3 c = mix(a, b, m);
  c += max(b - .66, 0.) * uLook.z; float l = dot(c, vec3(.3, .59, .11)); c = mix(vec3(l), c, 1.1); vec2 q = vU - .5; c *= 1. - dot(q, q) * uLook.w;
  float d = length((vU - uIris.xy) * vec2(uAsp, 1.)); c = mix(c, uTint, smoothstep(uIris.z, uIris.z + .006, d)); c = mix(c, uTint, uIris.w); o = vec4(c, 1.);
}`;
const FX_V = HEAD + `
layout(location=0) in vec4 a; layout(location=1) in vec4 A; layout(location=2) in vec4 B; layout(location=3) in vec4 K;
uniform mat4 uVP; uniform vec3 uRight, uUp; uniform float uFloor; out vec2 vU; flat out vec4 vK; flat out vec2 vT;
` + BEND + `void main() {
  float kind = B.x; vU = a.xy * 2. - 1.; vK = K; vT = vec2(kind, B.w); vec2 q = vU * vec2(A.w * B.z, A.w); float s = sin(B.y), c = cos(B.y); q = mat2(c, s, -s, c) * q;
  vec3 w = kind >= 10. ? A.xyz + vec3(q.x, 0., -q.y) : A.xyz + uRight * q.x + uUp * q.y;
  gl_Position = (kind >= 10.) == (uFloor > .5) ? bent(w) : vec4(2., 2., 2., 1.);
  vK.a *= smoothstep(.7, 2.6, gl_Position.w);
}`;
const FX_F = HEAD + `
in vec2 vU; flat in vec4 vK; flat in vec2 vT; out vec4 o;
void main() {
  float r = length(vU), k = mod(vT.x, 10.), f = fwidth(r), a = 0.; vec3 c = vK.rgb; float add = 0.;
  if (k < .5) { a = pow(max(0., 1. - r), 2.); add = 1.; }
  else if (k < 1.5) { float w = vT.y; a = smoothstep(1., 1. - f * 1.5, r) * smoothstep(1. - w - f * 1.5, 1. - w, r); }
  else if (k < 2.5) a = smoothstep(1., 1. - f * 1.5, r);
  else if (k < 3.5) { vec2 u = abs(vU); a = smoothstep(.16, .0, u.x * u.y * 2.2 + r * .1) * smoothstep(1., .5, r); add = .6; }
  else if (k < 4.5) a = 1.;
  else if (k < 5.5) a = pow(max(0., 1. - r), 1.6);
  else if (k > 6.5) { vec2 u = vU; float w = .2 + .08 * u.y, b = max(abs(u.x) - w, abs(u.y - .32) - .5), d = length(u - vec2(0., -.68)) - .24, s = min(b, d); c = mix(vec3(.01, .01, .05), c, smoothstep(.0, -.05, s)); a = smoothstep(.13, .09, s); }
  else { vec2 u = vec2(abs(vU.x), vU.y); float d = u.y + u.x * .9; a = smoothstep(.62, .58, d) * smoothstep(-.02, .02, d - .08) * step(-.9, vU.y); }
  a *= vK.a; o = vec4(c * a, a * (1. - add));
}`;
const PIC_V = HEAD + `
layout(location=0) in vec4 a; layout(location=1) in vec4 m0; layout(location=2) in vec4 m1; layout(location=3) in vec4 m2; layout(location=4) in vec4 P; layout(location=5) in vec4 S; layout(location=6) in vec4 U;
uniform mat4 uVP; uniform float uMirror; uniform vec3 uMove; out vec2 vU; out vec3 vP; out vec3 vN; flat out float vG;
` + BEND + `void main() {
  vec2 q = (a.xy - .5) * S.xy; vec3 n = vec3(0., 0., 1.); float z = 0.;
  if (P.w > 0.) { vec2 d = max(abs(q) - (P.xy - P.w), 0.); float k = sqrt(max(0., P.w * P.w - dot(d, d))); z = P.z - P.w + k + .006; n = normalize(vec3(sign(q) * d, k)); }
  vec4 h = vec4(q, z, 1.); vec3 w = vec3(dot(m0, h), dot(m1, h), dot(m2, h)); vN = vec3(dot(m0.xyz, n), dot(m1.xyz, n), dot(m2.xyz, n)); w += uMove; w.y *= uMirror; vN.y *= uMirror;
  vU = mix(U.xy, U.zw, vec2(a.x, 1. - a.y)); vP = w; vG = S.z; gl_Position = bent(w);
}`;
const PIC_F = HEAD + `
in vec2 vU; in vec3 vP; in vec3 vN; flat in float vG; uniform sampler2D uPic; out vec4 o;
` + LIGHT + `
void main() {
  vec4 t = texture(uPic, vU); if (t.a < .02) discard; vec3 b = pow(t.rgb / max(t.a, .001), vec3(2.2)); vec3 n = normalize(vN); float nl = max(0., dot(n, uL));
  vec3 lit = b * (mix(uGnd, uSky, n.y * .5 + .5) + uSun * nl * shade(vP, n)); vec3 col = mix(lit, b * 1.5, vG);
  col = mix(col, uFog, smoothstep(uFogZ.x, uFogZ.y, distance(uCam, vP)) * .6); o = vec4(film(col), 1.) * t.a;
}`;

export function createGL(canvas) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, depth: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  const program = (v, f) => {
    const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); }
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p));
    const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0; for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); }
    return { p, u };
  };
  const pShape = program(SHAPE_V, SHAPE_F), pDepth = program(SHAPE_V, DEPTH_F), pFloor = program(FLOOR_V, FLOOR_F), pFx = program(FX_V, FX_F), pPic = program(PIC_V, PIC_F), pLand = program(LAND_V, LAND_F), pSky = program(SKY_V, SKY_F), pBlur = program(FULL_V, BLUR_F), pLast = program(FULL_V, LAST_F);
  const upload = m => { const v = gl.createBuffer(), i = gl.createBuffer(); gl.bindVertexArray(null); gl.bindBuffer(gl.ARRAY_BUFFER, v); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(m.v), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, i); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(m.ix), gl.STATIC_DRAW); return { v, i, n: m.ix.length }; };
  const mesh = [boxMesh(9), boxMesh(5), boxMesh(3), cylMesh(22), ringMesh(28, 10)].map(upload), quad = upload(gridMesh(1)), grid = upload(gridMesh(8)), carpet = upload(gridMesh(44)), plain = upload(plainBox());

  function batch(geo, floats, cap) {
    const b = { geo, floats, data: new Float32Array(floats * cap), n: 0, cap, buf: gl.createBuffer(), vao: gl.createVertexArray(), dirty: true };
    gl.bindBuffer(gl.ARRAY_BUFFER, b.buf); gl.bufferData(gl.ARRAY_BUFFER, b.data.byteLength, gl.DYNAMIC_DRAW); wire(b); return b;
  }
  /* connects a shape with the list of where and how often it is drawn */
  function wire(b) {
    gl.bindVertexArray(b.vao); gl.bindBuffer(gl.ARRAY_BUFFER, b.geo.v); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, b.buf);
    for (let i = 0; i < b.floats / 4; i++) { gl.enableVertexAttribArray(1 + i); gl.vertexAttribPointer(1 + i, 4, gl.FLOAT, false, b.floats * 4, i * 16); gl.vertexAttribDivisor(1 + i, 1); }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b.geo.i); gl.bindVertexArray(null);
  }
  const send = b => { if (!b.dirty || !b.n) return; gl.bindBuffer(gl.ARRAY_BUFFER, b.buf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, b.data, 0, b.n * b.floats); b.dirty = false; };
  const draw = b => { if (!b.n) return; gl.bindVertexArray(b.vao); gl.drawElementsInstanced(gl.TRIANGLES, b.geo.n, gl.UNSIGNED_SHORT, 0, b.n); };
  const CAP = [220, 420, 900, 90, 60], live = mesh.map((g, i) => batch(g, SOLID, CAP[i])), still = mesh.map((g, i) => batch(g, SOLID, [500, 900, 3600, 1100, 60][i]));
  const fx = batch(quad, FX, 700), pics = batch(grid, PIC, 40), picsStill = batch(grid, PIC, 60);

  const S = 2048, depth = gl.createTexture(), fbo = gl.createFramebuffer(), pic = gl.createTexture(), land = gl.createTexture();
  const wrap = f => { for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, f); };
  gl.bindTexture(gl.TEXTURE_2D, depth); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, S, S); wrap(gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depth, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.bindTexture(gl.TEXTURE_2D, land); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([90, 140, 60, 255]));

  /* the pictures the frame is put together in: a smooth one with soft edges, a sharp copy, and two small blurred ones */
  let T = null; const samples = Math.min(4, gl.getParameter(gl.MAX_SAMPLES) || 4);
  function targets(w, h) {
    if (T && T.w === w && T.h === h) return T; if (T) { for (const f of T.f) gl.deleteFramebuffer(f); for (const t of T.t) gl.deleteTexture(t); for (const b of T.r) gl.deleteRenderbuffer(b); }
    T = { w, h, bw: Math.max(2, w >> 1), bh: Math.max(2, h >> 1), f: [0, 1, 2, 3].map(() => gl.createFramebuffer()), t: [0, 1, 2].map(() => gl.createTexture()), r: [gl.createRenderbuffer(), gl.createRenderbuffer()] };
    [[gl.RGBA8, gl.COLOR_ATTACHMENT0], [gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT]].forEach(([f, at], i) => { gl.bindRenderbuffer(gl.RENDERBUFFER, T.r[i]); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, f, w, h); gl.bindFramebuffer(gl.FRAMEBUFFER, T.f[0]); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, at, gl.RENDERBUFFER, T.r[i]); });
    [[w, h], [T.bw, T.bh], [T.bw, T.bh]].forEach(([a, b], i) => { gl.bindTexture(gl.TEXTURE_2D, T.t[i]); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, a, b); wrap(gl.LINEAR); gl.bindFramebuffer(gl.FRAMEBUFFER, T.f[i + 1]); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, T.t[i], 0); });
    return T;
  }

  const G = {
    gl, live, still, stillPics: picsStill, time: 0, cheer: .04,
    env: null, look: { focus: .5, blur: 0, bloom: .3, vig: .35 }, iris: [.5, .5, 3, 0], tint: [.02, .025, .09], box: [0, 0, 24, 24], mid: null, bend: [0, 0, 0], sets: [],
    cam: { eye: [0, 8.6, 12.5], at: [0, .2, -1], tan: .3, roll: 0 },
    /* add one solid shape: kind, matrix, half sizes and corner, colour, gloss, white flash, skin */
    add(k, m, x, y, z, r, c, gloss = .3, flash = 0, skin = 0, still = false, ph = 0, sp = 0) {
      const b = (still ? G.still : live)[k]; if (b.n >= b.cap) return; const d = b.data, o = b.n++ * SOLID; b.dirty = true;
      for (let i = 0; i < 12; i++) d[o + i] = m[i];
      d[o + 12] = x; d[o + 13] = y; d[o + 14] = z; d[o + 15] = r; d[o + 16] = c[0]; d[o + 17] = c[1]; d[o + 18] = c[2]; d[o + 19] = gloss; d[o + 20] = flash; d[o + 21] = skin; d[o + 22] = ph; d[o + 23] = sp;
    },
    /* add one flat effect: kind (0 glow, 1 ring, 2 disc, 3 spark, 4 paper, 5 smoke, 6 arrow; +10 = lying on the floor) */
    fx(k, x, y, z, size, c, a, rot = 0, wide = 1, extra = 0) {
      if (fx.n >= fx.cap) return; const d = fx.data, o = fx.n++ * FX; fx.dirty = true;
      d[o] = x; d[o + 1] = y; d[o + 2] = z; d[o + 3] = size; d[o + 4] = k; d[o + 5] = rot; d[o + 6] = wide; d[o + 7] = extra; d[o + 8] = c[0]; d[o + 9] = c[1]; d[o + 10] = c[2]; d[o + 11] = a;
    },
    /* add a picture from the texture: size, part of the texture, bent around a rounded box if one is given */
    pic(m, w, h, uv, glow = 0, bend = null, still = false) {
      const b = still ? G.stillPics : pics; if (b.n >= b.cap) return; const d = b.data, o = b.n++ * PIC; b.dirty = true;
      for (let i = 0; i < 12; i++) d[o + i] = m[i];
      d[o + 12] = bend ? bend[0] : 0; d[o + 13] = bend ? bend[1] : 0; d[o + 14] = bend ? bend[2] : 0; d[o + 15] = bend ? bend[3] : 0; d[o + 16] = w; d[o + 17] = h; d[o + 18] = glow; d[o + 19] = 0; d[o + 20] = uv[0]; d[o + 21] = uv[1]; d[o + 22] = uv[2]; d[o + 23] = uv[3];
    },
    texture(src) { gl.bindTexture(gl.TEXTURE_2D, pic); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); },
    /* a painted ground for the outdoors: the picture covers w by d units around x, z */
    ground(src, x, z, w, d, again = false) { G.box = [x, z, w, d]; gl.bindTexture(gl.TEXTURE_2D, land); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.generateMipmap(gl.TEXTURE_2D); wrap(gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); if (again) gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT); },
    /* a piece of scenery that is built once and can stand in several places at the same time: G.sets = [{ ...piece, x, y, z }] */
    piece(caps, len, build) { const b = mesh.map((g, i) => batch(g, SOLID, Math.max(1, caps[i]))), p = batch(quad, PIC, 24), old = [G.still, G.stillPics]; G.still = b; G.stillPics = p; const more = build(); [G.still, G.stillPics] = old; const small = b[LOW], far = { ...small, geo: plain, vao: gl.createVertexArray() }; wire(far); return { b, p, len, far, ...more }; },
    drop(s) { for (const q of [...s.b, s.p, s.far]) { gl.deleteBuffer(q.buf); gl.deleteVertexArray(q.vao); } },
    clearStill() { for (const b of G.still) b.n = 0; picsStill.n = 0; G.sets = []; G.bend = [0, 0, 0]; G.mid = null; },
    begin() { for (const b of live) b.n = 0; fx.n = 0; pics.n = 0; },
    /* where does a point end up on the canvas, 0 to 1 */
    project(x, y, z) { const m = G.vp; if (!m) return [.5, .5]; const d = Math.max(0, G.bend[2] - z); x += G.bend[0] * d * d; y += G.bend[1] * d * d; const w = m[3] * x + m[7] * y + m[11] * z + m[15]; return [(m[0] * x + m[4] * y + m[8] * z + m[12]) / w * .5 + .5, .5 - (m[1] * x + m[5] * y + m[9] * z + m[13]) / w * .5]; },
    get aspect() { return canvas.width / canvas.height; },
    render() {
      const w = canvas.width, h = canvas.height, E = G.env, C = G.cam, asp = w / h, L = unit(E.light), out = E.kind === 'land', t = targets(w, h);
      const tan = Math.max(C.tan, C.tan * 1.02 / asp), up = [Math.sin(C.roll || 0), Math.cos(C.roll || 0), 0], [sx, sz, sr] = E.shade || [0, -.8, 8.2];
      const view = look(C.eye, C.at, up), vp = G.vp = mul4(persp(tan, asp, .4, E.far || 60), view);
      const lvp = mul4(ortho(sr, sr, 1, 18 + sr * 2.4), look([sx + L[0] * (8 + sr), L[1] * (8 + sr), sz + L[2] * (8 + sr)], [sx, 0, sz]));
      { const r = S / 2, o = [lvp[12] * r, lvp[13] * r]; lvp[12] += (Math.round(o[0]) - o[0]) / r; lvp[13] += (Math.round(o[1]) - o[1]) / r; }
      for (const b of live) send(b); for (const b of G.still) send(b); for (const s of G.sets) { for (const b of s.b) send(b); send(s.p); } send(fx); send(pics); send(picsStill);
      const lamp = E.lamp || [0, 5, 0, 0], v3 = (l, v) => { if (l) gl.uniform3fv(l, v); };
      const set = (q, vpm, mirror) => {
        gl.useProgram(q.p); const u = q.u; if (u.uVP) gl.uniformMatrix4fv(u.uVP, false, vpm); if (u.uMirror) gl.uniform1f(u.uMirror, mirror); if (u.uTime) gl.uniform1f(u.uTime, G.time); if (u.uCheer) gl.uniform1f(u.uCheer, G.cheer);
        v3(u.uCam, C.eye); v3(u.uL, L); v3(u.uSun, E.sun); v3(u.uSky, E.sky); v3(u.uGnd, E.gnd); v3(u.uRim, E.rim); v3(u.uFog, E.fog); v3(u.uTop, E.top); v3(u.uHor, E.hor || E.fog); v3(u.uDeep, E.deep || [.02, .16, .3]); v3(u.uLampC, E.lampC || [1, .55, .22]);
        if (u.uFogZ) gl.uniform2fv(u.uFogZ, E.fogZ); if (u.uLVP) gl.uniformMatrix4fv(u.uLVP, false, lvp); if (u.uExp) gl.uniform1f(u.uExp, E.exp); if (u.uTexel) gl.uniform1f(u.uTexel, 1.5 / S * (E.soft || 1)); if (u.uLamp) gl.uniform4fv(u.uLamp, lamp);
        if (u.uShadow) gl.uniform1i(u.uShadow, 0); if (u.uPic) gl.uniform1i(u.uPic, 1); if (u.uGround) gl.uniform1i(u.uGround, 2); if (u.uBox) gl.uniform4fv(u.uBox, G.box); if (u.uMid) gl.uniform2fv(u.uMid, G.mid || [G.box[0], G.box[1]]); if (u.uMove) gl.uniform3f(u.uMove, 0, 0, 0); if (u.uBend) gl.uniform3fv(u.uBend, G.bend); if (u.uDetail) gl.uniform1f(u.uDetail, E.detail ?? 1); if (u.uFoam) gl.uniform1f(u.uFoam, E.foam ?? 1); if (u.uStars) gl.uniform1f(u.uStars, E.stars || 0); if (u.uClouds) gl.uniform1f(u.uClouds, E.clouds || 0);
      };
      const solids = (q, list, far) => { list.forEach((b, k) => { if (!b.n) return; gl.uniform1i(q.u.uKind, k); draw(far && k === LOW ? far : b); }); };
      const pieces = (q, near) => { for (const s of G.sets) { if (near && Math.abs(s.z - s.len / 2 - sz) > s.len / 2 + sr) continue; gl.uniform3f(q.u.uMove, s.x || 0, s.y || 0, s.z); solids(q, s.b, !near && s.z < C.eye[2] - 44 ? s.far : null); } gl.uniform3f(q.u.uMove, 0, 0, 0); };
      const full = () => { gl.bindVertexArray(quadVao); gl.drawElements(gl.TRIANGLES, quad.n, gl.UNSIGNED_SHORT, 0); };
      gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.depthMask(true); gl.disable(gl.BLEND); gl.frontFace(gl.CCW);
      gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, land); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, pic); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.viewport(0, 0, S, S); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 3); set(pDepth, lvp, 1); gl.uniform3f(pDepth.u.uBend, 0, 0, 0); solids(pDepth, live); if (E.stillShade) { solids(pDepth, G.still); pieces(pDepth, true); } gl.disable(gl.POLYGON_OFFSET_FILL);
      gl.bindFramebuffer(gl.FRAMEBUFFER, t.f[0]); gl.viewport(0, 0, w, h); gl.bindTexture(gl.TEXTURE_2D, depth);
      gl.clearColor(...E.fog.map(v => Math.pow(Math.min(1, v * E.exp * 4), 1 / 2.2)), 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const right = [view[0], view[4], view[8]], upv = [view[1], view[5], view[9]], fwd = [-view[2], -view[6], -view[10]];
      if (E.top) { gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); set(pSky, vp, 1); v3(pSky.u.uF, fwd); v3(pSky.u.uR, right.map(v => v * tan * asp)); v3(pSky.u.uU, upv.map(v => v * tan)); full(); gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); }
      if (out) { gl.disable(gl.CULL_FACE); set(pLand, vp, 1); gl.bindVertexArray(landVao); gl.drawElements(gl.TRIANGLES, carpet.n, gl.UNSIGNED_SHORT, 0); }
      else {
        gl.frontFace(gl.CW); set(pShape, vp, -1); solids(pShape, live); gl.disable(gl.CULL_FACE); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); set(pPic, vp, -1); draw(picsStill); gl.enable(gl.CULL_FACE); gl.frontFace(gl.CCW);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); set(pFloor, vp, 1); gl.disable(gl.CULL_FACE); full();
      }
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
      const flat = f => { set(pFx, vp, 1); gl.uniform3fv(pFx.u.uRight, right); gl.uniform3fv(pFx.u.uUp, upv); gl.uniform1f(pFx.u.uFloor, f); draw(fx); };
      gl.disable(gl.DEPTH_TEST); flat(1); gl.enable(gl.DEPTH_TEST);
      gl.depthMask(true); gl.disable(gl.BLEND); gl.enable(gl.CULL_FACE); set(pShape, vp, 1); solids(pShape, G.still); pieces(pShape, false); solids(pShape, live);
      gl.enable(gl.BLEND); gl.disable(gl.CULL_FACE); set(pPic, vp, 1); draw(picsStill); draw(pics); for (const s of G.sets) if (s.p.n) { gl.uniform3f(pPic.u.uMove, s.x || 0, s.y || 0, s.z); draw(s.p); } gl.depthMask(false); flat(0); gl.depthMask(true);
      /* from here on it is a flat picture */
      gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST);
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, t.f[0]); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, t.f[1]); gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
      gl.viewport(0, 0, t.bw, t.bh); gl.useProgram(pBlur.p); gl.uniform1i(pBlur.u.uA, 0); const k = h / 720;
      for (const [to, from, a, b] of [[2, 0, 1, 0], [3, 1, 0, 1], [2, 2, 1.7, 0], [3, 1, 0, 1.7]]) { gl.bindFramebuffer(gl.FRAMEBUFFER, t.f[to]); gl.bindTexture(gl.TEXTURE_2D, t.t[from]); gl.uniform2f(pBlur.u.uStep, a * k / t.bw, b * k / t.bh); full(); }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h); gl.useProgram(pLast.p); const u = pLast.u, K = G.look; gl.uniform1i(u.uA, 0); gl.uniform1i(u.uB, 1); gl.uniform4f(u.uLook, K.focus, K.blur, K.bloom, K.vig); gl.uniform4fv(u.uIris, G.iris); gl.uniform3fv(u.uTint, G.tint); gl.uniform1f(u.uAsp, asp);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, t.t[2]); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t.t[0]); full(); gl.bindVertexArray(null);
    }
  };
  const sheet = m => { const v = gl.createVertexArray(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, m.v); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.i); gl.bindVertexArray(null); return v; }, quadVao = sheet(quad), landVao = sheet(carpet);
  return G;
}
