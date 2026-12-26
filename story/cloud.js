/* Chapter 4, The boardroom: ninety slides, an empty passport, four countries, and what people mean when they say no. */
import { rgb } from './gl.js';
import { OFFICE, LEADER, POSTS, TIED, COLLEAGUES, NEIGHBOUR, UV } from './toys.js';
import { buildMeeting, buildStage, crowd } from './rooms.js';
import { monkey } from './jungle.js';
import { buildBoard, outside, TOP } from './board.js';
import { folder, troupe, NAMES } from './worries.js';
import { buildSky, glider, weather, HIGH, HEAD } from './sky.js';
import { C } from './parts.js';

const PI = Math.PI, ME = 'Christoph', P = 'Project lead', N = 'Boss from the north', I = 'Interpreter', H = 'Caretaker', clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const PRICE = NAMES.price, SAFE = NAMES.safe, STAMP = NAMES.stamp, LATER = NAMES.later, OLD = NAMES.old;
const LISTENER = { ...COLLEAGUES[0], shirt: rgb('#5d6b86'), shorts: rgb('#2d3146'), sock: rgb('#2d3146'), shoe: rgb('#22242e'), sole: rgb('#22242e') }, KEEPER = { ...NEIGHBOUR, shirt: rgb('#6b5136'), bib: rgb('#39465c'), shorts: rgb('#39465c'), sock: rgb('#39465c') };

export function createCloud(T, arrive) {
  const { G, K, ui, sound, fx, places, voice, go, person, act, chick, wait, rest, walk, shot, curtain, say, two, meet, roam } = T, wide = () => G.aspect > 1.02;
  Object.assign(voice, { [P]: 1.35, [N]: .6, [I]: 1.42, [H]: .72, Monkey: 2.1, [PRICE]: 1.25, [SAFE]: .84, [STAMP]: .68, [LATER]: 1.5, [OLD]: .48, 'All three': .9, 'Somebody in row one': 1.15, 'Somebody in row two': .8, 'Somebody in row three': 1.6 });
  /* the worries that are in the room, the paper that flies, and how much the crowd cheers */
  const now = { list: [], sheets: [], cheer: 0, flash: 0, sky: 0 };
  const { mon, worries } = troupe(T, now, C.night);
  const clear = () => { now.list = []; now.sheets = []; now.cheer = now.flash = 0; };
  /* somebody who will not be talked to like that */
  const grow = (m, s, q = .5) => { m.to = s; m.sq = -.35; m.mood = 'loud'; sound.grow(); T.quake(q); fx.ring(m.x, m.y + .1, m.z, C.red, .3, 1.8 * s, .4, true, .12); };

  /* ---------- places ---------- */
  places.meetafter = { build: () => buildMeeting(G, 'after'), walk: { side: 1.7, up: 3.5, back: 7.9, eye: 1.5 }, live(t, dt) {
    /* the board game, with a lot of tape around it */
    const j = Math.max(0, Math.sin(t * 2.2)) * Math.abs(Math.sin(t * 23)) * .012; K.at(-.72, .82 + j, -1.1, .12); K.box(0, .07, 0, .56, .075, .4, .04, '#6b4128', { gloss: .5 }); K.box(0, .18, 0, .56, .04, .4, .03, '#7d4c2e', { gloss: .5 }); K.ball(0, .235, 0, .07, '#4dffd0', { glow: .5 + Math.sin(t * 5) * .2, gloss: .9 }); for (const a of [-.3, .3]) K.lo(a, .125, 0, .06, .115, .425, .02, '#d9dee6', { gloss: .6 }); K.lo(0, .125, 0, .585, .115, .05, .02, '#d9dee6', { gloss: .6 }); K.home();
    if (!now.busy) monkey(K, 2.3, .46, -2.1, -.15 + Math.sin(t * .7) * .2, t, 0); else monkey(K, -2.2, .46, -2.2, .35 + Math.sin(t * .7) * .2, t, 0); K.at(now.busy ? -2.1 : 2.25, .84, -1.6, .2); K.lo(0, 0, 0, .22, .01, .15, .008, '#3a3f52'); for (let i = 0; i < 12; i++) K.lo(-.14 + (i % 4) * .09, .016, -.07 + (i / 4 | 0) * .06, .03, .008, .02, .006, i % 5 ? '#e9eef4' : '#e8503a'); K.home(); worries(t, dt);
  } };
  for (const v of ['au', 'jp', 'us', 'uk']) places['room' + v] = { build: () => buildBoard(G, v), walk: { side: 2.6, up: 3.5, back: 7.4, eye: 1.55 }, look: { focus: .5, blur: .5, bloom: .32, vig: .42 }, live(t, dt) { outside(K, G, v, t); worries(t, dt); } };
  /* on the paper plane; everybody who rides along moves with it */
  const F = [Math.sin(HEAD), Math.cos(HEAD)], seatAt = (a, b) => [F[0] * a + F[1] * b, F[1] * a - F[0] * b];
  for (const k of ['day', 'dawn', 'night', 'rain', 'dusk']) places['sky' + k] = { build: () => buildSky(G, k), look: { focus: .5, blur: .5, bloom: .42, vig: .42 }, live(t, dt) {
    const up = Math.sin(t * 1.25) * .13 + Math.sin(t * .7) * .07, r = Math.sin(t * .85) * .07; now.sky = up; glider(K, 0, HIGH + up, 0, HEAD, -.05 + Math.sin(t * 1.25 + 1) * .03, r); for (const p of T.riders || []) p.y = HIGH + up + (p.seat || .1); if (T.hen) T.hen.y = HIGH + up + .1; for (const m of now.list) m.y = HIGH + up + .08; weather(K, G, k, t, now.sheets); worries(t, dt);
    now.flash = Math.max(0, now.flash - dt * 2.6); if (k === 'rain') G.env.sun = [.92, .98, 1.08].map(q => q + now.flash * 2.2);
  } };
  places.class = { build: () => buildStage(G, ['#1f7f78', '#155f5e']), look: { focus: .46, blur: .7, bloom: .5, vig: .5 }, live(t, dt) { K.home().pic(0, 3.1, -4.5, 5.76, 2.9, UV.class, { glow: .85 }); crowd(K, t, now.cheer, 0); G.env.lamp = [0, 3.0, -2.2, 1 + now.cheer * .3]; for (const x of [-3, -1, 1, 3]) G.fx(10, x * .8, .03, -.8, 1.7, [.75, 1, .92], .13); if (now.paper) { const q = clamp((t - now.paper) / .9, 0, 1); folder(K, 2.35 - q * 3.36, 1.35 + Math.sin(q * PI) * 1.2 - q * .4, -.75 + q * .3, 1.25 - q * .3, t * 3 * (1 - q), t * 6 * (1 - q), 0); } worries(t, dt); } };

  /* ---------- the flights ---------- */
  async function fly(kind, title, sub) {
    clear(); go('sky' + kind); sound.tune(kind === 'rain' ? '' : 'plan', kind === 'night' ? .78 : .92); const [x, z] = seatAt(-.35, 0), [a, b] = seatAt(1.35, .15), me = T.hero = person(OFFICE, x, z, HEAD - .15, { act: 'sit', bare: true }), hen = chick(a, b, HEAD - .4); hen.sit = false; T.riders = [me];
    await arrive(title, sub, [[-5.2, HIGH + 1.0, 11.5], [-1.0, HIGH + .9, 0]], [[1.4, HIGH + 2.6, wide() ? 7.2 : 8.2], [.1, HIGH + .7, 0]], 2.6); shot([.9, HIGH + 2.4, wide() ? 5.5 : 6.4], [.25, HIGH + .38, 0], .34, 1.6); return { me, hen };
  }
  const sheet = (d = 0) => now.sheets.push({ t: T.time + d, x: .1, y: HIGH + 1.0, z: .3, p: Math.random() * 3 });

  /* ---------- 1. an empty passport ---------- */
  async function passport() {
    clear(); now.busy = false; go('meetafter'); sound.tune('plan'); const me = T.hero = person(OFFICE, .9, 5.4, PI), p = person(LEADER, -2.95, .75, .7, { act: 'think', solid: .5 }), n = person(POSTS[0], -2.15, -2.75, .25, { solid: .45, bare: true }), hen = chick(.4, 4.6, 2.6); hen.follow = true;
    await arrive('The boardroom', 'SAP, 2023', [[1.9, 3.6, 1.2], [.6, 3.1, -4.3]], [[-.2, 2.9, 4.6], [-.1, 2.1, -4.3]], 3.2); shot([.4, 3.0, 11.2], [.2, 1.4, 1.5], .36, 2); await walk(me, .7, 2.9, 2.6);
    await roam({ p, r: 1.6, label: 'Talk' }, 'walk to the project lead', [
      [2.3, -2.1, 2.45, 'Look', '', 'The monkey from the jungle. It works here now.', 'It’s better with numbers than you are.'],
      [-.72, -.1, .95, 'Look', '', 'The board game. Somebody has put tape around it.', 'Something in there is still drumming.'],
      [n, 3.25, N, ['We’ve got the snowmobile back.', ['And the monkey?'], 'It drives better than I do.'], ['It even brakes.']],
      [4.3, .95, 1.35, 'Read', '', '“Next steps.”', 'There’s only one: “Ask Christoph.”'], [3.95, -3.2, 1.1, 'Look', '', 'Sixty-seven pins, one road.', 'The pin in the sea has got a little boat now.']
    ]);
    hen.follow = false; meet(me, p, undefined, [1.3, .3]); act(p, ''); await say(p, P, 'There you are. The post is rolling.'); await say(p, P, 'Now we’ve got something new. A cloud for governments.'); await say(me, ME, 'Who’s done that before?');
    const a = await say(p, P, 'Nobody.', ['And who tells me how?', 'How hard can it be?']); if (!a) { await say(p, P, 'You tell us. When you’re back.'); await say(me, ME, 'How hard can it be?'); }
    act(p, 'hips'); await say(p, P, 'That’s what the last one said.'); await say(me, ME, 'And where’s the last one?'); shot([2.1, 2.0, 1.4], [2.3, 1.0, -2.1], .4, 3); await rest(.7); sound.monkey(); await say(null, 'Monkey', 'Ook.'); two(me, p); await rest(.5); await say(me, ME, 'I see.'); act(p, '');
    await say(p, P, 'Australia, Japan, the United States, the United Kingdom.'); await say(p, P, 'You’ll need this.'); await ui.pass(0); await say(me, ME, 'It’s empty.'); await say(p, P, 'Come back when it isn’t.'); act(me, 'hips'); await say(me, ME, 'I’m prepared. I’ve got ninety slides.'); await say(p, P, 'Ninety.'); act(me, ''); await say(me, ME, 'Too few?'); await say(p, P, 'Have a good flight.'); await curtain(false);
  }
  async function flight1() {
    const { me, hen } = await fly('day', 'To Australia', 'Twenty hours by paper plane'); me.tool = 'phone'; await say(me, ME, 'Slide one: who we are.'); await say(me, ME, 'Slide two to eighty-nine: what we can do.'); hen.sit = true; await say(hen, 'Chicken', 'Zzz.'); await say(me, ME, 'Slide ninety: any questions?'); await rest(.6); await say(me, ME, 'They’re going to love it.'); await curtain(false, [.5, .4]);
  }

  /* ---------- 2. Australia ---------- */
  async function australia() {
    clear(); go('roomau'); sound.tune(''); const me = T.hero = person(OFFICE, -1.4, 1.3, 2.6, { bare: true }), hen = chick(-2.6, 1.7, 2.3), m = mon('price', .9, TOP, -1.75, .95, { mood: 'calm' }), W = (d = 0) => shot([.4, 2.9, (wide() ? 6.4 : 7.0) + d], [-.05, 1.45, -1.2], .36, 3), IT = () => shot([-.1, 2.2, 2.4], [.9, 1.65, -1.75], .36, 3);
    await arrive('Australia', 'Meeting 1 of 4', [[-.6, 2.6, 1.6], [.4, 2.9, -9]], [[.3, 2.9, 5.2], [.2, 1.9, -5]], 2.6); W(); await rest(.6); m.mood = 'loud'; await say(m, PRICE, 'Too expensive!'); await say(me, ME, 'I haven’t said anything yet.'); await say(m, PRICE, 'And it’s already too expensive!');
    act(me, 'point'); await say(me, ME, 'Let me explain. Slide one.'); act(me, ''); grow(m, 1.4); await wait(.35); await say(m, PRICE, 'TOO EXPENSIVE!'); act(me, 'talk'); await say(me, ME, 'Slide two. As you can see …'); act(me, 'edge'); grow(m, 1.95, .9); W(.8); await wait(.4); await say(m, PRICE, 'TOO! EXPENSIVE!'); await say(hen, 'Chicken', 'Bok.'); act(me, ''); await say(me, ME, 'It gets bigger when I talk.'); await say(hen, 'Chicken', 'Bok.'); act(me, 'think'); await say(me, ME, 'So what if I don’t?');
    await say(me, ME, '…'); m.to = 1.29; m.sq = .3; m.mood = 'sad'; sound.shrink(2); IT(); await wait(.9); await say(m, PRICE, '…What?'); act(me, 'listen'); W(); await say(me, ME, 'Nothing. Go on. I’m listening.'); m.mood = 'loud'; await rest(.4); await curtain(false, [.6, .4]);
  }
  /* what they say afterwards, when they are small */
  async function after(view, f) { clear(); go('room' + view); sound.tune('camp', 1.05); const me = T.hero = person(OFFICE, -1.4, 1.3, 2.5, { bare: true }), hen = chick(-2.6, 1.7, 2.3); shot([-.15, 2.4, wide() ? 5.0 : 5.7], [-.55, 1.15, -.4], .34, 3, true); T.ready(); await rest(.8); await f(me, hen); await curtain(false); }
  const afterAu = () => after('au', async me => {
    const m = mon('price', .35, TOP, -.65, .56, { mood: 'calm' }); await say(m, PRICE, 'Nobody’s ever asked me that before.'); await say(me, ME, 'Asked you what?'); await say(m, PRICE, 'How much I’ve got left.'); act(me, 'think'); await say(me, ME, 'And what did you think of my slides?'); m.sq = .2; await say(m, PRICE, 'What slides?'); act(me, ''); await say(m, PRICE, 'Here, a stamp. It’s free.'); m.hop = .7; await ui.pass(1);
  });
  async function flight2() {
    const { me, hen } = await fly('dawn', 'To Japan', 'Ten hours, one paper jam'); act(me, 'throw'); sound.fling(); sheet(.1); await say(me, ME, 'Slide one. Bye.'); act(me, 'sit'); await rest(.3); act(me, 'throw'); sound.flap(); for (let i = 0; i < 22; i++) sheet(.05 + i * .045); await say(me, ME, 'Slide two to eighty-nine. Bye.'); act(me, 'sit'); await say(hen, 'Chicken', 'Bok?'); await say(me, ME, 'I’m only keeping the last one.'); await say(me, ME, '“Any questions?”'); await curtain(false, [.5, .4]);
  }

  /* ---------- 3. Japan ---------- */
  async function japan() {
    clear(); go('roomjp'); sound.tune('camp', .82); const me = T.hero = person(OFFICE, .6, 3.6, PI, { bare: true }), p = person(LISTENER, -2.6, 1.25, 1.1, { solid: .5, bare: true, act: 'hold' }), hen = chick(1.2, 3.9, 2.9), s = mon('stamp', -.35, TOP, -1.75, .95, { mood: 'calm', w: .1 }), q = mon('safe', 1.95, TOP, -2.0, 1.0, { mood: 'calm', w: .1 }); hen.follow = true; s.look = q.look = [.1, -.1];
    await arrive('Japan', 'Meeting 2 of 4', [[-.6, 2.7, 1.4], [.4, 3.1, -9]], [[.2, 2.9, 4.6], [.2, 2.0, -5]], 2.8);
    await roam({ p, r: 1.6, label: 'Talk' }, 'walk to the interpreter', [
      [-.35, .5, 1.15, 'Look', STAMP, '…', ['Good morning.'], '…'], [1.95, .5, 1.15, 'Look', SAFE, '…', ['Nice key.'], '…'],
      [-5.0, -3.9, 1.5, 'Look', '', 'A very small tree. It’s three hundred years old.', 'It has never been in a hurry.'], [5.1, -4.0, 1.5, 'Look', '', 'A red sun and a branch. Nothing else.', 'It’s enough.']
    ]);
    hen.follow = false; meet(me, p, undefined, [1.35, .25]); act(p, ''); await say(p, I, 'They’ve been waiting for you.'); await say(me, ME, 'What have they said so far?'); await say(p, I, 'Nothing.'); await say(me, ME, 'And what does that mean?'); await say(p, I, 'That they’re thinking. It’s a good sign.'); await say(me, ME, 'And what do I do?'); await say(p, I, '…'); await rest(.4); await say(me, ME, '…'); act(p, 'got'); await say(p, I, 'Very good.'); act(p, ''); shot([.5, 2.6, 5.2], [.8, 1.55, -1.9], .36, 3); sound.warnup(); s.mood = q.mood = 'loud'; s.sq = q.sq = -.2; await say(s, STAMP, 'No stamp, no deal!'); await say(q, SAFE, 'Is it safe?'); await curtain(false, [.6, .4]);
  }
  const afterJp = () => after('jp', async (me, hen) => {
    const s = mon('stamp', .1, TOP, -.65, .56, { mood: 'calm' }), q = mon('safe', .95, TOP, -.7, .56, { mood: 'calm' }); await say(s, STAMP, 'Everything’s in order. All forty pages.'); await say(me, ME, 'Would you like to stamp it?'); s.mood = 'sad'; await say(s, STAMP, '…May I?'); s.mood = 'calm'; s.hop = 1; sound.spring(); await ui.pass(2); await say(q, SAFE, 'Is it safe in your backpack?'); await say(me, ME, 'There’s a chicken guarding it.'); await say(hen, 'Chicken', 'Bok.'); await say(q, SAFE, '…That’s safe.');
  });
  async function flight3() {
    const { me, hen } = await fly('night', 'To the United States', 'You land before you take off'); await say(me, ME, 'We left on Tuesday evening.'); await say(me, ME, 'And we land on Tuesday morning.'); await say(hen, 'Chicken', 'Bok?'); act(me, 'sit'); await say(me, ME, 'I don’t get it either.'); await say(me, ME, 'But it means two breakfasts.'); hen.talk = true; sound.bok(); await say(hen, 'Chicken', 'Bok!'); await say(me, ME, 'One’s yours.'); await curtain(false, [.5, .4]);
  }

  /* ---------- 4. the United States ---------- */
  async function states() {
    clear(); go('roomus'); sound.tune(''); const me = T.hero = person(OFFICE, -1.4, 1.3, 2.7, { bare: true, tool: 'cup' }), l = mon('later', -1.15, TOP, -1.75, .9, { mood: 'sad' }), m = mon('price', .75, TOP, -2.0, 1.1), q = mon('safe', 2.6, TOP, -1.75, 1.05), W = () => shot([.6, 3.0, wide() ? 6.6 : 7.4], [.45, 1.5, -1.6], .37, 3);
    await arrive('United States', 'Meeting 3 of 4', [[-.6, 2.7, 1.4], [.4, 3.0, -9]], [[.4, 2.9, 5.2], [.4, 1.9, -5]], 2.4); W(); await rest(.4); await say(m, PRICE, 'Too expensive!'); await say(q, SAFE, 'Is it safe?!'); await say(l, LATER, 'Maybe next ye…'); m.sq = q.sq = -.25; sound.grow(); m.to = 1.25; q.to = 1.2; await say(m, PRICE, 'TOO EXPENSIVE!'); await say(q, SAFE, 'IS IT SAFE?!'); me.tool = ''; await say(me, ME, 'One after the other, please.'); m.talk = q.talk = true; await say(l, 'All three', 'NO!'); m.talk = q.talk = false; await rest(.4);
    shot([-1.9, 2.3, 3.0], [-1.1, 1.35, -1.75], .36, 3); await say(me, ME, 'You were going to say something.'); await say(l, LATER, '…Me?'); await say(me, ME, 'You.'); l.mood = 'calm'; await say(l, LATER, 'Nobody’s ever let me finish before.'); W(); act(me, 'listen'); await say(me, ME, 'Take your time. I’ve had two breakfasts.'); await curtain(false, [.5, .4]);
  }
  const afterUs = () => after('us', async me => {
    const l = mon('later', -.55, TOP, -.65, .54, { mood: 'calm' }), m = mon('price', .55, TOP, -.75, .54, { mood: 'calm' }), q = mon('safe', 1.35, TOP, -.7, .54, { mood: 'calm' }); await say(l, LATER, 'We could start today.'); await say(me, ME, 'It’s two minutes to six.'); await say(l, LATER, 'Then I’ll hurry.'); l.path = [-.3, -.62]; await rest(1.3); await say(q, SAFE, 'Is it moving?'); await say(m, PRICE, 'I think so.'); await say(l, LATER, 'Do you want the stamp today or tomorrow?'); await say(me, ME, 'Today.'); l.hop = .8; await say(l, LATER, '…Today! Wow.'); await ui.pass(3);
  });
  const thunder = () => { now.flash = 1; sound.rumble(); T.quake(.3); };
  async function flight4() {
    const { me, hen } = await fly('rain', 'To the United Kingdom', 'It’s raining. Of course it is'); await say(me, ME, 'Only one more.'); await say(me, ME, 'They say it was there before the building.'); thunder(); hen.talk = true; await say(hen, 'Chicken', 'BOK!'); const [x, z] = seatAt(-1.35, .1); hen.x = x; hen.z = z; await say(me, ME, 'It’ll be nice.'); thunder(); await rest(.9); act(me, 'sit'); await say(me, ME, 'It’ll be quick.'); await curtain(false, [.5, .4]);
  }

  /* ---------- 5. the United Kingdom ---------- */
  async function kingdom() {
    clear(); go('roomuk'); sound.tune('camp', .74); const me = T.hero = person(OFFICE, .4, 3.6, PI, { bare: true }), p = person(KEEPER, -2.7, 1.3, 1.0, { solid: .5, act: 'hips' }), hen = chick(1.0, 3.9, 2.9), o = mon('old', 1.15, 0, -3.95, 1.15, { mood: 'calm', shut: true, w: -.5, yaw: 0 }); hen.follow = true;
    await arrive('United Kingdom', 'Meeting 4 of 4', [[-.6, 2.7, 1.4], [.0, 3.0, -9]], [[.2, 2.9, 5.0], [.2, 1.9, -5]], 2.8);
    await roam({ x: 1.15, z: .45, r: 1.0, label: 'Look' }, 'find out who’s in charge here', [
      [p, 1.6, H, ['Are you here about the new way?', ['Yes. Who’s in charge here?'], 'It is.', ['The filing cabinet?'], 'It was here first. They built the house around it.'], ['The last one’s still in drawer two.', 'Sometimes you can hear him typing.']],
      [-5.0, -3.9, 1.5, 'Look', '', 'The clock has stopped. Nobody has said anything.', 'That was in March.'], [5.1, -4.0, 1.5, 'Take', '', 'An umbrella. There’s a note on it: “Do not move.”', 'You don’t move it.']
    ]);
    hen.follow = false; await walk(me, -.2, 1.35, 3); me.yaw = 2.6; shot([-.6, 2.3, 2.6], [1.1, 2.2, -3.95], .37, 2.6); await say(null, '', 'A filing cabinet. It’s very old.'); await rest(.5); sound.drawer(0); o.shut = false; o.mood = 'loud'; o.sq = .12; await rest(.7); await say(null, '', 'It’s looking back.'); await say(o, OLD, 'We’ve always done it this way.'); await say(me, ME, 'I haven’t said anything yet.'); await say(o, OLD, 'We’ve always done that, too.'); shot([-.3, 1.3, 2.7], [1.1, 2.55, -3.95], .42, 3); grow(o, 1.5, 1); o.pull = [1, 1, 1, 0]; o.w = .5; sound.roar(); hen.talk = true; await say(hen, 'Chicken', 'Bok.'); await curtain(false, [.6, .4]);
  }
  const afterUk = () => after('uk', async me => {
    const o = mon('old', .55, TOP, -.75, .46, { mood: 'calm', yaw: .1 }); await say(o, OLD, 'I’ve got a stamp, too. Drawer four.'); o.pull = [0, 0, 0, 1]; sound.drawer(1); await rest(.7); await say(o, OLD, 'From 1911. Nobody’s ever asked for it.'); await say(me, ME, 'I’m asking.'); o.hop = .6; await ui.pass(4); await say(o, OLD, 'And now?'); await say(me, ME, 'Have you ever been outside?'); o.mood = 'sad'; await say(o, OLD, '…Outside?');
  });
  async function flight5() {
    clear(); go('skydusk'); sound.tune('plan', .9); const [x, z] = seatAt(.55, 0), [a, b] = seatAt(1.75, .1), me = T.hero = person(OFFICE, x, z, HEAD - .15, { act: 'sit', bare: true }), hen = chick(a, b, HEAD - .4), put = (k, u, v, s, o) => { const [m, n] = seatAt(u, v); return mon(k, m, HIGH, n, s, { mood: 'calm', fly: true, yaw: HEAD * .55, ...o }); }; T.riders = [me]; const o = put('old', -1.8, .5, .5, { w: .1, mood: 'sad' }), m = put('price', -.45, -.85, .46), q = put('safe', -.75, .65, .5), s = put('stamp', -2.05, -.9, .48), l = put('later', -1.25, -1.2, .46);
    await arrive('Home', 'Everybody’s coming', [[-6.4, HIGH + .9, 12], [-1.0, HIGH + 1.2, 0]], [[1.0, HIGH + 2.8, wide() ? 8.0 : 9.6], [-.2, HIGH + .8, 0]], 2.8); shot([.5, HIGH + 2.5, wide() ? 6.4 : 7.7], [-.35, HIGH + .5, 0], .36, 1.6); await say(s, STAMP, 'Do we have a permit for this?'); await say(q, SAFE, 'Is there a belt?'); await say(m, PRICE, 'What does the view cost?'); await say(me, ME, 'Nothing.'); await say(m, PRICE, 'Nothing?!'); await say(l, LATER, 'Can we do it again next year?'); await rest(.5); shot([-.6, HIGH + 1.7, 5.4], [-1.25, HIGH + .72, 0], .34, 2.2); await say(o, OLD, 'We’ve never done it this way.'); await rest(.9); await say(hen, 'Chicken', 'Bok.'); await rest(.4); o.mood = 'calm'; o.w = .7; o.hop = .6; await say(o, OLD, '…Again!'); await curtain(false, [.5, .4]);
  }

  /* ---------- 6. the masterclass ---------- */
  async function masterclass() {
    clear(); now.paper = 0; go('class'); sound.tune(''); const me = T.hero = person({ ...TIED, tie: OFFICE.tie }, -1.0, -.8, .1), hen = chick(-3.4, .3, .5), o = mon('old', 2.5, 0, -1.15, .56, { mood: 'calm', yaw: -.35, w: .1 }), W = () => shot([0, 2.8, wide() ? 10.0 : 11], [0, 2.0, -3], .36, 1.8), US = () => shot([.8, 1.9, 5.6], [.75, 1.05, -1], .34, 2.4); hen.bow = '#1f9c90';
    await arrive('The masterclass', 'Canada, Australia, United Kingdom', [[.8, 2.8, 12], [0, 2.7, -4]], [[0, 2.4, 9.6], [0, 2.3, -4]], 2.8); sound.tune('plan'); US(); await say(me, ME, 'Somebody says: “Too expensive.” What do you do?'); W(); await say(null, 'Somebody in row one', 'Talk faster!'); US(); o.mood = 'loud'; await say(o, OLD, 'Wrong drawer.'); W(); await say(null, 'Somebody in row two', 'Give them a discount!'); US(); o.sq = -.2; await say(o, OLD, 'WRONG DRAWER.'); W(); await say(null, 'Somebody in row three', '…Ask why?'); US(); await rest(.4); o.mood = 'calm'; o.pull = [0, 0, 1.2, 0]; sound.drawer(2); now.paper = T.time; await wait(.7); act(me, 'hold'); await say(o, OLD, 'Correct! It’s on page one.'); await say(o, OLD, 'I wrote page one.'); await say(me, ME, 'Listen. Listen. Answer.'); W(); await say(null, 'Somebody in row one', 'That’s all?'); await say(me, ME, 'Try it at home tonight.'); now.cheer = 1; sound.win(); now.paper = 0; act(me, 'party'); o.hop = .9; await rest(2.6); now.cheer = .1; await curtain(false);
  }

  /* ---------- 7. a year later ---------- */
  async function year() {
    clear(); now.busy = true; go('meetafter'); sound.tune('plan'); const me = T.hero = person(OFFICE, 2.6, 3.6, -2.2), p = person(LEADER, -1.1, .85, .9, { tool: 'cup', ta: .3 }), hen = chick(1.9, 1.2, -1.2), W = () => shot([.2, 2.7, wide() ? 5.6 : 6.4], [.1, 1.3, -.6], .37, 2.4); mon('stamp', -1.6, .82, -1.35, .5, { mood: 'calm' }); mon('price', -.1, .82, -1.5, .5, { mood: 'calm' }); mon('safe', .75, .82, -1.35, .5, { mood: 'calm' }); mon('later', 1.6, .82, -1.4, .5, { mood: 'calm' }); mon('old', 3.7, 0, -3.35, .74, { mood: 'calm', yaw: -.4 });
    await arrive('One year later', 'SAP', [[1.9, 3.4, 1.2], [.4, 2.9, -4.3]], [[-.2, 2.9, 4.8], [0, 1.8, -4.3]], 2.8); W(); await walk(me, .35, 1.0, 2.8); meet(me, p); await say(p, P, 'Three million when you left.'); await say(me, ME, 'And now?'); await say(p, P, 'Over six.'); sound.win(); act(me, 'party'); fx.confetti(40, 0, .4); W(); for (const m of now.list) m.hop = .9; await rest(2.2); act(me, ''); two(me, p); await say(p, P, 'And 97 percent were happy with your classes.'); await say(me, ME, 'What about the other three?'); await say(p, P, 'The coffee.'); await say(p, P, 'So what did you tell them all?'); await say(me, ME, 'Not much.');
    await say(me, ME, 'I asked what they were worried about. And then I was quiet.'); await say(p, P, 'That’s the whole trick?'); await say(me, ME, 'It’s the hard part.'); await ui.item('pass', 'Full passport', 'Four stamps. None of them for talking.'); await say(p, P, 'And what do you do on your day off?'); await say(me, ME, 'I let people throw balls at me.'); act(p, 'think'); await say(p, P, '…'); sound.bok(); await say(hen, 'Chicken', 'Bok.'); await curtain(false);
  }
  return { passport, flight1, australia, afterAu, flight2, japan, afterJp, flight3, states, afterUs, flight4, kingdom, afterUk, flight5, masterclass, year };
}
