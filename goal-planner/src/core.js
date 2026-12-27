"use strict";
/* Goal Planner, the part without a screen: dates, the saved state, the rules for goals and weeks, plans from an AI, files.
   Everything runs on the device and nothing is sent anywhere.
   Functions that change S don't save. The screen calls save() once after a change, so it can keep a copy for "Undo" first. */

const core = {}; // core.onsave = ok => { ... } is set by the screen and runs after every save()

/* ---------- small helpers ---------- */
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const pad = n => String(n).padStart(2, "0");
const norm = s => String(s || "").trim().toLowerCase().replace(/\s+/g, " ");
const nl = v => esc(v).replace(/\n/g, "<br>");
const many = (n, one, more) => n + " " + (n === 1 ? one : more || one + "s");
/* Letters and digits only, for comparing what people type. A text without any (just an emoji) stays as it is. */
const bare = s => { const n = norm(s).normalize("NFC"); return n.replace(/[^\p{L}\p{M}\p{N}]+/gu, "") || n; };
/* Loose match: case, spaces and punctuation don't count, and one may contain the other if the shorter one has 6 or more characters. */
const alike = (a, b) => { const [x, y] = [bare(a), bare(b)].sort((p, q) => p.length - q.length); return !!x && (x === y || (x.length > 5 && y.includes(x))); };

/* Dates are "YYYY-MM-DD" strings, and the maths runs in UTC so daylight saving can't shift a day. */
const D = s => new Date(s + "T00:00:00Z"), iso = d => d.toISOString().slice(0, 10);
const add = (s, n) => { const d = D(s); d.setUTCDate(d.getUTCDate() + n); return iso(d); };
const addMonths = (s, n) => { const d = D(s), day = d.getUTCDate(); d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth() + n); const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate(); d.setUTCDate(Math.min(day, last)); return iso(d); };
let now = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; }; // let, so the tests can set the day
let timeNow = () => { const d = new Date(); return pad(d.getHours()) + ":" + pad(d.getMinutes()); };
const dow = s => (D(s).getUTCDay() + 6) % 7; // Monday = 0
const fmt = (s, o) => D(s).toLocaleDateString("en-GB", { timeZone: "UTC", ...o });
const DAY = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const mins = t => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
/* "07:30" or "7:30 AM", whichever the device uses. The words stay English like the rest of the page. */
const clock = t => {
  if (!t) return ""; if (core.h12 === undefined) try { core.h12 = !!new Intl.DateTimeFormat((typeof navigator === "object" && navigator.language) || "en-GB", { hour: "numeric" }).resolvedOptions().hour12; } catch { core.h12 = false; } // an odd language setting must not stop the page
  const [h, m] = t.split(":").map(Number); return core.h12 ? new Date(2000, 0, 1, h, m).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }) : t;
};
const dur = m => { m = Math.round(m); const h = Math.floor(m / 60), r = m % 60; return h ? h + " h" + (r ? " " + r + " min" : "") : r + " min"; };

/* ---------- state ---------- */
const KEY = "goal-planner";
const STATUS = { main: "Main goal", side: "On the side", later: "Waiting", paused: "Paused", done: "Reached" };
const sundayStart = () => { try { const l = new Intl.Locale(navigator.language), w = l.getWeekInfo ? l.getWeekInfo() : l.weekInfo; return (w && w.firstDay) === 7; } catch { return false; } };
/* `began` is the day the planner was first used, so nobody is asked to look back on a week before that.
   mains: from the first to the last day, both included. For the goal that is the main goal now, `to` is the planned end. */
const blank = () => ({ app: KEY, v: 1, year: +now().slice(0, 4) + (now().slice(5, 7) > "09" ? 1 : 0), sun: sundayStart(), lookback: 6, motto: "", started: false, saved: "", began: now(),
  areas: Array.from({ length: 8 }, () => ({ name: "", steps: Array(8).fill("") })), goals: [], mains: [], fixed: [], blocks: [], reviews: {} });

/* Every saved, restored or pasted plan passes through here, so a broken or edited file can't bring in anything unexpected.
   All of these take anything at all and never throw. Text can still contain HTML, so the screen puts it through esc(). */
const str = (v, n = 300) => typeof v === "string" ? v.slice(0, n) : typeof v === "number" ? String(v) : "";
const list = v => Array.isArray(v) ? v : [];
const isDate = v => typeof v === "string" && /^2[01]\d\d-\d\d-\d\d$/.test(v) && !isNaN(D(v)) && iso(D(v)) === v; // 2000 to 2199, like S.year
const isId = v => typeof v === "string" && /^[a-z0-9]{1,40}$/.test(v);
const toTime = v => { // "07:30", "7.30", "0730", "7:30 PM", "7 p.m."
  const m = /^\s*(\d{1,2})(?:[:.h]?(\d{2}))?\s*(?:([ap])\.?\s?m\b)?/i.exec(str(v)); if (!m) return "";
  const half = (m[3] || "").toLowerCase(), n = +(m[2] || 0); let h = +m[1];
  if (half === "p" && h < 12) h += 12; if (half === "a" && h === 12) h = 0;
  return h < 24 && n < 60 ? pad(h) + ":" + pad(n) : "";
};
const toMin = (v, d = 30) => { const n = Math.round(parseFloat(str(v))); return n > 0 ? Math.min(n, 1440) : d; };
const toDays = v => [...new Set(list(v).filter(n => /^[0-6]$/.test(str(n))).map(Number))].sort();
const toMonth = v => (/^2[01]\d\d-(?:0[1-9]|1[0-2])(?!\d)/.exec(str(v)) || [""])[0];
const toDay = v => { const t = str(v).trim().slice(0, 10), m = toMonth(t); return isDate(t) ? t : m ? add(addMonths(m + "-01", 1), -1) : ""; }; // a month alone means its last day
const ifPart = v => str(v).trim().replace(/^(?:if\s+)+/i, "").replace(/[,.\s]+$/, ""), thenPart = v => str(v).trim().replace(/^(?:then\s+)+/i, "").replace(/[.\s]+$/, "");
const MOST = 60, newStep = x => ({ t: str(x && typeof x === "object" ? x.t : x, 200).trim(), done: !!(x && x.done), ...(x && x.done && isDate(x.on) ? { on: x.on } : {}) }); // on: the day it was ticked
/* Complete, checked things made from whatever is given. The screen can use them too: S.blocks.push(newBlock({ date, goal, ... })).
   A goal can have two days of its own, `start` and `by`. For the main goal `since` is the day it started or will start, and `until`
   the day after which the planner asks about it: `by`, or the end of three months when there is no `by` or it is still far away. */
const newGoal = o => { const k = str(o.status), sq = /^[0-7]\.[0-7]$/.test(str(o.sq)) ? o.sq : ""; return {
  id: isId(o.id) ? o.id : uid(), title: str(o.title, 200).trim() || "Untitled", status: k === "small" ? "side" : Object.hasOwn(STATUS, k) ? k : "later",
  since: isDate(o.since) ? o.since : "", until: isDate(o.until) ? o.until : "", area: str(o.area, 80), why: str(o.why, 600), measure: str(o.measure, 400), instead: str(o.instead, 200).trim(), start: toDay(o.start), by: toDay(o.start) > (toDay(o.by) || "9") ? "" : toDay(o.by),
  days: toDays(o.days), time: toTime(o.time), min: toMin(o.min), if: ifPart(o.if), then: thenPart(o.then),
  steps: list(o.steps).slice(0, MOST).map(newStep).filter(x => x.t),
  sq, wish: sq ? str(o.wish, 160) : "" }; }; // the goal's square in the grid as "area.step", and what that square said last
const newFixed = o => ({ id: isId(o.id) ? o.id : uid(), title: str(o.title, 120).trim() || "Untitled", days: toDays(o.days), time: toTime(o.time) || "09:00", min: toMin(o.min, 60) });
const newBlock = o => ({ id: isId(o.id) ? o.id : uid(), date: isDate(o.date) ? o.date : "", time: toTime(o.time), min: toMin(o.min), title: str(o.title, 200).trim(), goal: isId(o.goal) ? o.goal : "", done: !!o.done, extra: !!o.extra, was: o.done && isDate(o.was) ? o.was : "" }); // was: its own day, when it was done before that

/* Three months: from a day up to the 15th to the end of the month two months later, after the 15th one month longer.
   Before the planner's year begins, a main goal without a start of its own counts from 1 January. */
const three = d => add(addMonths(d.slice(0, 8) + "01", +d.slice(8) > 15 ? 4 : 3), -1);
const phase = (d, year = S.year) => { const first = year + "-01-01", since = d < first ? first : d; return { since, until: three(since) }; };
/* `end` is the end of three months. A goal with a day of its own runs until then, but when that is more than six weeks after `end`,
   the planner asks in between if it's still the right one. */
const askOn = (g, end) => g.by && g.by <= add(end, 45) ? g.by : end;
const lasts = g => g.by > g.until ? g.by : g.until; // the last day of a main goal, as the person knows it
const midway = g => g.by > g.until && g.by >= now(); // the planner asks in between, not at the end

const CLOSER = ["yes", "bit", "no"]; // did the week bring them closer to what they want to be able to do?
function clean(o) {
  const s = blank(); if (!o || typeof o !== "object" || Array.isArray(o)) return s;
  const seen = new Set(), things = (v, max, make) => list(v).filter(x => x && typeof x === "object").slice(0, max).map(x => { x = make(x); while (seen.has(x.id)) x.id = uid(); seen.add(x.id); return x; });
  const y = Math.round(parseFloat(str(o.year))); if (y >= 2000 && y < 2200) s.year = y;
  if (typeof o.sun === "boolean") s.sun = o.sun;
  if (Number.isInteger(o.lookback) && o.lookback >= 0 && o.lookback < 7) s.lookback = o.lookback;
  s.motto = str(o.motto, 160); s.started = !!o.started; s.saved = isDate(o.saved) ? o.saved : ""; s.began = isDate(o.began) ? o.began : "";
  s.areas.forEach((a, i) => { const x = list(o.areas)[i] || {}; a.name = str(x.name, 80); a.steps = a.steps.map((_, j) => str(list(x.steps)[j], 160)); });

  s.goals = things(o.goals, 300, newGoal);
  let main = null; const taken = new Set();
  s.goals.forEach(g => {
    if (g.status === "main") { if (main) g.status = "side"; else main = g; }
    if (g.sq && taken.has(g.sq)) g.sq = g.wish = ""; else if (g.sq) taken.add(g.sq);
  });
  if (main) {
    if (!(main.since && main.until >= main.since)) Object.assign(main, phase(main.since || now(), s.year));
    main.start = ""; if (main.by < main.since) main.by = ""; else if (main.by < main.until) main.until = main.by;
  }

  s.mains = list(o.mains).filter(x => x && typeof x === "object" && isDate(x.from) && isDate(x.to) && x.from <= x.to).slice(-400)
    .map(x => ({ goal: isId(x.goal) ? x.goal : "", title: str(x.title, 200), from: x.from, to: x.to })).sort((a, b) => a.from < b.from ? -1 : a.from > b.from ? 1 : 0);
  const e = s.mains[s.mains.length - 1]; // the last entry belongs to the main goal and ends with its three months
  if (main) { if (e && e.goal === main.id && e.from <= main.until) e.to = main.until; else s.mains.push({ goal: main.id, title: main.title, from: main.since, to: main.until }); }

  s.fixed = things(o.fixed, 200, newFixed);
  const perDay = {}; s.blocks = things(list(o.blocks).filter(b => b && isDate(b.date) && (perDay[b.date] = (perDay[b.date] || 0) + 1) <= 60), 20000, newBlock); // a broken file with thousands of entries on one day would freeze the page
  const ids = new Set(s.goals.map(g => g.id)); s.blocks.forEach(b => { if (!ids.has(b.goal)) b.goal = ""; }); // a block's goal always exists
  for (const [k, r] of Object.entries(o.reviews && typeof o.reviews === "object" ? o.reviews : {})) {
    if (!r || !isDate(k) || dow(k)) continue;
    const x = { well: str(r.well, 4000), dropped: str(r.dropped, 4000), change: str(r.change, 4000), ...(CLOSER.includes(r.closer) ? { closer: r.closer } : {}), ...(isDate(r.on) ? { on: r.on } : {}) };
    if (Object.values(x).some(Boolean)) s.reviews[k] = x;
  }
  return s;
}

let canStore = true; // false when the browser doesn't let the planner keep anything
function load() { try { const t = localStorage.getItem(KEY); return clean(t ? JSON.parse(t) : null); } catch (e) { if (!(e instanceof SyntaxError)) canStore = false; return blank(); } }
let S = load();
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); canStore = true; } catch { canStore = false; }
  if (!core.asked && S.goals.length && typeof navigator === "object" && navigator.storage && navigator.storage.persist) { core.asked = true; navigator.storage.persist().catch(() => {}); } // so the browser doesn't clear it when space runs out. Firefox asks the person, so not before there is a goal
  if (core.onsave) core.onsave(canStore);
  return canStore;
}
const hasData = () => !!(S.motto || S.goals.length || S.blocks.length || S.fixed.length || Object.keys(S.reviews).length || S.areas.some(a => a.name || a.steps.some(Boolean)));

/* ---------- reading the state ---------- */
const goal = id => S.goals.find(g => g.id === id), mainGoal = () => S.goals.find(g => g.status === "main");
const active = () => S.goals.filter(g => g.status === "main" || g.status === "side");
const weekStart = d => add(d, S.sun ? -((dow(d) + 1) % 7) : -dow(d));
const weekKey = ws => S.sun ? add(ws, 1) : ws; // reviews are filed under the Monday
const weekDays = ws => Array.from({ length: 7 }, (_, i) => add(ws, i));
const dayOrder = () => S.sun ? [6, 0, 1, 2, 3, 4, 5] : [0, 1, 2, 3, 4, 5, 6];
const weekName = ws => { const e = add(ws, 6), same = ws.slice(0, 7) === e.slice(0, 7); return fmt(ws, same ? { day: "numeric" } : { day: "numeric", month: "short" }) + "–" + fmt(e, { day: "numeric", month: "short" }); };
const overlap = (a, b) => !!(a.time && b.time) && mins(a.time) < mins(b.time) + b.min && mins(b.time) < mins(a.time) + a.min;
const byTime = (a, b) => { const x = a.time || "99", y = b.time || "99"; return x < y ? -1 : x > y ? 1 : 0; };
const daysText = d => { const k = d.join(""); return !d.length ? "" : k === "0123456" ? "every day" : k === "01234" ? "Mon to Fri" : k === "56" ? "weekends" : dayOrder().filter(x => d.includes(x)).map(x => DAY[x]).join(", "); };
const whenText = g => [daysText(g.days), g.time && clock(g.time), g.days.length && dur(g.min)].filter(Boolean).join(" · ");
const blocksOn = d => S.blocks.filter(b => b.date === d).sort(byTime);
const fixedOn = d => S.fixed.filter(f => f.days.includes(dow(d))).sort(byTime);
const doing = g => g.instead || g.title; // a goal like "less phone" stands in the week as what is done instead
const titleOf = b => { const g = goal(b.goal); return b.title || (g && doing(g)) || "Untitled"; };
const byDay = (a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : byTime(a, b), ownDay = b => b.was || b.date; // the day it was planned for

/* ---------- the main goal and the others ---------- */
/* The last day of a main goal's time. If the person just went on after `until`, it lasts to the last day they ticked something. */
const runsTo = g => S.blocks.reduce((d, b) => b.goal === g.id && b.done && b.date > d ? b.date : d, g.until);
/* Was the block's goal the main goal on that day? What is open or still to come goes by the goal's status now. Three months that count
   from 1 January belong to a goal chosen before that, so what was done until then counts too. */
const since = d => d === S.year + "-01-01" ? "" : d;
const isMain = b => {
  const t = now(), m = mainGoal(), is = !!m && m.id === b.goal;
  if (is && (b.date >= t || b.date >= since(m.since) || m.since > t)) return true;
  if (b.date > t || (b.date === t && !b.done)) return false;
  return S.mains.some(e => since(e.from) <= b.date && b.date <= e.to && (b.goal ? e.goal === b.goal : !goal(e.goal) && e.title === b.title)); // a deleted goal is known by its title
};
const dropOpen = id => { const t = now(); S.blocks = S.blocks.filter(b => b.goal !== id || b.done || b.date < t); };

function setStatus(id, k) {
  const g = goal(id), t = now(); if (!g || !Object.hasOwn(STATUS, k) || g.status === k) return;
  if (k === "main") {
    const old = mainGoal(); if (old) setStatus(old.id, old.days.length ? "side" : "later");
    const e = S.mains[S.mains.length - 1], on = e && e.goal === id && e.to >= add(t, -1) && !(g.start > t), own = g.start && (g.start > t ? g.start : t); g.status = k; g.start = "";
    if (on && g.until >= t) { e.to = g.until; return; } // back right after: its time just goes on
    Object.assign(g, own ? { since: own } : phase(t)); if (g.by < (g.since > t ? g.since : t)) g.by = ""; g.until = askOn(g, three(g.since));
    if (on) e.to = g.until; else S.mains.push({ goal: id, title: g.title, from: g.since, to: g.until });
    return;
  }
  if (g.status === "main") {
    const e = S.mains[S.mains.length - 1], end = runsTo(g);
    if (e && e.goal === id) { e.title = g.title; e.to = end < t ? end : t; if (e.from >= t) S.mains.pop(); } // chosen today or not begun yet: it never had a day
    if (g.since > t && g.since !== S.year + "-01-01") g.start = g.since; // a start of its own that is still to come stays
  }
  g.status = k;
  if (k !== "side") dropOpen(id);
}
/* The main goal goes on: until the day that is given, or its own day if that is still to come, otherwise for three more months. Its first day stays. */
function again(id, by) {
  const g = goal(id), t = now(), e = S.mains[S.mains.length - 1]; if (!g || g.status !== "main") return;
  const end = runsTo(g), on = e && e.goal === id && (end >= add(t, -1) || g.by >= t); by = toDay(by) || g.by; g.by = by >= t ? by : ""; g.until = askOn(g, three(t));
  if (on) { e.to = g.until; return; } // without a gap it is one long time
  if (e && e.goal === id) e.to = end;
  S.mains.push({ goal: id, title: g.title, from: t, to: g.until });
}
/* Sets the first and the last day of a goal: { start, by }, "" for none. An end before the start doesn't count, and for the main goal
   one before today doesn't either. Open sessions from today on that are now outside of it go. Returns how many. */
function setDates(id, p) {
  const g = goal(id), t = now(); if (!g) return 0;
  const main = g.status === "main", k = main ? "since" : "start"; let by = g.by;
  if (p.start !== undefined) g[k] = toDay(p.start) || (main ? phase(t).since : "");
  if (p.by !== undefined && !(main && toDay(p.by) && toDay(p.by) < t)) by = toDay(p.by);
  g.by = by >= g[k] ? by : "";
  if (main) {
    let end = three(g.since); while (end < (g.by ? add(t, 14) : t)) end = add(addMonths(add(end, 1), 3), -1); // whoever sets a new day in the last two weeks has just decided to go on
    const e = S.mains[S.mains.length - 1], was = S.mains[S.mains.length - 2]; g.until = askOn(g, end); if (p.start !== undefined) e.from = was && was.to > g.since ? was.to : g.since; e.to = g.until;
  }
  const n = S.blocks.length; S.blocks = S.blocks.filter(b => b.goal !== id || b.done || b.date < t || inTime(g, b.date)); return n - S.blocks.length;
}
/* Is the day between the goal's own first and last day? Whoever just goes on after three months without a day of its own can. */
const inTime = (g, d) => d >= (g.status === "main" ? g.since : g.start) && !(g.by && d > g.by);
/* The goals that wait for a day of their own, the next one first. For two weeks after that day the planner reminds of it. */
const planned = () => S.goals.filter(g => g.status === "later" && g.start > add(now(), -14)).sort((a, b) => a.start < b.start ? -1 : a.start > b.start ? 1 : 0);
function removeGoal(id) { // what was done stays, under the goal's name
  const g = goal(id); if (!g) return;
  setStatus(id, "later"); dropOpen(id);
  S.mains.forEach(e => { if (e.goal === id) e.title = g.title; });
  S.blocks.forEach(b => { if (b.goal === id) { b.title = b.title || g.title; b.goal = ""; b.extra = true; } }); // extra: copyWeek leaves it out
  S.goals = S.goals.filter(x => x !== g);
}
/* Changes when and how long. Open blocks from today on that still had the old time and length move along. Returns how many. */
function setPlan(id, p) {
  const g = goal(id), t = now(); if (!g) return 0;
  const old = { time: g.time, min: g.min }, time = toTime(p.time); let n = 0;
  if (p.time !== undefined && (time || !str(p.time).trim())) g.time = time;
  if (p.min !== undefined) g.min = toMin(p.min, g.min);
  if (p.days !== undefined) g.days = toDays(p.days);
  if (p.if !== undefined) g.if = ifPart(p.if);
  if (p.then !== undefined) g.then = thenPart(p.then);
  if (g.time !== old.time || g.min !== old.min) S.blocks.forEach(b => { if (b.goal === id && !b.done && b.date >= t && b.time === old.time && b.min === old.min) { b.time = g.time; b.min = g.min; n++; } });
  return n;
}

/* ---------- small steps ---------- */
/* A goal's small steps are its to-do list without days. A ticked one remembers when, so the look back can name it. */
function addStep(id, t) { const g = goal(id), x = newStep(t); if (!g || !x.t || g.steps.length >= MOST) return; g.steps.push(x); return x; }
function tickStep(id, i) { const x = ((goal(id) || {}).steps || [])[i]; if (!x) return; x.done = !x.done; if (x.done) x.on = now(); else delete x.on; return x; }
const stepsDone = (from, to) => S.goals.flatMap(g => g.steps.filter(x => x.done && x.on >= from && x.on <= to).map(x => x.t));

/* Is a goal about stopping something? "Less phone", "no sugar", "stop smoking", "weniger Handy". But not "in less than two hours", "run 5 km without stopping" or "say no more often". */
const stops = t => { const s = norm(t).replace(/\u2019/g, "'").replace(/\bsay(?:ing)? no\b|\b(?:less|fewer) than\b|\bno\. ?\d|\bnon-?stop\b|\bstop[- ]?motion\b|\bweniger als\b|\bnicht nur\b|\bwithout\b.*/g, " ");
  return /\b(?:less|fewer|no|not|never|stop(?:ping)?|quit(?:ting)?|avoid(?:ing)?|reduc(?:e|ing)|don'?t|give up|giving up|get rid of|cut(?:ting)? (?:down|out|back)|weniger|kein(?:e[mnrs]?)?|nicht|nie|aufh(?:\u00f6|oe)ren|verzichten)\b/.test(s); };

/* ---------- the grid ---------- */
/* The filled squares as wishes, each with the goal that belongs to it. A goal knows its square (sq), so a renamed square keeps its goal.
   Otherwise the text decides: first the same text, then a loose match with a goal that has no square yet. */
function squares() {
  const out = [], free = new Set(S.goals), give = (q, g) => { if (g) { q.id = g.id; free.delete(g); } };
  S.areas.forEach((x, a) => x.steps.forEach((s, i) => { if (s.trim()) out.push({ text: s.trim(), area: x.name, a, i, id: "" }); }));
  out.forEach(q => give(q, S.goals.find(g => g.sq === q.a + "." + q.i)));
  out.forEach(q => q.id || give(q, S.goals.find(g => bare(g.title) === bare(q.text))));
  out.forEach(q => q.id || give(q, [...free].find(g => alike(g.title, q.text))));
  return out;
}
/* Call this when the person leaves a square (change event, not on every key). A goal that still has the square's old text as its title
   is renamed along with it, a title of its own stays. An emptied square lets go of its goal. i = -1 is the area's name. */
function leaveSquare(a, i) {
  if (i < 0) { S.goals.forEach(g => { if (g.sq && +g.sq[0] === a) g.area = S.areas[a].name.trim(); }); return; }
  const t = S.areas[a].steps[i].trim(), g = S.goals.find(x => x.sq === a + "." + i); if (!g || t === g.wish) return;
  if (!t) { g.sq = g.wish = ""; return; }
  if (bare(g.title) === bare(g.wish)) g.title = t;
  g.wish = t;
}
function takeSquare(a, i) { // the goal for a square (i = -1: for the area itself), a new one if there is none; null for an empty square
  const x = S.areas[a], text = (i < 0 ? x.name : x.steps[i]).trim(); if (!text) return null;
  let g = i < 0 ? S.goals.find(y => bare(y.title) === bare(text)) : goal(squares().find(q => q.a === a && q.i === i).id);
  if (!g) S.goals.push(g = newGoal({ title: text, area: x.name.trim() }));
  if (i >= 0 && !(g.sq && S.areas[g.sq[0]].steps[g.sq[2]].trim())) { g.sq = a + "." + i; g.wish = text; }
  leaveSquare(a, i); return g;
}

/* ---------- the week ---------- */
/* The usual days that are still free. A session moved to another day or done before its day counts too, so a goal with four usual days never gets a fifth session. */
const gaps = (ws, id) => active().filter(g => !id || g.id === id).flatMap(g => {
  const ds = weekDays(ws).filter(d => d >= now() && inTime(g, d)), usual = ds.filter(d => g.days.includes(dow(d))), has = S.blocks.filter(b => b.goal === g.id && (ds.includes(b.date) || ds.includes(b.was)));
  return usual.filter(d => !has.some(b => b.date === d || b.was === d)).slice(0, Math.max(0, usual.length - has.length)).map(d => ({ g, d }));
});
const canPlace = (ws, id) => gaps(ws, id).length;
function place(ws, id) { const x = gaps(ws, id); x.forEach(({ g, d }) => S.blocks.push(newBlock({ date: d, time: g.time, min: g.min, goal: g.id }))); return x.length; }
/* Puts the goal on that day or takes it off again, and keeps its usual days in step. Returns 1 (added), -1 (removed) or 0 (it's done, so it stays). */
function toggleDay(id, date) {
  const g = goal(id); if (!g || !isDate(date)) return 0;
  const on = S.blocks.filter(b => b.goal === id && b.date === date), open = on.filter(b => !b.done), day = dow(date);
  if (!on.length) { S.blocks.push(newBlock({ date, time: g.time, min: g.min, goal: id })); g.days = toDays([...g.days, day]); return 1; }
  if (!open.length) return 0;
  S.blocks = S.blocks.filter(b => !open.includes(b)); if (open.length === on.length) g.days = g.days.filter(x => x !== day);
  return -1;
}
/* Copies the week before into this one, from today on. Skips extras, goals that aren't active, and days that already have the same thing. */
function copyWeek(ws) {
  const t = now(), from = weekDays(add(ws, -7)), to = weekDays(ws), there = S.blocks.filter(b => to.includes(ownDay(b))), fresh = [];
  const same = (a, b) => a.date === ownDay(b) && (a.goal ? a.goal === b.goal : !b.goal && bare(titleOf(a)) === bare(titleOf(b)));
  S.blocks.filter(b => from.includes(ownDay(b)) && !b.extra && (!b.goal || active().some(g => g.id === b.goal))).forEach(b => {
    const n = { ...b, id: uid(), date: add(ownDay(b), 7), done: false, was: "" };
    if (n.date >= t && !there.some(x => same(n, x)) && !fresh.some(x => same(n, x) && n.time === x.time)) fresh.push(n);
  });
  S.blocks.push(...fresh); return fresh.length;
}
/* Ticks something off, or opens it again. What is ticked before its day counts for today. It remembers its own day and goes back there when it's opened again. */
function tick(id, on) {
  const b = S.blocks.find(x => x.id === id), t = now(); if (!b) return;
  b.done = on === undefined ? !b.done : !!on;
  if (b.done && b.date > t) { b.was = b.was || b.date; b.date = t; } else if (!b.done && b.was) { b.date = b.was; b.was = ""; }
  return b;
}
/* What comes after today: the rest of this week, or next week once nothing is left in this one. */
function ahead() {
  const t = now(), ws = weekStart(t), of = w => { const ds = weekDays(w); return S.blocks.filter(b => !b.done && b.date > t && ds.includes(b.date)).sort(byDay); }, here = of(ws);
  return here.length ? { next: false, items: here } : { next: true, items: of(add(ws, 7)) };
}
function move(id, p) { // changes only what is given: { date, time, min, title, done, goal }
  const b = S.blocks.find(x => x.id === id), time = toTime(p.time); if (!b) return;
  if (isDate(p.date) && p.date !== b.date) { b.date = p.date; b.was = ""; }
  if (p.time !== undefined && (time || !str(p.time).trim())) b.time = time;
  if (p.min !== undefined) b.min = toMin(p.min, b.min);
  if (p.title !== undefined) b.title = str(p.title, 200).trim();
  if (p.goal === "" || goal(p.goal)) b.goal = p.goal;
  return tick(id, p.done === undefined ? b.done : p.done);
}
/* Everything on one day. `clash` names the other thing at the same time, on one of the two only: on the one that is neither the main goal
   nor fixed, otherwise on the later one. Nothing on done items or past days, and past days don't show what's fixed. */
function dayItems(date) {
  const past = date < now(), yields = x => x.kind === "block" && !x.main;
  const all = [...(past ? [] : fixedOn(date)).map(f => ({ kind: "fixed", id: f.id, title: f.title, time: f.time, min: f.min, done: false, main: false, goal: "", clash: "" })),
    ...blocksOn(date).map(b => ({ kind: "block", id: b.id, title: titleOf(b), time: b.time, min: b.min, done: b.done, main: isMain(b), goal: b.goal, clash: "" }))].sort(byTime);
  if (!past) all.forEach((x, i) => all.slice(i + 1).forEach(y => {
    if (!overlap(x, y)) return;
    const [mark, other] = yields(x) && !yields(y) ? [x, y] : [y, x];
    if (!mark.done && !mark.clash) mark.clash = other.title;
  }));
  return all;
}
/* The next quarter of an hour on that day at which the block (or the day's first clash) has `min` minutes free. "" if there is none before 22:00. */
function freeAfter(date, min, id) {
  const all = dayItems(date).filter(x => x.time), me = all.find(x => id ? x.id === id : x.clash); if (!me) return "";
  for (let m = Math.ceil(Math.max(mins(me.time), date === now() ? mins(timeNow()) : 0) / 15) * 15; m < 22 * 60; m += 15) {
    const time = pad(Math.floor(m / 60)) + ":" + pad(m % 60); if (!all.some(x => x !== me && overlap({ time, min }, x))) return time;
  }
  return "";
}

/* ---------- looking back ---------- */
/* The week that should be looked back on now, or "": on the look-back day and three days after it. It is the week that is mostly over on that day,
   so whoever looks back on the first day of a new week gets the week before. `on` in a review is the day somebody got to the end of it. */
function reviewDue() {
  const t = now(), ago = (dow(t) - S.lookback + 7) % 7; if (ago > 3) return "";
  const ws = weekStart(add(t, -ago - 3)), days = weekDays(ws), bl = S.blocks.filter(b => days.includes(b.date)), r = S.reviews[weekKey(ws)] || {};
  if (r.on && r.on >= add(t, -ago)) return ""; // they got to the end of it, whatever they skipped
  const used = bl.length || S.blocks.some(b => days.includes(b.was)) || (days[6] >= S.began && S.fixed.some(f => f.days.length)), written = [r.well, r.dropped, r.change].some(x => str(x).trim());
  return used && (!written || bl.some(b => !b.done && b.date < t)) ? ws : "";
}
/* Adds to what is written about a week: { well, dropped, change, closer, on }. */
const review = (ws, p) => { const k = weekKey(ws); return S.reviews[k] = { well: "", dropped: "", change: "", ...S.reviews[k], ...p }; };
function yearWeeks() {
  const first = S.year + "-01-01", last = S.year + "-12-31", t = now(), on = new Map(), out = [];
  S.blocks.forEach(b => { if (b.done) on.set(b.date, [...(on.get(b.date) || []), b]); });
  for (let ws = weekStart(first); ws <= last; ws = add(ws, 7)) out.push({ start: ws, days: weekDays(ws).map(date => {
    const x = on.get(date) || [];
    return { date, inYear: date >= first && date <= last, future: date > t, n: x.length, main: x.some(isMain), min: x.reduce((s, b) => s + b.min, 0) };
  }) });
  return out;
}
/* A goal that only runs over from the quarter before, by up to 15 days, isn't named when another one follows.
   What is planned for later is named too, unless it only begins in the last 15 days of a quarter that has a goal already. */
const quarters = () => {
  const m = mainGoal(), t = now(), last = S.mains.length - 1, end = m ? [runsTo(m), lasts(m)].sort()[1] : "";
  const had = S.mains.map((e, i) => m && m.id === e.goal && i === last ? { ...e, to: end } : e), soon = planned().map(g => ({ goal: g.id, from: g.start, to: g.by || three(g.start), soon: true }));
  return [1, 2, 3, 4].map(q => {
    const from = `${S.year}-${pad(q * 3 - 2)}-01`, to = add(addMonths(from, 3), -1), all = [...had, ...soon].filter(e => e.from <= to && e.to >= from);
    if (all.length > 1 && all[0].from < from && all[0].to < add(from, 15)) all.shift();
    const l = all.filter((e, i) => !i || !e.soon || e.from <= add(to, -15));
    return { q, from, to, names: [...new Set(l.map(e => (goal(e.goal) || e).title))].filter(Boolean), now: from <= t && t <= to, soon: l.length > 0 && l.every(e => e.soon) };
  });
};
function totals(from, to) { // what was done per goal; main: it was the main goal then, or is now if the time reaches up to today
  const sum = new Map(), m = mainGoal();
  S.blocks.forEach(b => {
    const g = b.done && b.date >= from && b.date <= to && goal(b.goal); if (!g) return;
    if (!sum.has(g.id)) sum.set(g.id, { goal: g.id, title: g.title, n: 0, min: 0, main: g === m && to >= now() });
    const r = sum.get(g.id); r.n++; r.min += b.min; r.main = r.main || isMain(b);
  });
  return [...sum.values()].sort((a, b) => b.main - a.main || b.min - a.min);
}

/* ---------- plans from an AI ---------- */
/* Models wrap the plan in thinking, fences or chatter, so look at every balanced {...} and [...] and keep the last one with goals in it.
   If a plan is cut off or broken, the goals inside it that are whole still count. */
function findJson(t) {
  const isGoal = g => !!g && typeof g === "object" && !!str(g.title).trim();
  const tidy = x => x.replace(/[\s\u200b]+/g, " ").replace(/,(\s*[}\]])/g, "$1"), straight = x => x.replace(/[\u201c-\u201f\u2033]/g, '"'); // broken lines and commas before a bracket; typographic quotes
  const scan = x => {
    let best = null, single = false, left = 1e7; // the limit keeps a text full of brackets from freezing the page
    for (let i = 0; i < x.length && left > 0; i++) {
      if (x[i] !== "{" && x[i] !== "[") continue;
      let depth = 0, inS = false, j = i;
      for (; j < x.length; j++, left--) { const c = x[j]; if (inS) { if (c === "\\") j++; else if (c === '"') inS = false; } else if (c === '"') inS = true; else if (c === "{" || c === "[") depth++; else if ((c === "}" || c === "]") && !--depth) break; }
      if (j >= x.length) continue;
      const raw = x.slice(i, j + 1); let o = null; // repair as little as possible, because quotes like these can also stand inside a text
      for (const s of [raw, tidy(raw), tidy(straight(raw))]) { try { o = JSON.parse(s); break; } catch { /* next try, then the next bracket */ } }
      if (!o) continue;
      if (list(o.goals || o).some(isGoal)) { best = Array.isArray(o) ? { goals: o } : o; single = false; i = j; }
      else if (isGoal(o)) { best = { goals: [...(single ? best.goals.filter(g => bare(str(g.title)) !== bare(str(o.title))) : []), o] }; single = true; i = j; }
    }
    return best;
  };
  t = String(t ?? "").slice(-1e5); if (/<\/(?:think|thinking|thought|reasoning)>/i.test(t)) t = t.replace(/<(think|thinking|thought|reasoning)>[\s\S]*?<\/\1>/gi, "");
  const answer = t.replace(/^[\s\S]*<\/(?:think|thinking|thought|reasoning)>/i, ""); // some apps show only the closing tag
  return scan(answer) || (answer === t ? null : scan(t));
}
const dayNames = v => { // ["Mon", "Tue"], "Mon, Wed", "Mon-Fri", "weekdays", "daily"
  const l = (Array.isArray(v) ? v.map(x => str(x)).join(" ") : str(v)).toLowerCase(), D3 = DAY.map(d => d.toLowerCase()); if (/daily|every ?day/.test(l)) return [0, 1, 2, 3, 4, 5, 6];
  const r = D3.map((d, i) => l.includes(d) ? i : -1).filter(i => i >= 0), x = /(mon|tue|wed|thu|fri|sat|sun)[a-z]*\.? ?(?:-|\u2013|\u2014|to|through|until) ?(mon|tue|wed|thu|fri|sat|sun)/.exec(l);
  if (x) for (let i = D3.indexOf(x[1]); i !== D3.indexOf(x[2]); i = (i + 1) % 7) r.push(i);
  if (/weekday/.test(l)) r.push(0, 1, 2, 3, 4); if (/weekend/.test(l)) r.push(5, 6); return toDays(r);
};
const fromAi = o => list(o && o.goals).filter(g => g && typeof g === "object" && str(g.title).trim()).slice(0, 12).map(g => ({ from: str(g.from, 160).trim(), title: str(g.title, 200).trim(), area: str(g.area, 80).trim(), why: str(g.why, 600).trim(), measure: str(g.measure, 400).trim(),
  start: toDay(g.start), by: toDay(g.by), days: dayNames(g.days), time: toTime(g.time), min: toMin(g.minutes ?? g.min), if: ifPart(g.if), then: thenPart(g.then), steps: list(g.steps).map(s => str(s && s.t ? s.t : s, 200).trim()).filter(Boolean).slice(0, 20).map(t => ({ t, done: false })) }));
/* The goal that a plan would update: the same title or wish, then the goal of the square with that wish, then a loose match. Reached goals stay as they are. */
function twin(p, skip = []) {
  const c = S.goals.filter(g => g.status !== "done" && !skip.includes(g.id)), names = [p.from, p.title].filter(Boolean), sq = p.from ? squares().filter(q => c.some(g => g.id === q.id)) : [];
  const q = sq.find(x => bare(x.text) === bare(p.from)) || sq.find(x => alike(x.text, p.from));
  return c.find(g => names.some(n => bare(n) === bare(g.title))) || (q && goal(q.id)) || c.find(g => names.some(n => alike(n, g.title)));
}
/* Writes a goal into the grid: into its own square, or the one with the wish it came from, or an empty one in its area. Never over anything else. */
function toGrid(from, g) {
  const text = g.title.slice(0, 160), open = squares().filter(q => !q.id || q.id === g.id), same = open.filter(q => from && bare(q.text) === bare(from));
  const own = open.find(q => g.sq === q.a + "." + q.i) || same[0] || open.find(q => from && alike(q.text, from)) || open.find(q => q.id === g.id);
  let a = own ? own.a : -1, i = own ? own.i : -1;
  if (!own) {
    a = S.areas.findIndex(x => x.name && bare(x.name) === bare(g.area));
    if (a < 0) a = S.areas.findIndex(x => alike(x.name, g.area));
    if (a < 0) a = S.areas.findIndex(x => x.name && from && bare(x.name) === bare(from)); // the wish was a whole area
    if (a < 0 && g.area) a = S.areas.findIndex(x => !x.name && !x.steps.some(Boolean));
    if (a < 0 || (i = S.areas[a].steps.findIndex(s => !s)) < 0) return;
  }
  [{ a, i }, ...same].forEach(q => { S.areas[q.a].steps[q.i] = text; }); // the same wish can stand in the grid twice
  if (S.areas[a].name) g.area = S.areas[a].name; else S.areas[a].name = g.area;
  g.sq = a + "." + i; g.wish = text;
}
/* Puts previewed plans into S and returns their goals. An existing goal is updated: what the plan leaves empty stays, ticked steps stay ticked, open blocks move along. */
function addPlans(plans) {
  const out = [];
  list(plans).filter(p => p && str(p.title).trim()).forEach(p => {
    const n = newGoal({ ...p, id: "", sq: "", status: "later" }), has = (l, t) => l.find(x => bare(x.t) === bare(t));
    let g = out.find(x => bare(x.title) === bare(n.title)) || twin(p, out.map(x => x.id)); // two plans never land in the same goal unless they have the same title
    if (g) {
      ["title", "area", "why", "measure"].forEach(k => { if (n[k]) g[k] = n[k]; });
      if (n.start || n.by) setDates(g.id, { ...(n.start ? { start: n.start } : {}), ...(n.by ? { by: n.by } : {}) });
      setPlan(g.id, { days: n.days.length ? n.days : g.days, time: n.time || g.time, min: n.days.length || n.time ? n.min : g.min, if: n.if || g.if, then: n.then || g.then });
      if (n.steps.length) g.steps = [...g.steps.filter(x => x.done && !has(n.steps, x.t)), ...n.steps.map(x => newStep({ ...has(g.steps, x.t), t: x.t }))].slice(0, MOST);
    } else S.goals.push(g = n);
    toGrid(str(p.from, 160).trim(), g); if (!out.includes(g)) out.push(g);
  });
  S.started = true; return out;
}
const aiText = skill => { const m = mainGoal(), a = S.areas.filter(x => x.name || x.steps.some(Boolean)).map(x => `- ${x.name || "No name yet"}: ${x.steps.filter(Boolean).join("; ") || "empty"}`), f = S.fixed.map(x => `- ${x.title}: ${daysText(x.days)}, ${x.time}, ${x.min} minutes`);
  return str(skill, 1e5).replace(/^---\n[\s\S]*?\n---\n/, "").trim() + `\n\n# My situation\n\nToday is ${now()}. I am planning ${S.year}.\n\nMy grid:\n${a.join("\n") || "- still empty"}\n\nFixed in my week:\n${f.join("\n") || "- nothing entered yet"}\n\n${m ? `My main goal${m.by ? "" : " for the next three months"}: ${m.title}\n${[m.instead && "What I do instead: " + m.instead, m.measure && "What I want to be able to do: " + m.measure, m.by && `From ${m.since} to ${m.by}`, whenText(m) && "When: " + whenText(m), m.if && m.then && `If ${m.if}, then ${m.then}.`].filter(Boolean).map(x => `- ${x}\n`).join("")}\nI have already chosen it. Please skip step 1, start with step 2 for this goal and ask me your first question.` : "Please start with step 1 now and ask me your first question."}\n`; };

/* ---------- files ---------- */
const b64 = b => { let s = ""; new Uint8Array(b).forEach(c => { s += String.fromCharCode(c); }); return btoa(s); }, unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const canLock = () => typeof crypto === "object" && !!crypto.subtle; // passwords need a browser that allows this here
async function keyFrom(pw, salt, it) { const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(pw.normalize("NFC")), "PBKDF2", false, ["deriveKey"]); return crypto.subtle.deriveKey({ name: "PBKDF2", hash: "SHA-256", salt, iterations: it }, k, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]); }
async function lock(text, pw) { const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12)), it = 600000; return { salt: b64(salt), iv: b64(iv), it, data: b64(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await keyFrom(pw, salt, it), new TextEncoder().encode(text))) }; }
async function unlock(e, pw) { return new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64(e.iv) }, await keyFrom(pw, unb64(e.salt), Math.min(+e.it || 600000, 5e6)), unb64(e.data))); }
/* The object for the backup file. After the file is really saved, the screen sets S.saved = now() and calls save(). */
async function makeBackup(password) {
  const o = { app: KEY, kind: "backup", v: 1, made: now() }, text = JSON.stringify(S);
  if (password) o.locked = await lock(text, password); else o.state = JSON.parse(text);
  return o;
}
/* Every goal that isn't done and every idea in the grid, for the app blocker Instead: the title, the area and what could be done next.
   Reasons, dates and the week stay here. `title` and `lines` are the main goal once more, for the app's first versions. */
/* This week and the next, Monday first, with 1 to 7 for the days: f comes back every week, b has its date. A goal's usual days count as planned, also when nobody opened that week yet. */
function weekOver() {
  const t = now(), from = add(t, -dow(t)), to = add(from, 13), inIt = d => d >= from && d <= to, text = s => s.trim().slice(0, 80), id = g => g ? { g: g.sq || g.id } : {};
  const f = S.fixed.filter(x => x.days.length && x.title.trim()).map(x => ({ i: x.id, t: text(x.title), d: x.days.map(d => d + 1).sort().join(""), h: x.time, n: x.min }));
  const b = S.blocks.filter(x => inIt(x.date)).map(x => ({ i: x.id, ...id(goal(x.goal)), t: text(titleOf(x)), d: x.date, h: x.time, n: x.min, ...(x.done ? { x: 1 } : {}) }));
  const usual = [0, 7].flatMap(n => gaps(add(weekStart(t), n))).filter(x => inIt(x.d)).map(({ g, d }) => ({ i: "", ...id(g), t: text(doing(g)), d, h: g.time, n: g.min }));
  return { f, b: [...b, ...usual].sort((x, y) => x.d < y.d ? -1 : x.d > y.d ? 1 : 0) };
}
function handover() {
  const cut = t => t.trim().slice(0, 80), rank = { main: 0, side: 1 }, m = mainGoal();
  const next = g => [...new Set([g.then, ...g.steps.filter(s => !s.done).map(s => s.t), g.instead].map(cut).filter(Boolean))].slice(0, 8);
  const goals = S.goals.filter(g => g.status !== "done").sort((a, b) => (rank[a.status] ?? 2) - (rank[b.status] ?? 2)).map(g => ({ i: g.sq || g.id, t: cut(g.title), a: g.area.trim(), l: next(g), ...(g === m ? { m: 1 } : {}) }));
  goals.push(...squares().filter(q => !q.id).map(q => ({ i: q.a + "." + q.i, t: cut(q.text), a: q.area.trim(), l: [] })));
  return goals.length ? { app: KEY, kind: "goal", v: 1, title: m ? cut(m.title) : "", lines: m ? next(m) : [], goals, w: weekOver() } : null;
}
/* The state from a backup, ready to become S. Throws Error("not-ours" | "needs-password" | "wrong-password" | "damaged"),
   or "no-crypto" when the file has a password and this browser can't open it. */
async function openBackup(o, password) {
  const no = why => { throw new Error(why); }, thing = v => !!v && typeof v === "object" && !Array.isArray(v);
  if (!thing(o) || o.app !== KEY || o.kind !== "backup") no("not-ours");
  let st = o.state;
  if (o.locked) {
    const e = o.locked; try { if (![e.salt, e.iv, e.data].every(x => typeof x === "string" && unb64(x).length > 11) || !(e.it >= 1 && e.it <= 5e6)) throw 0; } catch { no("damaged"); }
    if (!password) no("needs-password"); if (!canLock()) no("no-crypto");
    let text = ""; try { text = await unlock(e, password); } catch { no("wrong-password"); }
    try { st = JSON.parse(text); } catch { no("damaged"); }
  }
  if (!thing(st) || !Array.isArray(st.goals)) no("damaged");
  return Object.assign(clean(st), { started: true, saved: isDate(o.made) ? o.made : "" });
}
const icsEsc = s => s.replace(/[\\;,]/g, "\\$&").replace(/\r\n?|\n/g, "\\n").replace(/[\x00-\x08\x0b-\x1f\x7f]/g, "");
/* Calendar lines are at most 75 bytes long. A longer one goes on in the next line after a space, never in the middle of a character. */
const fold = l => { const e = new TextEncoder(); let out = "", n = 0; for (const c of l) { const k = e.encode(c).length; if (n + k > 75) { out += "\r\n "; n = 1; } out += c; n += k; } return out; };
/* Times without a time zone, so 07:30 stays 07:30 wherever the person is. alarm: how many minutes before the start the calendar should remind them,
   undefined for no reminder. Only what is still to come and has a time gets one. */
function ics(bl, neutral, alarm) {
  const st = new Date().toISOString().replace(/[-:]|\.\d+/g, ""), name = b => neutral ? "Focus time" : titleOf(b), out = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//kopkascanvas.com//Goal Planner//EN", "CALSCALE:GREGORIAN"];
  bl.forEach(b => { const d = b.date.replace(/-/g, ""); out.push("BEGIN:VEVENT", `UID:${b.id}@goal-planner`, "DTSTAMP:" + st, ...(b.time ? [`DTSTART:${d}T${b.time.replace(":", "")}00`, `DURATION:PT${b.min}M`] : [`DTSTART;VALUE=DATE:${d}`, `DTEND;VALUE=DATE:${add(b.date, 1).replace(/-/g, "")}`]), "SUMMARY:" + icsEsc(name(b)), ...(alarm >= 0 && b.time && !b.done && b.date >= now() ? ["BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:" + icsEsc(name(b)), `TRIGGER:${alarm ? "-" : ""}PT${alarm}M`, "END:VALARM"] : []), "END:VEVENT"); });
  return [...out, "END:VCALENDAR"].map(fold).join("\r\n") + "\r\n";
}
