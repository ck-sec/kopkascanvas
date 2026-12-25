/* Everything on the screen: one box that shows one step at a time. The logic is in core.js, the world behind the box in stage.js.
   A screen is an entry in SC with its text, its buttons and what the penguin does there. go("name") shows it, draw() paints it again. */
(() => {
/* Opened without https, the browser would neither work offline nor see the goals saved in the safe version. So everyone goes there. */
if (location.protocol === "http:" && location.hostname === "kopkascanvas.com") location.replace("https:" + location.href.slice(5));
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], root = document.documentElement;
/* The eight areas use the seven lane colours and ink. First the ground, then the text on it, then the wool. */
const COL = [["#4d92df", "#14284b"], ["#27804a", "#fff"], ["#fe7400", "#14284b"], ["#ffce00", "#14284b"], ["#fff", "#14284b"], ["#ff6ea3", "#14284b"], ["#2d4bd7", "#fff"], ["#14284b", "#fff"]];
const WOOL = ["#4d92df", "#319156", "#fe7400", "#ffce00", "#ffffff", "#ff6ea3", "#2d4bd7", "#14284b"];
const tint = i => `--c:${COL[i][0]};--t:${COL[i][1]}`, pale = i => i === 4 ? " w" : "";
const LONG = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.8 4.6 4.7L19 7"/></svg>';
const PLUS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4.4" stroke-linecap="round" aria-hidden="true"><path d="M12 4.5v15M4.5 12h15"/></svg>';
const chev = d => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d < 0 ? "m14.5 5.5-6.5 6.5 6.5 6.5" : "m9.5 5.5 6.5 6.5-6.5 6.5"}"/></svg>`;
const HEAD = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M5 22a15 15 0 0 1 30 0v7H5Z" fill="#2d4bd7"/><path d="M3 27h34v7a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3Z" fill="#e5232a"/><circle cx="17" cy="19" r="4.2" fill="#fff"/><circle cx="28.5" cy="19" r="3.4" fill="#fff"/><circle cx="18" cy="19.4" r="2" fill="#14284b"/><circle cx="29" cy="19.4" r="1.8" fill="#14284b"/><path d="m20 25 5.5-3 5.5 3-5.5 2.4Z" fill="#fe7400"/></svg>';
/* A thing from ice.js as a small picture. The drawing is put in by pics(), because only then its size is known. */
const pic = (n, w = 56, h = 56, c = "") => `<svg class="pic" data-pic="${n}" data-c="${c}" width="${w}" height="${h}" aria-hidden="true"></svg>`, VIEW = {};
const pics = (at = document) => at.querySelectorAll("svg[data-pic]:empty").forEach(s => { const n = s.dataset.pic; s.innerHTML = Ice.svg(n, s.dataset.c || undefined); try { if (!VIEW[n]) { const b = s.getBBox(); if (b.width) VIEW[n] = [b.x - 5, b.y - 5, b.width + 10, b.height + 10].map(v => v.toFixed(1)).join(" "); } if (VIEW[n]) s.setAttribute("viewBox", VIEW[n]); } catch { /* not on the screen */ } });

/* A new plan made from Friday on is for the next week. Once there is something in this week, this week opens. */
const openAt = () => { const w = weekStart(now()); return S.blocks.some(b => b.date >= w && b.date < add(w, 7)) ? w : weekStart(add(now(), S.sun ? 2 : 3)); };
const V = { at: "hello", area: 0, ws: openAt(), back: reviewDue() || weekStart(now()), plat: "", ret: "", setup: false, wk: "" };
const standalone = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true, saved = location.protocol === "file:";
const platform = () => { const u = navigator.userAgent; return /iPhone|iPad|iPod/.test(u) || (/Macintosh/.test(u) && navigator.maxTouchPoints > 1) ? "iphone" : /Android/.test(u) ? "android" : "computer"; };
const touch = () => matchMedia("(pointer: coarse)").matches, side = () => Stage.geo.big, roomy = () => side() && !Stage.geo.low;
const day = (d, o = { day: "numeric", month: "long" }) => fmt(d, o), hm = t => clock(t).replace(/^0(\d)/, "$1");
/* A name for every area, with a question that gets people started. A tile keeps its suggestion while others are typed.
   Only when somebody took that very name does it get another one. */
const ASK = { Health: ["What would do your body good?", "run a half marathon"], Languages: ["What would you like to say?", "learn Korean"], Work: ["What do you want to get better at?", "give one talk"], Money: ["What should your money do for you?", "save for a trip"],
  People: ["Who do you want to see more of?", "call an old friend"], Home: ["What would make home nicer?", "sort one drawer"], Fun: ["What would you do just for fun?", "learn to juggle"], Mind: ["What helps you think clearly?", "read twelve books"] };
const IDEAS = Object.keys(ASK), MORE = ["Learning", "Family", "Body", "Projects", "Travel", "Calm", "Music", "Garden"];
const idea = i => { const used = S.areas.map(a => bare(a.name)), taken = j => used.includes(bare(IDEAS[j])); return taken(i) ? MORE.filter(x => !used.includes(bare(x)))[S.areas.slice(0, i).filter((a, j) => !a.name && taken(j)).length] : IDEAS[i]; };
const areaName = i => S.areas[i].name.trim() || idea(i), ask = i => ASK[IDEAS.find(k => bare(k) === bare(areaName(i)))] || ["What do you want to do here?", "one small thing"];
const wishes = () => S.areas.flatMap((a, i) => a.steps.filter(t => t.trim()).map(() => WOOL[i])), colourOf = g => g && g.sq ? WOOL[+g.sq[0]] : g && S.areas.findIndex(a => a.name && bare(a.name) === bare(g.area)) >= 0 ? WOOL[S.areas.findIndex(a => a.name && bare(a.name) === bare(g.area))] : "";
const wool = b => isMain(b) ? RED : colourOf(goal(b.goal)) || WOOL[dow(b.date)];
let installEvt = null;

/* ---------- what the studies say ---------- */
const SRC = {
  ohtani: ["nippon.com", "https://nippon.com/en/japan-topics/g01204"], plan6: ["Dalton and Spiller, 2012", "https://www.eurekalert.org/news-releases/749027"],
  huberman: ["Huberman Lab goals toolkit", "https://www.hubermanlab.com/newsletter/toolkit-for-setting-achieving-goals"], done: ["Masicampo and Baumeister, 2011", "https://pubmed.ncbi.nlm.nih.gov/21688924/"],
  ifthen: ["Gollwitzer and Sheeran, 2006", "https://cancercontrol.cancer.gov/brp/research/constructs/implementation-intentions"], habit: ["University College London, 2009", "https://www.ucl.ac.uk/news/2009/aug/how-long-does-it-take-form-habit"],
  progress: ["American Psychological Association, 2015", "https://www.apa.org/news/press/releases/2015/10/progress-goals"], conflict: ["Frontiers in Psychology, 2017", "https://www.frontiersin.org/articles/10.3389/fpsyg.2017.02011"],
  skips: ["UCLA Anderson Review", "https://anderson-review.ucla.edu/emergency-reserves/"], start: ["Oscarsson and colleagues, 2020", "https://pmc.ncbi.nlm.nih.gov/articles/PMC7725288"]
};
const src = k => `<a href="${SRC[k][1]}" target="_blank" rel="noopener">${SRC[k][0]}</a>`;
const know = (a, b, c) => `<dl class="know"><div><dt>What many people do</dt><dd>${a}</dd></div><div><dt>What we know</dt><dd>${b}</dd></div><div><dt>What the planner does</dt><dd>${c}</dd></div></dl>`;
const WHY = {
  collect: ["Why a grid?", () => know("They write a long list, and most of it stays vague.", `This step rests on an example, not on a study. Shohei Ohtani filled out a grid like this in his first year of high school, when he wanted to become a top draft pick in baseball (${src("ohtani")}).`, "It gives every wish an area and makes you break it into small steps. You fill it in yourself, because only you know what you want.")],
  choose: ["Why only one?", () => know("They start everything in January and plan each goal in detail.", `In an experiment, detailed planning helped people who had one goal. With six goals it didn’t help anymore, and a second study found something similar (${src("plan6")}). Andrew Huberman suggests one priority goal for about twelve weeks (${src("huberman")}).`, "It holds one main goal at a time, for three months. Then it asks you to choose again.")],
  aim: ["Where does the AI come in?", () => know("They let a chatbot write the whole plan.", "A plan only helps if it’s about something you really want, and no AI can know that for you.", "You fill in the grid and choose the goal yourself. After that, an AI can ask you questions until the goal is something you can put into a week. The planner itself has no AI, and it sends nothing.")],
  times: ["Why put it in the calendar?", () => know("They keep their goals in their head and hope there will be time.", `People used to think an open goal only lets go of you once it’s finished. In newer experiments a specific plan was enough, and the goal stopped getting in the way (${src("done")}). Goals also compete: they often want the same time, energy or money, and that usually goes along with worse results (${src("conflict")}).`, "First it asks what’s fixed anyway. Then your goal gets a time that’s really free, and you see it when two things want the same hour.")],
  cue: ["Why “if” and “then”?", () => know("They plan to do it “more often” or “when there’s time”.", `Plans in the form “if this happens, then I do that” had a medium to large effect across 94 tests (${src("ifthen")}).`, "It ties your goal to something that happens anyway.")],
  miss: ["What if I miss a day?", () => know("They miss one day and drop the whole goal.", `In a London study on habits, one missed day made no real difference, and it took 66 days on average until something felt automatic (${src("habit")}). In a study with step counters, people with a hard goal and a few allowed skips did better than people with an easy goal or a strict one (${src("skips")}).`, "There is no score and no streak. A missed day changes nothing, you just go on.")],
  back: ["Why look back every week?", () => know("They take stock once, in December.", `Across 138 studies with almost 20,000 people, those who checked their progress were more likely to reach their goals, especially when they wrote it down (${src("progress")}). Most of these studies were about health goals.`, "It keeps a calendar of what you really did. You can also skip all planning and use only this step.")],
  skill: ["Where do I add the skill file?", () => `<p><b>Claude:</b> open Plugins in the sidebar, then Add and “Upload plugin”. In some versions it’s Customize, then Skills. “Create and edit files” has to be on in Settings, under Capabilities (<a href="https://support.claude.com/en/articles/12512180-use-skills-in-claude" target="_blank" rel="noopener">Claude’s help page</a>).</p><p><b>ChatGPT Business, Enterprise and Edu:</b> open Skills, then Add and “Upload from your computer” (<a href="https://help.openai.com/en/articles/20001066-skills-in-chatgpt" target="_blank" rel="noopener">ChatGPT’s help page</a>).</p><p><b>Other apps:</b> look for “Skills” in the settings. The ZIP file holds one text, SKILL.md. You can open it and read what your AI gets told.</p><p class="small">Checked in December 2026. These menus move from time to time.</p>`]
};

/* ---------- small pieces ---------- */
const at = p => p < 4 ? p : p - 1; // position 0 to 8 in a 3x3 square, without the middle
const nine = f => Array.from({ length: 9 }, (_, p) => f(p)).join("");
const cell = (a, i, hint) => `<label class="cell${i < 0 ? " mid" : ""}"${hint === 1 ? ` style="${tint(a)}"` : ""}><textarea rows="1" maxlength="${i < 0 ? 80 : 160}" data-in="cell" data-n="${a}" data-i="${i}" aria-label="${i < 0 ? "Name of area " + (a + 1) : esc(areaName(a)) + ", square " + (i + 1)}" placeholder="${i < 0 ? (S.areas[a].name ? "" : idea(a)) : esc(hint || "")}" enterkeyhint="next" autocomplete="off">${esc(i < 0 ? S.areas[a].name : S.areas[a].steps[i])}</textarea></label>`;
const back = (k, n) => `<button class="btn back" data-a="go" data-k="${k}"${n === undefined ? "" : ` data-n="${n}"`} data-d="-1">${chev(-1)}<span class="${roomy() ? "" : "sr"}">Back</span></button>`;
const next = (text, k, n) => `<span class="sp"></span><button class="btn go" data-a="${k ? "go" : "next"}"${k ? ` data-k="${k}"` : ""}${n === undefined ? "" : ` data-n="${n}"`} data-d="1">${text}${chev(1)}</button>`;
const weekBar = (k, ws) => { const c = weekStart(now()), n = ws === c ? "This week" : ws === add(c, 7) ? "Next week" : ws === add(c, -7) ? "Last week" : ""; return `<div class="weekbar"><button class="btn icon" data-a="wk" data-k="${k}" data-n="-7" aria-label="Previous week">${chev(-1)}</button><div><b>${n || `<button data-a="wk" data-k="${k}" data-n="0" style="text-decoration:underline">Back to today</button>`}</b><br>${weekName(ws)}</div><button class="btn icon" data-a="wk" data-k="${k}" data-n="7" aria-label="Next week">${chev(1)}</button></div>`; };
const tickBtn = b => `<button class="tick" role="checkbox" aria-checked="${b.done}" data-a="tick" data-id="${b.id}" aria-label="Done: ${esc(b.title)}, ${LONG[dow(b.date)]}"><i>${CHECK}</i></button>`;
/* On phones the week is its own title. */
const weekTop = (h, k, ws) => { if (side()) return `<div class="top"><h1>${h}</h1>${weekBar(k, ws)}</div>`; const c = weekStart(now()), n = ws === c ? "This week" : ws === add(c, 7) ? "Next week" : ws === add(c, -7) ? "Last week" : "", b = (v, l) => `<button class="btn icon" data-a="wk" data-k="${k}" data-n="${v}" aria-label="${l}">${chev(v)}</button>`; return `<div class="weekbar solo">${b(-7, "Previous week")}<div><h1>${n || weekName(ws)}</h1>${n ? weekName(ws) : `<button data-a="wk" data-k="${k}" data-n="0" style="text-decoration:underline">Back to today</button>`}</div>${b(7, "Next week")}</div>`; };
const span = x => x.len ? `<i class="len" style="left:${x.len[0]}px;width:${x.len[1]}px"></i>` : ""; // from when to when, under the tag
const tag = x => { const css = [x.x === undefined ? "" : `left:${x.x}px;top:${x.y}px;width:${x.w}px`, x.room ? `width:${x.room}px` : "", x.k === undefined ? "" : "--k:" + x.k].filter(Boolean).join(";"), pos = (x.x === undefined ? "" : " at") + (x.slim ? " slim" : "") + (x.k === undefined ? "" : " drop") + (css ? `" style="${css}` : ""); return x.kind === "fixed" ? `<div class="tag fix${pos}"><button class="name" data-a="fixed" data-id="${x.id}"><b dir="auto">${esc(x.title)}</b>${x.tight ? "" : `<span>${hm(x.time)}</span>`}</button>${span(x)}</div>`
  : `<div class="tag${x.main ? " main" : ""}${pos}" data-id="${x.id}">${x.date <= now() && !x.flat ? tickBtn(x) : ""}<button class="name" data-a="block" data-id="${x.id}">${x.date <= now() && x.flat ? `<i class="bit${x.done ? " on" : ""}">${CHECK}</i><span class="sr">${x.done ? "Done" : "Not done"}: </span>` : ""}<b dir="auto">${esc(x.title)}</b>${x.time && !x.tight ? `<span>${hm(x.time)}</span>` : ""}</button>${span(x)}</div>`; };
/* On wide screens the lanes are a time axis: every tag sits where its hour is, and tags that would overlap get a second row. */
let pen2d; const textWidth = (t, font = "700 15px Text, sans-serif") => { pen2d = pen2d || document.createElement("canvas").getContext("2d"); pen2d.font = font; return pen2d.measureText(t).width; };
/* On phones every lane is one row, and the fullest ones get another row as long as there is room for it. In a row that is
   too full the tags get a little smaller, then the times go, then the longest names get shorter, the main goal last. */
function lineUp(rows, w, tall) {
  const lane = Math.max(35, Math.min(46, Math.floor(tall / 7) - 4)), SIZE = [["700 14.5px Text, sans-serif", 19], ["700 14px Text, sans-serif", 12]];
  const own = (x, time, slim) => { const [font, air] = SIZE[slim]; return Math.ceil(textWidth(x.title, font) + air + (x.kind === "block" && x.date <= now() ? 21 : 0) + (time && x.time ? textWidth(hm(x.time), font) + 5 : 0)); };
  const sum = (row, time, slim) => row.reduce((s, x) => s + own(x, time, slim) + 4, -4), fit = row => [[1, 0], [1, 1], [0, 0], [0, 1]].find(o => sum(row, ...o) <= w);
  const split = row => { const out = [[]]; row.forEach(x => { const l = out[out.length - 1]; if (l.length && sum([...l, x], 0, 1) > w) out.push([x]); else l.push(x); }); return out; };
  const over = row => row.length > 3 ? 1e4 : row.length && !fit(row) ? sum(row, 0, 1) - w : 0; let spare = Math.floor((tall - 7 * 51) / 38);
  const more = rows.map((r, i) => [over(r), i]).filter(o => o[0] > 0).sort((a, b) => b[0] - a[0]).filter(([o, i]) => { const n = split(rows[i]).length - 1; if (o < 1e4 && n > spare) return false; spare -= n; return true; }).map(o => o[1]);
  const cut = row => { let left = w - 4 * (row.length - 1); const main = row.find(x => x.main), rest = row.filter(x => x !== main).sort((a, b) => own(a, 0, 1) - own(b, 0, 1)), l = main && left - own(main, 0, 1) >= 46 * rest.length ? [main, ...rest] : [...row].sort((a, b) => own(a, 0, 1) - own(b, 0, 1)); l.forEach((x, j) => { x.room = Math.floor(Math.min(own(x, 0, 1), l[0] === main && !j ? 1e4 : left / (l.length - j))); left -= x.room; }); };
  return { css: `--lane:${lane}px;--g:${lane < 46 ? 4 : 5}px`, cls: rows.map((row, i) => { const wrap = more.includes(i); let air = w; (wrap ? split(row) : [row]).forEach(l => { const o = fit(l), [time, slim] = o || [0, 1]; l.forEach(x => { x.flat = true; x.tight = !time; x.slim = !!slim; }); if (!o) cut(l); air = w - (o ? sum(l, ...o) : w); }); return (wrap ? " two" : "") + (row.length && (wrap || air < 28) ? "" : " now"); }) };
}
function axis(rows, w, tall) {
  const all = rows.flat().filter(x => x.time), a = Math.min(6, ...all.map(x => Math.floor(mins(x.time) / 60))), b = Math.max(22, ...all.map(x => Math.min(24, Math.ceil((mins(x.time) + x.min) / 60)))), px = m => (Math.min(m / 60, b) - a) / (b - a) * w, endOf = x => px(mins(x.time) + x.min) + 8;
  const put = row => { const ends = []; row.forEach(x => { let r = ends.findIndex(e => e + 5 <= x.x); if (r < 0) r = ends.length; ends[r] = x.x + x.w; x.r = r; }); return ends.length; };
  const high = rows.map(it => { const row = [...it].sort((p, q) => (p.time || "").localeCompare(q.time || "")); const size = x => { const own = Math.ceil(textWidth(x.title) + (x.time && !x.tight ? textWidth(hm(x.time)) + 6 : 0)) + 25 + (x.kind === "block" && x.date <= now() ? 28 : 0), long = x.time ? px(mins(x.time) + x.min) - px(mins(x.time)) - 4 : 0; x.w = Math.round(Math.min(w, Math.max(own, long))); x.x = Math.round(Math.min(w - x.w, x.time ? px(mins(x.time)) : 0)) + 8; }; row.forEach(size);
    let n = put(row); if (n > 1) { row.forEach((x, i) => { const y = row[i + 1]; if (y && x.time && y.x - 5 - x.w < 8 && x.x + x.w > y.x) { x.tight = true; size(x); } }); n = put(row); } if (n > 1) { // a name that is longer than its time moves to the left before the lane gets a second row, the bar below it stays at the real time
      const was = row.map(x => x.x); for (let i = row.length - 2; i >= 0; i--) { const x = row[i], y = row[i + 1], to = y.x - 5 - x.w; if (x.time && x.x > to && to >= 8 && to + x.w > endOf(x) - 9 && mins(x.time) + x.min <= mins(y.time)) x.x = to; }
      const m = put(row); if (m < n) n = m; else { row.forEach((x, i) => { x.x = was[i]; }); put(row); }
    }
    it.forEach(x => { if (x.time) x.len = [Math.round(px(mins(x.time))) + 8 - x.x, Math.max(6, Math.round(px(mins(x.time) + x.min) - px(mins(x.time))))]; }); return Math.max(1, n); });
  const all_ = high.reduce((s, n) => s + n, 0), full = tall > all_ * 43 + 7 * 17, u = full ? 43 : Math.max(innerHeight < 700 ? 26 : 31, Math.min(43, Math.floor((tall - 13 * 4) / all_))), air = full ? 11 : 4; high.forEach((n, i) => { high[i] = n * u + air; rows[i].forEach(x => { x.y = Math.round((air + 1) / 2 + x.r * u); }); }); // the rows get lower on laptops, so that all seven days fit
  return { css: `--u:${u}px;--g:${full ? 6 : 4}px`, high, hours: `<div class="hours" aria-hidden="true">${Array.from({ length: Math.floor((b - a) / 2) + 1 }, (_, i) => a + i * 2).filter(h => h < b).map(h => `<span style="left:${Math.round(px(h * 60)) + 8}px">${hm(pad(h) + ":00")}</span>`).join("")}</div>` };
}
const didRow = (b, sub) => `<li class="${isMain(b) ? "m" : ""}${b.done ? " is" : ""}" style="--c:${wool(b) === "#ffffff" ? "var(--frame)" : wool(b)}">${tickBtn({ ...b, title: titleOf(b) })}<button class="name" data-a="block" data-id="${b.id}"><b dir="auto">${esc(titleOf(b))}</b><span>${sub || [b.time && hm(b.time), dur(b.min)].filter(Boolean).join(", ")}</span></button></li>`;
const ticket = (g, sub = "", slim) => `<div class="ticket${slim ? " slim" : ""}"><b dir="auto">${esc(g.title)}</b>${sub ? `<span>${sub}</span>` : ""}</div>`;
const isWide = () => Stage.geo.side && innerWidth >= 900;

/* ---------- the screens ---------- */
const STEPS = ["Collect", "Choose", "Week", "Look back"];
const LENS = [10, 15, 20, 30, 45, 60], PRE = [["Work", [0, 1, 2, 3, 4], "09:00", 480], ["School", [0, 1, 2, 3, 4], "08:00", 360], ["Training", [1, 3], "18:00", 90], ["Family", [6], "12:00", 180]], CUES = ["the coffee is running", "I’ve brushed my teeth", "I sit on the train", "I get home", "dinner is over"];
const SC = {
  hello: { kind: "poster", scene: () => ["hello", { names: IDEAS }],
    html: () => `<h1>One goal at a time.</h1><p class="lede">${Stage.geo.low ? "Free, offline, and your goals stay on this device." : `Plan ${S.year} step by step. It’s free and open source, it works offline, and your goals stay on this device.`}</p>`,
    foot: () => `<button class="btn go" data-a="go" data-k="areas" data-d="1">Start${chev(1)}</button>${!standalone() && !saved && platform() === "iphone" ? `<button class="btn" data-a="go" data-k="install">Install it first</button>` : `<button class="btn bare" data-a="restore">I have a backup</button>`}` },

  areas: { step: 1, why: "collect", scene: () => ["scope", {}],
    html: () => `<h1>What do you want from ${S.year}?</h1><p class="lede">You fill this in yourself, without AI.${side() ? " Eight areas, and small steps for each one." : ""}</p>${tiles(true)}`,
    foot: () => `${hasData() ? "" : back("hello")}${roomy() ? `<button class="btn" data-a="leaf" data-k="grid">Do it on paper</button>` : ""}${next("Start with " + esc(areaName(0).slice(0, 14)), "area", 0)}` },

  area: { step: 1, why: "collect", scene: () => ["fish", { colour: WOOL[V.area], bucket: wishes(), bite: 0 }],
    html: () => { const a = V.area, first = S.areas[a].steps.some(t => t.trim()) ? -1 : 0; return `<div class="dots" role="group" aria-label="Areas">${S.areas.map((x, i) => `<button class="${x.steps.some(t => t.trim()) ? "has" : ""}${pale(i)}" style="${tint(i)}" data-a="go" data-k="area" data-n="${i}" aria-label="${esc(areaName(i))}"${i === a ? ' aria-current="true"' : ""}><i></i></button>`).join("")}</div>
<h1>${ask(a)[0]}</h1>${wishes().length < 3 ? `<p class="lede">${side() ? "Write down what comes to mind. " : ""}Empty squares are fine.</p>` : ""}<div class="block${pale(a)}" style="${tint(a)}">${nine(p => cell(a, p === 4 ? -1 : at(p), p !== 4 && at(p) === first ? ask(a)[1] : ""))}</div>`; },
    foot: () => `${V.area ? back("area", V.area - 1) : back("areas")}${V.area < 7 ? `<button class="btn" data-a="go" data-k="grid" data-d="1">I’m done</button>` : ""}${V.area < 7 ? next(roomy() ? "Next: " + esc(areaName(V.area + 1).slice(0, 16)) : "Next", "area", V.area + 1) : next("Show me everything", "grid")}`,
    focus: () => { const e = $$("#page .cell:not(.mid) textarea").find(x => !x.value); if (e) e.focus({ preventScroll: true }); } },

  grid: { step: 1, why: "collect", kind: "wide", scene: () => ["juggle", { n: Math.max(3, Math.min(7, wishes().length)), drop: 0 }],
    html: () => { const n = wishes().length; return `<h1>${n ? `${many(n, "idea")} for ${S.year}.` : "Nothing in here yet."}</h1><p class="lede">${n > 1 ? "Nobody can carry all of that at once, and you don’t have to." : n ? "You can add more whenever you like." : "Tap an area and write down one thing. That’s enough to go on."}</p>${isWide() ? `<div class="all">${nine(b => `<div class="block${b === 4 ? " home9" : pale(at(b))}" style="${b === 4 ? "" : tint(at(b))}">${nine(p => b === 4 ? (p === 4 ? `<div class="yr9">${S.year}</div>` : cell(at(p), -1, 1)) : cell(at(b), p === 4 ? -1 : at(p)))}</div>`)}</div>` : tiles()}`; },
    foot: () => `${back("area", 7)}<button class="btn" data-a="leaf" data-k="grid">Print</button>${next("Choose one", "choose")}` },

  choose: { step: 2, why: "choose", scene: () => { const m = mainGoal(); return m ? ["flag", { plant: 1, label: short(m.title) }] : ["juggle", { n: Math.max(3, Math.min(7, wishes().length)), drop: 1 }]; },
    html: () => {
      const m = mainGoal(), sq = squares(), of = (...k) => S.goals.filter(g => k.includes(g.status)), chip = g => { const q = sq.find(s => s.id === g.id); return `<button class="chip${q ? pale(q.a) : " plain"}" ${q ? `style="${tint(q.a)}"` : ""} data-a="goal" data-id="${g.id}">${esc(g.title)}${g.status === "paused" ? " (paused)" : ""}</button>`; }, group = (h, x) => x.length ? `<div class="group"><h3>${h}</h3><div class="chips">${x.join("")}</div></div>` : "";
      const wish = q => `<button class="chip${pale(q.a)}" style="${tint(q.a)}" data-a="${m ? "goal" : "pick"}" data-n="${q.a}" data-i="${q.i}">${esc((goal(q.id) || {}).title || q.text)}</button>`;
      if (m) return `<h1>This one comes first.</h1>${ticket(m, `Your main goal until ${day(m.until)}`)}${group("On the side", of("side").map(chip))}${group("Waiting. Tap one to swap.", [...of("later", "paused").map(chip), ...sq.filter(q => !q.id).map(wish)])}${group("Reached", of("done").map(chip))}<div class="row"><button class="btn little" data-a="goal" data-id="${m.id}">Edit the main goal</button><button class="btn little" data-a="goal">Add another goal</button></div>`;
      const rest = S.goals.filter(g => g.status !== "done" && !sq.some(q => q.id === g.id)), chips = [...sq.filter(q => (goal(q.id) || {}).status !== "done").map(wish), ...rest.map(g => `<button class="chip plain" data-a="pick" data-id="${g.id}">${esc(g.title)}</button>`)];
      return `<h1>Which one comes first?</h1><p class="lede">It gets the next three months, until ${day(phase(now()).until)}. The others wait for you.</p>${chips.length ? `<div class="chips">${chips.join("")}</div>` : ""}<form data-f="quick" class="addrow"><label class="sr" for="quick">Write a goal</label><input class="f-in" id="quick" maxlength="200" placeholder="${chips.length ? "Or write another one" : "For example: learn Korean"}" autocomplete="off" enterkeyhint="done"><button class="btn">Choose</button></form>${of("done").length ? group("Reached", of("done").map(chip)) : ""}`;
    },
    foot: () => `${back("grid")}${mainGoal() ? next("Make it concrete", "aim") : ""}` },

  aim: { step: 2, why: "aim", needs: "main", scene: () => ["robot", { ask: 1, write: 1 }],
    html: () => { const m = mainGoal(), months = Array.from({ length: 24 }, (_, i) => addMonths(S.year + "-01-01", i).slice(0, 7)); if (m.by && !months.includes(m.by)) months.unshift(m.by);
      return `${ticket(m, "", true)}<h1>What do you want to be able to do?</h1><label class="f"><span class="sr">What do you want to be able to do?</span><textarea class="f-in" data-in="main" data-k="measure" maxlength="400" rows="2" placeholder="For example: order food in Korean without switching to English">${esc(m.measure)}</textarea></label>
<label class="f by"><span>By when?</span><select class="f-in" data-in="main" data-k="by" style="max-width:280px"><option value="">No date yet</option>${months.map(x => `<option value="${x}"${x === m.by ? " selected" : ""}>${day(x + "-01", { month: "long", year: "numeric" })}</option>`).join("")}</select></label>
<div class="card">${pic("skill", 58, 76)}<div><p><b>Still vague?</b> Give your AI the skill file. ${side() ? "It asks you questions, you answer and decide." : "It asks, you decide."}</p><button class="btn little" data-a="go" data-k="ai">Skill file for your AI</button></div></div>`; },
    foot: () => `${back("choose")}${next("Next", "fixed")}`, focus: () => { const e = $("#page textarea"); if (e && !e.value) e.focus({ preventScroll: true }); } },

  fixed: { step: 3, why: "times", scene: () => ["chest", {}],
    html: () => { const used = S.fixed.map(f => bare(f.title)); return `<h1>What’s already fixed?</h1><p class="lede">Things that happen every week anyway. Your goal gets the time that’s left.</p>
${S.fixed.length ? `<ul class="fixes">${[...S.fixed].sort((a, b) => a.days[0] - b.days[0] || byTime(a, b)).map(f => `<li><button data-a="fixed" data-id="${f.id}">${pic("cube", 34, 30)}<span>${esc(f.title)}<small>${daysText(f.days)}, ${hm(f.time)} to ${hm(endTime(f))}</small></span></button></li>`).join("")}</ul>` : ""}
<div class="chips">${PRE.filter(p => !used.includes(bare(p[0]))).map(p => `<button class="chip plain" data-a="fixed" data-k="${p[0]}">+ ${p[0]}</button>`).join("")}<button class="chip plain" data-a="fixed">+ Something else</button></div>${side() || S.fixed.length < 4 ? miniWeek(null, true).replace("seven7", "seven7 opt") : ""}`; },
    foot: () => `${back(mainGoal() ? "aim" : "choose")}${next(S.fixed.length ? "Next" : "Nothing fixed", mainGoal() ? "when" : "week")}` },

  when: { step: 3, why: "times", needs: "main", scene: () => ["clock", { at: mainGoal().time || "07:30" }],
    html: () => { const m = mainGoal(), l = LENS.includes(m.min) ? LENS : [...LENS, m.min].sort((a, b) => a - b); return `${ticket(m, "", true)}<h1>When does it fit?</h1>
<div class="dayp" role="group" aria-label="Days">${dayOrder().map(i => `<button class="${pale(i).trim()}" style="${tint(i)}" data-a="wd" data-n="${i}" aria-pressed="${m.days.includes(i)}" aria-label="${LONG[i]}">${side() ? DAY[i] : DAY[i].slice(0, 2)}</button>`).join("")}</div>
<div class="timeline"><label><span class="sr">Time</span><input class="f-in" type="time" data-in="plan" data-k="time" value="${m.time}"></label><div class="lens" role="group" aria-label="How many minutes">${l.map(x => `<button data-a="len" data-n="${x}" aria-pressed="${x === m.min}" aria-label="${x} minutes">${x}${x === m.min ? " min" : ""}</button>`).join("")}</div></div>${miniWeek(m)}${fitHint(m)}`; },
    foot: () => { const m = mainGoal(); return `${back("fixed")}${next(m.days.length && m.time ? "Next" : "Skip for now", "cue")}`; } },

  cue: { step: 3, why: "cue", needs: "main", scene: () => ["mug", {}],
    html: () => { const m = mainGoal(); return `<h1>What do you do right before it?</h1><p class="lede">Tie it to something that happens anyway.</p>
<div class="say"><label>If<input class="f-in" data-in="main" data-k="if" maxlength="300" value="${esc(m.if)}" placeholder="the coffee is running" enterkeyhint="next" autocomplete="off"></label><label>then<input class="f-in" data-in="main" data-k="then" maxlength="300" value="${esc(m.then)}" placeholder="I do my flashcards" enterkeyhint="done" autocomplete="off"></label></div><div class="ideas"><p class="small">For example, if …</p><div class="chips">${CUES.filter(c => c !== m.if).slice(0, 5).map(c => `<button class="chip plain" data-a="cue" data-k="${esc(c)}">${c}</button>`).join("")}</div></div>`; },
    foot: () => { const m = mainGoal(); return `${back("when")}${next(m.if && m.then ? "Next" : "Skip for now", "week")}`; }, focus: () => { const e = $("#page input"); if (e && !e.value) e.focus({ preventScroll: true }); } },

  week: { step: 3, why: "times", kind: "wide", scene: () => ["stack", { blocks: pile(), push: 1 }],
    html: () => {
      const m = mainGoal(), ds = weekDays(V.ws), t = now(), wish = V.ws >= weekStart(t) ? ((S.reviews[weekKey(add(V.ws, -7))] || {}).change || "").trim() : "";
      const rows = ds.map(d => dayItems(d).map(x => ({ ...x, date: d }))); if (V.fresh) { let k = 0; rows.flat().forEach(x => { if (V.fresh.includes(x.id)) x.k = k++; }); }
      const high = Stage.layout("wide", 0).h, inner = Stage.geo.w - 2 * parseFloat(getComputedStyle($("#box")).paddingLeft) - 2 * parseFloat(getComputedStyle($("#page")).paddingLeft), ax = isWide() ? axis(rows, inner - 62 - 78, high - (innerHeight < 700 ? 187 : root.dataset.mid ? 227 : 285)) : null, line = ax ? null : lineUp(rows, inner - (side() ? 62 : 46) - 41, high - (side() ? 200 : V.setup ? 222 : 212));
      const hits = ds.flatMap(d => dayItems(d).filter(x => x.clash).map(x => ({ ...x, d }))).slice(0, 2);
      return `${V.setup && !side() ? `<h1>This is your week.</h1><p class="over">${weekName(V.ws)}</p>` : weekTop(V.setup ? "This is your week." : "Your week", "ws", V.ws)}${wish ? `<div class="card note"><div><p><b>You wanted to change:</b> ${esc(wish)}</p></div></div>` : ""}
<div><div class="hourrow">${ax ? ax.hours : ""}</div><div class="lanes" style="${(ax || line).css}">${ds.map((d, i) => {
        const k = dow(d), it = rows[i], has = m && it.some(x => x.goal === m.id), what = d < t ? "add something you did" : m && !has ? "add " + m.title : "add something";
        return `<div class="lane${pale(k)}" style="${tint(k)}"><p class="d">${DAY[k]}<small>${d === t ? "today" : +d.slice(8)}</small></p><div class="road${ax ? "" : " one" + (d === t ? line.cls[i] : line.cls[i].replace(" now", ""))}"${ax ? ` style="min-height:${ax.high[i]}px"` : ""}><button class="tap" data-a="tap" data-d="${d}" aria-label="${LONG[k]} ${day(d)}, ${esc(what)}"></button>${it.map(tag).join("") || `<span class="plus" aria-hidden="true">${d < t ? "Add what you did" : m ? esc(m.title) : "Add something"}</span>`}<span class="add" aria-hidden="true">${PLUS}</span>${d === t && (ax || line.cls[i].includes(" now")) ? `<span class="here"></span>` : ""}</div></div>`; }).join("")}</div></div>
${hits.map(x => { const f = x.kind === "block" ? freeAfter(x.d, x.min, x.id) : ""; return `<div class="card note"><div style="display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center;justify-content:space-between"><p style="flex:1 1 230px"><b>${LONG[dow(x.d)]}:</b> ${esc(x.title)} and ${esc(x.clash)} want the same time.</p>${f ? `<button class="btn go little" data-a="shift" data-id="${x.id}" data-k="${f}">Move it to ${hm(f)}</button>` : `<button class="btn little" data-a="${x.kind}" data-id="${x.id}">Change it</button>`}</div></div>`; }).join("")}`;
    },
    foot: () => { const ds = weekDays(V.ws), n = canPlace(V.ws), prev = !S.blocks.some(b => ds.includes(b.date)) && S.blocks.some(b => !b.extra && weekDays(add(V.ws, -7)).includes(b.date)), b = (a, t, s) => `<button class="btn" data-a="${a}">${side() ? t : s}</button>`, more = `${n ? b("fillweek", "Fill in my usual days", "Usual days") : prev ? b("copyweek", "Copy last week", "Copy last") : ""}${side() || !n && !prev ? b("fixed", "Fixed times", "Fixed times") : ""}`;
      return V.setup ? `${back(mainGoal() ? "cue" : "fixed")}${roomy() ? more : ""}${next("Looks good", "ready")}` : `${more}${side() ? `<button class="btn" data-a="leaf" data-k="week">Print</button>` + b("ics", "Calendar file") : ""}${next(mainGoal() ? "Done" : "Choose a goal", mainGoal() ? "today" : "choose")}`; },
    after: () => { const h = $(".here"); if (h) { const p = Penguin(h, { size: 34 }); p.draw({ dir: -1 }); p.svg.style.transform = `translate(${15 - p.x}px, ${36 - p.y}px)`; } } },

  ready: { step: 3, why: "miss", needs: "main", scene: () => ["phone", {}],
    html: () => { const m = mainGoal(); return `<h1>That’s your plan.</h1><div class="ticket"><b dir="auto">${esc(m.title)}</b><span>${[whenText(m), `until ${day(m.until)}`].filter(Boolean).join(" · ")}</span>${m.if && m.then ? `<span>If ${esc(m.if)}, then ${esc(m.then)}.</span>` : ""}</div>
<p class="lede">It exists only on this device, so do these two things now:</p><div class="menu">${standalone() ? "" : menu("install", "phone", `Put it on your ${platform() === "computer" ? "computer" : "phone"}`, "Works without internet")}${menu("backup", "chest", "Save a backup", S.saved ? "Last one: " + day(S.saved) : "One file, only for you")}</div>`; },
    foot: () => `${back("week")}${next("Go to today", "today")}` },

  today: { why: "miss", scene: () => todayScene(),
    html: () => {
      const t = now(), m = mainGoal(), it = dayItems(t), bl = blocksOn(t), open = bl.filter(b => !b.done), y = add(t, -1), late = blocksOn(y).filter(b => !b.done), due = reviewDue(), n = todo(), nx = S.blocks.filter(b => b.date > t && !b.done).sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : byTime(a, b))[0], ds = weekDays(weekStart(t));
      const h = bl.length && !open.length ? "All done for today." : bl.length ? (open.length === 1 ? `${esc(titleOf(open[0]))}${open[0].time ? ", " + hm(open[0].time) : ""}` : `${many(open.length, "thing")} for today`) : "Nothing planned today.";
      return `<p class="over">${day(t, { weekday: "long", day: "numeric", month: "long" })}</p><h1 style="text-wrap:wrap"${h.length > 30 ? ' class="long"' : ""}>${h}</h1>
${n ? `<div class="card note"><div class="line"><p>${n[0]}</p><button class="btn go little" data-a="go" data-k="${n[1]}" data-d="1">${n[2]}</button></div></div>` : due ? `<div class="card note"><div class="line"><p><b>Time to look back</b> on ${due === weekStart(t) ? "this week" : "last week"}.${side() ? " Three questions, then you’re done." : ""}</p><button class="btn go little" data-a="lookback" data-k="${due}">Look back</button></div></div>` : ""}
${bl.length || late.length ? `<ul class="did">${bl.map(b => didRow(b)).join("")}${late.map(b => didRow(b, "Yesterday. Tick it if you did it, otherwise just go on.")).join("")}</ul>` : ""}
${it.some(x => x.kind === "fixed") && side() ? `<p class="small">Fixed today: ${it.filter(x => x.kind === "fixed").map(x => `${esc(x.title)} ${hm(x.time)}`).join(", ")}</p>` : ""}${!open.length && nx ? `<p class="lede">Next: ${esc(titleOf(nx))}, ${nx.date === add(t, 1) ? "tomorrow" : LONG[dow(nx.date)]}${nx.time ? " at " + hm(nx.time) : ""}.</p>` : ""}
<div class="seven">${ds.map(d => { const b = blocksOn(d), dn = b.filter(x => x.done), c = dn.length ? (dn.some(isMain) ? "done" : "other") : b.some(isMain) ? "plan" : ""; return `<button class="${c}" data-a="go" data-k="week"${d === t ? ' aria-current="date"' : ""} aria-label="${LONG[dow(d)]}: ${b.length ? `${dn.length} of ${b.length} done` : "nothing planned"}">${side() ? DAY[dow(d)] : DAY[dow(d)].slice(0, 2)}<i>${dn.length ? CHECK : ""}</i></button>`; }).join("")}</div>
${m && m.until >= t ? `<p class="small">Main goal until ${day(m.until)}: <b>${esc(m.title)}</b>. ${worked(m)}</p>` : ""}`; },
    foot: () => `<button class="btn" data-a="did" data-d="${now()}">${roomy() ? "Add something I did" : "+ I did …"}</button>${next("My week", "week")}` },

  tick: { step: 4, why: "back", scene: () => ["knit", { rows: rowsOf(V.back) }],
    html: () => { const t = now(), ds = weekDays(V.back), bl = S.blocks.filter(b => ds.includes(b.date) && b.date <= t).sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : byTime(a, b));
      return `<div class="top"><h1>What really happened?</h1>${weekBar("back", V.back)}</div>${bl.length ? `<ul class="did">${bl.map(b => didRow(b, [day(b.date, { weekday: "long" }), b.time && hm(b.time), dur(b.min)].filter(Boolean).join(", "))).join("")}</ul>` : `<p class="lede">${V.back > t ? "This week hasn’t started yet." : "Nothing was planned here, and that’s fine. Just add what you did."}</p>`}
<div><button class="btn" data-a="did" data-d="${ds.includes(t) || V.back > t ? t : ds[6]}">+ Add something I did</button></div>`; },
    foot: () => `${back("today")}${next("Next", "well")}` },
  well: question("well", "What went well?", 1, "Even something small.", "For example: four mornings of Korean", ["juggle", { n: 3, drop: 0 }], "tick", "dropped"),
  dropped: question("dropped", "What got dropped?", 5, "Just note it. A missed day costs you nothing.", "For example: Thursday, I got home too late", ["slip", { k: 1 }], "well", "change"),
  change: question("change", "What do you change next week?", 3, "One thing is enough. The planner shows it to you when you plan the week.", "For example: put the flashcards next to the coffee machine", ["scope", {}], "dropped", "year"),

  year: { step: 4, why: "back", kind: "wide", scene: () => ["read", {}], html: () => yearHtml(),
    foot: () => { const nx = add(V.back, 7), c = weekStart(now()); return `${back("change")}${next(`${nx < c ? "Open" : "Plan"} ${nx === c ? "this week" : nx === add(c, 7) ? "next week" : "the week after"}`)}`; },
    after: () => { const h = $(".mini"); if (h) { const p = Penguin(h, { size: 46 }); p.draw({ dir: 1, run: 1, phase: 0, wind: 1 }); p.svg.style.transform = `translate(${-p.x}px, ${-p.y}px)`; } } },

  over: { step: 2, why: "choose", needs: "main", scene: () => ["flag", { plant: 1, label: short(mainGoal().title) }],
    html: () => { const m = mainGoal(); return `<h1>Three months are over.</h1>${ticket(m, worked(m) || `Your main goal until ${day(m.until)}`)}<p class="lede">Did you get there? Both answers are fine.</p><div class="row"><button class="btn go" data-a="reached" data-id="${m.id}">I reached it</button><button class="btn" data-a="again" data-id="${m.id}">Three more months</button><button class="btn" data-a="letgo" data-id="${m.id}">I want to choose something else</button></div>`; },
    foot: () => back("today") },
  reached: { step: 2, why: "choose", scene: () => ["trophy", { up: 1, party: 1 }],
    html: () => { const g = goal(V.won) || { title: "" }, d = S.blocks.filter(b => b.goal === g.id && b.done), min = d.reduce((s, b) => s + b.min, 0); return `<h1>You did it.</h1>${ticket(g, d.length ? `${many(d.length, "session")}, ${dur(min)} in total` : "Reached")}<p class="lede">Enjoy it for a moment. There’s no rush to pick the next one.</p>`; },
    foot: () => `<button class="btn" data-a="go" data-k="today">Later</button>${next("Choose the next one", "choose")}` },

  more: { scene: () => ["wave", {}],
    html: () => `<h1>More</h1><div class="menu m9">${standalone() ? `<button data-a="share">${pic("phone")}<span>Share it<small>Send the link</small></span></button>` : menu("install", "phone", "Install it", `On your ${platform() === "computer" ? "computer" : "phone"}`)}${menu("backup", "chest", "Backup", S.saved ? "Last one: " + day(S.saved) : "None yet")}${menu("grid", "flag", "My grid", "All your ideas")}${menu("paper", "clock", "Print, export", "Paper or calendar")}<div class="tile yr">${S.year}</div>${menu("ai", "skill", "AI skill file", "It asks, you decide")}${menu("research", "book", "Research", "With sources")}${menu("data", "igloo", "Your data", "Where it is")}${menu("settings", "cube", "Settings", "Year, week, delete")}</div><p class="small">${side() ? "Made by" : "By"} <a href="https://kopkascanvas.com/" target="_blank" rel="noopener">Christoph Kopka</a>. Free and <a href="https://github.com/ck-sec/kopkascanvas/tree/main/goal-planner" target="_blank" rel="noopener">open source</a>.</p>`,
    foot: () => hasData() ? back("today") : back("hello") },
  install: sub("Take it with you.", () => ["phone", {}], () => {
    const p = V.plat || platform(), steps = {
      iphone: ["Open this page in Safari, not inside the YouTube app.", "Tap Share. On newer iPhones it’s behind the three dots next to the address bar.", "Choose “Add to Home Screen”, leave “Open as Web App” on and tap Add.", "Open the planner from your Home Screen and enter your goals there."],
      android: ["Open this page in Chrome, not inside the YouTube app.", "Tap the three dots at the top right.", "Choose “Add to Home screen”, then “Install”.", "Open the planner from your Home screen."],
      computer: ["Open this page in Chrome or Edge.", "Click the install icon at the right end of the address bar.", "Or download the empty planner. The file opens in any browser."] }[p];
    return `<div class="seg" role="group" aria-label="Device">${[["iphone", "iPhone"], ["android", "Android"], ["computer", "Computer"]].map(([k, x]) => `<button data-a="plat" data-k="${k}" aria-pressed="${k === p}">${x}</button>`).join("")}</div>${installEvt ? `<div><button class="btn go" data-a="install">Install now</button></div>` : ""}<ol class="steps">${steps.map(s => `<li><span>${s}</span></li>`).join("")}</ol>
${p === "iphone" ? `<p class="small">Do this before you type anything in. The installed planner has its own storage. Already started in Safari? Save a backup here and open it there.</p>` : ""}${saved || p === "iphone" ? "" : `<div><a class="btn little" href="./index.html" download="goal-planner.html">Download the empty planner</a></div>`}`; }),
  backup: sub("Keep a copy.", () => ["chest", {}], () => `<p class="lede">Your plan exists only on this device. If you clear the browser’s data or lose the device, it’s gone.</p><p>${S.saved ? `Last backup: ${day(S.saved, { day: "numeric", month: "long", year: "numeric" })}` : "You haven’t saved a backup yet."}</p><div class="row"><button class="btn go" data-a="backup">Save a backup</button><button class="btn" data-a="restore">Open a backup</button></div>`),
  paper: sub("On paper and in your calendar.", () => ["clock", { at: timeNow() }], () => `<div class="menu">${[["leaf", "stool", "Print the week", weekName(V.ws), "week"], ["leaf", "flag", "Print the grid", wishes().length ? "All 81 squares" : "To fill in by hand", "grid"], ["ics", "clock", "Calendar file", "For your calendar app", ""]].map(([a, p, t, s, k]) => `<button data-a="${a}" data-k="${k}">${pic(p)}<span>${t}<small>${s}</small></span></button>`).join("")}</div>`),
  print: { ...sub("", () => ["draw", {}], () => ""), kind: "wide",
    html: () => `<h1>${V.leaf === "week" ? "Your week on paper." : wishes().length ? "Your grid on paper." : "Fill it in by hand."}</h1><p class="lede">${V.leaf === "week" ? "One page to put on the wall. Tick it off with a pen." : wishes().length ? "One page with all your ideas, and room for more." : "One page and a pen. Type it in later, or never."}</p><div class="desk"><div role="img" aria-label="The page as it will be printed"><div class="paper leaf"></div></div></div>`,
    foot: () => `<button class="btn back" data-a="ret">${chev(-1)}<span class="${roomy() ? "" : "sr"}">Back</span></button><span class="sp"></span><button class="btn" data-a="picture">${roomy() ? "Save as picture" : "As picture"}</button><button class="btn go" data-a="print">Print</button>`,
    after: () => { // the sheet gets all the room that the rest of the box leaves
      const leaf = $(".leaf"), at = leaf.parentNode, box = $("#box"), high = Stage.layout("wide", 0).h, pad = parseFloat(getComputedStyle($("#page")).paddingLeft) + parseFloat(getComputedStyle(box).paddingLeft), was = box.style.transition; at.style.height = 0; box.style.transition = "none"; box.classList.add("measure"); const rest = box.getBoundingClientRect().height; box.classList.remove("measure"); box.style.transition = was;
      const k = Math.min((Stage.geo.w - 2 * pad - (side() ? 28 : 18)) / 1122.5, Math.max(high - rest - 4, 110) / 793.7); sheetOf(leaf, V.leaf); leaf.style.transform = `scale(${k.toFixed(4)})`; Object.assign(at.style, { width: Math.floor(1122.5 * k) + "px", height: Math.floor(793.7 * k) + "px" }); } },
  ai: { ...sub("Let an AI ask you.", () => ["skill", { give: V.gave ? 1 : 0 }], () => `<p class="lede">It asks until “${esc(((mainGoal() || {}).title || "learn Korean").slice(0, 60))}” fits into your week. You decide.</p>
<div class="card file">${pic("skill", side() ? 84 : 70, side() ? 108 : 90)}<div><p class="ttl">The skill file</p><p>It tells your AI what to ask you.</p><button class="btn${V.gave ? "" : " go"}" data-a="getskill">Get the skill file</button></div></div>
<ol class="steps"><li><span>Add it to your AI app, once. <button class="ln" data-a="why" data-k="skill">Where is that?</button></span></li><li><span><button class="btn little" data-a="copygoal">${mainGoal() ? "Copy my goal" : "Copy my grid"}</button> and paste it in.</span></li></ol>
<p class="small">No skills in your app? <button class="ln" data-a="copyai">Copy the questions instead</button>. <span class="opt">A chatbot online gets to see your goals, a model on your own computer keeps them there.</span></p>`),
    foot: () => `<button class="btn back" data-a="ret">${chev(-1)}<span class="${roomy() ? "" : "sr"}">Back</span></button><span class="sp"></span><button class="btn${V.gave ? " go" : ""}" data-a="paste">Add what came out of it</button>` },
  research: sub("What we know so far.", () => ["read", {}], () => `<div class="menu m9">${Object.entries(WHY).filter(([k]) => k !== "aim" && k !== "skill").map(([k, w]) => `<button data-a="why" data-k="${k}">${pic({ collect: "fish", choose: "flag", times: "clock", cue: "mug", miss: "cap", back: "yarn" }[k])}<span>${w[0]}</span></button>`).join("")}</div><p class="small">One more thing: after a year, 59% of people who had resolved to start something said they were successful, and 47% of those who wanted to stop something. They judged that themselves, and the effect is small (${src("start")}).</p>`),
  data: sub("What happens to your goals.", () => ["chest", {}], () => `<ul class="facts"><li>No account, no tracking, no database. The planner saves your goals in this browser, on this device.</li><li>The page has no code that sends your goals, and your browser blocks its requests to other servers.</li><li>The website is hosted on GitHub Pages. GitHub sees that the page was opened, but never your goals.</li><li>The data isn’t encrypted on the device, so anyone who can unlock it can read your goals. A backup can have a password.</li></ul><p><a href="https://github.com/ck-sec/kopkascanvas/tree/main/goal-planner" target="_blank" rel="noopener">Read the source code</a></p>`),
  settings: sub("Settings", () => ["stack", { blocks: ["ice", WOOL[0], WOOL[3], "ice"], push: 1 }], () => `<div class="two"><label class="f"><span>Year</span><input class="f-in" type="number" inputmode="numeric" min="2024" max="2100" data-in="set" data-k="year" value="${S.year}"></label><label class="f"><span>Week starts on</span><select class="f-in" data-in="set" data-k="sun"><option value="0">Monday</option><option value="1"${S.sun ? " selected" : ""}>Sunday</option></select></label></div>
<label class="f"><span>Day to look back</span><select class="f-in" data-in="set" data-k="lookback">${LONG.map((d, i) => `<option value="${i}"${i === S.lookback ? " selected" : ""}>${d}</option>`).join("")}</select></label><div><button class="btn bare" data-a="wipe">Delete everything</button></div>`)
};
function question(k, h, c, lede, hint, scene, prev, nxt) { return { step: 4, why: "back", scene: () => scene,
  html: () => { const r = S.reviews[weekKey(V.back)] || {}, open = k === "dropped" ? S.blocks.filter(b => weekDays(V.back).includes(b.date) && b.date <= now() && !b.done) : []; return `<h1>${h}</h1><p class="lede">${lede}</p>${open.length ? `<p class="small">Not ticked: ${open.slice(0, 6).map(b => `${esc(titleOf(b))} on ${DAY[dow(b.date)]}`).join(", ")}</p>` : ""}<label class="ask" style="${tint(c)}"><span class="sr">${h}</span><textarea class="f-in" maxlength="4000" data-in="rev" data-k="${k}" placeholder="${hint}">${esc(r[k])}</textarea></label>`; },
  foot: () => `${back(prev)}${next(((S.reviews[weekKey(V.back)] || {})[k] || "").trim() ? "Next" : "Skip", nxt)}`, focus: () => { const e = $("#page textarea"); if (e) { e.focus({ preventScroll: true }); e.setSelectionRange(e.value.length, e.value.length); } } }; }
function sub(h, scene, html) { return { sub: true, scene, html: () => `<h1>${h}</h1>${html()}`, foot: () => `<button class="btn back" data-a="ret">${chev(-1)}<span>Back</span></button>` }; }
const menu = (k, p, t, s) => `<button data-a="go" data-k="${k}">${pic(p)}<span>${t}<small>${s}</small></span></button>`;
const tiles = come => `<div class="nine${come ? " come" : ""}">${nine(p => { if (p === 4) return `<div class="tile yr" style="--n:4">${S.year}</div>`; const i = at(p), a = S.areas[i], f = a.steps.filter(t => t.trim()); return `<button class="tile${pale(i)}" style="${tint(i)};--n:${p}" data-a="go" data-k="area" data-n="${i}"><span>${esc(areaName(i))}</span>${f.length ? `<span class="says">${f.slice(0, 3).map(esc).join(", ")}</span>` : ""}<span class="pips" aria-hidden="true">${a.steps.map(s => `<i class="${s.trim() ? "on" : ""}"></i>`).join("")}</span><span class="sr">${many(f.length, "square")} filled</span></button>`; })}</div>`;
const short = t => t.length <= 24 ? t : t.slice(0, 23).replace(/\s+\S*$/, "") + "…", endTime = f => { const e = (mins(f.time) + f.min) % 1440; return pad(Math.floor(e / 60)) + ":" + pad(e % 60); };
const worked = g => { const d = S.blocks.filter(b => b.done && b.goal === g.id); return d.length ? `You’ve worked on it ${d.length === 1 ? "once" : many(d.length, "time")}, ${dur(d.reduce((s, b) => s + b.min, 0))} in total.` : ""; };
const pile = () => { const ds = weekDays(V.ws), f = S.fixed.filter(x => x.days.length).slice(0, 4).map(() => "ice"), b = S.blocks.filter(x => ds.includes(x.date)).map(wool); return [...f, ...b].slice(0, 10); };
const rowsOf = ws => { const ds = weekDays(ws); return S.blocks.filter(b => b.done && ds.includes(b.date)).sort((a, b) => a.date < b.date ? -1 : 1).flatMap(b => { const c = wool(b); return [c, c, c]; }).slice(-24); };
const scarf = () => { // six red rows, three for every idea in the colour of its area, one for everything done. The area on the screen comes last, so its colour hangs at the end
  const r = Array(6).fill(RED), here = V.at === "area" ? V.area : -1; S.areas.forEach((a, i) => { if (i !== here) a.steps.forEach(t => { if (t.trim()) r.push(WOOL[i], WOOL[i], WOOL[i]); }); });
  if (here >= 0) { const n = S.areas[here].steps.filter(t => t.trim()).length; r.push(...Array(6 + 3 * n).fill(WOOL[here])); } else S.blocks.filter(b => b.done).sort((a, b) => a.date < b.date ? -1 : 1).slice(-60).forEach(b => r.push(wool(b))); return V.at === "hello" ? [] : r; };
const todo = () => { const m = mainGoal(), t = now(); if (!m) return wishes().length || S.goals.length ? ["You have ideas, but no main goal yet.", "choose", "Choose one"] : ["Start with what you want from the year.", "areas", "Collect ideas"]; if (m.until < t) return [`Your three months with <b>${esc(m.title)}</b> are over.`, "over", "What now?"]; if (!S.blocks.some(b => b.goal === m.id && b.date >= weekStart(t)) && !m.days.length) return [`<b>${esc(m.title)}</b> has no time in your week yet.`, "fixed", "Find a time"]; const ws = weekStart(t); if (canPlace(ws, m.id) && !S.blocks.some(b => b.goal === m.id && weekDays(ws).includes(b.date))) return ["This week is still empty.", "week", "Plan it"]; return null; };
const todayScene = () => { const t = now(), b = blocksOn(t), h = +timeNow().slice(0, 2); if (b.length && b.every(x => x.done)) return ["sleep", {}]; if (blocksOn(add(t, -1)).some(x => !x.done && isMain(x)) && !V.slipped) return ["slip", { k: 1 }]; return h < 11 ? ["mug", {}] : h < 18 ? ["wave", {}] : ["read", {}]; };
/* The seven days from six to ten in the evening: ice is what's fixed, red is the goal. */
const miniWeek = (m, names) => { const y = v => ((Math.max(360, Math.min(1320, v)) - 360) / 9.6).toFixed(1), bit = (x, c) => { const a = mins(x.time), b = a + x.min; return `<i class="${c}" style="top:calc(4px + (100% - ${names ? 32 : 8}px) * ${(y(a) / 100).toFixed(3)});height:calc((100% - ${names ? 32 : 8}px) * ${((y(b) - y(a)) / 100).toFixed(3)})"></i>`; }; return `<div class="seven7" aria-hidden="true">${dayOrder().map(k => `<div class="${pale(k).trim()}${m && m.days.includes(k) ? " on" : ""}" style="${tint(k)}">${S.fixed.filter(f => f.days.includes(k)).map(f => bit(f, "f")).join("")}${m && m.time && m.days.includes(k) ? bit(m, "m") : ""}${names ? `<b>${side() ? DAY[k] : DAY[k].slice(0, 2)}</b>` : ""}</div>`).join("")}</div>`; };
/* The nearest quarter of an hour at which nothing fixed is in the way on any of the goal's days. */
const freeFor = m => { const f = S.fixed.filter(x => x.days.some(d => m.days.includes(d))), ok = v => v >= 300 && v + m.min <= 1380 && !f.some(x => overlap({ time: pad(Math.floor(v / 60)) + ":" + pad(v % 60), min: m.min }, x)), a = Math.round(mins(m.time) / 15) * 15; for (let i = 0; i < 80; i++) for (const v of [a - i * 15, a + i * 15]) if (ok(v)) return pad(Math.floor(v / 60)) + ":" + pad(v % 60); return ""; };
function fitHint(m) {
  if (!m.days.length) return `<p class="lede">Pick the days. Fewer is fine.</p>`; if (!m.time) return `<p class="lede">And a time. It’s easier when it’s always the same.</p>`;
  const x = S.fixed.find(f => f.days.some(d => m.days.includes(d)) && overlap(m, f)); if (x) { const f = freeFor(m); return `<div class="card note"><div style="display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center;justify-content:space-between"><p style="flex:1 1 200px"><b>${esc(x.title)}</b> is at the same time on ${LONG[x.days.find(d => m.days.includes(d))]}.</p>${f ? `<button class="btn go little" data-a="settime" data-k="${f}">Take ${hm(f)}</button>` : ""}</div></div>`; }
  return `<p class="lede">${m.days.length === 7 ? "Every day" : m.days.length === 1 ? "Once a week" : many(m.days.length, "time") + " a week"} at ${hm(m.time)}. That’s ${dur(m.min * m.days.length)} a week.</p>`;
}

/* The year as one long knitted scarf: a column for every week, a row for every day, a stitch for every day. */
function yearHtml() {
  const wk = yearWeeks(), t = now(), order = dayOrder(), wide = isWide(), parts = wide ? [[0, wk.length]] : [[0, Math.ceil(wk.length / 2)], [Math.ceil(wk.length / 2), wk.length]], W = wide ? 1000 : 520, sel = V.wk || (wk.find(w => t >= w.start && t < add(w.start, 7)) || {}).start || "", sum = totals(S.year + "-01-01" > t ? add(t, -92) : S.year + "-01-01", t).slice(0, wide ? 4 : 3), top = Math.max(1, ...sum.map(x => x.min)), days = wk.reduce((n, w) => n + w.days.filter(d => d.inYear && d.n).length, 0);
  const one = ([a, b]) => { const n = b - a, cw = W / n, rh = cw * (wide ? 1 : .86), H = rh * 7, P = {}, put = (c, x, y) => { P[c] = (P[c] || "") + `M${(x + cw * .2).toFixed(1)} ${(y + rh * .14).toFixed(1)}L${(x + cw * .46).toFixed(1)} ${(y + rh * .8).toFixed(1)}M${(x + cw * .8).toFixed(1)} ${(y + rh * .14).toFixed(1)}L${(x + cw * .54).toFixed(1)} ${(y + rh * .8).toFixed(1)}`; };
    for (let c = a; c < b; c++) order.forEach((k, i) => { const d = wk[c].days[i]; if (!d.inYear) return; const bl = d.n ? S.blocks.filter(x => x.done && x.date === d.date) : [], col = !d.n ? (d.future ? "#e3eefc" : "#cadffa") : d.main ? RED : wool(bl[0]) === "#ffffff" ? "#8dbdf3" : wool(bl[0]); put(col, (c - a) * cw, i * rh); });
    const months = Array.from({ length: 12 }, (_, i) => { const d = `${S.year}-${pad(i + 1)}-01`, c = wk.findIndex(w => d < add(w.start, 7)); return c >= a && c < b ? `<text x="${((c - a) * cw + 2).toFixed(1)}" y="${(H + 17).toFixed(1)}" font-size="${wide ? 14 : 17}" font-weight="700" fill="#475878">${day(d, { month: "short" })}</text>` : ""; }).join("");
    const cur = wk.findIndex(w => t >= w.start && t < add(w.start, 7)), here = cur >= a && cur < b ? `<span class="mini" style="position:absolute;left:${((cur - a + .5) / n * 100).toFixed(2)}%;top:-2px"></span>` : "";
    return `<div class="half" style="margin-top:${here ? (wide ? 42 : 36) : 4}px"><svg class="yrsvg" viewBox="0 0 ${W} ${(H + 22).toFixed(0)}" role="img" aria-label="${S.year}: ${many(days, "day")} with something done">${Object.entries(P).map(([c, d]) => `<path d="${d}" stroke="${c}" stroke-width="${(cw * .36).toFixed(1)}" stroke-linecap="round" fill="none"/>`).join("")}${months}</svg>${here}${wk.slice(a, b).map((w, i) => `<button data-a="wkpick" data-k="${w.start}" aria-pressed="${w.start === sel}" style="left:${(i / n * 100).toFixed(3)}%;width:${(100 / n).toFixed(3)}%" aria-label="${weekName(w.start)}: ${w.days.filter(d => d.n).length} days with something done"></button>`).join("")}</div>`; };
  const pick = sel && (() => { const b = S.blocks.filter(x => weekDays(sel).includes(x.date)), dn = b.filter(x => x.done).length; return `<div class="row"><p style="flex:1 1 150px"><b>${weekName(sel)}:</b> ${b.length ? `${dn} of ${b.length} done` : "nothing written down"}</p><button class="btn little" data-a="lookback" data-k="${sel}">${side() ? "Open this week" : "Open it"}</button></div>`; })();
  return `<h1>${days ? `${many(days, "day")} ${side() ? "with something done" : "done"}.` : `Your ${S.year}`}</h1><div class="yrwrap">${parts.map(one).join("")}</div>${pick || ""}
<ol class="quart">${quarters().map((q, i) => `<li class="${q.names.length ? "on" : ""}"><small>${["Jan–Mar", "Apr–Jun", "Jul–Sep", "Oct–Dec"][i]}</small><b>${q.names.length ? q.names.map(esc).join(", ") : "Open"}</b></li>`).join("")}</ol>${sum.length ? `<ul class="sums${side() ? "" : " opt"}">${sum.map(x => `<li style="--c:${x.main ? RED : colourOf(goal(x.goal)) || "#4d92df"};--w:${(x.min / top).toFixed(3)}"><b>${esc(x.title)}</b><small>${many(x.n, "time")}</small><span>${dur(x.min)}</span></li>`).join("")}</ul>` : `<p class="lede">Every tick knits one stitch. Red ones belong to your main goal.</p>`}`;
}

/* ---------- showing a screen ---------- */
const ORDER = ["hello", "areas", "area", "grid", "choose", "aim", "fixed", "when", "cue", "week", "ready", "today", "tick", "well", "dropped", "change", "year", "over", "reached", "more", "install", "backup", "paper", "print", "ai", "research", "data", "settings"];
const mark = f => f && f.dataset ? ["a", "in", "id", "k", "n", "i"].filter(k => f.dataset[k] !== undefined).map(k => `[data-${k}="${CSS.escape(f.dataset[k])}"]`).join("") : "";
function bar() {
  const s = SC[V.at].step, m = mainGoal(), done = [wishes().length > 0, !!m, !!m && S.blocks.some(b => b.goal === m.id), false];
  $("#bar").innerHTML = `<button class="home" data-a="go" data-k="${hasData() ? "today" : "areas"}" aria-label="Today"${V.at === "today" ? ' aria-current="page"' : ""}>${HEAD}<span>${S.year}</span></button><nav aria-label="Steps"><ol>${STEPS.map((n, i) => `<li><button data-a="step" data-n="${i + 1}" class="${done[i] ? "ok" : ""}"${s === i + 1 ? ' aria-current="step"' : ""} aria-label="Step ${i + 1}: ${n}${done[i] ? ", done" : ""}"><i>${done[i] && s !== i + 1 ? CHECK : i + 1}</i><span>${n}</span></button></li>`).join("")}</ol></nav><button class="more" data-a="go" data-k="more" aria-label="More"${V.at === "more" ? ' aria-current="page"' : ""}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" aria-hidden="true"><path d="M4 6.5h16M4 12h16M4 17.5h16"/></svg><span>More</span></button>`;
}
/* Snow on top of the box, a little of it piled up at its feet, and icicles underneath. Drawn new for every size. */
function frost() {
  const { w, big } = Stage.geo, W = w + 28, r = i => { const v = Math.abs(Math.sin(i * 91.7 + 3.1) * 43758.5453); return v - Math.floor(v); }, L = 14, R = L + w, T = 26, B = 50; let top = `M${L - 5} ${T + 25}C${L - 9} ${T + 6} ${L - 1} ${T - 10} ${L + 22} ${T - 12}`, x = L + 22, i = 1;
  while (x < R - 60) { const s = 54 + 78 * r(i), e = Math.min(x + s, R - 22), up = T - 13 - 9 * r(i + 5) * (big ? 1.25 : .8); top += `C${(x + (e - x) * .3).toFixed(1)} ${up.toFixed(1)} ${(x + (e - x) * .66).toFixed(1)} ${(up + 1).toFixed(1)} ${e.toFixed(1)} ${(T - 11 - 3 * r(i + 2)).toFixed(1)}`; x = e; i++; }
  let low = `C${R + 3} ${T - 10} ${R + 9} ${T + 8} ${R + 5} ${T + 27}`, y = T + 10; x = R + 5; low += `q-4 9 -10 0`; x -= 10; let j = 1; low += `C${x - 4} ${y + 6} ${x - 8} ${y} ${x - 16} ${y}`; x -= 16;
  while (x > L + 60) { const gap = 22 + 60 * r(j + 30), wd = 11 + 9 * r(j + 40), d = (big ? 7 : 5) + 13 * r(j + 50) * r(j + 7); if (x - gap - wd < L + 30) break; x -= gap; low += `L${x.toFixed(1)} ${y}q-2 0 -2.5 ${(d * .5).toFixed(1)}C${(x - 2.6).toFixed(1)} ${(y + d + 4).toFixed(1)} ${(x - wd + 2.6).toFixed(1)} ${(y + d + 4).toFixed(1)} ${(x - wd + .5).toFixed(1)} ${(y + d * .5).toFixed(1)}q-.5 -${(d * .5).toFixed(1)} -3 -${(d * .5).toFixed(1)}`; x -= wd + 2.5; j++; }
  low += `L${L + 26} ${y}C${L + 14} ${y} ${L + 12} ${y + 20} ${L + 5} ${y + 21}Q${L - 3} ${y + 22} ${L - 5} ${T + 25}Z`; const snow = top + low;
  let ice = ""; if (big) for (let k = 0, p = L + 70 + 40 * r(3); p < R - 90; p += 26 + 120 * r(k + 60) * r(k + 61), k++) { const wd = 9 + 9 * r(k + 70), d = 10 + 24 * r(k + 80); ice += `<path d="M${p.toFixed(1)} ${B + 6}h${wd.toFixed(1)}L${(p + wd * .54).toFixed(1)} ${(B + 9 + d).toFixed(1)}Z" fill="${k % 3 ? "#b4d5fa" : "#dcebfd"}" stroke="${k % 3 ? "#b4d5fa" : "#dcebfd"}" stroke-width="3" stroke-linejoin="round"/>`; }
  const heap = (cx, s) => `<path d="M${cx - 78 * s} ${B + 16}C${cx - 66 * s} ${B - 8 * s} ${cx - 30 * s} ${B - 30 * s} ${cx - 6 * s} ${B - 26 * s}C${cx + 22 * s} ${B - 40 * s} ${cx + 62 * s} ${B - 12 * s} ${cx + 84 * s} ${B + 16}Z" fill="#fff"/><path d="M${cx - 78 * s} ${B + 16}C${cx - 60 * s} ${B + 2 * s} ${cx + 40 * s} ${B - 2 * s} ${cx + 84 * s} ${B + 16}Z" fill="#dcebfc"/>`;
  $("#frost").innerHTML = `<svg viewBox="0 0 ${W.toFixed(0)} 90" preserveAspectRatio="none"><path d="${snow}" fill="#8dbdf3" transform="translate(0 4)"/><path d="${snow}" fill="#fff"/></svg><svg viewBox="0 0 ${W.toFixed(0)} 100" preserveAspectRatio="none">${ice}${big ? heap(L + 20, 1) + heap(R - 26, .8) : heap(L + 6, .5) + heap(R - 6, .42)}</svg>`;
}
let shape = "";
function draw(d = 0) { // d: 1 slides in from the right, -1 from the left, 0 only changes what is different
  const s = SC[V.at], p = $("#page"), f = document.activeElement, id = !d && f && f.closest("#box") ? mark(f) : "", sel = id && f.selectionStart, down = p.scrollTop; if (s.needs === "main" && !mainGoal()) return go("choose");
  delete root.dataset.tight; document.body.dataset.at = V.at; p.className = d > 0 ? "fwd" : d < 0 ? "bwd" : ""; p.innerHTML = s.html(); $("#foot").innerHTML = s.foot(); $("#help").innerHTML = s.why ? `<button class="why" data-a="why" data-k="${s.why}" aria-label="${WHY[s.why][0]}"><i>?</i></button>` : ""; pics($("#box")); fit(); bar(); if (s.after) s.after(d);
  if (d) { p.scrollTop = 0; const h = p.querySelector("h1"); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } if (s.focus && !touch() && V.began) s.focus(); } else { p.scrollTop = down; const e = id && $("#box " + id); if (e) { e.focus({ preventScroll: true }); if (typeof sel === "number") try { e.setSelectionRange(sel, sel); } catch { /* not a text field */ } } }
  if (room() && !d) Stage.settle(); const now_ = Stage.geo.w + " " + Stage.geo.big; if (now_ !== shape) { shape = now_; frost(); }
}
/* The box is only as high as what's in it. The grids take all the room there is. What doesn't fit gets tighter in three
   steps (data-tight in the styles) before anything has to scroll. What has to scroll anyway keeps some air. True if something
   changed. */
function room() {
  const b = $("#box"), kind = SC[V.at].kind || "normal", c = getComputedStyle(b), was = { left: c.left, top: c.top, width: c.width, height: c.height }, y = Stage.geo.y; if (root.dataset.typing === "1") return false; let need = 0, tight = 0;
  const high = c => { b.classList.add("measure", c); const h = Math.ceil(b.getBoundingClientRect().height); b.classList.remove("measure", c); return h; };
  b.style.transition = "none"; delete root.dataset.tight; if (kind !== "poster") { while (tight < 4 && high("least") > Stage.layout(kind, 1e4).h) root.dataset.tight = ++tight < 4 ? tight : 1; if (!$("#page .nine, #page .block, #page .all")) need = high("most"); } small(); Stage.layout(kind, need);
  Object.assign(b.style, was); void b.offsetWidth; for (const k of ["transition", "left", "top", "width", "height"]) b.style[k] = ""; return Stage.geo.y !== y; // it goes on from where it was
}
function live(d = 1) { // what the penguin does and how long the scarf is
  const [n, o] = SC[V.at].scene(); if (Stage.name === n) Stage.set(o); else Stage.show(n, o, d); around(); return n;
}
/* The scarf and the sun around the box. The sun has the colour of the area or the day and rises from step to step.
   7 is the night, when everything is done for today. 8 is the red of the main goal. */
const SUN = { hello: [3, .7], areas: [3, .5], grid: [4, .78], aim: [6, .72], fixed: [4, .84], when: [3, .92], cue: [2, .8], week: [1, .95], ready: [5, 1.02], tick: [2, .9], well: [3, .8], dropped: [0, .7], change: [5, .62], year: [1, .85], over: [8, .85], reached: [3, .95, true], more: [4, .8], install: [5, .8], backup: [0, .7], paper: [3, .8], print: [2, .7], ai: [6, .8], research: [1, .8], data: [0, .75], settings: [2, .7] };
function around() {
  Stage.scarf(scarf()); const k = V.at, h = +timeNow().slice(0, 2), [i, up, rays] = k === "area" ? [V.area, .56 + .05 * V.area] : k === "choose" ? (mainGoal() ? [8, .86] : [5, .66]) : k === "today" ? (Stage.name === "sleep" ? [6, .9] : [dow(now()), Math.max(.5, 1.05 - Math.abs(h - 13) * .075)]) : SUN[k] || [3, .8];
  Stage.sun(i === 8 ? RED : i === 7 ? "#5c6b8f" : WOOL[i], up, rays);
}
function go(k, { n, d, quiet } = {}) {
  if (!SC[k]) k = "today"; if (SC[k].needs === "main" && !mainGoal()) k = "choose"; const was = V.at, a0 = V.area, before = Stage.name; if (k === "area") V.area = n === undefined ? V.area : +n;
  if (SC[k].sub && !SC[was].sub) V.ret = was === "hello" || was === "ready" || was === "aim" ? was : "more"; if (k === "today" || k === "tick") V.setup = false; if (["areas", "area", "aim", "fixed"].includes(k) && !S.blocks.length) V.setup = true;
  if (was === "week" && k !== "week") V.fresh = null; if (k === "week" && (was === "cue" || was === "year") && mainGoal() && !S.blocks.some(b => b.goal === mainGoal().id && weekDays(V.ws).includes(b.date))) { const ids = S.blocks.map(b => b.id); if (place(V.ws, was === "cue" ? mainGoal().id : undefined)) { save(); V.fresh = S.blocks.filter(b => !ids.includes(b.id)).map(b => b.id); } }
  V.at = k; V.began = true; const dir = d || (ORDER.indexOf(k) + V.area / 10 >= ORDER.indexOf(was) + a0 / 10 ? 1 : -1); $("#toast").hidden = true; Stage.layout(SC[k].kind || "normal", 0); draw(dir);
  const [s, o] = SC[k].scene(), same = Stage.name === s && was !== "hello"; if (same) { Stage.set(o); Stage.settle(k === "choose" ? 700 : 0); if (s === "fish") Stage.set({ colour: WOOL[V.area] }); } else Stage.show(s, o, dir); around();
  if (k === "choose" && !mainGoal()) Stage.play("drop", 1700, {}, 1); if (k === "slip" || s === "slip") { V.slipped = true; Stage.play("k", 4200, {}, 1); } if (k === "week" && !same) Stage.play("push", 1500, {}, 1); if (k === "reached") Stage.play("up", 900, {}, 1); if (k === "today" && s === "wave") Stage.play("hello", 5200, { hello: 1 }, 0);
  if (!quiet) try { history.pushState({ at: k, area: V.area }, ""); } catch { /* some frames don't allow it */ }
  return before;
}
addEventListener("popstate", e => { if ($("#sheet").open) $("#sheet").close(); if (e.state && SC[e.state.at]) go(e.state.at, { n: e.state.area, quiet: true }); });

const save_ = () => { S.started = true; save(); };
const sync = () => { save_(); draw(0); live(); };
/* A repaint between mousedown and click would swallow the click, so it waits until the click is through. */
let press = false, late = false; addEventListener("pointerdown", () => { press = true; }, true); for (const n of ["pointerup", "pointercancel"]) addEventListener(n, () => setTimeout(() => { press = false; if (late) { late = false; draw(0); } }, 30), true);
const syncLater = () => { save_(); live(); if (press) late = true; else draw(0); };
const weeks = () => { V.ws = weekStart(add(V.ws, 3)); V.back = weekStart(add(V.back, 3)); V.wk = ""; }; // from the middle, so the week stays the same when its first day changes
core.onsave = ok => { if (undoAt) $("#toast").hidden = true; const b = $("#banner"); b.hidden = ok; b.textContent = ok ? "" : "This browser doesn’t let the planner save anything. What you enter is gone when you close the page."; };
let timer, undoAt = 0; const snap = () => JSON.stringify(S);
function toast(text, undo) { undoAt = undo ? 1 : 0; const t = $("#toast"); clearTimeout(timer); t.innerHTML = `<span>${esc(text)}</span>${undo ? "<button>Undo</button>" : ""}`; t.hidden = true; void t.offsetWidth; t.hidden = false;
  if (undo) t.querySelector("button").onclick = () => { S = clean(JSON.parse(undo)); weeks(); save(); t.hidden = true; draw(0); live(-1); $("#page").focus({ preventScroll: true }); };
  timer = setTimeout(() => { t.hidden = true; }, undo ? 7000 : 4200); }
function burst(e, c) { // a few snowflakes fly off where something was ticked
  if (Stage.calm.matches || !e) return; const r = e.getBoundingClientRect(), b = document.createElement("div"); b.className = "burst"; b.setAttribute("aria-hidden", "true"); b.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px;--c:${c}`;
  b.innerHTML = Array.from({ length: 9 }, (_, i) => { const a = i / 9 * 6.283 + .3, d = 46 + i * 17 % 34; return `<svg viewBox="-60 -60 120 120" style="--x:${(Math.cos(a) * d).toFixed(0)}px;--y:${(Math.sin(a) * d).toFixed(0)}px">${Ice.flake(48, 13, i % 3)}</svg>`; }).join(""); document.body.append(b); setTimeout(() => b.remove(), 800); }
function cheer(e, c) { burst(e, c); if (!["knit", "stack", "slip"].includes(Stage.name)) Stage.hop(); }

/* ---------- the sheet: for changing one thing ---------- */
let onOk = null, from = null;
function sheet(title, body, ok, okText = "Save", extra = "") {
  const d = $("#sheet"); onOk = ok; d.innerHTML = `<form method="dialog" novalidate><h2 id="sheetT">${title}</h2>${body}<p class="err" role="alert" hidden></p><div class="row">${ok ? `<button class="btn go" value="ok">${okText}</button>` : ""}<button class="btn" type="button" data-a="close">${ok ? "Cancel" : "Close"}</button>${extra}</div></form>`;
  if (!d.open) { from = mark(document.activeElement); d.showModal(); } d.scrollTop = 0; pics(d);
}
const bad = t => { const e = $("#sheet .err"); e.textContent = t; e.hidden = false; e.scrollIntoView({ block: "nearest" }); return false; };
const F = (l, inner, hint) => `<label class="f"><span>${l}</span>${inner}${hint ? `<small>${hint}</small>` : ""}</label>`;
const inp = (n, v, p = "", t = "text", more = "") => `<input class="f-in" name="${n}" type="${t}" value="${esc(v)}" placeholder="${esc(p)}" autocomplete="off" ${more}>`;
const times = g => `<div class="two">${F("Time", inp("time", g.time, "", "time"))}${F("Minutes", inp("min", g.min, "", "number", 'min="1" max="1440" inputmode="numeric"'))}</div>`;
const dayPick = d => `<fieldset><legend>Days</legend><div class="dayp">${dayOrder().map(i => `<label class="${pale(i).trim()}" style="${tint(i)}"><input type="checkbox" name="days" value="${i}"${d.includes(i) ? " checked" : ""} aria-label="${LONG[i]}">${DAY[i].slice(0, 2)}</label>`).join("")}</div></fieldset>`;
const del = (a, id) => `<button class="btn bare" type="button" data-a="${a}" data-id="${id}">Delete</button>`;

function goalSheet(id) {
  const g = goal(id) || newGoal({ status: mainGoal() ? "later" : "main" }), months = Array.from({ length: 24 }, (_, i) => addMonths(S.year + "-01-01", i).slice(0, 7)); if (g.by && !months.includes(g.by)) months.unshift(g.by);
  sheet(id ? esc(g.title) : "New goal", (id && g.status !== "main" ? `<div class="row"><button class="btn go" type="button" data-a="makemain">Make this my main goal</button></div>` : "") + F("What do you want to do?", inp("title", g.title === "Untitled" ? "" : g.title, "Learn Korean", "text", 'maxlength="200"'))
    + F("Status", `<select class="f-in" name="status">${Object.entries(STATUS).map(([k, n]) => `<option value="${k}"${k === g.status ? " selected" : ""}>${n}${k === "main" ? ", for three months" : ""}</option>`).join("")}</select>`) + dayPick(g.days) + times(g)
    + `<details${g.why || g.steps.length || g.measure ? " open" : ""}><summary>Cue, small steps, reason</summary><div class="stack" style="margin-top:8px">${F("If …", inp("if", g.if, "the coffee is running"))}${F("… then", inp("then", g.then, "I do my flashcards"))}${F("Small steps, one per line", `<textarea class="f-in" name="steps">${esc(g.steps.map(s => s.t).join("\n"))}</textarea>`)}${F("What do you want to be able to do?", inp("measure", g.measure, "Order food in Korean", "text", 'maxlength="400"'))}${F("By when?", `<select class="f-in" name="by"><option value="">No date</option>${months.map(m => `<option value="${m}"${m === g.by ? " selected" : ""}>${day(m + "-01", { month: "long", year: "numeric" })}</option>`).join("")}</select>`)}${F("Why does it matter to you?", `<textarea class="f-in" name="why" maxlength="600">${esc(g.why)}</textarea>`)}</div></details>`,
  f => {
    const t = f.get("title").trim(); if (!t) return bad("Give the goal a name first."); const u = snap();
    let x = goal(id); if (!x) { x = newGoal({ title: t }); S.goals.push(x); }
    x.title = t; x.measure = f.get("measure").trim(); x.by = f.get("by"); x.why = f.get("why").trim(); x.steps = f.get("steps").split("\n").map(s => s.trim()).filter(Boolean).slice(0, 60).map(s => ({ t: s.slice(0, 200), done: !!(x.steps.find(o => o.t === s) || {}).done }));
    setPlan(x.id, { time: f.get("time"), min: toMin(f.get("min")), days: toDays(f.getAll("days")), if: ifPart(f.get("if")), then: thenPart(f.get("then")) }); const old = mainGoal(), up = f.get("status") === "main" && old !== x, won = f.get("status") === "done" && x.status !== "done"; if (f.get("status") !== x.status) setStatus(x.id, f.get("status"));
    save_(); if (won) { V.won = x.id; go("reached"); } else { draw(0); live(); if (up) plant(); } toast(won ? "Reached" : up && old ? `Main goal changed. The old one ${old.status === "side" ? "runs on the side" : "waits"}.` : id ? "Saved" : "Goal added", u);
  }, "Save", id ? del("delgoal", id) : "");
}
function blockSheet(id, d, done) {
  const m = mainGoal() || {}, b = S.blocks.find(x => x.id === id) || { date: d, time: "", min: 30, title: "", goal: done || blocksOn(d).some(x => x.goal === m.id) ? "" : m.id || "", done: !!done }, gs = S.goals.filter(g => active().includes(g) || g.id === b.goal || done), sq = done ? squares().filter(q => !q.id) : [];
  sheet(id ? "Change it" : done ? "What did you do?" : "Add to " + LONG[dow(d)], (gs.length || sq.length ? F("Goal", `<select class="f-in" name="goal"><option value="">Something else</option>${gs.map(g => `<option value="${g.id}"${g.id === b.goal ? " selected" : ""}>${esc(g.title)}</option>`).join("")}${sq.map(q => `<option value="${q.a}.${q.i}">${esc(q.text)}</option>`).join("")}</select>`) : "")
    + F("What exactly?", inp("title", b.title, gs.length && b.goal ? "Leave empty to use the goal’s name" : "Read twenty pages", "text", 'maxlength="200"')) + F("Day", inp("date", b.date, "", "date")) + times(b) + `<label class="check"><input type="checkbox" name="done"${b.done ? " checked" : ""}><span>Done</span></label>`,
  f => {
    let g = f.get("goal") || ""; const t = f.get("title").trim(), sqr = /^([0-7])\.([0-7])$/.exec(g); if (!g && !t) return bad(gs.length || sq.length ? "Pick a goal or write what it is." : "Write what it is."); if (!isDate(f.get("date"))) return bad("Pick a day."); if (sqr) g = (takeSquare(+sqr[1], +sqr[2]) || { id: "" }).id; // a wish from the grid becomes a goal
    const p = { date: f.get("date"), time: f.get("time"), min: toMin(f.get("min")), title: t, goal: g, done: !!f.get("done") }, was = b.done; if (id) move(id, p); else S.blocks.push(newBlock({ ...p, extra: !!done })); sync(); if (p.done && !was) cheer();
  }, "Save", id ? del("delblock", id) : "");
}
function fixedSheet(id, preset) {
  const q = PRE.find(p => p[0] === preset), x = S.fixed.find(f => f.id === id) || (q ? { title: q[0], days: q[1], time: q[2], min: q[3] } : { title: "", days: [], time: "18:00", min: 60 });
  sheet(id ? "Change it" : "What’s fixed every week?", `${F("Name", inp("title", x.title, "For example: choir", "text", 'maxlength="120"'))}${dayPick(x.days)}<div class="two">${F("From", inp("time", x.time, "", "time", `data-was="${x.time}"`))}${F("To", inp("to", endTime(x), "", "time"))}</div>`, f => {
    const t = f.get("title").trim(), a = f.get("time"), b = f.get("to"), days = toDays(f.getAll("days")); if (!t) return bad("Give it a name."); if (!days.length) return bad("Pick at least one day."); if (!a || !b || a === b) return bad("Set when it starts and ends."); const long = (mins(b) - mins(a) + 1440) % 1440; if (long > 960) return bad("The end is before the start.");
    const n = newFixed({ id: id || uid(), title: t, days, time: a, min: long }), i = S.fixed.findIndex(y => y.id === id); if (i < 0) S.fixed.push(n); else S.fixed[i] = n; sync();
  }, "Save", id ? del("delfixed", id) : "");
}
function pasteSheet() {
  sheet("Add a plan from an AI", F("Paste the whole answer here", `<textarea class="f-in" name="t" style="min-height:170px" spellcheck="false"></textarea>`, "You see everything before it’s added."), f => {
    const o = findJson(f.get("t")); if (!o) return bad("There is no plan in this text. Copy the whole block that starts with { and ends with }, or ask the AI to write the plan again.");
    const ps = fromAi(o), used = [], tw = ps.map(p => { const g = twin(p, used); if (g) used.push(g.id); return g; });
    sheet("Is this what you want?", ps.map((p, i) => `<label class="check plan"><input type="checkbox" name="p" value="${i}" checked><span><strong>${esc(p.title)}</strong>${whenText(p) ? `<em>${esc(whenText(p))}</em>` : ""}${p.if && p.then ? `<em>If ${esc(p.if)}, then ${esc(p.then)}.</em>` : ""}${p.steps.length ? `<em class="small">${p.steps.map(s => esc(s.t)).join(" · ")}</em>` : ""}${tw[i] ? `<em class="small">This updates “${esc(tw[i].title)}”.</em>` : ""}</span></label>`).join(""), g => {
      const pick = g.getAll("p").map(Number); if (!pick.length) return bad("Tick at least one goal."); const u = snap(); addPlans(pick.map(i => ps[i])); save_(); go(mainGoal() ? "aim" : "choose"); toast(many(pick.length, "goal") + " added", u);
    }, "Add to the planner"); return false;
  }, "Show the plan");
}
async function copy(t) { try { await navigator.clipboard.writeText(t); return true; } catch { const x = document.createElement("textarea"); x.value = t; x.style.cssText = "position:fixed;opacity:0"; document.body.append(x); x.select(); let ok = false; try { ok = document.execCommand("copy"); } catch { /* shown by hand below */ } x.remove(); return ok; } }

/* ---------- files and paper ---------- */
async function give(name, type, text) { // the share sheet works best on phones, a normal download everywhere else
  const file = new File([text], name, { type });
  if (touch() && navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file] }); return true; } catch (e) { if (e.name === "AbortError") return false; } }
  const u = URL.createObjectURL(file), a = document.createElement("a"); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); return true;
}
const backupSheet = () => sheet("Save a backup", `<p>The file holds all your goals, weeks and notes. Keep it somewhere outside this device.</p>${canLock() ? F("Password, if you want one", inp("pw", "", "", "password", 'autocomplete="new-password"'), "You can leave this empty. If you set one and forget it, nobody can open the file, not even you.") : ""}`, async f => {
  const was = S.saved; S.saved = now(); try { if (!await give(`goal-planner-backup-${now()}.json`, "application/json", JSON.stringify(await makeBackup(f.get("pw") || ""), null, 1))) { S.saved = was; return false; } } catch { S.saved = was; return bad("The backup could not be saved in this browser."); }
  sync(); toast("Backup saved");
}, "Save the file");
const restoreSheet = () => sheet("Open a backup", `${hasData() ? `<p class="err">This replaces everything that is in the planner now.</p>` : ""}${F("Backup file", `<input class="f-in" type="file" name="file" accept=".json,application/json">`)}${F("Password, if the file has one", inp("pw", "", "", "password"))}`, async f => {
  let o; try { o = JSON.parse(await f.get("file").text()); } catch { return bad("Pick a backup file from this planner."); }
  try { const st = await openBackup(o, f.get("pw")), u = snap(); S = st; weeks(); save_(); go("today"); toast("Backup opened", u); } catch (e) { return bad({ "needs-password": "This file needs its password.", "wrong-password": "The password doesn’t fit this file.", damaged: "This file is damaged.", "no-crypto": "This browser can’t open files with a password." }[e.message] || "This is not a backup from this planner."); }
}, "Open");
function icsSheet() {
  const ds = weekDays(V.ws), o = { week: S.blocks.filter(b => ds.includes(b.date)), plan: S.blocks.filter(b => b.date >= now()), did: S.blocks.filter(b => b.done) }, pre = ["week", "plan", "did"].find(k => o[k].length) || "week";
  sheet("Calendar file", `${F("What goes in?", `<select class="f-in" name="k">${[["week", "Week " + weekName(V.ws)], ["plan", "Everything planned from today"], ["did", "Everything I did"]].map(([k, n]) => `<option value="${k}"${k === pre ? " selected" : ""}>${n} (${o[k].length})</option>`).join("")}</select>`)}<label class="check"><input type="checkbox" name="n"><span>Hide the names. Every entry is called “Focus time”.</span></label><p class="small">Open the file with your calendar app. If that calendar syncs online, the entries go to its provider.</p>`, async f => { const b = o[f.get("k")]; if (!b.length) return bad("There is nothing in there yet."); return give(`goal-planner-${f.get("k")}.ics`, "text/calendar", ics(b, !!f.get("n"))); }, "Save the file");
}
/* ---------- on paper ---------- */
/* One landscape page each: the week with room to write and the three questions, and the grid, also empty to fill in by hand. */
function sheetOf(to, kind) {
  const put = (cls, title, text, body) => { const m = mainGoal(), end = day(m ? m.until : phase(now()).until); to.innerHTML = `<section class="${cls}"><header><div><h2>${title}</h2><p>${text}</p></div>${m ? `<div class="pt"><b>${esc(m.title)}</b><span>Main goal until ${end}</span>${m.if && m.then ? `<span>If ${esc(m.if)}, then ${esc(m.then)}.</span>` : ""}</div>` : `<div class="pt no"><span>This one comes first until ${end}:</span></div>`}<div class="pp"></div></header>${body}</section>`;
    Penguin(to.querySelector(".pp"), { size: 68 }).draw({ t: 0, wave: 1, phase: .2 }); };
  if (kind === "week") {
    const r = S.reviews[weekKey(V.ws)] || {}, item = x => x.kind === "fixed" ? `<p class="x">${hm(x.time)} ${esc(x.title)}</p>` : `<p class="${x.main ? "m" : ""}"><i>${x.done ? "✓" : ""}</i>${x.time ? hm(x.time) + " " : ""}${esc(x.title)}</p>`;
    return put("pw", `${weekName(V.ws)} ${add(V.ws, 6).slice(0, 4)}`, "Tick off what you did. A missed day costs you nothing.", `<div class="pl">${weekDays(V.ws).map(d => `<div class="${pale(dow(d))}" style="${tint(dow(d))}"><b>${DAY[dow(d)]}<small>${fmt(d, { day: "numeric", month: "short" })}</small></b><div>${dayItems(d).map(item).join("")}</div></div>`).join("")}</div>
<footer>${[["well", "What went well?", 1], ["dropped", "What got dropped?", 5], ["change", "What do you change next week?", 3]].map(([k, h, c]) => `<div style="${tint(c)}"><b>${h}</b><p>${esc(r[k] || "")}</p></div>`).join("")}</footer>`);
  }
  const n = wishes().length, tiny = (t, a = 44, b = 90) => t.length > b ? "s2" : t.length > a ? "s1" : "", name = i => tiny(areaName(i), 14, 36);
  put("pg", S.year, n ? "All your ideas for the year. One comes first, the others wait." : "Write down what you want from the year. Empty squares are fine. Then circle the one that comes first.", `<div class="p9">${nine(b => b === 4 ? `<div class="home">${nine(q => q === 4 ? `<b>${S.year}</b>` : `<p style="${tint(at(q))}" class="${name(at(q))}${pale(at(q))}">${esc(areaName(at(q)))}</p>`)}</div>` : `<div style="${tint(at(b))}" class="${pale(at(b))}">${nine(q => q === 4 ? `<b class="${name(at(b))}">${esc(areaName(at(b)))}</b>` : `<p class="${tiny(S.areas[at(b)].steps[at(q)])}">${esc(S.areas[at(b)].steps[at(q)])}</p>`)}</div>`)}</div>`);
}
/* Some browsers and frames ignore print() without a word. Then the picture is the way to the paper. */
let printed = false; const leafNow = () => V.at === "print" ? V.leaf : S.blocks.length ? "week" : "grid";
addEventListener("beforeprint", () => { printed = true; sheetOf($("#paper"), leafNow()); });
function printNow() { sheetOf($("#paper"), leafNow()); printed = false; try { print(); } catch { /* not allowed here */ } setTimeout(() => { if (!printed) toast("This browser doesn’t let the page print. Save it as a picture instead."); }, 700); }
/* The sheet as a picture: the browser draws the same HTML inside an SVG, that gives the pixels. */
async function pictureOf(kind) {
  const W = 1123, H = 794, k = 2.4, box = document.createElement("div"); box.className = "paper leaf"; sheetOf(box, kind);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><style><![CDATA[${$("style").textContent}]]></style><foreignObject width="${W}" height="${H}">${new XMLSerializer().serializeToString(box)}</foreignObject></svg>`;
  const img = new Image(); img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg); await img.decode(); const c = document.createElement("canvas"), g = c.getContext("2d"); c.width = W * k; c.height = H * k;
  for (let i = 0; i < 2; i++) { g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height); await new Promise(r => setTimeout(r, 120)); } // some browsers need a second go until the fonts are there
  return new Promise((yes, no) => c.toBlob(b => b ? yes(b) : no(new Error("no picture")), "image/png"));
}
async function savePicture() {
  try { if (await give(V.leaf === "week" ? `goal-planner-week-${V.ws}.png` : `goal-planner-grid-${S.year}.png`, "image/png", await pictureOf(V.leaf))) toast("Picture saved"); } catch { toast("This browser can’t make the picture. A screenshot works too."); }
}

/* ---------- what the buttons do ---------- */
const plant = () => { if (V.at === "choose") { Stage.show("flag", { plant: 0, label: short(mainGoal().title) }); Stage.play("plant", 1900, {}, 1); } };
const choose = (g, u) => { setStatus(g.id, "main"); save_(); draw(1); plant(); around(); toast("Main goal chosen", u); };
const pop = id => { const t = id && $(`.lanes .tag[data-id="${id}"]`); if (t) t.classList.add("pop"); };
const asked = () => { if (V.gave) return; V.gave = true; draw(0); Stage.play("give", 2600, {}, 1); };
const plan = p => { const m = mainGoal(); if (m) { setPlan(m.id, p); sync(); } };
const act = {
  go: b => go(b.dataset.k, { n: b.dataset.n, d: +b.dataset.d || 0 }), ret: () => go(V.at === "print" ? V.from || "more" : V.ret || "more", { d: -1 }), next: () => { V.ws = add(V.back, 7); go("week", { d: 1 }); },
  step: b => { const n = +b.dataset.n, m = mainGoal(); go(n === 1 ? (wishes().length ? "grid" : "areas") : n === 2 ? "choose" : n === 3 ? (m && !m.days.length && !S.blocks.some(x => x.goal === m.id) ? "fixed" : "week") : "tick"); },
  lookback: b => { V.back = b.dataset.k; go("tick"); }, wkpick: b => { V.wk = b.dataset.k; draw(0); }, why: b => { const w = WHY[b.dataset.k]; sheet(w[0], w[1]()); },
  close: () => $("#sheet").close(), plat: b => { V.plat = b.dataset.k; draw(0); }, install: async () => { const e = installEvt; installEvt = null; if (e) { e.prompt(); await e.userChoice; } draw(0); },
  makemain: () => { $("#sheet [name=status]").value = "main"; $("#sheet .row:last-child .btn.go").click(); },
  share: async () => { const url = "https://kopkascanvas.com/goal-planner/"; if (navigator.share) { try { await navigator.share({ title: "Goal Planner", url }); } catch { /* closed again */ } } else if (await copy(url)) toast("Link copied"); },
  copyai: async () => { const t = aiText($("#skill").textContent); if (await copy(t)) { asked(); toast("Copied. Paste it into your AI."); } else sheet("Copy this text", `<textarea class="f-in" readonly style="min-height:260px">${esc(t)}</textarea>`); },
  paste: pasteSheet, goal: b => { let id = b.dataset.id; if (!id && b.dataset.n) { id = takeSquare(+b.dataset.n, +b.dataset.i).id; save_(); } goalSheet(id); },
  pick: b => { const u = snap(); choose(b.dataset.id ? goal(b.dataset.id) : takeSquare(+b.dataset.n, +b.dataset.i), u); },
  again: b => { const u = snap(); again(b.dataset.id); save_(); go("today"); toast("Three more months", u); }, reached: b => { const u = snap(); setStatus(b.dataset.id, "done"); save_(); V.won = b.dataset.id; go("reached", { d: 1 }); toast("Marked as reached", u); }, letgo: b => { const u = snap(); setStatus(b.dataset.id, "later"); save_(); go("choose"); toast("It waits for you", u); },
  delgoal: b => { const u = snap(); removeGoal(b.dataset.id); act.close(); sync(); toast("Goal deleted", u); },
  wk: b => { const k = b.dataset.k, n = +b.dataset.n; V[k] = n ? add(V[k], n) : weekStart(now()); draw(0); live(); },
  wd: b => { const m = mainGoal(), n = +b.dataset.n; plan({ days: m.days.includes(n) ? m.days.filter(x => x !== n) : [...m.days, n], ...(m.time ? {} : { time: "07:30" }) }); }, len: b => plan({ min: +b.dataset.n }), settime: b => plan({ time: b.dataset.k }), cue: b => { plan({ if: b.dataset.k }); const e = $("#page [data-k=then]"); if (e && !e.value) e.focus({ preventScroll: true }); },
  tap: b => { const d = b.dataset.d, m = mainGoal(); V.fresh = null; if (d < now()) return blockSheet(null, d, true); if (!m || blocksOn(d).some(x => x.goal === m.id)) return blockSheet(null, d); toggleDay(m.id, d); sync(); Stage.play("push", 1200, {}, 1); pop((blocksOn(d).find(x => x.goal === m.id) || {}).id); },
  tick: b => { const x = S.blocks.find(y => y.id === b.dataset.id); if (!x) return; x.done = !x.done; V.fresh = null; const r = b.getBoundingClientRect(); sync(); if (x.done) cheer({ getBoundingClientRect: () => r }, wool(x) === "#ffffff" ? "#8dbdf3" : wool(x)); },
  block: b => blockSheet(b.dataset.id), did: b => blockSheet(null, b.dataset.d, true), delblock: b => { const u = snap(); S.blocks = S.blocks.filter(x => x.id !== b.dataset.id); act.close(); sync(); toast("Deleted", u); },
  shift: b => { const u = snap(); move(b.dataset.id, { time: b.dataset.k }); sync(); pop(b.dataset.id); toast("Moved to " + hm(b.dataset.k), u); },
  fixed: b => fixedSheet(b.dataset.id, b.dataset.k), delfixed: b => { const u = snap(); S.fixed = S.fixed.filter(x => x.id !== b.dataset.id); act.close(); sync(); toast("Deleted", u); },
  fillweek: () => { const u = snap(), ids = S.blocks.map(b => b.id), n = place(V.ws); V.fresh = S.blocks.filter(b => !ids.includes(b.id)).map(b => b.id); sync(); V.fresh = null; Stage.play("push", 1500, {}, 1); toast(many(n, "entry", "entries") + " added", u); }, copyweek: () => { const u = snap(), n = copyWeek(V.ws); sync(); toast(n ? "Last week copied" : "There was nothing to copy", u); },
  backup: backupSheet, restore: restoreSheet, ics: icsSheet, leaf: b => { V.leaf = b.dataset.k; V.from = V.at; go("print", { d: 1 }); }, print: printNow, picture: savePicture,
  getskill: async () => { if (await give("goal-planner-skill.zip", "application/zip", zipOf([["goal-planner/SKILL.md", $("#skill").textContent]]))) { asked(); toast("Skill file saved. Now add it to your AI app."); } },
  copygoal: async () => { const t = aiText("Please use the goal-planner skill."); if (await copy(t)) { asked(); toast("Copied. Paste it into your AI app."); } else sheet("Copy this text", `<textarea class="f-in" readonly style="min-height:260px">${esc(t)}</textarea>`); },
  wipe: () => { sheet("Delete everything?", `<p>This removes all goals, weeks and notes from this device. A backup file is the only way to get them back.</p>`, () => { S = blank(); try { localStorage.removeItem(KEY); } catch { /* nothing was stored */ } V.area = 0; V.back = weekStart(now()); V.ws = openAt(); go("hello"); }, "Delete everything"); $("#sheet [data-a=close]").focus(); }
};
document.addEventListener("click", e => { const b = e.target.closest("[data-a]"); if (b && act[b.dataset.a]) { e.preventDefault(); act[b.dataset.a](b); } });
let busy = false; $("#sheet").addEventListener("submit", async e => { e.preventDefault(); if (!onOk || busy) return; const mine = onOk, f = new FormData(e.target); busy = true; try { if (await mine(f) !== false && onOk === mine) $("#sheet").close(); } finally { busy = false; } });
$("#sheet").addEventListener("close", () => { onOk = null; const e = from && $("#box " + from); if (e && !document.activeElement.closest("#box")) e.focus({ preventScroll: true }); from = null; });
$("#sheet").addEventListener("click", e => { if (e.target === $("#sheet") && !onOk) $("#sheet").close(); }); // a tap next to a sheet that only explains something closes it
document.addEventListener("submit", e => { if (e.target.dataset.f === "quick") { e.preventDefault(); const t = $("#quick").value.trim(); if (!t) return $("#quick").focus(); const u = snap(), g = newGoal({ title: t }); S.goals.push(g); choose(g, u); } });
document.addEventListener("input", e => {
  const t = e.target, k = t.dataset.in; if (t.type === "time") t.setAttribute("value", t.value); // the hint for an empty time goes by this attribute
  if (k === "cell") { const a = +t.dataset.n, i = +t.dataset.i, v = t.value.replace(/\n/g, " "), was = i < 0 ? "" : S.areas[a].steps[i]; if (i < 0) S.areas[a].name = v; else S.areas[a].steps[i] = v; $$(`[data-in=cell][data-n="${a}"][data-i="${i}"]`).forEach(x => { if (x !== t || x.value !== v) x.value = v; }); save_(); fit(t); small(t); if (i >= 0 && Stage.name === "fish") Stage.set({ bite: v ? 1 : 0 }); if (!was !== !v) V.fishing = v ? a : -1; }
  if (k === "rev") { const w = weekKey(V.back); S.reviews[w] = { well: "", dropped: "", change: "", ...S.reviews[w], [t.dataset.k]: t.value }; save_(); const n = $("#foot .btn.go"); if (n && n.dataset.k !== "today") n.firstChild.textContent = t.value.trim() ? "Next" : "Skip"; if (room()) Stage.settle(); }
  if (k === "main") { const m = mainGoal(); if (m) { m[t.dataset.k] = t.value; save_(); if (V.at === "cue") { const n = $("#foot .btn.go"); if (n) n.firstChild.textContent = m.if.trim() && m.then.trim() ? "Next" : "Skip for now"; } if (t.tagName === "TEXTAREA" && room()) Stage.settle(); } }
});
document.addEventListener("change", e => {
  const t = e.target, k = t.dataset.in, m = mainGoal();
  if (t.name === "goal" && t.closest("#sheet")) $("#sheet [name=title]").placeholder = t.value ? "Leave empty to use the goal’s name" : "Read twenty pages";
  if (t.dataset.was) { const to = $("#sheet [name=to]"); if (t.value && to.value > t.dataset.was && to.value <= t.value) { const n = Math.min(mins(t.value) + 60, 1439); to.value = pad(Math.floor(n / 60)) + ":" + pad(n % 60); to.setAttribute("value", to.value); } if (t.value) t.dataset.was = t.value; } // the end never stays behind the start
  if (k === "cell") {
    const n = +t.dataset.n; if (+t.dataset.i >= 0 && t.value.trim() && !S.areas[n].name.trim()) { S.areas[n].name = idea(n); $$(`[data-in=cell][data-n="${n}"][data-i="-1"]`).forEach(x => { x.value = S.areas[n].name; }); } // the suggestion becomes the name
    leaveSquare(n, +t.dataset.i); save_(); bar(); around(); Stage.set({ bite: 0 });
    if (Stage.name === "fish" && V.fishing === n && t.value.trim()) { V.fishing = -1; const all = wishes(), c = WOOL[n]; all.splice(all.lastIndexOf(c), 1); Stage.play("pull", 1700, { colour: c, bucket: all }, 0, () => Stage.set({ bucket: wishes() })); } }
  if (k === "main" && m) { if (t.dataset.k === "if" || t.dataset.k === "then") setPlan(m.id, { [t.dataset.k]: t.value }); syncLater(); }
  if (k === "plan" && m) { setPlan(m.id, { [t.dataset.k]: t.dataset.k === "min" ? +t.value : t.value }); syncLater(); }
  if (k === "set") { const n = Math.round(+t.value); if (t.dataset.k === "year") { if (n >= 2000 && n < 2200) S.year = n; } else if (t.dataset.k === "sun") { S.sun = n === 1; V.back = weekStart(now()); V.ws = openAt(); } else S.lookback = n; sync(); }
});
document.addEventListener("keydown", e => {
  if (e.key !== "Enter" || e.shiftKey || e.isComposing || e.keyCode === 229 || !e.target.dataset) return; const k = e.target.dataset.in;
  if (k === "cell") { e.preventDefault(); const c = $$("#page [data-in=cell]").filter(x => x.dataset.i >= 0), n = c[c.indexOf(e.target) + 1]; if (n) n.focus(); else e.target.blur(); }
  if (k === "main" && e.target.tagName === "INPUT") { e.preventDefault(); const c = $$("#page input"), n = c[c.indexOf(e.target) + 1]; if (n) n.focus(); else { e.target.blur(); const b = $("#foot .btn.go"); if (b) b.focus(); } }
});

/* ---------- sizes, keyboard, start ---------- */
const grow = CSS.supports("field-sizing", "content"); // older browsers: let the text fields in the grid grow by hand
const fit = one => { if (!grow) (one ? [one] : $$("#page .cell textarea")).forEach(t => { t.style.height = "auto"; t.style.height = t.scrollHeight + "px"; }); };
/* A word that is too long for its square gets smaller type instead of a break in the middle. */
const small = (at = $("#page")) => (at.matches("textarea") ? [at] : at.querySelectorAll(".cell textarea, .tile > span:first-child")).forEach(e => { e.style.fontSize = ""; const c = getComputedStyle(e), text = e.value || e.placeholder || e.textContent, w = Math.max(0, ...text.split(/[\s-]+/).map(x => textWidth(x, `${c.fontWeight} ${c.fontSize} ${c.fontFamily}`))) * (e.value === "" && e.dataset.i >= 0 ? .88 : 1), free = e.parentNode.clientWidth - 2 * parseFloat(getComputedStyle(e.value === undefined ? e.parentNode : e).paddingLeft) - 1; if (w > free) e.style.fontSize = Math.max(9.5, parseFloat(c.fontSize) * free / w).toFixed(1) + "px"; });
const view = window.visualViewport; let tall = innerHeight;
function typing() { // the keyboard of a phone is open: the box moves up and gets as high as what's left
  const f = document.activeElement, h = view ? view.height : innerHeight, on = touch() && (!Stage.geo.side || h > 300) && !!f && /^(INPUT|TEXTAREA)$/.test(f.tagName) && !!f.closest("#box") && h < tall * .8, was = root.dataset.typing === "1";
  if (on) { root.style.setProperty("--vv", Math.round(h) + "px"); root.style.setProperty("--vt", Math.round(view ? view.offsetTop : 0) + "px"); } if (on === was) return; root.dataset.typing = on ? "1" : ""; if (on) setTimeout(() => { if (document.activeElement === f) f.scrollIntoView({ block: "nearest" }); }, 260); else { scrollTo(0, 0); if (room()) Stage.settle(); }
}
if (view) { view.addEventListener("resize", typing); view.addEventListener("scroll", typing); } document.addEventListener("focusin", () => setTimeout(typing, 60)); document.addEventListener("focusout", () => setTimeout(typing, 80));
Stage.hold = () => { const f = document.activeElement; return touch() && innerHeight < tall * .8 && !!f && /^(INPUT|TEXTAREA)$/.test(f.tagName) ? (typing(), true) : (tall = innerHeight, false); }; // some browsers make the whole page smaller for the keyboard
Stage.onsize = () => draw(0);

document.body.classList.add("boot"); $("#big").textContent = S.year; Stage.init();
{ const m = mainGoal(), t = now(), hash = location.hash.slice(1); V.setup = !S.blocks.length; const k = SC[hash] && hasData() ? hash : !hasData() ? "hello" : m && m.until < t ? "over" : m ? "today" : S.blocks.length || S.goals.length ? "today" : "areas"; V.at = k; if (SC[k].needs === "main" && !m) V.at = "choose";
  Stage.layout(SC[V.at].kind || "normal", 0); Stage.refit(); draw(0); $("#page").className = "fwd"; go(V.at, { quiet: true, d: 1 }); try { history.replaceState({ at: V.at, area: 0 }, ""); } catch { /* some frames don't allow it */ } }
requestAnimationFrame(() => requestAnimationFrame(() => document.body.classList.remove("boot")));
document.fonts.ready.then(() => { if (V.at !== "hello") draw(0); });
addEventListener("storage", e => { if (e.key === KEY || e.key === null) { S = load(); weeks(); if (!$("#sheet").open) { draw(0); live(); } } });
addEventListener("beforeinstallprompt", e => { e.preventDefault(); installEvt = e; if (V.at === "install") draw(0); });
let today = now(); document.addEventListener("visibilitychange", () => { if (!document.hidden && now() !== today) { if (V.ws === weekStart(today)) V.ws = weekStart(now()); today = now(); V.back = reviewDue() || weekStart(today); if (!$("#sheet").open) { draw(0); live(); } } });
if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost") && window.top === window) navigator.serviceWorker.register("sw.js").catch(() => {});
})();
