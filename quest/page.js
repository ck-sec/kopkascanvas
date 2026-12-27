/* The handheld around the game: buttons, thumb stick, keyboard, menus, pause, and the loop that draws. */
import { createSound } from './sound.js';
import { icon, loadArt, pic } from './art.js';
import { createCore, STAR } from './core.js';
import { createWorld } from './world.js';
import { createHero } from './hero.js';
import { createFoes } from './foes.js';
import { createQuest, CUPS } from './quest.js';
import { GAMES, thumb } from './games.js';

const $ = id => document.getElementById(id), cv = $('cv'), screen = $('screen'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const keep = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { /* private mode */ } }, json(k) { try { return JSON.parse(this.get(k)); } catch { return null; } } };
const sound = createSound(), g = createCore({ cv, sound, calm, keep }), W = createWorld(g), H = createHero(g, W), E = createFoes(g, W, H), Q = createQuest(g, W, H, E, Object.fromEntries(Object.entries(GAMES).map(([k, v]) => [v.place, v.make]))), best = keep.json('ck5-best') || {};
g.pic = pic; g.icon = icon;
let quality = 1, last = 0, auto = true, paused = false, solo = null, cardAt = 0, booted = false;

/* ---------- what lies on top of the picture ---------- */
const LAYERS = ['pause', 'card', 'menu', 'title'], top = () => LAYERS.find(id => !$(id).hidden) || '', choices = id => [...$(id).querySelectorAll('.go, .list button, .cupboard button')];
function open(id) { for (const k of LAYERS) $(k).hidden = k !== id; if (id) { const l = choices(id); if (!l.some(b => b.classList.contains('sel'))) pick(l[0], l); } }
function pick(b, l) { for (const x of l) x.classList.toggle('sel', x === b); if (b) { b.scrollIntoView({ block: 'nearest' }); if (b.dataset.cup) { shown = 0; tell(b.dataset.cup); } } }
/* the line below the trophies: what is behind this one. As long as nobody chooses, they take turns */
let shown = 0; function tell(k) { const e = $('card').querySelector('.real'); if (!e) return; e.textContent = Q.cups[k] ? CUPS[k].real.replace('Real life: ', '').replace(/^./, s => s.toUpperCase()) : 'Still hidden somewhere on the map.'; for (const b of $('card').querySelectorAll('.cupboard button')) b.classList.toggle('now', b.dataset.cup === k); }
function turns() { if (!shown || top() !== 'card' || !$('card').querySelector('.real')) return; const l = Object.keys(CUPS).filter(k => Q.cups[k]); if (l.length) tell(l[(shown++ - 1) % l.length]); setTimeout(turns, calm ? 6000 : 3400); }
function moveChoice(dx, dy) { const id = top(), l = choices(id), now = l.find(b => b.classList.contains('sel')) || l[0]; if (!now) return; const a = now.getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2; let q = null, d = 1e9; for (const b of l) { if (b === now) continue; const r = b.getBoundingClientRect(), x = r.left + r.width / 2 - ax, y = r.top + r.height / 2 - ay, f = x * dx + y * dy, s = Math.abs(x * dy) + Math.abs(y * dx); if (f > 4 && f + s * 2.2 < d) { d = f + s * 2.2; q = b; } } if (q) { sound.next(); pick(q, l); } }
/* a link straight to one game, like quest/#king. Whoever comes from the website plays at once, everybody else first sees the title, with a button for that game */
const linked = GAMES[location.hash.slice(1)] ? location.hash.slice(1) : ''; let offer = linked;
/* on a wide screen the fire burns next to the title, on a tall one below it */
function seat() { const r = screen.getBoundingClientRect(), [x, y, z] = r.width > r.height * .85 ? [17.5, 15.7, 1.12] : [20.6, 17.1, 1.06]; W.focus = { x, y, z }; W.jump(x, y, z); }
/* the camp fire before the adventure: you sit there with your ball */
function camp() { g.newRun(); g.noToast(); solo = null; Q.playing = Q.after = false; Q.busy = true; Q.reset([], { bare: true }); W.fire = false; W.near = null; g.scene = Q.scene; H.put(19.35, 18.05, 'd'); H.pose = 'sit'; H.hold = false; H.free = false; seat(); g.chips(null); Q.hud(false); sound.tune('camp'); }
function toTitle() { const b = $('title').querySelector('.go'); b.dataset.go = offer ? 'game:' + offer : 'start'; b.textContent = offer ? 'Play: ' + GAMES[offer].name : 'Start'; offer = ''; camp(); open('title'); }
function card(html, buttons, cls = '') { $('card').className = 'card ' + cls; $('card').innerHTML = html + `<div class="row">${buttons.map(([go, t], i) => `<button type="button" class="go${i ? '' : ' sel'}" data-go="${go}">${t}</button>`).join('')}</div>`; cardAt = performance.now(); open('card'); }
function menu() {
  camp(); const m = $('menu'); m.innerHTML = `<h2>Just the games</h2><div class="list">${Object.entries(GAMES).map(([k, v]) => `<button type="button" data-go="game:${k}"><canvas width="360" height="240"></canvas><b>${v.name}</b><small>${best[k] ? '★'.repeat(best[k].stars) + '☆'.repeat(3 - best[k].stars) + ' ' + best[k].text : '☆☆☆'}</small></button>`).join('')}</div><div class="row"><button type="button" class="go" data-go="title">Back</button></div>`; [...m.querySelectorAll('canvas')].forEach((c, i) => thumb(c, Object.keys(GAMES)[i], g, W)); open('menu');
}
/* one game alone */
async function play(id) { const run = g.newRun(), v = GAMES[id]; g.noToast(); solo = id; open(''); Q.playing = Q.after = false; Q.busy = true; Q.over = true; Q.reset(v.place === 'king' ? [] : [v.place], { bare: true }); Q.hud(false); W.near = H; W.fire = false; g.scene = Q.scene; H.put(v.at[0], v.at[1], 'd'); W.jump(v.at[0], v.at[1]); const r = await Q.play(v.place, { solo: true }); if (run !== g.run) return; H.free = false; const old = best[id], better = !old || r.stars > old.stars || r.stars === old.stars && (v.less ? r.score < old.score : r.score > old.score); if (better) { best[id] = r; keep.set('ck5-best', JSON.stringify(best)); } card(`<div class="stars">${[1, 2, 3].map(i => STAR(i <= r.stars ? 'y' : '')).join('')}</div><h2>${['Try again?', 'Done!', 'Well done!', 'Perfect!'][r.stars]}</h2><p>${r.text}${better && old ? ' · New best!' : ''}</p>`, [['again', 'Once more'], ['games', 'Other games'], ['start', 'Play the quest']]); }
/* the quest is over */
Q.onEnd = () => { const s = Math.round(Q.time), n = Q.count(), old = keep.get('ck5-time'); if (!old || s < +old) keep.set('ck5-time', s); Q.hud(false); card(`<h2>The end</h2><p><b>${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}</b> minutes, <b>${n} of 12</b> trophies. I really did what they stand for:</p><div class="cupboard">${Object.entries(CUPS).map(([k, c]) => `<button type="button" data-cup="${k}" class="${Q.cups[k] ? '' : 'no'}"><canvas></canvas>${Q.cups[k] ? c.name : '?'}</button>`).join('')}</div><p class="real"></p>`, [['work', 'My real work'], ['roam', 'Stay here'], ['start', 'Again']], 'end'); for (const c of $('card').querySelectorAll('.cupboard canvas')) icon(c, 'cup', 96); shown = 1; turns(); };

function press(go) {
  sound.start(); sound.ui(1);
  if (go.startsWith('start')) { open(''); solo = null; Q.start(go.slice(6)); } else if (go === 'games') menu(); else if (go === 'roam') { open(''); solo = null; Q.roam(); } else if (go === 'title' || go === 'menu') { paused = false; toTitle(); } else if (go === 'again') play(solo); else if (go.startsWith('game:')) play(go.slice(5)); else if (go === 'resume') resume(); else if (go === 'skip') { resume(); const s = game(); if (s && s.onDone) s.onDone({ stars: 0, score: 0, text: 'Skipped' }); } else if (go === 'leave') leave(); else if (go === 'work') leave('#work');
}
const game = () => g.scene === Q.scene ? Q.mode : g.scene;
function pause() { if (paused || top() || !booted) return; paused = true; $('skip').hidden = !game(); choices('pause').forEach(b => b.classList.remove('sel')); open('pause'); labels(); sound.hush(); }
function resume() { paused = false; open(''); last = performance.now(); }
/* back to the website: the page fades over */
const fromSite = document.referrer && new URL(document.referrer).origin === location.origin;
function leave(hash = '') { if (!hash && fromSite && history.length > 1) history.back(); else location.href = '../' + (location.pathname.endsWith('.html') ? 'index.html' : '') + hash; }
for (const a of document.querySelectorAll('a.leave')) a.addEventListener('click', e => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); if ((Q.playing || Q.after || solo) && !top()) { pause(); pick(choices('pause').find(b => b.dataset.go === 'leave'), choices('pause')); } else leave(); });

/* ---------- one press ---------- */
function key(k, down) {
  const b = $(k === 'a' ? 'ka' : 'kb'); b.classList.toggle('on', down); if (!booted) return; const t = top();
  if (down) { sound.start(); if (t) { if (t === 'card' && performance.now() - cardAt < 450) return; if (k === 'a') { const c = choices(t).find(x => x.classList.contains('sel')) || choices(t)[0]; if (c) c.click(); } else if (t === 'menu') toTitle(); else if (t === 'pause') resume(); return; } if (g.covered()) return; if (k === 'a' && g.talkPress()) return; if (!g.talk) g.pad[k === 'a' ? 'hitA' : 'hitB'] = true; }
  g.pad[k] = down && !paused && !t && !g.talk;
}
for (const [id, k] of [['ka', 'a'], ['kb', 'b']]) { const b = $(id); b.addEventListener('pointerdown', e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch { /* old browser */ } key(k, true); }); for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(t, () => key(k, false)); }
const zone = $('zone'), pad = $('dpad'); let stick = null, tilt = [0, 0];
function lean(x, y) { pad.style.setProperty('--x', x.toFixed(2)); pad.style.setProperty('--y', y.toFixed(2)); if (!booted) return; const dx = Math.abs(x) > .55 && Math.abs(x) >= Math.abs(y) ? Math.sign(x) : 0, dy = Math.abs(y) > .55 && !dx ? Math.sign(y) : 0, moved = dx !== tilt[0] || dy !== tilt[1]; tilt = [dx, dy]; if (moved && (dx || dy)) { if (top()) moveChoice(dx, dy); } const quiet = paused || top(); g.pad.x = quiet ? 0 : x; g.pad.y = quiet ? 0 : y; }
zone.addEventListener('pointerdown', e => { e.preventDefault(); g.touch = true; sound.start(); try { zone.setPointerCapture(e.pointerId); } catch { /* old browser */ } const r = pad.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, far = Math.hypot(e.clientX - cx, e.clientY - cy) > r.width * .62; stick = { id: e.pointerId, x: far ? e.clientX : cx, y: far ? e.clientY : cy, r: r.width * .3 }; moveStick(e); });
function moveStick(e) { if (!stick || e.pointerId !== stick.id) return; let x = (e.clientX - stick.x) / stick.r, y = (e.clientY - stick.y) / stick.r; const l = Math.hypot(x, y); if (l < .22) x = y = 0; else if (l > 1) { x /= l; y /= l; if (l > 1.7) { const q = stick.r * 1.7; stick.x = e.clientX - x * q; stick.y = e.clientY - y * q; } } lean(x, y); }
zone.addEventListener('pointermove', moveStick); for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) zone.addEventListener(t, e => { if (stick && e.pointerId === stick.id) { stick = null; lean(0, 0); } });
/* a finger on the picture: the same as A */
const ui = $('ui');
ui.addEventListener('pointerdown', e => { if (!booted || top() || e.target.closest('a')) return; e.preventDefault(); key('a', true); }); for (const t of ['pointerup', 'pointercancel']) ui.addEventListener(t, () => { if ($('ka').classList.contains('on')) key('a', false); });
ui.addEventListener('click', e => { const b = booted && e.target.closest('[data-go]'), q = booted && e.target.closest('[data-cup]'); if (b) press(b.dataset.go); else if (q) { sound.start(); sound.ui(1); pick(q, choices('card')); } });
$('ks').addEventListener('click', () => { sound.start(); sound.mute(!sound.muted); $('snd').textContent = sound.muted ? 'Sound off' : 'Sound on'; keep.set('ck2-muted', sound.muted ? 1 : 0); }); $('kp').addEventListener('click', () => { if (paused) resume(); else pause(); });
/* phones only allow sound once a finger has been lifted */
for (const t of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(t, () => { if (booted) sound.start(); }, { passive: true, capture: true }); document.addEventListener('contextmenu', e => { if (!e.target.closest('a')) e.preventDefault(); });
const held = new Set(), DIR = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1], KeyA: [-1, 0], KeyD: [1, 0], KeyW: [0, -1], KeyS: [0, 1] }, ABTN = ['Space', 'Enter', 'NumpadEnter', 'KeyJ', 'KeyK', 'KeyX'], BBTN = ['ShiftLeft', 'ShiftRight', 'KeyL', 'KeyB', 'KeyC', 'Backspace'], steer = () => { let x = 0, y = 0; for (const c of held) { x += DIR[c][0]; y += DIR[c][1]; } lean(Math.sign(x), Math.sign(y)); };
addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey) return; if (DIR[e.code] || ABTN.includes(e.code) || BBTN.includes(e.code)) e.preventDefault(); if (e.repeat) return; if (DIR[e.code]) { held.add(e.code); steer(); } else if (ABTN.includes(e.code)) key('a', true); else if (BBTN.includes(e.code)) key('b', true); else if (e.code === 'KeyP' || e.code === 'Escape') { if (paused) resume(); else pause(); } });
addEventListener('keyup', e => { if (DIR[e.code]) { held.delete(e.code); steer(); } else if (ABTN.includes(e.code)) key('a', false); else if (BBTN.includes(e.code)) key('b', false); });
addEventListener('blur', () => { held.clear(); steer(); key('a', false); key('b', false); pause(); }); document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(); sound.hush(); } });

/* ---------- size of the picture, and the loop ---------- */
function fit() { const r = screen.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2.6) * quality, k = Math.min(1, 1250 / Math.max(r.width * d, 1)), w = Math.round(r.width * d * k), h = Math.round(r.height * d * k); if (r.width && (cv.width !== w || cv.height !== h)) { cv.width = w; cv.height = h; if (top() === 'title' || top() === 'menu') seat(); if (paused) g.advance(0); } }
new ResizeObserver(fit).observe(screen);
function labels() { const t = top(), s = game(), l = t ? ['Choose', t === 'menu' ? 'Back' : ''] : g.talk ? ['Next', ''] : s && s.labels || Q.scene.labels; if ($('la').textContent !== l[0]) $('la').textContent = l[0]; if ($('lb').textContent !== l[1]) $('lb').textContent = l[1]; }
function show(real) { g.advance(real); screen.classList.add('on'); sound.music(top() === 'title' ? 'camp' : ''); labels(); }
/* Too slow for this device? Draw fewer points. If that doesn't help, the drawing isn't what takes so long, and the picture gets sharp again. */
const STEPS = [1, .76, .56]; let step = 0, times = [], first = 0, seen = 0;
function adapt(real) { if (step < 0 || real > .25 || ++seen < 60) return; times.push(real); if (times.length < 45) return; const m = times.sort((a, b) => a - b)[22]; times = []; if (m < .024) return; if (!step) first = m; W.cheap = true; if (step < 2) quality = STEPS[++step]; else { if (m > first * .7) quality = 1; step = -1; } fit(); }
function frame(t) { requestAnimationFrame(frame); if (!auto || paused || document.hidden) { last = t; return; } const real = (t - last) / 1000; last = t; if (real <= 0) return; adapt(real); show(real); }

function boot() {
  if (keep.get('ck2-muted') === '1') { sound.mute(true); $('snd').textContent = 'Sound off'; }
  fit(); booted = true; toTitle();
  /* what somebody pressed while it was loading (early.js) */
  const early = window.early || {}, want = linked && (early.go || fromSite) ? 'game:' + linked : '', first = early.go === 'games' ? 'games' : want || early.go; early.on = false; for (const b of $('title').querySelectorAll('.wait')) b.classList.remove('wait'); if (first) press(first);
  window.__game = { g, W, Q, H, E, sound, show, press, key, lean, top, play, stop() { auto = false; }, resume, pause, get solo() { return solo; }, GAMES }; requestAnimationFrame(t => { last = t; frame(t); });
}
/* the letters and the drawings, then it starts */
const bar = $('load'); Promise.all([Promise.race([document.fonts.load('800 60px "Bricolage Grotesque"'), new Promise(r => setTimeout(r, 2500))]).catch(() => { /* the fallback font will do */ }), loadArt(k => bar.style.setProperty('--k', k))]).then(() => { bar.hidden = true; boot(); }, () => { bar.className = 'load bad'; bar.textContent = 'The pictures did not load. Please try again.'; });
