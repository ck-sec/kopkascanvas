# kopkascanvas.com

Christoph Kopka's portfolio. The page opens with the CK-1 Pocket Lab, a handheld with five short minigames, one per big chapter of his life, plus a video channel that plays his talks right on the handheld's screen. Below it comes a normal portfolio, so nobody has to play: a profile card, highlights, Work and On stage first, then his own projects, YouTube videos and Life.

- Plain static files, no build step, no cookies or tracking. Open `index.html` to preview (or run `python3 -m http.server` in this folder).
- `index.html` holds all content. `style.css` is the design, `main.js` adds the sky, scroll reveals, the video player and the game.
- **The game** lives in `main.js`: a title menu (Story mode, Videos, About me), an island map and five minigames in `GAMES`:
  - `homestead` (Canada: garden, woodpile, fishing), `parcels` (SAP postal: sort parcels), `flight` (SAP public cloud: fly to four markets), `dodge` (Team Austria dodgeball), `boss` (Microsoft Security: a small bullet-hell boss, unlocks after two islands).
  - Each game has its card text (story, how to play, the real result) and points at the portfolio with `pic` (a photo id like `#p-upu`), `read` (the section "Read more" scrolls to) and `vids` (YouTube ids).
  - Best stars are kept in `localStorage` (`ck1-best`), nothing else is stored.
- **Projects** are the `article.proj` cards in `#projects`. Each one shows the real site in a small window (`img/projects/`, WebP in 1200 x 750 and 720 x 450), and its `a.go.to` link covers the whole card. `feature` makes a card wide, `row` makes it a slim line without a picture.
- **YouTube videos** are in `#videos`, newest first. The newest one is the big card (`vid big`), and its poster is the video's own thumbnail.
- **Videos have one source.** Every `a.vid[data-yt]` on the page (optional `data-start` in seconds, `data-vertical` for Shorts) shows up in the game's video channel, with its `.cap` title and its poster. On the page they play in a youtube-nocookie player only after a click.
- Video posters are self-hosted in `img/posters/` (drawn with the site's pixel kit, or the thumbnail of a YouTube video) or photos in `img/photos/`, so no request goes to YouTube before a click.
- Fonts are self-hosted in `fonts/` (Inter, Bricolage Grotesque, Press Start 2P, all SIL Open Font License), so no request goes to Google.
- `grapheneos/index.html` is the page from the GrapheneOS video (kopkascanvas.com/grapheneos). It is self-contained (no `style.css`, no JS) and has a light look matched to the stills from the video, with a few Astral accents: purples, sparkles and Young Serif lead-ins (SIL Open Font License, in `fonts/`). Headlines use the site's Bricolage Grotesque. Its images are in `img/grapheneos/`.
- `goal-planner/` is a goal planner that works offline (kopkascanvas.com/goal-planner), one self-contained page with no server part. `goal-planner/README.md` says how it is built. It is open source under the MIT license, which covers that folder only.
- **Site icon:** `favicon.ico` (16, 32, 48), `icons/` (192, 512 and one for round Android icons), `apple-touch-icon.png` for iPhones, and `site.webmanifest`, which gives phones the name and picture for the home screen.
- `cv/Christoph-Kopka-CV.pdf` is the public CV (no phone number). `img/og.jpg` is the link preview image.
- All pixel art is original and drawn in code; sprite strings are in `main.js`.

## Security

- `index.html`, `grapheneos/index.html` and the goal planner each carry a Content-Security-Policy in a `<meta>` tag. It blocks inline scripts, scripts and requests to other servers, and forms. The home page may only frame `www.youtube-nocookie.com`. The planner's policy is written by its build.
- Something new that needs another server, a form or an inline script has to be allowed in that page's policy first, or the browser blocks it. Put scripts in `main.js`, not in the HTML.
- `.well-known/security.txt` says where to report a problem (RFC 9116). Move its `Expires` date forward once a year.
- Link apps to their official site or their F-Droid page, and check now and then that the links still lead there.

Domain: kopkascanvas.com (registered at Porkbun, DNS managed at Hostinger; `CNAME` file is for GitHub Pages).

Hosting: GitHub Pages from `main`. Pushing to `main` publishes the site.
