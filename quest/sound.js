/* All sounds are made on the spot from noise and tones, so there are no audio files to load. */
const LOUD = 1.25;
export function createSound() {
  let ac = null, out = null, noise = null, crowd = null, muted = false, level = 0;
  const now = () => ac.currentTime;
  function start() {
    if (ac) { if (ac.state !== 'running') ac.resume().catch(() => { /* the next press tries again */ }); return; } // iPhones also stop it when a call comes in
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    ac = new C(); out = ac.createGain(); out.gain.value = muted ? 0 : LOUD; const press = ac.createDynamicsCompressor(); press.threshold.value = -14; press.ratio.value = 5; out.connect(press); press.connect(ac.destination);
    noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noise.getChannelData(0); let b = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; b = b * .86 + w * .14; d[i] = w * .5 + b * 1.4; }
    const src = ac.createBufferSource(), f = ac.createBiquadFilter(), f2 = ac.createBiquadFilter(), g = ac.createGain(); src.buffer = noise; src.loop = true; f.type = 'bandpass'; f.frequency.value = 620; f.Q.value = .8; f2.type = 'lowpass'; f2.frequency.value = 1900; g.gain.value = 0; src.connect(f); f.connect(f2); f2.connect(g); g.connect(out); src.start(); crowd = { f, g };
  }
  const env = (g, t, a, peak, d) => { g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); };
  function tone(type, f0, f1, d, v, at = 0, a = .004) { if (!ac) return; const t = now() + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + d); env(g, t, a, v, d); o.connect(g); g.connect(out); o.start(t); o.stop(t + d + a + .05); }
  function hiss(type, f0, f1, q, d, v, at = 0, a = .004) { if (!ac) return; const t = now() + at, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + d); env(g, t, a, v, d); s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random()); s.stop(t + d + a + .05); }
  const clap = (at, v) => { for (let i = 0; i < 4; i++) hiss('bandpass', 1500 + Math.random() * 700, 1100, 1.4, .07, v, at + Math.random() * .03, .001); };
  /* ---------- music: plucked strings, worked out note by note ---------- */
  const strings = {}; let song = null, noteAt = 0, tickNo = 0, speed = 1, band = null;
  function string(m) {
    if (strings[m]) return strings[m]; const r = ac.sampleRate, f = 440 * Math.pow(2, (m - 69) / 12), n = Math.max(2, Math.round(r / f - .5)), len = r * (m < 52 ? 2.2 : 1.7) | 0, b = ac.createBuffer(1, len, r), d = b.getChannelData(0), ring = new Float32Array(n); let s = 0; for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; s = s * .45 + w * .55; ring[i] = s; }
    const damp = m < 52 ? .997 : .9955; let q = 0; for (let i = 0; i < len; i++) { const a = ring[q], c = ring[(q + 1) % n]; d[i] = a; ring[q] = (a + c) * .5 * damp; q = (q + 1) % n; } for (let i = 0; i < 40; i++) d[i] *= i / 40; for (let i = 0; i < 2000; i++) d[len - 1 - i] *= i / 2000; return strings[m] = b;
  }
  function pluck(m, at, v) { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = string(m); g.gain.value = v; s.connect(g); g.connect(band); s.start(now() + Math.max(0, at)); }
  const TUNE = [67, 0, 71, 74, 0, 71, 69, 0, 67, 0, 64, 67, 0, 69, 71, 0, 74, 0, 76, 74, 71, 0, 69, 67, 69, 0, 0, 0, 62, 0, 66, 0, 67, 0, 71, 74, 0, 71, 69, 0, 67, 0, 64, 67, 0, 69, 71, 0, 74, 71, 69, 0, 71, 69, 67, 0, 67, 0, 0, 0, 0, 0, 0, 0];
  const SONGS = {
    /* by the fire: slow broken chords, and now and then a note on top */
    camp: { len: .31, bars: 48, play(i, at) { const c = [[48, 55, 60, 64, 67, 64], [47, 55, 59, 62, 67, 62], [45, 52, 57, 60, 64, 60], [41, 48, 57, 60, 65, 60], [48, 55, 60, 64, 67, 64], [43, 50, 59, 62, 67, 62], [41, 48, 57, 60, 69, 60], [43, 50, 55, 59, 62, 59]][(i / 6 | 0) % 8], k = i % 6; pluck(c[k], at, k ? .3 : .5); const top = { 0: 76, 4: 74, 6: 74, 10: 71, 12: 72, 18: 69, 22: 72, 24: 79, 28: 76, 30: 74, 36: 77, 40: 76, 42: 74 }[i % 48]; if (top && (i / 48 | 0) % 2) pluck(top, at + .01, .34); } },
    /* on the way: bass, chord, and a tune to whistle */
    walk: { len: .27, bars: 64, play(i, at) { const c = [[43, 59, 62, 67], [48, 60, 64, 67], [43, 59, 62, 67], [50, 57, 62, 66]][(i / 8 | 0) % 4], k = i % 8; if (k === 0) pluck(c[0], at, .5); if (k === 4) pluck(c[0] + (c[0] === 50 ? -5 : 7), at, .42); if (k === 2 || k === 6) c.slice(1).forEach((n, j) => pluck(n, at + j * .014, .2)); const t = TUNE[i % 64]; if (t && (i / 64 | 0) % 3 !== 2) pluck(t + 12, at, .32); } },
    /* the chickens: the same tune, but nobody has time */
    farm: { len: .205, bars: 64, play(i, at) { const c = [[43, 59, 62, 67], [48, 60, 64, 67], [43, 59, 62, 67], [50, 57, 62, 66]][(i / 8 | 0) % 4], k = i % 8; if (k % 4 === 0) { pluck(c[0], at, .55); tone('sine', 105, 48, .12, .24, at); } if (k % 4 === 2) { c.slice(1).forEach((n, j) => pluck(n, at + j * .008, .22)); hiss('bandpass', 1700, 1300, 1.2, .06, .13, at, .001); } if (k % 2) hiss('highpass', 7000, 7500, .7, .03, .05, at); const t = TUNE[i % 64]; if (t) pluck(t + 12, at, .34); } }
  };
  /* over the city: a waltz on plucked strings, bass on one, chords on two and three */
  const Q = (s) => s.trim().split(/\s+/).map(Number), WALTZ = Q('66 0 69 0 74 0  78 0 76 0 74 0  73 0 76 0 79 0  79 78 76 0 73 0  71 0 76 0 79 0  78 0 76 0 73 0  74 0 78 0 81 0  78 0 0 0 74 0  83 0 79 0 74 0  71 0 74 0 79 0  81 0 78 0 74 0  69 0 74 0 78 0  80 0 76 0 71 0  79 0 76 73 69 0  74 0 69 0 66 0  74 0 0 0 0 0'),
    CH = [[50, 62, 66, 69], [50, 62, 66, 69], [45, 61, 64, 67], [45, 61, 64, 67], [52, 59, 64, 67], [45, 61, 64, 67], [50, 62, 66, 69], [50, 62, 66, 69], [43, 59, 62, 67], [43, 59, 62, 67], [50, 62, 66, 69], [50, 62, 66, 69], [52, 59, 62, 68], [45, 61, 64, 67], [50, 62, 66, 69], [50, 62, 66, 69]];
  SONGS.city = { len: .172, bars: 32, play(i, at) { const b = (i / 6 | 0) % 16, k = i % 6, c = CH[b], two = (i / 96 | 0) % 2; if (k === 0) { pluck(c[0], at, .55); tone('sine', c[0] === 43 ? 98 : 110, 55, .1, .1, at); } if (k === 2 || k === 4) c.slice(1).forEach((n, j) => pluck(n, at + j * .006, .2)); const n = WALTZ[i % 96]; if (n) { pluck(n + 12, at, .34); if (two) pluck(n + (b % 4 === 3 ? 7 : 8), at + .01, .1); } } };
  /* dodgeball: drums, a shaker and wooden bars */
  const wood = (m, at, v) => { const f = 440 * Math.pow(2, (m - 69) / 12); tone('sine', f, f, .2, v, at, .002); tone('sine', f * 3.98, f * 3.98, .045, v * .4, at, .001); }, tom = (f, at, v) => tone('sine', f, f * .52, .17, v, at, .002), MAR = Q('62 0 65 67 0 0 69 0  67 0 65 0 62 0 60 0  62 0 65 67 0 0 72 0  69 0 67 0 65 0 67 0  70 0 69 67 0 0 65 0  67 0 65 62 0 0 60 0  62 0 0 65 0 67 0 69  62 0 0 0 0 0 0 0');
  SONGS.arena = { len: .148, bars: 64, play(i, at) { const k = i % 16, b = [38, 38, 34, 36][(i / 16 | 0) % 4]; if (k === 0 || k === 6 || k === 8 || k === 14) tom(k === 6 || k === 14 ? 118 : 92, at, k ? .3 : .4); if (k === 3 || k === 11 || k === 12) tom(190, at, .16); hiss('highpass', 6500, 6000, .7, .03, k % 4 === 2 ? .09 : .04, at, .003); if (k === 0 || k === 8 || k === 11) pluck(b, at, k ? .3 : .42); const n = MAR[i % 64], v = (i / 64 | 0) % 4; if (n) { wood(n + 12, at, .2); if (v > 1) wood(n + (v === 3 ? 19 : 0), at + .004, .08); } else if (v === 3 && k % 4 === 1) wood(74, at, .05); } };
  /* the 600 pages: on tiptoe, with a raised eyebrow */
  const TIP = Q('76 0 0 0 79 0 0 81  0 79 0 0 76 0 74 0  72 0 0 0 76 0 0 81  0 79 0 0 0 0 0 0  77 0 0 0 81 0 0 84  0 81 0 0 77 0 76 0  74 0 0 79 0 0 71 0  72 0 0 0 0 0 0 0');
  SONGS.plan = { len: .152, bars: 43, play(i, at) { const k = i % 16, c = [[48, 64, 67, 72], [45, 60, 64, 69], [50, 62, 65, 69], [43, 59, 62, 67]][(i / 16 | 0) % 4]; if (k === 0 || k === 8) pluck(c[0] + (k ? 7 : 0), at, .46); if (k === 4 || k === 12) c.slice(1).forEach((n, j) => pluck(n, at + j * .007, .15)); if (k % 4 === 2) hiss('highpass', 6800, 6500, .7, .025, .035, at, .001); const n = TIP[i % 64]; if (n) { pluck(n, at, .34); if ((i / 64 | 0) % 2) wood(n, at, .05); } } };
  /* the battle: a bass that runs, a horn that calls, and a tune with its chin up */
  const HERO = Q('69 0 72 76 0 74 72 0  77 0 76 72 0 69 72 0  74 0 71 74 0 79 77 0  76 0 0 0 71 0 74 0  72 0 76 81 0 79 76 0  77 0 74 77 0 81 79 0  76 0 0 74 72 0 71 0  69 0 0 0 0 0 0 0'), LOWS = [45, 41, 43, 40, 45, 41, 40, 45], UP = { 45: [57, 60, 64], 41: [57, 60, 65], 43: [55, 59, 62], 40: [56, 59, 64] };
  SONGS.duel = { len: .176, bars: 43, play(i, at) { const k = i % 8, b = LOWS[(i / 8 | 0) % 8], part = (i / 64 | 0) % 4; pluck(b + [0, 12, 0, 7, 0, 12, 7, 12][k], at, k % 4 ? .3 : .48); if (k === 0 || k === 5) tone('sine', 128, 44, .13, .3, at); if (k === 2 || k === 6) { hiss('bandpass', 1800, 1300, 1, .09, .17, at, .001); UP[b].forEach((n, j) => pluck(n, at + j * .006, .15)); } hiss('highpass', 7600, 7600, .7, .025, k % 2 ? .035 : .055, at, .001); const n = HERO[i % 64]; if (n && part !== 3) { pluck(n, at, .36); if (part === 1 || part === 2) pluck(n + 12, at + .008, .13); if (part === 2) { const f = 440 * Math.pow(2, (n - 69) / 12); tone('sawtooth', f, f, .16, .035, at, .02); tone('triangle', f, f, .2, .09, at, .02); } } if (part === 3 && k % 2 === 0) { const f = 440 * Math.pow(2, (UP[b][(k / 2) % 3] + 12 - 69) / 12); tone('triangle', f, f, .22, .08, at, .02); } } };
  /* the king: a shanty with drums and a horn that sits very low */
  const SEA = Q('62 0 65 69 0 0  72 0 70 69 0 65  70 0 0 67 0 70  69 0 0 0 0 64  62 0 65 69 0 0  72 0 74 76 0 72  74 0 70 69 0 67  69 0 0 0 0 0  77 0 0 76 0 74  72 0 0 74 0 76  74 0 0 72 0 69  69 0 0 0 0 69  70 0 72 74 0 70  72 0 70 69 0 67  65 0 69 64 0 61  62 0 0 0 0 0'), KEEL = [[38, 57, 62, 65], [38, 57, 62, 65], [43, 58, 62, 67], [45, 57, 61, 64], [38, 57, 62, 65], [48, 60, 64, 67], [46, 58, 62, 65], [45, 57, 61, 64], [41, 57, 60, 65], [48, 60, 64, 67], [38, 57, 62, 65], [45, 57, 61, 64], [46, 58, 62, 65], [48, 60, 64, 67], [45, 57, 61, 64], [38, 57, 62, 65]], hz = m => 440 * Math.pow(2, (m - 69) / 12);
  SONGS.king = { len: .152, bars: 32, play(i, at) { const k = i % 6, c = KEEL[(i / 6 | 0) % 16], part = (i / 96 | 0) % 2, b = c[0] < 41 ? c[0] + 12 : c[0]; if (k === 0 || k === 3) { tone('sine', k ? 104 : 124, 44, .16, k ? .22 : .36, at); pluck(b, at, k ? .34 : .52); } if (k === 3) { hiss('bandpass', 1700, 1100, .9, .1, .2, at, .001); c.slice(1).forEach((n, j) => pluck(n, at + j * .006, .14)); } if (k === 2 || k === 5) pluck(b + 12, at, .26); hiss('highpass', 7400, 7400, .7, .022, k % 3 ? .03 : .055, at, .001); const n = SEA[i % 96]; if (n) { pluck(n + (part ? 12 : 0), at, .34); tone('sawtooth', hz(n - 12), hz(n - 12), .2, part ? .05 : .035, at, .025); if (part) tone('triangle', hz(n), hz(n), .2, .07, at, .02); } } };
  const S = {
    start,
    /* which music plays, and how fast. '' = none */
    tune(name, k = 1) { speed = k; if (song === (SONGS[name] || null)) return; song = SONGS[name] || null; noteAt = 0; tickNo = 0; if (band) { const b = band; b.gain.setTargetAtTime(0, now(), .12); setTimeout(() => b.disconnect(), 900); band = null; } },
    /* called for every picture: puts the next few notes in the queue */
    music(place) {
      if (!ac || ac.state !== 'running' || muted) { noteAt = 0; return; } const t = now(); if (song) { if (!band) { band = ac.createGain(); band.gain.value = .62; band.connect(out); } if (!noteAt || noteAt < t - .4) noteAt = t + .06; while (noteAt < t + .22) { song.play(tickNo % (song.bars * 6), noteAt - t); tickNo++; noteAt += song.len / speed; } }
      if (place === 'camp') { if (Math.random() < .16) hiss('bandpass', 900 + Math.random() * 3200, 700, 3, .02 + Math.random() * .03, .04 + Math.random() * .16, 0, .001); if (Math.random() < .012) for (let i = 0; i < 3; i++) tone('sine', 4300, 4250, .035, .012, i * .06); }
    },
    squawk(v) { for (let i = 0; i < 3; i++) { const f = 760 + Math.random() * 280; tone('sawtooth', f, f * 1.35, .05, .09 * v, i * .075); tone('triangle', f, f * 1.3, .06, .22 * v, i * .075); } },
    bok(at = 0) { tone('triangle', 520, 640, .05, .22, at); tone('sawtooth', 520, 600, .04, .05, at); tone('triangle', 560, 900, .1, .26, at + .11); tone('sawtooth', 560, 880, .08, .06, at + .11); },
    thud() { tone('sine', 140, 52, .16, .5); hiss('lowpass', 700, 200, .7, .09, .4); },
    cue() { hiss('bandpass', 600, 2600, 1, .12, .5); tone('triangle', 392, 784, .1, .24, .03); },
    /* one short sound for each letter, higher or lower for each person */
    blip(p) { const f = 210 * p * (.94 + Math.random() * .14); tone('triangle', f, f * .92, .035, .13); },
    next() { tone('triangle', 620, 880, .045, .1); },
    step(snow) { hiss(snow ? 'bandpass' : 'lowpass', snow ? 1900 : 620, snow ? 900 : 240, .8, .05, snow ? .13 : .16); },
    item() { [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => { tone('triangle', f, f, i > 5 ? .8 : .12, .2, i * .1); if (i > 5) tone('triangle', f / 2, f / 2, .8, .14, i * .1); }); },
    /* the games */
    fling(ball) { if (ball) { tone('triangle', 420, 190, .07, .5); hiss('bandpass', 1500, 600, 1.3, .07, .7); } hiss('bandpass', 900, 3200, 1.1, .2, ball ? .35 : .6, 0, .03); if (!ball) for (let i = 0; i < 3; i++) hiss('highpass', 3800, 5200, .8, .025, .12, .03 + i * .045, .002); },
    ding(n, long) { const k = Math.pow(2, [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28][n] / 12); tone('sine', 660 * k, 660 * k, .4, .24); tone('triangle', 1320 * k, 1320 * k, .16, .1); tone('sine', 1980 * k, 1980 * k, .1, .05); if (long) tone('sine', 990 * k, 990 * k, .5, .16, .09); },
    nope() { tone('triangle', 240, 200, .1, .26); tone('triangle', 200, 150, .2, .28, .11); hiss('bandpass', 2600, 1300, 1.2, .16, .3, .02); },
    crash() { hiss('bandpass', 2100, 500, .8, .3, 1); tone('sine', 150, 42, .3, .9); for (const [f, a] of [[1870, .02], [1430, .09], [1190, .2]]) tone('triangle', f, f * .97, .16, .14, a); },
    bell() { for (const a of [0, .12]) { tone('sine', 1760, 1750, .3, .1, a); tone('triangle', 3520, 3500, .1, .04, a); } },
    flap() { for (let i = 0; i < 7; i++) hiss('bandpass', 1100, 700, 1.4, .035, .26 - i * .025, i * .06, .004); },
    turn() { tone('triangle', 360, 560, .05, .2); hiss('bandpass', 2300, 1700, 1.4, .035, .3); },
    tock(i) { const f = [523, 587, 659, 784, 880][i % 5]; tone('sine', f, f, .1, .2, 0, .002); tone('sine', f * 3.9, f * 3.9, .03, .1, 0, .001); },
    horn() { for (const [f, a, d] of [[392, 0, .12], [523, .14, .12], [659, .28, .12], [784, .42, .4]]) { tone('sawtooth', f, f, d, .07, a, .02); tone('triangle', f, f, d, .2, a, .015); } },
    chomp() { hiss('lowpass', 2600, 300, .8, .1, 1); tone('square', 190, 62, .1, .2); tone('sine', 150, 46, .22, .9); hiss('bandpass', 1700, 700, 1.4, .06, .7, .1); },
    balloon(d) { if (!ac) return; const t = now(), o = ac.createOscillator(), l = ac.createOscillator(), lg = ac.createGain(), g = ac.createGain(), f = ac.createBiquadFilter(); o.type = 'sawtooth'; f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = .8; o.frequency.setValueAtTime(210, t); o.frequency.linearRampToValueAtTime(330, t + d * .3); o.frequency.exponentialRampToValueAtTime(70, t + d); l.frequency.value = 26; lg.gain.value = 40; l.connect(lg); lg.connect(o.frequency); env(g, t, .05, .3, d); o.connect(f); f.connect(g); g.connect(out); o.start(t); l.start(t); o.stop(t + d + .1); l.stop(t + d + .1); hiss('bandpass', 1500, 500, .8, d, .3, 0, .05); },
    omen() { for (const [f, v, d] of [[98, .4, 1.4], [147, .16, 1.1], [233, .1, .8], [466, .05, .7]]) tone('sine', f, f * .992, d, v, 0, .012); hiss('bandpass', 420, 180, .8, .5, .35); },
    ear() { for (const [f, a] of [[880, 0], [1175, .09], [1568, .18]]) { tone('sine', f, f * 1.01, .5, .09, a, .05); tone('sine', f / 2, f / 2, .4, .06, a, .05); } hiss('bandpass', 2400, 3600, 2, .4, .12, 0, .15); },
    shrink(n) { tone('sine', 620, 240 - n * 20, .26, .26); tone('triangle', 930, 380, .2, .1, .03); },
    grow() { tone('sawtooth', 120, 260, .34, .14, 0, .03); tone('sine', 90, 210, .38, .5, 0, .03); hiss('lowpass', 400, 1300, .8, .3, .4, 0, .08); },
    stampdown() { tone('sine', 120, 40, .26, 1); hiss('lowpass', 1300, 160, .7, .14, .9); tone('square', 180, 90, .05, .12); },
    roar() { for (const [f, v] of [[70, .28], [93, .17], [140, .11]]) { tone('sawtooth', f, f * 1.5, 1.1, v * .6, 0, .12); tone('sine', f, f * 1.4, 1.2, v, 0, .12); } hiss('lowpass', 300, 900, .8, 1.2, .6, 0, .3); for (let i = 0; i < 6; i++) { hiss('bandpass', 800, 400, 1.4, .06, .5, .3 + i * .12); tone('square', 190, 120, .05, .08, .3 + i * .12); } },
    get muted() { return muted; },
    mute(m) { muted = m; if (out) out.gain.setTargetAtTime(m ? 0 : LOUD, now(), .03); },
    /* the hall: louder with every good play */
    cheer(v, up = 1) { if (!ac) return; const t = now(), g = crowd.g.gain, f = crowd.f.frequency; g.cancelScheduledValues(t); g.setTargetAtTime(.09 + v * .36, t, .06); g.setTargetAtTime(.05 + level * .07, t + .35 + v * .5, .5); f.cancelScheduledValues(t); f.setTargetAtTime(up > 0 ? 900 + v * 500 : 330, t, .09); f.setTargetAtTime(620, t + .6, .5); if (up > 0 && v > .4) for (let i = 0; i < 9; i++) clap(.1 + Math.random() * 1.1, .05); },
    hall(v) { level = v; if (crowd) crowd.g.gain.setTargetAtTime(.05 + v * .07, now(), .4); },
    hush() { if (crowd) crowd.g.gain.setTargetAtTime(0, now(), .3); noteAt = 0; },
    whistle(n = 1) { for (let i = 0; i < n; i++) { const a = i * .22, d = i === n - 1 ? .42 : .13; if (!ac) return; const t = now() + a, o = ac.createOscillator(), l = ac.createOscillator(), lg = ac.createGain(), g = ac.createGain(); o.type = 'sine'; o.frequency.value = 2650; l.frequency.value = 34; lg.gain.value = 190; l.connect(lg); lg.connect(o.frequency); env(g, t, .012, .42, d); o.connect(g); g.connect(out); o.start(t); l.start(t); o.stop(t + d + .1); l.stop(t + d + .1); hiss('bandpass', 2700, 2600, 5, d, .4, a); } },
    whoosh(p, them) { hiss('bandpass', them ? 420 : 700 + p * 500, them ? 1400 : 2600 + p * 1500, 1.3, .19 + p * .08, them ? .95 : 1.1 + p * .9, 0, .03); if (!them) tone('sine', 150 + p * 60, 420 + p * 260, .12, .1 + p * .12); },
    reach() { hiss('bandpass', 900, 500, 1, .08, .4); },
    caught(perfect, chain) { tone('sine', 190, 70, .16, .7); tone('triangle', 540, 230, .07, .34); hiss('lowpass', 2600, 300, .7, .1, .75); const k = Math.pow(2, Math.min(9, chain) / 12); if (perfect) [523, 784, 1047, 1568].forEach((f, i) => tone('triangle', f * k, f * k, .32, .16, .02 + i * .045)); else [523, 784].forEach((f, i) => tone('triangle', f * k, f * k, .16, .13, .02 + i * .06)); },
    out(p, chain) { tone('sine', 230 + p * 60, 46, .26, .95); tone('triangle', 760, 210, .11, .6); hiss('lowpass', 3400, 200, .8, .15, .9); tone('triangle', 620, 140, .13, .34, .01); const k = Math.pow(2, Math.min(12, chain) / 12); tone('triangle', 660 * k, 660 * k, .13, .12, .07); tone('triangle', 990 * k, 990 * k, .2, .1, .13); },
    hurt() { tone('sawtooth', 330, 90, .26, .42); tone('sine', 130, 40, .34, .9); hiss('lowpass', 1600, 120, .7, .22, .8); },
    block() { tone('square', 330, 170, .06, .12); tone('sine', 280, 90, .13, .6); hiss('bandpass', 1900, 700, 1.4, .09, .4); },
    bounce(v) { const k = Math.min(1, v / 7); tone('sine', 230, 98, .1, .5 * k); tone('triangle', 460, 210, .06, .3 * k); hiss('lowpass', 1300, 300, .6, .05, .5 * k); },
    pick() { tone('triangle', 520, 780, .07, .2); },
    warn(hot) { if (hot) tone('sawtooth', 240, 480, .3, .06); else tone('triangle', 700, 700, .05, .05); },
    ui(up = 1) { tone('triangle', up > 0 ? 540 : 420, up > 0 ? 810 : 300, .07, .14); },
    /* the island: goblins, a gong, a cow, a sheep */
    squeal() { const f = 620 + Math.random() * 260; tone('square', f, f * 1.9, .09, .1); tone('triangle', f * 1.9, f * .42, .34, .24, .08); hiss('bandpass', 1900, 600, 1.2, .16, .3); },
    gong() { for (const [f, v, d] of [[98, .5, 2.6], [147.3, .26, 2.2], [233, .2, 1.8], [311, .12, 1.4], [466, .07, 1]]) tone('sine', f, f * .985, d, v, 0, .004); hiss('bandpass', 1300, 500, .7, .5, .5); },
    moo() { tone('sawtooth', 150, 172, .5, .16, 0, .06); tone('sawtooth', 172, 118, .45, .14, .42, .02); tone('sine', 150, 120, .85, .26, 0, .06); },
    baa() { for (let i = 0; i < 6; i++) tone('sawtooth', 430 - i * 12, 400 - i * 12, .055, .1, i * .07, .008); },
    flip() { hiss('highpass', 2600, 5200, .8, .06, .34); tone('triangle', 900, 1300, .05, .12); },
    win() { [[392, 0], [523, .13], [659, .26], [784, .39], [1047, .56]].forEach(([f, t], i) => { const d = i === 4 ? .9 : .18; tone('sawtooth', f, f, d, .07, t, .015); tone('triangle', f, f, d, .17, t, .01); tone('triangle', f / 2, f / 2, d, .12, t, .01); }); }
  };
  return S;
}
