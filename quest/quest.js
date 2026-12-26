/* The story: who says what, which game starts where, and what you get for it. */

/* The trophies. "real" is a true line from Christoph's life; everything else in this game is made up. */
export const CUPS = {
  farm: { name: 'Farmhand', real: 'Real life: a gap year on organic farms in western Canada.' },
  city: { name: 'Take-off', real: 'Real life: built a start-up’s marketing from zero. Finalist for Austria’s state prize for digitalisation 2019.' },
  castle: { name: 'Road builder', real: 'Real life: led SAP’s business with 67 postal companies. $100M+ a year, 130% of target.' },
  cloud: { name: 'Doubled it', real: 'Real life: grew SAP’s public cloud for governments from $3M to over $6M in a year.' },
  arena: { name: 'Captain', real: 'Real life: captain of Austria’s national dodgeball team since 2022.' },
  tower: { name: 'Look twice', real: 'Real life: works in security at Microsoft, for Germany, Austria and Switzerland.' },
  stage: { name: 'On stage', real: 'Real life: speaker at the UPU World Leaders Forum 2022.' },
  top: { name: 'Top 1%', real: 'Real life: picked for SAP’s Catalyst program, the top 1% of all employees.' },
  hsk: { name: 'Nǐ hǎo', real: 'Real life: studied business and Chinese in Vienna and Hong Kong.' },
  run: { name: '42 km', real: 'Real life: runs marathons. On purpose.' },
  phone: { name: 'No Google', real: 'Real life: his phone runs without Google. The guide is on this website.' },
  tools: { name: 'Builder', real: 'Real life: builds free tools, like the Goal Planner and Hybrid Coach.' }
};
const HIDDEN = [['run', 6.5, 36.5], ['phone', 27.9, 34.9], ['tools', 38.6, 35.9], ['stage', 54.4, 31.4], ['hsk', 49.8, 13.2], ['top', 34.6, 15.4]];
/* people along the way: look, x, y, place, empty word, real word */
const FOLK = [
  ['granny', 15.4, 30.6, 1, 'synergy!', 'Good morning!', 0], ['cow', 18.4, 34.4, 1, '', '', 0, 'cow'], ['sheep', 26.6, 34.6, 1, '', '', .6, 'sheep'], ['sheep', 24.6, 37.9, 1, '', '', 0, 'sheep'],
  ['lady', 32.2, 32.6, 2, 'leverage!', 'Coffee?', 1], ['suit', 39.4, 33, 2, 'let’s circle back', 'Yes. Or no.', 1], ['sailor', 36.2, 35.6, 2, 'deep dive', 'Nice day!', .6], ['granny', 41.6, 31.6, 2, 'paradigm!', 'One ticket, please', 0],
  ['lady', 55, 31.2, 3, 'KPIs!', 'A letter for me!', .6], ['suit', 50, 32.6, 3, 'as per my last mail', 'Thank you.', .8],
  ['suit', 48.9, 18.4, 4, 'headwinds!', 'What a view!', .5], ['sailor', 41.6, 13.6, 4, 'low-hanging fruit', 'Clouds!', .5],
  ['boy', 27, 14.8, 5, 'quick win?', 'Go, go, go!', .5], ['granny', 35, 14.9, 5, 'win-win!', 'Red! Red!', 0], ['green3', 34.4, 11.4, 5, 'going forward', 'Good game!', 0], ['green', 33.2, 10.3, 5, 'action item', 'Hello!', 0],
  ['suit', 20.4, 11.2, 6, 'click here!', 'No, thanks.', .5]
];

export function createQuest(g, W, games) {
  const { land, sound } = g, h = W.hero, Q = { won: {}, at: 0, time: 0, playing: false, level: 1 };
  const me = (text, o) => g.say('Christoph', text, { pitch: .92, actor: h, ...o });
  function reset(done = []) {
    W.people.length = 0; W.items.length = 0; W.party.length = 0; W.bird = false; W.mode = null; W.target = null; W.focus = null; W.free = false; W.fogThin = 1; W.fogHero = true; W.night = 0; W.tint = null; W.hideHero = false; W.quiet = false; W.under = null; h.pose = null; h.mood = null; h.talk = 0; g.bits.length = 0; W.cam.z = 1;
    land.gone.forEach((_, i) => { land.gone[i] = i === 0 || done.includes(land.places[i].id) ? 9 : 0; }); land.gate.v = done.includes('cloud') ? 1 : 0;
    for (const [look, x, y, zone, jar, word, roam, kind] of FOLK) W.addPerson({ look, kind, x, y, zone, jar, word, roam: roam || 0, d: 'd' });
    for (const [id, x, y] of HIDDEN) if (!Q.cups[id]) W.items.push({ id, x, y });
  }
  Q.cups = g.keep.json('ck4-cups') || {};
  const cup = id => { if (!Q.cups[id]) { Q.cups[id] = 1; g.keep.set('ck4-cups', JSON.stringify(Q.cups)); } Q.fresh[id] = 1; g.toast(CUPS[id]); };
  Q.fresh = {}; g.cups = () => { const n = Object.keys(Q.fresh).length, e = document.getElementById('cups'); e.children[1].textContent = `${n}/12`; e.classList.remove('up'); void e.offsetWidth; e.classList.add('up'); };
  W.onItem = i => { sound.ding(6, 1); cup(i.id); };
  /* the fog rolls away from a place */
  const lift = i => { let t = 0; sound.whoosh(1); g.until(dt => { t += dt; land.gone[i] = Math.min(9, t * t * 5 + .1); return land.gone[i] >= 9; }); };
  const say = (p, text, o = {}) => g.say(p.name, text, { pitch: p.pitch || 1, actor: p, ...o }), jar = (p, a, b) => g.jargon(p.name, a, b, { pitch: p.pitch || 1, actor: p });
  /* what you learned: one level more, like in every good role play game */
  async function learned(skill, text) { Q.level++; document.getElementById('lv').textContent = 'Level ' + Q.level; h.mood = 'happy'; h.pose = 'up'; h.arms = [[2.5], [-2.5]]; sound.win(); g.burst(h.x, h.y - 1.2, 18, { v: 4.5, up: 2.5, col: ['#ffd23c', '#ffffff', '#ff8fb8'], kind: 'star', r: .12 }); await g.say('', `Level ${Q.level}! You learned: ${skill}. ${text}`, { cls: 'big' }); h.mood = h.pose = null; }
  /* walk to somebody, then the next part starts */
  const goTo = p => { W.free = true; W.back(); W.target = p; return new Promise(ok => { p.then = ok; }); };
  const hud = on => { document.getElementById('lv').hidden = document.getElementById('cups').hidden = !on; };
  /* into a game and back again */
  async function play(make, o = {}) { const game = make(g, W, o); hud(false); await g.change(() => { game.start && game.start(); if (!game.onMap) g.scene = game; }, 'swirl'); const r = await new Promise(ok => { game.onDone = ok; if (game.go) game.go(); }); await g.change(() => { if (game.end) game.end(); g.chips(null); g.banner(''); g.hint(''); g.bits.length = 0; g.scene = W; W.mode = null; if (!o.solo) sound.tune('walk'); }, 'iris'); if (!o.solo) hud(true); return r; }
  Q.play = play; Q.reset = reset;

  /* ---------- from the first letter to the camp fire ---------- */
  const findKing = () => W.people.find(p => p.kind === 'king') || W.addPerson({ kind: 'king', x: 15.6, y: 12.6, size: .82, name: 'The Phish King', pitch: .55, zone: 6 });
  const STEPS = {
    async intro() {
      /* the king sends a letter to everybody */
      const king = findKing(); W.fogThin = 0; W.fogHero = false; W.quiet = true; W.cam.x = 14.2; W.cam.y = 5.6; W.focus = { x: 14.2, y: 5.6, z: 1 }; W.put(7.6, 34.6, 'r'); W.cam.x = 14.2; W.cam.y = 5.6; sound.tune('king', .8); await g.wait(.5); await W.look(15.2, 12.7, 1.5); king.mood = 'cast';
      await say(king, 'DEAR VALUED HUMANS! From today, everybody speaks JARGON.'); king.mood = 'smug';
      await say(king, 'Nobody understands. So everybody clicks! Kind regards, the PHISH KING (definitely real).');
      /* the fog comes, and the camera flies over the land to the camp */
      sound.omen(); let t = 0; g.until(dt => { t += dt / 1.2; W.fogThin = Math.min(1, t); return t >= 1; }); await g.wait(.9); W.fogHero = true; W.quiet = false; await W.look(9.4, 33.9, 1.6);
      sound.tune('camp'); const boy = W.addPerson({ look: 'boy', x: 15, y: 33.9, d: 'l', name: 'Boy', pitch: 1.7, zone: 0 }); W.focus = null; boy.mood = 'wow'; W.auto = true; await W.go(boy, 10.9, 34.7, 7); W.auto = false; h.d = 'r'; sound.tune('walk');
      await jar(boy, 'Help! Mum says I must OPTIMISE my morning intake!', 'Eat your breakfast.'); h.mood = 'happy';
      await say(boy, 'You can say it in plain words? Please help the others!'); h.mood = null; boy.mood = 'happy'; await me('How hard can it be?'); boy.mood = null; boy.roam = .5; boy.word = 'Yum!'; hud(true); g.hint(`${g.padKey}<span>Walk</span>`); const x = h.x; g.until(() => { if (Math.abs(h.x - x) > 1.4 || g.talk) { g.hint(''); return true; } return false; });
    },
    async farm() {
      const farmer = W.addPerson({ look: 'farmer', x: 20.4, y: 32.2, d: 'd', name: 'Farmer', pitch: 1.25, zone: 1, word: 'My chickens!' }); await goTo(farmer); W.face(farmer, h); farmer.mood = 'sad';
      await jar(farmer, 'Five mobile egg assets left the platform! We need a retrieval strategy!', 'Catch five chickens.');
      await play(games.duel, { kind: 'chicken' }); await play(games.chickens, {}); farmer.mood = 'happy'; W.face(farmer, h); lift(1); W.bird = true;
      await say(farmer, 'All five! Thank you! And listen: I can talk again!'); await learned('JUST START', 'The chicken comes with you. It just does.'); cup('farm');
    },
    async city() {
      const founder = W.addPerson({ look: 'founder', x: 35.4, y: 31.2, d: 'd', name: 'Founder', pitch: .85, zone: 2 }); await goTo(founder); W.face(founder, h); founder.mood = 'sad';
      await jar(founder, 'We must leverage our go-to-market flywheel to onboard early adopters!', 'Nobody knows us. Fly our flyers to the people.');
      await play(games.plane, {}); founder.mood = 'happy'; lift(2); await say(founder, 'They know us! They really do! I’m coming with you.'); await join(founder); await learned('SPREAD THE WORD', 'The founder joins you.'); cup('city');
    },
    async castle() {
      const post = W.addPerson({ look: 'post', x: 50.4, y: 28.6, d: 'd', name: 'Postmaster', pitch: .7, zone: 3, word: 'It rolls!' }), courier = W.addPerson({ look: 'courier', x: 51.8, y: 29, d: 'd', zone: 3, jar: 'milestones …', word: 'Hi!' }); await goTo(post); W.face(post, h); post.mood = 'sad';
      await jar(post, 'Kindly align the 600-page end-to-end transformation roadmap!', 'Nobody reads 600 pages. Build one road.');
      await play(games.road, {}); post.mood = 'happy'; lift(3); await say(post, 'The mail is rolling! Take my best courier with you.'); await join(courier); await learned('SHOW THE WAY', 'The courier joins you.'); cup('castle');
    },
    async cloud() {
      const guard = W.addPerson({ look: 'lady', x: 47.3, y: 15.6, d: 'l', name: 'Gatekeeper', pitch: 1.35, zone: 4, word: 'Come in!' }), tag = W.addPerson({ kind: 'pricey', x: 45.35, y: 14.95, size: .62, mood: 'angry', zone: 4, near: 2.1, high: 2.7 }); await goTo(tag); guard.mood = 'sad'; W.face(guard, h);
      await jar(guard, 'Cloud adoption is blocked by commercial headwinds!', 'A monster shouts “too expensive”. Ask it why.');
      await play(games.duel, { kind: 'pricey' }); tag.mood = 'calm'; tag.size = .27; lift(4); land.gate.v = 1; guard.mood = 'happy'; sound.bell(); await say(guard, 'All these years we only shouted back. You listened!'); await join(tag); await learned('LISTEN', 'The little monster joins you.'); cup('cloud');
    },
    async arena() {
      const coach = W.addPerson({ look: 'coach', x: 31, y: 13.1, d: 'd', name: 'Coach', pitch: .8, zone: 5, word: 'What a team!' }), seven = W.addPerson({ look: 'seven', x: 29.4, y: 11.6, d: 'r', name: 'Number 7', pitch: 1.15, zone: 5, jar: 'touch base!', word: 'Again!' }); await goTo(coach); W.face(coach, h);
      await jar(coach, 'Execute a multi-directional ball deployment!', 'Dodge. Throw. Win.');
      await play(games.dodge, {}); coach.mood = 'happy'; lift(5); await say(coach, 'What a team! Take number 7 with you, you will need every arm.'); await join(seven); await learned('TEAM UP', 'Number 7 joins you.'); cup('arena');
    },
    async tower() {
      const king = findKing(); king.mood = 'smug'; king.near = 2.3; king.high = 3.9; await goTo(king); sound.tune('king', .8); W.face(h, king);
      await say(king, 'DEAR CUSTOMER! You have won a free crown! Just CLICK HERE!'); await me('No, thank you. Everybody ready?');
      await play(games.duel, { kind: 'king', party: true }); king.mood = 'ouch'; king.size = .4; king.high = 2; land.gone.forEach((_, i) => { if (i) lift(i); }); await say(king, 'I only wanted some mail … Nobody ever writes to me.', { pitch: 1.6 }); king.mood = 'calm'; await g.say('Courier', 'I’ll write to you. A real letter.', { pitch: 1.3, actor: W.party.find(p => p.look === 'courier') }); await learned('LOOK TWICE', 'And the whole land can talk again.'); cup('tower');
    },
    async fire() { Q.playing = false; await g.wait(1); await g.until(() => !g.toastBusy()); hud(false); await g.change(() => fireside(), 'iris'); await ending(); if (Q.onEnd) Q.onEnd(); }
  };
  Q.ORDER = Object.keys(STEPS);
  /* start at the beginning, or in the middle (from) with everything that would have happened before */
  Q.start = async from => {
    const run = g.newRun(); Q.fresh = {}; Q.level = 1; Q.time = 0; Q.playing = true; const n = Math.max(0, Q.ORDER.indexOf(from)); reset(Q.ORDER.slice(1, n)); g.scene = W; hud(false);
    if (n) { const p = [null, 'founder', 'courier', 'pricey', 'seven']; W.bird = n > 1; for (let i = 1; i < n - 1 && i < 5; i++) W.party.push(p[i] === 'pricey' ? { kind: 'pricey', size: .27, mood: 'calm' } : { look: p[i] }); Q.level = Math.max(1, n); const a = [[8.7, 35], [8.7, 35], [22, 33], [36, 32.6], [49, 29.6], [45.4, 16.6], [30, 14.4], [18, 13]][n]; W.put(a[0], a[1], 'r'); hud(true); sound.tune('walk'); }
    document.getElementById('lv').textContent = 'Level ' + Q.level; document.getElementById('cups').children[1].textContent = '0/12';
    for (const k of Q.ORDER.slice(n)) { await STEPS[k](); if (run !== g.run) return; }
  };
  async function join(p) { const i = W.people.indexOf(p); if (i >= 0) W.people.splice(i, 1); p.roam = 0; p.solo = true; W.party.push(p); p.mood = p.kind ? 'calm' : null; const q = W.trail[Math.min(W.trail.length - 1, Math.round(W.party.length * 14.5))]; sound.horn(); W.auto = true; await W.go(p, q.x, q.y, 5); W.auto = false; p.solo = false; }
  /* everybody sits around the fire in the evening */
  function fireside() {
    W.free = false; W.target = null; W.people.length = 0; W.items.length = 0; W.quiet = true; W.fogThin = 0; W.night = .62; W.tint = '#7f78cf'; W.glow = c => { const r = 3.4 + Math.sin(g.t * 9) * .08, q = c.createRadialGradient(9.1, 33.7, .2, 9.1, 33.7, r); q.addColorStop(0, 'rgba(255,190,90,.62)'); q.addColorStop(.5, 'rgba(255,140,60,.25)'); q.addColorStop(1, 'rgba(255,120,60,0)'); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = q; c.fillRect(4, 29, 10, 10); c.restore(); };
    const spots = [[10.9, 34.5, 'l'], [11.1, 33.4, 'l'], [7.2, 33.5, 'r'], [7.4, 34.7, 'r'], [10.2, 32.7, 'd']]; W.party.forEach((p, i) => { p.solo = true; p.on = false; p.step = 0; [p.x, p.y, p.d] = spots[i] || spots[4]; p.mood = p.kind ? 'calm' : 'happy'; }); W.addPerson({ look: 'boy', x: 8.1, y: 32.9, d: 'd', name: 'Boy', pitch: 1.7, zone: 0 }); W.put(9.1, 32.75, 'd'); W.focus = { x: 9.1, y: 33.4, z: 1.12 }; W.cam.x = 9.1; W.cam.y = 33.4; W.cam.z = 1.12; sound.tune('camp');
  }
  async function ending() { const boy = W.people[0]; await g.wait(.9); await say(boy, 'So … what do you actually do?'); await me('I take complicated things and make them simple.'); boy.mood = 'happy'; await say(boy, 'That’s all?'); h.mood = 'happy'; await me('How hard can it be?'); sound.bok(); await g.say('Chicken', 'Bok.', { pitch: 1.9 }); }
  Q.fireside = fireside;
  Q.tick = dt => { if (Q.playing) Q.time += dt; };
  /* straight to a place, for direct links and for tests */
  return Q;
}
