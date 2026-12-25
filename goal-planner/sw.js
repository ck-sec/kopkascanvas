// Keeps the planner working without a connection. The page itself comes fresh from the network when there is one,
// and from the saved copy after three seconds or when offline. No version number to bump.
const CACHE = "goal-planner-1";
const FILES = ["./", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png", "icons/apple-touch-icon.png", "skill/goal-planner-skill.zip"];
const HOME = new URL("./", self.location).href;
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith("goal-planner") && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url), at = url.origin + url.pathname;
  if (e.request.method !== "GET" || !at.startsWith(HOME)) return;
  // Only the start page counts as the page. Other addresses in this folder, like the skill's text, are never saved in its place.
  const page = at === HOME || at === HOME + "index.html", key = page ? HOME : at;
  if (!page && !FILES.some(f => new URL(f, HOME).href === at)) return;
  const fresh = fetch(e.request).then(async r => { if (r.ok && !r.redirected) await (await caches.open(CACHE)).put(key, r.clone()); return r; });
  const saved = caches.open(CACHE).then(c => c.match(key));
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith(page
    ? Promise.race([fresh, new Promise((_, no) => setTimeout(no, 3000))]).then(r => r.ok ? r : saved.then(s => s || r)).catch(() => saved.then(s => s || fresh))
    : saved.then(s => s || fresh));
});
