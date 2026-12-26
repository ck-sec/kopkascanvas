/* The last game. Night falls over the harbour: sort the mail, cut the king's lines, and in the end pull together. */
import { drawToy, TODAY, FOUNDER, HOSTS, MATES, POSTS } from './toys.js';
import { createBody, pose } from './pose.js';
import { kit, chicken } from './nature.js';
import { monkey } from './jungle.js';
import { createParts, C } from './parts.js';
import { worry } from './worries.js';
import { king, tip, line, bait, letter, back, popup, BAITS } from './fish.js';
import { buildHarbour, sea, EDGE, PIER, BEAM } from './harbour.js';
import { FAKE, LAST, REAL, WET, OOPS, DEAR } from './mails.js';

const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, PI = Math.PI, ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, any = a => a[Math.random() * a.length | 0], rand = (a, b) => a + Math.random() * (b - a), mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const GATE = [PIER, -1.0], DESK = [.62, -.62], HEARTS = 4, HOOKZ = -1.3;
/* who stands on the quay in the second part, and where */
const CREW = [{ kind: 'price', s: .8 }, { look: FOUNDER }, { look: HOSTS[0] }, { look: MATES[0] }, { kind: 'safe', s: .8 }], SPOT = [-3.3, -1.65, 0, 1.65, 3.3];
/* what goes through your head when something shiny hangs in front of you */
const BITE = { money: ['Is that for me?', 'I’ve won something!'], hurry: ['Only today? Quick!', 'Two minutes left!'], fear: ['Something’s wrong with my account?', 'They say I’m not safe!'], love: ['Somebody likes me!', 'They know my name!'], gift: ['For free?', 'It’s got a bow on it!'] };
/* and who comes when somebody has to be held */
const CHAIN = [{ kind: 'price', s: .82, line: 'I’ve invested in him!' }, { look: FOUNDER, line: 'I’ve got you! We’ve no budget for this!' }, { look: POSTS[0], line: 'Pull! I know the road!' }, { monkey: true, line: 'Ook!' }, { look: HOSTS[0], line: 'The soup’s getting cold!' }, { look: MATES[0], line: 'Captain! Behind you!' }, { kind: 'safe', s: .82, line: 'I’m holding on. Is it safe?' }, { kind: 'later', s: .82, line: 'Am I late?' }];

export function createPhish({ G, ui, sound, calm = false }) {
  const K = kit(G, false), fx = createParts(G), me = createBody(0), inp = { x: 0, y: 0, a: false, b: false };
  let mode = 'idle', phase = '', stage = 0, endless = false, night = 0, finish = null, time = 0, timers = [], iris = 0, irisTo = 1, shake = 0, stop = 0, slow = 1, ease0 = 0;
  let hearts = HEARTS, score = 0, combo = 0, lost = 0, stats = {}, hero = null, big = null, view = '', seen = '', box = 0, hen = null;
  /* part 1 */ let queue = [], cur = null, ask = null, pals = [], gate = 0, gateTo = 0, plate = 0, lit = 0, litTo = 0, told = {}, sorted = 0, total = 0, upHeld = false;
  /* part 2 */ let crew = [], hooks = [], shots = [], wins = [], castIn = 0, planes = 0, chain = 0, winIn = 0, wake = 0;
  /* part 3 */ let P = null;
  const cam = { e: [0, 4, 9], a: [0, 2, -3], tan: .4 };
  const quake = q => { if (!calm) shake = Math.max(shake, q); }, buzz = v => { try { navigator.vibrate && navigator.vibrate(v); } catch { /* not allowed here */ } };
  const wait = s => new Promise(r => timers.push({ t: s, r })), rest = (s, min = .3) => new Promise(r => timers.push({ t: s, r, soft: true, min }));
  const pop = (t, cls, x, y, z) => { const [u, v] = G.project(x, y, z), w = Math.min(.47, .02 + t.length * (cls.includes('big') ? .036 : cls.includes('small') ? .019 : .024)); ui.pop(t, cls, clamp(u, w, 1 - w), clamp(v, .12, .62)); };
  const act = (p, a, tool) => { p.act = a; p.t = 0; if (tool !== undefined) p.tool = tool; }, points = n => { score += Math.round(n); ui.score(score, combo > 3 ? Math.min(4, 1 + (combo >> 2)) : 1); }, times = () => Math.min(4, 1 + (combo >> 2));
  const splash = (x, z, k = 1) => { sound.splash(); fx.ring(x, .04, z, C.white, .2, 1.7 * k, .6, true, .16); fx.ring(x, .04, z, C.water, .1, 1.1 * k, .45, true, .2); for (let i = 0; i < 16 * k; i++) { const a = Math.random() * 6.3; fx.add({ k: 2, x: x + Math.cos(a) * .2, y: .1, z: z + Math.sin(a) * .2, vx: Math.cos(a) * rand(.5, 1.8), vy: rand(2.4, 5.2) * k, vz: Math.sin(a) * rand(.5, 1.8), g: 11, life: rand(.4, .85), size: rand(.04, .1), c: i % 3 ? C.water : C.white }); } };
  const drip = (x, y, z) => { if (Math.random() < .3) fx.add({ k: 2, x: x + rand(-.25, .25), y: y + rand(.2, .9), z: z + rand(0, .25), vy: -.4, g: 7, life: .35, size: .035, c: C.water }); };
  const hurt = () => { hearts--; lost++; combo = 0; ui.hearts(hearts, HEARTS, 'hurt'); ui.hit(); sound.hurt(); quake(.6); stop = .06; buzz([40, 30, 60]); ui.score(score, 1); };

  /* ---------- part 1: the mail ---------- */
  const slot = i => [PIER + (i % 2 ? .12 : -.1), EDGE - 1.05 - i * 1.18];
  const newLetter = (d, i) => ({ d, x: slot(i)[0], z: slot(i)[1] - 3.2, y: .14, yaw: 0, ph: Math.random() * 6, s: 1, run: 0, w: 0, open: 0, t: 0, to: slot(i), v: 3.2, st: 'queue', bad: !d.from, rz: 0, rx: 0 });
  /* which letters come tonight: easy ones first, and never two with the same sender in a row */
  function deck(n, lv) {
    const f = mix(FAKE.filter(d => d.lv <= lv)), r = mix(REAL.filter(d => d.lv <= lv)), out = []; if (!endless) { const a = REAL[0], b = FAKE[0], c = FAKE[1]; out.push(a, b, c); for (const l of [f, r]) for (const d of [a, b, c]) { const i = l.indexOf(d); if (i >= 0) l.splice(i, 1); } }
    let run = 0; while (out.length < n - (endless ? 0 : 1)) { let bad = Math.random() < .56; if (run >= 2) bad = false; if (run <= -2) bad = true; const l = bad ? f : r, last = out[out.length - 1], i = Math.max(0, l.findIndex(d => !last || d.w !== last.w)); if (!l.length) { l.push(...mix((bad ? FAKE : REAL).filter(d => d.lv <= lv))); continue; } out.push(l.splice(i, 1)[0]); run = bad ? Math.max(1, run + 1) : Math.min(-1, run - 1); } if (!endless) out.push(LAST); return out;
  }
  const BUTTONS = [{ icon: 'back', label: 'Throw back', n: 'B' }, { icon: 'light', label: 'Light', n: '↑' }, { icon: 'in', label: 'Let in', n: 'A' }];
  function show(tipText) { const l = ask.l; ui.cmd({ who: l.d.w, text: l.wet ? l.wet : l.d.t, tip: tipText ?? ask.tip, items: BUTTONS.map((b, i) => ({ ...b, off: i === 1 && l.lit })), i: -1, pick: i => i === 1 ? light() : settle(i ? 'in' : 'back') }); }
  function settle(r) { if (!ask || ask.over) return; const a = ask; a.over = true; ask = null; ui.clock(-1); a.done(r); }
  /* turns the lighthouse on it, and turns it round */
  function light() { if (!ask || ask.over || ask.l.lit) return; const l = ask.l; l.lit = true; litTo = 1; ask.t -= 1.1; stats.light++; sound.cue(); sound.ear(); show(l.bad ? 'There’s a line on its back. It goes down into the sea.' : `A red seal. Sent from ${l.d.from}.`); }
  const arrived = l => new Promise(r => { l.there = r; });
  async function mail() {
    phase = 'mail'; view = 'mail'; const n = endless ? 7 + Math.min(5, night) : 13, list = deck(n, endless ? 1 + Math.min(2, night) : 2); total = n; sorted = 0; queue = []; for (let i = 0; i < 5 && list.length; i++) queue.push(newLetter(list.shift(), i)); sound.tune('sea', endless ? 1.05 + Math.min(.25, night * .05) : 1); ui.goal(0, total, 'letters');
    ui.banner(endless ? 'Night ' + (night + 1) : 'The mail', endless ? 'First the mail' : 'Half of it is real', 'city'); await wait(1.5);
    for (let i = 0; queue.length; i++) {
      const l = queue.shift(); cur = l; l.st = 'gate'; l.to = [GATE[0], GATE[1]]; queue.forEach((q, j) => { q.to = slot(j); }); if (list.length) { const q = newLetter(list.shift(), queue.length); queue.push(q); } await arrived(l); l.w = .5; sound.say(.8 + l.ph * .12);
      const teach = !endless && i < 3 && !told['m' + i], base = endless ? Math.max(2.6, 7.4 - night * 1.15) : i < 7 ? 8.4 : 7.2, T = (base + l.d.t.length * .035) * (1 + ease0 * .25) * (l.d.k === 'hurry' ? .86 : 1); told['m' + i] = 1;
      const r = await new Promise(res => { ask = { l, t: T, T, done: res, stop: teach && i < 2, tip: teach ? ['Do you know this one? Then let it in.', 'You’ve never played. Throw it back.', 'Not sure? Turn the light on it.'][i] : '' }; show(); });
      await sort(l, r); litTo = 0; if (hearts <= 0) return fail(); if (!endless && i === 6 && !big.seen) { big.seen = 1; big.up = -1.5; sound.omen(); quake(.3); await line2('', 'Something in the water is getting impatient.', 1.9); }
    }
    cur = null; ui.cmd(null); ui.goal(-1); ui.clock(-1); big.mood = 'loud';
  }
  const line2 = async (who, text, s, o = {}) => { ui.cmd({ who, text, log: !who, ...o }); await rest(s); };
  const right = () => { combo++; stats.right++; sorted++; ui.goal(sorted, total, 'letters'); };
  async function sort(l, r) {
    const quick = l.lit ? 0 : 1, late = r === 'late'; if (late) r = 'in'; l.w = 0;
    if (r === 'in') {
      gateTo = 1; sound.turn(); l.st = 'in'; l.yaw = 0; l.v = 3.6; l.path = [[-1.35, .15], [-2.5, .55], [-4.8, 1.7]];
      if (!l.bad) { right(); points((l.wet ? 10 : 20 + quick * 10) * times()); sound.good(Math.min(8, combo)); pop(l.wet ? 'SORRY!' : any(['LET IN', 'WELCOME', 'THAT’S REAL']), 'mint', l.x, 1.75, l.z); const p = pals[pals.length ? Math.random() * pals.length | 0 : 0]; if (p) p.hop = .8; ui.cmd({ who: '', text: l.wet ? 'Now it’s inside. Somebody has brought a towel.' : l.d.why, log: true }); await rest(combo < 5 && !endless ? 1.25 : .7); gateTo = 0; return; }
      /* it has a line on its back. Whoever opens it is hooked */
      ui.cmd({ who: '', text: late ? 'Nobody said no, so it went in.' : 'It goes in. And then it turns around.', log: true }); const v = pals.find(p => p.k === l.d.k) || pals[0]; await wait(.42); l.path = [[v.x + .5, v.z + .25]]; l.v = 4.2; await wait(.34); sound.gasp(); v.mood = 'ouch'; v.sq = -.3; await wait(.2); sorted++; ui.goal(sorted, total, 'letters'); stats.wrong++; hurt(); pop('HOOKED!', 'red big', v.x + .4, 2.1, v.z);
      v.fly = 0; l.st = 'pull'; l.from = [l.x, l.y, l.z]; v.from = [v.x, 0, v.z]; sound.whoosh(.8, true); big.open = 1; await wait(.75); splash(2.2, -9, 1.3); sound.chomp(); await line2('', OOPS[l.d.k], 1.7, { tip: l.d.why }); v.fly = -1; v.back = 1; v.wet = 9; v.mood = 'sad'; v.x = v.from[0]; v.z = EDGE + .1; gateTo = 0; big.open = 0; return;
    }
    /* back into the sea it came from */
    act(hero, 'throw'); plate = 1; sound.spring(); l.st = 'fly'; l.t = 0; l.from = [l.x, .1, l.z]; l.yaw = 0; litTo = 0; quake(.12);
    if (l.bad) { right(); points((20 + quick * 10) * times()); sound.good(Math.min(8, combo)); stats.back++; pop(any(['BACK TO SENDER', 'NOT TODAY', 'NICE TRY']), 'gold', l.x, 1.9, l.z); ui.cmd({ who: '', text: l.d.why, log: true }); fx.burst(l.x, 1.0, l.z, 7, [C.gold, C.white], 3, .1); await rest(combo < 5 && !endless ? 1.35 : .8); }
    else { combo = 0; ui.score(score, 1); stats.wet++; sound.bad(); pop('THAT WAS REAL', 'red', l.x, 1.9, l.z); ui.cmd({ who: '', text: 'That one was real. It can swim, luckily.', log: true, tip: l.d.why }); const q = newLetter(l.d, Math.min(2, queue.length)); q.wet = any(WET); q.z = slot(4)[1] - 1; queue.splice(Math.min(2, queue.length), 0, q); queue.forEach((p, j) => { p.to = slot(j); }); await rest(1.7); }
  }

  /* ---------- part 2: the hooks ---------- */
  const HP = () => endless ? 5 + Math.min(4, night) : 9, level = () => big.hp > big.max * .67 ? 0 : big.hp > big.max * .34 ? 1 : 2;
  const crown = () => ui.foes(Array.from({ length: big.max }, (_, i) => i < big.hp ? '' : 'gone')), rate = () => 1 + (endless ? Math.min(1.2, night * .21) : 0) - ease0 * .16;
  async function fight() {
    phase = 'intro'; view = 'quay'; crew = CREW.map((c, i) => ({ ...c, i, x: SPOT[i], z: -.42 + (i % 2) * .22, hx: SPOT[i], hz: -.42 + (i % 2) * .22, y: 0, yaw: PI, vx: 0, vz: 0, st: 'home', t: 0, act: '', b: createBody(PI), hop: 0, sq: 0, wet: 0, mood: 'calm', ph: i * 1.9 })); hooks = []; shots = []; wins = []; planes = 1; chain = 0; wake = 0; Object.assign(hero, { x: 0, z: 1.35, vx: 0, vz: 0, hold: '', stun: 0 }); act(hero, ''); big = { x: 0, z: -7.3, s: 1.8, y: -8, up: -.45, open: 0, mood: 'loud', cast: 0, hurt: 0, yaw: 0, tx: 0, max: HP(), hp: HP(), w: 0 }; crown(); ui.bag(planes, false, 1); ui.tip(null); ui.cmd(null); ui.clock(-1); ui.goal(-1); sound.tune('king', 1 + (endless ? Math.min(.2, night * .04) : 0));
    ui.banner('The hooks', endless ? 'Then the king' : 'He’s doing it himself now', 'city'); sound.omen(); await wait(.5); splash(0, -5.4, 2.4); big.open = 1; sound.roar(); quake(.8); await wait(1.1); big.open = 0; phase = 'fight'; castIn = .3; winIn = 5; if (!told.hook) ui.tip(['Run to the hook, then', 'A']);
  }
  const busy = f => hooks.some(h => h.f === f && h.st !== 'cut') || f.st !== 'home';
  function cast() {
    const free = crew.filter(f => !busy(f)); if (!free.length) return; const far = free.filter(f => Math.abs(f.x - hero.x) > 1.2), f = any(far.length && Math.random() < .7 ? far : free), k = any(BAITS), T = (told.hook ? 2.4 : 4.2) / rate() - level() * .27; big.cast = -1; big.aim = f.x; sound.whoosh(.5, true);
    hooks.push({ kind: k, f, st: 'wind', t: 0, T, x: f.hx + rand(-.15, .15), z: HOOKZ, y: 1.35, from: null }); if (Math.random() < .3) ui.say(any(DEAR), true, 'side');
  }
  /* what a press on A would do right now */
  const reach = () => { let best = null, bd = 1.12; for (const h of hooks) { if (h.st !== 'hang' && h.st !== 'pull' && !(h.st === 'cast' && h.t > .4)) continue; const l = Math.abs((h.st === 'pull' ? h.f.x : h.x) - hero.x) + Math.max(0, hero.z - 1.5); if (l < bd) { bd = l; best = h; } } return best; };
  const shut = () => wins.find(w => w.st === 'stand' && Math.hypot(w.x - hero.x, w.z - hero.z) < 1.4);
  function strike() {
    if (hero.stun > 0) return; const h = reach(); if (h) return cut(h); if (hero.hold) { if (big.hurt > 0 || big.dive) { sound.reach(); return; } act(hero, 'throw'); hero.yaw = Math.atan2(big.x - hero.x, big.z - hero.z); sound.fling(true); shots.push({ kind: hero.hold, t: 0, T: .52, from: [hero.x - .1, 1.6, hero.z - .3] }); hero.hold = ''; return; }
    const w = shut(); if (w) { w.st = 'shut'; w.t = 0; sound.close(); points(10); pop('CLOSED', 'small mint', w.x, 1.9, w.z); act(hero, 'push'); return; } act(hero, 'reach'); sound.reach();
  }
  function cut(h) {
    const saved = h.st === 'pull', close = h.st === 'hang' && h.T - h.t < .5; h.st = 'cut'; h.t = 0; told.hook = 1; combo++; chain++; stats.cut++; sound.snip(); act(hero, 'reach'); hero.yaw = Math.atan2(h.x - hero.x, -1.4 - hero.z); for (let i = 1; i < 6; i++) fx.add({ k: 3, x: lerp(hero.x, h.x, i / 6), y: 1.25, z: lerp(hero.z, saved ? h.f.z : h.z, i / 6), life: .16 + i * .03, size: .2, c: C.white, vr: 6 }); sound.caught(close, Math.min(9, combo)); fx.burst(h.x, h.y + .3, saved ? h.f.z : h.z, 10, [C.white, C.gold, C.mint], 4, .11); fx.ring(h.x, h.y, h.z, C.gold, .2, 1.2, .3, false, .16); stop = .05; quake(.18); buzz(15);
    if (saved) { h.f.st = 'home'; h.f.y = 0; h.f.mood = 'sad'; h.f.hop = .5; points(15 * times()); pop('SAVED!', 'mint', h.f.x, 2.1, h.f.z); }
    else { points((close ? 40 : 20) * times()); pop(close ? 'JUST IN TIME' : any(['CUT!', 'LOOK TWICE', 'NOT THIS ONE']), close ? 'gold big' : 'gold', h.x, 2.1, h.z); h.f.st = 'home'; h.f.mood = 'calm'; h.f.hop = .3; }
    if (!hero.hold || !saved) hero.hold = h.kind; if (chain % 4 === 0 && planes < 3) { planes++; ui.bag(planes, true, 1); }
    ui.tip(told.throw ? null : ['A', 'throws it back at him']); hooks = hooks.filter(q => q !== h); hooks.push(h);
  }
  function hitKing() {
    big.hp--; big.hurt = .95; big.mood = 'ouch'; big.sq = .28; big.open = .8; big.cast = 0; crown(); combo++; points(30 * times()); stats.hit++; told.throw = 1; ui.tip(null); sound.out(1, 9 - big.hp); quake(.45); stop = .08; buzz(25); const [x, y, z] = [big.x, big.y + 2.3 * big.s, big.z + 1.6 * big.s]; fx.burst(x, y, z, 22, [C.gold, C.white, C.mint, C.red], 7, .2); fx.ring(x, y, z, C.gold, .5, 3.4, .4, false, .14); pop(any(['BACK TO SENDER', 'RETURNED', 'NO, THANK YOU']), 'gold big', x, y + 1.2, z);
    if (big.hp <= 0) { phase = 'over'; hooks = []; for (const w of wins) { w.st = 'shut'; w.t = 0; } return; } if (big.hp === Math.floor(big.max * .67) || big.hp === Math.floor(big.max * .34)) { big.dive = .001; for (const h of hooks) if (h.st !== 'cut') { h.st = 'cut'; h.t = 0; if (h.f.st !== 'sea') { h.f.st = 'home'; h.f.y = 0; } } }
  }
  /* the paper plane: everybody looks up, and nobody bites */
  function look2() {
    if (planes <= 0 || phase !== 'fight' || wake > 0) { sound.nope(); return; } planes--; ui.bag(planes, false, 1); wake = 2.6; act(hero, 'throw'); sound.fling(false); sound.whistle(1); pop('LOOK TWICE!', 'mint big', hero.x, 2.4, hero.z); fx.ring(hero.x, .05, hero.z, C.mint, .3, 9, .7, true, .06);
    for (const h of hooks) if (h.st !== 'cut') { h.st = 'cut'; h.t = 0; points(10 * times()); if (h.f.st !== 'sea') { h.f.st = 'home'; h.f.y = 0; h.f.hop = .6; h.f.mood = 'calm'; } }
  }
  function fightStep(dt) {
    /* him */
    if (hero.stun > 0) { hero.stun -= dt; hero.vx *= Math.exp(-dt * 9); hero.vz *= Math.exp(-dt * 9); if (hero.stun <= 0) act(hero, ''); } else if (phase === 'fight') { const l = Math.min(1, Math.hypot(inp.x, inp.y)), a = Math.atan2(inp.x, inp.y), sp = l > .15 ? 5.1 * l : 0, k = 1 - Math.exp(-dt * 13); hero.vx += (Math.sin(a) * sp - hero.vx) * k; hero.vz += (Math.cos(a) * sp - hero.vz) * k; if (sp) { hero.yaw = a; if (hero.act === 'got' || hero.act === 'reach' && hero.t > .15) act(hero, ''); } else if (hero.act === '' && hero.t > .25) hero.yaw = PI; }
    hero.x = clamp(hero.x + hero.vx * dt, -3.95, 3.95); hero.z = clamp(hero.z + hero.vz * dt, .5, 2.35); for (const w of wins) if (w.st === 'stand') { const dx = hero.x - w.x, dz = hero.z - w.z, px = 1.0 - Math.abs(dx), pz = .42 - Math.abs(dz); if (px > 0 && pz > 0) { if (px < pz) hero.x += px * Math.sign(dx || 1); else hero.z += pz * Math.sign(dz || 1); } } hero.walk = (hero.walk || 0) + Math.hypot(hero.vx, hero.vz) * dt; if (hero.walk > 1.05) { hero.walk = 0; sound.step(false); } if ((hero.act === 'got' || hero.act === 'throw' || hero.act === 'reach' || hero.act === 'push') && hero.t > .38) act(hero, '');
    /* the king */
    big.t = (big.t || 0) + dt; if (big.hurt > 0) { big.hurt -= dt; if (big.hurt <= 0) { big.mood = 'loud'; big.open = 0; } } if (big.dive) { big.dive += dt; big.up = -6.5; if (big.dive > .5 && !big.dived) { big.dived = 1; splash(big.x, big.z + 1.5, 2); } if (big.dive > 2.0) { big.dive = 0; big.dived = 0; big.up = -.35; big.x = rand(-1.2, 1.2); splash(big.x, big.z + 1.5, 2.2); sound.roar(); quake(.7); big.open = 1; const l = level(); ui.banner(l === 1 ? 'Two at once' : 'Everything at once', l === 1 ? 'Watch out for the windows' : 'He’s out of patience', 'job'); castIn = 1; winIn = 1.6; setOpen(); } } big.tx = clamp((big.aim ?? 0) * .3, -1.2, 1.2); big.x += (big.tx - big.x) * (1 - Math.exp(-dt * 1.1)); big.sq = (big.sq || 0) * Math.exp(-dt * 6); big.cast *= Math.exp(-dt * 3.2);
    wake = Math.max(0, wake - dt); if (phase !== 'fight') return; const n = hooks.filter(h => h.st !== 'cut').length, most = [1, 2, 3][level()] - (ease0 > 1 ? 1 : 0); castIn -= dt; if (castIn <= 0 && n < Math.max(1, most) && !big.dive && big.hurt <= 0 && wake <= 0) { cast(); castIn = [.85, .7, .5][level()] / rate() + (n ? .45 : 0) + rand(0, .3); }
    /* windows that nobody has opened */
    if (level() > 0 && !big.dive) { winIn -= dt; if (winIn <= 0 && wins.filter(w => w.st !== 'shut').length < level() + 1) { winIn = rand(2.6, 4.2) / rate(); wins.push({ x: clamp(hero.x + hero.vx * .35 + rand(-.7, .7), -3.5, 3.5), z: clamp(hero.z + rand(-.4, .4), .7, 2.2), st: 'fall', t: 0, i: Math.random() * 3 | 0, life: 7 }); sound.warn(true); const w = wins[wins.length - 1]; for (const o of wins) if (o !== w && Math.abs(o.x - w.x) < 1.9 && Math.abs(o.z - w.z) < .8) { w.x = o.x + (o.x > 0 ? -2.1 : 2.1); w.z = 1.4; } } }
    for (const w of wins) { w.t += dt; if (w.st === 'fall' && w.t >= .95) { w.st = 'stand'; w.t = 0; sound.thud(); sound.beep(); quake(.25); fx.dust(w.x, w.z + .2, 8); if (Math.abs(w.x - hero.x) < 1.0 && Math.abs(w.z - hero.z) < .55 && hero.stun <= 0) { hero.stun = .8; act(hero, 'hurt'); combo = 0; ui.score(score, 1); sound.block(); pop('POP-UP!', 'red', hero.x, 2.2, hero.z); hero.vz = 3; } } else if (w.st === 'stand' && w.t > w.life) { w.st = 'shut'; w.t = 0; } } wins = wins.filter(w => w.st !== 'shut' || w.t < .22);
    /* lines, baits, and whoever is looking at them */
    for (const h of hooks) {
      h.t += dt; const f = h.f; if (h.st === 'wind') { if (h.t > .34) { h.st = 'cast'; h.t = 0; big.cast = 1; h.from = tip(big, time); sound.fling(false); } } else if (h.st === 'cast') { if (h.t >= .55) { h.st = 'hang'; h.t = 0; sound.plop(2); f.st = 'drawn'; f.mood = 'calm'; if (Math.random() < .4) ui.say(any(BITE[h.kind]), true, 'side'); } }
      else if (h.st === 'hang') { const q = clamp(h.t / h.T, 0, 1); f.z = lerp(f.hz, h.z + .42, ease(q)); f.x = lerp(f.hx, h.x, ease(q)); f.yaw = PI; if (h.T - h.t < .9 && !h.warned) { h.warned = 1; sound.warn(false); } if (h.t >= h.T) { h.st = 'pull'; h.t = 0; f.st = 'hooked'; f.mood = 'ouch'; f.sq = -.3; sound.gasp(); pop('HOOKED!', 'red', f.x, 2.1, f.z); } }
      else if (h.st === 'pull') { const v = (.75 + h.t * .55) * rate(); f.z -= v * dt; f.y = f.z < EDGE + .1 ? Math.max(0, (EDGE + .1 - f.z) * .5) : Math.abs(Math.sin(h.t * 14)) * .07; h.x = f.x; h.z = f.z - .2; if (Math.random() < .3) fx.dust(f.x, f.z + .3, 1); if (f.z < EDGE - .75) { h.st = 'cut'; h.t = 0; f.st = 'sea'; f.t = 0; f.y = 0; splash(f.x, EDGE - .9, 1.2); hurt(); stats.sea++; if (hearts <= 0) { phase = 'lost'; } } }
    } hooks = hooks.filter(h => h.st !== 'cut' || h.t < .5);
    for (const s of shots) { s.t += dt; if (s.t >= s.T && !s.hit) { s.hit = 1; hitKing(); } } shots = shots.filter(s => !s.hit);
  }
  const setOpen = () => { const b = big; wait(.8).then(() => { b.open = 0; }); };
  function crewStep(dt) {
    for (const f of crew) {
      f.t += dt; f.sq *= Math.exp(-dt * 7); f.hop = Math.max(0, f.hop - dt * 1.4); f.wet = Math.max(0, f.wet - dt); f.vx = f.vz = 0; if (f.wet > 0 && f.st !== 'sea') drip(f.x, f.y, f.z);
      if (f.st === 'sea') { if (f.t > 2.1) { f.st = 'climb'; f.t = 0; f.wet = 7; f.x = f.hx; f.z = EDGE - .2; f.mood = 'sad'; } } else if (f.st === 'home' || f.st === 'climb') { const dx = f.hx - f.x, dz = f.hz - f.z, l = Math.hypot(dx, dz), s = 2.3 * dt; if (l > s) { f.x += dx / l * s; f.z += dz / l * s; f.vx = dx / l * 2.3; f.vz = dz / l * 2.3; f.yaw = Math.atan2(dx, dz); if (f.kind && f.hop <= .02) f.hop = .4; } else { f.x = f.hx; f.z = f.hz; f.st = 'home'; f.yaw = wake > 0 ? Math.atan2(hero.x - f.x, hero.z - f.z) : PI + Math.sin(time * .6 + f.ph) * .35; } f.y = 0; }
    }
  }

  /* ---------- part 3: everybody pulls ---------- */
  const PLEASE = ['Dear customer, please let go.', 'Your grip expires in ten seconds.', 'This is not a scam. Let go.', 'You’ve been selected to fall in.', 'Last chance. Let go now!'], WIN = [.095, .22];
  const broad = () => clamp((G.aspect - .78) / .55, 0, 1), place = i => { const w = broad(), d = i % 2 ? 1 : -1, r = i >> 1; return [hero.x + d * (lerp(.74, .98, w) + r * lerp(.2, .62, w)), hero.z + lerp(1.05, .62, w) + r * lerp(.92, .4, w) + (i % 2) * lerp(.42, .2, w)]; };
  const beat = () => Math.max(endless ? .6 : .82, 1.12 - P.n * .02 - (endless ? Math.min(.4, night * .075) : 0) + ease0 * .06);
  async function tug() {
    phase = 'intro'; view = 'pull'; P = { k: .36, see: .36, n: 0, see2: 0, ok: 0, next: .9, ring: null, heave: 0, slip: 0, list: [], count: 0, tap: 0, fly: -1, last: '' }; Object.assign(hero, { x: 0, z: EDGE + .8, yaw: 0, vx: 0, vz: 0, stun: 0, hold: '' }); act(hero, 'held'); hen = { x: -.36, z: hero.z + .5, yaw: PI };
    big = { x: 0, z: -7.4, s: 1.8, y: -.5, up: -.45, open: .5, mood: 'loud', cast: 0, yaw: 0, max: 1, hp: 1, w: 0 }; ui.foes([]); ui.bag(-1); ui.goal(-1); ui.cmd(null); sound.tune('king', 1.1 + (endless ? Math.min(.2, night * .04) : 0)); ui.banner('Pull!', endless ? 'And now he’s got you' : 'He’s got you. Don’t let go', 'city'); sound.roar(); quake(.7); ui.tip(['A', 'when the ring closes']); await wait(1.5); big.open = 0; phase = 'pull';
  }
  function join() { const c = CHAIN[P.n], i = P.n++; if (!c) return; const [x, z] = place(i); P.list.push({ ...c, i, x: Math.sign(x) * 5.2, z: z + 1.6, y: 0, yaw: 0, vx: 0, vz: 0, st: 'run', t: 0, act: '', b: createBody(0), hop: 0, sq: 0, wet: 0, mood: 'calm', ph: i * 1.7, hx: x, hz: z }); sound.cheerlet(i % 5); ui.say(c.line, true, 'low'); }
  function pulled(r) { /* r: 2 = right on time, 1 = good, 0 = missed */
    const g = P.ring; P.ring = null; P.next = r ? .34 : .75; P.count++; const x = hero.x, z = hero.z; if (!r) { combo = 0; ui.score(score, 1); P.k -= g.kind === 'jerk' ? .13 : .085; P.slip = 1; sound.bad(); quake(.35); fx.dust(x, z, 10); pop(g.kind === 'jerk' ? 'SLIPPING!' : g.early ? 'TOO EARLY' : 'TOO LATE', 'red', x, 2.0, z); for (const f of P.list) f.slip = 1; return; }
    combo++; stats.pull++; points((r === 2 ? 40 : 20) * times()); P.heave = 1; if (g.kind === 'jerk') { sound.block(); P.k += .02; pop('HELD!', 'mint', x, 2.0, z); } else { sound.tug(Math.min(1, P.n / 8)); sound.caught(r === 2, Math.min(9, combo)); P.k = Math.min(.34 + P.n * .075, P.k + (r === 2 ? .12 : .085)); big.sq = .1; pop(r === 2 ? any(['HEAVE!', 'TOGETHER!', 'YES!']) : any(['PULL!', 'GOOD!']), r === 2 ? 'gold big' : 'gold', x, 2.0, z); } fx.ring(x, 1.0, z + .4, r === 2 ? C.gold : C.white, .3, 1.7, .3, false, .16); buzz(r === 2 ? 22 : 12); quake(.15);
    P.ok++; if (P.n >= CHAIN.length) { if (P.ok >= 2) mash(); } else if (P.ok >= (P.n && !endless ? 2 : 1)) { P.ok = 0; join(); }
  }
  function grip(k) {
    if (phase === 'mash') { if (k !== 'a') return; P.tap += .072; P.heave = 1; sound.tug(P.tap); buzz(8); fx.dust(hero.x + rand(-1, 1), hero.z + rand(0, 2), 2); points(5); big.sq = .08; if (P.tap >= 1) yank(); return; }
    const g = P.ring; if (phase !== 'pull' || !g || g.t < .22) { sound.reach(); return; } const d = Math.abs(g.T - g.t); if ((k === 'a') !== (g.kind === 'pull')) { g.early = false; pulled(0); return; } g.early = g.t < g.T; pulled(d <= WIN[0] ? 2 : d <= WIN[1] ? 1 : 0);
  }
  function mash() { phase = 'mash'; P.ring = null; P.tap = .12; big.mood = 'ouch'; big.open = .6; sound.stands(1); ui.banner('Everybody!', 'As fast as you can', 'duel'); ui.tip(['A', 'A', 'A']); }
  async function yank() { phase = 'fly'; ui.tip(null); ui.clock(-1); P.fly = 0; P.from = [big.x, big.y, big.z]; slow = .55; sound.tune(''); sound.spring(); sound.roar(); quake(1.2); splash(big.x, big.z + 1.4, 3); ui.say('Dear… dear… oh dear.', true, 'low'); buzz([30, 30, 80]); for (const f of P.list) act(f, 'flat'); act(hero, 'flat'); points(100); await wait(.62); irisTo = 0; }
  function tugStep(dt) {
    P.heave *= Math.exp(-dt * 5.5); P.slip *= Math.exp(-dt * 3.4); P.see += (P.k - P.see) * (1 - Math.exp(-dt * 7)); P.see2 += (P.n - P.see2) * (1 - Math.exp(-dt * 2.4)); hero.z = lerp(EDGE + .32, EDGE + 1.7, P.see); big.sq = (big.sq || 0) * Math.exp(-dt * 6); big.cast *= Math.exp(-dt * 3);
    if (P.fly >= 0) { P.fly += dt / .95; const q = P.fly; big.up = big.y = lerp(P.from[1], 1.5, q) + Math.sin(Math.min(1, q) * PI) * 6.4; big.z = lerp(P.from[2], 8.5, q); big.pitch = q * 1.1; big.open = 1; } else { big.z = lerp(-7.7, -5.7, P.see); big.up = lerp(-.95, .45, P.see); }
    for (const f of P.list) { f.t += dt; f.slip = (f.slip || 0) * Math.exp(-dt * 3); f.hop = Math.max(0, f.hop - dt * 1.4); const [x, z] = place(f.i), dx = x - f.x, dz = z - f.z, l = Math.hypot(dx, dz), v = f.st === 'run' ? 6.2 : 9, s = v * dt; if (l > s && f.st === 'run') { f.vx = dx / l * v; f.vz = dz / l * v; f.x += dx / l * s; f.z += dz / l * s; f.yaw = Math.atan2(dx, dz); if (f.kind && f.hop < .02) f.hop = .4; } else { if (f.st === 'run') { f.st = 'on'; act(f, 'haul'); sound.thud(); f.sq = -.2; fx.dust(x, z, 5); } f.x = x; f.z = z; f.vx = f.vz = 0; f.yaw += (Math.sign(x - hero.x) * .16 - f.yaw) * Math.min(1, dt * 9); } f.sq *= Math.exp(-dt * 7); f.mood = f.slip > .3 ? 'ouch' : 'calm'; }
    Object.assign(hen, { x: hero.x - .4, z: hero.z + .52, yaw: PI + .35 }); if (phase === 'mash') { P.tap = Math.max(.05, P.tap - dt * .1); ui.clock(P.tap); return; } if (phase !== 'pull') return; ui.clock(clamp(P.see, 0, 1)); P.k -= dt * (.03 + (endless ? Math.min(.02, night * .005) : 0)) * (1 - ease0 * .2);
    if (P.k <= 0) { P.k = .3; P.ring = null; P.next = 1.2; P.slip = 1; splash(hero.x, EDGE - .4, .8); hurt(); pop('ALMOST!', 'red big', hero.x, 2.1, hero.z); if (hearts <= 0) phase = 'lost'; return; }
    if (P.ring) { P.ring.t += dt; if (P.ring.t > P.ring.T + WIN[1]) pulled(0); } else { P.next -= dt; if (P.next <= 0) { const jerk = P.count > 2 && P.last !== 'jerk' && Math.random() < (endless ? .34 : .27); P.last = jerk ? 'jerk' : 'pull'; P.ring = { kind: P.last, t: 0, T: beat() + (jerk ? .12 : 0) }; if (jerk) { big.open = .9; big.cast = -1; sound.warn(true); if (!told.jerk) { told.jerk = 1; ui.tip(['B', 'Red ring: hold on']); } ui.say(any(PLEASE), true, 'low'); wait(.7).then(() => { if (phase === 'pull') big.open = 0; }); } else if (told.jerk || P.count > 3) ui.tip(null); } }
  }
  function drawPull(dt) {
    const h = [hero.x, .94, hero.z + .6], ends = [h, h]; for (const f of P.list) {
      const k = P.heave, q = f.slip || 0; if (f.monkey) monkey(K, f.x, Math.abs(Math.sin(time * 9)) * .06, f.z, f.yaw, time, f.st === 'run' ? 1 : 0); else if (f.kind) { f.face = f.yaw; f.sq += Math.sin(time * 17 + f.ph) * .004 - k * .02; figure(f, dt); } else { pose(f.b, { x: f.x, z: f.z, y: 0, vx: f.vx, vz: f.vz, yaw: f.yaw, act: f.act, t: f.t, k, q, turn: 12, face: 'mean' }, dt, time); f.b.bare = true; drawToy(G, f.look, f.b); } G.fx(15, f.x, .013, f.z, .55, C.night, .42); if (f.st !== 'on' || P.fly >= 0) continue;
      const d = f.i % 2, y = f.kind ? .5 : f.monkey ? .62 : .97 + k * .02, a = ends[d], b = [f.x - (f.i % 2 ? 1 : -1) * .16, y, f.z + .1]; K.home(); K.bar(...a, ...b, .045, '#c99a62'); ends[d] = b;
    }
    if (P.fly < 0) for (const [i, a] of ends.entries()) if (a !== h) { K.bar(...a, a[0] + (i ? .1 : -.1), .32, a[2] + .5, .045, '#c99a62'); K.bar(a[0] + (i ? .1 : -.1), .32, a[2] + .5, a[0] + (i ? .3 : -.3), .05, a[2] + .85, .045, '#c99a62'); K.ring(a[0] + (i ? .5 : -.5), .05, a[2] + .95, .2, .045, '#b98a52', { rx: PI / 2 }); } else if (P.n < 2) K.bar(...h, h[0] + (i ? .12 : -.12), .05, h[2] + .7, .04, '#c99a62');
    const T = tip(big, time), n = [hero.x + .02, 1.02, hero.z - .22]; if (P.fly < .3) line(K, T, n, P.fly >= 0 ? .4 : .04, '#eafcff', .95, .018); G.fx(3, n[0], n[1] + .2, n[2], .24 + Math.sin(time * 11) * .05, C.white, .9);
    chicken(K, { ...hen, s: 1.1, flap: 1, run: .5, tip: -.25 - P.heave * .2, look: 0 }, time); G.fx(15, hen.x, .013, hen.z, .3, C.night, .35);
    const g = P.ring; if (g) { const left = Math.max(0, 1 - g.t / g.T), jerk = g.kind === 'jerk', hit = Math.abs(g.T - g.t) < WIN[1], c = jerk ? C.red : hit ? C.mint : C.gold, y = 1.05, z = hero.z + .5; G.fx(1, hero.x, y, z, .74, c, .95, 0, 1, .12); G.fx(1, hero.x, y, z, .74 + left * 2.1, c, .85, 0, 1, .075); G.fx(0, hero.x, y, z - .1, 1.1, c, .22); if (jerk) G.fx(0, big.x, big.y + 2, big.z + 1.6, 4.2, C.red, .22 + Math.sin(time * 20) * .1); }
    G.env.lamp = [1.75, 2.75, -1.05, 1.25];
  }

  /* ---------- the end of a part ---------- */
  async function fail() { mode = 'fail'; phase = 'down'; ui.cmd(null); ui.clock(-1); ui.tip(null); ui.bag(-1); ui.goal(-1); act(hero, 'slump'); big.mood = 'calm'; big.open = 1; sound.tune(''); sound.lose(); await wait(1.7); mode = 'over'; ease0 = Math.min(3, ease0 + 1); ui.over({ won: false, score, stage, night, endless, sorted, total, left: big.hp, stats: { ...stats } }); }
  async function run() {
    if (stage === 0) { await mail(); if (mode !== 'play') return; ui.banner('All sorted', stats.wrong ? 'Almost nobody got wet.' : 'Everybody’s dry.', 'done'); sound.win(); act(hero, 'party'); points(hearts * 40); if (!calm) fx.confetti(40, -1, 0); await wait(2.4); }
    else if (stage === 2) { await tug(); while (phase === 'pull' || phase === 'mash') await wait(.05); if (phase === 'lost') return fail(); if (mode !== 'play') return; await wait(.5); sound.thud(); sound.crash(); quake(1.4); points(hearts * 60); await wait(.35); }
    else { await fight(); while (phase === 'fight') await wait(.05); if (phase === 'lost') return fail(); if (mode !== 'play') return; ui.tip(null); ui.bag(-1); big.open = 1; big.mood = 'ouch'; sound.tune(''); sound.roar(); quake(1); await wait(1.0); big.up = -7.5; await wait(.3); splash(big.x, big.z + 1.5, 2.6); act(hero, 'party'); for (const f of crew) { f.hop = .9; f.mood = 'calm'; if (f.look) act(f, 'party'); } sound.win(); ui.banner('Gone', stats.sea ? 'And everybody’s climbed out again.' : 'And nobody even got wet.', 'done'); points(hearts * 60); if (!calm) fx.confetti(60, 0, 0); await wait(2.6); }
    irisTo = 0; await wait(.7); const stars = lost === 0 ? 3 : lost <= 2 ? 2 : 1;
    if (endless) { if (stage === 2) { night++; if (night < 4) hearts = Math.min(HEARTS, hearts + 1); } stage = (stage + 1) % 3; open(); run(); } else { mode = 'done'; ease0 = 0; ui.hearts(0, 0); ui.foes([]); ui.goal(-1); finish && finish({ won: true, stage, score, stars, stats: { ...stats } }); }
  }
  function open() {
    buildHarbour(G, 'night', { pier: stage === 0 }); G.look = { focus: .52, blur: .5, bloom: .42, vig: .42 }; timers = []; fx.clear(); iris = 0; irisTo = 1; seen = ''; stop = 0; shake = 0; slow = 1; combo = 0; ask = null; cur = null; lit = litTo = gate = gateTo = plate = 0; hooks = []; shots = []; wins = []; crew = []; queue = []; P = null; hero = { x: DESK[0], z: DESK[1], y: 0, yaw: -1.35, vx: 0, vz: 0, act: '', t: 0, tool: '', hold: '', stun: 0 }; Object.assign(me, createBody(-1.35)); hen = { x: 1.5, z: .35, yaw: -.9 };
    big = { x: 2.3, y: -5.4, z: -11.5, s: 1.35, up: -4.35, open: 0, mood: 'calm', cast: 0, yaw: -.2, max: HP(), hp: HP() };
    pals = [['price', 'money', -2.55, -.95], ['later', 'hurry', -3.25, .05], ['safe', 'fear', -3.55, -.95], ['', 'love', -4.35, -.35], ['stamp', 'gift', -2.45, .75]].map(([kind, k, x, z], i) => ({ kind, k, x, z, hx: x, hz: z, y: 0, s: .62, hop: 0, sq: 0, mood: 'calm', ph: i * 1.7, wet: 0, fly: -1, look: kind ? undefined : FOUNDER, b: createBody(.6), t: 0 }));
    ui.hearts(hearts, HEARTS); ui.score(score, 1); ui.foes([]); ui.bag(-1); ui.goal(-1); ui.clock(-1); ui.duel(-1); ui.want(null); ui.tip(null); ui.cmd(null); ui.sparks(-1);
  }

  /* ---------- every moment ---------- */
  function tick(dt) {
    for (let i = timers.length - 1; i >= 0; i--) { const t = timers[i]; t.t -= dt; if (t.min) t.min = Math.max(0, t.min - dt); if (t.t <= 0 || t.skip && !t.min) { timers.splice(i, 1); t.r(); } } hero.t += dt;
    big.y += (big.up - big.y) * (1 - Math.exp(-dt * (big.up > big.y ? 3.4 : 4.5)));
    if (stage === 0) {
      gate += (gateTo - gate) * (1 - Math.exp(-dt * 9)); plate *= Math.exp(-dt * 5); lit += (litTo - lit) * (1 - Math.exp(-dt * 8)); const up = inp.y < -.55; if (up && !upHeld) light(); upHeld = up;
      if (ask && !ask.over) { if (!ask.stop) ask.t -= dt; ui.clock(ask.stop ? -1 : clamp(ask.t / ask.T, 0, 1)); if (ask.t <= 0) settle('late'); }
      for (const l of [cur, ...queue]) if (l) letterStep(l, dt); if (hero.act === 'throw' && hero.t > .5) act(hero, '');
      for (const p of pals) { p.t += dt; p.hop = Math.max(0, p.hop - dt * 1.4); p.sq *= Math.exp(-dt * 6); p.wet = Math.max(0, p.wet - dt); if (p.wet && p.fly < 0) drip(p.x, 0, p.z); if (p.back) { const dz = p.hz - p.z, dx = p.hx - p.x, l = Math.hypot(dx, dz), s = 1.8 * dt; if (l < s) { p.back = 0; p.mood = 'calm'; } else { p.x += dx / l * s; p.z += dz / l * s; if (p.hop < .02) p.hop = .4; } } if (p.fly >= 0) { p.fly += dt; const q = clamp(p.fly / .75, 0, 1); p.x = lerp(p.from[0], 2.2, q); p.z = lerp(p.from[2], -9, q); p.y = Math.sin(q * PI) * 3.4; } else p.y = 0; }
      if (!endless) big.up = Math.max(big.seen ? -1.5 : -4.35, big.seen ? -1.5 + clamp((sorted - 7) / 6, 0, 1) * .9 : -4.35); else big.up = -3.2 + Math.min(2, sorted * .3);
    } else if (stage === 2) { if (P) tugStep(dt); } else { fightStep(dt); crewStep(dt); }
  }
  function letterStep(l, dt) {
    l.t += dt; if (l.st === 'fly') { const q = l.t / .95, tx = l.bad ? big.x : 3.4, tz = l.bad ? big.z + 1.2 : -7.5; l.x = lerp(l.from[0], tx, q); l.z = lerp(l.from[2], tz, q); l.y = l.from[1] + Math.sin(Math.min(1, q) * PI) * 4.2 + q * (l.bad ? .6 : -.2); l.rx = -q * 13; l.rz = q * 4; if (l.bad) big.open = clamp(q * 2, 0, 1); if (q >= 1) { l.st = 'gone'; if (l.bad) { sound.chomp(); big.open = 0; big.sq = .12; if (big.y < -3) splash(tx, tz, 1.1); } else splash(tx, tz, 1); } return; }
    if (l.st === 'pull') { const q = clamp(l.t2 = (l.t2 || 0) + dt / .75, 0, 1); l.x = lerp(l.from[0], 2.2, q); l.z = lerp(l.from[2], -9.3, q); l.y = Math.sin(q * PI) * 3.6; l.rx = -q * 7; if (q >= 1) l.st = 'gone'; return; }
    const to = l.path ? l.path[0] : l.to; if (!to) return; const dx = to[0] - l.x, dz = to[1] - l.z, d = Math.hypot(dx, dz), s = l.v * dt; if (d <= s) { l.x = to[0]; l.z = to[1]; if (l.path) { l.path.shift(); if (!l.path.length) { l.path = null; if (l.st === 'in' && !l.bad) l.st = 'gone'; l.to = null; } } else if (l.there) { const r = l.there; l.there = null; r(); } l.run += (0 - l.run) * Math.min(1, dt * 12); } else { l.x += dx / d * s; l.z += dz / d * s; l.run += (1 - l.run) * Math.min(1, dt * 12); if (l.path) l.yaw = Math.atan2(dx, dz); }
    const quay = l.z > EDGE + .15; l.y += ((quay ? 0 : .14) - l.y) * Math.min(1, dt * 12); if (l.st === 'gate' && ask && ask.l === l) { const hurry = l.d.k === 'hurry'; l.hop = hurry ? 1 : .15; l.open = Math.max(0, Math.sin(time * 15)) * (l.t < 2 ? 1 : 0); }
  }

  /* ---------- the picture ---------- */
  function figure(f, dt) {
    const hop = Math.abs(Math.sin(f.hop * PI * 3)) * .32 * Math.min(1, f.hop * 3); if (f.kind) { worry(K, f.kind, { x: f.x, y: f.y + hop, z: f.z, yaw: f.face ?? f.yaw ?? 0, s: f.s, sq: f.sq + Math.sin(time * 3.4 + f.ph) * .022, mood: f.mood, open: f.mood === 'ouch' ? .8 : 0, look: [Math.sin(time * .8 + f.ph) * .4, 0], blink: (time * .31 + f.ph) % 1.9 < .06, w: f.mood === 'ouch' ? 1.2 : .25 + Math.sin(time * 2.4 + f.ph) * .2 + (f.hop > 0 ? .7 : 0), t: time + f.ph }); }
    else { const a = f.st === 'hooked' ? 'edge' : f.st === 'drawn' ? 'reach' : f.fly >= 0 ? 'edge' : f.wet > 3 ? 'slump' : f.act; if (f.act === 'party' && f.t > 9) f.act = ''; pose(f.b, { x: f.x, z: f.z, y: f.y + hop * .6, vx: f.vx || 0, vz: f.vz || 0, yaw: f.yaw ?? .6, act: a, t: f.t, turn: 9, face: a === 'edge' ? 'ouch' : f.hop > 0 ? 'happy' : 'calm' }, dt, time); f.b.bare = true; drawToy(G, f.look, f.b); }
    if (f.y < .8) G.fx(15, f.x, .013, f.z, f.kind ? .62 * f.s : .55, C.night, .42 * (1 - f.y));
  }
  function drawKing(t) { if (big.y < -6.2) return; king(K, { x: big.x, y: big.y + Math.sin(t * 1.1) * .08, z: big.z, s: big.s, pitch: big.pitch || 0, yaw: big.yaw + clamp((hero.x - big.x) * .035, -.25, .25), open: big.open, mood: big.mood, cast: big.cast, sq: big.sq || 0, look: [clamp((hero.x - big.x) * .14, -1, 1), -.45], blink: (t * .27) % 2.3 < .06, w: big.mood === 'ouch' ? .9 : big.cast * .5 }, t); const [x, y, z] = tip(big, t); G.fx(0, x, y, z, 1.25, [.93, 1, .5], .75); G.fx(0, x, y, z, 2.9, [.8, 1, .4], .16); if (big.y > -4) for (let i = 0; i < 3; i++) { const q = (t * .5 + i / 3) % 1; G.fx(11, big.x, .03, big.z + .5, big.s * (2.0 + q * 1.4), C.white, .3 * (1 - q), 0, 1, .06); } }
  function drawMail(dt) {
    /* the gate, the plate with a spring under it, the light */
    const [gx, gz] = GATE; K.home(); K.tube(gx - .95, .5, gz + .62, .11, .09, .5, '#2f3646', { gloss: .5 }); K.ball(gx - .95, 1.05, gz + .62, .12, lit > .5 ? '#ffe9b0' : gate > .5 ? '#4dffd0' : '#ff5a4a', { glow: .9 }); K.at(gx - .95, .78, gz + .62, 0, 1, 0, gate * 1.25); for (let i = 0; i < 7; i++) K.lo(.18 + i * .27, 0, 0, .136, .05, .035, .03, i % 2 ? '#fff6ea' : '#e8372c', { gloss: .5 }); K.home(); const u = plate * .85; K.tube(gx, .03 + u, gz, .52, .52, .035, '#e8b04a', { gloss: .6, c: .02 }); K.ring(gx, .07 + u, gz, .4, .035, '#fff0b8', { rx: PI / 2, gloss: .8 }); if (u > .05) for (let i = 0; i < 4; i++) K.ring(gx, u * (i + .5) / 4, gz, .3, .035, '#c9ced8', { rx: PI / 2 + (i % 2 ? .12 : -.12), gloss: .9 });
    for (const l of [...queue.slice().reverse(), cur]) if (l && l.st !== 'gone') {
      const at = cur === l && l.st === 'gate', yaw = at ? (l.lit ? PI * .92 * ease(lit) : Math.sin(time * 1.3) * .12) : l.yaw, hop = at && l.hop && ask ? Math.abs(Math.sin(time * (l.hop > .5 ? 13 : 4) + l.ph)) * .09 * l.hop : 0, o = { x: l.x, y: l.y + hop + (at || l.st === 'fly' ? .06 : 0), z: l.z, yaw, s: at || l.st === 'fly' || l.st === 'in' ? lerp(.95, 1.36, l.near = Math.min(1, (l.near || 0) + dt * 5)) : .95, run: l.st === 'fly' || l.st === 'pull' ? 0 : l.run, ph: l.ph, open: l.open, w: (l.w || 0) + Math.sin(time * 5 + l.ph) * .3, rx: l.rx, rz: l.rz + (at && l.hop > .5 && ask ? Math.sin(time * 26) * .03 : 0), wet: !!l.wet, bad: l.bad, mood: l.st === 'fly' ? 'ouch' : 'calm', look: at ? [.5, .1] : [0, -.1], blink: (time * .4 + l.ph) % 1.7 < .06 }; letter(K, { hat: l.d.h, c: l.d.c, air: l.d.air }, o, time); if (l.wet) drip(l.x, l.y, l.z); if (l.y < 1) G.fx(15, l.x, (l.z > EDGE ? 0 : .15) + .012, l.z, .5, C.night, .4);
      /* the line can only be seen when there's light on it */
      if (l.bad && (at && lit > .1 || l.st === 'pull')) { const a = back(o), t = tip(big, time), k = l.st === 'pull' ? 1 : lit; line(K, a, [lerp(a[0], t[0], k), lerp(a[1], t[1], k), lerp(a[2], t[2], k)], .5 * (1 - (l.st === 'pull' ? 1 : 0)), '#eafcff', 1, .016); if (at) G.fx(3, a[0], a[1] - .25, a[2], .3 * (1 + Math.sin(time * 9) * .2), C.white, lit); }
    }
    if (lit > .02 && cur) { const [bx, by, bz] = BEAM, x = cur.x, z = cur.z; G.fx(10, x, .03, z, 1.5, [1, .92, .6], .55 * lit); G.fx(0, x, 1.0, z, 1.7, [1, .93, .62], .32 * lit); for (let i = 1; i < 9; i++) { const q = i / 9 * .5; G.fx(0, lerp(x, bx, q), lerp(1.0, by, q), lerp(z, bz, q), .85 + i * .05, [1, .92, .6], .14 * lit); } }
    G.env.lamp = [lerp(1.75, cur ? cur.x + .5 : 0, lit), lerp(2.75, 2.1, lit), lerp(-1.05, (cur ? cur.z : 0) + 1.5, lit), 1.25 + lit * 1.6];
    for (const p of pals) { p.face = Math.atan2(cam.e[0] - p.x, cam.e[2] - p.z) * .6 + .5; p.yaw = p.look ? 1.1 : 0; figure(p, dt); if (p.fly >= 0) line(K, [p.x, p.y + 1, p.z], tip(big, time), 0, '#eafcff', .8, .014); }
    chicken(K, { ...hen, s: 1.05, look: Math.sin(time * .9) * .5, peck: Math.max(0, Math.sin(time * 5)) * (Math.sin(time * .8) > .5 ? 1 : 0) }, time); G.fx(15, hen.x, .013, hen.z, .28, C.night, .35);
  }
  function drawFight(dt) {
    for (const f of crew) if (f.st !== 'sea') { f.face = undefined; figure(f, dt); } else if (Math.random() < .25) fx.add({ k: 2, x: f.hx + rand(-.3, .3), y: .05, z: EDGE - .9 + rand(-.2, .2), vy: .7, life: .4, size: .05, c: C.white });
    const T = tip(big, time), near1 = phase === 'fight' ? reach() : null; for (const h of hooks) {
      let x = h.x, y = h.y, z = h.z; if (h.st === 'wind') continue; if (h.st === 'cast') { const q = clamp(h.t / .55, 0, 1), f = h.from || T; x = lerp(f[0], h.x, q); z = lerp(f[2], h.z, q); y = lerp(f[1], h.y, q) + Math.sin(q * PI) * 1.6; G.fx(11, h.x, .03, h.z, .75 + (1 - q) * .6, C.red, .8, 0, 1, .1); } else if (h.st === 'hang') y += Math.sin(time * 4 + h.x) * .07;
      if (h.st === 'cut') { const q = h.t / .5; line(K, T, [lerp(h.x, T[0], q * .8), lerp(h.y + .3, T[1], q) + Math.sin(q * 9) * .4 * (1 - q), lerp(h.z, T[2], q * .8)], .2, '#dff6ff', .7, .012 * (1 - q) + .004); continue; }
      line(K, T, [x, y + .3, z], h.st === 'pull' ? 0 : .5, '#eafcff', .85, .014); if (h.st !== 'pull') bait(K, h.kind, x, y, z, 1.05, time); else { G.fx(3, h.f.x, h.f.y + 1.5, h.f.z + .2, .35, C.red, .9, time * 9); } G.fx(15, x, .013, z, .3, C.night, .35);
      if (h.st === 'hang' || h.st === 'pull') { const left = h.st === 'hang' ? 1 - h.t / h.T : 0, hot = left < .32, c = near1 === h ? C.mint : hot ? C.red : C.gold, cy = h.st === 'pull' ? h.f.y + 1.0 : y, cz = h.st === 'pull' ? h.f.z + .3 : z + .25; G.fx(1, x, cy, cz, .62, c, .95, 0, 1, .1); if (h.st === 'hang') G.fx(1, x, cy, cz, .62 + left * 1.5, c, .8, 0, 1, .07); G.fx(0, x, cy, cz - .1, .9, c, .28); G.fx(6, x, cy + 1.0 + Math.sin(time * 7) * .08, cz, .24, c, 1, PI); }
    }
    for (const w of wins) { if (w.st === 'fall') { const q = w.t / .95; G.fx(12, w.x, .02, w.z, .9, C.red, .22 + .2 * Math.sin(time * 24)); G.fx(11, w.x, .03, w.z, 1.0, C.red, .9, 0, 1, .09); popup(K, w.x, .52 + (1 - q) * (1 - q) * 7, w.z, 1.15, 0, time, w.i, 0); } else { const k = w.st === 'shut' ? Math.max(.02, 1 - w.t / .2) : 1 + Math.sin(Math.min(1, w.t * 5) * PI) * .12; popup(K, w.x, .52 * k + .06, w.z, 1.15 * k, 0, time, w.i, -.05); G.fx(15, w.x, .013, w.z, .9 * k, C.night, .4, 0, 1.1); } }
    for (const s of shots) { const q = clamp(s.t / s.T, 0, 1), x = lerp(s.from[0], big.x, q), y = lerp(s.from[1], big.y + 2.1 * big.s, q) + Math.sin(q * PI) * 1.1, z = lerp(s.from[2], big.z + 1.7 * big.s, q); bait(K, s.kind, x, y, z, 1.25, time * 3); G.fx(0, x, y, z, 1.0, C.gold, .5); if (Math.random() < .7) fx.add({ k: 3, x, y, z, life: .35, size: .16, c: C.gold, vr: 5 }); }
    if (hero.hold) { bait(K, hero.hold, hero.x, 2.25 + Math.sin(time * 5) * .05, hero.z, .85, time); G.fx(0, hero.x, 2.2, hero.z, .8, C.gold, .4); if (big.hurt <= 0 && !big.dive && phase === 'fight') { G.fx(1, big.x, big.y + 2.1 * big.s, big.z + 1.9 * big.s, 1.5 + Math.sin(time * 6) * .12, C.gold, .8, 0, 1, .08); } }
    G.env.lamp = [1.75, 2.75, -1.05, 1.25];
  }
  function draw(dt) {
    G.begin(); sea(K, G, time, 'night', { quiet: stage > 0 }); drawKing(time); if (stage === 0) drawMail(dt); else if (stage === 1) drawFight(dt); else if (P) drawPull(dt);
    const act1 = hero.act, a = stage === 0 && !act1 && ask ? (ask.l.lit ? 'point' : 'think') : act1; pose(me, { x: hero.x, z: hero.z, y: 0, vx: hero.vx, vz: hero.vz, yaw: hero.yaw, act: a, t: hero.t, turn: 14, k: P ? P.heave : 0, q: P ? P.slip : 0, face: a === 'party' ? 'happy' : 'calm' }, dt, time); me.bare = true; drawToy(G, TODAY, me); G.fx(15, hero.x, .013, hero.z, .62, C.night, .45); if (stage === 1) G.fx(11, hero.x, .02, hero.z, .62, C.mint, .55, 0, 1, .1); fx.step(dt);
  }
  function camera(dt) {
    const wide = G.aspect > 1.4, tall = G.aspect < 1.02; let e, a, t = .4, r = 4; box += ((stage === 0 ? 1 : 0) - box) * (1 - Math.exp(-dt * 6)); const low = (tall ? .62 : .5) * box;
    if (view === 'mail') { e = [.55, 2.75, wide ? 5.0 : 5.5]; a = [wide ? -.65 : -.95, 1.12 - low, -1.3]; t = wide ? .4 : tall ? .42 : .4; } else if (view === 'pull') { const n = P ? P.see2 : 0, q = P ? Math.max(0, P.fly) : 0; const w = broad(); e = [0, lerp(2.7 + n * .15, 2.35 + n * .05, w), lerp(6.2 + n * .38, 5.9 + n * .17, w)]; a = [0, lerp(1.95, 1.75, w) + q * 2.6, -2.4 + q * 2]; t = wide ? .41 : .425 * clamp(1 / G.aspect, 1, 1.5); r = 3; } else { const k = clamp(hero.x * .16, -.6, .6); e = [k, 5.0, wide ? 8.7 : 9.1]; a = [k, wide ? 1.95 : 2.5, -2.7]; t = wide ? .41 : .425 * clamp(1 / G.aspect, 1, 1.5); r = 3; }
    const c = view !== seen ? 1 : 1 - Math.exp(-dt * r); seen = view; for (let i = 0; i < 3; i++) { cam.e[i] += (e[i] - cam.e[i]) * c; cam.a[i] += (a[i] - cam.a[i]) * c; } cam.tan += (t - cam.tan) * c; shake *= Math.exp(-dt * 7); const w = shake * .14, q = time * 61, s = calm ? 0 : 1; G.cam.eye = [cam.e[0] + Math.sin(q) * w + Math.sin(time * .5) * .05 * s, cam.e[1] + Math.sin(q * 1.3) * w, cam.e[2]]; G.cam.at = [cam.a[0] + Math.sin(q * .9) * w, cam.a[1], cam.a[2]]; G.cam.tan = cam.tan; G.cam.roll = 0; G.env.shade = stage === 0 ? [-.6, -1.4, 7] : [0, -.6, 8.5];
    iris += clamp(irisTo - iris, -dt * 2, dt * 2); G.iris = [.5, .5, iris * iris * (3 - 2 * iris) * 1.6, 0];
  }
  function advance(real) { real = Math.min(real, .05); time += real; G.time = time; if (mode === 'done' || mode === 'idle') { G.begin(); G.iris = [.5, .5, 0, 1]; G.render(); return; } let dt = real; if (stop > 0) { stop -= real; dt = real * .08; } if (mode === 'play' || mode === 'fail') tick(dt * slow); camera(real); draw(real); G.render(); }
  return {
    G, inp, advance, place: 'harbour', get mode() { return mode === 'fail' ? 'play' : mode; }, get phase() { return phase; }, get score() { return score; }, get stats() { return { stage, night, hearts, score, sorted, total, hp: big && big.hp, ...stats }; }, get view() { return { P, ask, cur, queue, hero, big, crew, hooks, wins, shots, planes, settle, light, reach, strike, get phase() { return phase; } }; },
    labels() { if (stage === 2) return phase === 'mash' ? ['Pull!', ''] : ['Pull', 'Hold on']; if (stage === 0) return ask ? ['Let in', 'Throw back'] : ['Next', '']; if (phase !== 'fight') return ['', '']; return [reach() ? 'Cut' : hero.hold ? 'Throw' : shut() ? 'Close' : 'Cut', planes > 0 ? 'Look twice' : '']; },
    down(k) { if (mode !== 'play') return; if (stage === 0) { if (ask) { if (ask.l.t < .12) return; settle(k === 'a' ? 'in' : 'back'); } else if (k === 'a') for (const t of timers) if (t.soft) t.skip = true; return; } if (stage === 2) { grip(k); return; } if (phase === 'fight') { if (k === 'a') strike(); else look2(); } },
    start(o = {}) { endless = !!o.endless; finish = o.done || null; mode = 'play'; phase = ''; if (!o.again) ease0 = endless ? 0 : ease0; stage = endless ? 0 : o.stage || 0; night = 0; hearts = HEARTS; lost = 0; if (endless || !o.keep) score = 0; stats = { right: 0, wrong: 0, wet: 0, light: 0, back: 0, cut: 0, hit: 0, sea: 0, pull: 0 }; open(); run(); },
    leave() { mode = 'idle'; timers = []; ask = null; hooks = []; ui.cmd(null); ui.goal(-1); ui.bag(-1); ui.foes([]); ui.clock(-1); }
  };
}
