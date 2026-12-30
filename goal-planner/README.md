# Goal Planner

A free, open-source goal planner that runs in your browser: https://kopkascanvas.com/goal-planner/

You collect ideas in a 9x9 grid, choose one main goal for three months or until a day you set, give it a time in your week (morning, midday or evening, with suggestions from the words of your goals), tick it off like a to-do list and look back at what really happened.

- **Private:** no account, no server part, no tracking. Your goals are kept in the browser's `localStorage` on your device and nowhere else.
- **Offline:** install it from the website, or download [`index.html`](index.html) and open the file in any browser. Everything is in that one file.
- **Yours:** save a backup file, with a password if you like, and open it on another device. There is also a calendar file, with reminders if you want them, and the week and the grid can be printed.
- **Works on paper:** the empty grid is also a PDF, for [A4](paper/empty-grid-2027-a4.pdf) and for [US Letter](paper/empty-grid-2027-us-letter.pdf). Page 1 suggests eight areas, page 2 leaves them blank.
- **AI is optional:** there is none in the app. [`skill/goal-planner-skill.zip`](skill/goal-planner-skill.zip) is a skill for AI apps that prepares your plan: it asks the questions which turn a wish into a concrete goal, shows how to put the planner on your phone, and ends with one export for “Bring in a plan” on the first page. You answer and decide.

## Changing something

Don't edit `index.html` by hand. Change the files in `src/`, then build and test from the root of the repository:

```
node goal-planner/src/build.mjs
node --test goal-planner/test/
```

The build puts everything into one file and writes the hash of the script into the Content-Security-Policy, so the browser runs this script and no other, and blocks requests to other servers. It also packs `skill/SKILL.md` into the ZIP.

- `src/core.js` is the logic without any access to the page: dates, planning, AI plan import, backup, calendar file. The tests are for this part.
- `src/ui.js` holds the screens. The app shows one step at a time, and every entry in `SC` has its text, its buttons and what the penguin does there. On the website the first page also has the downloads (`FILES`), and kopkascanvas.com/free leads there. Somebody who already has a plan gets them on a page of their own (`#free`). `src/app.css` is the design.
- `src/stage.js` places the box, moves the camera and runs the scenes. `src/land.js` is the ice landscape on squared paper, `src/scarf.js` the scarf at the edge, `src/scenes.js` what the penguin does, `src/ice.js` the things he uses and `src/penguin.js` the penguin himself. Everything is drawn in code.
- `sw.js` makes the page work without a connection.

## License

MIT, see [`LICENSE`](LICENSE). It covers this folder, not the rest of the website. The fonts Special Gothic Expanded One and Onest are under the SIL Open Font License, see `src/fonts/`.
