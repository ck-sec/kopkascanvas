/* Kopka's Canvas. The page works without this file. It adds the night sky, scroll reveals and the video player,
   and it brings the handheld to life: its screen shows the game's trailer, and it grows into the game (quest/) when you press it. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const now = () => performance.now();
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const body = document.body;

  /* ---------- sky: stars and a soft rainbow road with light running along it ---------- */
  const sky = $('#sky'), skx = sky.getContext('2d'), ROAD = ['#f0606f', '#f59a55', '#eed159', '#6fce74', '#5b8ff0', '#a874ec'];
  let stars = [], path = [], still = null, skyW = 0, skyH = 0;
  function bez(P, t) {
    const u = 1 - t, f = i => u * u * u * P[0][i] + 3 * u * u * t * P[1][i] + 3 * u * t * t * P[2][i] + t * t * t * P[3][i];
    return [f(0), f(1)];
  }
  /* the part of the road between two of its points and between two of its edges, -3 to 3 */
  function strip(c, i0, i1, e0, e1) {
    c.beginPath();
    for (let i = i0; i <= i1; i++) { const p = path[i]; c.lineTo(p.x + p.nx * p.w * e0, p.y + p.ny * p.w * e0); }
    for (let i = i1; i >= i0; i--) { const p = path[i]; c.lineTo(p.x + p.nx * p.w * e1, p.y + p.ny * p.w * e1); }
    c.fill();
  }
  function sizeSky() {
    const w = sky.clientWidth, h = sky.clientHeight, d = Math.min(devicePixelRatio || 1, 1.5);
    if (!w || w === skyW && h === skyH) return;
    skyW = w; skyH = h; sky.width = Math.round(w * d); sky.height = Math.round(h * d); skx.setTransform(d, 0, 0, d, 0, 0);
    stars = Array.from({ length: Math.round(w * h / 4200) }, () => ({ x: Math.random() * w, y: Math.random() * h, r: .55 + Math.random() ** 4 * 1.25, p: Math.random() * 6.3, s: Math.random() }));
    const P = (w > 960 ? [[-.25, 1.02], [.3, .78], [.62, 1.12], [1.25, .7]] : [[-.3, .5], [.4, .28], [.6, .8], [1.3, .42]]).map(p => [p[0] * w, p[1] * h]);
    path = Array.from({ length: 141 }, (_, i) => {
      const t = i / 140, a = bez(P, Math.max(0, t - .002)), b = bez(P, Math.min(1, t + .002)), [x, y] = bez(P, t), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      return { x, y, nx: (a[1] - b[1]) / l, ny: (b[0] - a[0]) / l, w: h * .024 * (.35 + Math.max(0, y / h) * 1.5) };
    });
    // the road stands still, so it is painted once: a wide glow, then six lanes that are brighter in the middle, like coloured glass
    // (the glow is the shadow of a road painted outside the picture, because Safari has no blur for canvases)
    still = document.createElement('canvas'); still.width = sky.width; still.height = sky.height;
    const c = still.getContext('2d'); c.scale(d, d);
    c.save(); c.globalAlpha = .55; c.shadowBlur = h * .07 * d; c.shadowOffsetX = still.width * 2; c.translate(-w * 2, 0); ROAD.forEach((col, k) => { c.fillStyle = c.shadowColor = col; strip(c, 0, 140, k - 3, k - 2); }); c.restore();
    ROAD.forEach((col, k) => { c.fillStyle = col; for (let i = 0; i < 6; i++) { c.globalAlpha = .13; strip(c, 0, 140, k - 3 + i * .075, k - 2.03 - i * .075); } c.fillStyle = '#fff'; c.globalAlpha = .1; strip(c, 0, 140, k - 3, k - 2.97); });
    const g = c.createLinearGradient(0, h * .3, 0, h * .95); g.addColorStop(0, 'rgba(0,0,0,.04)'); g.addColorStop(1, 'rgba(0,0,0,.78)');
    c.globalAlpha = 1; c.globalCompositeOperation = 'destination-in'; c.fillStyle = g; c.fillRect(0, 0, w, h);
    drawSky(now());
  }
  function drawSky(t) {
    skx.fillStyle = '#0d0f0e'; skx.fillRect(0, 0, skyW, skyH); skx.fillStyle = '#e6ebff';
    for (const s of stars) { skx.globalAlpha = (.2 + .7 * s.s) * (reduce ? .7 : .35 + .65 * Math.abs(Math.sin(t / 1300 * (.4 + s.s) + s.p))); skx.beginPath(); skx.arc(s.x, s.y, s.r, 0, 6.3); skx.fill(); }
    skx.globalAlpha = 1; skx.drawImage(still, 0, 0, skyW, skyH);
    if (reduce) return;
    // lights that run along the lanes, with a tail that gets thinner
    for (let k = 0; k < 6; k++) {
      const head = (t / 75 + k * 61) % 230, h = path[Math.floor(head)]; skx.fillStyle = ROAD[k];
      for (let i = 0; i < 20; i++) { const n = Math.floor(head) - i, q = 1 - i / 20; if (n < 0 || n > 139) continue; skx.globalAlpha = .8 * q * q * Math.min(1, path[n].y / skyH); strip(skx, n, n + 1, k - 2.5 - .06 * q, k - 2.5 + .06 * q); }
      if (h) { const o = k - 2.5, x = h.x + h.nx * h.w * o, y = h.y + h.ny * h.w * o; for (const [r, a, col] of [[.42, .16, ROAD[k]], [.2, .4, ROAD[k]], [.09, 1, '#fff']]) { skx.globalAlpha = a * Math.min(1, h.y / skyH); skx.fillStyle = col; skx.beginPath(); skx.arc(x, y, h.w * r, 0, 6.3); skx.fill(); } }
    }
    skx.globalAlpha = 1;
  }

  /* ---------- page: nav, reveals, videos ---------- */
  const nav = $('#nav');
  const onScroll = () => nav.classList.toggle('solid', scrollY > 24);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: .08 });
    $$('.rv').forEach(el => {
      const sibs = [...el.parentElement.children].filter(c => c.classList.contains('rv'));
      const k = sibs.indexOf(el);
      if (el.matches('.stat, .tile, .proj, .vid, .life')) el.style.transitionDelay = (k % 4 * 70) + 'ms';
      io.observe(el);
    });
  } else $$('.rv').forEach(el => el.classList.add('in'));

  const ytSrc = (id, start) => `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0&playsinline=1${start ? '&start=' + (+start) : ''}`;
  const ytFrame = (id, start, title) => `<iframe src="${ytSrc(id, start)}" title="${esc(title || 'Video')}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
  const player = $('#player'), frameBox = $('#frame');
  function closePlayer() { if (player.open) player.close(); }
  player.addEventListener('close', () => { if (!player.open) frameBox.innerHTML = ''; }); // the event can come late, after the next video has opened
  player.addEventListener('click', e => { if (e.target === player) closePlayer(); });
  $('#close').addEventListener('click', closePlayer);
  $$('a.vid[data-yt]').forEach(a => {
    a.addEventListener('click', e => {
      if (typeof player.showModal !== 'function' || e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      player.classList.toggle('vertical', a.hasAttribute('data-vertical'));
      const title = $('.cap b', a);
      frameBox.innerHTML = ytFrame(a.dataset.yt, a.dataset.start, title ? title.textContent : 'Video');
      player.showModal();
      $('#close').focus(); // otherwise the video frame takes the focus and swallows Escape
    });
  });

  /* ---------- the handheld ---------- */
  const hand = $('#handheld'), rig = $('#rig'), glass = $('#screen'), reel = $('#reel');
  // opened by its full name, this page links to the game by its full name too (some previews don't open a folder's start page)
  if (location.pathname.endsWith('.html')) $$('a[href^="quest/"]').forEach(a => { a.setAttribute('href', a.getAttribute('href').replace('quest/', 'quest/index.html')); });

  // the trailer starts when the page is there, and rests while nobody can see it
  if (!reduce && !(navigator.connection && navigator.connection.saveData) && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => { if (es[es.length - 1].isIntersecting) reel.play().catch(() => {}); else reel.pause(); }, { threshold: .2 });
    if (document.readyState === 'complete') io.observe(glass); else addEventListener('load', () => io.observe(glass));
  }

  // it leans towards the mouse, and flies to the place where the game's own handheld stands
  let zoom = 0, zFrom = 0, zTo = 0, zT0 = 0, tiltX = 0, tiltY = 0, aimX = 0, aimY = 0, leaving = false;
  function zoomTo(v) { zFrom = zoom; zTo = v; zT0 = now(); wake(); }
  addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; aimX = (e.clientX / innerWidth - .5) * 2; aimY = (e.clientY / innerHeight - .5) * 2; }, { passive: true });
  /* where the screen will be on the next page: middle, and how big (the numbers come from quest/game.css) */
  function landing() {
    const w = innerWidth, h = innerHeight;
    if (w >= 900 && h > 520) { const s = Math.min(h * .83, w * .62); return [w / 2, h * .024 + 40 + s / 2, s / glass.offsetHeight]; }
    if (w >= 560 && h <= 520) return [w / 2, h / 2, (h - 32) / glass.offsetHeight];
    const g = Math.max(8, Math.min(14, w * .026)) + 11, s = (w - 2 * g) / glass.offsetWidth;
    return [w / 2, g + glass.offsetHeight * s / 2, s];
  }
  function placeRig(t) {
    zoom = lerp(zFrom, zTo, ease(reduce ? 1 : Math.min(1, (t - zT0) / 620)));
    tiltX = lerp(tiltX, aimX, .06); tiltY = lerp(tiltY, aimY, .06);
    const z = zoom, small = innerWidth <= 960, amp = reduce ? 0 : lerp(small ? 6 : 12, 0, z);
    let tx = 0, ty = 0, s = 1;
    if (z > 0) {
      const r = hand.getBoundingClientRect(), [x, y, k] = landing(), mx = r.left + r.width / 2, my = r.top + r.height / 2;
      let gx = 0, gy = 0; for (let e = glass; e && e !== rig; e = e.offsetParent) { gx += e.offsetLeft; gy += e.offsetTop; }
      tx = (x - mx - (gx + glass.offsetWidth / 2 - rig.offsetWidth / 2) * k) * z; ty = (y - my - (gy + glass.offsetHeight / 2 - rig.offsetHeight / 2) * k) * z; s = lerp(1, k, z);
    }
    const ry = lerp(small ? -8 : -24, 0, z) + tiltX * amp, rx = lerp(small ? 4 : 8, 0, z) - tiltY * amp * .7, rz = lerp(small ? -1 : -3, 0, z);
    rig.style.transform = `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) scale(${s.toFixed(4)}) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg)`;
  }
  /* the switch: a click and two notes, unless the game is muted */
  function chirp() {
    try {
      if (localStorage.getItem('ck2-muted') === '1') return;
      const a = new AudioContext();
      for (const [f, at, d, type] of [[150, 0, .07, 'square'], [784, .12, .12, 'triangle'], [1175, .22, .3, 'triangle']]) {
        const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + at; o.type = type; o.frequency.value = f;
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.06, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(a.destination); o.start(t); o.stop(t + d + .03);
      }
    } catch { /* no sound here */ }
  }
  for (const a of [hand, $('#play')]) a.addEventListener('click', e => {
    if (reduce || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; // simply a link
    e.preventDefault(); if (leaving) return;
    leaving = true; chirp(); body.classList.add('away'); zoomTo(1); setTimeout(() => { location.href = a.href; }, 640);
  });
  // back from the game: the handheld flies home
  addEventListener('pageshow', e => { if (e.persisted && leaving) { leaving = false; body.classList.remove('away'); zoomTo(0); } });

  /* ---------- everything that moves, only while the top of the page can be seen ---------- */
  let seen = true, running = false, skyAt = 0;
  function frame(t) {
    running = seen && !document.hidden; if (!running) return;
    placeRig(t); if (t - skyAt > 50) { drawSky(t); skyAt = t; }
    requestAnimationFrame(frame);
  }
  function wake() { if (!running) { running = true; requestAnimationFrame(frame); } }
  const fit = () => { sizeSky(); placeRig(now()); };
  fit(); new ResizeObserver(fit).observe(sky); // measured again when the styles are there, because Safari doesn't wait for them
  if (!reduce) {
    if ('IntersectionObserver' in window) new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; if (seen) wake(); }).observe($('#top'));
    document.addEventListener('visibilitychange', () => { if (!document.hidden && seen) wake(); });
    wake();
  }
})();
