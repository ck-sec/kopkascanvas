# kopkascanvas.com

Christoph Kopka's portfolio. The page opens with the CK-1 Pocket Lab, a handheld that leads into "How hard can it be?", a five minute quest with six small games. What he really did are the trophies in it. Below it comes a normal portfolio, so nobody has to play: a profile card, highlights, Work and On stage first, then his own projects, YouTube videos and Life.

- Plain static files, no build step, no cookies or tracking scripts. To preview, run `python3 -m http.server` in this folder and open http://localhost:8000 (the game doesn't start from a double-clicked file, because browsers load modules only from a server).
- `index.html` holds all content. `style.css` is the design, `main.js` adds the sky, scroll reveals, the video player and the handheld.
- **The handheld** is one link to `quest/`. Its screen plays a silent trailer (`img/quest/trailer-av1.mp4`, `trailer.mp4` for browsers without AV1). When you press it, it grows until its screen lies where the game's own screen will be: `landing()` in `main.js` takes the sizes from `quest/game.css`, so change both together.
- **Game links** (`a.go.play`, for example "Beat the Phish King") sit next to the jobs and stories that have a game in the quest.
- **Projects** are the `article.proj` cards in `#projects`. Each one shows the real site in a small window (`img/projects/`, WebP in 1200 x 750 and 720 x 450), and its `a.go.to` link covers the whole card. `feature` makes a card wide, `row` makes it a slim line without a picture. Downloads don't belong here, they are on the page of their tool. The short address `kopkascanvas.com/free` (`free/index.html`) leads to the newest one, `/goal-planner/#free`. Use it in videos and their descriptions.
- **YouTube videos** are in `#videos`, newest first. The newest one is the big card (`vid big`), and its poster is the video's own thumbnail. When the video comes with a tool, `article.pack.big` holds the video and one button to the page of that tool (`.take`). Give its play button the class `up` when the thumbnail has text at the bottom left.
- Every `a.vid[data-yt]` (optional `data-start` in seconds, `data-vertical` for Shorts) plays in a youtube-nocookie player, but only after a click.
- Video posters are self-hosted in `img/posters/` (a picture from the game, or the thumbnail of a YouTube video) or photos in `img/photos/`, so no request goes to YouTube before a click.
- Fonts are self-hosted in `fonts/` (Inter, Bricolage Grotesque, both SIL Open Font License), so no request goes to Google.
- `grapheneos/index.html` is the page from the GrapheneOS video (kopkascanvas.com/grapheneos). It is self-contained (no `style.css`, no JS) and has a light look matched to the stills from the video, with a few Astral accents: purples, sparkles and Young Serif lead-ins (SIL Open Font License, in `fonts/`). Headlines use the site's Bricolage Grotesque. Its images are in `img/grapheneos/`.
- `goal-planner/` is a goal planner that works offline (kopkascanvas.com/goal-planner), one self-contained page with no server part. `goal-planner/README.md` says how it is built. It is open source under the MIT license, which covers that folder only.
- **Site icon:** `favicon.ico` (16, 32, 48), `icons/` (192, 512 and one for round Android icons), `apple-touch-icon.png` for iPhones, and `site.webmanifest`, which gives phones the name and picture for the home screen.
- `cv/Christoph-Kopka-CV.pdf` is the public CV (no phone number). `img/og.jpg` is the link preview image.

## The game

`quest/` is a page of its own: an island seen from above, a story, and six games on it. The fog of the Phish King makes everybody speak jargon, Christoph is the only one who can still say it in plain words, and that sentence is the next game. You choose the order, the clock runs towards 9:00, and every place gets its colours back once its game is won. Figures, places, music and sounds were made for this game, and it uses no library.

- `quest.js` is the story: who stands where and says what, which game starts where, the clock, the friends and the twelve trophies (`CUPS`).
- **The `real` line of a trophy is a true line from Christoph's life. Everything else in the game is made up. Keep it that way.**
- The games are `chickens.js`, `plane.js`, `pages.js` (the plan with 600 pages), `price.js` ("Too expensive!"), `dodge.js` and `king.js` (the Phish King). `games.js` lists all six for "Just the games".
- `map.js` holds the island: the five places, what stands where and where one can walk. `world.js` draws it, with fog, light and camera, and moves everybody around things.
- `hero.js` is Christoph: running, throwing, catching, rolling. `foes.js` are the goblins, their letters and everything the ball can hit.
- `core.js` has the windows with text, the signs and the trophies. `page.js` is the handheld around it: buttons, keyboard, menus, pause and the loop that draws.
- The drawings are picture sheets in `art/`. `atlas.js` says which figure is where on them, and `art.js` loads and draws them.
- `sound.js` makes the music and the sounds, without sound files. `early.js` remembers a press on Start until everything has loaded.
- `quest/#chickens`, `#plane`, `#road`, `#duel`, `#dodge` and `#king` start a single game.
- Trophies (`ck4-cups`), best scores (`ck5-best`), the best time (`ck5-time`) and "Sound off" (`ck2-muted`) stay in the browser's `localStorage`. Nothing is sent anywhere.
- The pictures and the film in `img/quest/` come from the game itself.

## Security

- `index.html`, `quest/index.html`, `grapheneos/index.html` and the goal planner each carry a Content-Security-Policy in a `<meta>` tag. It blocks inline scripts, scripts and requests to other servers, and forms. The home page may only frame `www.youtube-nocookie.com` and play videos from this site. The game may only use its own scripts, styles, pictures and fonts. The planner's policy is written by its build.
- Something new that needs another server, a form or an inline script has to be allowed in that page's policy first, or the browser blocks it. Put scripts in `main.js`, not in the HTML.
- `.well-known/security.txt` says where to report a problem (RFC 9116). Move its `Expires` date forward once a year.
- `robots.txt` lets people, search engines and link previews in, and asks AI agents and AI training crawlers to stay out. It is a request; Cloudflare does the blocking and puts its own part in front of the file.
- Link apps to their official site or their F-Droid page, and check now and then that the links still lead there.

Domain: kopkascanvas.com (registered at Porkbun, DNS at Cloudflare, which also stands in front of the site and turns AI agents away; `CNAME` file is for GitHub Pages).

Copyright: © 2026 Christoph Kopka, all rights reserved. Exceptions: `goal-planner/` is under the MIT license, the fonts are under the SIL Open Font License.

Hosting: GitHub Pages from `main`. Pushing to `main` publishes the site.
