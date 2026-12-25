# kopkascanvas.com

Christoph Kopka's portfolio. The page opens with the CK-1 Pocket Lab, a handheld with five short minigames, one per big chapter of his life, plus a video channel that plays his talks right on the handheld's screen. Scrolling down shows the same story as a normal portfolio (Work, On stage, Life), so nobody has to play.

- Plain static files, no build step, no cookies or tracking. Open `index.html` to preview (or run `python3 -m http.server` in this folder).
- `index.html` holds all content. `style.css` is the design, `main.js` adds the sky, scroll reveals, the video player and the game.
- **The game** lives in `main.js`: a title menu (Story mode, Videos, About me), an island map and five minigames in `GAMES`:
  - `homestead` (Canada: garden, woodpile, fishing), `parcels` (SAP postal: sort parcels), `flight` (SAP public cloud: fly to four markets), `dodge` (Team Austria dodgeball), `boss` (Microsoft Security: a small bullet-hell boss, unlocks after two islands).
  - Each game has its card text (story, how to play, the real result) and points at the portfolio with `pic` (a photo id like `#p-upu`), `read` (the section "Read more" scrolls to) and `vids` (YouTube ids).
  - Best stars are kept in `localStorage` (`ck1-best`), nothing else is stored.
- **Videos have one source.** Every `a.vid[data-yt]` on the page (optional `data-start` in seconds, `data-vertical` for Shorts) shows up in the game's video channel, with its `.cap` title and its poster. On the page they play in a youtube-nocookie player only after a click.
- Video posters are self-hosted in `img/posters/` (drawn with the site's pixel kit) or photos in `img/photos/`, so no request goes to YouTube before a click.
- Fonts are self-hosted in `fonts/` (Inter, Bricolage Grotesque, Press Start 2P, all SIL Open Font License), so no request goes to Google.
- `grapheneos/index.html` is the page from the GrapheneOS video (kopkascanvas.com/grapheneos). It is self-contained (no `style.css`, no JS) and has a light look matched to the stills from the video, with a few Astral accents: purples, sparkles and Young Serif lead-ins (SIL Open Font License, in `fonts/`). Headlines use the site's Bricolage Grotesque. Its images are in `img/grapheneos/`.
- `goal-planner/` is a goal planner for 2027 (kopkascanvas.com/goal-planner), one self-contained page with no server part. Goals are kept in the visitor's `localStorage` and nowhere else, and `sw.js` makes the page work offline.
  - Don't edit `goal-planner/index.html` by hand. Change the files in `src/` and run `node goal-planner/src/build.mjs`. It puts everything into one file and writes the hash of the script into the Content-Security-Policy, so the browser runs this script and no other, and blocks requests to other servers.
  - `src/core.js` is the logic without any access to the page: dates, planning, AI plan import, backup, calendar file. Tests: `node --test goal-planner/test/`.
  - It works like an app: one box of ice shows one step at a time. `src/ui.js` holds the screens (every entry in `SC` has its text, its buttons and what the penguin does there), `src/app.css` is the design.
  - The world behind the box: `src/stage.js` places the box, moves the camera and runs the scenes, `src/land.js` is the ice landscape on squared paper, `src/scarf.js` the scarf at the edge, `src/scenes.js` what the penguin does, `src/ice.js` the things he uses and `src/penguin.js` the penguin himself. Everything is drawn in code.
  - `skill/SKILL.md` lets an AI ask the questions that turn a wish into a concrete goal. The page contains the same text and packs it into the ZIP that people download. The build also writes `skill/goal-planner-skill.zip`, so after a change just build the page again.
  - Fonts are Special Gothic Expanded One and Onest (SIL Open Font License, see `src/fonts/`).
- `cv/Christoph-Kopka-CV.pdf` is the public CV (no phone number). `img/og.jpg` is the link preview image.
- All pixel art is original and drawn in code; sprite strings are in `main.js`.

Domain: kopkascanvas.com (registered at Porkbun, DNS managed at Hostinger; `CNAME` file is for GitHub Pages).

Hosting: GitHub Pages from `main`. Pushing to `main` publishes the site.
