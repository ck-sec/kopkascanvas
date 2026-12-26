/* The chapters as they are told: every place, every person, every line. What he says about himself is true, everybody else is made up for the game. */
import { rgb } from './gl.js';
import { YOUNG, TODAY, HOSTS, STUDENT, PLAYER, FOUNDER, FOUNDER2, MATE, COLLEAGUES, TIED, SPEAKER, NEIGHBOUR, COOK, UV } from './toys.js';
import { chicken, sheep, moose, fire } from './nature.js';
import { buildFarm, buildCamp, FARM, NIGHT } from './places.js';
import { buildOffice, buildStage, buildStop, crowd } from './rooms.js';
import { dingding } from './folk.js';
import { weather, C } from './parts.js';
import { createPost } from './post.js';
import { createKing } from './king.js';
import { createCloud } from './cloud.js';

const PI = Math.PI, ME = 'Christoph', rand = (a, b) => a + Math.random() * (b - a);

export function createTales(T) {
  const { G, K, ui, sound, fx, places, voice, go, person, act, chick, wait, rest, walk, shot, curtain, say, meet, roam, toss } = T;
  /* a new place comes in from black, with its name on it */
  async function arrive(title, sub, from, to, s = 3) { T.black(); shot(...from, .36, 1, true); await curtain(true, [.5, .5]); ui.banner(title, sub, 'chapter'); shot(...to, .36, .45); await rest(s); }

  /* ---------- the fire, today ---------- */
  const campfire = (snow) => ({ env: NIGHT, look: { focus: .42, blur: .55, bloom: .55, vig: .5 }, shade: true, dust: '#d9b98a', build: () => buildCamp(G, snow), live(t) {
    if (snow) weather(G, 'winter', 0, 0, t * .7, []); const f = 1 + Math.sin(t * 13) * .06 + Math.sin(t * 7.3 + 1) * .08; G.env.lamp = [0, .8, 0, f * 1.15]; fire(K, 0, 0, t, 1.15); K.at(-2.75, 0, 1.0, .5); K.big(0, .3, 0, .27, .3, .18, .14, '#f08a2c'); K.box(0, .2, .2, .19, .14, .07, .06, '#c76a1c'); K.box(0, .66, 0, .28, .09, .11, .08, '#4f7fb5');
  } });
  places.camp = campfire(false); places.campsnow = campfire(true);
  const fireside = () => { go('camp'); T.hero = person(TODAY, -1.78, .2, 1.2, { y: .17, act: 'seat', tool: 'stick', ta: 1.22, look1: 0, toast: true }); const hen = chick(-.75, 1.35, .5); hen.sit = true; hen.crown = T.crowned; };
  const WIDE = () => G.aspect > 1.02 ? [[-.1, 1.75, 6.9], [-.1, 1.86, 0]] : [[-.3, 1.75, 6.7], [-.3, 1.62, 0]], TELL = () => G.aspect > 1.02 ? [[-.3, 1.7, 5.3], [-.72, .36, .1]] : [[-.35, 1.55, 4.7], [-1.0, .82, .1]];
  function title() { fireside(); shot(...WIDE(), .36, 2, true); T.ready(); sound.tune('camp'); }
  /* he looks up from the fire and at you; { ask, or, then } lets you answer */
  async function tell(lines) { const h = T.hero; h.look1 = -.78; for (const l of lines) if (l.ask) { const n = await say(h, ME, l.ask, l.or); for (const m of l.then[n]) await say(h, ME, m); } else await say(h, ME, l); h.look1 = 0; }
  async function prologue() { fireside(); T.ready(); sound.tune('camp'); shot(...TELL(), .34, 2.2); await rest(.7); await tell(['There you are. Sit down, the fire’s warm.', 'You want to know what I do for a living?', 'Short answer: cyber security, at Microsoft.', 'Long answer: it starts with a chicken.']); await curtain(false); }
  async function fireTalk(lines) { if (T.at !== 'camp' || !T.hero || T.hero.look !== TODAY) { fireside(); shot([-.35, 1.9, 6], [-.6, 1.2, .1], .36, 2, true); } sound.tune('camp'); T.ready(); shot(...TELL(), .34, 2.2); await rest(.8); await tell(lines); }

  /* ---------- 1. The new guy: Canada ---------- */
  Object.assign(voice, { 'Host no. 1': 1.45, 'Host no. 2': .62, 'Host no. 3': 1.25, Sheep: .9 });
  places.farm = { dust: '#d9b98a', build: () => (T.farm = buildFarm(G, 0)), live(t) {
    for (const [x, z, y, c, d] of [[-7.4, 1.5, 1, 0], [-6, 2.6, -2, '#d98a4a', '#b96c30'], [-5.4, 1.4, 2.6, 0]]) chicken(K, { x, z, yaw: y + Math.sin(t * .4 + x) * .7, c: c || undefined, c2: d, peck: Math.max(0, Math.sin(t * 5 + x * 3)) * (Math.sin(t * .7 + x) > 0 ? 1 : 0) }, t);
    sheep(K, { x: -9.3, z: 5.9, yaw: .9 }, t); sheep(K, { x: -7.9, z: 6.9, yaw: 2.1, s: .85 }, t + 2); moose(K, { x: 2.6, y: -.55, z: -12, yaw: -1.3 + Math.sin(t * .23) * .25, dip: .25 + Math.sin(t * .5) * .2, look: Math.sin(t * .31) * .3 }); weather(G, 'summer', T.cam.a[0], T.cam.a[2], t, T.farm.S.leaf.map(rgb));
  } };
  async function canada() {
    go('farm'); sound.tune('walk'); const me = T.hero = person(YOUNG, .75, 9.1, PI), h = person(HOSTS[0], .7, -1.0, .1, { act: 'hips', solid: .6 }), hen = chick(-.4, 6.1, .6), N = 'Host no. 1';
    await arrive('The new guy', 'Western Canada, 2015', [[1.6, 3.1, 1.5], [.4, 3.5, -12]], [[-.6, 3.0, 2.6], [.2, 3.3, -12]]); shot([.75, 2.2, 13.4], [.6, 1.2, 8.6], .36, 2.2); await rest(1.5); await say(hen, 'Chicken', 'Bok.'); hen.follow = true; await wait(.2);
    await roam({ p: h, r: 1.65, label: 'Talk' }, 'walk to the farmer', [
      [-1.9, 7.9, 1.5, 'Read', '', '“Volunteers welcome. We pay in soup and a bed.”'],
      [4.3, 6.6, 2.3, 'Look', '', 'It starts on the third try. Everything here does.'],
      [FARM.pump[0], FARM.pump[1], 1.2, 'Look', '', 'A pump. You know what it does. You don’t know how.'],
      [7, -3.1, 1.7, 'Look', '', 'Forty tools. You know the names of three.'],
      [-8, -3.5, 1.5, 'Knock', '', 'Nobody’s home. Everybody has been up since five.'],
      [-6.7, 1.9, 3.3, 'Talk', 'Chicken', 'Bok bok bok.'], [-8.6, 6.4, 1.7, 'Talk', 'Sheep', 'Meh.'],
      [-1.6, -12, 1.2, 'Look', '', 'Mountains, water, no signal.', 'Nobody here knows who you are yet.']
    ]);
    meet(me, h); h.act = ''; await say(h, N, 'You’re the new one?'); const n = await say(h, N, 'Ever worked on a farm?', ['Sure, lots.', 'Never.']);
    if (n === 0) { h.act = 'point'; await say(h, N, 'Show me your hands.'); h.act = ''; await say(h, N, '… So, never.'); } else await say(h, N, 'Honest. That saves us a morning.');
    await say(h, N, 'It’s easy. I shout a job, you do it.'); await say(me, ME, 'Does anybody explain it first?'); h.act = 'hips'; await say(h, N, 'No.'); await say(me, ME, 'How hard can it be?'); h.act = 'party'; sound.squawk(.4); await say(h, N, 'Ha! They all say that.'); await curtain(false);
  }
  async function canadaEnd() {
    go('campsnow'); sound.tune('camp'); const me = T.hero = person(YOUNG, -1.78, .2, 1.2, { y: .17, act: 'seat', bare: true }), h = person(HOSTS[2], 1.78, .2, -1.2, { y: .2, act: 'seat' }), N = 'Host no. 3', hen = chick(-.2, 1.7, -.4), him = () => shot([-.3, 1.6, 4.8], [-.95, .85, .1], .34, 2), her = () => shot([.6, 1.6, 4.8], [.95, .85, .1], .34, 2); hen.sit = true;
    await arrive('The last night', 'Winter, by the lake', [[.1, 2.6, 8.4], [0, 2.1, 0]], [[0, 1.9, 6.6], [0, .95, 0]], 2.6);
    await say(h, N, 'Three farms, three hosts. Everybody does it differently.'); await say(h, N, 'On the first day you got everything wrong.'); await say(me, ME, 'On the second day too.'); await say(h, N, 'And then?'); him(); await say(me, ME, 'Then I stopped waiting for somebody to explain it.'); her(); await say(h, N, 'That’s the whole job.'); await say(h, N, 'The rest is chickens.'); await say(hen, 'Chicken', 'Bok.');
    await say(h, N, 'Here, take my gloves. They’re older than you.'); shot([0, 1.8, 6.2], [0, .95, 0], .36, 2); await ui.item('gloves', 'Work gloves', 'Nobody explains it? Start anyway.');
    await say(h, N, 'Where are you going next?'); await say(me, ME, 'Vienna. I want to study business and Chinese.'); await say(h, N, 'Do you speak Chinese?'); him(); await say(me, ME, 'How hard can it be?'); await curtain(false, null);
  }

  /* ---------- 2. From scratch: Vienna and Hong Kong ---------- */
  const F = 'The founder', P = 'Teammate'; Object.assign(voice, { [F]: .78, [P]: 1.5, 'New colleague': 1.55, Developer: .9, Cook: .7, Presenter: 1.3, 'Somebody from the fourth floor': 1.15 });
  const room = { side: 1.7, up: 3.5, back: 7.9, eye: 1.5 }; places.office = { build: () => buildOffice(G, false), walk: room }; places.office2 = { build: () => buildOffice(G, true), walk: room };
  async function office() {
    go('office'); sound.tune('wien', .82); const me = T.hero = person(STUDENT, .3, 5.2, PI), f = person(FOUNDER, -.9, -2.5, .25, { act: 'think', solid: .5 }), hen = chick(1.1, 5.4, PI);
    await arrive('From scratch', 'Vienna, 2017', [[.4, 2.9, 1.6], [0, 2.7, -9]], [[0, 2.7, 4.4], [0, 2.2, -9]]); shot([.2, 3.0, 11.2], [.1, 1.4, 1.5], .36, 2); await walk(me, .1, 2.9, 2.6); hen.follow = true;
    await roam({ p: f, r: 1.6, label: 'Talk' }, 'walk to the founder', [
      [-4.4, .6, 1.4, 'Read', '', '“Marketing plan.”', 'There’s nothing under it.'], [4.1, -2.55, .95, 'Look', '', 'It makes coffee and noise. Mostly noise.'], [4.1, -.6, .95, 'Look', '', 'The oldest employee.'],
      [.3, -3.3, 1.1, 'Look', '', 'Almost two million people live down there.', 'One of them must have a question.'], [2.4, -3.0, 1.35, 'Open', '', 'Flyers? No. Just paper. A lot of paper.']
    ]);
    meet(me, f); act(f, ''); await say(f, F, 'You’re the new growth hacker?'); await say(me, ME, 'What does a growth hacker do?'); act(f, 'hips'); await say(f, F, 'We hoped you’d know.'); act(f, 'point'); await say(f, F, 'And that’s a chicken.'); await say(me, ME, 'Long story.'); act(f, '');
    await say(f, F, 'Our software’s great. It even has AI in it.'); await say(f, F, 'There’s one problem. Nobody has heard of it.'); const n = await say(f, F, 'So, who do we tell?', ['Everybody!', 'Whoever’s asking.']);
    if (n === 0) { await say(f, F, 'Everybody’s expensive.'); await say(me, ME, 'Then only the ones who are asking.'); } else await say(f, F, 'I like that. It sounds cheap.');
    await say(me, ME, 'What’s our budget?'); await say(f, F, 'Paper.'); act(me, 'show', 'plane'); sound.pick(); await rest(1.0); await say(me, ME, 'How hard can it be?');
    /* the first one goes out of the window, and somebody will remember it */
    act(me, '', 'plane'); shot([.2, 2.5, 2.2], [.1, 1.9, -5], .36, 2.4); await walk(me, .1, -3.0, 3.2); me.yaw = PI; await wait(.35); act(me, 'throw', null); sound.fling(false); const flight = toss([.05, 1.75, -3.6], [1.9, 2.9, -17], 2.3); shot([.35, 2.35, -.6], [.7, 2.35, -9], .36, 1.6); await flight; act(me, '');
    f.yaw = T.facing(f, me); await say(f, F, 'Who was that for?'); await say(me, ME, 'Somebody with a question.'); await curtain(false, [.5, .4]);
  }
  async function grown() {
    go('office2'); sound.tune('wien', .82); const me = T.hero = person(STUDENT, .3, 5.2, PI), f = person(FOUNDER, -.9, -2.5, .25, { act: 'hips', solid: .5 }), a = person(COLLEAGUES[0], 2.2, -1.55, -.5, { solid: .42 }), b = person(COLLEAGUES[1], -3.2, 1.05, .3, { solid: .42 }), hen = chick(1.1, 5.4, PI);
    await arrive('A little later', 'Vienna, same roof', [[-2.6, 2.6, 4.4], [-.6, 1.6, -3]], [[1.4, 2.7, 6.4], [.2, 1.6, -3]], 2.6); shot([.2, 3.0, 11.2], [.1, 1.4, 1.5], .36, 2); await walk(me, .1, 2.9, 2.6); hen.follow = true;
    await roam({ p: f, r: 1.55, label: 'Talk' }, 'walk to the founder', [
      [a, 1.35, 'New colleague', ['I’m new. Who does the marketing here?', ['Me.'], 'And the sales?', ['Also me.'], 'I’ll sit down.'], ['Do you also make the coffee?', ['The chicken does.']]],
      [b, 1.35, 'Developer', ['Somebody wrote a test that clicks every button. At night. By itself.', ['That was me.'], 'It finds my mistakes before I do.', 'I’m trying to hate it.'], ['It found another one.']],
      [-4.4, .6, 1.3, 'Read', '', '“Marketing plan.”', 'Now it’s full. One note says “more paper”.'], [4.1, -2.55, .95, 'Look', '', 'Still mostly noise.'], [4.1, -.6, .95, 'Look', '', 'Still the oldest employee.'],
      [.3, -3.3, 1.1, 'Look', '', 'You know some of those windows now.']
    ]);
    meet(me, f); act(f, ''); await say(f, F, 'Twelve new customers! Yesterday we had two. One of them was me.'); await say(f, F, 'How did you do that?'); await say(me, ME, 'I didn’t shout. I waited until somebody asked.'); act(f, 'think'); await say(f, F, 'Never leave us.'); await say(me, ME, 'I’m leaving on Monday.'); act(f, ''); await say(f, F, 'What?'); await say(me, ME, 'One semester, for my studies. In Hong Kong.'); await say(f, F, 'Do you speak Chinese?'); act(me, 'hips'); await say(me, ME, 'How hard can it be?'); await say(hen, 'Chicken', 'Bok.'); await curtain(false);
  }
  places.stop = { build: () => buildStop(G), look: { focus: .47, blur: .7, bloom: .6, vig: .45 }, walk: { side: 1.9, up: 3.5, back: 7.9, eye: 1.6 }, live(t) {
    dingding(K, .55, -5.4); const f = Math.sin(t * 3) * .1; G.env.lamp = [-3.4, 2.0, 1.9, 1.1 + f * .3]; if (!T.calm && Math.random() < .35) fx.add({ k: 5, x: -4.35 + rand(-.1, .1), y: 1.45, z: 2.1 + rand(-.1, .1), vy: .8, vx: rand(-.1, .1), life: 1.5, size: .12, grow: .5, a: .28, c: rgb('#ffe9d2') }); G.fx(10, -3.6, .03, 1.8, 2.3, [1, .55, .3], .2);
  } };
  async function hongkong() {
    go('stop'); sound.tune('hk', .82); const me = T.hero = person(PLAYER, 1.0, 8.6, PI, { tool: 'racket', ta: 2.75 }), p = person(MATE, -.75, -1.0, .4, { act: 'hips', solid: .45 }), c = person(COOK, -4.75, 1.6, PI / 2, { solid: .3 }), hen = chick(1.9, 8.8, PI), look = 'You know a thousand Chinese words.';
    await arrive('One semester', 'Hong Kong, 2019', [[-.8, 5.4, 4], [.4, 6.2, -14]], [[0, 3.0, 9], [.2, 3.4, -14]], 3.2); shot([.7, 3.2, 14.6], [.7, 1.5, 6], .36, 2); await walk(me, .9, 6.6, 2.6); hen.follow = true;
    await roam({ p, r: 1.6, label: 'Talk' }, 'find your teammate', [
      [c, 1.75, 'Cook', ['Sik jo faan mei a?', ['Nǐ hǎo!'], 'Mei sik? Lei, lei, lei!'], ['Hou mei! Hou mei!', ['… Two of those, please.']]], [3.9, 4.2, 1.6, 'Look', '', look, 'You can read “open”. You think it says “open”.'], [3.9, -1.2, 1.6, 'Look', '', 'A tailor. The suit in the window costs more than your semester.'], [-3.9, 5.6, 1.4, 'Look', '', 'It smells of rain, noodles and electricity.']
    ]);
    await meet(me, p, undefined, [1.3, .35]); act(p, ''); await say(p, P, 'You’re the exchange student? They say you study Chinese. Say something!'); await say(me, ME, 'Nǐ hǎo!'); await say(p, P, 'That’s Mandarin. Everybody here speaks Cantonese.'); await say(me, ME, 'So that’s what the cook was saying.'); act(p, 'think'); await say(p, P, 'You can’t order dinner. But you can read, right?'); act(p, '');
    const n = await say(p, P, 'Many of the signs say the same in both.', ['Then I’ll read.', 'Can we just play tennis?']); if (n) await say(p, P, 'Same thing. You’ll see.'); act(p, 'point'); await say(p, P, 'That’s our tram. Upper deck. I call a word, you hit the sign.'); await say(me, ME, 'With what?'); act(p, 'hips'); await say(p, P, 'We’re the tennis team.'); act(p, ''); await say(me, ME, 'How hard can it be?'); await curtain(false);
  }
  async function call() {
    go('stop'); sound.tune('hk', .7); const me = T.hero = person(PLAYER, -.5, .6, .25), hen = chick(.55, 1.2, -.4), him = () => shot([.6, 1.7, 5.3], [-.1, .85, .4], .34, 2); T.black(); shot([.9, 2.2, 7.4], [0, 1.6, -2], .36, 1, true); await curtain(true, [.5, .5]); shot([.6, 1.9, 6.0], [0, 1.0, 0], .36, 1.2); await rest(1.2); sound.ring(); act(me, 'phone', 'phone'); await rest(1.3); him();
    await say(me, ME, 'Hello?'); await say(null, F, 'Where are you?'); await say(me, ME, 'At tennis practice. On a tram.'); await say(null, F, 'Of course. Come home! We’re in the final!'); await say(me, ME, 'Which final?'); await say(null, F, 'The Austrian State Prize for Digitalization!'); await say(null, F, 'And now the whole city has a question.'); await say(me, ME, 'How much paper have we got?'); await say(null, F, 'All of it. How hard can it be?'); act(me, '', null); me.yaw = .3; await wait(.4); await say(me, ME, 'That’s my line.'); await say(hen, 'Chicken', 'Bok.'); await curtain(false);
  }
  let slide = 'prize', cheer = 0; places.hall = { build: () => buildStage(G), look: { focus: .46, blur: .7, bloom: .5, vig: .5 }, live(t) { K.home().pic(0, 3.1, -4.5, 5.76, 3.28, UV[slide], { glow: .85 }); crowd(K, t, cheer); G.env.lamp = [0, 3.0, -2.2, 1 + cheer * .3]; for (const x of [-3, -1, 1, 3]) G.fx(10, x * .8, .03, -.8, 1.7, [1, .85, .55], .13); } };
  async function gala() {
    go('hall'); sound.tune(''); slide = 'prize'; cheer = 0; const me = T.hero = person(TIED, .05, -.7, 0), f = person(FOUNDER2, -1.2, -.8, .1), s = person(SPEAKER, 2.75, -1.95, -.25, { act: 'hips' }), hen = chick(-2.2, .1, .3), S = 'Presenter', V = 'Somebody from the fourth floor'; hen.bow = '#e23b2e';
    await arrive('The State Prize', 'Vienna, 2019', [[.6, 2.4, 11.4], [0, 2.7, -4]], [[0, 2.3, 9.4], [0, 2.3, -4]], 2.8); shot([1.2, 1.9, 5.0], [1.7, 1.1, -2], .36, 2); act(s, ''); await say(s, S, 'The State Prize for Digitalization.'); await say(s, S, 'Many companies wanted it. Only a few are finalists.'); await say(s, S, 'One of them started with paper.'); shot([0, 2.2, 8.8], [0, 2.1, -4], .36, 1.6); sound.drum(); await wait(1.6);
    slide = 'final'; cheer = 1; sound.win(); act(f, 'party'); act(me, 'party'); hen.talk = true; for (let i = 0; i < 90; i++) fx.add({ k: 4, x: rand(-4, 4), y: rand(3.5, 7), z: rand(-3.5, 1.5), vx: rand(-.5, .5), vy: -1.4, vz: 0, g: .4, life: rand(2.4, 4), size: .085, wide: 1.4, vr: rand(-3, 3), rot: rand(0, 6), flip: rand(6, 12), c: [C.aut, C.white, C.gold, C.mint][i % 4], drag: .4 }); await rest(2.6); act(f, ''); act(me, ''); hen.talk = false; cheer = .15; sound.tune('wien', .82);
    meet(me, f); await say(f, F, 'Finalists!'); await say(me, ME, 'Is that good?'); await say(f, F, 'Two years ago we had paper.'); const v = person(NEIGHBOUR, 4.6, .4, -PI / 2, { tool: 'plane' }); await say(null, V, 'Excuse me. Is this yours?'); walk(v, 1.35, -.45, 2.2); me.yaw = PI / 2; shot([.6, 1.7, 4.7], [.7, .75, -.6], .33, 2.4); await wait(1.5); v.yaw = T.facing(v, me); act(v, 'show', 'plane'); cheer = 0;
    await say(v, V, 'It landed on my balcony, two years ago.'); await say(v, V, 'I had a question that morning. A really boring one, about software.'); await say(v, V, 'I’ve been your customer ever since.'); act(v, '', null); await ui.item('plane', 'Paper plane', 'Don’t shout. Find the people who are asking.');
    f.yaw = T.facing(f, me); await say(f, F, 'So that’s who it was for.'); await curtain(false);
  }

  return { title, prologue, fireTalk, canada, canadaEnd, office, grown, hongkong, call, gala, ...createPost(T, arrive), ...createCloud(T, arrive), ...createKing(T, arrive) };
}
