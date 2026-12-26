/* The handheld around the games: buttons, keyboard, touch, everything written on the screen, and the order of the story. */
import { createGL } from './gl.js';
import { paint } from './toys.js';
import { createGame } from './game.js';
import { createJobs } from './jobs.js';
import { createPlanes } from './planes.js';
import { createRoad } from './road.js';
import { createBattle } from './battle.js';
import { createPhish } from './phish.js';
import { createTale } from './tale.js';
import { drawHan } from './han.js';
import { createSound } from './sound.js';

const $ = id => document.getElementById(id), coarse = matchMedia('(pointer: coarse)').matches, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const sound = createSound(), screen = $('screen'), cv = $('cv'), el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
let G = null, tale = null, jobs = null, dodge = null, planes = null, road = null, battle = null, phish = null, cur = null, paused = false, bannerT = 0, sayT = 0, rhymeT = 0, lastFrame = 0, quality = 1, slowFrames = 0, auto = true;
const keep = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { /* private window */ } } };
const A = coarse ? 'A' : 'Space', B = coarse ? 'B' : 'Shift';
const save = (() => { let s = {}; try { s = JSON.parse(keep.get('ck3') || '{}') || {}; } catch { /* start fresh */ } return { done: {}, best: {}, ...s }; })(), store = () => keep.set('ck3', JSON.stringify(save));

/* in folders that don't open their start page by themselves, both pages are called by their full name */
const HOME = location.pathname.endsWith('.html') ? '../index.html' : '../', PHOTOS = '../img/photos/';

/* ---------- the chapters ---------- */
const CHAPTERS = [
  { id: 'canada', name: 'The new guy', where: 'Western Canada, 2015', ready: true, item: 'gloves', play: canada },
  { id: 'scratch', name: 'From scratch', where: 'Vienna and Hong Kong, 2017', ready: true, item: 'plane', play: scratch },
  { id: 'post', name: 'Jumanji', where: 'SAP, postal services, 2021', ready: true, item: 'tile', play: post },
  { id: 'cloud', name: 'The boardroom', where: 'SAP, around the world, 2023', ready: true, item: 'pass', play: cloud },
  { id: 'team', name: 'Last one standing', where: 'Team Austria, 2024', ready: true, item: 'band', play: team },
  { id: 'phish', name: 'The Phish King', where: 'Microsoft, today', ready: true, item: 'crown', play: king }
];
const GAMES = [{ id: 'phish', name: 'Look twice', what: 'Sort the mail, cut the hooks', from: 'The Phish King', play: () => phishGame(false) }, { id: 'battle', name: 'The boardroom', what: 'Listen first. Then answer', from: 'The boardroom', play: () => battleGame(false) }, { id: 'road', name: 'One road', what: 'Stay ahead of the mail', from: 'Jumanji', play: () => roadGame(false) }, { id: 'planes', name: 'Paper planes', what: 'Throw when they’re looking', from: 'From scratch', play: () => planesGame(false) }, { id: 'farm', name: 'Farm hands', what: 'New jobs, faster and faster', from: 'The new guy', play: () => farmGame(false) }, { id: 'dodge', name: 'Last one standing', what: 'Dodgeball, one against six', from: 'Last one standing', play: () => dodgeGame(false) }];
const ICON = {
  gloves: '<path d="M7 20.5V13L4.6 10.4a1.6 1.6 0 0 1 2.3-2.2L8.6 10V4.6a1.4 1.4 0 0 1 2.8 0V9h.6V3.6a1.4 1.4 0 0 1 2.8 0V9h.6V4.8a1.4 1.4 0 0 1 2.8 0V14c0 2.4-.8 3.6-1.4 4.6v1.9z"/><path class="d" d="M7 17.6h9.8"/>',
  plane: '<path d="M1.8 11.4 22.4 2.2l-6 19.2-4.7-7z"/><path class="d" d="M22.4 2.2 11.7 14.4v6l3-3.4"/>',
  tile: '<path d="M5.6 3h12.8A2.6 2.6 0 0 1 21 5.6v12.8a2.6 2.6 0 0 1-2.6 2.6H5.6A2.6 2.6 0 0 1 3 18.4V5.6A2.6 2.6 0 0 1 5.6 3z"/><path class="d" d="M7 21v-3.6A10.4 10.4 0 0 1 17.4 7H21M15.4 21v-3.6a2 2 0 0 1 2-2H21"/><path class="d" stroke-dasharray="2.4 2.2" d="M11.2 21v-3.6a6.2 6.2 0 0 1 6.2-6.2H21"/>',
  band: '<path d="M3 8.5c5-3 13-3 18 0v7c-5 3-13 3-18 0z"/><path class="d" d="M13.9 9.6a3 3 0 1 0 0 4.8"/>',
  crown: '<path d="M3.2 19.500 1.800 7.400l5.200 4.400L12 3.600l5 8.200 5.200-4.400-1.400 12.100z"/><path class="d" d="M3.600 16.200h16.800"/><circle class="d" cx="12" cy="12.400" r="1.200"/>',
  pass: '<path d="M4.6 2.2h13.6a2 2 0 0 1 2 2v15.6a2 2 0 0 1-2 2H4.6z"/><circle class="d" cx="12.4" cy="9.6" r="4.3"/><path class="d" d="M8.1 9.6h8.6M12.4 5.3c-2.3 2.6-2.3 6 0 8.6M12.4 5.3c2.3 2.6 2.3 6 0 8.6M8.6 17.8h7.6"/>'
};
/* the four stamps in the passport */
const mark = (name, frame, art) => `<g fill="none" stroke="currentColor" stroke-width="3.4" stroke-linejoin="round">${frame}</g>${art}<rect x="4" y="48" width="92" height="19" rx="3" fill="#fdf8ea" stroke="currentColor" stroke-width="3"/><text x="50" y="62.6" text-anchor="middle" textLength="${Math.min(82, name.length * 9)}" lengthAdjust="spacingAndGlyphs">${name}</text><text class="s" x="50" y="80" text-anchor="middle">HEARD</text>`;
const STAMPS = [
  mark('AUSTRALIA', '<circle cx="50" cy="50" r="46"/><circle cx="50" cy="50" r="40" stroke-width="1.6"/>', '<path d="M25 42c1-9 4-15 8-19 2 7 1 13-1 19zM36 42c1-12 6-20 12-25 2 9 1 17-2 25zM50 42c0-9 4-16 10-21 3 7 3 14 1 21zM65 42c0-6 3-11 7-14 2 5 2 10 1 14z"/>'),
  mark('JAPAN', '<rect x="5" y="5" width="90" height="90" rx="14"/><rect x="11" y="11" width="78" height="78" rx="9" stroke-width="1.6"/>', '<circle cx="68" cy="25" r="8"/><path d="M18 43 40 18h9l22 25zM36 27l5 4 4-3 4 3 4-4-4.500-6h-8z" fill-rule="evenodd"/>'),
  mark('UNITED STATES', '<ellipse cx="50" cy="50" rx="47" ry="42"/><ellipse cx="50" cy="50" rx="41" ry="36" stroke-width="1.6"/>', '<path d="M49 14h2v5h-2zM39 32c0-8 5-13 11-13s11 5 11 13zM36 33h28v3H36zM30 38h40v5H30z"/><path d="m22 30 1.700 3.500 3.800.5-2.800 2.700.7 3.800-3.400-1.800-3.400 1.800.7-3.800-2.800-2.700 3.800-.5zM78 30l1.700 3.500 3.800.5-2.800 2.700.7 3.800-3.400-1.800-3.400 1.800.7-3.800-2.800-2.700 3.800-.5z"/>'),
  mark('UNITED KINGDOM', '<path d="M20 4h60l16 16v60L80 96H20L4 80V20z"/><path d="M23 10h54l13 13v54L77 90H23L10 77V23z" stroke-width="1.6"/>', '<path d="m50 11 7 9v3H43v-3zM42 24h16v14H42zM44 39h12v5H44z"/><circle cx="50" cy="31" r="4.600" fill="#fdf8ea"/><path d="M50 28v3h2.500" fill="none" stroke="currentColor" stroke-width="1.400"/><path d="M18 43v-9h8v9zM29 43V31h9v12zM62 43V32h9v11zM74 43v-8h8v8z"/>')
];
const INK = '<svg width="0" height="0" aria-hidden="true"><filter id="ink" x="-4%" y="-4%" width="108%" height="108%"><feTurbulence type="fractalNoise" baseFrequency=".5" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -8 5.300"/><feComposite in="SourceGraphic" operator="in"/></filter></svg>';
/* what stands on the buttons in the boardroom */
const T1 = c => `<circle cx="12" cy="12" r="10" fill="${c}"/>`, FACE = (body, eyes) => body + (eyes || '<circle cx="8.8" cy="11" r="2.5" fill="#fff"/><circle cx="15.2" cy="11" r="2.5" fill="#fff"/><circle cx="9.2" cy="11.4" r="1.2"/><circle cx="14.8" cy="11.4" r="1.2"/>');
const ACT = {
  ear: '<path fill="#ffc9a3" d="M6 10a6.5 6.5 0 0 1 13 0c0 4.6-4.2 5.2-4.4 8.4a3.4 3.4 0 0 1-6.7.5z"/><path fill="none" stroke="#a5552b" stroke-width="1.8" stroke-linecap="round" d="M9.4 10a3.2 3.2 0 0 1 6.3 0c0 2.2-2.6 2.3-2.6 4.6M2.6 6.4v7M.6 8.4v3"/>', say: '<path fill="#4dffd0" d="M4 3h16a2.5 2.5 0 0 1 2.5 2.5v9A2.5 2.5 0 0 1 20 17h-8.6L6 21.6V17H4a2.5 2.5 0 0 1-2.5-2.5v-9A2.5 2.5 0 0 1 4 3z"/><path stroke="#0a4a43" stroke-width="2" stroke-linecap="round" d="M6.5 8h11M6.5 12h7"/>',
  bag: '<path fill="#1f9c90" d="M6 9a6 6 0 0 1 12 0v10.4a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2z"/><path fill="none" stroke="#1f9c90" stroke-width="1.8" d="M9 4.4a3 3 0 0 1 6 0"/><rect x="7.8" y="13" width="8.4" height="5.6" rx="1.4" fill="#ffcf4a"/><path stroke="#0c4640" stroke-width="1.5" d="M6.5 10.6h11"/>', cup: '<path fill="#fff" stroke="#2b2d38" stroke-width="1.4" d="M4 9h13v6.5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path fill="none" stroke="#2b2d38" stroke-width="1.6" d="M17 10.6h1.6a2.6 2.6 0 0 1 0 5.2H17"/><ellipse cx="10.5" cy="9.4" rx="5.4" ry="1.3" fill="#6b4128"/><path fill="none" stroke="#b9c4e6" stroke-width="1.5" stroke-linecap="round" d="M8.4 6c-.9-1.4.9-1.9 0-3.4M12.6 6c-.9-1.4.9-1.9 0-3.4"/>',
  friends: '<rect x="1.4" y="11" width="9" height="9" rx="2.6" fill="#d8436a"/><rect x="13.6" y="11" width="9" height="9" rx="2.2" fill="#5b92de"/><path fill="none" stroke="#d3dcea" stroke-width="2" d="M15.6 11V9.4a2.5 2.5 0 0 1 5 0V11"/><path fill="#ffcf4a" d="M12 1.6l1.5 3 3.3.5-2.4 2.3.6 3.3-3-1.6-3 1.6.6-3.3L7.2 5.1l3.3-.5z"/><circle cx="4.4" cy="14.6" r="1.1" fill="#fff"/><circle cx="7.6" cy="14.6" r="1.1" fill="#fff"/><circle cx="18.1" cy="15" r="1.7" fill="#fff"/>',
  't-money': T1('#8a5a10') + '<circle cx="12" cy="12" r="8" fill="#ffcf4a"/><path stroke="#8a5a10" stroke-width="2.6" stroke-linecap="round" d="M12 8v8"/>', 't-safe': '<path fill="none" stroke="#5b92de" stroke-width="2.8" d="M7.4 11V8a4.6 4.6 0 0 1 9.2 0v3"/><rect x="4" y="10" width="16" height="12" rx="3" fill="#5b92de"/><path stroke="#0f2a5c" stroke-width="2.2" stroke-linecap="round" d="M12 14.4v3.2"/>', 't-rules': '<rect x="4.4" y="1.8" width="15.2" height="20.4" rx="2" fill="#fff" stroke="#27396f" stroke-width="1.4"/><path stroke="#27396f" stroke-width="1.7" stroke-linecap="round" d="M7.8 6.4h8.4M7.8 10h8.4M7.8 13.6h4"/><circle cx="15.6" cy="16.8" r="3" fill="#e8372c"/>', 't-nerves': '<path fill="#ff5a78" d="M12 21.6C5.3 16.7 2 13 2 8.9 2 5.7 4.4 3.3 7.4 3.3c1.9 0 3.6 1 4.6 2.6 1-1.6 2.7-2.6 4.6-2.6 3 0 5.4 2.4 5.4 5.6 0 4.1-3.3 7.8-10 12.7z"/><path fill="none" stroke="#fff" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" d="M4.6 11.6h4l1.6-3.4 2.8 6 1.6-2.6h4.8"/>',
  price: FACE('<rect x="3" y="6" width="18" height="15" rx="5" fill="#d8436a"/><path stroke="#efb93f" stroke-width="2.6" d="M3 15h18"/>'), safe: FACE('<path fill="none" stroke="#d3dcea" stroke-width="3" d="M7 9V7a5 5 0 0 1 10 0v2"/><rect x="3" y="8" width="18" height="14" rx="4" fill="#5b92de"/>', '<circle cx="12" cy="15" r="4.4" fill="#fff"/><circle cx="12" cy="15" r="2.2" fill="#1fa7a0"/>'), stamp: FACE('<rect x="3" y="17" width="18" height="5" rx="1.6" fill="#d3342a"/><circle cx="12" cy="11.4" r="7" fill="#c08a52"/><path fill="#27396f" d="M4.6 7.6C5 3.6 8 2 12 2s7 1.6 7.4 5.6z"/>'), later: FACE('<circle cx="12" cy="12" r="10" fill="#8a68cf"/><circle cx="12" cy="12" r="7.4" fill="#fff8ea"/>', '<path stroke="#4a3a78" stroke-width="2" stroke-linecap="round" d="M12 12V7M12 12l3.6 2"/>'),
  back: '<path fill="#fff" stroke="#27396f" stroke-width="1.4" d="M9 8.500h12.500v10H9z"/><path fill="none" stroke="#27396f" stroke-width="1.400" d="m9.300 9 6 5 6-5"/><path fill="none" stroke="#ff5a4a" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round" d="M7 3.500 2.500 7.500 7 11.500M3 7.500h6.500"/>', light: '<path fill="#ffe08a" d="M12.500 5.500 23 1v13L12.500 9.500z"/><path fill="#fff6ea" d="M6.500 10h6l1.800 12H4.700z"/><path fill="#e8372c" d="m5.900 14 7.200 0 .6 4H5.300z"/><rect x="6" y="5" width="7" height="5" rx="1" fill="#ffcf4a" stroke="#8a5a10" stroke-width="1.200"/><path fill="#e8372c" d="M5.300 5 9.500 1.500 13.700 5z"/>', in: '<path fill="#8a5a34" stroke="#4a2c14" stroke-width="1.200" d="M11 21.500V8a5.500 5.500 0 0 1 11 0v13.500z"/><path fill="#ffe08a" d="M13.500 21.500V8.500a3 3 0 0 1 6 0v13z"/><path fill="none" stroke="#25b48f" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round" d="M1.800 13.500h10M8.500 9.500l4 4-4 4"/>',
  hen: '<path fill="#fff6e6" stroke="#8a6a4a" stroke-width="1.2" d="M4 12c3 1 4-1 5-4 .6-2.600 2.300-4 4.600-4 2.600 0 4.200 1.800 4.200 4.400L20 10l-2.300 1c.3 6-2.700 9.500-7.200 9.500C6.400 20.500 4 17 4 12z"/><path fill="#e8372c" d="M11.600 4.200c0-2 1.500-2.600 2.200-1.300.8-1.300 2.700-.6 2.300 1.500z"/><circle cx="14.800" cy="7.800" r="1.100"/><path stroke="#e8a02c" stroke-width="1.700" stroke-linecap="round" d="M9 20.500v2.500M12.500 20.500v2.500"/>'
};
for (const k of ['gloves', 'plane', 'tile']) ACT[k] = `<g fill="${{ gloves: '#e8c48e', plane: '#ffffff', tile: '#ffcf4a' }[k]}" stroke="none">${ICON[k].replace(/class="d"/g, 'fill="none" stroke="#5b3a16" stroke-width="1.5"')}</g>`;
const icon = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>`;

/* ---------- what the games can write on the screen ---------- */
let talk = null, cardDone = null;
const keyCap = k => { const x = el('kbd', k === 'B' ? 'k2' : '', k === 'A' ? A : B); return x; };
const ui = {
  hearts(n, max, why) { const e = $('hearts'); while (e.children.length < max) e.append(el('i')); while (e.children.length > max) e.lastChild.remove(); [...e.children].forEach((h, i) => { h.className = i < n ? (why === 'caught' && i === n - 1 ? 'new' : '') : 'no'; }); },
  score(n, c) { $('score').textContent = n; $('combo').textContent = c > 1 ? '×' + c : ''; },
  foes(list) { const e = $('foes'); e.className = 'foes'; if (e.children.length !== list.length) e.replaceChildren(...list.map(() => el('i'))); list.forEach((c, i) => { e.children[i].className = c; }); },
  todo(all, n, ok) { const e = $('foes'); if (!n || !e.classList.contains('todo') || e.children.length !== all) { e.className = 'foes todo'; e.replaceChildren(...Array.from({ length: all }, () => el('i'))); } if (n) e.children[n - 1].className = ok ? 'ok' : 'bad'; },
  duel(n) { const e = $('duel'); e.hidden = n < 0; [...e.querySelectorAll('i')].forEach((x, i) => { x.className = i < n ? '' : 'no'; }); },
  clock(k) { const e = $('clock'); e.hidden = k < 0; if (k >= 0) { e.firstElementChild.style.transform = `scaleX(${k.toFixed(3)})`; e.classList.toggle('low', k < .3); } },
  pop(t, cls, x, y) { const b = el('b', cls.split(' ').map(c => 'p-' + c).join(' '), t); b.style.left = x * 100 + '%'; b.style.top = y * 100 + '%'; $('pops').append(b); setTimeout(() => b.remove(), 860); },
  banner(t, sub, cls) { const e = $('banner'); e.hidden = true; void e.offsetWidth; e.className = 'banner b-' + cls; e.firstElementChild.textContent = t; e.lastElementChild.textContent = sub; e.hidden = false; clearTimeout(bannerT); bannerT = setTimeout(() => { e.hidden = true; }, { ready: 2050, go: 750, duel: 2300, win: 2300, farm: 2500, city: 2300, done: 2600, chapter: 2900 }[cls] || 1500); },
  word(t, quick) { ui.banner(t, '', 'job'); clearTimeout(bannerT); bannerT = setTimeout(() => { $('banner').hidden = true; }, quick ? 950 : 1450); },
  /* how many there are and how many it takes; how much paper is left; which word to hit */
  goal(n, of, what) { const e = $('goal'); e.hidden = n < 0; if (n >= 0) { e.firstElementChild.textContent = n + '/' + of; e.lastElementChild.textContent = what; } },
  bag(n, up, low = 3) { const e = $('bag'); e.hidden = n < 0; e.lastElementChild.textContent = n; e.className = 'bag' + (n < low ? ' low' : ''); if (up) { void e.offsetWidth; e.classList.add('up'); } },
  want(key, w, show) { const e = $('want'); e.hidden = true; if (!key) return; const c = e.querySelector('canvas'), x = c.getContext('2d'); x.clearRect(0, 0, 132, 132); if (show) drawHan(x, key, 14, 14, 104, '#ffcf4a', 9); else { x.fillStyle = '#ffcf4a'; x.font = '800 92px "Bricolage Grotesque"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('?', 66, 74); } e.querySelector('b').textContent = key; e.dataset.show = show ? 1 : 0; void e.offsetWidth; e.hidden = false; },
  hint(k) { const e = $('hint'); e.hidden = !k; if (!k) return; e.replaceChildren(...{ run: ['Run to a ball'], throw: [keyCap('A'), 'Throw. Hold for power'], catch: [keyCap('A'), 'Catch when the ring closes'], roll: [keyCap('B'), 'Roll away'] }[k]); },
  tip(list) { const e = $('hint'); e.hidden = !list; if (!list) return; e.replaceChildren(...list.map(k => k === 'A' || k === 'B' ? keyCap(k) : k === 'pad' ? el('i', 'pad') : k === 'no' ? el('i', 'no') : el('span', '', k))); },
  say(t, quote, where) { const e = $('say'); e.textContent = quote ? '“' + t + '”' : t; e.className = 'say' + (quote ? ' quote' : '') + (where && $('hint').hidden ? ' ' + where : ''); e.classList.add('on'); clearTimeout(sayT); sayT = setTimeout(() => e.classList.remove('on'), quote ? 1700 : 2600); },
  /* what the jungle says: two lines that rhyme */
  rhyme(a, b) { const e = $('rhyme'); clearTimeout(rhymeT); e.hidden = true; if (!a) return; e.firstElementChild.textContent = a; e.lastElementChild.textContent = b; e.classList.toggle('low', G.aspect < 1.02); e.classList.toggle('up', !$('clock').hidden); void e.offsetWidth; e.hidden = false; rhymeT = setTimeout(() => { e.hidden = true; }, 5200); },
  hit() { const r = $('red'); r.classList.remove('on'); void r.offsetWidth; r.classList.add('on'); },
  /* a line of conversation, letter by letter */
  talk(name, text, options, voice, typed) {
    return new Promise(done => {
      const box = $('talk'); box.hidden = false; $('who').hidden = !name; $('who').textContent = name; $('words').innerHTML = ''; const seen = el('span', '', ''), rest = el('span', 'rest', text); $('words').append(seen, rest); $('opts').replaceChildren(); $('opts').hidden = true; $('more').hidden = true; ui.tip(null);
      talk = { text, n: 0, q: 0, seen, rest, options, voice, done, typed, pick: 0, age: 0 };
    });
  },
  /* the boardroom: what somebody says, and what you can do about it */
  cmd(o) {
    const e = $('cmd'); if (!o) { e.hidden = true; return; } const was = e.hidden; e.hidden = false; e.className = 'cmd' + (o.me ? ' me' : '') + (o.quiet ? ' quiet' : '') + (o.log ? ' log' : '') + (o.items ? ' ask' : ''); const w = $('cwho'); w.hidden = !o.who; w.textContent = o.who || ''; $('cline').textContent = o.text || ''; $('ctip').textContent = o.tip || ''; $('ctip').hidden = !o.tip;
    const a = $('acts'); a.hidden = !o.items; if (o.items) { if (a.children.length !== o.items.length || a.dataset.key !== o.items.map(x => x.label).join()) { a.dataset.key = o.items.map(x => x.label).join(); a.replaceChildren(...o.items.map((x, i) => { const b = el('button'); b.type = 'button'; b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${ACT[x.icon] || ''}</svg><span></span>`; b.lastElementChild.textContent = x.label; b.addEventListener('click', () => { sound.start(); b.pick(i); }); return b; })); } [...a.children].forEach((b, i) => { const x = o.items[i]; b.pick = o.pick; b.className = (i === o.i ? 'sel' : '') + (x.off ? ' off' : ''); b.dataset.n = x.n ?? (x.stars ? '★'.repeat(x.stars) : ''); b.classList.toggle('st', !!x.stars); }); } if (was) { e.classList.add('in'); }
  },
  sparks(n, max, up) { const e = $('foes'); if (n < 0 || n === undefined) { if (e.classList.contains('sparks')) { e.className = 'foes'; e.replaceChildren(); } return; } e.className = 'foes sparks'; while (e.children.length > max) e.lastChild.remove(); while (e.children.length < max) e.append(el('i')); [...e.children].forEach((x, i) => { x.className = i < n ? (up && i === n - 1 ? 'new' : '') : 'no'; }); },
  talkOff() { talk = null; $('talk').hidden = $('item').hidden = $('pass').hidden = $('snap').hidden = true; },
  /* the passport: a stamp comes down on field n. 0 = still empty */
  pass(n) {
    return new Promise(done => {
      const e = $('pass'); $('talk').hidden = true; e.innerHTML = `${INK}<div class="book"><p>Passport<b>Christoph Kopka</b></p>${['Australia', 'Japan', 'United States', 'United Kingdom'].map((c, i) => `<div class="f f${i}${i === n - 1 ? ' now' : ''}"><span>${c}</span>${i < n ? `<svg viewBox="0 0 100 100" aria-hidden="true">${STAMPS[i]}</svg>` : ''}</div>`).join('')}</div>`; e.hidden = false;
      if (n) setTimeout(() => { if (e.hidden) return; e.lastElementChild.classList.add('hit'); sound.stampdown(); try { navigator.vibrate && navigator.vibrate(35); } catch { /* not allowed here */ } }, 640); else sound.whoosh(.3); talk = { item: true, done, text: '', n: 0, age: 0 }; setTimeout(() => { if (talk && talk.item) talk.age = 1; }, n ? 1250 : 700);
    });
  },
  tick(dt) {
    if (!talk || talk.item) return; talk.age += dt; if (talk.n >= talk.text.length) return; talk.q += dt * 46; while (talk && talk.q >= 1 && talk.n < talk.text.length) { const c = talk.text[talk.n++]; talk.q -= /[.,!?…:]/.test(c) ? 7 : 1; if (talk.n % 2 && /\w/.test(c)) sound.blip(talk.voice); } if (talk) letters();
  },
  /* a real photo falls onto the screen and develops; without a connection the story goes on without it */
  photo(p) {
    return new Promise(done => {
      const e = $('snap'), f = el('figure'), i = el('img'), t = talk = { item: true, done, text: '', n: 0, age: 0 }; $('talk').hidden = true; i.alt = p.alt; i.sizes = '(min-width: 900px) 62vmin, 80vmin'; i.srcset = `${PHOTOS}${p.file}-640.webp 640w, ${PHOTOS}${p.file}.webp ${p.w}w`; i.src = `${PHOTOS}${p.file}-640.webp`;
      f.append(i, el('figcaption', '', p.note)); e.replaceChildren(f); e.hidden = false; sound.whoosh(.3); setTimeout(() => { if (talk === t) sound.stampdown(); }, 240); i.decode().then(() => f.classList.add('in'), () => { if (talk === t) answer(); }); setTimeout(() => { t.age = 1; }, 1100);
    });
  },
  item(kind, name, line) { return new Promise(done => { $('talk').hidden = true; const e = $('item'); e.innerHTML = `<div class="ray"></div><div class="ic">${icon(kind)}</div><p class="got">You got</p><h2>${name}</h2><p>${line}</p>`; e.hidden = false; sound.item(); talk = { item: true, done, text: '', n: 0, age: 0 }; setTimeout(() => { if (talk && talk.item) talk.age = 1; }, 700); }); },
  card(o) {
    return new Promise(done => {
      const e = $('card'), star = i => `<svg viewBox="0 0 24 24" class="${i < o.stars ? 'y' : ''}" aria-hidden="true"><path d="M12 1.8l3.1 6.6 7.1.9-5.2 5 1.3 7.1L12 17.9l-6.3 3.5L7 14.3l-5.2-5 7.1-.9z"/></svg>`;
      e.className = 'over' + (o.full ? ' full' : ''); e.innerHTML = (o.stars !== undefined ? `<div class="st" role="img" aria-label="${o.stars} of 3 stars">${[0, 1, 2].map(star).join('')}</div>` : '') + (o.kicker ? `<p class="where">${o.kicker}</p>` : '') + (o.title ? `<h2>${o.title}</h2>` : '') + (o.num ? `<p class="num">${o.num}</p>` : '') + (o.text || []).map(t => `<p>${t}</p>`).join('') + '<div class="row"></div>';
      const row = e.lastElementChild; o.buttons.forEach(([go, label], i) => { const b = el('button', i ? 'go two' : 'go'); b.type = 'button'; b.dataset.pick = go; b.textContent = label; row.append(b); }); if (o.link) { const a = el('a', 'link', o.link[1]); a.href = o.link[0]; a.target = '_blank'; a.rel = 'noopener'; row.append(a); }
      e.style.removeProperty('--fit'); open('card'); for (let k = 1; k > .64 && e.scrollHeight > e.clientHeight + 1; k -= .04) e.style.setProperty('--fit', k.toFixed(2)); cardDone = done; cardAt = performance.now();
    });
  }
};
let cardAt = 0;
function letters() { const t = talk; t.seen.textContent = t.text.slice(0, t.n); t.rest.textContent = t.text.slice(t.n); if (t.n >= t.text.length) { t.typed && t.typed(); if (t.options) { $('opts').hidden = false; $('opts').replaceChildren(...t.options.map((o, i) => { const b = el('button', i ? '' : 'sel', o); b.type = 'button'; b.addEventListener('click', () => { if (talk === t) { t.pick = i; answer(); } }); return b; })); } else $('more').hidden = false; } }
function answer() { const t = talk; talk = null; $('more').hidden = true; sound.next(); if (t.item) $('item').hidden = $('pass').hidden = $('snap').hidden = true; if (!t.options && !t.item) $('talk').hidden = false; t.done(t.options ? t.pick : 0); /* close the box unless the next line follows at once */ setTimeout(() => { if (!talk) $('talk').hidden = true; }, 30); }
function talkKey() { if (!talk) return false; if (talk.item) { if (talk.age >= 1) answer(); return true; } if (talk.n < talk.text.length) { talk.n = talk.text.length; letters(); } else if (talk.age > .12) answer(); return true; }

/* ---------- title, chapter list, pause ---------- */
const LAYERS = ['pause', 'card', 'menu', 'title'], top = () => LAYERS.find(k => !$(k).hidden) || '', choices = k => [...$(k).querySelectorAll('button[data-go], button[data-pick], a.link')].filter(b => b.offsetParent !== null);
function open(k) { for (const l of LAYERS) $(l).hidden = l !== k; if (k && k !== 'pause') $('hud').hidden = true; if (k) { ui.tip(null); ui.clock(-1); const c = choices(k), s = c.find(b => b.classList.contains('first')) || c[0]; choose(k, s); if (k === 'menu' && s) s.scrollIntoView({ block: 'nearest' }); } if (cur) labels(); }
function choose(k, b) { for (const x of choices(k)) x.classList.toggle('sel', x === b); }
function moveChoice(dx, dy) { const k = top(), c = choices(k); if (!c.length) return; if (k === 'menu' && dx) { showMenu($('menu').dataset.tab === 'story' ? 'games' : 'story'); sound.next(); return; } const i = c.findIndex(b => b.classList.contains('sel')), n = (i + (dy || dx) + c.length) % c.length; choose(k, c[n]); c[n].scrollIntoView({ block: 'nearest' }); sound.next(); }
function pack() { return `<div class="pack"><span>Backpack</span>${CHAPTERS.map(c => `<i class="${save.done[c.id] ? 'y' : ''}">${save.done[c.id] && ICON[c.item] ? icon(c.item) : ''}</i>`).join('')}</div>`; }
function showMenu(tab) {
  const m = $('menu'); m.dataset.tab = tab; const next = CHAPTERS.find(c => c.ready && !save.done[c.id]);
  m.innerHTML = `<div class="tabs"><button type="button" data-tab="story"${tab === 'story' ? ' class="on"' : ''}>Story</button><button type="button" data-tab="games"${tab === 'games' ? ' class="on"' : ''}>Just the games</button></div>` + (tab === 'story'
    ? `<ol>${CHAPTERS.map((c, i) => c.ready ? `<li><button type="button" data-go="ch:${c.id}"${c === (next || CHAPTERS[0]) ? ' class="first"' : ''}><b>${i + 1}</b><span><strong>${c.name}</strong><em>${c.where}</em></span><i class="${save.done[c.id] ? 'done' : ''}">${save.done[c.id] ? 'Again' : 'Play'}</i></button></li>` : `<li class="soon"><b>${i + 1}</b><span><strong>${c.name}</strong><em>${c.where}</em></span><i>soon</i></li>`).join('')}</ol>${pack()}`
    : `<ol class="g">${GAMES.map(g => `<li><button type="button" data-go="game:${g.id}"><span><strong>${g.name}</strong><em>${g.what}</em></span><i>${save.best[g.id] ? 'Best ' + save.best[g.id] : 'Play'}</i></button></li>`).join('')}</ol><p class="note">Your best scores stay on this device.</p>`);
  open('menu');
}
let skipper = null; const part = p => Promise.race([p, new Promise(r => { skipper = () => r('skip'); })]);
function use(what) { if (cur === what) return; if (cur && cur.leave) cur.leave(); if (what === tale) tale.reset(); cur = what; }
function toTitle() { story++; use(tale); G.tint = [.02, .025, .09]; tale.title(); $('hud').hidden = true; $('again').textContent = Object.keys(save.done).length ? 'Go on' : 'Start'; open('title'); }
function toMenu(tab) { story++; if (cur !== tale || tale.place !== 'camp') { use(tale); tale.title(); } else tale.title(); showMenu(tab); }

/* ---------- the story, one chapter after the other ---------- */
let story = 0;
/* plays the parts of a chapter one after the other; false = somebody left in the middle */
async function play(steps) { const id = ++story; for (const s of steps) { await s(); if (id !== story) return false; } return true; }
const scene = f => async () => { use(tale); open(''); $('hud').hidden = $('banner').hidden = true; $('say').classList.remove('on'); await part(f()); }, fireside = lines => scene(() => tale.fireTalk(typeof lines === 'function' ? lines() : lines)), finished = id => async () => { save.done[id] = 1; store(); }, 
  /* what really happened: a photo from back then, if there is one, and the facts */
  really = ({ photo, ...card }) => async () => { use(tale); if (photo) await part(ui.photo(photo)); ui.talkOff(); return ui.card({ full: true, kicker: 'What really happened', buttons: [['next', 'Go on']], ...card }); };
async function canada() {
  if (await play([
    async () => { if (!save.told) { await scene(tale.prologue)(); save.told = 1; store(); } },
    scene(tale.canada), () => farmGame(true), scene(tale.canadaEnd), fireside(['That was the first time nobody told me how.', 'It has happened about every two years since.']), finished('canada'),
    really({ title: 'Canada, 2015', text: ['I volunteered on organic farms in western Canada. A new host and a new problem every few weeks. That’s where I learned to adapt fast.', '<small>Made up: the hosts, the goose, the moose and, sadly, the chicken.</small>'] })
  ])) toMenu('story');
}
async function scratch() {
  let points = 0; const ride = i => async () => { const r = await planesGame(true, i); points += r.score || 0; };
  if (await play([
    fireside(['Vienna, 2017. In the morning I studied business and Chinese.', 'In the afternoon I worked at a start-up. They had software, but no marketing.', 'So they hired marketing.', 'Hello.']), scene(tale.close),
    scene(tale.office), ride(0), scene(tale.grown), scene(tale.hongkong), ride(1), scene(tale.call), ride(2), scene(tale.gala),
    fireside(() => ['My thesis was about China’s social credit system.', 'Points for people.', `You have ${points} points, by the way.`, { ask: 'How does that feel?', or: ['Good!', 'A little strange.'], then: [['See? That’s how it works.'], ['Keep that feeling. You’ll need it later.']] }, 'I also founded a website about digital ethics.', 'And after that came SAP. With 67 postal companies.', 'How hard can it be?']), async () => { save.points = points; }, finished('scratch'),
    really({ title: 'Vienna, Hong Kong', text: ['I studied business and Chinese, with one semester and a tennis team in Hong Kong. On the side I built marketing and sales from scratch at Workheld, an AI start-up. In 2019 we were finalists for the Austrian State Prize for Digitalization.', '<small>Made up: the paper planes. The real ones were called Google Ads.</small>'] })
  ])) toMenu('story');
}
async function post() {
  const board = i => () => roadGame(true, i);
  if (await play([
    fireside(['In 2020 I started at SAP. They make software for big companies.', 'In the first year I collected stories. Eleven customers who had made it.', { ask: 'Then somebody gave me the post.', or: ['Which post?', 'Like, letters?'], then: [['All of it. 67 postal companies.'], ['Letters, parcels, all of it. 67 postal companies.']] }, 'And every one of them needed a way to new software.']), scene(tale.close),
    scene(tale.meeting), scene(tale.night), board(0), scene(tale.otherside), board(1), scene(tale.map), board(2), scene(tale.morning), scene(tale.forum),
    fireside(['Most people think their problem is the only one of its kind.', 'It hardly ever is.', 'After that they asked me to do the same for governments. All over the world.', 'How hard can it be?']), finished('post'),
    really({ title: '67 postal companies', text: ['At SAP I was Director for Postal Services, with 67 postal companies. My roadmap “Jumanji for S/4HANA” became the blueprint for every major one I advised on. In 2022 I spoke at the World Leaders Forum in Frankfurt.', '<small>Made up: the jungle, the three bosses and what I say on stage. The real board was a slide deck.</small>'], link: ['https://www.youtube.com/watch?v=tBOu5jzhvd4&t=1370s', 'Watch me in Frankfurt'], photo: { file: 'upu-podium', w: 800, alt: 'A full hall in Frankfurt with a speaker at the lectern', note: 'Frankfurt, October 2022. The real stage.' } })
  ])) toMenu('story');
}
async function cloud() {
  const meet = i => () => battleGame(true, i);
  if (await play([
    fireside(['After the post came governments.', 'I was supposed to bring them a cloud. A new one, made just for them.', { ask: 'The thing is: governments don’t like new things.', or: ['Why not?', 'Nobody does.'], then: [['That’s the right question. Hardly anybody asks it.'], ['And everybody has a different reason. That’s the interesting part.']] }, 'I thought I’d just have to explain it well.']), scene(tale.close),
    scene(tale.passport), scene(tale.flight1), scene(tale.australia), meet(0), scene(tale.afterAu), scene(tale.flight2), scene(tale.japan), meet(1), scene(tale.afterJp), scene(tale.flight3), scene(tale.states), meet(2), scene(tale.afterUs), scene(tale.flight4), scene(tale.kingdom), meet(3), scene(tale.afterUk), scene(tale.flight5), scene(tale.masterclass), scene(tale.year),
    fireside(['A no is hardly ever a no.', 'Most of the time it’s a worry that nobody has asked about.', 'It even works with chickens.', '…Mostly.']), finished('cloud'),
    really({ title: '3 to 6 million', text: ['At SAP I led the worldwide launch of a public cloud for governments. In one year it grew from 3 to over 6 million dollars, with new markets in Australia, Japan, the US and EMEA. My partner classes got 97 percent satisfaction, and SAP picked me for Catalyst, its program for the top 1 percent.', '<small>Made up: the monsters, the stamps, and which country worried about what.</small>'], photo: { file: 'sap-japan', w: 800, alt: 'Christoph with the SAP Japan team in front of the SAP logo', note: 'The real team in Japan. No monsters.' } })
  ])) toMenu('story');
}
async function team() {
  if (await play([
    fireside(['This one is about dodgeball. Yes, it’s a real sport.', 'I’m the captain of Austria’s national team.', 'World Championships 2024, Austria against Australia.', 'Imagine everybody is out, except you.']), scene(tale.close), () => dodgeGame(true),
    fireside(['On a real court you never stand there alone.', 'That’s what a captain is for.']), async () => { if (!save.done.team) await ui.item('band', 'Captain’s armband', 'Look after the others. Then throw.'); }, finished('team'),
    really({ title: 'Team Austria', text: ['I’ve been captain of Austria’s national dodgeball team since 2022. At the 2024 World Championships we played Australia.', '<small>Made up: one against six.</small>'], link: ['https://www.youtube.com/watch?v=LpuDfe5eBmI', 'Watch that match'] })
  ])) toMenu('story');
}
async function king() {
  const part = i => () => phishGame(true, i); tale.points = save.points || save.best.planes || 1240;
  if (await play([
    fireside(['Today I work at Microsoft. In security, for Germany, Austria and Switzerland.', { ask: 'Do you know how they get in?', or: ['They break in?', 'Somebody lets them in?'], then: [['Hardly ever. Most of the time somebody opens the door.'], ['Exactly. Most of the time somebody opens the door.']] }, 'Not because people are stupid.', 'Because they’re in a hurry. Or scared. Or kind.', 'Let me tell you about a king.']), scene(tale.close),
    scene(tale.harbour), part(0), scene(tale.rising), part(1), scene(tale.face), part(2), scene(tale.machinery), scene(tale.breakfast), async () => { tale.crowned = true; },
    fireside(['So that’s my job today. I look at the back of things.', 'The most dangerous hook isn’t badly made. It’s made just for you.', 'Mine says: how hard can it be?', 'I still say it. I just look behind it first.', { ask: 'By the way, I’m learning Korean at the moment.', or: ['Do you speak it?', 'Is it hard?'], then: [['Not yet.'], ['How hard can it be?']] }, 'So. That was my story.', { ask: 'And you? What’s the thing nobody has shown you yet?', or: ['How hard can it be?'], then: [['That’s what I thought.', 'Go on. We’ll keep the fire warm.']] }]), finished('phish'),
    really({ title: 'Look twice', text: ['Since 2025 I’ve been at Microsoft in Vienna. I bring its security products to market in Germany, Austria and Switzerland, and I speak about AI, security and quantum computing.', '<small>Made up: the king, the harbour and the second me. The letters aren’t far from the real ones.</small>'], link: ['https://www.youtube.com/watch?v=CfX3spaHwh4', 'See me at the Security Summit'], photo: { file: 'ms-summit', w: 1200, alt: 'Christoph speaking to a camera crew next to a Microsoft Security Summit banner', note: 'The real me. Look twice, just to be sure.' } }),
    async () => { if (await ui.card({ full: true, title: 'Thanks for playing', text: ['That was my story so far.', 'My work, my projects and how to reach me are on the website.'], buttons: [['home', 'To the website'], ['next', 'Menu']] }) === 'home') location.href = HOME + '#profile'; }
  ])) toMenu('story');
}
const best = (k, n) => { const top = n > (save.best[k] || 0); if (top) { save.best[k] = n; store(); } return top; };
/* both games end the same way: with a result, or with "skip" in the story */
function farmGame(inStory) {
  const id = inStory ? story : ++story; use(jobs); open(''); $('hud').hidden = false; ui.duel(-1);
  return new Promise(done => {
    skipper = () => { if (inStory) { jobs.leave(); done('skip'); } }; const begin = again => { open(''); $('hud').hidden = false; jobs.start({ endless: !inStory, again, done: end }); };
    const end = async r => { if (id !== story) return; const top = best('farm', r.score); if (r.won) { const p = await ui.card({ stars: r.stars, num: `${r.score} points${top ? ', your best' : ''}`, text: [r.stars === 3 ? '14 jobs, 3 farms, nothing broken.' : '14 jobs, 3 farms, some of them went well.'], buttons: [['next', 'Go on']] }); if (id === story) done(p); return; }
      const p = await ui.card({ title: 'The farm won', num: `${r.done} ${r.done === 1 ? 'job' : 'jobs'} done · ${r.score} points${top ? ', your best' : ''}`, text: [inStory ? 'Nobody gets it right on the first day.' : `You made it to farm no. ${r.farm}.`], buttons: inStory ? [['again', 'Try again'], ['next', 'Go on with the story']] : [['again', 'Try again'], ['menu', 'Menu']] }); if (id !== story) return; if (p === 'again') begin(true); else if (p === 'menu') toMenu('games'); else done('skip'); };
    jobsOver = end; begin(false);
  });
}
let jobsOver = null, dodgeOver = null, planesOver = null, roadOver = null, battleOver = null, phishOver = null;
function battleGame(inStory, stage = 0) {
  const id = inStory ? story : ++story; use(battle); open(''); $('hud').hidden = false; ui.duel(-1);
  return new Promise(done => {
    skipper = () => { if (inStory) { battle.leave(); done({ skip: true, stars: 0 }); } }; const begin = again => { open(''); $('hud').hidden = false; battle.start({ endless: !inStory, again, stage, done: r => { if (id === story) { best('battle', r.score); done(r); } } }); };
    battleOver = async r => { if (id !== story) return; ui.cmd(null); const top = best('battle', r.score), p = await ui.card({ title: 'Meeting over', num: `${r.endless ? 'Meeting ' + (r.stage + 1) + ' · ' : ''}${r.score} points${top ? ', your best' : ''}`, text: [r.stats.wrong > r.stats.right ? 'They tell you what it’s about, just not directly. Listen first.' : 'Watch the ring: press A when it closes, and nothing hurts.'], buttons: inStory ? [['again', 'Try again'], ['next', 'Go on with the story']] : [['again', 'Try again'], ['menu', 'Menu']] }); if (id !== story) return; if (p === 'again') begin(true); else if (p === 'menu') toMenu('games'); else done({ skip: true, stars: 0 }); };
    begin(false);
  });
}
function phishGame(inStory, stage = 0) {
  const id = inStory ? story : ++story; use(phish); open(''); $('hud').hidden = false; ui.duel(-1);
  return new Promise(done => {
    skipper = () => { if (inStory) { phish.leave(); done({ skip: true, stars: 0 }); } }; const begin = again => { open(''); $('hud').hidden = false; phish.start({ endless: !inStory, again, stage, done: r => { if (id === story) done(r); } }); };
    phishOver = async r => { if (id !== story) return; ui.cmd(null); const top = r.endless && best('phish', r.score), p = await ui.card({ title: ['The king has a full net', 'Hooked', 'He was stronger'][r.stage], num: r.endless ? `Night ${r.night + 1} · ${r.score} points${top ? ', your best' : ''}` : r.stage ? ['', `He could take ${r.left} more`, 'Almost'][r.stage] : `${r.sorted} of ${r.total} letters sorted`, text: [['Not sure? Turn the light on it. Then you see what’s behind it.', 'Run to the ring that is almost closed. If it’s all too much, let everybody look twice.', 'Pull when the ring closes. In between, just hold on.'][r.stage]], buttons: inStory ? [['again', 'Try again'], ['next', 'Go on with the story']] : [['again', 'Try again'], ['menu', 'Menu']] }); if (id !== story) return; if (p === 'again') begin(true); else if (p === 'menu') toMenu('games'); else done({ skip: true, stars: 0 }); };
    begin(false);
  });
}
function roadGame(inStory, stage = 0) {
  const id = inStory ? story : ++story; use(road); open(''); $('hud').hidden = false; ui.duel(-1);
  return new Promise(done => {
    skipper = () => { if (inStory) { road.leave(); done({ skip: true, stars: 0 }); } }; const begin = again => { open(''); $('hud').hidden = false; road.start({ endless: !inStory, again, stage, done: r => { if (id === story) { best('road', r.score); done(r); } } }); };
    roadOver = async r => { if (id !== story) return; const top = best('road', r.score), p = await ui.card({ title: 'The jungle won', num: `${r.endless ? 'Board ' + (r.stage + 1) + ' · ' : ''}${r.score} points${top ? ', your best' : ''}`, text: ['Run ahead of the mail. There’s always time to turn a piece again.'], buttons: inStory ? [['again', 'Try again'], ['next', 'Go on with the story']] : [['again', 'Try again'], ['menu', 'Menu']] }); if (id !== story) return; if (p === 'again') begin(true); else if (p === 'menu') toMenu('games'); else done({ skip: true, stars: 0 }); };
    begin(false);
  });
}
function planesGame(inStory, stage = 0) {
  const id = inStory ? story : ++story; use(planes); open(''); $('hud').hidden = false; ui.duel(-1);
  return new Promise(done => {
    skipper = () => { if (inStory) { planes.leave(); done({ skip: true, stars: 0 }); } }; const begin = again => { open(''); $('hud').hidden = false; planes.start({ endless: !inStory, again, stage, done: r => { if (id === story) { best('planes', r.score); done(r); } } }); };
    planesOver = async r => { if (id !== story) return; const top = best('planes', r.score), p = await ui.card({ title: r.hk ? 'Lost in translation' : 'Flat on the road', num: `${r.hk ? r.got + ' of ' + r.goal + ' words' : r.got + ' of ' + r.goal + ' customers'} · ${r.score} points${top ? ', your best' : ''}`, text: [r.hk ? 'The word is at the top. Only hit the sign that says the same.' : 'Only throw to people with a question. The others don’t want it.'], buttons: inStory ? [['again', 'Try again'], ['next', 'Go on with the story']] : [['again', 'Try again'], ['menu', 'Menu']] }); if (id !== story) return; if (p === 'again') begin(true); else if (p === 'menu') toMenu('games'); else done({ skip: true, stars: 0 }); };
    begin(false);
  });
}
function dodgeGame(inStory) {
  const id = inStory ? story : ++story; use(dodge); dodge.enter(); dodge.reset(); open(''); sound.tune('');
  return new Promise(done => {
    skipper = () => { if (inStory) done('skip'); }; const begin = () => { open(''); $('hud').hidden = false; dodge.play(); };
    dodgeOver = async (won, r) => {
      if (id !== story) return; const top = best('dodge', r.score), left = 6 - r.outs, say = r.round > 1 ? 'Round ' + r.round + ' · ' : '';
      const p = await ui.card(won ? { stars: r.stars, num: `${say}${r.score} points${top ? ', your best' : ''} · ${r.catches} caught`, text: [], buttons: inStory ? [['next', 'Go on']] : [['again', 'Round ' + (r.round + 1)], ['menu', 'Menu']] }
        : { title: 'You’re out', num: `${say}${left === 1 ? 'Only their captain was left' : left + ' of 6 left'} · ${r.score} points${top ? ', your best' : ''}`, text: [r.catches ? 'A catch puts the thrower out and gives you a heart back.' : 'Try a catch: it puts the thrower out and gives you a heart back.'], buttons: inStory ? [['again', 'Try again'], ['next', 'Go on with the story']] : [['again', 'Try again'], ['menu', 'Menu']] });
      if (id !== story) return; if (p === 'again') begin(); else if (p === 'menu') toMenu('games'); else done(p);
    }; begin();
  });
}
ui.over = (a, b) => { if (cur === jobs) jobsOver && jobsOver(a); else if (cur === planes) planesOver && planesOver(a); else if (cur === road) roadOver && roadOver(a); else if (cur === battle) battleOver && battleOver(a); else if (cur === phish) phishOver && phishOver(a); else dodgeOver && dodgeOver(a, b); };

/* browsers allow sound only after somebody has pressed something, here or on the website just before */
const fromSite = (() => { try { return new URL(document.referrer).origin === location.origin; } catch { return false; } })(), heard = () => fromSite || !navigator.userActivation || navigator.userActivation.hasBeenActive;
function press(go) {
  if (heard()) sound.start(); sound.ui(1);
  if (go === 'leave') leave(); else if (go === 'resume') { paused = false; open(''); $('hud').hidden = cur === tale; } else if (go === 'skip') { paused = false; open(''); ui.talkOff(); const s = skipper; skipper = null; s && s(); }
  else if (go === 'menu') { paused = false; toMenu(cur === tale || cur === jobs && !$('menu').dataset.tab ? 'story' : $('menu').dataset.tab || 'story'); } else if (go === 'title') toTitle(); else if (go === 'start') { if (Object.keys(save.done).length) showMenu('story'); else { $('menu').dataset.tab = 'story'; canada(); } } else if (go === 'games') showMenu('games');
  else if (go.startsWith('ch:')) CHAPTERS.find(c => c.id === go.slice(3)).play(); else if (go.startsWith('game:')) GAMES.find(g => g.id === go.slice(5)).play();
}
/* back to the website. Whoever came from there gets back to the same place on the page */
function leave() { if (fromSite && history.length > 1) history.back(); else location.href = HOME; }
/* in the middle of a chapter "Leave" asks first, because only finished chapters are saved */
for (const a of document.querySelectorAll('a.leave')) a.addEventListener('click', e => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); const was = top(); if (G && !was) pause(); if (!was && top() === 'pause') choose('pause', $('pause').querySelector('[data-go="leave"]')); else leave(); });
function pause() { if (!G || paused || top()) return; if (cur !== tale && cur.mode !== 'play') return; paused = true; $('skip').hidden = !(cur === tale || skipper && story && inStoryGame()); $('hud').hidden = cur === tale; open('pause'); sound.hush(); sound.ui(-1); }
const inStoryGame = () => $('menu').dataset.tab !== 'games';

/* story/#phish starts that chapter, story/#dodge that game */
function wish() { const id = location.hash.slice(1); if (CHAPTERS.some(c => c.id === id)) return 'ch:' + id; if (!GAMES.some(g => g.id === id)) return ''; $('menu').dataset.tab = 'games'; return 'game:' + id; }

/* A does the obvious thing on every screen; in a game it goes to the game. */
function key(k, down) {
  $(k === 'a' ? 'ka' : 'kb').classList.toggle('on', down); if (!G) return; const t = top();
  if (down) {
    sound.start(); if (t) { if (t === 'card' && performance.now() - cardAt < 450) return; if (k === 'a') { const b = choices(t).find(x => x.classList.contains('sel')) || choices(t)[0]; if (b) b.click(); } else if (t === 'menu') { sound.ui(-1); toTitle(); } else if (t === 'pause') press('resume'); return; }
    if (talkKey()) return; cur.down(k);
  }
  cur.inp[k] = down && !paused && !t;
}

/* ---------- buttons and touch ---------- */
for (const [id, k] of [['ka', 'a'], ['kb', 'b']]) {
  const b = $(id); b.addEventListener('pointerdown', e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch { /* old browser */ } key(k, true); });
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(t, () => key(k, false));
}
const zone = $('zone'), pad = $('dpad'); let stick = null, tilt = [0, 0];
function lean(x, y) {
  pad.style.setProperty('--x', x.toFixed(2)); pad.style.setProperty('--y', y.toFixed(2)); if (!cur) return; const dx = Math.abs(x) > .55 && Math.abs(x) > Math.abs(y) ? Math.sign(x) : 0, dy = Math.abs(y) > .55 && !dx ? Math.sign(y) : 0, moved = dx !== tilt[0] || dy !== tilt[1]; tilt = [dx, dy];
  if (moved && (dx || dy)) { if (top()) moveChoice(dx, dy); else if (talk && talk.options && talk.n >= talk.text.length) { talk.pick = (talk.pick + (dy || dx) + talk.options.length) % talk.options.length; [...$('opts').children].forEach((b, i) => b.classList.toggle('sel', i === talk.pick)); sound.next(); } }
  const quiet = paused || top(); cur.inp.x = quiet ? 0 : x; cur.inp.y = quiet ? 0 : y;
}
zone.addEventListener('pointerdown', e => { e.preventDefault(); sound.start(); try { zone.setPointerCapture(e.pointerId); } catch { /* old browser */ } const r = pad.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, far = Math.hypot(e.clientX - cx, e.clientY - cy) > r.width * .62; stick = { id: e.pointerId, x: far ? e.clientX : cx, y: far ? e.clientY : cy, r: r.width * .3 }; moveStick(e); });
function moveStick(e) { if (!stick || e.pointerId !== stick.id) return; let x = (e.clientX - stick.x) / stick.r, y = (e.clientY - stick.y) / stick.r; const l = Math.hypot(x, y); if (l < .22) x = y = 0; else if (l > 1) { x /= l; y /= l; if (l > 1.7) { const q = stick.r * 1.7; stick.x = e.clientX - x * q; stick.y = e.clientY - y * q; } } lean(x, y); }
zone.addEventListener('pointermove', moveStick);
for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) zone.addEventListener(t, e => { if (stick && e.pointerId === stick.id) { stick = null; lean(0, 0); } });
$('ui').addEventListener('pointerdown', e => { if (!G || top() || e.target.closest('button, a')) return; e.preventDefault(); key('a', true); }); for (const t of ['pointerup', 'pointercancel']) $('ui').addEventListener(t, () => { if ($('ka').classList.contains('on')) key('a', false); });
$('ui').addEventListener('click', e => { if (!G) return; const t = e.target.closest('[data-tab]'), b = e.target.closest('[data-go]'), p = e.target.closest('[data-pick]'); if (t && t.tagName === 'BUTTON') { sound.start(); sound.next(); showMenu(t.dataset.tab); } else if (b) press(b.dataset.go); else if (p && cardDone) { sound.start(); sound.ui(1); const d = cardDone; cardDone = null; open(''); d(p.dataset.pick); } });
$('ks').addEventListener('click', () => { sound.start(); sound.mute(!sound.muted); $('snd').textContent = sound.muted ? 'Sound off' : 'Sound on'; keep.set('ck2-muted', sound.muted ? 1 : 0); });
$('kp').addEventListener('click', () => { if (paused) press('resume'); else pause(); });
/* phones only allow sound once a finger has been lifted */
for (const t of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(t, () => { if (G) sound.start(); }, { passive: true, capture: true });
document.addEventListener('contextmenu', e => { if (!e.target.closest('a')) e.preventDefault(); });

/* ---------- keyboard ---------- */
const held = new Set(), DIR = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1], KeyA: [-1, 0], KeyD: [1, 0], KeyW: [0, -1], KeyS: [0, 1] }, ABTN = ['Space', 'Enter', 'NumpadEnter', 'KeyJ', 'KeyK', 'KeyX'], BBTN = ['ShiftLeft', 'ShiftRight', 'KeyL', 'KeyB', 'KeyC', 'Backspace'];
const steer = () => { let x = 0, y = 0; for (const c of held) if (DIR[c]) { x += DIR[c][0]; y += DIR[c][1]; } lean(Math.sign(x), Math.sign(y)); };
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return; if (DIR[e.code] || ABTN.includes(e.code) || BBTN.includes(e.code)) e.preventDefault(); if (e.repeat) return;
  if (DIR[e.code]) { held.add(e.code); steer(); } else if (ABTN.includes(e.code)) key('a', true); else if (BBTN.includes(e.code)) key('b', true); else if (e.code === 'KeyP' || e.code === 'Escape') { if (paused) press('resume'); else pause(); }
});
addEventListener('keyup', e => { if (DIR[e.code]) { held.delete(e.code); steer(); } else if (ABTN.includes(e.code)) key('a', false); else if (BBTN.includes(e.code)) key('b', false); });
addEventListener('blur', () => { held.clear(); if (cur) steer(); key('a', false); key('b', false); if (cur && cur !== tale) pause(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (cur && cur !== tale) pause(); sound.hush(); } });

/* ---------- picture size and loop ---------- */
function fit() { const r = screen.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2.6) * quality, k = Math.min(1, 1250 / Math.max(r.width * d, 1)); if (!G || !r.width) return; const w = Math.round(r.width * d * k), h = Math.round(r.height * d * k); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } }
new ResizeObserver(fit).observe(screen);
function labels() {
  const t = top(), l = t ? [t === 'pause' && $('pause').querySelector('.sel')?.dataset.go === 'resume' ? 'Go on' : 'Choose', t === 'menu' ? 'Back' : ''] : talk ? [talk.options && talk.n >= talk.text.length ? 'Choose' : 'Next', ''] : cur.labels(); if ($('la').textContent !== l[0]) $('la').textContent = l[0]; if ($('lb').textContent !== l[1]) $('lb').textContent = l[1];
}
function show(real) { cur.advance(real); screen.classList.add('on'); sound.music(cur.place || ''); labels(); }
function frame(t) {
  requestAnimationFrame(frame); if (!auto || paused || document.hidden) { lastFrame = t; return; } const real = (t - lastFrame) / 1000; lastFrame = t; if (real <= 0) return;
  /* too slow for this device: draw fewer pixels */
  if (real > .024 && real < .2) slowFrames++; else slowFrames = Math.max(0, slowFrames - .5); if (slowFrames > 40 && quality > .5) { quality *= .8; slowFrames = 0; fit(); }
  show(real);
}

async function boot() {
  try { await Promise.race([document.fonts.load('800 60px "Bricolage Grotesque"'), new Promise(r => setTimeout(r, 2500))]); } catch { /* the fallback font will do */ }
  if (keep.get('ck2-muted') === '1') { sound.mute(true); $('snd').textContent = 'Sound off'; }
  try { G = createGL(cv); if (G) { G.texture(paint('"Bricolage Grotesque"')); fit(); tale = createTale({ G, ui, sound, calm }); jobs = createJobs({ G, ui, sound, calm }); planes = createPlanes({ G, ui, sound, calm }); road = createRoad({ G, ui, sound, calm }); battle = createBattle({ G, ui, sound, calm }); phish = createPhish({ G, ui, sound, calm }); dodge = createGame({ G, ui, sound, calm }); } } catch (e) { console.error(e); G = null; }
  if (!G) { $('title').innerHTML = '<p class="line">This browser can’t draw 3D (WebGL is switched off), so the game can’t start here.</p>'; return; }
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); location.reload(); });
  tale.crowned = save.done.phish; toTitle(); tale.iris = 1; /* what somebody pressed while it was loading (early.js) */ const early = window.early || {}, first = early.go === 'games' ? early.go : wish() || early.go; early.on = false; for (const b of $('title').querySelectorAll('.wait')) b.classList.remove('wait'); if (first) press(first); window.__game = { G, ui, sound, tale, jobs, dodge, planes, road, battle, phish, roadGame, battleGame, phishGame, save, show, press, key, lean, top, get cur() { return cur; }, get talk() { return talk; }, stop() { auto = false; }, farmGame, dodgeGame, planesGame, use, open }; requestAnimationFrame(t => { lastFrame = t; frame(t); });
}
boot();
