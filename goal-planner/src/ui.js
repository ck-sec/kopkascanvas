/* Everything on the screen. The logic is in core.js, the penguin in penguin.js, the lanes between the steps in track.js. */
(() => {
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
/* The eight areas use the seven lane colours and ink. First the ground, then the text on it. */
const COL = [["var(--l0)", "var(--ink)"], ["#27804a", "#fff"], ["var(--l2)", "var(--ink)"], ["var(--l3)", "var(--ink)"], ["#fff", "var(--ink)"], ["var(--l5)", "var(--ink)"], ["var(--l6)", "#fff"], ["var(--ink)", "#fff"]];
const tint = i => `--c:${COL[i][0]};--t:${COL[i][1]}`, IDEAS = ["Health", "Languages", "Work", "Money", "People", "Home", "Fun", "Mind"];
const LONG = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const TICK = '<i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.8 4.6 4.7L19 7"/></svg></i>';
const chev = d => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d < 0 ? "m14.5 5.5-6.5 6.5 6.5 6.5" : "m9.5 5.5 6.5 6.5-6.5 6.5"}"/></svg>`;
/* A new plan made from Friday on is for the next week. Once there is something in this week, this week opens. */
const openAt = () => { const w = weekStart(now()); return S.blocks.some(b => b.date >= w && b.date < add(w, 7)) ? w : weekStart(add(now(), S.sun ? 2 : 3)); };
const V = { ws: openAt(), back: reviewDue() || weekStart(now()), area: null, day: now(), month: now().slice(0, 7), plat: "", wide: innerWidth >= 900 };
const standalone = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true, saved = location.protocol === "file:";
const platform = () => { const u = navigator.userAgent; return /iPhone|iPad|iPod/.test(u) || (/Macintosh/.test(u) && navigator.maxTouchPoints > 1) ? "iphone" : /Android/.test(u) ? "android" : "computer"; };
const day = (d, o = { day: "numeric", month: "long" }) => fmt(d, o), hm = t => clock(t).replace(/^0(\d)/, "$1");
/* A tile keeps its suggested name while others are typed. Only when somebody took that very name does it get another one. */
const MORE = ["Learning", "Family", "Body", "Projects", "Travel", "Calm", "Music", "Garden"];
const idea = i => { const used = S.areas.map(a => bare(a.name)), taken = j => used.includes(bare(IDEAS[j])); return taken(i) ? MORE.filter(x => !used.includes(bare(x)))[S.areas.slice(0, i).filter((a, j) => !a.name && taken(j)).length] : IDEAS[i]; };
let installEvt = null;

/* ---------- what the studies say, one card per step ---------- */
const SRC = {
  ohtani: ["nippon.com", "https://nippon.com/en/japan-topics/g01204"], plan6: ["Dalton and Spiller, 2012", "https://www.eurekalert.org/news-releases/749027"],
  huberman: ["Huberman Lab goals toolkit", "https://www.hubermanlab.com/newsletter/toolkit-for-setting-achieving-goals"], done: ["Masicampo and Baumeister, 2011", "https://pubmed.ncbi.nlm.nih.gov/21688924/"],
  ifthen: ["Gollwitzer and Sheeran, 2006", "https://cancercontrol.cancer.gov/brp/research/constructs/implementation-intentions"], habit: ["University College London, 2009", "https://www.ucl.ac.uk/news/2009/aug/how-long-does-it-take-form-habit"],
  progress: ["American Psychological Association, 2015", "https://www.apa.org/news/press/releases/2015/10/progress-goals"], conflict: ["Frontiers in Psychology, 2017", "https://www.frontiersin.org/articles/10.3389/fpsyg.2017.02011"],
  skips: ["UCLA Anderson Review", "https://anderson-review.ucla.edu/emergency-reserves/"], start: ["Oscarsson and colleagues, 2020", "https://pmc.ncbi.nlm.nih.gov/articles/PMC7725288"], dopamine: ["Review on dopamine and prediction errors", "https://pmc.ncbi.nlm.nih.gov/articles/PMC4759499/"]
};
const src = k => `<a href="${SRC[k][1]}" target="_blank" rel="noopener">${SRC[k][0]}</a>`;
const why = (k, a, b, c) => `<details class="why" data-o="${k}"><summary>Why this step?</summary><dl><div><dt>What many people do</dt><dd>${a}</dd></div><div><dt>What we know</dt><dd>${b}</dd></div><div><dt>What the planner does</dt><dd>${c}</dd></div></dl></details>`;

/* ---------- small pieces ---------- */
const at = p => p < 4 ? p : p - 1; // position 0 to 8 in a 3x3 square, without the middle
const cell = (a, i) => `<label class="cell${i < 0 ? " mid" : ""}" style="${tint(a)}"><textarea rows="1" maxlength="${i < 0 ? 80 : 160}" data-in="cell" data-n="${a}" data-i="${i}" aria-label="${i < 0 ? "Area " + (a + 1) : esc(S.areas[a].name || "Area " + (a + 1)) + ", square " + (i + 1)}" placeholder="${i < 0 && !S.areas[a].name ? idea(a) : ""}" enterkeyhint="next">${esc(i < 0 ? S.areas[a].name : S.areas[a].steps[i])}</textarea></label>`;
const nine = f => Array.from({ length: 9 }, (_, p) => f(p)).join("");
const weekBar = (k, ws) => { const c = weekStart(now()), n = ws === c ? "This week" : ws === add(c, 7) ? "Next week" : ws === add(c, -7) ? "Last week" : ""; return `<div class="weekbar"><button class="btn icon" data-a="wk" data-k="${k}" data-n="-7" aria-label="Previous week">${chev(-1)}</button><div><b>${n || `<button data-a="wk" data-k="${k}" data-n="0" style="text-decoration:underline">Back to this week</button>`}</b><br>${weekName(ws)}</div><button class="btn icon" data-a="wk" data-k="${k}" data-n="7" aria-label="Next week">${chev(1)}</button></div>`; };
const tickBtn = b => `<button class="tick" role="checkbox" aria-checked="${b.done}" data-a="tick" data-id="${b.id}" aria-label="Done: ${esc(b.title)}, ${LONG[dow(b.date)]}">${TICK}</button>`;
const span = x => x.len ? `<i class="len" style="left:${x.len[0]}px;width:${x.len[1]}px"></i>` : ""; // from when to when, under the tag
const tag = x => { const pos = x.x === undefined ? "" : ` at" style="left:${x.x}px;top:${x.y}px;width:${x.w}px`; return x.kind === "fixed" ? `<div class="tag fix${pos}"><button class="name" data-a="fixed" data-id="${x.id}"><b dir="auto">${esc(x.title)}</b><span>${hm(x.time)}</span></button>${span(x)}</div>`
  : `<div class="tag${x.main ? " main" : ""}${pos}" data-id="${x.id}">${x.date <= now() ? tickBtn(x) : ""}<button class="name" data-a="block" data-id="${x.id}"><b dir="auto">${esc(x.title)}</b>${x.time ? `<span>${hm(x.time)}</span>` : ""}</button>${span(x)}</div>`; };
/* On wide screens the lanes are a time axis: every tag sits where its hour is, and tags that would overlap get a second row. */
let pen2d; const textWidth = t => { pen2d = pen2d || document.createElement("canvas").getContext("2d"); pen2d.font = "700 15.5px Text, sans-serif"; return pen2d.measureText(t).width; };
function axis(rows) {
  const all = rows.flat().filter(x => x.time), a = Math.min(6, ...all.map(x => Math.floor(mins(x.time) / 60))), b = Math.max(22, ...all.map(x => Math.min(24, Math.ceil((mins(x.time) + x.min) / 60)))), W = innerWidth, pad_ = parseFloat(getComputedStyle($(".wrap")).paddingLeft);
  const left = Math.max(0, (document.documentElement.clientWidth - 1120) / 2) + pad_ + Math.min(96, Math.max(50, W * .07)) - 12, w = document.documentElement.clientWidth - left - Math.max(pad_, 58) - 8, px = m => (Math.min(m / 60, b) - a) / (b - a) * w, endOf = x => px(mins(x.time) + x.min) + 8;
  const put = row => { const ends = []; row.forEach(x => { let r = ends.findIndex(e => e + 5 <= x.x); if (r < 0) r = ends.length; ends[r] = x.x + x.w; x.r = r; }); return ends.length; };
  const high = rows.map(it => { const row = [...it].sort((p, q) => (p.time || "").localeCompare(q.time || "")); row.forEach(x => { const own = Math.ceil(textWidth(x.title) + (x.time ? textWidth(hm(x.time)) + 6 : 0)) + 26 + (x.kind === "block" && x.date <= now() ? 29 : 0), long = x.time ? px(mins(x.time) + x.min) - px(mins(x.time)) - 4 : 0; x.w = Math.round(Math.min(w, Math.max(own, long))); x.x = Math.round(Math.min(w - x.w, x.time ? px(mins(x.time)) : 0)) + 8; });
    let n = put(row); if (n > 1) { // a name that is longer than its time moves to the left before the lane gets a second row, the bar below it stays at the real time
      const was = row.map(x => x.x); for (let i = row.length - 2; i >= 0; i--) { const x = row[i], y = row[i + 1], to = y.x - 5 - x.w; if (x.time && x.x > to && to >= 8 && to + x.w > endOf(x) - 9 && mins(x.time) + x.min <= mins(y.time)) x.x = to; }
      const m = put(row); if (m < n) n = m; else { row.forEach((x, i) => { x.x = was[i]; }); put(row); }
    }
    n = Math.max(1, n); const h = Math.max(62, n * 46 + 10); it.forEach(x => { x.y = Math.round((h - n * 46 + 6) / 2 + x.r * 46); if (x.time) x.len = [Math.round(px(mins(x.time))) + 8 - x.x, Math.max(6, Math.round(px(mins(x.time) + x.min) - px(mins(x.time))))]; }); return h; });
  return { high, hours: `<div class="hours" aria-hidden="true">${Array.from({ length: Math.floor((b - a) / 2) + 1 }, (_, i) => a + i * 2).filter(h => h < b).map(h => `<span style="left:${Math.round(px(h * 60)) + 8}px">${hm(pad(h) + ":00")}</span>`).join("")}</div>` };
}
const didRow = (b, withDay) => `<li class="${isMain(b) ? "m" : ""}" style="--c:${dow(b.date) === 4 ? "var(--ground)" : `var(--l${dow(b.date)})`}">${tickBtn({ ...b, title: titleOf(b) })}<button class="name" data-a="block" data-id="${b.id}"><b>${esc(titleOf(b))}</b><span>${[withDay && day(b.date, { weekday: "long" }), b.time && hm(b.time), dur(b.min)].filter(Boolean).join(", ")}</span></button></li>`;

/* ---------- the parts of the page ---------- */
const R = {
  start: () => { // with a main goal the first screen is about that goal
    const has = hasData(), app = standalone() || saved, m = mainGoal(), live = m && m.until >= now(), n = live ? S.blocks.filter(b => b.done && b.goal === m.id).length : 0;
    return `<h1${live && m.title.length > 22 ? ' class="long"' : ""}><span class="sr">Goal planner ${S.year}: </span>${live ? esc(m.title) : "One goal at a time."}</h1>
<p class="lede">${live ? `Your main goal until ${day(m.until)}.${n ? ` You’ve worked on it ${n === 1 ? "once" : many(n, "time")} so far.` : ""}` : "A free goal planner. Your goals stay on this device, and it works offline."}</p>
<div class="row"><button class="btn go" data-a="jump" data-k="${has ? "week" : "collect"}">${has ? "Open my week" : "Start collecting"}</button>${app ? "" : `<button class="btn" data-a="jump" data-k="install">${!has && platform() === "iphone" ? "Install it first" : "Install it"}</button>`}${has ? "" : `<button class="btn bare" data-a="restore">I have a backup</button>`}</div>`;
  },

  grid: () => {
    const yr = `<div class="tile yr" style="--n:4">${S.year}</div>`;
    if (V.wide) return `<div class="nine all">${nine(b => `<div class="block${b === 5 ? " pale" : ""}" style="${b === 4 ? "--c:var(--pale)" : tint(at(b))};--n:${b}">${nine(p => b === 4 ? (p === 4 ? yr : cell(at(p), -1)) : cell(at(b), p === 4 ? -1 : at(p)))}</div>`)}</div>`;
    if (V.area === null) return `<div class="nine">${nine(p => { if (p === 4) return yr; const i = at(p), a = S.areas[i]; return `<button class="tile${a.name ? "" : " none"}" style="${tint(i)};--n:${p}" data-a="area" data-n="${i}"><span>${esc(a.name || idea(i))}</span>${a.steps.some(Boolean) ? `<span class="says">${a.steps.filter(Boolean).slice(0, 3).map(esc).join(", ")}</span>` : ""}<span class="pips" aria-hidden="true">${a.steps.map(s => `<i class="${s ? "on" : ""}"></i>`).join("")}</span><span class="sr">${many(a.steps.filter(Boolean).length, "square")} filled</span></button>`; })}</div>`;
    return `<div class="one"><div class="onebar"><button class="btn" data-a="area" data-n="">All areas</button><button class="btn" data-a="area" data-n="${(V.area + 1) % 8}">Next area</button></div><div class="block${V.area === 4 ? " pale" : ""}" style="${tint(V.area)}">${nine(p => cell(V.area, p === 4 ? -1 : at(p)))}</div></div>`;
  },
  ai: () => `<div class="stack">${squares().length ? `<div class="row"><button class="btn go" data-a="jump" data-k="choose">Next: choose one</button></div>` : ""}
<details class="card fold" data-o="ai"><summary>Still vague? Let an AI ask you</summary><div class="stack"><p>It keeps asking until “learn Korean” is something you can put into a week.</p>
<ol class="steps"><li><span><button class="btn" data-a="copyai">Copy the instructions and my grid</button></span></li><li><span>Paste them into the AI you use and answer its questions.</span></li><li><span><button class="btn" data-a="paste">Add a plan from an AI</button></span></li></ol>
<p class="small">With a model on your own computer, your goals stay with you. With an online chatbot, they go to its provider.${saved ? "" : ` You can also get the instructions as a <a href="skill/goal-planner-skill.zip" download>skill file</a>.`}</p></div></details>
${why("why1", "They write a long list, and most of it stays vague.", `This step rests on an example, not on a study. Shohei Ohtani filled out a grid like this in his first year of high school, when he wanted to become a top draft pick in baseball (${src("ohtani")}).`, "It gives every wish an area and makes you break it into small steps.")}</div>`,

  wishes: () => {
    if (mainGoal()) return "";
    const sq = squares(), rest = S.goals.filter(g => g.status !== "done" && !sq.some(q => q.id === g.id));
    const chips = [...sq.filter(q => (goal(q.id) || {}).status !== "done").map(q => `<button class="chip" style="${tint(q.a)}" data-a="pick" data-n="${q.a}" data-i="${q.i}">${esc((goal(q.id) || {}).title || q.text)}</button>`), ...rest.map(g => `<button class="chip" data-a="pick" data-id="${g.id}">${esc(g.title)}</button>`)];
    return `<div class="stack">${chips.length ? `<p><b>Tap the one you want first.</b></p><div class="chips">${chips.join("")}</div>` : ""}
<form data-f="quick" class="row${chips.length ? " wait" : ""}"><label class="sr" for="quick">Write a goal</label><input class="in" id="quick" name="t" maxlength="200" style="background:#fff;flex:1 1 230px;width:auto" placeholder="${chips.length ? "Or write another one" : "For example: learn Korean"}" autocomplete="off"><button class="btn${chips.length ? "" : " go"}">Choose this one</button></form>
${chips.length ? "" : `<p class="small">Everything you put into the grid shows up here too.</p>`}</div>`;
  },
  band: () => {
    const m = mainGoal(), p = phase(now()), over = m && m.until < now();
    return `<div class="band"><div class="wrap">${m ? `<p>${over ? `Your main goal until ${day(m.until)}. These three months are over.` : `Your main goal until ${day(m.until)}`}</p><p class="big">${esc(m.title)}</p><div class="row">${over ? `<button class="btn" data-a="again" data-id="${m.id}">Three more months</button><button class="btn" data-a="reached" data-id="${m.id}">I reached it</button>` : `<button class="btn" data-a="goal" data-id="${m.id}">Edit this goal</button>`}</div>`
      : `<p>${hasData() ? `Your main goal until ${day(p.until)}` : `Example: main goal until ${day(p.until)}`}</p><p class="big"${hasData() ? ' style="opacity:.75"' : ""}>${hasData() ? "Which one?" : "Learn Korean"}</p>`}</div></div>`;
  },
  others: () => {
    const m = mainGoal(), sq = squares(), group = (h, x) => x.length ? `<div class="group"><h3>${h}</h3><div class="chips">${x.join("")}</div></div>` : "";
    const chip = g => { const q = sq.find(s => s.id === g.id); return `<button class="chip" ${q ? `style="${tint(q.a)}"` : ""} data-a="goal" data-id="${g.id}">${esc(g.title)}${g.status === "paused" ? " (paused)" : ""}</button>`; }, of = (...k) => S.goals.filter(g => k.includes(g.status));
    return `${m ? `<div class="card stack" style="margin-top:20px"><h3>Tie it to something you already do</h3><div class="cols"><label class="f"><span>If …</span><input class="in" data-in="cue" data-k="if" maxlength="300" value="${esc(m.if)}" placeholder="the coffee is running"></label><label class="f"><span>… then</span><input class="in" data-in="cue" data-k="then" maxlength="300" value="${esc(m.then)}" placeholder="I do my flashcards"></label></div></div>` : ""}
${m ? group("On the side", of("side").map(chip)) + group("Waiting", [...of("later", "paused").map(chip), ...sq.filter(q => !q.id).map(q => `<button class="chip" style="${tint(q.a)}" data-a="goal" data-n="${q.a}" data-i="${q.i}">${esc(q.text)}</button>`)]) : ""}${group("Reached", of("done").map(chip))}
${m ? `<div class="row" style="margin-top:20px"><button class="btn go" data-a="jump" data-k="week">Next: plan the week</button><button class="btn" data-a="goal">Write another goal</button></div>` : ""}
${why("why2", "They start everything in January and plan each goal in detail.", `In an experiment, detailed planning helped people who had one goal. With six goals it didn’t help anymore, and a second study found something similar (${src("plan6")}). Andrew Huberman suggests one priority goal for about twelve weeks (${src("huberman")}).`, "It holds one main goal at a time, for three months. Then it asks you to choose again.")}`;
  },

  weekhead: () => {
    const m = mainGoal(), n = canPlace(V.ws), ds = weekDays(V.ws), wish = V.ws >= weekStart(now()) ? ((S.reviews[weekKey(add(V.ws, -7))] || {}).change || "").trim() : "", prev = !S.blocks.some(b => ds.includes(b.date)) && S.blocks.some(b => !b.extra && weekDays(add(V.ws, -7)).includes(b.date)), t = [5, 10, 15, 20, 30, 45, 60, 90, 120];
    if (!hasData()) return `<div class="stack"><p class="lede">First what’s fixed, like work and training. Then your main goal gets a time. This is an example. Yours starts empty.</p><div><button class="btn go" data-a="jump" data-k="choose">Choose a goal first</button></div></div>`;
    if (m && !t.includes(m.min)) t.push(m.min);
    return `<div class="stack">${weekBar("ws", V.ws)}${wish ? `<p class="carry"><b>You wanted to change:</b> ${esc(wish)}</p>` : ""}
${m ? `<div class="when"><span class="name">${esc(m.title)}</span><span class="pair">at <input class="in" type="time" data-in="plan" data-k="time" value="${m.time}" aria-label="Time for ${esc(m.title)}"></span><span class="pair">for <select class="in" data-in="plan" data-k="min" aria-label="Length">${t.sort((a, b) => a - b).map(x => `<option value="${x}"${x === m.min ? " selected" : ""}>${dur(x)}</option>`).join("")}</select></span></div>
<p>Tap a lane to put it on that day.${m.if && m.then ? ` <span class="small">If ${esc(m.if)}, then ${esc(m.then)}.</span>` : ""}</p>` : `<p>You can tap a lane to add something. It gets easier with <a href="#choose" data-a="jump" data-k="choose">one main goal</a>.</p>`}
<div class="row">${n ? `<button class="btn go" data-a="fill">Fill in my usual days</button>` : ""}<button class="btn" data-a="fixed">Add fixed times</button>${prev ? `<button class="btn" data-a="copyweek">Copy last week</button>` : ""}</div></div>`;
  },
  lanes: () => {
    const demo = !hasData(), t = now(), m = mainGoal(), ex = (title, time, main, kind = "block", min = 60) => ({ kind, id: "", title, time, min, main, done: false, date: "9999" });
    const rows = weekDays(V.ws).map(d => { const k = dow(d); return demo ? [ex("Korean", "07:30", true), ...(k < 5 ? [ex("Work", "09:30", false, "fixed", 450)] : []), ...(k === 1 || k === 3 ? [ex("Training", "18:00", false, "fixed")] : []), ...(k === 6 ? [ex("Read", "21:00", false)] : [])] : dayItems(d).map(x => ({ ...x, date: d })); }), ax = V.wide ? axis(rows) : null;
    return (ax ? ax.hours : "") + weekDays(V.ws).map((d, i) => {
      const k = dow(d), it = rows[i], has = m && it.some(x => x.goal === m.id), what = d < t ? "add something you did" : m && !has ? "add " + m.title : "add something";
      return `<div class="lane${demo ? " ghost" : ""}"${demo ? " inert" : ""} style="${tint(k)};--i:${i}"><p class="d">${DAY[k]}<small>${d === t ? "today" : +d.slice(8)}</small></p><div class="road"${ax ? ` style="min-height:${ax.high[i]}px"` : ""}>${demo ? "" : `<button class="tap" data-a="tap" data-d="${d}" aria-label="${LONG[k]} ${day(d)}, ${esc(what)}"></button>`}${it.map(tag).join("") || (demo ? "" : `<span class="plus" aria-hidden="true">+ ${d < t ? "what you did" : m ? esc(m.title) : "add something"}</span>`)}${d === t ? `<span id="here"></span>` : ""}</div></div>`;
    }).join("");
  },
  weekfoot: () => {
    const hits = hasData() ? weekDays(V.ws).flatMap(d => dayItems(d).filter(x => x.clash).map(x => ({ ...x, d }))).slice(0, 4) : [];
    return `<div class="stack">${hits.map(x => { const f = x.kind === "block" ? freeAfter(x.d, x.min, x.id) : ""; return `<div class="note row spread"><p style="flex:1 1 260px"><b>${LONG[dow(x.d)]}:</b> ${esc(x.title)} and ${esc(x.clash)} want the same time.</p>${f ? `<button class="btn go" data-a="shift" data-id="${x.id}" data-k="${f}">Move ${esc(x.title.length > 22 ? "it" : x.title)} to ${hm(f)}</button>` : `<button class="btn" data-a="${x.kind}" data-id="${x.id}">Change it</button>`}</div>`; }).join("")}
${hasData() ? `<div class="row"><button class="btn" data-a="printweek">Print the week</button><button class="btn" data-a="ics">Save a calendar file</button></div>` : ""}
${why("why3", "They keep their goals in their head and hope there will be time.", `People used to think an open goal only lets go of you once it’s finished. In newer experiments a specific plan was enough, and the goal stopped getting in the way (${src("done")}). Plans in the form “if this happens, then I do that” had a medium to large effect across 94 tests (${src("ifthen")}).`, `It shows you when two things want the same hour. And a missed day changes nothing: in a London study on habits, one missed day made no real difference, and it took 66 days on average until something felt automatic (${src("habit")}).`)}</div>`;
  },

  back: () => {
    const ds = weekDays(V.back), t = now(), bl = S.blocks.filter(b => ds.includes(b.date) && b.date <= t).sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : byTime(a, b)), r = S.reviews[weekKey(V.back)] || {}, due = reviewDue(), nx = add(V.back, 7), c = weekStart(t);
    const q = (k, l, c) => `<label class="ask" style="${tint(c)}"><span>${l}</span><textarea class="in" rows="2" maxlength="4000" data-in="rev" data-k="${k}">${esc(r[k])}</textarea></label>`;
    return `<div class="cols"><div class="card stack">${due && due === V.back ? `<p><b>Time to look back.</b></p>` : ""}${weekBar("back", V.back)}
${bl.length ? `<ul class="did">${bl.map(b => didRow(b, true)).join("")}</ul>` : `<p>${V.back > t ? "This week hasn’t started yet." : "Nothing is planned here so far. You can still write down what you did."}</p>`}
<div><button class="btn" data-a="did" data-d="${ds.includes(t) || V.back > t ? t : ds[6]}">Add something I did</button></div></div>
<div class="stack"><div class="asks">${q("well", "What went well?", 1)}${q("dropped", "What got dropped?", 5)}${q("change", "What do I change next week?", 3)}</div><div><button class="btn go" data-a="next">${nx < c ? "Open" : "Plan"} ${nx === c ? "this week" : nx === add(c, 7) ? "next week" : weekName(nx)}</button></div></div></div>
${why("why4", "They take stock once, in December.", `Across 138 studies with almost 20,000 people, those who checked their progress were more likely to reach their goals, especially when they wrote it down (${src("progress")}). Most of these studies were about health goals.`, "It keeps a calendar of what you really did. You can also skip all planning and use only this step.")}`;
  },
  sum: () => { // one bar per goal, as long as the time that went into it
    const t = now(), demo = !hasData(), ex = (title, min, n, main) => ({ title, min, n, main }), list = demo ? [ex("Learn Korean", 1350, 90, true), ex("Run", 855, 19), ex("Read twelve books", 540, 18)] : totals(S.year + "-01-01" > t ? add(t, -92) : S.year + "-01-01", t).slice(0, 8), top = Math.max(1, ...list.map(x => x.min));
    return list.length ? `<div class="wrap"><h3>What added up</h3>${demo ? "<p>This is an example. Yours starts empty.</p>" : ""}</div><ul class="sums">${list.map((x, i) => `<li style="--c:${x.main ? "var(--red)" : "var(--ink)"};--w:${(x.min / top).toFixed(3)};--i:${i}"><p class="wrap"><span class="big">${dur(x.min)}</span><b>${esc(x.title)}</b><small>${many(x.n, "time")}</small></p><i></i></li>`).join("")}</ul>` : "";
  },
  year: () => {
    const demo = !hasData(), rnd = (a, b) => { const v = Math.abs(Math.sin(a * 12.99 + b * 78.23) * 43758.55); return v - Math.floor(v); }; // the example year always looks the same
    const W = $("#r-year").clientWidth || innerWidth, big = W >= 700, lh = big ? Math.min(26, W / 56) : 15, gap = big ? 4 : 3, side = parseFloat(getComputedStyle($(".wrap")).paddingLeft), x0 = Math.max(0, (W - 1120) / 2) + side, wk = yearWeeks().map((w, c) => demo ? { ...w, days: w.days.map((d, i) => ({ ...d, n: c < 38 && rnd(c, i) < .64 ? 1 : 0, main: rnd(i + 3, c) < .68 })) } : w), cw = (W - 2 * x0) / wk.length, H = 7 * lh + 6 * gap, up = Math.round(H * .8), t = now(), order = dayOrder();
    const cur = t < wk[0].start ? -1 : wk.findIndex(w => t < add(w.start, 7)), done = demo ? 38 : t < wk[0].start ? 0 : cur < 0 ? wk.length : cur, size = H * .82, px = Math.min(W - size * .56, Math.max(size * .5, x0 + done * cw + size * .3)), front = done >= wk.length - 1 ? W : done ? x0 + (done + 1) * cw : px, y = i => up + i * (lh + gap), m = Math.min(cw - 1, lh - 5);
    const lane = (i, x, w, o) => `<rect x="${x.toFixed(1)}" y="${y(i).toFixed(1)}" width="${Math.max(0, w).toFixed(1)}" height="${lh.toFixed(1)}" fill="${LANES[order[i]]}"${o ? ` opacity="${o}"` : ""}/>`;
    V.yearPen = { x: px, y: up + 3, size };
    return `<div class="wrap"><h3>Your ${S.year}</h3><p>Every tick leaves a mark on its day. Red ones belong to your main goal.${demo ? " This one is an example too." : ""}</p></div>
<div class="strip"><svg class="y" width="${W}" height="${up + H + 24}" role="img" aria-label="${demo ? "Example, " : ""}${S.year}: ${many(wk.reduce((n, w) => n + w.days.filter(d => d.inYear && d.n).length, 0), "day")} with something done">${order.map((_, i) => lane(i, 0, W, .3) + lane(i, 0, front, 0)).join("")}
${wk.map((w, c) => w.days.map((d, i) => d.inYear && d.n ? `<rect x="${(x0 + c * cw + (cw - m) / 2).toFixed(1)}" y="${(y(i) + (lh - m) / 2).toFixed(1)}" width="${m.toFixed(1)}" height="${m.toFixed(1)}" rx="${(m * .28).toFixed(1)}" fill="${d.main ? RED : "#14284b"}" stroke="#fff" stroke-width="${big ? 2 : 1.2}"/>` : "").join("")).join("")}
${Array.from({ length: 12 }, (_, i) => { const d = `${S.year}-${pad(i + 1)}-01`, c = wk.findIndex(w => d < add(w.start, 7)); return `<text x="${(x0 + c * cw).toFixed(1)}" y="${up + H + 19}" font-size="${big ? 15 : 12.5}" font-weight="700" fill="#475878">${big ? day(d, { month: "short" }) : day(d, { month: "narrow" })}</text>`; }).join("")}</svg>
<div class="pen"></div></div><div class="wrap"><ol style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:8px">${quarters().map((q, i) => demo ? { names: [["Learn Korean"], ["Run a half marathon"], ["Read twelve books"], []][i] } : q).map(q => `<li class="small" style="border-top:7px solid ${q.names.length ? "var(--red)" : "var(--pale)"};padding-top:6px;overflow-wrap:anywhere;min-width:0;line-height:1.25">${q.names.length ? `<b style="color:var(--ink)">${q.names.map(esc).join(", ")}</b>` : q.now ? "Choose one" : ""}</li>`).join("")}</ol></div>`;
  },
  month: () => {
    const first = V.month + "-01", from = weekStart(first), last = add(addMonths(first, 1), -1), n = Math.round((D(weekStart(last)) - D(from)) / 6048e5) + 1, t = now(), on = V.day.slice(0, 7) === V.month ? blocksOn(V.day) : [];
    return `<div class="cols"><div class="card stack"><div class="weekbar"><button class="btn icon" data-a="mon" data-n="-1" aria-label="Previous month">${chev(-1)}</button><div><b>${day(first, { month: "long" })}</b><br>${first.slice(0, 4)}</div><button class="btn icon" data-a="mon" data-n="1" aria-label="Next month">${chev(1)}</button></div>
<div class="mon" style="--w:${n}">${dayOrder().map((k, i) => `<div style="${tint(k)}"><b>${DAY[k]}</b>${Array.from({ length: n }, (_, w) => { const d = add(from, w * 7 + i); if (d < first || d > last) return "<span></span>"; const did = S.blocks.filter(b => b.done && b.date === d); return `<button data-a="cday" data-d="${d}" class="${did.length ? "past" : ""}" aria-pressed="${d === V.day}" aria-label="${LONG[k]} ${day(d)}, ${many(did.length, "thing")} done">${+d.slice(8)}${did.slice(0, 3).map(b => `<i class="${isMain(b) ? "m" : ""}"></i>`).join("")}</button>`; }).join("")}</div>`).join("")}</div></div>
<div class="card stack"><h3>${day(V.day, { weekday: "long", day: "numeric", month: "long" })}</h3>${on.length ? `<ul class="did">${on.map(b => V.day <= t ? didRow(b) : `<li style="--c:${dow(b.date) === 4 ? "var(--ground)" : `var(--l${dow(b.date)})`}"><button class="name" data-a="block" data-id="${b.id}"><b>${esc(titleOf(b))}</b><span>${[b.time && hm(b.time), dur(b.min)].filter(Boolean).join(", ")}</span></button></li>`).join("")}</ul>` : `<p>Nothing written down.</p>`}${V.day <= t ? `<div><button class="btn" data-a="did" data-d="${V.day}">Add something I did</button></div>` : ""}</div></div>`;
  },

  take: () => {
    const p = V.plat || platform(), n = S.saved ? `Last backup: ${day(S.saved, { day: "numeric", month: "long", year: "numeric" })}` : "You haven’t saved a backup yet.", steps = {
      iphone: ["Open this page in Safari, not inside the YouTube app.", "Tap Share. On newer iPhones it’s behind the three dots next to the address bar.", "Choose “Add to Home Screen”, leave “Open as Web App” on and tap Add.", "Open the planner from your Home Screen and enter your goals there."],
      android: ["Open this page in Chrome, not inside the YouTube app.", "Tap the three dots at the top right.", "Choose “Add to Home screen”, then “Install”.", "Open the planner from your Home screen."],
      computer: ["Open this page in Chrome or Edge.", "Click the install icon at the right end of the address bar.", "Or download the empty planner. The file opens in any browser."] }[p];
    const app = standalone(); return `<div class="cols">${app ? "" : `<div class="card stack blue" id="install"><h3>Put it on your ${p === "computer" ? "computer" : "phone"}</h3><div><div class="seg" role="group" aria-label="Device">${[["iphone", "iPhone"], ["android", "Android"], ["computer", "Computer"]].map(([k, x]) => `<button data-a="plat" data-k="${k}" aria-pressed="${k === p}">${x}</button>`).join("")}</div></div>
${installEvt ? `<div><button class="btn go" data-a="install">Install now</button></div>` : ""}<ol class="steps">${steps.map(s => `<li><span>${s}</span></li>`).join("")}</ol>
${p === "iphone" ? `<p class="small">Do this before you type anything in. The installed planner has its own storage. Already started in Safari? Save a backup here and open it there.</p><p class="small">Safari can also delete what a website has saved if you haven’t used it for seven days. The installed planner isn’t affected.</p>` : ""}${saved ? "" : `<div><a class="btn" href="./index.html" download="goal-planner.html">Download the empty planner</a></div>`}</div><div class="stack">`}
<div class="card stack"><h3>Backup</h3><p>Your plan exists only on this device. If you clear the browser’s data or lose the device, it’s gone, so save the backup file now and then.</p><p class="small">${n}</p><div class="row"><button class="btn go" data-a="backup">Save a backup</button><button class="btn" data-a="restore">Open a backup</button></div></div>
<div class="card stack"><h3>On paper and in your calendar</h3><div class="row"><button class="btn" data-a="printweek">Print the week</button><button class="btn" data-a="printgrid">Print the grid</button><button class="btn" data-a="ics">Save a calendar file</button></div></div>${app ? "" : "</div>"}</div>
<div class="folds"><details class="card fold" data-o="set"><summary>Settings</summary><div class="stack"><div class="two"><label class="f"><span>Year</span><input class="in" type="number" inputmode="numeric" min="2024" max="2100" data-in="set" data-k="year" value="${S.year}"></label><label class="f"><span>Week starts on</span><select class="in" data-in="set" data-k="sun"><option value="0">Monday</option><option value="1"${S.sun ? " selected" : ""}>Sunday</option></select></label></div>
<label class="f"><span>Day to look back</span><select class="in" data-in="set" data-k="lookback">${LONG.map((d, i) => `<option value="${i}"${i === S.lookback ? " selected" : ""}>${d}</option>`).join("")}</select></label><div><button class="btn bare" data-a="wipe">Delete everything</button></div></div></details>
<details class="card fold" data-o="privacy" id="privacy"><summary>What happens to your goals</summary><div class="stack"><ul class="facts"><li>There’s no account, no tracking and no database. The planner saves your goals in this browser, on this device.</li><li>The page has no code that sends your goals, and your browser blocks its requests to other servers.</li><li>The website is hosted on GitHub Pages. GitHub sees that the page was opened, but never your goals.</li><li>The data isn’t encrypted on the device, so anyone who can unlock it can read your goals. A backup can have a password.</li></ul><p><a href="https://github.com/ck-sec/kopkascanvas/tree/main/goal-planner" target="_blank" rel="noopener">Read the source code</a></p></div></details>
<details class="card fold" data-o="more"><summary>Three more things from the research</summary><ul class="facts"><li><b>Plan for days that go wrong.</b> In a study with step counters, people with a hard goal and a few allowed skips did better than people with an easy goal or a strict one (${src("skips")}).</li><li><b>Start something instead of stopping something.</b> After a year, 59% of people with a “start” resolution called themselves successful, and 47% with a “stop” resolution. It’s self-reported and the effect is small (${src("start")}).</li><li><b>Goals compete.</b> They often want the same time, energy or money, and that usually goes along with worse results (${src("conflict")}).</li></ul></details></div>
<p class="small foot">Made by <a href="https://kopkascanvas.com/" target="_blank" rel="noopener">Christoph Kopka</a>. Free to use.</p>`;
  }
};

/* ---------- painting ---------- */
const box = { start: "#r-start", grid: "#r-grid", ai: "#r-ai", wishes: "#r-wishes", band: "#r-band", others: "#r-others", weekhead: "#r-weekhead", lanes: "#r-lanes", weekfoot: "#r-weekfoot", back: "#r-back", sum: "#r-sum", year: "#r-year", month: "#r-month", take: "#r-take" };
const WEEK = ["start", "weekhead", "lanes", "weekfoot"], BACK = ["back", "sum", "year", "month"], CHOOSE = ["wishes", "band", "others"];
const mark = f => f && f.dataset ? ["a", "in", "id", "k", "n", "i", "d"].filter(k => f.dataset[k] !== undefined).map(k => `[data-${k}="${CSS.escape(f.dataset[k])}"]`).join("") : "";
let from = null; // where the sheet was opened, so that the focus can go back there
function paint(...names) {
  names = names.length ? [...new Set(names)] : Object.keys(box);
  if (V.sun !== S.sun) { V.sun = S.sun; Track.all.forEach(p => p.build()); names.push("start"); } // the lanes begin with the first day of the week
  const f = document.activeElement, id = mark(f), home = f && f.closest("section"), own = f && f.closest("[id^=r-]"), open = $$("#app details[open]").map(d => d.dataset.o);
  names.forEach(n => { const el = $(box[n]); el.innerHTML = R[n](); }); if (names.includes("grid")) fit();
  open.forEach(k => { const d = $(`#app details[data-o="${k}"]`); if (d) d.open = true; });
  if (f && !f.isConnected) { const again = (id && ((own && $("#" + own.id + " " + id)) || names.map(n => $(box[n] + " " + id)).find(Boolean))) || home; if (again) again.focus({ preventScroll: true }); }
  if (names.includes("lanes")) { const h = $("#here"); V.pen = h && Penguin(h, { size: 44 }); if (V.pen) { V.pen.draw({ dir: -1 }); V.pen.svg.style.transform = `translate(${26 - V.pen.x}px, ${50 - V.pen.y}px)`; } }
  if (names.includes("year")) { const y = V.yearPen, pen = Penguin($("#r-year .pen"), { size: y.size }); pen.draw({ run: 1, phase: 0, wind: 1, t: 0 }); pen.svg.style.transform = `translate(${y.x - pen.x}px, ${y.y - pen.y}px)`; V.runner = pen; }
  if (names.includes("start")) heroDays();
  $$("[data-year]").forEach(x => { x.textContent = S.year; }); $$(".stripes i").forEach((x, i) => { x.style.background = LANES[dayOrder()[i]]; });
}
/* A repaint between mousedown and click would swallow the click, so it waits until the click is through. */
let press = false, late = null; addEventListener("mousedown", () => { press = true; }, true); addEventListener("mouseup", () => setTimeout(() => { press = false; const l = late; late = null; if (l) paint(...l); }), true);
const syncLater = (...names) => { S.started = true; save(); if (press) late = [...new Set([...(late || []), ...names])]; else paint(...names); };
const sync = (...names) => { S.started = true; save(); paint(...(names.length ? names : Object.keys(box).filter(k => k !== "grid"))); };
const weeks = () => { V.ws = weekStart(add(V.ws, 3)); V.back = weekStart(add(V.back, 3)); }; // from the middle, so the week stays the same when its first day changes
core.onsave = ok => { if (undoAt) $("#toast").hidden = true; const b = $("#banner"); b.hidden = ok; b.textContent = ok ? "" : "This browser doesn’t let the planner save anything. What you enter is gone when you close the page."; };
function cheer() { // he jumps when something is ticked off
  if (Track.calm.matches) return; const t0 = performance.now(), a = V.pen, b = V.runner, f = t => { const k = Math.min(1, Math.max(0, (t - t0) / 640)), hop = Math.sin(k * Math.PI); if (a) a.draw({ dir: -1, hop, wind: hop, t: t / 1000 }); if (b) b.draw({ run: 1 - hop, hop, phase: 0, wind: 1, t: k < 1 ? t / 1000 : 0 }); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f);
}
let timer, undoAt = 0; const snap = () => JSON.stringify(S);
function toast(text, undo) { undoAt = undo ? 1 : 0;
  const t = $("#toast"); clearTimeout(timer); t.innerHTML = `<span>${esc(text)}</span>${undo ? "<button>Undo</button>" : ""}`; t.hidden = false; const at = from ? from.s : document.activeElement && document.activeElement.closest("section");
  if (undo) t.querySelector("button").onclick = () => { S = clean(JSON.parse(undo)); weeks(); save(); paint(); t.hidden = true; if (at) at.focus({ preventScroll: true }); };
  timer = setTimeout(() => { t.hidden = true; }, undo ? 7000 : 4200);
}
function jump(k, now_) { const e = $("#" + k); if (!e) return; const y = e.getBoundingClientRect().top + scrollY - 18; scrollTo({ top: y, behavior: now_ || Track.calm.matches ? "instant" : "smooth" }); const s = e.closest("section"); if (s && !now_) s.focus({ preventScroll: true }); }

/* ---------- the sheet ---------- */
let onOk = null;
function sheet(title, body, ok, okText = "Save", extra = "") {
  const d = $("#sheet"); onOk = ok;
  d.innerHTML = `<form method="dialog" novalidate><h2 id="sheetT">${title}</h2>${body}<p class="err" role="alert" hidden></p><div class="row">${ok ? `<button class="btn go" value="ok">${okText}</button>` : ""}<button class="btn" type="button" data-a="close">${ok ? "Cancel" : "Close"}</button>${extra}</div></form>`;
  if (!d.open) { const o = document.activeElement, w = o && o.closest("[id]:not(button, input)"), s = o && o.closest("section"); from = s && { q: w && mark(o) ? "#" + w.id + " " + mark(o) : "", s }; d.showModal(); } d.scrollTop = 0; dock();
}
const bad = t => { const e = $("#sheet .err"); e.textContent = t; e.hidden = false; e.scrollIntoView({ block: "nearest" }); return false; };
const F = (l, inner, hint) => `<label class="f"><span>${l}</span>${inner}${hint ? `<small>${hint}</small>` : ""}</label>`;
const inp = (n, v, p = "", t = "text", more = "") => `<input class="in" name="${n}" type="${t}" value="${esc(v)}" placeholder="${esc(p)}" autocomplete="off" ${more}>`;
const when = g => `<div class="two">${F("Time", inp("time", g.time, "", "time"))}${F("Minutes", inp("min", g.min, "", "number", 'min="1" max="1440" inputmode="numeric"'))}</div>`;
const dayPick = d => `<fieldset><legend>Days</legend><div class="dayp">${dayOrder().map(i => `<label style="${tint(i)}"><input type="checkbox" name="days" value="${i}"${d.includes(i) ? " checked" : ""} aria-label="${LONG[i]}">${DAY[i].slice(0, 2)}</label>`).join("")}</div></fieldset>`;
const del = (a, id) => `<button class="btn bare" type="button" data-a="${a}" data-id="${id}">Delete</button>`;

function goalSheet(id) {
  const g = goal(id) || newGoal({ status: mainGoal() ? "side" : "main" }), months = Array.from({ length: 24 }, (_, i) => addMonths(S.year + "-01-01", i).slice(0, 7)); if (g.by && !months.includes(g.by)) months.unshift(g.by);
  sheet(id ? esc(g.title) : "New goal", (id && g.status !== "main" ? `<div><button class="btn" type="button" data-a="makemain">Make this my main goal</button></div>` : "") + F("What do you want to be able to do?", inp("title", g.title, "Pass the beginner test in Korean", "text", 'maxlength="200"'))
    + F("Status", `<select class="in" name="status">${Object.entries(STATUS).map(([k, n]) => `<option value="${k}"${k === g.status ? " selected" : ""}>${n}${k === "main" ? ", for three months" : ""}</option>`).join("")}</select>`) + dayPick(g.days) + when(g)
    + `<details class="why" style="margin:0"${g.why || g.steps.length || g.measure ? " open" : ""}><summary>Cue, small steps, reason</summary><div class="stack" style="margin-top:8px">${F("If …", inp("if", g.if, "the coffee is running"))}${F("… then", inp("then", g.then, "I do my flashcards"))}${F("Small steps, one per line", `<textarea class="in" name="steps">${esc(g.steps.map(s => s.t).join("\n"))}</textarea>`)}${F("How will you notice progress?", inp("measure", g.measure, "A practice test every month", "text", 'maxlength="400"'))}${F("By when?", `<select class="in" name="by"><option value="">No date</option>${months.map(m => `<option value="${m}"${m === g.by ? " selected" : ""}>${day(m + "-01", { month: "long", year: "numeric" })}</option>`).join("")}</select>`)}${F("Why does it matter to you?", `<textarea class="in" name="why" maxlength="600">${esc(g.why)}</textarea>`)}</div></details>`,
  f => {
    const t = f.get("title").trim(); if (!t) return bad("Give the goal a name first."); const u = snap();
    let x = goal(id); if (!x) { x = newGoal({ title: t }); S.goals.push(x); }
    x.title = t; x.measure = f.get("measure").trim(); x.by = f.get("by"); x.why = f.get("why").trim(); x.steps = f.get("steps").split("\n").map(s => s.trim()).filter(Boolean).slice(0, 60).map(s => ({ t: s.slice(0, 200), done: !!(x.steps.find(o => o.t === s) || {}).done }));
    setPlan(x.id, { time: f.get("time"), min: toMin(f.get("min")), days: toDays(f.getAll("days")), if: ifPart(f.get("if")), then: thenPart(f.get("then")) }); const old = mainGoal(), up = f.get("status") === "main" && old !== x; if (f.get("status") !== x.status) setStatus(x.id, f.get("status"));
    sync(); if (up) dash(); toast(up && old ? `Main goal changed. The old one ${old.status === "side" ? "runs on the side" : "waits"}.` : id ? "Saved" : "Goal added", u);
  }, "Save", id ? del("delgoal", id) : "");
}
function blockSheet(id, d, done) {
  const m = mainGoal() || {}, b = S.blocks.find(x => x.id === id) || { date: d, time: "", min: 30, title: "", goal: done || blocksOn(d).some(x => x.goal === m.id) ? "" : m.id || "", done: !!done }, gs = S.goals.filter(g => active().includes(g) || g.id === b.goal || done), sq = done ? squares().filter(q => !q.id) : [];
  sheet(id ? "Change it" : done ? "What did you do?" : "Add to " + LONG[dow(d)], (gs.length || sq.length ? F("Goal", `<select class="in" name="goal"><option value="">Something else</option>${gs.map(g => `<option value="${g.id}"${g.id === b.goal ? " selected" : ""}>${esc(g.title)}</option>`).join("")}${sq.map(q => `<option value="${q.a}.${q.i}">${esc(q.text)}</option>`).join("")}</select>`) : "")
    + F("What exactly?", inp("title", b.title, gs.length && b.goal ? "Leave empty to use the goal’s name" : "Read twenty pages", "text", 'maxlength="200"')) + F("Day", inp("date", b.date, "", "date")) + when(b) + `<label class="check"><input type="checkbox" name="done"${b.done ? " checked" : ""}><span>Done</span></label>`,
  f => {
    let g = f.get("goal") || ""; const t = f.get("title").trim(), sqr = /^([0-7])\.([0-7])$/.exec(g); if (!g && !t) return bad(gs.length || sq.length ? "Pick a goal or write what it is." : "Write what it is."); if (!isDate(f.get("date"))) return bad("Pick a day."); if (sqr) g = (takeSquare(+sqr[1], +sqr[2]) || { id: "" }).id; // a wish from the grid becomes a goal
    const p = { date: f.get("date"), time: f.get("time"), min: toMin(f.get("min")), title: t, goal: g, done: !!f.get("done") }, was = b.done; if (id) move(id, p); else S.blocks.push(newBlock({ ...p, extra: !!done })); sync(...WEEK, ...BACK, ...(sqr ? CHOOSE : [])); if (p.done && !was) cheer();
  }, "Save", id ? del("delblock", id) : "");
}
function fixedSheet(id) {
  const x = S.fixed.find(f => f.id === id) || { title: "", days: [], time: "09:00", min: 480 }, end = (mins(x.time) + x.min) % 1440;
  sheet(id ? "Change it" : "What’s fixed every week?", `<p>Work, training, family: things that happen anyway.</p>${F("Name", inp("title", x.title, "For example: work", "text", 'maxlength="120"'))}${dayPick(x.days)}<div class="two">${F("From", inp("time", x.time, "", "time", `data-was="${x.time}"`))}${F("To", inp("to", pad(Math.floor(end / 60)) + ":" + pad(end % 60), "", "time"))}</div>`, f => {
    const t = f.get("title").trim(), a = f.get("time"), b = f.get("to"), days = toDays(f.getAll("days")); if (!t) return bad("Give it a name."); if (!days.length) return bad("Pick at least one day."); if (!a || !b || a === b) return bad("Set when it starts and ends."); const long = (mins(b) - mins(a) + 1440) % 1440; if (long > 960) return bad("The end is before the start.");
    const n = newFixed({ id: id || uid(), title: t, days, time: a, min: long }), i = S.fixed.findIndex(y => y.id === id); if (i < 0) S.fixed.push(n); else S.fixed[i] = n; sync(...WEEK, "start");
  }, "Save", id ? del("delfixed", id) : "");
}
function pasteSheet() {
  sheet("Add a plan from an AI", F("Paste the whole answer here", `<textarea class="in" name="t" style="min-height:170px" spellcheck="false"></textarea>`, "You see everything before it’s added."), f => {
    const o = findJson(f.get("t")); if (!o) return bad("There is no plan in this text. Copy the whole block that starts with { and ends with }, or ask the AI to write the plan again.");
    const ps = fromAi(o), used = [], tw = ps.map(p => { const g = twin(p, used); if (g) used.push(g.id); return g; });
    sheet("Is this right?", ps.map((p, i) => `<label class="check plan"><input type="checkbox" name="p" value="${i}" checked><span><strong>${esc(p.title)}</strong>${whenText(p) ? `<em>${esc(whenText(p))}</em>` : ""}${p.if && p.then ? `<em>If ${esc(p.if)}, then ${esc(p.then)}.</em>` : ""}${p.steps.length ? `<em class="small">${p.steps.map(s => esc(s.t)).join(" · ")}</em>` : ""}${tw[i] ? `<em class="small">This updates “${esc(tw[i].title)}”.</em>` : ""}</span></label>`).join(""), g => {
      const pick = g.getAll("p").map(Number); if (!pick.length) return bad("Tick at least one goal."); const u = snap(); addPlans(pick.map(i => ps[i])); V.area = null; sync(...Object.keys(box)); jump("choose"); toast(many(pick.length, "goal") + " added", u);
    }, "Add to the planner"); return false;
  }, "Show the plan");
}
async function copy(t) { try { await navigator.clipboard.writeText(t); return true; } catch { const x = document.createElement("textarea"); x.value = t; x.style.cssText = "position:fixed;opacity:0"; document.body.append(x); x.select(); let ok = false; try { ok = document.execCommand("copy"); } catch { /* shown by hand below */ } x.remove(); return ok; } }

/* ---------- files and paper ---------- */
async function give(name, type, text) { // the share sheet works best on phones, a normal download everywhere else
  const file = new File([text], name, { type });
  if (matchMedia("(pointer: coarse)").matches && navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file] }); return true; } catch (e) { if (e.name === "AbortError") return false; } }
  const u = URL.createObjectURL(file), a = document.createElement("a"); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); return true;
}
const backupSheet = () => sheet("Save a backup", `<p>The file holds all your goals, weeks and notes. Keep it somewhere outside this device.</p>${canLock() ? F("Password, if you want one", inp("pw", "", "", "password", 'autocomplete="new-password"'), "You can leave this empty. If you set one and forget it, nobody can open the file, not even you.") : ""}`, async f => {
  const was = S.saved; S.saved = now(); try { if (!await give(`goal-planner-backup-${now()}.json`, "application/json", JSON.stringify(await makeBackup(f.get("pw") || ""), null, 1))) { S.saved = was; return false; } } catch { S.saved = was; return bad("The backup could not be saved in this browser."); }
  sync("take"); toast("Backup saved");
}, "Save the file");
const restoreSheet = () => sheet("Open a backup", `${hasData() ? `<p class="err">This replaces everything that is in the planner now.</p>` : ""}${F("Backup file", `<input class="in" type="file" name="file" accept=".json,application/json">`)}${F("Password, if the file has one", inp("pw", "", "", "password"))}`, async f => {
  let o; try { o = JSON.parse(await f.get("file").text()); } catch { return bad("Pick a backup file from this planner."); }
  try { const st = await openBackup(o, f.get("pw")), u = snap(); S = st; weeks(); V.area = null; sync(...Object.keys(box)); toast("Backup opened", u); jump("week"); } catch (e) { return bad({ "needs-password": "This file needs its password.", "wrong-password": "The password doesn’t fit this file.", damaged: "This file is damaged.", "no-crypto": "This browser can’t open files with a password." }[e.message] || "This is not a backup from this planner."); }
}, "Open");
function icsSheet() {
  const ds = weekDays(V.ws), o = { week: S.blocks.filter(b => ds.includes(b.date)), plan: S.blocks.filter(b => b.date >= now()), did: S.blocks.filter(b => b.done) }, pre = ["week", "plan", "did"].find(k => o[k].length) || "week";
  sheet("Calendar file", `${F("What goes in?", `<select class="in" name="k">${[["week", "Week " + weekName(V.ws)], ["plan", "Everything planned from today"], ["did", "Everything I did"]].map(([k, n]) => `<option value="${k}"${k === pre ? " selected" : ""}>${n} (${o[k].length})</option>`).join("")}</select>`)}<label class="check"><input type="checkbox" name="n"><span>Hide the names. Every entry is called “Focus time”.</span></label><p class="small">Open the file with your calendar app. If that calendar syncs online, the entries go to its provider.</p>`, async f => { const b = o[f.get("k")]; if (!b.length) return bad("There is nothing in there yet."); return give(`goal-planner-${f.get("k")}.ics`, "text/calendar", ics(b, !!f.get("n"))); }, "Save the file");
}
function printWeek() { const m = mainGoal(); $("#paper").innerHTML = `<h2>${weekName(V.ws)}</h2>${m ? `<p>Main goal: ${esc(m.title)}</p>` : ""}<div class="pw">${weekDays(V.ws).map(d => `<div><h3>${LONG[dow(d)]}</h3>${dayItems(d).map(x => x.kind === "fixed" ? `<p class="x">${hm(x.time)} ${esc(x.title)}</p>` : `<p><i>${x.done ? "✓" : ""}</i><span>${x.time ? hm(x.time) + " " : ""}${esc(x.title)}</span></p>`).join("")}</div>`).join("")}</div>`; print(); }
function printGrid() {
  let h = ""; for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) { const b = Math.floor(r / 3) * 3 + Math.floor(c / 3), p = (r % 3) * 3 + c % 3, mid = p === 4, t = b === 4 ? (mid ? S.year : S.areas[at(p)].name) : mid ? S.areas[at(b)].name : S.areas[at(b)].steps[at(p)]; h += `<div class="${b === 4 && mid ? "y" : b === 4 || mid ? "a" : ""}${c % 3 === 2 ? " r" : ""}${r % 3 === 2 ? " b" : ""}${c ? "" : " l"}${r ? "" : " t"}">${esc(t)}</div>`; }
  $("#paper").innerHTML = `<div class="pg">${h}</div>`; print();
}

/* ---------- what the buttons do ---------- */
function dash() { // he runs across the page and pulls the red band out behind him
  if (Track.calm.matches) return; const b = $(".band"), W = document.documentElement.clientWidth, h = b.offsetHeight, size = Math.min(h * 1.1, 270), d = document.createElement("div"), long = 950 + W * .35; d.className = "pen"; d.style.top = b.offsetTop + "px"; $("#r-band").append(d);
  const text = b.firstElementChild, end = text.getBoundingClientRect().right, pen = Penguin(d, { size }), t0 = performance.now(), f = t => {
    const k = Math.min(1, Math.max(0, (t - t0) / long)), x = -size * .5 + (W + size * 1.2) * k; pen.draw({ dir: 1, run: 1, phase: ((x / pen.stride) % 1 + 1) % 1, wind: 1, t: t / 1000 }); pen.svg.style.transform = `translate(${x - pen.x}px, ${h - pen.y}px)`;
    b.style.transition = "none"; b.style.clipPath = `inset(-60px ${Math.max(0, W - x)}px -60px 0)`; text.style.clipPath = `inset(0 ${Math.max(0, end - x + size * .55)}px 0 0)`; // the words appear behind his scarf
    if (k < 1) requestAnimationFrame(f); else { d.remove(); b.style.clipPath = b.style.transition = text.style.clipPath = ""; }
  }; requestAnimationFrame(f);
}
const choose = (g, u) => { setStatus(g.id, "main"); sync(); dash(); toast("Main goal chosen", u); };
const pop = id => { const t = $(`#r-lanes .tag[data-id="${id}"]`); if (t) t.classList.add("pop"); };
const act = {
  close: () => $("#sheet").close(), jump: b => { $("#toast").hidden = true; jump(b.dataset.k); }, plat: b => { V.plat = b.dataset.k; paint("take"); },
  install: async () => { const e = installEvt; installEvt = null; if (e) { e.prompt(); await e.userChoice; } paint("take"); },
  makemain: () => { $("#sheet [name=status]").value = "main"; $("#sheet .btn.go").click(); },
  area: b => { V.area = b.dataset.n === "" ? null : +b.dataset.n; paint("grid"); fit(); if (V.area === null || V.wide) return;
    scrollTo({ top: $(".onebar").getBoundingClientRect().top + scrollY - 10, behavior: "instant" }); $('#r-grid [data-i="0"]').focus({ preventScroll: true }); }, // the first square has to stay above the keyboard
  copyai: async () => { const t = aiText($("#skill").textContent); if (await copy(t)) toast("Copied. Paste it into your AI."); else sheet("Copy this text", `<textarea class="in" readonly style="min-height:260px">${esc(t)}</textarea>`); },
  paste: pasteSheet, goal: b => { let id = b.dataset.id; if (!id && b.dataset.n) { id = takeSquare(+b.dataset.n, +b.dataset.i).id; save(); } goalSheet(id); },
  pick: b => { const u = snap(); choose(b.dataset.id ? goal(b.dataset.id) : takeSquare(+b.dataset.n, +b.dataset.i), u); },
  again: b => { const u = snap(); again(b.dataset.id); sync(); dash(); toast("Three more months added", u); }, reached: b => { const u = snap(); setStatus(b.dataset.id, "done"); sync(); cheer(); toast("Reached. Choose the next one.", u); jump("choose"); },
  delgoal: b => { const u = snap(); removeGoal(b.dataset.id); act.close(); sync(); toast("Goal deleted", u); },
  wk: b => { const k = b.dataset.k, n = +b.dataset.n; V[k] = n ? add(V[k], n) : weekStart(now()); paint(...(k === "ws" ? WEEK : ["back"])); },
  mon: b => { V.month = addMonths(V.month + "-01", +b.dataset.n).slice(0, 7); paint("month"); }, cday: b => { V.day = b.dataset.d; paint("month"); },
  tap: b => { const d = b.dataset.d, m = mainGoal(); if (d < now()) return blockSheet(null, d, true); if (!m || blocksOn(d).some(x => x.goal === m.id)) return blockSheet(null, d); toggleDay(m.id, d); sync(...WEEK, ...BACK, "start"); pop((blocksOn(d).find(x => x.goal === m.id) || {}).id); },
  tick: b => { const x = S.blocks.find(y => y.id === b.dataset.id); if (!x) return; x.done = !x.done; if (x.done && x.date === now()) V.day = x.date; sync(...WEEK, ...BACK, "start"); if (x.done) cheer(); },
  block: b => blockSheet(b.dataset.id), did: b => blockSheet(null, b.dataset.d, true), delblock: b => { const u = snap(); S.blocks = S.blocks.filter(x => x.id !== b.dataset.id); act.close(); sync(...WEEK, ...BACK); toast("Deleted", u); },
  shift: b => { const u = snap(); move(b.dataset.id, { time: b.dataset.k }); sync(...WEEK); pop(b.dataset.id); toast("Moved to " + hm(b.dataset.k), u); },
  fixed: b => fixedSheet(b.dataset.id), delfixed: b => { const u = snap(); S.fixed = S.fixed.filter(x => x.id !== b.dataset.id); act.close(); sync(...WEEK); toast("Deleted", u); },
  fill: () => { const u = snap(), n = place(V.ws); sync(...WEEK, ...BACK); toast(many(n, "entry", "entries") + " added", u); }, copyweek: () => { const u = snap(), n = copyWeek(V.ws); sync(...WEEK, ...BACK); toast(n ? "Last week copied" : "There was nothing to copy", u); },
  next: () => { V.ws = add(V.back, 7); paint(...WEEK); jump("week"); }, backup: backupSheet, restore: restoreSheet, ics: icsSheet, printweek: printWeek, printgrid: printGrid,
  wipe: () => { sheet("Delete everything?", `<p>This removes all goals, weeks and notes from this device. A backup file is the only way to get them back.</p>`, () => { S = blank(); try { localStorage.removeItem(KEY); } catch { /* nothing was stored */ } V.area = null; V.back = weekStart(now()); V.ws = openAt(); paint(); jump("top"); }, "Delete everything"); $("#sheet [data-a=close]").focus(); }
};
document.addEventListener("click", e => { const b = e.target.closest("[data-a]"); if (b) { if (b.tagName === "A" && b.dataset.a === "jump") e.preventDefault(); act[b.dataset.a](b); return; } const l = e.target.closest("#dock a"); if (l) { e.preventDefault(); $("#toast").hidden = true; jump(l.hash.slice(1)); } });
let busy = false; $("#sheet").addEventListener("submit", async e => { e.preventDefault(); if (!onOk) return; const mine = onOk, f = new FormData(e.target); if (busy) return; busy = true; try { if (await mine(f) !== false && onOk === mine) $("#sheet").close(); } finally { busy = false; } });
$("#sheet").addEventListener("close", () => { onOk = null; const a = document.activeElement; if (from && (!a || a === document.body || $("#sheet").contains(a))) ((from.q && $(from.q)) || from.s).focus({ preventScroll: true }); from = null; dock(); });
document.addEventListener("submit", e => { if (e.target.dataset.f === "quick") { e.preventDefault(); const t = $("#quick").value.trim(); if (!t) return $("#quick").focus(); const u = snap(), g = newGoal({ title: t }); S.goals.push(g); choose(g, u); } });
document.addEventListener("input", e => {
  const t = e.target, k = t.dataset.in; if (t.type === "time") t.setAttribute("value", t.value); // the hint for an empty time goes by this attribute
  if (k === "cell") { const a = +t.dataset.n, i = +t.dataset.i, v = t.value.replace(/\n/g, " "); if (i < 0) S.areas[a].name = v; else S.areas[a].steps[i] = v; $$(`[data-in=cell][data-n="${a}"][data-i="${i}"]`).forEach(x => { if (x !== t || x.value !== v) x.value = v; }); S.started = true; save(); fit(t); }
  if (k === "rev") { const w = weekKey(V.back); S.reviews[w] = { well: "", dropped: "", change: "", ...S.reviews[w], [t.dataset.k]: t.value }; save(); }
  if (k === "cue") { const m = mainGoal(); if (m) { m[t.dataset.k] = t.value; save(); } }
});
document.addEventListener("change", e => {
  const t = e.target, k = t.dataset.in, m = mainGoal();
  if (t.name === "goal" && t.closest("#sheet")) $("#sheet [name=title]").placeholder = t.value ? "Leave empty to use the goal’s name" : "Read twenty pages";
  if (t.dataset.was) { const to = $("#sheet [name=to]"); if (t.value && to.value > t.dataset.was && to.value <= t.value) { const n = Math.min(mins(t.value) + 60, 1439); to.value = pad(Math.floor(n / 60)) + ":" + pad(n % 60); to.setAttribute("value", to.value); } if (t.value) t.dataset.was = t.value; } // the end never stays behind the start
  if (k === "rev" && t.dataset.k === "change") syncLater("weekhead");
  if (k === "cell") {
    const n = +t.dataset.n; if (+t.dataset.i >= 0 && t.value.trim() && !S.areas[n].name.trim()) { S.areas[n].name = idea(n); $$(`[data-in=cell][data-n="${n}"][data-i="-1"]`).forEach(x => { x.value = S.areas[n].name; }); } // the suggestion becomes the name
    leaveSquare(n, +t.dataset.i); syncLater("start", "ai", ...CHOOSE, ...WEEK, ...BACK); }
  if (k === "cue" && m) { setPlan(m.id, { [t.dataset.k]: (t.dataset.k === "if" ? ifPart : thenPart)(t.value) }); syncLater(...WEEK); }
  if (k === "plan" && m) { setPlan(m.id, { [t.dataset.k]: t.dataset.k === "min" ? +t.value : t.value }); syncLater("start", "lanes", "weekfoot", "back"); }
  if (k === "set") { const n = Math.round(+t.value); if (t.dataset.k === "year") { if (n >= 2000 && n < 2200) S.year = n; } else if (t.dataset.k === "sun") { S.sun = n === 1; V.back = weekStart(now()); V.ws = openAt(); } else S.lookback = n; sync(...Object.keys(box)); fit(); }
});
document.addEventListener("keydown", e => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing && e.keyCode !== 229 && e.target.dataset && e.target.dataset.in === "cell") { e.preventDefault(); const c = $$("#r-grid [data-in=cell]"), n = c[c.indexOf(e.target) + 1]; if (n) n.focus(); else e.target.blur(); } });

/* ---------- dock, reveals, start ---------- */
const typing = () => /^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName) && matchMedia("(pointer: coarse)").matches;
function dock() { const mid = innerHeight * .5, on = $$("section.step").filter(s => s.getBoundingClientRect().top < mid).at(-1); $("#dock").classList.toggle("off", !on || typing() || $("#sheet").open); $$("#dock a").forEach(a => { if (on && a.hash === "#" + on.id) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); }); $(".hero .year").style.transform = V.wide && !Track.calm.matches && scrollY < innerHeight ? `translateY(${scrollY * .32}px)` : ""; }
let queued = false; addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; dock(); }); } }, { passive: true });
document.addEventListener("focusin", dock); document.addEventListener("focusout", () => setTimeout(dock, 60));
const grow = CSS.supports("field-sizing", "content"); // older browsers: let the text fields in the grid grow by hand
const fit = one => { if (!grow) (one ? [one] : $$("#r-grid textarea")).forEach(t => { t.style.height = "auto"; t.style.height = t.scrollHeight + "px"; }); };
function heroDays() {
  const p = Track.all[0]; if (!p || !p.lane) return; const h = p.lane + p.gap, small = innerWidth < 700, f = Math.max(small ? 11.5 : 0, p.lane * (small ? .8 : .86)), tf = Math.max(small ? 10.5 : 9, p.lane * .56), th = Math.max(p.lane, tf * 1.6);
  /* The lanes show your main goal on its days in this week. Until there is one, they show an example. */
  const g = [mainGoal()].find(m => m && m.until >= now()), order = dayOrder(), ds = weekDays(weekStart(now())), mine = g ? S.blocks.filter(b => b.goal === g.id && ds.includes(b.date)) : [], on = i => { const b = mine.find(x => dow(x.date) === i); return g ? b || (!mine.length && g.days.includes(i) ? g : null) : hasData() || i % 2 || i > 4 ? null : { time: "07:30" }; };
  $("#heroDays").innerHTML = order.map(k => DAY[k]).map((d, i) => `<b style="top:${4 + i * h}px;width:${p.x0 - (small ? 7 : 12)}px;font-size:${f}px;line-height:${p.lane}px">${small ? d : d.toUpperCase()}</b>`).join("") + order.map((k, i) => { const b = on(k); return b ? `<i style="top:${4 + i * h + (p.lane - th) / 2}px;left:${p.x0 + p.lane * (small ? .5 : 3.4)}px;height:${th}px;font-size:${tf}px"><span dir="auto">${b.done ? "✓ " : ""}${g ? esc(g.title) : "Korean"}</span>${b.time ? hm(b.time) : ""}</i>` : ""; }).join("");
}
if ("scrollRestoration" in history) history.scrollRestoration = "manual";
V.sun = S.sun; paint(); fit(); Track.start(); heroDays(); new ResizeObserver(() => heroDays()).observe($(".hero .track"));
document.fonts.ready.then(() => { paint("lanes"); Track.place(); });
const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("seen"); seen.unobserve(e.target); } }), { rootMargin: "0px 0px -18% 0px" });
[".gridzone", "#r-band", "#r-lanes", "#r-sum"].forEach(s => seen.observe($(s)));
const first = location.hash.slice(1); if (first && $("#" + CSS.escape(first))) jump(first, true); else if (S.goals.length || S.blocks.length) jump(mainGoal() && mainGoal().until < now() ? "choose" : reviewDue() ? "back" : "week", true);
dock();
let w0 = innerWidth; addEventListener("resize", () => { setTimeout(heroDays, 0); if (innerWidth !== w0) { w0 = innerWidth; V.wide = innerWidth >= 900; paint("grid", "lanes", "year"); fit(); } dock(); });
addEventListener("storage", e => { if (e.key === KEY || e.key === null) { S = load(); weeks(); if (!$("#sheet").open) { paint(); fit(); } } });
addEventListener("beforeinstallprompt", e => { e.preventDefault(); installEvt = e; paint("take"); });
let today = now(); document.addEventListener("visibilitychange", () => { if (!document.hidden && now() !== today) { if (V.ws === weekStart(today)) V.ws = weekStart(now()); today = now(); V.back = reviewDue() || weekStart(today); if (!$("#sheet").open) paint(); } });
if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost") && window.top === window) navigator.serviceWorker.register("sw.js").catch(() => {});
})();
