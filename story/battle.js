/* The boardroom: a battle in turns. Find out what somebody is really worried about, answer exactly that, and get the moment right. */
import { drawToy, OFFICE, UV } from './toys.js';
import { createBody, pose } from './pose.js';
import { kit, chicken } from './nature.js';
import { createParts, C } from './parts.js';
import { plane } from './folk.js';
import { buildBoard, outside, TOP } from './board.js';
import { worry, NAMES, TALL, coin, key, folder, alarm, gust, answer } from './worries.js';
import { LOUD, QUIET, REPLY, YES, NO, BYE, FRIEND, DOES } from './words.js';

const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, PI = Math.PI, ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, any = a => a[Math.random() * a.length | 0], ME = 'Christoph';
export const TYPES = ['money', 'safe', 'rules', 'nerves'], WORD = { money: 'Money', safe: 'Safety', rules: 'Rules', nerves: 'Nerves' };
export const MEETINGS = [
  { view: 'au', name: 'Australia', title: 'Too Expensive', sub: 'Meeting 1 of 4', foes: [['price', 5, 'money']], teach: true, v: .94 },
  { view: 'jp', name: 'Japan', title: 'Two at once', sub: 'Meeting 2 of 4', foes: [['stamp', 4], ['safe', 5]], bag: true, v: 1 },
  { view: 'us', name: 'United States', title: 'Three at once', sub: 'Meeting 3 of 4', foes: [['later', 3], ['price', 4], ['safe', 3]], bag: true, v: 1.05 },
  { view: 'uk', name: 'United Kingdom', title: 'The Old Way', sub: 'Meeting 4 of 4', foes: [['old', 12]], bag: true, v: 1.05 }
];
const PLACE = { 1: [.9], 2: [-.35, 1.95], 3: [-1.15, .75, 2.6] }, H = [-1.4, 1.3], CHEST = [-1.3, 1.22, .9], FULL = 5, SPARKS = 5, KINDS = ['price', 'safe', 'stamp', 'later'];
/* what the other chapters left in the backpack */
const BAG = [
  { id: 'gloves', name: 'Work gloves', cost: 2, what: 'From Canada. Nothing hurts until your next turn.' }, { id: 'plane', name: 'Paper plane', cost: 3, what: 'Lands on every worry you already know.' },
  { id: 'tile', name: 'Road', cost: 2, what: 'You’ve seen this before. Shows you every worry.' }, { id: 'hen', name: 'Chicken', cost: 1, what: 'Nobody knows what it does. It doesn’t either.' }
];

export function createBattle({ G, ui, sound, calm = false }) {
  const K = kit(G, false), fx = createParts(G), me = createBody(PI), inp = { x: 0, y: 0, a: false, b: false };
  let mode = 'idle', phase = '', time = 0, bt = 0, L = MEETINGS[0], stage = 0, endless = false, finish = null, timers = [], beats = [], shots = [], menu = null, slow = 1, stop = 0, shake = 0, ease0 = 0;
  let foes = [], tiny = [], hearts = FULL, sparks = 0, cups = 2, henUsed = false, gloves = false, score = 0, lost = 0, turn = 0, talker = null, talkT = 0, hero = { act: '', t: 0, yaw: 2.8, tool: '' }, focus = null, view = 'base', seen = '', box = 0, prop = null, wing = null, hen = null, deaf = false, next = 0, iris = 0, irisTo = 1, held = 0, moved = 0, told = {}, stats = { right: 0, wrong: 0, perfect: 0, turns: 0 };
  const cam = { e: [0, 4, 9], a: [0, 2, -3], tan: .33 };
  const quake = q => { if (!calm) shake = Math.max(shake, q); }, buzz = v => { try { navigator.vibrate && navigator.vibrate(v); } catch { /* not allowed here */ } };
  const wait = s => new Promise(r => timers.push({ t: s, r })), rest = s => new Promise(r => timers.push({ t: s, r, soft: true, min: .22 }));
  const pop = (t, cls, x, y, z) => { const [u, v] = G.project(x, y, z), w = Math.min(.47, .02 + t.length * (cls.includes('big') ? .036 : cls.includes('small') ? .019 : .024)); ui.pop(t, cls, clamp(u, w, 1 - w), clamp(v, .12, .62)); };
  const act = (a, tool = '') => { hero.act = a; hero.t = 0; hero.tool = tool; }, alive = () => foes.filter(f => f.n > 0), size = f => f.kind === 'old' ? .92 + f.n * .034 : .66 + f.n * .125, top = f => f.y + TALL[f.kind] * f.s, points = n => { score += n; ui.score(score, 1); }, spark = n => { sparks = clamp(sparks + n, 0, SPARKS); ui.sparks(L.bag || endless ? sparks : -1, SPARKS, n > 0); };
  const boss = () => foes.find(f => f.kind === 'old' && f.n > 0), other = w => any(TYPES.filter(t => t !== w));

  /* ---------- words ---------- */
  /* one line in the box, with nothing to choose. A goes on */
  async function line(who, text, s = 1.5, o = {}) { menu = null; ui.cmd({ who, text, quiet: o.quiet, tip: o.tip, me: who === ME }); talkT = Math.min(1.1, text.length * .028); talker = o.from || null; await rest(s); }
  function speak(f, w) { f.worry = w || other(f.worry); f.known = f.heard = false; const l = LOUD[f.kind][f.worry]; f.i = (f.i ?? Math.random() * 9 | 0) + 1; f.text = l[f.i % l.length]; }
  const said = f => f.known && !f.silent ? QUIET[f.kind][f.worry] : f.text;
  /* a row of things to choose from; done(-1) = back */
  const ask = (items, o = {}) => new Promise(done => { menu = { items, i: o.i ?? Math.max(0, items.findIndex(x => !x.off)), done, back: !!o.back, ...o }; show(); });
  function show() { const m = menu, it = m.items[m.i], f = m.foe ? m.foe(m.i) : focus; if (m.foe) focus = f; ui.cmd({ who: m.who ?? (f ? NAMES[f.kind] : ''), text: m.text ?? (it && it.what || (f ? said(f) : '')), quiet: m.text === undefined && !(it && it.what) && f && f.known && !f.silent, tip: m.tip, items: m.items, i: m.i, pick: choose }); }
  function choose(i) { if (!menu) return; if (i === menu.i || menu.touch) { menu.i = i; answerMenu(i); } else { menu.i = i; show(); answerMenu(i); } }
  function answerMenu(i) { const m = menu, it = m.items[i]; if (i >= 0 && it.off) { sound.nope(); return; } menu = null; if (i < 0) sound.ui(-1); else sound.ui(1); m.done(i); }
  function nav(dt) { const x = Math.abs(inp.x) > .5 ? Math.sign(inp.x) : 0; if (!menu || !x) { held = 0; moved = 0; return; } held -= dt; if (x !== moved || held <= 0) { held = x !== moved ? .42 : .17; moved = x; const n = menu.items.length; menu.i = (menu.i + x + n) % n; sound.next(); show(); } }

  /* ---------- the right moment ---------- */
  /* resolves with 2 = exactly, 1 = close enough, 0 = missed */
  const beat = (at, o) => new Promise(done => beats.push({ from: bt, at: bt + at, res: -1, done, ...o })), WIN = [.09, .21];
  function press() { const b = beats.find(q => q.res < 0 && !q.shut && q.at - bt < .62); if (!b) return false; const d = Math.abs(bt - b.at), k = 1 + ease0 * .2; if (d <= WIN[0] * k) settle(b, 2); else if (d <= WIN[1] * k) settle(b, 1); else { b.shut = true; sound.reach(); } return true; }
  function settle(b, r) { b.res = r; b.end = bt; if (b.hit) b.hit(r); b.done(r); }

  /* ---------- my turn ---------- */
  async function whom(verb) { const l = alive(); if (l.length === 1) { focus = l[0]; return l[0]; } const i = await ask(l.map(f => ({ icon: f.known ? 't-' + f.worry : f.kind, label: NAMES[f.kind] })), { back: true, i: Math.max(0, l.indexOf(focus)), foe: i => l[i], tip: verb }); return i < 0 ? null : l[i]; }
  async function myTurn() {
    phase = 'menu'; turn++; stats.turns++; gloves = false; view = 'base'; act(''); if (!focus || focus.n <= 0) focus = alive()[0];
    for (;;) {
      const f = boss(), friends = f && tiny.length && tiny.some(q => !q.used), first = L.teach && turn === 1 && !endless, second = L.teach && turn === 2 && !endless; view = 'base';
      const items = [friends ? { id: 'friends', icon: 'friends', label: 'Friends' } : { id: 'listen', icon: 'ear', label: 'Listen', off: second }, { id: 'answer', icon: 'say', label: 'Answer', off: first }];
      if (L.bag || endless) items.push({ id: 'bag', icon: 'bag', label: 'Backpack' }); if (turn > 2 || !L.teach) items.push({ id: 'coffee', icon: 'cup', label: 'Coffee', n: cups, off: !cups || hearts >= FULL });
      const tip = first ? 'What is it really about? Listen first.' : second ? 'The bubble shows what it’s about. Answer that.' : friends && !told.friends ? 'They all said yes already. Let them talk.' : L.bag && !told.bag && turn === 1 && stage === 1 ? 'New: your backpack. Good timing gives you stars for it.' : '';
      const i = await ask(items, { tip, i: friends ? 0 : focus && focus.heard ? 1 : 0 }), id = items[i].id; let ok = false;
      if (id === 'listen') { const t = await whom('Who do you want to listen to?'); if (t) ok = await listen(t); } else if (id === 'answer') { const t = await whom('Who do you want to answer?'); if (t) { const n = await ask(TYPES.map(w => ({ icon: 't-' + w, label: WORD[w] })), { back: true, i: t.known ? TYPES.indexOf(t.worry) : 0, tip: 'What is it really about?' }); if (n >= 0) ok = await reply(t, TYPES[n]); } }
      else if (id === 'coffee') ok = await coffee(); else if (id === 'bag') ok = await backpack(); else if (id === 'friends') ok = await friend(); if (ok) return;
    }
  }
  async function listen(f) {
    phase = 'act'; focus = f; view = 'near'; act('listen'); hero.yaw = toward(f); await wait(.35);
    if (deaf) { f.calm = false; sound.nope(); await line(NAMES[f.kind], '…', 1.1, { from: f }); await line('', 'It isn’t talking. And it isn’t listening.', 1.7); return true; }
    sound.ear(); fx.ring(f.x, top(f) * .6, f.z + .5, C.mint, 1.7, .2, .5, false, .12); f.mood = 'sad'; f.open = 0; await wait(.45); f.known = f.heard = f.calm = true; f.ask = 0; sound.bubble(); points(20); await line(NAMES[f.kind], QUIET[f.kind][f.worry], 2.2, { quiet: true, from: f, tip: stage === 0 && turn === 1 && !endless ? 'That’s what it’s really about.' : '' }); return true;
  }
  async function reply(f, w) {
    phase = 'act'; focus = f; view = 'throw'; hero.yaw = toward(f); act('talk'); const text = any(REPLY[w]); ui.cmd({ who: ME, text, me: true, tip: L.teach && turn < 4 && !endless ? 'Press A when the ring closes.' : '' }); talkT = 0; sound.say(1); await rest(.95);
    if (L.teach && turn < 4 && !endless) slow = .62; act('throw'); sound.fling(); prop = { kind: w, t: bt, T: .82, to: f, from: [H[0] + .35, 1.5, H[1] - .3] }; const r = await beat(.82, { kind: 'hit', at3: () => [f.x, top(f) * .5 + f.y * .5, f.z + .45], size: .62 * f.s }); slow = 1; prop = null;
    if (r === 0) await wait(.05); return w === f.worry ? right(f, 1 + (f.heard ? 1 : 0) + (r === 2 ? 1 : 0), r, w) : wrong(f);
  }
  /* a worry gets smaller. n = by how much */
  async function right(f, n, r, w, quiet) {
    const was = f.n; if (f.kind === 'old' && !f.late && f.n - n < 7) n = Math.max(1, f.n - 7); if (f.last) n = f.n; f.n = Math.max(f.kind === 'old' && !f.last ? 1 : 0, f.n - n); stats.right++; if (r === 2) { stats.perfect++; spark(1); } points(60 * n + (r === 2 ? 40 : 0)); stop = .07; quake(.25 + n * .15); buzz(18); f.sq = .34; f.mood = 'ouch'; f.hurt = .4; sound.point(n + (r === 2 ? 1 : 0)); fx.burst(f.x, top(f) * .62 + .3, f.z + .5, 10 + n * 6, [C.gold, C.white, C.mint], 5, .13); fx.ring(f.x, top(f) * .62 + .3, f.z + .5, C.gold, .3, 1.9, .35, false, .16); pop(r === 2 ? 'ON POINT!' : n > 1 ? 'YOU HEARD THAT' : 'RIGHT', r === 2 ? 'gold big' : 'mint', f.x, top(f) + .35, f.z); act('got'); await wait(.55); f.to = size(f); sound.shrink(was - f.n); await wait(.3);
    if (f.n <= 0) return over(f); if (f.kind === 'old') return bossTalk(f); if (quiet) { speak(f); f.mood = 'loud'; return true; } f.mood = 'calm'; await line(NAMES[f.kind], any(YES[f.kind]), 1.05, { from: f }); speak(f); f.mood = 'loud'; f.sq = -.2; await line(NAMES[f.kind], f.text, 1.9, { from: f, tip: stage === 0 && !told.next && !endless ? 'A new worry. Can you hear what it’s about?' : '' }); told.next = 1; return true;
  }
  async function wrong(f) {
    stats.wrong++; const was = f.n; f.n = Math.min(f.max + 2, f.n + 1); if (f.last) f.n = was; f.heard = false; f.calm = false; sound.grow(); f.mood = 'loud'; f.sq = -.35; pop('NOT THE POINT', 'red', f.x, top(f) + .3, f.z); act('miss'); quake(.3); await wait(.25); f.to = size(f); await line(NAMES[f.kind], any(NO[f.kind]), 1.25, { from: f, tip: f.last ? '' : 'It gets bigger when you talk past it.' }); return true;
  }
  /* convinced: very small, very happy, and out of the way */
  async function over(f) {
    f.calm = true; f.mood = 'calm'; f.known = false; f.to = f.kind === 'old' ? .5 : .56; points(150); sound.cheerlet(3); fx.confetti(24, f.x, f.z); pop('CONVINCED', 'gold big', f.x, top(f) + .4, f.z); f.hop = .7; await wait(.5); if (f.kind !== 'old') await line(NAMES[f.kind], BYE[f.kind], 1.5, { from: f }); const i = foes.filter(q => q.n <= 0 && q !== f).length; f.path = f.kind === 'old' ? { x: -.2, z: -.45, y: TOP } : { x: 2.55 - i * .68, z: -.55, y: TOP }; f.done = true; f.w = .8; await wait(.35); return true;
  }
  async function coffee() { phase = 'act'; cups--; hearts = Math.min(FULL, hearts + 2); view = 'me'; act('sip', 'cup'); hero.yaw = PI * .86; sound.sip(); ui.hearts(hearts, FULL, 'caught'); await line('', 'Coffee. The meeting can wait.', 1.5); return true; }
  async function backpack() {
    const i = await ask(BAG.map(b => ({ icon: b.id, label: b.name, stars: b.cost, what: b.what, off: sparks < b.cost || b.id === 'hen' && henUsed || b.id === 'plane' && !alive().some(f => f.known) || b.id === 'tile' && (deaf || alive().every(f => f.known)) })), { back: true, who: 'Backpack', tip: '', i: Math.max(0, BAG.findIndex(b => sparks >= b.cost)) }); if (i < 0) return false; const b = BAG[i]; phase = 'act'; told.bag = 1; spark(-b.cost);
    if (b.id === 'gloves') { gloves = true; view = 'me'; act('guard'); hero.yaw = PI * .86; sound.block(); fx.ring(H[0], 1.1, H[1], C.gold, .3, 1.4, .4, false, .14); await line('', 'You roll up your sleeves.', 1.3); }
    if (b.id === 'tile') { view = 'base'; act('think'); sound.ear(); await line(ME, 'I’ve walked this road before.', 1.0); for (const f of alive()) { f.known = f.heard = true; f.ask = 0; sound.bubble(); await wait(.22); } await wait(.5); }
    if (b.id === 'plane') { const l = alive().filter(f => f.known); view = 'base'; act('throw'); sound.fling(); wing = { t: 0, T: .5 + l.length * .42, pts: [[H[0] + .3, 1.6, H[1] - .4], ...l.map(f => [f.x, top(f) * .55 + .4, f.z + .3]), [4.6, 4.2, -3]] }; ui.cmd({ who: ME, text: 'One offer. For everybody.', me: true }); for (const f of l) { await wait(.42); await right(f, 2, 1, f.worry, true); if (f.kind === 'old' && f.n <= 0) break; } await wait(.3); }
    if (b.id === 'hen') { henUsed = true; view = 'base'; hen = { x: -3.4, y: TOP, z: -.7, yaw: PI / 2, t: 0, v: 1.3 }; sound.squawk(.7); await line('', 'The chicken walks across the table.', 1.5); const k = Math.random(); if (k < .4) { hen.v = 0; hearts = Math.min(FULL, hearts + 1); ui.hearts(hearts, FULL, 'caught'); hen.egg = true; sound.plop(1); await line('', 'It lays an egg on the contract. You feel better.', 1.6); } else if (k < .75) { hen.v = 0; hen.peck = 1; for (const f of alive()) { f.calm = true; f.mood = 'calm'; } sound.bok(); await line('', 'Everybody looks at the chicken. Nobody says a word.', 1.7); } else { sound.bok(); spark(2); await line('', 'It found two stars under the papers.', 1.6); } hen.v = 1.6; }
    return true;
  }

  /* ---------- their turn ---------- */
  const toward = f => Math.atan2(f.x - H[0], f.z - H[1]), mouth = f => [f.x, f.y + TALL[f.kind] * f.s * (f.kind === 'old' ? .42 : .62), f.z + .45 * f.s];
  async function theirTurn() {
    phase = 'foes'; const l = alive(), go = l.filter(f => !f.calm); for (const f of l) if (f.calm && l.length > 1 && !told.calm) { told.calm = 1; await line(NAMES[f.kind], '…', .9, { from: f, tip: 'Whoever you listen to stays quiet for one round.' }); }
    const n = Math.min(endless ? stage > 4 ? 3 : 2 : hearts <= 2 ? 1 : 2, go.length), from = next++; for (let i = 0; i < n && hearts > 0; i++) await attack(go[(from + i) % go.length]); for (const f of l) f.calm = false; view = 'base';
  }
  async function attack(f) {
    focus = f; view = 'guard'; f.mood = 'loud'; hero.yaw = toward(f); act('guard'); const teach = L.teach && !told.block && !endless, v = L.v * (1 + (endless ? Math.min(.45, stage * .045) : 0)); ui.cmd({ who: '', text: `${NAMES[f.kind]} ${any(DOES[f.kind])}`, log: true, tip: teach ? 'Press A when it reaches you.' : '' }); f.sq = .22; sound.warnup(); await wait(teach ? 1.15 : .62); if (teach) slow = .66;
    const all = [], shoot = (k, at, o = {}) => { const s = { k, f, t0: bt + (at - (o.T || .8)) / v, T: (o.T || .8) / v, a: mouth(f), res: -1, ...o }; shots.push(s); all.push(beat(at / v, { kind: 'block', at3: () => CHEST, size: .58, auto: gloves, hit: r => { s.res = r; s.end = bt; if (r) { act('got'); if (r === 2) { sound.caught(true, 1); fx.burst(CHEST[0], CHEST[1], CHEST[2] - .3, 9, [C.gold, C.white], 4, .11); } else sound.block(); } } })); };
    if (f.kind === 'price') { f.open = 1; const p = f.n > 4 || endless && stage > 1 ? any([[.95, 1.5, 1.95], [.95, 1.35, 2.05]]) : teach ? [1.05] : any([[.95, 1.5], [.95, 1.35], [.95, 1.75]]); p.forEach((at, i) => shoot('coin', at, { T: .85, i, snd: 'coin' })); }
    if (f.kind === 'safe') { f.open = .6; const p = any([[1.0, 1.55], [1.0, 1.4], [.95, 1.75]]), s = Math.random() < .5 ? 1 : -1; p.forEach((at, i) => shoot('key', at, { T: .95, side: i % 2 ? -s : s, i, snd: 'keys' })); }
    if (f.kind === 'stamp') { const fake = Math.random() < .4 || f.n > 4; if (fake) { f.jump = { t: 0, T: .42 / v, h: .5 }; await wait(.55 / v); sound.thud(); } f.jump = { t: 0, T: .74 / v, h: 2.1, slam: true }; sound.whoosh(.4, true); shoot('wave', .74 + .5, { T: .5, snd: '' }); }
    if (f.kind === 'later') { const stopAt = .55, ring = .35 + Math.random() * .9; shoot('alarm', stopAt + ring + .42, { T: stopAt + ring + .42, stopAt: stopAt / v, ring: ring / v }); }
    if (f.kind === 'old') { const p = f.n > 7 || f.late ? any([[.9, 1.3, 1.7, 2.3], [.9, 1.3, 1.95, 2.3], [.9, 1.5, 1.8, 2.4]]) : any([[.9, 1.35, 1.8], [.9, 1.5, 1.85], [.9, 1.25, 1.85]]); p.forEach((at, i) => shoot('folder', at, { T: .72, i, d: [2, 0, 2, 0][i], snd: 'drawer' })); }
    const r = await Promise.all(all); slow = 1; f.open = 0; const miss = r.filter(q => !q).length;
    if (!miss) { points(15 * r.length + r.filter(q => q === 2).length * 15); const all2 = r.every(q => q === 2) && !gloves; if (all2) { spark(1); pop('PERFECT', 'gold big', CHEST[0] + .3, 2.3, CHEST[2]); } else pop(gloves ? 'WORK GLOVES' : 'BLOCKED', 'mint', CHEST[0] + .3, 2.2, CHEST[2]); if (teach) told.block = 1; await wait(.42); }
    else { hearts--; lost++; ui.hearts(hearts, FULL, 'hurt'); ui.hit(); sound.hurt(); quake(.6); stop = .06; buzz([40, 30, 60]); act('hurt'); pop('OUCH', 'red', CHEST[0] + .3, 2.2, CHEST[2]); fx.burst(CHEST[0], CHEST[1], CHEST[2], 12, [C.white, C.red], 4, .12, 4); if (teach) told.block = 1; await wait(.6); }
    f.sq = 0; shots = shots.filter(s => s.f !== f);
  }

  /* ---------- the oldest one ---------- */
  async function bossTalk(f) {
    const name = NAMES.old;
    if (!f.late && f.n <= 7) {
      /* it closes every drawer and grows up to the ceiling */
      f.late = true; f.lateAt = turn; f.mood = 'loud'; await line(name, 'No. No, no, no.', 1.1, { from: f }); view = 'boss'; f.n = 9; f.max = 9; f.to = 1.5; f.silent = true; deaf = true; f.known = f.heard = false; f.text = 'WE’VE ALWAYS DONE IT THIS WAY!'; f.open = 1; sound.roar(); sound.tune('duel', 1.12); quake(1); buzz([60, 40, 90]); f.worry = other('nerves'); await line(name, f.text, 2.2, { from: f }); f.open = 0; return true;
    }
    if (f.late && !f.last && f.n <= 3) {
      f.n = Math.max(2, f.n); f.last = true; f.mood = 'sad'; f.silent = false; view = 'near'; f.to = .86; sound.tune('camp', .86); await line(name, any(YES.old), 1.3, { from: f }); f.worry = 'nerves'; f.known = f.heard = false; f.text = 'And what happens to me?'; await wait(.3); await line(name, f.text, 2.4, { from: f }); deaf = false; return true;
    }
    if (f.late) { f.mood = 'loud'; await line(name, any(YES.old), 1.0, { from: f }); f.worry = other(f.worry); f.known = f.heard = false; f.text = 'WE’VE ALWAYS DONE IT THIS WAY!'; f.open = 1; await line(name, f.text, 1.2, { from: f }); f.open = 0; return true; }
    f.mood = 'calm'; await line(name, any(YES.old), 1.05, { from: f }); speak(f); f.mood = 'loud'; await line(name, f.text, 1.9, { from: f }); return true;
  }
  /* the door opens, and everybody he has convinced so far comes in */
  async function help() {
    phase = 'act'; view = 'help'; sound.tune(''); act(''); await line('', 'Somebody knocks.', 1.1); sound.knock(); await wait(.7); for (let i = 0; i < 4; i++) { const k = KINDS[i]; tiny.push({ kind: k, x: 5.2, y: TOP, z: -.2, s: .56, to: .56, n: 0, sq: 0, hop: 0, open: 0, w: .8, mood: 'calm', ph: i * 1.7, path: { x: 2.75 - i * .74, y: TOP, z: -.55 + (i % 2) * .18 }, look: [0, 0] }); sound.plop(i); await wait(.34); } sound.cheerlet(4); sound.tune('duel', 1.08);
    await line(NAMES.price, 'We heard you’re stuck.', 1.5, { from: tiny[0] }); await line(NAMES.stamp, 'Officially.', 1.1, { from: tiny[2] }); hero.act = 'party'; hero.t = 0; await wait(.5); act('');
  }
  async function friend() {
    const l = tiny.filter(q => !q.used), i = await ask(l.map(q => ({ icon: q.kind, label: NAMES[q.kind] })), { back: true, who: 'Friends', text: 'Who should talk to it?', tip: '' }); if (i < 0) return false; told.friends = 1; const q = l[i], f = boss(); phase = 'act'; q.used = true; if (tiny.every(x => x.used)) deaf = false; view = 'help'; q.hop = .8; sound.cheerlet(2); await line(NAMES[q.kind], FRIEND[q.kind], 1.7, { from: q }); view = 'near'; focus = f;
    f.known = f.heard = f.calm = true; f.silent = true; f.ask = 0; sound.bubble(); f.sq = .25; f.mood = 'sad'; f.n = Math.max(3, f.n - 1); f.to = f.last ? f.to : .92 + f.n * .058; sound.shrink(1); points(60); await line(NAMES.old, '…is that true?', 1.3, { from: f, tip: 'Now it listens. The bubble shows what it’s about.' }); return true;
  }

  /* ---------- a whole meeting ---------- */
  async function meeting() {
    phase = 'intro'; iris = 0; irisTo = 1; ui.cmd(null); sound.tune(L.foes[0][0] === 'old' ? '' : 'duel', 1 + (endless ? Math.min(.16, stage * .02) : 0));
    /* in the story he has just walked in; on its own the window shows where in the world this is */
    if (endless) { view = 'window'; cam.e = [-.6, 2.6, 1.6]; cam.a = [.4, 2.9, -9]; ui.banner(L.name, 'Meeting ' + (stage + 1), 'city'); await wait(1.7); view = 'base'; await wait(.35); } else { view = 'base'; seen = 'me'; ui.banner(L.title, L.sub, 'city'); await wait(.55); }
    for (const f of foes) { f.in = 0; sound.whoosh(.3, true); await wait(f.kind === 'old' ? .5 : .32); f.landed = true; sound[f.kind === 'old' ? 'land' : 'thud'](); quake(f.kind === 'old' ? .9 : .3); f.sq = .4; fx.dust(f.x, f.z + .2, 8, C.dust); await wait(.12); }
    if (foes[0].kind === 'old') sound.tune('duel', 1.04); await wait(.35); for (const f of foes) { focus = f; if (foes.length > 1) view = 'base'; await line(NAMES[f.kind], f.text, foes.length > 1 ? 1.7 : 2.1, { from: f }); } focus = foes[0];
    for (;;) {
      await myTurn(); if (!alive().length) return won(); await theirTurn(); if (hearts <= 0) return down(); if (deaf && !tiny.length && turn > boss().lateAt) await help();
    }
  }
  async function won() {
    phase = 'won'; view = 'won'; act('party'); ui.cmd(null); sound.tune(''); sound.win(); for (const f of foes) f.hop = .6; if (!calm) fx.confetti(60, 0, -.6); if (foes[0].kind === 'old') { const f = foes[0]; view = 'near'; focus = f; await line(NAMES.old, 'I know where everything is, you know.', 1.9, { from: f }); await line(ME, 'I know. That’s why you’re coming with us.', 2.0); view = 'won'; }
    ui.cmd(null); ui.banner(foes[0].kind === 'old' ? 'A new way.' : 'Convinced!', ['Not by talking. By listening.', 'Two worries fewer in the world.', 'Everybody nods. Even the snail.', 'It kept its drawers. All four.'][Math.min(stage, 3)] || 'On to the next room.', 'done'); points(hearts * 40); await wait(2.6); irisTo = 0; await wait(.7); const stars = lost <= 1 ? 3 : lost <= 3 ? 2 : 1;
    if (endless) { hearts = Math.min(FULL, hearts + (stage < 3 ? 2 : 1)); if (stage % 2) cups = Math.min(2, cups + 1); open(stage + 1); meeting(); } else { mode = 'done'; ease0 = 0; sound.tune(''); ui.hearts(0, 0); finish && finish({ won: true, stage, score, stars, stats: { ...stats } }); }
  }
  async function down() { phase = 'down'; view = 'me'; act('slump'); ui.cmd(null); sound.tune(''); sound.lose(); await wait(1.7); mode = 'over'; ease0 = Math.min(3, ease0 + 1); ui.over({ won: false, score, stage, endless, left: alive().length, stats: { ...stats } }); }
  function open(i) {
    stage = i; if (!endless) L = MEETINGS[i]; else { const big = i % 4 === 3, n = i === 0 ? 1 : i < 3 ? 2 : any([2, 3, 3]), ks = KINDS.slice().sort(() => Math.random() - .5); L = { view: ['au', 'jp', 'us', 'uk'][i % 4], name: ['Australia', 'Japan', 'United States', 'United Kingdom'][i % 4], foes: big ? [['old', 11 + Math.min(4, i >> 2)]] : ks.slice(0, n).map((k, j) => [k, 4 + Math.min(3, i >> 2) + (j === 0 ? 1 : 0)]), bag: true, v: 1 + Math.min(.12, i * .02) }; }
    buildBoard(G, L.view); timers = []; beats = []; shots = []; fx.clear(); menu = null; prop = wing = hen = null; deaf = false; tiny = []; turn = 0; henUsed = false; gloves = false; slow = 1; stop = 0; shake = 0; lost = 0; talker = null; next = Math.random() * 3 | 0; if (!endless) { hearts = FULL; cups = 2; sparks = i ? 2 : 0; } else if (!i) { hearts = FULL; cups = 2; sparks = 2; }
    const at = PLACE[L.foes.length]; foes = L.foes.map(([k, n, w], j) => { if (!endless && ease0) n = Math.max(2, n - Math.min(2, ease0)); const f = { kind: k, n, max: n, x: k === 'old' ? 1.15 : at[j], y: k === 'old' ? 0 : TOP, z: k === 'old' ? -3.95 : -1.75 - (j % 2) * .25, sq: 0, hop: 0, open: 0, w: .3, mood: 'loud', ph: j * 2.1 + 1, look: [0, 0], ask: 0, in: -1, pull: [0, 0, 0, 0] }; f.s = f.to = size(f); speak(f, w || any(TYPES)); return f; }); focus = foes[0]; act(''); hero.yaw = 2.8; Object.assign(me, createBody(2.8)); stats = { right: 0, wrong: 0, perfect: 0, turns: 0 };
    ui.hearts(hearts, FULL); ui.score(score, 1); ui.sparks(L.bag ? sparks : -1, SPARKS); ui.goal(-1); ui.tip(null); ui.clock(-1); ui.duel(-1); ui.bag(-1); ui.want(null); ui.cmd(null);
  }

  /* ---------- every moment ---------- */
  function tick(dt) {
    bt += dt * slow; for (let i = timers.length - 1; i >= 0; i--) { const t = timers[i]; t.t -= dt; if (t.min) t.min = Math.max(0, t.min - dt); if (t.t <= 0 || t.skip && !t.min) { timers.splice(i, 1); t.r(); } }
    for (const b of beats) if (b.res < 0) { if (b.auto && bt >= b.at) settle(b, 1); else if (bt > b.at + (b.shut ? 0 : WIN[1] * (1 + ease0 * .2))) settle(b, 0); } beats = beats.filter(b => b.res < 0 || bt - b.end < .3);
    nav(dt); hero.t += dt; talkT = Math.max(0, talkT - dt); if (talkT <= 0) talker = null; for (const s of shots) if (!s.on && bt >= s.t0) { s.on = true; if (s.snd) sound[s.snd](s.i || 0); if (s.d !== undefined) { s.f.pull[s.d] = 1; s.f.open = 1; } }
    for (const f of [...foes, ...tiny]) {
      f.s += (f.to - f.s) * (1 - Math.exp(-dt * 7)); f.sq *= Math.exp(-dt * 7); if (f.hurt) f.hurt = Math.max(0, f.hurt - dt); if (f.hurt === 0 && f.mood === 'ouch') f.mood = f.n > 0 ? 'sad' : 'calm'; if (f.hop > 0) f.hop = Math.max(0, f.hop - dt * 1.5); if (f.in >= 0 && f.in < 1) f.in = Math.min(1, f.in + dt * (f.kind === 'old' ? 2 : 3.2)); f.ask = Math.min(1, (f.ask || 0) + dt * 4); { const g = focus, hide = view === 'near' && g && g !== f && g.kind !== 'old' && f.n <= 0 && f.z > g.z + .4 && Math.abs(f.x - g.x) < 1.5; f.duck = view === 'me' && Math.abs((f.x - 1.5) * 3.9 + (f.z + 2.6) * 2.9) < 4.4 ? 0 : clamp((f.duck ?? 1) + (hide ? -dt : dt) * 7, 0, 1); } if (f.pull) f.pull = f.pull.map(p => p * Math.exp(-dt * 3.4));
      if (f.path) { const q = f.path, dx = q.x - f.x, dz = q.z - f.z, l = Math.hypot(dx, dz), s = 3.4 * dt; if (l <= s) { f.x = q.x; f.z = q.z; f.path = null; f.hop = 0; } else { f.x += dx / l * s; f.z += dz / l * s; f.y += (q.y - f.y) * Math.min(1, dt * 6); if (f.hop <= .02) { f.hop = .5; sound.step(false); } } }
      if (f.jump) { f.jump.t += dt * slow; if (f.jump.t >= f.jump.T) { if (f.jump.slam) { sound.stampdown(); quake(.55); f.sq = .45; fx.ring(f.x, TOP + .03, f.z, C.red, .3, 2.4, .45, true, .14); fx.dust(f.x, f.z, 8); } f.jump = null; } }
      const o = f.open; f.mouth = talker === f ? Math.abs(Math.sin(time * 15)) * .8 : Math.max(0, (f.mouth || 0) + (o - (f.mouth || 0)) * Math.min(1, dt * 12)); f.blink = (time * .31 + f.ph) % 1.9 < .06;
    }
    if (hen) { hen.t += dt; hen.x += hen.v * dt; if (hen.x > 4.4) hen = null; } if (wing) { wing.t += dt; if (wing.t > wing.T) wing = null; }
  }

  /* ---------- the picture ---------- */
  function flight(s) {
    const q = (bt - s.t0) / s.T, [ax, ay, az] = s.a, [hx, hy, hz] = CHEST; if (q < 0) return; const gone = s.res >= 0 ? (bt - s.end) : -1; if (gone > .5) return;
    const away = (x, y, z) => s.res === 2 ? [x, y - gone * .3, z + gone * .4] : s.res === 1 ? [x + gone * 3.4 * (s.i % 2 ? -1 : 1), y + gone * 3 - gone * gone * 9, z - gone * 2] : [x - gone * 1.6, y + gone * 1.2 - gone * gone * 7, z + gone * 1.4], sc = s.res === 2 ? Math.max(0, 1 - gone * 5) : 1, u = Math.min(q, s.res >= 0 ? 1 : 1.25);
    if (s.k === 'coin') { const b = [lerp(ax, hx, .55), TOP + .16, lerp(az, hz, .5)]; let p; if (u < .55) { const k = u / .55; p = [lerp(ax, b[0], k), lerp(ay, b[1], k) + Math.sin(k * PI) * 1.1, lerp(az, b[2], k)]; if (!s.b1 && k > .93) { s.b1 = 1; sound.coin(2); fx.burst(b[0], b[1], b[2], 5, C.gold, 2.4, .08); } } else { const k = (u - .55) / .45; p = [lerp(b[0], hx, k), lerp(b[1], hy, k) + Math.sin(k * PI) * .62, lerp(b[2], hz, k)]; } if (gone >= 0) p = away(...p); coin(K, ...p, 1.25 * sc, bt * 7 + s.i, bt * 9); G.fx(15, p[0], TOP + .01, p[2], .22, C.night, .3); }
    if (s.k === 'key') { const k = u, side = s.side * Math.sin(k * PI) * 2.0; let p = [lerp(ax, hx, k) + side * .75, lerp(ay, hy, k) + Math.sin(k * PI) * .5, lerp(az, hz, k) + Math.abs(side) * .12]; if (gone >= 0) p = away(...p); key(K, ...p, 1.35 * sc, bt * 4, bt * 13); G.fx(0, ...p, .5, [1, .75, .2], .35); }
    if (s.k === 'wave') { const k = u, w = .5 + k * .5; for (let i = 0; i < 9; i++) { const o = (i - 4) * .2 * w; let p = [lerp(ax, hx, k) + o * .8, lerp(TOP + .1, hy - .1, k * k) + Math.abs(Math.sin(i * 2 + bt * 11)) * .22, lerp(az, hz, k) + Math.abs(o) * .4]; if (gone >= 0) p = [p[0] + (i - 4) * gone * 1.4, p[1] + gone * 2 - gone * gone * 6, p[2] + (s.res ? -gone * 2 : gone)]; gust(K, ...p, bt + i, i); } }
    if (s.k === 'alarm') { const m = [lerp(ax, hx, .52), TOP, lerp(az, hz, .5)], e = bt - s.t0; let p, sh = 0, r = 0; if (e < s.stopAt) { const k = ease(e / s.stopAt); p = [lerp(ax, m[0], k), TOP + Math.abs(Math.sin(k * 9)) * .16, lerp(az, m[2], k)]; r = k * 6; } else if (e < s.stopAt + s.ring) { p = m; sh = bt; if (!s.rang) { s.rang = 1; sound.alarm(s.ring / slow); } } else { const k = clamp((e - s.stopAt - s.ring) / (s.T - s.stopAt - s.ring), 0, 1.2); if (!s.sprung) { s.sprung = 1; sound.spring(); } p = [lerp(m[0], hx, k), lerp(TOP, hy - .2, k) + Math.sin(Math.min(1, k) * PI) * .75, lerp(m[2], hz, k)]; } if (gone >= 0) p = away(...p); alarm(K, ...p, 1.25 * sc, .5 + r, sh); }
    if (s.k === 'folder') { const k = u; let p = [lerp(ax, hx, k) + Math.sin(k * PI) * (s.i % 2 ? .7 : -.4), lerp(s.f.y + (s.d ? 1.7 : .45) * s.f.s, hy, k) + Math.sin(k * PI) * .85, lerp(az + .6, hz, k)]; if (gone >= 0) p = away(...p); folder(K, ...p, 1.25 * sc, bt * 3 + s.i, bt * 9 + s.i, s.i); }
  }
  function draw(dt) {
    G.begin(); outside(K, G, L.view, time); const px = cam.e[0], pz = cam.e[2];
    for (const f of [...foes, ...tiny]) {
      if (f.in === -1) continue; const old = f.kind === 'old', drop = f.in < 1 ? (1 - f.in) * (1 - f.in) * (old ? 6 : 4) : 0, j = f.jump ? Math.sin(f.jump.t / f.jump.T * PI) * f.jump.h : 0, hop = Math.abs(Math.sin(f.hop * PI * 3)) * .34 * Math.min(1, f.hop * 3), y = f.y + drop + j + hop, sel = menu && menu.foe && focus === f, yaw = Math.atan2(px - f.x, pz - f.z) * (f.n > 0 ? .75 : .9), idle = Math.sin(time * (f.n > 0 ? 3.2 : 5) + f.ph) * .025;
      worry(K, f.kind, { x: f.x, y, z: f.z, yaw, s: f.s * Math.max(.001, f.duck ?? 1) * (sel ? 1.03 + Math.sin(time * 9) * .02 : 1), sq: f.sq + idle, mood: f.mood, open: f.mouth || 0, look: f.n > 0 ? [clamp((H[0] - f.x) * .22, -1, 1), -.25] : [Math.sin(time * .7 + f.ph) * .5, .1], blink: f.blink, w: f.w + Math.sin(time * 2.4 + f.ph) * .22 + (talker === f ? Math.sin(time * 9) * .35 : 0), t: time + f.ph, pull: f.pull }); G.fx(15, f.x, (old ? 0 : TOP) + .012, f.z, .62 * f.s, C.night, .42 / (1 + drop));
      if (f.n > 0 && f.in >= 1) { const h = y + TALL[f.kind] * f.s + (old ? .75 * f.s : .16), n = f.n, r = Math.min(7, n); for (let i = 0; i < n; i++) { const q = i % 7, a = (q - (Math.min(r, n - (i / 7 | 0) * 7) - 1) / 2) * .165, b = h + (n > 7 ? (i < 7 ? .16 : 0) : 0); G.fx(2, f.x + a, b, f.z + .3, .072, C.night, .8); G.fx(2, f.x + a, b, f.z + .31, .052, f.heard ? C.mint : C.gold, 1); } }
      if (f.known && f.n > 0) { const e = f.ask, k = e < 1 ? ease(e) * (1 + Math.sin(e * PI) * .35) : 1, side = f.x > 2.2 ? -1 : 1, a = f.x + side * .62 * f.s, b = y + TALL[f.kind] * f.s * (old ? .96 : .92) + .42 + Math.sin(time * 2.6 + f.ph) * .03, c = f.z + .55; K.home(); K.pic(a, b, c, .86 * k * (side < 0 ? -1 : 1), .86 * k, UV['t-' + f.worry], { ry: Math.atan2(px - a, pz - c), glow: 1 }); }
      if (sel) G.fx(6, f.x, y + TALL[f.kind] * f.s + (old ? .6 : .42) + Math.sin(time * 6) * .06, f.z + .3, .2, C.white, 1, PI);
    }
    if (!(view === 'near' && phase !== 'intro') || G.aspect > 1.4) { const a = hero.act, far = hero.act === 'party'; pose(me, { x: H[0], z: H[1], y: 0, vx: 0, vz: 0, yaw: far ? 1.2 : hero.yaw, act: a, t: hero.t, turn: 12, tool: hero.tool || undefined, face: far ? 'happy' : a === 'talk' ? (Math.sin(time * 21) > 0 ? 'happy' : 'calm') : 'calm' }, dt, time); if (a === 'got' && hero.t > .5 || a === 'throw' && hero.t > .7 || a === 'hurt' && hero.t > .6) hero.act = phase === 'foes' ? 'guard' : ''; me.bare = true; if (phase !== 'intro' || view !== 'window') { drawToy(G, OFFICE, me); G.fx(15, H[0], .013, H[1], .62, C.night, .45); if (gloves) G.fx(1, H[0], 1.05, H[1], 1.05 + Math.sin(time * 6) * .04, C.gold, .7, 0, 1, .07); } }
    if (prop) { const q = clamp((bt - prop.t) / prop.T, 0, 1.2), f = prop.to, [ax, ay, az] = prop.from; answer(K, prop.kind, lerp(ax, f.x, q), lerp(ay, top(f) * .55 + f.y * .3, q) + Math.sin(Math.min(1, q) * PI) * .9, lerp(az, f.z + .3, q), 1.15, Math.sin(q * 5) * .5, time); if (Math.random() < .5) fx.add({ k: 3, x: lerp(ax, f.x, q), y: lerp(ay, top(f) * .55, q) + Math.sin(q * PI) * .9, z: lerp(az, f.z, q), life: .4, size: .1, c: C.gold, vr: 6 }); }
    if (wing) { const n = wing.pts.length - 1, k = clamp(wing.t / wing.T, 0, .999) * n, i = k | 0, q = k - i, a = wing.pts[i], b = wing.pts[i + 1]; plane(K, lerp(a[0], b[0], q), lerp(a[1], b[1], q) + Math.sin(q * PI) * .4, lerp(a[2], b[2], q), Math.atan2(b[0] - a[0], b[2] - a[2]), -.2, Math.sin(time * 8) * .3, 2.2); }
    if (hen) { chicken(K, { x: hen.x, y: hen.y, z: hen.z, yaw: hen.v ? PI / 2 : .2, s: 1.0, run: hen.v ? .7 : 0, flap: 0, look: Math.sin(time * 2) * .4, peck: hen.peck ? Math.max(0, Math.sin(time * 7)) : 0 }, time); G.fx(15, hen.x, TOP + .012, hen.z, .28, C.night, .35); if (hen.egg) { K.home(); K.egg(hen.x + .42, TOP + .13, hen.z + .1, .1, .13, .1, '#fff3dc', { gloss: .5 }); } }
    for (const s of shots) flight(s);
    /* the ring that closes */
    for (const b of beats) if (b.res < 0 && !b.auto) { const [x, y, z] = b.at3(), left = Math.max(0, b.at - bt), first = beats.find(q => q.res < 0) === b, near = left < WIN[1], r = b.size; if (left > .8 || !first && left > .5) continue; const a = (first ? 1 : .45) * clamp((.8 - left) * 6, 0, 1), c = b.shut ? C.red : near ? C.gold : C.white; G.fx(1, x, y, z + .3, r, c, a * .9, 0, 1, .1); G.fx(1, x, y, z + .3, r + left * 2.4, c, a, 0, 1, .06 + left * .03); if (near && !b.shut) G.fx(0, x, y, z + .28, r * 1.9, C.gold, .4); }
    fx.step(dt);
  }
  /* two people in one picture: turns and zooms until the left one and the right one stand at the same distance from the edges */
  function pair(e, lx, lz, rx, rz, m, y, lo = .29, hi = .45) { const p = Math.atan2(lx - e[0], e[2] - lz), q = Math.atan2(rx - e[0], e[2] - rz), c = (p + q) / 2; return [[e[0] + Math.tan(c) * 7, y, e[2] - 7], clamp(Math.tan(Math.abs(q - p) / 2) / m / G.aspect, lo, hi)]; }
  function camera(dt) {
    const tall = G.aspect < 1.02, f = focus, b = boss() || foes.find(q => q.kind === 'old'), fy = f ? f.y + TALL[f.kind] * f.s * .5 : 1.4, o = f && f.kind === 'old'; let e, a, t = .33, r = 4.5;
    /* the box with the words covers the lower part, so the picture moves up when it opens */
    box += ((menu ? 1 : .42) - box) * (1 - Math.exp(-dt * 6)); const low = -(tall ? .78 : .46) * box;
    if (view === 'window') { e = [-.4, 2.7, 1.2]; a = [.5, 2.95, -9]; t = .36; r = 1.2; }
    else if (view === 'near' && f) { e = o ? [f.x - .9, fy + 1.3, f.z + 4.7 + f.s * .8] : [f.x - 1.15, fy + .75, f.z + 3.7 + f.s * .8]; a = [f.x + .05, fy + low * .8 + (o ? .5 : .18), f.z]; }
    else if (view === 'throw' && f) { e = [.9 - f.x * .5, 2.75, 5.9]; [a, t] = pair(e, H[0], H[1], f.x, f.z, .62, fy * .6 + .55 + low); }
    else if (view === 'guard' && f) { e = [1.1 - f.x * .5, 2.85, 6.0]; [a, t] = pair(e, H[0], H[1], f.x, f.z, .66, (o ? 1.5 : 1.22) + low); }
    else if (view === 'me') { e = [1.5, 2.2, -2.6]; a = [H[0] + .25, 1.3 + low * .7, H[1]]; t = tall ? .34 : .3; }
    else if (view === 'help') { e = [.4, 2.35, 4.2]; a = [1.7, 1.15 + low * .5, -1.2]; }
    else if (view === 'boss' && b) { e = [.1, 1.2, 2.2]; a = [b.x, 2.5, b.z]; t = .42; }
    else if (view === 'won') { e = [.7, 2.7, 6.4]; [a, t] = pair(e, H[0], H[1], Math.max(...foes.map(q => q.x), ...tiny.map(q => q.x), .9), -.8, .68, tall ? 1.55 : 1.4, .27); }
    else { const l = alive().map(q => q.x), m = l.length ? Math.max(...l) : 1; e = [.5, b ? 2.9 : 3.1, 7.1]; [a, t] = pair(e, H[0], H[1], tiny.length ? 2.6 : Math.max(m, .9), tiny.length ? -.6 : -1.9, .7, (b ? 1.75 : 1.36) + low); }
    const cut = view !== seen && (seen === 'me' || view === 'me' || seen !== 'window' && e[2] > 4 && cam.e[2] < 4.6), k = cut ? 1 : 1 - Math.exp(-dt * r); seen = view; for (let i = 0; i < 3; i++) { cam.e[i] += (e[i] - cam.e[i]) * k; cam.a[i] += (a[i] - cam.a[i]) * k; } cam.tan += (t - cam.tan) * k; shake *= Math.exp(-dt * 7); const w = shake * .13, q = time * 61, s = calm ? 0 : 1; G.cam.eye = [cam.e[0] + Math.sin(q) * w + Math.sin(time * .5) * .07 * s, cam.e[1] + Math.sin(q * 1.3) * w + Math.sin(time * .37) * .04 * s, cam.e[2]]; G.cam.at = [cam.a[0] + Math.sin(q * .9) * w, cam.a[1], cam.a[2]]; G.cam.tan = cam.tan; G.cam.roll = 0; G.env.shade = [.4, -1.6, 7.6]; G.look = { focus: .52, blur: .45, bloom: .32, vig: .42 };
    iris += clamp(irisTo - iris, -dt * 2, dt * 2); G.iris = [.5, .5, iris * iris * (3 - 2 * iris) * 1.6, 0];
  }
  function advance(real) {
    real = Math.min(real, .05); time += real; G.time = time; let dt = real; if (stop > 0) { stop -= real; dt = real * .08; } if (mode === 'play') tick(dt); if (mode === 'done' || mode === 'idle') { G.begin(); G.iris = [.5, .5, 0, 1]; G.render(); return; } camera(real); draw(real); G.render();
  }
  return {
    G, inp, choose, get mode() { return mode; }, get phase() { return phase; }, get score() { return score; }, get view() { return { L, foes, tiny, hearts, sparks, cups, menu, beats, bt, shots, focus, deaf, turn, hero, press, alive }; }, get stats() { return { stage, hearts, score, sparks, turn, left: alive().map(f => f.kind + f.n).join(' '), ...stats }; },
    labels() { const b = beats.find(q => q.res < 0 && !q.auto); return menu ? ['Choose', menu.back ? 'Back' : ''] : b ? [b.kind === 'block' ? 'Block' : 'Now!', ''] : phase === 'foes' ? ['Block', ''] : ['Next', '']; },
    down(k) { if (mode !== 'play') return; if (menu) { if (k === 'a') answerMenu(menu.i); else if (menu.back) answerMenu(-1); return; } if (k === 'a' && beats.some(b => b.res < 0)) { press(); return; } if (k === 'a') for (const t of timers) if (t.soft) t.skip = true; },
    start(o = {}) { endless = !!o.endless; finish = o.done || null; mode = 'play'; if (!o.again || endless) { score = 0; told = {}; open(endless ? 0 : o.stage || 0); } else open(stage); meeting(); },
    leave() { mode = 'idle'; timers = []; beats = []; menu = null; ui.cmd(null); ui.sparks(-1); }, advance
  };
}
