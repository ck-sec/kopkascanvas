/* Chapter 3, Jumanji: a plan of six hundred pages that nobody has read, a game made out of it, and one road for sixty-seven postal companies. */
import { rgb } from './gl.js';
import { OFFICE, GUIDE, POSTS, LEADER, TIED, SPEAKER, UV } from './toys.js';
import { buildMeeting, buildStage, crowd, LATE } from './rooms.js';
import { buildClearing, DUSK, PEEK, MAIL, slab, carrier, monkey, fern, broad, vines } from './jungle.js';

const PI = Math.PI, ME = 'Christoph', P = 'Project lead', N = 'Boss from the north', I = 'Boss from the islands', B = 'Boss from the big city', clamp = (v, a, b) => v < a ? a : v > b ? b : v, ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };

export function createPost(T, arrive) {
  const { G, K, ui, sound, fx, places, voice, go, person, act, chick, wait, rest, walk, shot, curtain, say, two, meet, roam } = T, wide = () => G.aspect > 1.02;
  Object.assign(voice, { [P]: 1.35, [N]: .6, [I]: 1.12, [B]: .86, 'Somebody in a bush': 1.6, 'Somebody in a tree': 1.9, 'Somebody in row three': 1.2, Presenter: 1.3 });
  /* what changes during a scene: how far the lid is open, how much jungle is in the room, who looks out of the leaves, how many hands are up */
  const now = { lid: 0, lidTo: 0, green: 0, greenTo: 0, peek: 0, peekTo: 0, all: 0, hands: 0, handsTo: 0, cheer: 0, map: false };
  const glide = (dt, k, v) => { now[k] += clamp(now[k + 'To'] - now[k], -dt * v, dt * v); };
  const room = { side: 1.7, up: 3.5, back: 7.9, eye: 1.5 };

  /* ---------- the room ---------- */
  /* the game: a wooden case with corners of brass, and a road inside */
  function box(x, y, z, open, t) {
    const g = open * (.5 + Math.sin(t * 6) * .12); K.at(x, y, z); K.box(0, .07, 0, .72, .075, .5, .04, '#6b4128', { gloss: .5 }); for (const s of [-1, 1]) for (const q of [-1, 1]) K.lo(s * .68, .07, q * .46, .07, .085, .07, .03, '#e8b64a', { gloss: .8 }); if (open > .05) { K.lo(0, .14, 0, .66, .012, .44, .01, '#2c5a45', { glow: g }); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) K.pic(-.48 + i * .32, .165, -.29 + j * .29, .3, .27, (i * 2 + j) % 3 ? UV.bend : UV.way, { rx: -PI / 2, rz: (i + j) % 4 * PI / 2, glow: g }); }
    K.at(x, y, z).in(0, .16, -.48, -open * 1.95); K.box(0, .035, .48, .72, .04, .5, .03, '#7d4c2e', { gloss: .5 }); K.lo(0, .082, .48, .56, .008, .35, .006, '#8f5a36'); K.ball(0, .09, .48, .1, '#4dffd0', { glow: .35 + open * .6, gloss: .9 }); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4; K.lo(Math.cos(a) * .27, .09, .48 + Math.sin(a) * .2, .1, .012, .025, .01, '#e8b64a', { ry: -a, gloss: .8 }); } K.up(); if (open > .1) { G.fx(0, x, y + .5, z, 1.5, [.25, 1, .75], open * .4); if (Math.random() < .3 * open) fx.add({ k: 1, x: x + Math.random() - .5, y: y + .2, z: z + Math.random() * .6 - .3, vy: 1.1, life: 1.1, size: .035, c: [.4, 1, .8], a: .9 }); }
  }
  /* leaves that come out of the corners */
  function wilder(g, t) { const w = (a, b, s, k, f) => { const q = ease(g * 1.7 - k); if (q > .02) f(K, a, b, s * q); }; for (const s of [-1, 1]) { w(s * 4.3, -3.3, 1.35, .1, broad); w(s * 4.6, -1.5, 1.15, .3, fern); w(s * 4.4, .7, 1.25, 0, broad); w(s * 3.1, 2.0, .95, .5, fern); w(s * 2.75, -3.7, 1.0, .4, fern); w(s * 2.45, -3.5, 1.45, .2, broad); w(s * 2.5, 1.2, 1.05, .35, fern); } if (g > .3) { vines(K, -2.2, -.1, ease(g * 1.6 - .5), t); vines(K, 2.35, .1, ease(g * 1.6 - .6), t); } }
  places.meeting = { build: () => buildMeeting(G), walk: room };
  places.meetnight = { build: () => buildMeeting(G, 'night'), env: LATE, look: { focus: .45, blur: .6, bloom: .6, vig: .55 }, live(t, dt) { glide(dt, 'lid', .8); glide(dt, 'green', .55); G.env.lamp = [.1, 2.9, -.9, 1.25 * (1 - now.lid * .45) + (now.lid > .02 && now.lid < .98 ? Math.sin(t * 31) * .35 : 0)]; G.env.lampC = [1.7 - now.lid * 1.2, 1.25 + now.lid * .3, .75 + now.lid * .4]; box(0, .82, -1.12, ease(now.lid), t); wilder(now.green, t); K.home(); K.lo(1.05, .85, -.95, .02, .02, .17, .015, '#c9ced8', { ry: .5, gloss: .9 }); K.lo(1.05, .85, -.95, .02, .02, .17, .015, '#c9ced8', { ry: 1.0, gloss: .9 }); for (const s of [.62, .9]) K.ring(1.05 - Math.sin(s) * .2, .86, -.95 - Math.cos(s) * .2, .05, .016, '#e23b2e', { rx: PI / 2 }); } };
  places.meetwild = { build: () => buildMeeting(G, 'wild'), walk: room, live(t) { box(1.4, .82, -1.12, 1, t); wilder(1, t); monkey(K, 2.3, .46, -2.1, -.15 + Math.sin(t * .7) * .2, t, 0); K.at(2.2, .84, -1.55, .2); K.lo(0, 0, 0, .19, .008, .14, .006, '#fbfaf5'); K.lo(.02, .012, .02, .11, .005, .012, .004, '#e23b2e', { ry: .4 }); } };

  /* ---------- the clearing ---------- */
  /* the list on the stump, or the map that is drawn there later */
  function stumpTop() { if (now.map) { for (let i = 0; i < 9; i++) { const a = i % 3, b = i / 3 | 0; slab(K, -.34 + a * .34, .86, -1.62 + b * .34, [1, 0, 1, 0, 1, 0, 1, 1, 0][i], [1, 1, 2, 0, 3, 0, 0, 1, 0][i] * -PI / 2, .22, .25); } G.fx(0, 0, 1.0, -1.3, 1.3, [1, .75, .3], .16); } else { K.at(.1, .8, -1.25, .15); K.lo(0, 0, 0, .3, .012, .42, .01, '#fbf6e6'); for (let i = 0; i < 6; i++) K.lo(-.03, .014, -.3 + i * .11, .2 - (i % 3) * .03, .004, .014, .004, '#6a7286'); K.lo(.1, .22, .52, .22, .012, .16, .01, '#fbf6e6', { rx: 1.2 }); } }
  const others = (t, dt) => { glide(dt, 'peek', 1.6); if (now.peek > .02 && !now.all) PEEK.forEach(([x, z, y], i) => { const q = ease(now.peek * 1.6 - (i % 5) * .13); if (q > .02) carrier(K, MAIL[(i * 3 + 1) % MAIL.length], x * .93, (q - 1) * 1.1 + .1 + Math.abs(Math.sin(t * 4 + i * 1.9)) * .07 * q, z + .15, y + Math.sin(t * .8 + i) * .2, 0, i); }); };
  /* all sixty-seven, in a half circle around the stump */
  const RING = [[2.75, 13], [3.45, 16], [4.2, 18], [5.0, 20]].flatMap(([r, n], j) => Array.from({ length: n }, (_, i) => { const a = PI * (1.06 + (i + (j % 2) * .25) / (n - 1) * .86); return [Math.cos(a) * r * 1.12, -.9 + Math.sin(a) * r, Math.atan2(-Math.cos(a), -Math.sin(a)), i]; }));
  function crowdOf67(t, dt) { if (!now.all) return; now.all += dt; RING.forEach(([x, z, y], k) => { const q = clamp(now.all * 3.2 - (k % 23) * .16, 0, 1); if (q > 0) carrier(K, MAIL[(k * 5) % MAIL.length], x, (1 - q) * 1.6 + Math.abs(Math.sin(t * 3.4 + k * 1.3)) * .06, z, y, 0, k); }); }
  places.clearing = { build: () => buildClearing(G), dust: '#d9b98a', walk: { side: 2.6, up: 3.7, back: 7.7, eye: 1.25 }, live(t, dt) { stumpTop(); others(t, dt); monkey(K, 3.35, .05, -2.5, -.9 + Math.sin(t * .6) * .25, t, 0); } };
  places.clearingdusk = { build: () => buildClearing(G), env: DUSK, look: { focus: .46, blur: .65, bloom: .55, vig: .5 }, live(t, dt) { G.env.lamp = [0, 1.7, -1.1, 1.15 + Math.sin(t * 9) * .08]; stumpTop(); others(t, dt); crowdOf67(t, dt); for (let i = 0; i < 14; i++) { const a = t * .23 + i * 1.7, r = 2.4 + (i * 7 % 5) * .7; G.fx(0, Math.cos(a) * r, .8 + Math.sin(t * .9 + i * 2) * .5 + (i % 3) * .5, -1 + Math.sin(a * 1.3) * r * .7, .12, [1, .9, .4], .5 + Math.sin(t * 3 + i) * .4); } } };
  places.forum = { build: () => buildStage(G, ['#17457e', '#113463']), look: { focus: .46, blur: .7, bloom: .5, vig: .5 }, live(t, dt) { glide(dt, 'hands', 1.1); K.home().pic(0, 3.1, -4.5, 5.76, 3.28, UV.forum, { glow: .85 }); crowd(K, t, now.cheer, now.hands); G.env.lamp = [0, 3.0, -2.2, 1 + now.cheer * .3]; for (const x of [-3, -1, 1, 3]) G.fx(10, x * .8, .03, -.8, 1.7, [.7, .9, 1], .13); } };

  /* ---------- 1. six hundred pages ---------- */
  async function meeting() {
    go('meeting'); sound.tune('plan'); const me = T.hero = person(OFFICE, .9, 5.4, PI), p = person(LEADER, -2.95, .75, .7, { act: 'think', solid: .5 }), n = person(POSTS[0], -2.15, -2.75, .25, { solid: .45, bare: true }), i = person(POSTS[1], .45, -2.75, 0, { act: 'hips', solid: .45, bare: true }), b = person(POSTS[2], 2.1, -2.75, -.2, { solid: .45, bare: true }), hen = chick(-.72, -1.1, .25); hen.y = 1.58; hen.sit = true;
    await arrive('Jumanji', 'SAP, 2021', [[1.9, 3.6, 1.2], [.6, 3.1, -4.3]], [[-.2, 2.9, 4.6], [-.1, 2.1, -4.3]], 3.2); shot([.4, 3.0, 11.2], [.2, 1.4, 1.5], .36, 2); await walk(me, .7, 2.9, 2.6);
    await roam({ p, r: 1.6, label: 'Talk' }, 'walk to the project lead', [
      [-.72, -.1, .95, 'Read', '', '“The plan.” Six hundred pages.', 'There’s a coffee ring on page two. After that it’s clean.'],
      [n, 3.25, N, ['Half of our mail goes by snowmobile.', ['And the other half?'], 'By a slower snowmobile.', 'Nobody else has that problem.'], ['Nobody. You can write that down.']],
      [i, 3.25, I, ['Nine hundred islands. One boat.', ['What if it breaks?'], 'Then people write shorter letters.', 'Nobody else has that problem.'], ['It broke again. Nobody else has that problem.']],
      [b, 3.25, B, ['Forty floors. No lift.', ['Every day?'], 'My left leg’s stronger than my right one. I don’t know why.', 'Nobody else has that problem.'], ['We’ve counted the steps. Nobody else has done that.']],
      [4.3, .95, 1.35, 'Read', '', '“Next steps.”', 'There are no next steps.'], [3.95, -3.2, 1.1, 'Look', '', 'Sixty-seven pins. One for every postal company.', 'One of them is in the sea. Nobody dares to ask.']
    ]);
    meet(me, p, undefined, [1.3, .3]); act(p, ''); await say(p, P, 'You’re the new one for the post?'); await say(me, ME, 'Is that the plan?'); await say(p, P, 'How 67 postal companies get new software. It’s all in there.'); await say(me, ME, 'Has anybody read it?');
    shot([-.5, 2.35, 2.6], [-.7, 1.5, -1.1], .34, 2.6); await say(null, P, 'The chicken’s sitting on it.'); hen.talk = true; sound.bok(); await say(hen, 'Chicken', 'Bok.');
    shot([0, 2.5, wide() ? 3.4 : 4.2], [0, 1.45, -2.8], .36, 2.6); await say(n, N, 'It doesn’t help anyway. Our problem’s different.'); await say(i, I, 'Ours too.'); await say(b, B, 'Ours is more different.');
    two(me, p); const a = await say(p, P, 'You see. Where would you start?', ['With a shorter plan.', 'With a game.']); if (!a) { await say(p, P, 'We had a shorter one. Five hundred pages.'); await say(me, ME, 'Then with a game.'); }
    act(p, 'hips'); await say(p, P, 'A game. For the post.'); await say(me, ME, 'How hard can it be?'); act(p, ''); await say(p, P, 'What do you need?'); await say(me, ME, 'The plan. And scissors.'); await curtain(false);
  }

  /* ---------- 2. the same evening ---------- */
  async function night() {
    Object.assign(now, { lid: 0, lidTo: 0, green: 0, greenTo: 0 }); go('meetnight'); sound.tune(''); const me = T.hero = person(OFFICE, 1.2, -2.5, -.3), n = person(POSTS[0], -2.05, -2.4, .7, { bare: true }), i = person(POSTS[1], -1.0, -2.7, .35, { bare: true, act: 'think' }), b = person(POSTS[2], 3.05, -1.15, -1.45, { bare: true }), hen = chick(1.95, -.95, -.8), W = () => shot([.1, 2.9, wide() ? 4.4 : 5.0], [.15, 1.25, -1.7], .36, 2); hen.y = .82;
    await arrive('That night', 'Page one to six hundred', [[-1.5, 1.7, 1.1], [.2, 1.05, -1.3]], [[.3, 2.0, 2.7], [.15, 1.2, -1.6]], 2.8); W(); await say(n, N, 'What’s that?'); await say(me, ME, 'The plan. It’s a bit shorter now.'); await say(i, I, 'It’s a board game.'); act(i, ''); await say(me, ME, 'Every page is a piece of road.'); await say(b, B, 'Who goes first?');
    /* it opens by itself */
    sound.rumble(); shot([.15, 2.1, wide() ? 2.0 : 2.5], [.1, 1.15, -1.6], .36, 2); await rest(.9); now.lidTo = 1; sound.omen(); await wait(1.7); hen.talk = true; for (const p of [n, i, b]) act(p, 'edge'); await say(n, N, 'Did it just open by itself?'); ui.rhyme('Who opens me must see it through.', 'There is no road. It starts with you.'); sound.omen(); await rest(3.6); ui.rhyme(); act(me, 'think'); await say(me, ME, 'I didn’t write that.');
    now.greenTo = 1; act(me, 'edge'); sound.rumble(); W(); await wait(.7); sound.monkey(); sound.squawk(.6); fx.burst(0, 1.2, -1.1, 26, [rgb('#3da552'), rgb('#7ed36a'), rgb('#4dffd0')], 5, .13, 5); await wait(1.8); await curtain(false, [.5, .5]);
  }

  /* ---------- 3. the other side ---------- */
  async function otherside() {
    Object.assign(now, { peek: 0, peekTo: 0, all: 0, map: false }); go('clearing'); sound.tune('jungle', .8); const me = T.hero = person(GUIDE, .75, .75, PI), n = person(POSTS[0], -.85, .7, .7, { solid: .45 }), hen = chick(1.7, 1.2, -2); hen.follow = true; const W = () => shot([0, 3.0, wide() ? 6.6 : 7.4], [0, 1.05, -1.3], .36, 2.2);
    await arrive('The other side', 'One is through', [[.6, 3.3, -1.6], [0, 2.6, -6]], [[0, 2.6, 2.2], [0, 2.0, -6]], 2.8); meet(me, n); act(n, 'party'); await say(n, N, 'We’re through! That’s a nice road!'); act(n, ''); await say(me, ME, 'Thanks. It’s my first one.');
    const i = person(POSTS[1], 5.6, -.7, -PI / 2, { solid: .45 }), b = person(POSTS[2], -5.6, -.7, PI / 2, { solid: .45 }); W(); walk(i, 2.6, -.35, 3.2); await say(null, I, 'Nice road. Now ours!'); walk(b, -2.7, -.45, 3.2); await say(null, B, 'And ours!'); me.yaw = PI; n.yaw = PI; now.peekTo = 1; sound.flap(); await say(null, 'Somebody in a bush', 'And ours!'); await say(null, 'Somebody in a tree', 'And ours!');
    i.yaw = -.9; b.yaw = .9;
    await roam({ x: 0, z: -1.3, r: 1.75, label: 'Read' }, 'look at the list', [
      [n, 1.4, N, ['I left the snowmobile at the gate.', ['In the jungle?'], 'It’s a very good snowmobile.'], ['Do you think the monkeys can drive?']], [i, 1.4, I, ['It’s so dry here. How do you people live?'], ['So dry.']], [b, 1.4, B, ['No lift here either.', ['There’s only one floor.'], 'That’s what they always say.'], ['I took the stairs. There were no stairs.']],
      [-3.6, -2.2, 1.35, 'Talk', 'Somebody in a bush', 'We’re next!', ['Who’s we?'], 'Numbers five to thirty-one.'], [3.35, -2.5, 1.35, 'Look', '', 'A monkey. It has your pen.']
    ]);
    const nn = walk(n, -1.75, -2.35, 3), go1 = async () => { if (me.z > -1.8) await walk(me, me.x < 0 ? -1.75 : 1.75, -1.2, 3.4); await walk(me, .55, -2.85, 3.4); me.yaw = 0; }; W(); await go1(); await nn; n.yaw = .8; await say(null, '', '“Still waiting: 66.”'); await say(b, B, 'It’s only sixty-six more.');
    const a = await say(me, ME, '…', ['66 more roads?!', 'Is it the same jungle?']); if (!a) { await say(i, I, 'We’ve each got our own jungle. That’s the problem.'); await say(me, ME, 'Wait. Is it the same jungle?'); }
    await say(i, I, 'Of course not! Ours has monkeys.'); await say(b, B, 'Ours has monkeys!'); act(n, 'think'); await say(n, N, 'We just had monkeys.'); await say(me, ME, 'And a river?'); act(n, ''); await say(i, I, 'How do you know about the river?'); await rest(.7); act(me, 'think'); shot([.2, 2.2, 3.4], [.4, 1.35, -2.6], .34, 2.6); await say(me, ME, 'It’s the same jungle.'); sound.bok(); await say(hen, 'Chicken', 'Bok.');
    act(me, ''); W(); await say(n, N, 'So our problem isn’t special?'); await say(me, ME, 'Every problem’s special. The road isn’t.'); act(me, 'point'); await say(me, ME, 'We build it once. And then we draw a map.'); await say(b, B, 'For us?'); act(me, ''); await say(me, ME, 'For everybody.'); await curtain(false);
  }

  /* ---------- 4. the map ---------- */
  async function map() {
    Object.assign(now, { peek: 1, peekTo: 1, all: 0, map: true }); go('clearingdusk'); sound.tune('camp', .9); const me = T.hero = person(GUIDE, .5, -2.85, 0), n = person(POSTS[0], -1.75, -2.35, .6), i = person(POSTS[1], 2.3, -.55, -1.0, { act: 'think' }), b = person(POSTS[2], -2.35, -.5, 1.0, { act: 'hips' }), hen = chick(1.05, -.2, -.4), W = () => shot([0, 3.0, wide() ? 6.4 : 7.2], [0, 1.05, -1.4], .36, 2.2); hen.sit = true;
    await arrive('The map', 'Same jungle, that evening', [[.9, 2.5, .5], [0, .8, -1.4]], [[.3, 2.2, 2.6], [0, 1.0, -1.6]], 2.8); W(); await say(i, I, 'And you’re sure that’s the way?'); act(i, ''); await say(me, ME, 'No.'); act(me, 'point'); await say(me, ME, 'But now it’s on the map.'); act(me, ''); await say(b, B, 'And if it’s wrong?'); act(b, ''); await say(me, ME, 'Then we change the map. Not sixty-seven roads.'); act(n, 'think'); await say(n, N, 'That’s much less work.'); act(n, ''); await say(me, ME, 'That’s the idea.');
    /* and then everybody comes */
    sound.tune(''); sound.rumble(); await rest(.8); await say(n, N, 'They’re here.'); await say(me, ME, 'Who?'); now.all = .01; now.peekTo = 0; sound.drum(); shot([0, 3.9, wide() ? 7.6 : 8.6], [0, .9, -2.2], .38, 1.6); await wait(2.6); await say(n, N, 'Everybody.'); sound.bok(); await say(hen, 'Chicken', 'Bok.'); await say(null, 'Somebody in a tree', 'Sixty-seven companies. We brought snacks.'); await say(me, ME, 'How hard can it be?'); await curtain(false);
  }

  /* ---------- 5. the next morning ---------- */
  async function morning() {
    go('meetwild'); sound.tune('plan'); const me = T.hero = person(GUIDE, 1.0, .55, -1.2), p = person(LEADER, -4.4, 3.4, .9, { tool: 'cup', ta: .3 }), n = person(POSTS[0], -1.6, -2.7, .3, { bare: true }), i = person(POSTS[1], -.6, -2.75, .2, { bare: true }), b = person(POSTS[2], .4, -2.75, 0, { bare: true }), hen = chick(-.1, -.8, .4); hen.y = .82; hen.sit = true;
    await arrive('The next morning', 'Same room, more leaves', [[-3.2, 3.0, 2.2], [.8, 1.4, -2.4]], [[-.4, 2.8, 4.8], [0, 1.4, -2.2]], 2.8); shot([-.6, 2.3, 6.2], [-.4, 1.0, 0], .36, 2.4); await walk(p, -.75, 1.0, 2.6); meet(me, p); await say(p, P, 'What happened in here?'); await say(me, ME, 'We read the plan.'); shot([2.3, 2.2, 1.2], [2.3, 1.05, -2.1], .4, 2.6); await say(null, P, 'Why’s there a monkey at the table?'); await say(null, ME, 'It found a mistake.');
    shot([-.6, 2.35, 1.6], [-.6, 1.38, -2.8], wide() ? .4 : .5, 2.6); await say(n, N, 'That’s our road!'); await say(i, I, 'No, that’s ours!'); await say(b, B, 'It’s the same one.'); two(me, p); act(p, 'think'); await say(p, P, '67 companies, one road. Does it have a name?'); act(p, ''); await say(me, ME, 'Jumanji.'); await say(p, P, 'And the file?'); await say(me, ME, 'Jumanji, final, version two, really final.');
    await say(p, P, 'Frankfurt called. The World Leaders Forum.'); await say(p, P, 'They need somebody who knows the way.'); await say(me, ME, 'How many people?'); await say(p, P, 'Two hundred. From all over the world.'); act(me, 'hips'); await say(me, ME, 'How hard can it be?'); await curtain(false);
  }

  /* ---------- 6. Frankfurt ---------- */
  async function forum() {
    Object.assign(now, { hands: 0, handsTo: 0, cheer: 0 }); go('forum'); sound.tune(''); const S = 'Presenter', me = T.hero = person({ ...TIED, tie: OFFICE.tie }, -4.4, -.9, PI / 2), s = person({ ...SPEAKER, shirt: rgb('#1f6fa8') }, 2.75, -1.95, -.25), hen = chick(-3.6, .5, .5); hen.bow = '#1f9c90'; const W = () => shot([0, 2.7, wide() ? 10.2 : 11], [0, 2.0, -3], .36, 1.8), him = () => shot([.5, 1.9, 5.4], [.1, 1.15, -1], .34, 2.2);
    await arrive('World Leaders Forum', 'Frankfurt, October 2022', [[.8, 2.8, 12], [0, 2.7, -4]], [[0, 2.4, 9.6], [0, 2.3, -4]], 3); shot([1.2, 1.9, 5.2], [1.6, 1.1, -2], .36, 2); await say(s, S, 'Good morning, everybody.'); await say(s, S, 'Our next guest knows the way.'); W(); now.cheer = .6; sound.win(); await walk(me, 0, -.7, 2.8); me.yaw = 0; now.cheer = 0; him(); await rest(.5); await say(me, ME, 'Good morning. I’ve got a question.'); await say(me, ME, 'Who here has a problem that nobody else has?');
    W(); now.handsTo = 1; sound.flap(); await wait(2.1); await say(me, ME, 'Good. Keep your hands up.'); await say(me, ME, 'And now look around.'); await rest(1.2); now.handsTo = 0; now.cheer = .45; sound.cheerlet(1); await wait(1.0); now.cheer = .1;
    await say(null, 'Somebody in row three', 'And how hard can it be?'); him(); await say(me, ME, 'Hard.'); act(me, 'point'); await say(me, ME, 'That’s why there’s a map.'); act(me, ''); now.cheer = 1; W(); sound.win(); act(me, 'party'); await rest(2.4); act(me, ''); now.cheer = .12; sound.tune('plan', .92);
    const n = person(POSTS[0], 4.9, .1, -PI / 2, { bare: true }); walk(n, 1.35, -.6, 2.4); shot([.6, 1.8, 5.0], [.65, .8, -.6], .33, 2.4); me.yaw = PI / 2; await wait(1.6); n.yaw = T.facing(n, me); await say(n, N, 'You left this in the jungle.'); now.cheer = 0; await ui.item('tile', 'Road tile', 'Build it once. Then everybody can walk it.');
    await say(n, N, 'We’ve got a small problem, by the way.'); await say(me, ME, 'Let me guess. Nobody else has it.'); await say(n, N, 'A monkey has the snowmobile.'); sound.bok(); await say(hen, 'Chicken', 'Bok.'); await curtain(false);
  }
  return { meeting, night, otherside, map, morning, forum };
}
