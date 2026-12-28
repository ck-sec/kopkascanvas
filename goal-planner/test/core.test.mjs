// Tests for src/core.js. Run them from the top folder: node --test goal-planner/test/
// (package.json next to this file only tells newer Node versions which file that folder means.)
import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { readFileSync } from "node:fs";
import { crc32 } from "node:zlib";

const code = readFileSync(new URL("../src/core.js", import.meta.url), "utf8");
const storage = () => { const m = new Map(); return { m, getItem: k => m.has(k) ? m.get(k) : null, setItem: (k, v) => { m.set(k, String(v)); } }; };
/* A fresh planner, loaded the way a page loads it, with the day set by hand. p.x reads any top-level name of core.js, p.x = y replaces one (now, timeNow, S). */
function planner(today = "2027-01-06", world = {}) {
  const all = { localStorage: storage(), crypto, TextEncoder, TextDecoder, btoa, atob, ...world };
  const ctx = vm.createContext(Object.fromEntries(Object.entries(all).filter(([, v]) => v !== null)));
  vm.runInContext(code, ctx, { filename: "core.js" });
  const p = new Proxy({}, { get: (_, k) => vm.runInContext(k, ctx), set: (_, k, v) => { ctx.$v = v; vm.runInContext(k + " = $v", ctx); return true; } });
  if (today) { p.now = () => today; if (!world.keep) p.S = p.blank(); }
  return p;
}
const plain = x => x === undefined ? undefined : JSON.parse(JSON.stringify(x)); // objects from the other context have their own prototypes
const eq = (a, b, why) => assert.deepEqual(plain(a), b, why);
const day = (p, d) => { p.now = () => d; };
const goalIn = (p, o) => { const g = p.newGoal(o); p.S.goals.push(g); return g; };
const blockIn = (p, o) => { const b = p.newBlock(o); p.S.blocks.push(b); return b; };
const WD = [0, 1, 2, 3, 4], ALL = [0, 1, 2, 3, 4, 5, 6];
const random = seed => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/* ---------- loading and saving ---------- */
test("loads without a browser and says so when nothing can be kept", () => {
  const p = planner("2027-01-06", { localStorage: null, crypto: null, btoa: null, atob: null, TextEncoder: null, TextDecoder: null }), told = [];
  p.core.onsave = ok => told.push(ok);
  assert.equal(p.canStore, false); assert.equal(p.save(), false); assert.deepEqual(told, [false]); assert.equal(p.canLock(), false); assert.equal(p.hasData(), false);
});
test("the file has no screen code and nothing that would break the page", () => {
  const js = code.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/ .*$/gm, "");
  for (const w of [/\bdocument\b/, /\bwindow\b/, /addEventListener/, /\beval\b/, /new Function/, /\bfetch\b/, /<\/script/i, /<!--/]) assert.ok(!w.test(js), String(w));
});
test("save and load bring the same plan back", () => {
  const box = storage(), p = planner("2027-01-06", { localStorage: box }), g = goalIn(p, { title: "Learn Korean", days: WD, time: "07:30", min: 15 }), told = [];
  p.setStatus(g.id, "main"); p.place(p.weekStart(p.now())); p.S.motto = "One thing at a time"; p.core.onsave = ok => told.push(ok);
  assert.equal(p.save(), true); assert.deepEqual(told, [true]); assert.equal(p.hasData(), true);
  const q = planner("2027-01-06", { localStorage: box, keep: true }); eq(q.S, plain(p.S)); assert.equal(q.S.blocks.length, 3);
});
test("a full or blocked storage and a damaged entry don't stop the planner", () => {
  const full = storage(); full.setItem = () => { throw new Error("QuotaExceededError"); };
  assert.equal(planner("2027-01-06", { localStorage: full }).save(), false);
  const p = planner("2027-01-06", { localStorage: { getItem() { throw new Error("SecurityError"); } }, keep: true }); assert.equal(p.canStore, false); assert.equal(p.S.goals.length, 0);
  const bad = storage(); bad.setItem("goal-planner", '{"goals":[{"tit'); const q = planner("2027-01-06", { localStorage: bad, keep: true }); assert.equal(q.canStore, true); assert.equal(q.S.goals.length, 0);
});
test("asks the browser once to keep the data", () => {
  let n = 0; const p = planner("2027-01-06", { navigator: { language: "en-US", storage: { persist: async () => { n++; } } } }); p.save(); assert.equal(n, 0, "not before there is a goal, because Firefox shows a question"); goalIn(p, { title: "A" }); p.save(); p.save(); assert.equal(n, 1);
});
test("from October on the planner is about next year", () => {
  for (const [d, y] of [["2026-09-30", 2026], ["2026-10-01", 2027], ["2026-12-31", 2027], ["2027-01-01", 2027]]) assert.equal(planner(d).blank().year, y, d);
  const s = planner("2026-12-24").blank(); assert.equal(s.lookback, 6); assert.equal(s.sun, false); assert.equal(s.began, "2026-12-24"); assert.equal(s.areas.length, 8); assert.ok(s.areas.every(a => a.steps.length === 8));
  assert.equal(planner("2027-01-06", { navigator: { language: "en-US" } }).S.sun, true); assert.equal(planner("2027-01-06", { navigator: { language: "de-AT" } }).S.sun, false);
});

/* ---------- dates ---------- */
test("days stay days when the clocks change, in any time zone", () => {
  const before = process.env.TZ;
  try {
    for (const zone of ["Europe/Vienna", "America/New_York", "America/Sao_Paulo", "Australia/Lord_Howe", "Asia/Seoul", "Pacific/Kiritimati", "Pacific/Pago_Pago"]) {
      process.env.TZ = zone; const p = planner(null), { add, dow, weekStart, now } = p; let d = "2026-12-28";
      for (let i = 0; i < 371; i++) { assert.equal(dow(d), i % 7, zone + d); assert.equal(add(d, 7).slice(0, 4) >= "2027", true); assert.equal(weekStart(d), add("2026-12-28", i - i % 7)); const e = add(d, 1); assert.equal(add(e, -1), d); assert.ok(e > d); d = e; }
      assert.equal(d, "2028-01-03");
      const real = () => new Intl.DateTimeFormat("en-CA", { timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date()), a = real(); assert.ok([a, real()].includes(now()), zone);
      assert.match(p.timeNow(), /^([01]\d|2[0-3]):[0-5]\d$/);
    }
  } finally { if (before === undefined) delete process.env.TZ; else process.env.TZ = before; }
  // the Sunday with 23 hours and the one with 25 hours in Europe, then the two in the US
  const p = planner(); for (const d of ["2027-03-28", "2027-10-31", "2027-03-14", "2027-11-07"]) { assert.equal(p.dow(d), 6); assert.equal(p.dow(p.add(d, 1)), 0); assert.equal(p.weekDays(p.weekStart(d))[6], d); }
});
test("month ends and the turn of the year", () => {
  const p = planner();
  for (const [d, n, r] of [["2027-01-31", 1, "2027-02-28"], ["2028-01-31", 1, "2028-02-29"], ["2027-12-31", 2, "2028-02-29"], ["2027-03-31", -1, "2027-02-28"], ["2027-10-31", 1, "2027-11-30"], ["2027-01-15", -1, "2026-12-15"], ["2027-06-30", 12, "2028-06-30"]]) assert.equal(p.addMonths(d, n), r, d + " " + n);
  assert.equal(p.add("2027-12-31", 1), "2028-01-01"); assert.equal(p.add("2028-02-28", 1), "2028-02-29"); assert.equal(p.add("2027-02-28", 1), "2027-03-01"); assert.equal(p.add("2027-01-01", -1), "2026-12-31");
  for (const x of ["2027-02-29", "2027-13-01", "2027-00-10", "2027-1-5", "27-01-05", "0027-01-05", "9999-12-31", "2027-01-05T00:00", "", null, 20270105, ["2027-01-05"]]) assert.equal(p.isDate(x), false, String(x));
  assert.equal(p.isDate("2028-02-29"), true);
});
test("weeks that start on Monday and on Sunday", () => {
  const p = planner();
  assert.equal(p.weekStart("2027-01-10"), "2027-01-04"); assert.equal(p.weekStart("2027-01-04"), "2027-01-04"); assert.equal(p.weekStart("2027-01-01"), "2026-12-28");
  assert.equal(p.weekKey("2027-01-04"), "2027-01-04"); eq(p.dayOrder(), ALL); assert.equal(p.weekName("2027-01-04"), "4–10 Jan"); assert.equal(p.weekName("2026-12-28"), "28 Dec–3 Jan"); assert.equal(p.daysText([0, 2, 6]), "Mon, Wed, Sun");
  p.S.sun = true;
  assert.equal(p.weekStart("2027-01-10"), "2027-01-10"); assert.equal(p.weekStart("2027-01-09"), "2027-01-03"); assert.equal(p.weekStart("2027-01-04"), "2027-01-03"); assert.equal(p.weekStart("2027-01-01"), "2026-12-27");
  assert.equal(p.weekKey("2027-01-03"), "2027-01-04", "what was written stays with its week when the setting changes"); eq(p.dayOrder(), [6, 0, 1, 2, 3, 4, 5]); assert.equal(p.weekName("2027-01-31"), "31 Jan–6 Feb"); assert.equal(p.daysText([0, 2, 6]), "Sun, Mon, Wed");
  assert.equal(p.daysText(WD), "Mon to Fri"); assert.equal(p.daysText([5, 6]), "weekends"); assert.equal(p.daysText(ALL), "every day"); assert.equal(p.daysText([]), "");
});
test("times and lengths read well in every country", () => {
  for (const [language, a, b] of [["en-US", "7:30 AM", "7:05 PM"], ["ko-KR", "7:30 AM", "7:05 PM"], ["de-AT", "07:30", "19:05"], ["en-GB", "07:30", "19:05"], ["ja-JP", "07:30", "19:05"], ["", "07:30", "19:05"]]) { const p = planner("2027-01-06", { navigator: { language } }); assert.equal(p.clock("07:30").replace(/\s/g, " "), a, language); assert.equal(p.clock("19:05").replace(/\s/g, " "), b, language); }
  const p = planner(); assert.equal(p.clock(""), ""); assert.equal(p.dur(15), "15 min"); assert.equal(p.dur(60), "1 h"); assert.equal(p.dur(95), "1 h 35 min"); assert.equal(p.many(1, "step"), "1 step"); assert.equal(p.many(2, "step"), "2 steps"); assert.equal(p.many(0, "day off", "days off"), "0 days off");
  assert.equal(p.whenText({ days: WD, time: "07:30", min: 15 }), "Mon to Fri · 07:30 · 15 min"); assert.equal(p.whenText({ days: [], time: "", min: 30 }), "");
});
test("2027 begins on a Friday and has 53 rows of weeks", () => {
  const p = planner(); assert.equal(p.dow("2027-01-01"), 4);
  let w = p.yearWeeks(); assert.equal(w.length, 53); assert.equal(w[0].start, "2026-12-28"); assert.equal(w[52].start, "2027-12-27"); assert.equal(w.flatMap(x => plain(x.days)).filter(d => d.inYear).length, 365);
  eq(w[0].days.map(d => d.inYear), [false, false, false, false, true, true, true]); eq(w[52].days.map(d => d.inYear), [true, true, true, true, true, false, false]);
  p.S.sun = true; w = p.yearWeeks(); assert.equal(w.length, 53); assert.equal(w[0].start, "2026-12-27"); assert.equal(w[0].days[0].date, "2026-12-27"); assert.equal(p.dow(w[0].days[0].date), 6);
});
test("every day of a year stands in its weeks exactly once, whatever the year", () => {
  const p = planner(), rows = new Set();
  for (const sun of [false, true]) for (let y = 2024; y <= 2045; y++) {
    p.S.sun = sun; p.S.year = y; const w = p.yearWeeks(), d = w.flatMap(x => plain(x.days)).filter(x => x.inYear).map(x => x.date); rows.add(w.length);
    assert.equal(new Set(d).size, d.length); assert.equal(d.length, y % 4 ? 365 : 366); assert.equal(d[0], y + "-01-01"); assert.equal(d[d.length - 1], y + "-12-31"); assert.ok(w.every(x => p.dow(x.start) === (sun ? 6 : 0)));
  }
  assert.deepEqual([...rows].sort(), [53, 54]); // 54 is rare: 2028 with weeks from Sunday, 2040 with weeks from Monday
});

/* ---------- clean() ---------- */
const nasty = () => ({ toString: 1, valueOf: 1 }); // can't be turned into a string or number, which throws if somebody tries
test("clean() turns anything into a usable plan", () => {
  const p = planner(), empty = plain({ ...p.blank(), began: "" });
  for (const x of [null, undefined, 0, "x", true, [], [1]]) eq(p.clean(x), plain(p.blank()));
  const wrong = [null, 5, "x", true, [], {}, [null, 5, "x", true, [], {}], nasty(), [nasty()]];
  for (const k of ["year", "sun", "lookback", "motto", "started", "saved", "began", "areas", "goals", "mains", "fixed", "blocks", "reviews"]) for (const v of wrong) {
    const s = plain(p.clean({ [k]: v })); assert.deepEqual(Object.keys(s), Object.keys(empty), k); assert.equal(s.areas.length, 8); assert.ok(s.lookback >= 0 && s.lookback < 7); assert.equal(typeof s.sun, "boolean"); assert.equal(typeof s.motto, "string"); assert.equal(s.year, 2027);
  }
  for (const v of wrong) for (const [k, fields] of [["goals", Object.keys(plain(p.newGoal({})))], ["fixed", ["id", "title", "days", "time", "min"]], ["blocks", ["id", "date", "time", "min", "title", "goal", "done", "extra", "was"]], ["mains", ["goal", "title", "from", "to"]]]) for (const f of fields) p.clean({ [k]: [{ date: "2027-01-06", from: "2027-01-01", to: "2027-01-02", [f]: v }], areas: [{ name: v, steps: [v, v] }, v], reviews: { "2027-01-04": v, "2027-01-11": { well: v, closer: v, on: v } } });
});
test("clean() lets no key from outside reach an object's prototype", () => {
  const p = planner(), s = p.clean(JSON.parse('{"__proto__":{"hacked":1},"year":2027,"areas":[{"__proto__":{"hacked":1},"name":"A"}],"goals":[{"__proto__":{"hacked":1},"id":"__proto__","title":"x","status":"__proto__"},{"title":"y","status":"constructor"}],"reviews":{"__proto__":{"well":"x"},"constructor":{"well":"x"},"2027-01-04":{"__proto__":{"hacked":1},"well":"ok"}}}'));
  assert.equal(p["({}).hacked"], undefined); assert.equal(({}).hacked, undefined); assert.equal(s.hacked, undefined); assert.equal(s.goals[0].hacked, undefined); assert.equal(s.areas[0].hacked, undefined);
  eq(s.goals.map(g => g.status), ["later", "later"]); assert.match(s.goals[0].id, /^[a-z0-9]+$/); eq(s.reviews, { "2027-01-04": { well: "ok", dropped: "", change: "" } });
});
const everywhere = t => ({ app: t, year: t, sun: t, lookback: t, motto: t, started: t, saved: t, began: t, areas: Array(9).fill({ name: t, steps: Array(9).fill(t) }),
  goals: [{ id: t, title: t, status: t, since: t, until: t, area: t, why: t, measure: t, instead: t, start: t, by: t, days: [t], time: t, min: t, if: t, then: t, steps: [{ t, done: t, on: t }], sq: t, wish: t }, { title: t, sq: "0.0", wish: t }],
  mains: [{ goal: t, title: t, from: t, to: t }, { goal: t, title: t, from: "2027-01-01", to: "2027-01-05" }], fixed: [{ id: t, title: t, days: [t], time: t, min: t }],
  blocks: [{ id: t, date: t, title: t }, { id: t, date: "2027-01-06", time: t, min: t, title: t, goal: t, done: t, extra: t, was: t }], reviews: { [t]: { well: t }, "2027-01-04": { well: t, dropped: t, change: t, closer: t, on: t } } });
const walk = (x, f, path = "") => { if (x && typeof x === "object") for (const [k, v] of Object.entries(x)) { f(k, path + ".key"); walk(v, f, path + "." + (Array.isArray(x) ? "*" : k)); } else f(x, path); };
test("HTML can only stand in text the person typed, and esc() makes it harmless there", () => {
  const p = planner(), bad = `<img src=x onerror="alert(1)">'&`, found = new Set();
  walk(plain(p.clean(everywhere(bad))), (v, path) => { if (typeof v === "string" && /[<>"'&]/.test(v)) { found.add(path); assert.ok(!/[<>"']/.test(p.esc(v)), path); } });
  assert.deepEqual([...found].sort(), [".areas.*.name", ".areas.*.steps.*", ".blocks.*.title", ".fixed.*.title", ".goals.*.area", ".goals.*.if", ".goals.*.instead", ".goals.*.measure", ".goals.*.steps.*.t", ".goals.*.then", ".goals.*.title", ".goals.*.why", ".goals.*.wish", ".mains.*.title", ".motto", ".reviews.2027-01-04.change", ".reviews.2027-01-04.dropped", ".reviews.2027-01-04.well"]);
  assert.equal(p.esc(`<a href="x">'&`), "&lt;a href=&quot;x&quot;&gt;&#39;&amp;"); assert.equal(p.esc(null), ""); assert.equal(p.esc(0), "0"); assert.equal(p.nl("a<\nb"), "a&lt;<br>b");
});
test("very long texts and lists are cut", () => {
  const p = planner(), s = plain(p.clean(everywhere("x".repeat(1e5)))), most = { ".motto": 160, ".areas.*.name": 80, ".areas.*.steps.*": 160, ".goals.*.title": 200, ".goals.*.why": 600, ".goals.*.instead": 200, ".goals.*.steps.*.t": 200, ".goals.*.wish": 160, ".blocks.*.title": 200, ".fixed.*.title": 120, ".reviews.2027-01-04.well": 4000 };
  walk(s, (v, path) => { if (typeof v === "string") assert.ok(v.length <= (most[path] || 4000), path + " " + v.length); }); assert.equal(s.goals[0].title.length, 200); assert.equal(s.areas.length, 8); assert.equal(s.areas[0].steps.length, 8);
  const many = p.clean({ goals: Array(500).fill({ title: "g" }), fixed: Array(500).fill({ title: "f" }), blocks: Array.from({ length: 21000 }, (_, i) => ({ date: p.add("2027-01-01", i % 400), title: "b" })) });
  assert.equal(many.goals.length, 300); assert.equal(many.fixed.length, 200); assert.equal(many.blocks.length, 20000); assert.equal(new Set(plain(many.blocks).map(b => b.id)).size, 20000);
  assert.equal(p.clean({ blocks: Array(500).fill({ date: "2027-01-06", title: "b" }) }).blocks.length, 60, "a broken file can't put hundreds of entries on one day");
});
test("clean() repairs what doesn't fit together", () => {
  const p = planner(), s = plain(p.clean({ year: 2027, lookback: 4, goals: [{ id: "a", title: "A", status: "main", sq: "0.0", wish: "a" }, { id: "b", title: "B", status: "main", sq: "0.0", wish: "b" }, { id: "a", title: "C", status: "small", by: ["2027-10"], days: [6, 0, 0, null, true, "3", 9, -1, 1.5] }],
    blocks: [{ id: "x", date: "2027-01-06", goal: "a" }, { id: "x", date: "2027-01-06", goal: "gone", title: "Old" }, { date: "2027-02-30", title: "no such day" }], mains: [{ goal: "b", title: "B", from: "2027-02-01", to: "2027-01-01" }] }));
  assert.equal(s.lookback, 4); assert.deepEqual(s.goals.map(g => g.status), ["main", "side", "side"], "one main goal; the old word for on the side still works");
  assert.deepEqual([s.goals[0].since, s.goals[0].until], ["2027-01-06", "2027-03-31"]); assert.deepEqual(s.mains, [{ goal: "a", title: "A", from: "2027-01-06", to: "2027-03-31" }], "a plan from before there was a year view gets its entry");
  assert.deepEqual(s.goals.map(g => g.sq), ["0.0", "", ""]); assert.equal(new Set(s.goals.map(g => g.id)).size, 3); assert.deepEqual(s.goals[2].days, [0, 3, 6]); assert.equal(s.goals[2].by, "");
  const by = o => { const g = plain(p.clean({ year: 2027, goals: [{ id: "a", title: "A", status: "main", since: "2027-01-06", until: "2027-03-31", ...o }] })).goals[0]; return [g.since, g.until, g.start, g.by]; };
  assert.deepEqual(by({ by: "2027-03" }), ["2027-01-06", "2027-03-31", "", "2027-03-31"], "older plans only know the month"); assert.deepEqual(by({ by: "2027-02" }), ["2027-01-06", "2027-02-28", "", "2027-02-28"]); assert.deepEqual(by({ by: "2027-10" }), ["2027-01-06", "2027-03-31", "", "2027-10-31"], "the planner asks in between"); assert.deepEqual(by({ by: "2026-10", start: "2027-02-01" }), ["2027-01-06", "2027-03-31", "", ""]);
  assert.deepEqual(plain(p.clean({ goals: [{ id: "b", title: "B", start: "2027-04-01", by: "2027-09-12" }, { id: "c", title: "C", start: "2027-04-01", by: "2027-03-01" }] })).goals.map(g => [g.start, g.by]), [["2027-04-01", "2027-09-12"], ["2027-04-01", ""]]);
  const t = plain(p.clean({ goals: [{ id: "a", title: "A", status: "main", since: "2027-01-06", until: "2027-03-31" }], mains: [{ goal: "a", title: "A", from: "2027-01-06", to: "2027-12-31" }], reviews: { "2027-01-04": { well: "x" }, "2027-01-05": { well: "x" }, "2027-01-11": { well: "" } } }));
  assert.deepEqual(t.mains, [{ goal: "a", title: "A", from: "2027-01-06", to: "2027-03-31" }], "the running entry ends with the goal's three months"); assert.deepEqual(Object.keys(t.reviews), ["2027-01-04"], "reviews stand under a Monday, and empty ones are left out");
  const u = plain(p.clean({ goals: [{ title: "Less phone", instead: " Read ten pages ", steps: ["a", { t: "b", done: true, on: "2027-01-05" }, { t: "c", done: true, on: "soon" }, { t: "d", on: "2027-01-05" }, { t: "  " }] }], blocks: [{ date: "2027-01-06", done: true, was: "2027-01-08" }, { date: "2027-01-06", was: "2027-01-08" }, { date: "2027-01-06", done: true, was: "Friday" }], reviews: { "2027-01-04": { closer: "bit" }, "2027-01-11": { on: "2027-01-17", closer: "very" }, "2027-01-18": { closer: "very", on: "x" } } }));
  assert.equal(u.goals[0].instead, "Read ten pages"); assert.deepEqual(u.goals[0].steps, [{ t: "a", done: false }, { t: "b", done: true, on: "2027-01-05" }, { t: "c", done: true }, { t: "d", done: false }]); assert.deepEqual(u.blocks.map(b => b.was), ["2027-01-08", "", ""], "only what is done can have been done early");
  assert.deepEqual(u.reviews, { "2027-01-04": { well: "", dropped: "", change: "", closer: "bit" }, "2027-01-11": { well: "", dropped: "", change: "", on: "2027-01-17" } });
  assert.equal(s.blocks.length, 2); assert.notEqual(s.blocks[0].id, s.blocks[1].id); assert.deepEqual(s.blocks.map(b => b.goal), ["a", ""]);
});
test("clean() never throws and changes nothing the second time, whatever comes in", () => {
  const p = planner(), r = random(7), pick = a => a[Math.floor(r() * a.length)], { clean } = p;
  const words = ["", "x", "yes", "no", "main", "side", "small", "done", "2027-01-04", "2027-03-31", "2026-12-28", "2199-12-31", "07:30", "7 pm", "0.0", "7.7", "a", "b", "if if x.", "__proto__", "toString", "\ud83d", "\u0000", " \n "];
  const keys = ["app", "year", "sun", "lookback", "motto", "started", "saved", "began", "areas", "goals", "mains", "fixed", "blocks", "reviews", "id", "title", "status", "since", "until", "from", "to", "goal", "date", "time", "min", "days", "steps", "name", "t", "done", "on", "was", "instead", "closer", "sq", "wish", "if", "then", "by", "well", "2027-01-04", "__proto__"];
  const make = n => { const k = r(); if (n <= 0 || k < 0.35) return pick([null, true, false, 0, 1, 2027, -5, 1e21, 0.5, nasty(), ...words, ...words]); return k < 0.6 ? Array.from({ length: r() * 5 }, () => make(n - 1)) : JSON.parse("{" + [...new Set(Array.from({ length: r() * 9 }, () => pick(keys)))].map(x => JSON.stringify(x) + ":" + JSON.stringify(make(n - 1))).join(",") + "}"); };
  for (let i = 0; i < 1500; i++) {
    const x = { goals: Array.from({ length: 3 }, () => make(3)), blocks: Array.from({ length: 3 }, () => make(3)), mains: Array.from({ length: 3 }, () => make(2)), fixed: make(3), areas: make(4), reviews: make(3), ...(r() < 0.5 ? make(2) : {}) };
    const once = plain(clean(x)); assert.deepEqual(plain(clean(once)), once);
  }
});

/* ---------- three months and the main goal ---------- */
test("a main goal runs to a month's end", () => {
  const p = planner();
  for (const [d, since, until] of [["2027-01-01", "2027-01-01", "2027-03-31"], ["2027-01-15", "2027-01-15", "2027-03-31"], ["2027-01-16", "2027-01-16", "2027-04-30"], ["2026-12-24", "2027-01-01", "2027-03-31"], ["2026-10-02", "2027-01-01", "2027-03-31"], ["2027-02-28", "2027-02-28", "2027-05-31"],
    ["2027-04-01", "2027-04-01", "2027-06-30"], ["2027-07-31", "2027-07-31", "2027-10-31"], ["2027-11-15", "2027-11-15", "2028-01-31"], ["2027-11-16", "2027-11-16", "2028-02-29"], ["2027-12-31", "2027-12-31", "2028-03-31"]]) eq(p.phase(d), { since, until }, d);
  p.S.year = 2026; eq(p.phase("2026-12-24"), { since: "2026-12-24", until: "2027-03-31" });
});
test("only one main goal, and the year keeps track of which one it was", () => {
  const p = planner("2027-01-06"), a = goalIn(p, { title: "Learn Korean", days: WD, time: "07:30" }), b = goalIn(p, { title: "Run a half marathon" }), c = goalIn(p, { title: "Read more" });
  p.setStatus(a.id, "main"); eq([a.status, a.since, a.until], ["main", "2027-01-06", "2027-03-31"]); eq(p.S.mains, [{ goal: a.id, title: "Learn Korean", from: "2027-01-06", to: "2027-03-31" }]);
  day(p, "2027-02-10"); p.setStatus(b.id, "main"); eq([a.status, b.status], ["side", "main"], "it has days, so it goes on on the side"); assert.equal(p.mainGoal().id, b.id);
  eq(p.S.mains.map(e => [e.title, e.from, e.to]), [["Learn Korean", "2027-01-06", "2027-02-10"], ["Run a half marathon", "2027-02-10", "2027-04-30"]]);
  blockIn(p, { date: "2027-02-20", goal: b.id }); day(p, "2027-02-15"); p.setStatus(c.id, "main"); assert.equal(b.status, "later", "it has no days, so it waits"); assert.equal(p.S.blocks.length, 0);
  assert.equal(p.S.goals.filter(g => g.status === "main").length, 1); eq(p.active().map(g => g.title), ["Learn Korean", "Read more"]);
  day(p, "2027-04-20"); p.setStatus(c.id, "done"); assert.equal(p.mainGoal(), undefined); assert.equal(p.S.mains[2].to, "2027-04-20", "the day it was reached still belongs to it");
  const late = ticked => { const q = planner("2027-01-06"), x = goalIn(q, { title: "X" }); q.setStatus(x.id, "main"); if (ticked) blockIn(q, { date: ticked, goal: x.id, done: true }); day(q, "2027-04-20"); q.setStatus(x.id, "done"); return q.S.mains[0].to; };
  assert.equal(late(""), "2027-03-31", "after its three months it ends with them"); assert.equal(late("2027-04-18"), "2027-04-18", "or with the last day something was ticked"); assert.equal(late("2027-04-20"), "2027-04-20");
});
test("a choice that is taken back leaves no trace", () => {
  const p = planner("2027-01-06"), a = goalIn(p, { title: "A", days: [0] }), b = goalIn(p, { title: "B", days: [1] });
  p.setStatus(a.id, "main"); day(p, "2027-02-10"); const before = plain([p.S.mains, a.since, a.until, a.status]);
  p.setStatus(b.id, "main"); p.setStatus(a.id, "main"); eq([p.S.mains, a.since, a.until, a.status], before, "the same goal again right after just goes on"); assert.equal(b.status, "side");
  p.setStatus(a.id, "paused"); assert.equal(p.S.mains[0].to, "2027-02-10"); day(p, "2027-02-11"); p.setStatus(a.id, "main"); eq(p.S.mains, before[0], "also on the next day");
  p.setStatus(a.id, "paused"); day(p, "2027-02-20"); p.setStatus(a.id, "main"); eq(p.S.mains.map(e => [e.from, e.to]), [["2027-01-06", "2027-02-11"], ["2027-02-20", "2027-05-31"]], "later on it starts anew");
  const q = planner("2026-12-24"), c = goalIn(q, { title: "C" }), d = goalIn(q, { title: "D" }); q.setStatus(c.id, "main"); day(q, "2026-12-28"); q.setStatus(d.id, "main");
  eq(q.S.mains.map(e => [e.title, e.from, e.to]), [["D", "2027-01-01", "2027-03-31"]], "the first one had no day, because its time had not begun");
});
test("later, paused and reached take the open blocks out of the coming days", () => {
  for (const k of ["later", "paused", "done", "side"]) {
    const p = planner("2027-01-06"), g = goalIn(p, { title: "A", days: ALL }), h = goalIn(p, { title: "B", days: ALL, status: "side" }); p.setStatus(g.id, "main");
    for (const d of ["2027-01-05", "2027-01-06", "2027-01-07"]) for (const x of [g, h]) blockIn(p, { date: d, goal: x.id }); blockIn(p, { date: "2027-01-06", goal: g.id, done: true }); blockIn(p, { date: "2027-01-08", goal: g.id, done: true });
    p.setStatus(g.id, k); eq(p.S.blocks.filter(b => b.goal === g.id).map(b => b.date.slice(8) + (b.done ? "done" : "")), k === "side" ? ["05", "06", "07", "06done", "08done"] : ["05", "06done", "08done"], k); assert.equal(p.S.blocks.filter(b => b.goal === h.id).length, 3);
  }
  const p = planner(), g = goalIn(p, { title: "A", days: [0] }); blockIn(p, { date: "2027-01-09", goal: g.id }); p.setStatus(g.id, "later"); p.setStatus(g.id, "nonsense"); p.setStatus("gone", "main"); assert.equal(p.S.blocks.length, 1, "saving a goal without a new status changes nothing"); assert.equal(g.status, "later");
});
test("again() gives a main goal three more months", () => {
  const p = planner("2027-01-06"), a = goalIn(p, { title: "A", days: WD }); p.setStatus(a.id, "main"); const b = blockIn(p, { date: "2027-04-02", goal: a.id, done: true });
  day(p, "2027-04-04"); assert.ok(a.until < p.now()); p.again(a.id); eq([a.status, a.since, a.until], ["main", "2027-01-06", "2027-06-30"], "its first day stays");
  eq(p.S.mains.map(e => [e.from, e.to]), [["2027-01-06", "2027-04-02"], ["2027-04-04", "2027-06-30"]]); assert.equal(p.isMain(b), true, "what was ticked in between stays red"); eq(p.quarters().map(q => q.names), [["A"], ["A"], [], []]);
  const q = planner("2027-01-06"), c = goalIn(q, { title: "C" }); q.setStatus(c.id, "main"); day(q, "2027-03-31"); q.again(c.id); eq(q.S.mains.map(e => [e.from, e.to]), [["2027-01-06", "2027-06-30"]], "in time it is one long entry");
  c.status = "side"; q.again(c.id); assert.equal(c.until, "2027-06-30"); q.again("gone");
});
test("a goal can have its own first and last day", () => {
  const p = planner("2026-12-26"), m = goalIn(p, { title: "Run a marathon", days: [1, 3], start: "2027-01-04", by: "2027-04-25" }), dates = g => [g.since, g.until, g.start, g.by]; p.setStatus(m.id, "main");
  eq(dates(m), ["2027-01-04", "2027-04-25", "", "2027-04-25"], "a few weeks more than three months are no reason to ask in between"); assert.equal(p.midway(m), false); assert.equal(p.lasts(m), "2027-04-25"); eq(p.S.mains.map(e => [e.from, e.to]), [["2027-01-04", "2027-04-25"]]);
  eq([p.place("2026-12-28"), p.place("2027-01-04"), p.place("2027-04-19"), p.place("2027-04-26")], [0, 2, 2, 0], "sessions only between the two days"); eq(p.quarters().map(q => q.names), [["Run a marathon"], ["Run a marathon"], [], []]);
  assert.equal(p.setDates(m.id, { by: "2027-04-20" }), 1, "the session after the new end goes"); eq(dates(m), ["2027-01-04", "2027-04-20", "", "2027-04-20"]); assert.equal(p.setDates(m.id, { start: "2027-02-01" }), 2); eq([m.since, p.S.mains[0].from], ["2027-02-01", "2027-02-01"]);
  p.setDates(m.id, { start: "2027-05-01" }); eq(dates(m), ["2027-05-01", "2027-07-31", "", ""], "an end before the start doesn't count, so it gets three months"); p.setDates(m.id, { start: "" }); eq(dates(m), ["2027-01-01", "2027-03-31", "", ""]);
  day(p, "2027-02-10"); p.setDates(m.id, { by: "2027-02-09" }); eq(dates(m), ["2027-01-01", "2027-03-31", "", ""], "that day is over"); p.setDates(m.id, { by: "2027-02-10" }); assert.equal(m.until, "2027-02-10"); p.setDates(m.id, { by: "" }); assert.equal(m.until, "2027-03-31"); assert.equal(p.setDates("gone", { by: "2027-05-01" }), 0);
  const w = goalIn(p, { title: "W", status: "side", days: ALL }); p.setDates(w.id, { start: "2027-02-12", by: "2027-02-13" }); eq(p.gaps("2027-02-08", w.id).map(x => x.d), ["2027-02-12", "2027-02-13"], "also for a goal on the side"); p.setDates(w.id, { by: "2027-02-01" }); eq([w.start, w.by], ["2027-02-12", ""]);
});
test("a goal with a day far away is asked about every three months", () => {
  const p = planner("2027-01-06"), g = goalIn(p, { title: "A", by: "2027-10-17" }); p.setStatus(g.id, "main"); eq([g.until, p.lasts(g), p.midway(g)], ["2027-03-31", "2027-10-17", true]); eq(p.quarters().map(q => q.names), [["A"], ["A"], ["A"], ["A"]]);
  day(p, "2027-04-01"); p.again(g.id); eq([g.since, g.until, g.by], ["2027-01-06", "2027-06-30", "2027-10-17"], "it keeps its first day"); day(p, "2027-07-09"); p.again(g.id); assert.equal(g.until, "2027-10-17", "the last stretch is a little longer, and answering a week late is no gap"); assert.equal(p.midway(g), false); eq(p.S.mains.map(e => [e.from, e.to]), [["2027-01-06", "2027-10-17"]]);
  day(p, "2027-10-18"); assert.ok(g.until < p.now()); assert.equal(p.midway(g), false); p.again(g.id); eq([g.until, g.by], ["2028-01-31", ""], "after its own day it gets three more months"); p.again(g.id, "2027-11-30"); eq([g.until, g.by, g.since], ["2027-11-30", "2027-11-30", "2027-01-06"]); p.again(g.id, "2027-10-01"); eq([g.until, g.by], ["2028-01-31", ""], "a day that is over doesn't count");
  const q = planner("2027-01-06"), h = goalIn(q, { title: "B" }); q.setStatus(h.id, "main"); day(q, "2027-03-25"); q.setDates(h.id, { by: "2027-07-10" }); eq([h.until, q.midway(h)], ["2027-07-10", false], "whoever moves the day at the end isn't asked again a week later"); day(q, "2027-05-02"); q.setDates(h.id, { by: "2027-12-24" }); assert.equal(h.until, "2027-06-30");
});
test("a goal that waits can be planned for later", () => {
  const p = planner("2027-01-06"), a = goalIn(p, { title: "Learn Korean", days: WD }), b = goalIn(p, { title: "Run a half marathon", start: "2027-04-01", by: "2027-09-12" }), c = goalIn(p, { title: "Read", start: "2027-09-20" }), d = goalIn(p, { title: "Someday" }); p.setStatus(a.id, "main");
  eq(p.planned().map(g => g.title), ["Run a half marathon", "Read"]); eq(p.quarters().map(q => [q.names, q.soon]), [[["Learn Korean"], false], [["Run a half marathon"], true], [["Run a half marathon"], true], [["Read"], true]], "ten days in September don't make it a goal for summer");
  day(p, "2027-03-20"); p.setStatus(b.id, "main"); eq([b.since, b.start, b.until], ["2027-04-01", "", "2027-06-30"], "chosen early, it still starts on its day"); eq(p.S.mains.map(e => [e.title, e.from, e.to]), [["Learn Korean", "2027-01-06", "2027-03-20"], ["Run a half marathon", "2027-04-01", "2027-06-30"]]);
  p.setStatus(a.id, "main"); eq([b.status, b.start, b.by], ["later", "2027-04-01", "2027-09-12"], "put back before it began, it keeps its days"); eq(p.S.mains.map(e => [e.title, e.from, e.to]), [["Learn Korean", "2027-01-06", "2027-03-31"]]);
  day(p, "2027-04-10"); eq(p.planned().map(g => g.title), ["Run a half marathon", "Read"], "it is due"); p.setStatus(b.id, "main"); eq([b.since, b.start], ["2027-04-10", ""]); day(p, "2027-10-04"); eq(p.planned().map(g => g.title), [], "after two weeks nobody is reminded any more"); assert.equal(d.start, "");
  const q = planner("2026-12-26"), x = goalIn(q, { title: "X", start: "2026-12-26" }), y = goalIn(q, { title: "Y" }); q.setStatus(x.id, "main"); assert.equal(x.since, "2026-12-26", "its own start also counts before the year begins"); q.setStatus(y.id, "main"); assert.equal(y.since, "2027-01-01"); q.setStatus(x.id, "main"); eq([y.status, y.start], ["later", ""], "1 January was only the usual start");
});
test("a plan from an AI brings its days along", () => {
  const p = planner("2027-01-06"), g = goalIn(p, { title: "Run a marathon" }); p.setStatus(g.id, "main"); p.addPlans(p.fromAi(plan({ title: "Run a marathon", start: "2027-01-11", by: "2027-04-25" }))); eq([g.since, g.until, g.by, p.S.mains[0].from, p.S.mains[0].to], ["2027-01-11", "2027-04-25", "2027-04-25", "2027-01-11", "2027-04-25"]);
  p.addPlans(p.fromAi(plan({ title: "Read twelve books", start: "2027-05-01", by: "2027-12" }))); eq(p.planned().map(x => [x.title, x.start, x.by]), [["Read twelve books", "2027-05-01", "2027-12-31"]]); eq(p.clean(plain(p.S)), plain(p.S));
});
test("quarters name the goal they belong to", () => {
  const p = planner("2027-01-06"), a = goalIn(p, { title: "A", days: [0] }), b = goalIn(p, { title: "B" }); p.setStatus(a.id, "main");
  let q = p.quarters(); eq(q.map(x => [x.q, x.from, x.to, x.now]), [[1, "2027-01-01", "2027-03-31", true], [2, "2027-04-01", "2027-06-30", false], [3, "2027-07-01", "2027-09-30", false], [4, "2027-10-01", "2027-12-31", false]]); eq(q.map(x => x.names), [["A"], [], [], []]);
  day(p, "2027-04-03"); blockIn(p, { date: "2027-04-02", goal: a.id, done: true }); eq(p.quarters()[1].names, ["A"], "it goes on until something else is chosen");
  p.setStatus(b.id, "main"); eq(p.quarters().map(x => x.names), [["A"], ["B"], [], []], "a few days into April don't make it a goal for spring");
  a.title = "A, new name"; assert.equal(p.quarters()[0].names[0], "A, new name"); p.removeGoal(a.id); assert.equal(p.quarters()[0].names[0], "A, new name", "a deleted goal is still in the year");
  const s = planner("2027-01-05"), c = goalIn(s, { title: "C" }), d = goalIn(s, { title: "D" }); s.setStatus(c.id, "main"); day(s, "2027-01-20"); s.setStatus(d.id, "main"); eq(s.quarters().map(x => x.names), [["C", "D"], ["D"], [], []]);
});
test("whoever just goes on after the three months keeps it as the main goal", () => {
  const p = planner("2027-01-06"), a = goalIn(p, { title: "A", days: [0] }), b = goalIn(p, { title: "B" }); p.setStatus(a.id, "main"); blockIn(p, { date: "2027-06-14", goal: a.id, done: true, min: 20 });
  day(p, "2027-06-20"); const row = d => p.yearWeeks().flatMap(w => plain(w.days)).find(x => x.date === d); assert.equal(row("2027-06-14").main, true); p.setStatus(b.id, "main");
  eq(p.S.mains.map(e => [e.from, e.to]), [["2027-01-06", "2027-06-14"], ["2027-06-20", "2027-09-30"]]); assert.equal(row("2027-06-14").main, true); eq(p.quarters().map(x => x.names), [["A"], ["A", "B"], ["B"], []]);
});
test("a deleted goal leaves what was done and nothing else", () => {
  const p = planner("2027-01-06"), a = goalIn(p, { title: "A", days: ALL }); p.setStatus(a.id, "main"); day(p, "2027-01-12");
  blockIn(p, { date: "2027-01-07", goal: a.id, done: true }); blockIn(p, { date: "2027-01-08", goal: a.id, title: "Lesson 1" }); blockIn(p, { date: "2027-01-13", goal: a.id }); p.removeGoal(a.id);
  eq(p.S.blocks.map(b => [b.date, p.titleOf(b), b.goal]), [["2027-01-07", "A", ""], ["2027-01-08", "Lesson 1", ""]]); assert.equal(p.S.goals.length, 0); assert.equal(p.yearWeeks()[1].days[3].main, true); assert.equal(p.copyWeek("2027-01-11"), 0, "and doesn't come back with a copied week"); p.removeGoal("gone");
  eq(p.clean(plain(p.S)), plain(p.S));
});

/* ---------- the grid ---------- */
test("loose match of what people type", () => {
  const { alike } = planner();
  for (const [a, b] of [["Learn Korean", " learn  korean! "], ["half-marathon", "Run a half marathon"], ["Übung", "übung"], ["e\u0301cole", "École"], ["한국어 배우기", "매일 한국어 배우기"], ["korean", "Learn Korean"]]) { assert.equal(alike(a, b), true, a); assert.equal(alike(b, a), true, a); }
  for (const [a, b] of [["Read", "Read more books"], ["Run", "Run"].map((x, i) => i ? "Running" : x), ["", ""], ["", "Learn Korean"], ["?!", "Learn Korean"], ["...", "!!!"], ["\u{1F3C3}", "\u{1F4DA}"], ["learn korean", "learn spanish"]]) assert.equal(alike(a, b), false, a + "|" + b);
  assert.equal(alike("Run", "run."), true); assert.equal(alike("\u{1F3C3}", " \u{1F3C3}"), true);
});
test("squares are wishes, and each one has at most one goal", () => {
  const p = planner(); p.S.areas[0] = { name: "Languages", steps: ["learn korean", "", "learn korean vocabulary", "", "", "", "", ""] }; p.S.areas[3] = { name: "Health", steps: ["", "  Half marathon ", "", "", "", "", "", "   "] };
  eq(p.squares(), [{ text: "learn korean", area: "Languages", a: 0, i: 0, id: "" }, { text: "learn korean vocabulary", area: "Languages", a: 0, i: 2, id: "" }, { text: "Half marathon", area: "Health", a: 3, i: 1, id: "" }]);
  const run = goalIn(p, { title: "Run a half-marathon!" }); assert.equal(p.squares()[2].id, run.id); assert.equal(p.takeSquare(3, 1), run, "the goal that was already there"); assert.equal(run.sq, "3.1"); assert.equal(run.title, "Run a half-marathon!");
  const g = p.takeSquare(0, 0); eq([g.title, g.status, g.area, g.sq], ["learn korean", "later", "Languages", "0.0"]); assert.equal(p.takeSquare(0, 0), g); assert.equal(p.S.goals.length, 2);
  assert.equal(p.squares()[1].id, "", "a longer wish next to it is another one"); assert.notEqual(p.takeSquare(0, 2), g); assert.equal(p.S.goals.length, 3); assert.equal(p.takeSquare(5, 5), null); assert.equal(p.takeSquare(3, 7), null);
  p.S.areas[6].steps[0] = "Learn Korean."; assert.equal(p.takeSquare(6, 0), g, "the same wish twice in the grid is one goal"); assert.equal(g.sq, "0.0");
  const h = p.takeSquare(3, -1); eq([h.title, h.area, h.sq], ["Health", "Health", ""]); assert.equal(p.takeSquare(3, -1), h); assert.equal(p.takeSquare(7, -1), null);
});
test("a renamed square keeps its goal", () => {
  const p = planner(), sq = p.S.areas[0].steps; p.S.areas[0].name = "Languages"; sq[0] = "learn korean"; const g = p.takeSquare(0, 0);
  sq[0] = "Speak with my neighbours"; assert.equal(p.squares()[0].id, g.id); assert.equal(p.takeSquare(0, 0), g); assert.equal(p.S.goals.length, 1); assert.equal(g.title, "Speak with my neighbours", "the goal had no name of its own, so it's renamed too");
  for (const t of ["Speak with my", "Speak", "", "O", "Order food in Korean"]) sq[0] = t; // typing alone changes no goal
  assert.equal(g.title, "Speak with my neighbours"); p.leaveSquare(0, 0); assert.equal(g.title, "Order food in Korean");
  g.title = "Pass the beginner test"; sq[0] = "Order any food"; p.leaveSquare(0, 0); assert.equal(g.title, "Pass the beginner test", "a name of its own stays"); assert.equal(p.squares()[0].id, g.id);
  p.S.areas[0].name = "Korean"; p.leaveSquare(0, -1); assert.equal(g.area, "Korean");
  sq[0] = ""; p.leaveSquare(0, 0); assert.equal(g.sq, ""); sq[0] = "cook more"; p.leaveSquare(0, 0); assert.equal(p.squares()[0].id, "", "an emptied square is free for a new wish"); assert.notEqual(p.takeSquare(0, 0), g); assert.equal(g.title, "Pass the beginner test");
  sq[4] = "Pass the beginner test"; assert.equal(p.takeSquare(0, 4), g); assert.equal(g.sq, "0.4", "a wish that moved takes its goal along"); eq(p.clean(plain(p.S)), plain(p.S));
});

/* ---------- the week ---------- */
test("place() fills a week from today on", () => {
  const p = planner("2027-01-06"), ws = "2027-01-04", a = goalIn(p, { title: "A", days: WD, time: "07:30", min: 15, status: "side" }), b = goalIn(p, { title: "B", days: [2, 6], time: "", min: 45, status: "side" }); goalIn(p, { title: "C", days: ALL }); goalIn(p, { title: "D", days: ALL, status: "paused" }); goalIn(p, { title: "E", days: [], status: "side" });
  assert.equal(p.canPlace(ws), 5); assert.equal(p.place(ws, a.id), 3); eq(p.S.blocks.map(x => [x.date, x.time, x.min, x.goal, x.done, x.extra]), ["2027-01-06", "2027-01-07", "2027-01-08"].map(d => [d, "07:30", 15, a.id, false, false]));
  assert.equal(p.canPlace(ws), 2); assert.equal(p.place(ws), 2); assert.equal(p.place(ws), 0); assert.equal(p.canPlace(ws), 0); assert.equal(p.canPlace(ws, b.id), 0);
  p.move(p.S.blocks[0].id, { time: "19:00", done: true }); assert.equal(p.canPlace(ws), 0, "a day that has the goal at another time or done is full"); p.move(p.S.blocks[1].id, { date: "2027-01-09" }); assert.equal(p.canPlace(ws), 0, "a session moved to another day still counts");
  p.S.blocks = p.S.blocks.filter(x => x.date !== "2027-01-09"); assert.equal(p.canPlace(ws), 1);
  assert.equal(p.place("2026-12-28"), 0, "nothing in the past"); assert.equal(p.place("2027-01-11"), 7); assert.equal(p.place("2027-01-11", "gone"), 0);
});
test("put() puts any goal into a part of a day, takeOut() takes it out for good", () => {
  const p = planner(), g = goalIn(p, { title: "A", days: [0], time: "18:00", min: 20, status: "side" }), w = goalIn(p, { title: "Read every day at 21:00" });
  eq([p.put(g.id, "2027-01-07", 2), p.put(g.id, "2027-01-08", 0)].map(b => [b.date, b.time, b.part, b.min]), [["2027-01-07", "18:00", 2, 20], ["2027-01-08", "", 0, 20]], "its own time only counts in that part of the day"); eq(g.days, [0, 3, 4]);
  p.put(w.id, "2027-01-07", 1); assert.equal(w.status, "side", "what is in the week doesn't wait any more"); eq([w.days, w.time, w.part, w.min], [[3], "", 1, 20]);
  p.S.goals = p.S.goals.filter(x => x !== w); p.S.blocks = p.S.blocks.filter(b => b.goal === g.id); assert.equal(p.canPlace("2027-01-04"), 0);
  p.takeOut(p.S.blocks[0].id); assert.equal(p.S.blocks.length, 1); assert.equal(p.canPlace("2027-01-04"), 0, "it doesn't come back in that week"); assert.equal(p.canPlace("2027-01-11"), 3); eq(p.clean(plain(p.S)).no, [g.id + "@2027-01-07"]);
  assert.equal(p.put("gone", "2027-01-08", 0), undefined); assert.equal(p.put(g.id, "nonsense", 0), undefined); assert.equal(p.put(g.id, "2027-01-08", 7), undefined); p.takeOut("gone");
});
test("a goal's own words say when it happens", () => {
  const p = planner(), w = t => { const o = p.wording(t); return [o.name, o.days.join(""), o.n, o.time, o.part, o.min]; };
  for (const [t, ...x] of [["Daily Stoic every day at 6:45 am", "Daily Stoic", "0123456", 0, "06:45", 0, 0], ["Read for 15 minutes every day", "Read", "0123456", 0, "", "", 15], ["Train on Mon, Wed and Fri at 18:30", "Train", "024", 0, "18:30", 2, 0], ["Gym twice a week", "Gym", "", 2, "", "", 0],
    ["Lernen 3x pro Woche um 18 Uhr", "Lernen", "", 3, "18:00", 2, 0], ["Call home every Sunday", "Call home", "6", 0, "", "", 0], ["Meditate every morning, 10 minutes", "Meditate", "0123456", 0, "", 0, 10], ["Be up at 6 am on weekdays", "Be up", "01234", 0, "06:00", 0, 0],
    ["Run a half marathon in 2 hours", "Run a half marathon in 2 hours", "", 0, "", "", 0], ["Sleep by 11", "Sleep by 11", "", 0, "", "", 0], ["Learn Korean", "Learn Korean", "", 0, "", "", 0], ["Every day", "Every day", "0123456", 0, "", "", 0], ["", "", "", 0, "", "", 0]]) eq(w(t), x, t);
  assert.equal(p.doing(p.newGoal({ title: "Less phone in the evening" })), "Less phone in the evening");
});
test("suggestions fit around what's fixed, and nothing is in the plan until it's taken", () => {
  const p = planner("2027-01-04"), W = "2027-01-04"; p.S.fixed.push(p.newFixed({ title: "Work", days: WD, time: "09:00", min: 480 }));
  const m = goalIn(p, { title: "Daily Stoic every day at 6:45 am", status: "main", since: "2027-01-01", until: "2027-03-31" }), r = goalIn(p, { title: "Run a half marathon", status: "side" }), stop = goalIn(p, { title: "Less phone", status: "side" }); goalIn(p, { title: "Learn Korean" });
  const l = p.ideasFor(W), of = g => l.filter(x => x.g.id === g.id).map(x => [p.dow(x.d), x.time, x.part, x.min]); assert.equal(p.S.blocks.length, 0); eq(of(m), ALL.map(d => [d, "06:45", 0, 10])); eq(of(r), [0, 2, 4].map(d => [d, "", 2, 45]), "not while he works"); eq(of(stop), [], "it needs something to do instead");
  assert.equal(l.length, 10, "goals that wait aren't suggested"); eq(p.takeIdeas(W, { id: r.id, date: "2027-01-06" }).map(b => b.date), ["2027-01-06"]); eq(r.days, [0, 2, 4]); assert.equal(p.ideasFor(W).length, 9, "the rest is still suggested");
  assert.equal(p.takeIdeas(W).length, 9); assert.equal(p.ideasFor(W).length, 0); assert.equal(p.takeIdeas(W).length, 0); assert.equal(p.ideasFor("2027-01-11").length, 10, "the same again next week");
  p.S.fixed.push(p.newFixed({ title: "Late shift", days: [0], time: "17:00", min: 300 })); assert.notEqual(p.suggest(p.newGoal({ title: "Paint" })).days[0], 0); p.takeOut(p.S.blocks.find(b => b.goal === r.id).id); assert.equal(p.ideasFor(W).length, 0, "taken out is taken out");
});
test("a day has three parts", () => {
  const p = planner("2027-01-04"), x = (time, min, part) => plain(p.reach({ time, min, part })); eq([x("09:00", 480), x("10:45", 30), x("", 600, 1), x("16:30", 120), x("23:00", 480)], [[0, 1], [0], [1], [1, 2], [2]]);
  for (const [time, part, title] of [["", 2, "e"], ["", 0, "b"], ["07:00", "", "a"], ["", 1, "d"], ["12:00", "", "c"], ["", "", "f"]]) blockIn(p, { date: "2027-01-04", time, part, title }); assert.equal(p.blocksOn("2027-01-04").map(b => b.title).join(""), "abcdef");
  const b = p.S.blocks[0]; p.move(b.id, { part: 0, date: "2027-01-05" }); eq([b.date, b.part, p.partOf(b)], ["2027-01-05", 0, 0]); eq(p.clean({ goals: [{ title: "A", part: 9 }], blocks: [{ date: "2027-01-04", part: "1" }] }).blocks[0].part, "");
});
test("setPlan() takes the open blocks along", () => {
  const p = planner("2027-01-06"), g = goalIn(p, { title: "A", days: WD, time: "07:30", min: 15, status: "side" }), at = (date, o = {}) => blockIn(p, { date, time: "07:30", min: 15, goal: g.id, ...o });
  const past = at("2027-01-05"), today = at("2027-01-06"), done = at("2027-01-07", { done: true }), own = at("2027-01-08", { time: "12:00" }), long = at("2027-01-09", { min: 60 }), next = at("2027-01-13"), other = at("2027-01-13", { goal: "" });
  assert.equal(p.setPlan(g.id, { time: "19:00", min: 25 }), 2); eq([past, today, done, own, long, next, other].map(b => b.time + "/" + b.min), ["07:30/15", "19:00/25", "07:30/15", "12:00/15", "07:30/60", "19:00/25", "07:30/15"]);
  eq([g.time, g.min, g.days], ["19:00", 25, WD]); assert.equal(p.setPlan(g.id, { days: ["6", 2, 2], if: "If the coffee is running,", then: "then I sit down." }), 0); eq([g.days, g.if, g.then, g.time], [[2, 6], "the coffee is running", "I sit down", "19:00"]);
  p.setPlan(g.id, { time: "nonsense", min: "" }); eq([g.time, g.min], ["19:00", 25]); assert.equal(p.setPlan(g.id, { time: "" }), 2); eq([g.time, today.time], ["", ""]); assert.equal(p.setPlan("gone", { time: "08:00" }), 0);
});
test("copyWeek() brings last week's plan and nothing else", () => {
  const p = planner("2027-01-12"), ws = "2027-01-11", a = goalIn(p, { title: "A", days: ALL, status: "side" }), off = goalIn(p, { title: "Off", days: ALL, status: "side" });
  for (const d of ["2027-01-04", "2027-01-05", "2027-01-06"]) blockIn(p, { date: d, time: "07:30", goal: a.id, done: true }); blockIn(p, { date: "2027-01-06", time: "19:00", goal: a.id }); blockIn(p, { date: "2027-01-07", time: "10:00", title: "Call mum" });
  blockIn(p, { date: "2027-01-08", goal: a.id, done: true, extra: true }); blockIn(p, { date: "2027-01-08", goal: off.id }); blockIn(p, { date: "2027-01-02", goal: a.id }); off.status = "paused";
  assert.equal(p.copyWeek(ws), 4); eq(p.S.blocks.slice(8).map(b => [b.date, b.time, p.titleOf(b), b.done, b.extra]), [["2027-01-12", "07:30", "A", false, false], ["2027-01-13", "07:30", "A", false, false], ["2027-01-13", "19:00", "A", false, false], ["2027-01-14", "10:00", "Call mum", false, false]], "Monday is over, so it starts on Tuesday");
  assert.equal(p.copyWeek(ws), 0); assert.equal(new Set(p.S.blocks.map(b => b.id)).size, 12); blockIn(p, { date: "2027-01-19", time: "12:00", goal: a.id }); blockIn(p, { date: "2027-01-21", title: "call Mum!" }); assert.equal(p.copyWeek("2027-01-18"), 2, "days that already have the same thing are left alone");
});
test("move() changes only what it is given", () => {
  const p = planner(), g = goalIn(p, { title: "A" }), b = blockIn(p, { date: "2027-01-06", time: "07:30", min: 15, goal: g.id });
  p.move(b.id, { date: "2027-01-07", time: "8:15", min: "20" }); eq([b.date, b.time, b.min, b.title, b.done, b.goal], ["2027-01-07", "08:15", 20, "", false, g.id]);
  p.move(b.id, { date: "2027-02-31", time: "25:00", min: -3, goal: "gone" }); eq([b.date, b.time, b.min, b.goal], ["2027-01-07", "08:15", 20, g.id]); p.move(b.id, { time: "", title: " Lesson 2 ", done: true, goal: "" }); eq([b.time, b.title, b.done, b.goal], ["", "Lesson 2", true, ""]); assert.equal(p.move("gone", {}), undefined);
});
test("what is ticked before its day counts for today, and goes back when it's opened again", () => {
  const p = planner("2027-01-06"), g = goalIn(p, { title: "A", days: WD, time: "07:30", status: "side" }), at = b => [b.done, b.date, b.was]; p.place("2027-01-04"); p.place("2027-01-11"); const [wed, thu, fri, mon] = p.S.blocks;
  p.tick(wed.id); eq(at(wed), [true, "2027-01-06", ""]); p.tick(fri.id); eq(at(fri), [true, "2027-01-06", "2027-01-08"]); p.tick(mon.id); eq(at(mon), [true, "2027-01-06", "2027-01-11"]); assert.equal(p.canPlace("2027-01-04"), 0, "Friday is done, so it isn't free again"); assert.equal(p.canPlace("2027-01-11"), 0);
  assert.equal(p.ownDay(fri), "2027-01-08"); assert.equal(p.ownDay(thu), "2027-01-07"); p.tick(fri.id, true); eq(at(fri), [true, "2027-01-06", "2027-01-08"], "ticked twice is ticked once"); eq(plain(p.clean(plain(p.S))).blocks, plain(p.S.blocks));
  p.tick(fri.id); eq(at(fri), [false, "2027-01-08", ""]); p.tick(mon.id, false); eq(at(mon), [false, "2027-01-11", ""]); const late = blockIn(p, { date: "2027-01-05", goal: g.id }); p.tick(late.id); eq(at(late), [true, "2027-01-05", ""], "what was planned for yesterday stays there"); assert.equal(p.tick("gone"), undefined);
  p.tick(thu.id); p.move(thu.id, { time: "20:00" }); eq(at(thu), [true, "2027-01-06", "2027-01-07"], "another time changes nothing about the day"); p.move(thu.id, { date: "2027-01-04" }); eq(at(thu), [true, "2027-01-04", ""], "a day chosen by hand is its day"); p.move(thu.id, { done: false }); eq(at(thu), [false, "2027-01-04", ""]);
  p.move(fri.id, { date: "2027-01-09", done: true }); eq(at(fri), [true, "2027-01-06", "2027-01-09"], "moved to a day to come and ticked");
  const q = planner("2027-01-05"), h = goalIn(q, { title: "B", days: [2, 4], status: "side" }); q.place("2027-01-04"); q.tick(q.S.blocks[0].id); q.S.blocks.pop(); assert.equal(q.place("2027-01-04", h.id), 1); eq(q.S.blocks.map(b => b.date + b.was), ["2027-01-052027-01-06", "2027-01-08"], "Wednesday is done, only Friday is missing");
});
test("a session done early belongs to its own day in the next week's plan", () => {
  const p = planner("2027-01-06"), g = goalIn(p, { title: "A", days: [2, 4], time: "07:30", status: "side" }); p.place("2027-01-04"); p.S.blocks.forEach(b => p.tick(b.id)); eq(p.S.blocks.map(b => b.date), ["2027-01-06", "2027-01-06"]);
  day(p, "2027-01-11"); assert.equal(p.copyWeek("2027-01-11"), 2); eq(p.S.blocks.slice(2).map(b => [b.date, b.done, b.was]), [["2027-01-13", false, ""], ["2027-01-15", false, ""]]); p.tick(p.S.blocks[3].id); eq(p.S.blocks[3].date, "2027-01-11"); assert.equal(p.copyWeek("2027-01-11"), 0, "Friday isn't copied a second time");
  const q = planner("2027-01-10"), h = goalIn(q, { title: "A", days: [0], time: "07:30", status: "side" }); q.place("2027-01-11"); q.tick(q.S.blocks[0].id); eq(q.S.blocks[0].date, "2027-01-10"); day(q, "2027-01-11"); assert.equal(q.copyWeek("2027-01-11"), 0, "it was next Monday's, so it isn't last week's plan"); assert.equal(q.canPlace("2027-01-11", h.id), 0);
  blockIn(q, { date: "2027-01-04", goal: h.id, done: true }); assert.equal(q.copyWeek("2027-01-11"), 0, "this Monday is done already"); assert.equal(q.S.blocks.length, 2);
});
test("ahead() is the rest of this week, and next week once nothing is left in this one", () => {
  const p = planner("2027-01-06"), show = () => { const { next, items } = p.ahead(); return [next, plain(items).map(b => b.date.slice(8) + " " + b.time)]; }; assert.deepEqual(show(), [true, []]); const g = goalIn(p, { title: "A", days: WD, time: "07:30", status: "side" });
  p.place("2027-01-11"); assert.deepEqual(show(), [true, ["11 07:30", "12 07:30", "13 07:30", "14 07:30", "15 07:30"]]); p.place("2027-01-04"); blockIn(p, { date: "2027-01-05", goal: g.id }); blockIn(p, { date: "2027-01-07", time: "06:00", title: "Early" }); blockIn(p, { date: "2027-01-07", title: "Any time" });
  assert.deepEqual(show(), [false, ["07 06:00", "07 07:30", "07 ", "08 07:30"]], "in order, without today and without yesterday"); plain(p.ahead().items).forEach(b => p.tick(b.id)); assert.equal(show()[0], true); assert.equal(show()[1].length, 5); p.S.sun = true; assert.equal(show()[1].length, 5); day(p, "2027-01-20"); assert.deepEqual(show(), [true, []]);
});
test("small steps can be added, ticked and opened again", () => {
  const p = planner("2027-01-06"), g = goalIn(p, { title: "A" }); assert.equal(p.addStep(g.id, "   "), undefined); assert.equal(p.addStep("gone", "x"), undefined); p.addStep(g.id, "  Buy a notebook "); p.addStep(g.id, "x".repeat(900)); eq(g.steps.map(x => [x.t.length, x.done]), [[14, false], [200, false]]);
  assert.equal(p.tickStep(g.id, 0).done, true); eq(g.steps[0], { t: "Buy a notebook", done: true, on: "2027-01-06" }); assert.equal(p.tickStep(g.id, 7), undefined); assert.equal(p.tickStep("gone", 0), undefined); day(p, "2027-01-12"); p.tickStep(g.id, 1);
  eq(p.stepsDone("2027-01-04", "2027-01-10"), ["Buy a notebook"]); assert.equal(p.stepsDone("2027-01-01", "2027-01-31").length, 2); eq(p.stepsDone("2027-01-07", "2027-01-11"), []); p.tickStep(g.id, 0); eq(g.steps[0], { t: "Buy a notebook", done: false }); eq(p.stepsDone("2027-01-04", "2027-01-10"), []);
  g.steps.push({ t: "Ticked before there were days", done: true }); eq(p.stepsDone("2000-01-01", "2199-01-01"), ["x".repeat(200)]); for (let i = 0; i < 90; i++) p.addStep(g.id, "more"); assert.equal(g.steps.length, 60); assert.equal(p.addStep(g.id, "more"), undefined); eq(plain(p.clean(plain(p.S))).goals[0].steps, plain(g.steps));
});
test("a goal about stopping something stands in the week as what is done instead", () => {
  const p = planner("2027-01-06"), g = goalIn(p, { title: "Less phone in the evening", days: ALL, time: "21:30", status: "side" }); p.place("2027-01-04"); assert.equal(p.titleOf(p.S.blocks[0]), "Less phone in the evening"); g.instead = "Read ten pages"; assert.equal(p.titleOf(p.S.blocks[0]), "Read ten pages"); assert.equal(p.dayItems("2027-01-06")[0].title, "Read ten pages");
  p.S.blocks[0].title = "Finish the book"; assert.equal(p.titleOf(p.S.blocks[0]), "Finish the book"); p.setStatus(g.id, "main"); assert.match(p.aiText("x"), /Less phone in the evening\n- What I do instead: Read ten pages\n/);
});
test("stops() knows goals about stopping something", () => {
  const p = planner();
  for (const t of ["Less phone in the evening", "less sugar", "Fewer meetings", "No sugar", "no phone in bed", "Stop smoking", "stopping late snacks", "Quit smoking", "Never skip breakfast", "Don't snack at night", "Don\u2019t snack at night", "Not eating late", "Cut down on coffee", "Cut out alcohol", "Reduce screen time", "Avoid fast food", "Give up sweets", "Get rid of old clothes", "Weniger Handy", "Kein Zucker", "keine Zigaretten", "Nicht mehr rauchen", "Mit dem Rauchen aufh\u00f6ren", "Auf Zucker verzichten"]) assert.equal(p.stops(t), true, t);
  for (const t of ["Learn Korean", "Run a half marathon", "Read twelve books", "Run 10 km in less than 50 minutes", "Say no more often", "Learn to say no", "Run 5 km without stopping", "Order food in Korean without switching to English", "Be the no. 1 in my club", "Climb non-stop", "Make a stop-motion film", "Notice good things", "Learn a nocturne", "Know my neighbours", "Weniger als 50 Minuten auf 10 km", "Restless leg stretches", "Paint the nonna", "", null]) assert.equal(p.stops(t), false, String(t));
});
test("a clash is shown once, on the thing that can move", () => {
  const p = planner("2027-01-06"), d = "2027-01-07", main = goalIn(p, { title: "Main" }), s1 = goalIn(p, { title: "Side 1", status: "side" }), s2 = goalIn(p, { title: "Side 2", status: "side" }); p.setStatus(main.id, "main");
  const show = (fixed, blocks, date = d) => { p.S.fixed = fixed.map(([title, time, min]) => p.newFixed({ title, days: ALL, time, min })); p.S.blocks = blocks.map(([g, time, min, done]) => p.newBlock({ goal: g.id, date, time, min, done })); return plain(p.dayItems(date)).map(x => x.title + (x.clash ? " < " + x.clash : "")); };
  assert.deepEqual(show([], [[s1, "07:30", 30], [main, "07:45", 30]]), ["Side 1 < Main", "Main"], "the main goal keeps its time, even if it's the later one");
  assert.deepEqual(show([], [[main, "07:30", 30], [s1, "07:30", 30]]), ["Main", "Side 1 < Main"]); assert.deepEqual(show([], [[s1, "07:30", 30], [main, "07:30", 30]]), ["Side 1 < Main", "Main"]);
  assert.deepEqual(show([["Work", "09:00", 480]], [[s1, "08:45", 30]]), ["Side 1 < Work", "Work"]); assert.deepEqual(show([["Work", "09:00", 480]], [[main, "10:00", 30]]), ["Work", "Main < Work"], "main and fixed: the later one"); assert.deepEqual(show([["Work", "09:00", 480]], [[main, "08:45", 30]]), ["Main", "Work < Main"]);
  assert.deepEqual(show([["Work", "09:00", 480]], [[main, "09:00", 30]]), ["Work", "Main < Work"]); assert.deepEqual(show([], [[s1, "07:30", 30], [s2, "07:45", 30]]), ["Side 1", "Side 2 < Side 1"]); assert.deepEqual(show([["Work", "09:00", 480], ["Lunch", "12:00", 30]], []), ["Work", "Lunch < Work"]);
  assert.deepEqual(show([], [[s1, "07:30", 30], [s2, "08:00", 30]]), ["Side 1", "Side 2"], "back to back is fine"); assert.deepEqual(show([], [[s1, "", 30], [s2, "07:30", 30]]), ["Side 2", "Side 1"], "no time, no clash, and last in the list");
  assert.deepEqual(show([], [[main, "07:30", 30], [s1, "07:30", 30, true]]), ["Main", "Side 1"], "nothing on what is done"); assert.deepEqual(show([], [[main, "07:30", 30, true], [s1, "07:30", 30]]), ["Main", "Side 1 < Main"], "the open one still needs another time"); assert.deepEqual(show([["Work", "09:00", 480]], [[s1, "10:00", 30], [s2, "10:00", 30]], "2027-01-05"), ["Side 1", "Side 2"], "past days show no clash and nothing fixed");
  assert.deepEqual(show([["Work", "09:00", 480]], [[main, "10:00", 30], [s1, "10:00", 30]]), ["Work", "Main < Work", "Side 1 < Work"]);
});
test("dayItems() has everything a day needs", () => {
  const p = planner("2027-01-06"), g = goalIn(p, { title: "A", days: ALL }); p.setStatus(g.id, "main"); const f = p.newFixed({ title: "Work", days: WD, time: "09:00", min: 480 }), b = blockIn(p, { date: "2027-01-06", time: "07:30", min: 15, goal: g.id }), c = blockIn(p, { date: "2027-01-06", title: "Bike ride", done: true }); p.S.fixed.push(f);
  eq(p.dayItems("2027-01-06"), [{ kind: "block", id: b.id, title: "A", time: "07:30", part: "", min: 15, done: false, main: true, goal: g.id, clash: "" }, { kind: "fixed", id: f.id, title: "Work", time: "09:00", part: "", min: 480, done: false, main: false, goal: "", clash: "" }, { kind: "block", id: c.id, title: "Bike ride", time: "", part: "", min: 30, done: true, main: false, goal: "", clash: "" }]);
  eq(p.dayItems("2027-01-09"), []); assert.equal(p.dayItems("2027-01-07").length, 1);
});
test("red follows the main goal of the time", () => {
  const p = planner("2027-01-06"), a = goalIn(p, { title: "A", days: ALL }), b = goalIn(p, { title: "B", days: ALL, status: "side" }); p.setStatus(a.id, "main"); for (const d of ["2027-01-07", "2027-02-10", "2027-02-11"]) for (const g of [a, b]) blockIn(p, { date: d, goal: g.id, done: d < "2027-02-10" });
  day(p, "2027-02-10"); const x = p.S.blocks.find(y => y.date === p.now() && y.goal === a.id); x.done = true; p.setStatus(b.id, "main"); const red = d => plain(p.dayItems(d)).filter(y => y.main).map(y => y.title);
  assert.deepEqual(red("2027-01-07"), ["A"], "back then it was A"); assert.deepEqual(red("2027-02-11"), ["B"]); assert.deepEqual(red("2027-02-10"), ["A", "B"], "A was ticked before the change"); x.done = false; assert.deepEqual(red("2027-02-10"), ["B"]);
  const q = planner("2026-12-24"), c = goalIn(q, { title: "C", days: ALL }); q.setStatus(c.id, "main"); assert.equal(q.place(q.weekStart(q.now())), 0, "it starts on 1 January"); q.setDates(c.id, { start: "2026-12-24" }); q.place(q.weekStart(q.now())); assert.equal(q.S.blocks.length, 4); q.S.blocks[0].done = true; assert.equal(q.dayItems("2026-12-24")[0].main, true, "also before the year has begun"); day(q, "2026-12-26"); assert.equal(q.dayItems("2026-12-24")[0].main, true);
});
test("freeAfter() finds the next free quarter of an hour", () => {
  const p = planner("2027-01-06"), d = "2027-01-07", g = goalIn(p, { title: "A", status: "side" }); p.timeNow = () => "18:20"; p.S.fixed = [p.newFixed({ title: "Work", days: ALL, time: "09:00", min: 485 }), p.newFixed({ title: "Dinner", days: ALL, time: "18:00", min: 45 })];
  const b = blockIn(p, { date: d, time: "10:00", min: 30, goal: g.id }); assert.equal(p.freeAfter(d, 30), "17:15"); assert.equal(p.freeAfter(d, 45, b.id), "17:15"); assert.equal(p.freeAfter(d, 60, b.id), "18:45"); assert.equal(p.freeAfter("2027-01-08", 30), "", "nothing clashes there");
  p.move(b.id, { date: "2027-01-06" }); assert.equal(p.freeAfter("2027-01-06", 30), "18:45", "today only times that are still to come"); p.timeNow = () => "21:50"; assert.equal(p.freeAfter("2027-01-06", 30), ""); p.timeNow = () => "21:40"; assert.equal(p.freeAfter("2027-01-06", 30), "21:45");
});

/* ---------- looking back ---------- */
test("yearWeeks() counts what was done", () => {
  const p = planner("2027-01-06"), a = goalIn(p, { title: "A" }), b = goalIn(p, { title: "B" }); p.setStatus(a.id, "main"); blockIn(p, { date: "2027-01-06", goal: a.id, min: 15, done: true }); blockIn(p, { date: "2027-01-06", goal: b.id, min: 40, done: true }); blockIn(p, { date: "2027-01-05", goal: b.id, min: 40, done: true }); blockIn(p, { date: "2027-01-05", goal: b.id });
  const w = p.yearWeeks()[1]; eq(w.days[2], { date: "2027-01-06", inYear: true, future: false, n: 2, main: true, min: 55 }); eq(w.days[1], { date: "2027-01-05", inYear: true, future: false, n: 1, main: false, min: 40 }); eq(w.days[3], { date: "2027-01-07", inYear: true, future: true, n: 0, main: false, min: 0 });
});
test("totals() puts the main goal first", () => {
  const p = planner("2027-01-06"), a = goalIn(p, { title: "A", days: [0] }), b = goalIn(p, { title: "B", days: [0] }), c = goalIn(p, { title: "C" }); p.setStatus(a.id, "main"); const did = (g, date, min) => blockIn(p, { date, goal: g.id, min, done: true });
  did(a, "2027-01-06", 10); did(b, "2027-01-06", 90); did(c, "2027-01-07", 120); did(b, "2027-01-08", 5); blockIn(p, { date: "2027-01-08", goal: a.id, min: 500 }); blockIn(p, { date: "2027-01-08", title: "Something else", done: true });
  const rows = (f, t) => plain(p.totals(f, t)).map(r => [r.title, r.n, r.min, r.main]); assert.deepEqual(rows("2027-01-01", "2027-01-31"), [["A", 1, 10, true], ["C", 1, 120, false], ["B", 2, 95, false]]); assert.deepEqual(rows("2027-01-07", "2027-01-07"), [["C", 1, 120, false]]);
  day(p, "2027-05-03"); p.setStatus(b.id, "main"); did(b, "2027-05-03", 1); assert.deepEqual(rows("2027-01-01", "2027-03-31").map(r => r[0]), ["A", "C", "B"], "in winter it was A"); assert.deepEqual(rows("2027-02-04", "2027-05-04").map(r => r[0]), ["B"]);
});
test("reviewDue() asks on the look-back day and three days after it", () => {
  const due = (o, days) => days.map(d => { const p = planner("2027-01-01"); Object.assign(p.S, o); blockIn(p, { date: "2027-01-05", title: "x", done: true }); day(p, d); return p.reviewDue(); }), run = (from, n) => { const p = planner(); return Array.from({ length: n }, (_, i) => p.add(from, i)); }, W = "2027-01-04";
  assert.deepEqual(due({ sun: false, lookback: 6 }, run("2027-01-09", 7)), ["", W, W, W, W, "", ""], "Sunday to Wednesday"); assert.deepEqual(due({ sun: false, lookback: 4 }, run("2027-01-07", 7)), ["", W, W, W, W, "", ""], "Friday to Monday, for the week that is still running");
  assert.deepEqual(due({ sun: false, lookback: 0 }, run("2027-01-10", 6)), ["", W, W, W, W, ""], "Monday: the week before"); const V = "2027-01-03";
  assert.deepEqual(due({ sun: true, lookback: 6 }, run("2027-01-09", 6)), ["", V, V, V, V, ""], "weeks from Sunday: the week that ended on Saturday"); assert.deepEqual(due({ sun: true, lookback: 5 }, run("2027-01-08", 6)), ["", V, V, V, V, ""]);
});
test("reviewDue() is quiet when there is nothing to look back on", () => {
  const p = planner("2027-01-01"); day(p, "2027-01-10"); assert.equal(p.reviewDue(), ""); p.S.fixed.push(p.newFixed({ title: "Work", days: WD })); assert.equal(p.reviewDue(), "2027-01-04", "something fixed is enough"); p.S.fixed[0].days = []; assert.equal(p.reviewDue(), "");
  const b = blockIn(p, { date: "2027-01-06", title: "x", done: true }); assert.equal(p.reviewDue(), "2027-01-04"); p.S.reviews["2027-01-04"] = { well: " ", dropped: "", change: "" }; assert.equal(p.reviewDue(), "2027-01-04"); p.S.reviews["2027-01-04"].well = "Mornings"; assert.equal(p.reviewDue(), "", "written");
  b.done = false; assert.equal(p.reviewDue(), "2027-01-04", "written, but something is still open"); p.move(b.id, { date: "2027-01-10" }); assert.equal(p.reviewDue(), "", "today isn't over yet"); day(p, "2027-01-11"); assert.equal(p.reviewDue(), "2027-01-04");
  const q = planner("2026-12-28"); q.S.fixed.push(q.newFixed({ title: "Work", days: WD })); assert.equal(q.reviewDue(), "", "started on a Monday: there was no week before"); day(q, "2027-01-03"); assert.equal(q.reviewDue(), "2026-12-28"); q.S.sun = true; assert.equal(q.reviewDue(), "2026-12-27");
});

test("a review that was finished isn't asked for again", () => {
  const p = planner("2027-01-04"), g = goalIn(p, { title: "A", days: WD, status: "side" }), W = "2027-01-04"; p.place(W); p.tick(p.S.blocks[0].id); day(p, "2027-01-10"); assert.equal(p.reviewDue(), W);
  p.review(W, { closer: "no" }); assert.equal(p.reviewDue(), W, "one answer isn't the end"); p.review(W, { well: "Mornings" }); eq(p.S.reviews[W], { well: "Mornings", dropped: "", change: "", closer: "no" }); assert.equal(p.reviewDue(), W, "four are still open"); p.review(W, { on: "2027-01-10" }); assert.equal(p.reviewDue(), "", "whatever was left out"); day(p, "2027-01-13"); assert.equal(p.reviewDue(), "");
  eq(plain(p.clean(plain(p.S))).reviews, plain(p.S.reviews)); day(p, "2027-01-17"); p.place("2027-01-11"); assert.equal(p.reviewDue(), "", "an empty week needs no look back"); blockIn(p, { date: "2027-01-12", goal: g.id }); assert.equal(p.reviewDue(), "2027-01-11", "the next week has its own");
  const q = planner("2027-01-04"); goalIn(q, { title: "A", days: WD, status: "side" }); q.place(W); day(q, "2027-01-06"); q.review(W, { on: "2027-01-06" }); day(q, "2027-01-10"); assert.equal(q.reviewDue(), W, "looked in the middle of the week: Sunday asks all the same"); q.S.sun = true; q.review("2027-01-03", { on: "2027-01-10" }); assert.equal(q.S.reviews[W].on, "2027-01-10", "weeks from Sunday use the same entry");
});
test("what was done early for next week belongs to the week it was done in", () => {
  const p = planner("2027-01-10"), g = goalIn(p, { title: "A", days: [0], min: 20, status: "side" }); p.place("2027-01-11"); p.tick(p.S.blocks[0].id); assert.equal(p.yearWeeks().find(w => w.days.some(d => d.date === "2027-01-10")).days[6].n, 1); eq(plain(p.totals("2027-01-04", "2027-01-10")).map(r => [r.title, r.min]), [["A", 20]]); assert.equal(p.reviewDue(), "2027-01-04");
  p.review("2027-01-04", { on: "2027-01-10" }); day(p, "2027-01-17"); assert.equal(p.reviewDue(), "2027-01-11", "its own week was used too");
  const q = planner("2026-12-25"), h = goalIn(q, { title: "B", days: WD }); q.setStatus(h.id, "main"); q.place("2026-12-28"); q.tick(q.S.blocks[0].id); assert.equal(q.isMain(q.S.blocks[0]), true); day(q, "2027-01-03"); assert.equal(q.isMain(q.S.blocks[0]), true, "the three months count from 1 January, what was done before counts too");
});

/* ---------- plans from an AI ---------- */
const plan = (...goals) => ({ app: "goal-planner", kind: "ai-plan", goals });
const K = { from: "learn korean", title: "Pass the beginner test", area: "Languages", why: "Films", measure: "Practice tests", by: "2027-10", days: ["Mon", "Tue", "Wed", "Thu", "Fri"], time: "07:30", minutes: 15, if: "the coffee is running", then: "I do my flashcards", steps: ["Install a flashcard app", "Learn the alphabet"] };
test("findJson() finds the plan in whatever an AI writes", () => {
  const p = planner(), j = JSON.stringify(plan(K), null, 2), titles = t => { const o = p.findJson(t); return o && plain(p.fromAi(o)).map(g => g.title); }, want = ["Pass the beginner test"];
  for (const [name, t] of Object.entries({ plain: j, fences: "Here is your plan:\n```json\n" + j + "\n```\nCopy this block, open the Goal Planner {step 1} and paste it :-}", thinking: '<think>Maybe {"goals":[{"title":"wrong"}]}?</think>\n' + j, "only the closing tag": 'Maybe {"goals":[{"title":"wrong"}]}?\n</think>\n\n' + j, "thinking after it": j + "\n<thinking>{ hm [ </thinking> Done.",
    "an earlier version": JSON.stringify(plan({ ...K, title: "Old" })) + "\nNo, better:\n" + j, "trailing commas": j.replace(/"\n(\s*)\]/g, '",\n$1]').replace(/\}\n(\s*)\]/, "},\n$1],").replace("],,", "],"), "typographic quotes": j.replace(/"([^"\n]*)"/g, "\u201c$1\u201d"), "low quotes": j.replace(/"([^"\n]*)"/g, "\u201e$1\u201c"), "hard spaces and broken lines": j.replace(/  /g, "\u00a0 ").replace("beginner test", "beginner\n     test"),
    "only the goal": JSON.stringify(K), "a list": "Plan: " + JSON.stringify([K]), "wrapped once more": JSON.stringify({ result: { plan: plan(K) } }), "the end is missing": j.slice(0, j.lastIndexOf("]")), windows: j.replace(/\n/g, "\r\n") })) assert.deepEqual(titles(t), want, name);
  assert.deepEqual(titles(JSON.stringify(plan({ ...K, title: "Read \u201cMeditations\u201d" })).replace("]}", ",]}").replace("],,", "],")), ["Read \u201cMeditations\u201d"], "quotes inside a text stay, even next to a trailing comma");
  assert.deepEqual(titles(`{"goals":[${JSON.stringify(K)},{"title": "bro"ken"},${JSON.stringify({ ...K, title: "Second" })}]}`), ["Pass the beginner test", "Second"], "what is whole in a broken plan");
  for (const t of ["", "no plan here", "{", "}{", "[[[", "{}", "[]", '{"goals":[]}', '{"goals":[{"title":""}]}', '{"goals":"x"}', '["Mon","Tue"]', '{"title":5e}', null, undefined, 5, '<think>{"goals":[{"title":"wrong"}]}</think> Which days fit you?']) assert.equal(p.findJson(t), null, String(t));
  const t0 = Date.now(); p.findJson("{".repeat(2e5)); p.findJson('{"a":['.repeat(4e4)); p.findJson("<think>".repeat(4e4) + "</think"); assert.ok(Date.now() - t0 < 5000, "a text full of brackets doesn't freeze the page");
});
test("fromAi() makes a checked plan out of messy answers", () => {
  const p = planner(), one = o => plain(p.fromAi(plan({ title: "T", ...o })))[0];
  eq(p.fromAi(plan(K)), [{ main: false, from: "learn korean", title: "Pass the beginner test", area: "Languages", why: "Films", measure: "Practice tests", start: "", by: "2027-10-31", days: WD, time: "07:30", part: "", min: 15, if: "the coffee is running", then: "I do my flashcards", steps: [{ t: "Install a flashcard app", done: false }, { t: "Learn the alphabet", done: false }] }]);
  for (const [d, r] of [["daily", ALL], ["every day", ALL], ["weekdays", WD], ["Weekend", [5, 6]], ["Mon, Wed and Friday", [0, 2, 4]], ["Mon-Fri", WD], [["Mon \u2013 Wed"], [0, 1, 2]], ["Saturday to Monday", [0, 5, 6]], [["Tuesday", "thu"], [1, 3]], [[], []], [null, []], [[1, null, nasty()], []], ["", []]]) assert.deepEqual(one({ days: d }).days, r, String(JSON.stringify(d)));
  for (const [t, r] of [["7:30 AM", "07:30"], ["7:30 p.m.", "19:30"], ["7pm", "19:00"], ["12:15 am", "00:15"], ["12 pm", "12:00"], ["19.45", "19:45"], ["19h30", "19:30"], ["0730", "07:30"], ["24:00", ""], ["7:75", ""], ["morning", ""], ["", ""], [7, "07:00"], [null, ""]]) assert.equal(one({ time: t }).time, r, String(t));
  for (const [m, r] of [[15, 15], ["20 minutes", 20], [0, 30], [-5, 30], [99999, 1440], ["x", 30], [undefined, 30], [nasty(), 30]]) assert.equal(one({ minutes: m }).min, r); assert.equal(one({ min: 25 }).min, 25);
  assert.equal(one({ if: "If I'm home, " }).if, "I'm home"); assert.equal(one({ then: "Then I read ." }).then, "I read"); assert.equal(one({ by: "2027-10-17" }).by, "2027-10-17"); assert.equal(one({ by: "2027-02" }).by, "2027-02-28", "a month alone means its last day"); assert.equal(one({ by: "2027-02-30" }).by, "2027-02-28"); assert.equal(one({ by: "2027-13" }).by, ""); assert.equal(one({ start: "2027-02-01" }).start, "2027-02-01"); assert.deepEqual(one({ steps: ["a", { t: "b" }, "", null, 3] }).steps.map(s => s.t), ["a", "b", "3"]);
  assert.equal(p.fromAi(plan(...Array(30).fill(K))).length, 12); eq(p.fromAi(null), []); eq(p.fromAi(plan(null, 5, {}, nasty())), []); assert.equal(one({ title: "<b>x</b>" }).title, "<b>x</b>");
});
test("a part of the day is enough when nobody knows the hour", () => {
  const p = planner(), one = o => plain(p.fromAi(plan({ title: "T", ...o })))[0];
  for (const [t, r] of [["morning", 0], ["In the Morning", 0], ["midday", 1], ["afternoon", 1], ["lunch break", 1], ["evening", 2], ["at night", 2], ["whenever", ""], ["", ""], [null, ""], [nasty(), ""]]) assert.equal(one({ time: t }).part, r, String(JSON.stringify(t)));
  assert.equal(one({ part: "evening" }).part, 2); assert.equal(one({ time: "07:30", part: "evening" }).part, "", "the hour wins"); assert.equal(one({ time: "evening" }).time, "");
  const [g] = p.addPlans(p.fromAi(plan({ ...K, time: "evening" }))); eq([g.time, g.part, g.days], ["", 2, WD]);
  p.addPlans(p.fromAi(plan({ ...K, time: "06:15" }))); assert.equal(g.time, "06:15"); p.addPlans(p.fromAi(plan({ ...K, time: "" }))); assert.equal(g.time, "06:15", "no answer changes nothing");
  p.addPlans(p.fromAi(plan({ ...K, time: "midday" }))); eq([g.time, g.part], ["", 1]); assert.equal(p.S.goals.length, 1);
});
test("the first goal of a plan becomes the main goal, but never pushes one out", () => {
  const p = planner(), two = plan({ ...K, main: true }, { title: "Read 12 books", from: "read more" }); p.addPlans(p.fromAi(two)); eq(p.S.goals.map(g => [g.title, g.status]), [["Pass the beginner test", "main"], ["Read 12 books", "later"]]);
  const q = planner(), old = goalIn(q, { title: "Run a half marathon" }); q.setStatus(old.id, "main"); q.addPlans(q.fromAi(two)); assert.equal(q.mainGoal().id, old.id); eq(q.S.goals.map(g => g.status), ["main", "later", "later"]);
  const d = planner(), done = goalIn(d, { title: "Pass the beginner test" }); d.setStatus(done.id, "done"); d.addPlans(d.fromAi(two)); assert.equal(d.S.goals.find(g => g.id === done.id).status, "done", "a finished goal stays finished");
  const n = planner(); n.addPlans(n.fromAi(plan(K))); assert.equal(n.mainGoal(), undefined, "an old plan without the line works as before");
});
test("fixed times come in with a plan, once", () => {
  const p = planner(), f = (...x) => plain(p.fixedAi({ fixed: x }));
  eq(f({ title: "Work", days: ["Mon", "Tue", "Wed", "Thu", "Fri"], time: "08:30", to: "17:00" }), [{ title: "Work", days: WD, time: "08:30", min: 510 }]);
  eq(f({ title: "Night shift", days: "Sat", from: "22:00", to: "06:00" }, { title: "Training", days: ["Tue"], time: "6 pm", minutes: 90 }).map(x => [x.time, x.min]), [["22:00", 480], ["18:00", 90]]);
  eq(f({ title: "No days", time: "08:00" }, { title: "No time", days: ["Mon"] }, { days: ["Mon"], time: "08:00" }, null, 5, nasty(), { title: "All day", days: ["Mon"], time: "08:00", to: "07:00" }), []); eq(p.fixedAi(null), []); eq(p.fixedAi({ fixed: "work" }), []);
  p.addFixed(p.fixedAi({ fixed: [{ title: "Work", days: ["Mon"], time: "09:00", to: "17:00" }] })); const id = p.S.fixed[0].id; p.addFixed(p.fixedAi({ fixed: [{ title: "work ", days: ["Mon", "Tue"], time: "08:00", to: "16:00" }, { title: "Football", days: ["Wed"], time: "19:00", to: "20:30" }] }));
  eq(p.S.fixed.map(x => [x.title, x.days, x.time, x.min]), [["work", [0, 1], "08:00", 480], ["Football", [2], "19:00", 90]]); assert.equal(p.S.fixed[0].id, id);
  p.save(); const q = planner("2027-01-06", { localStorage: p.localStorage, keep: true }); eq(plain(q.S.fixed), plain(p.S.fixed));
});
test("the other ideas go into empty squares and nothing is overwritten", () => {
  const p = planner(), ideas = (...x) => p.ideasAi({ ideas: x }); p.S.areas[0] = { name: "Health", steps: ["Sleep earlier", "", "", "", "", "", "", ""] };
  const l = ideas({ area: "health", ideas: ["sleep earlier!", "swim again"] }, { area: "Money", ideas: ["save for a trip", " ", null, 4, "save for a trip"] }, { area: "Empty", ideas: [] }, null);
  eq(p.newIdeas(l), [{ a: 0, i: 1, area: "health", text: "swim again" }, { a: 1, i: 0, area: "Money", text: "save for a trip" }]); eq(p.S.areas[0].steps.slice(0, 2), ["Sleep earlier", ""], "looking changes nothing");
  assert.equal(p.addIdeas(l), 2); eq([p.S.areas[0].name, p.S.areas[0].steps[1], p.S.areas[1].name, p.S.areas[1].steps[0]], ["Health", "swim again", "Money", "save for a trip"]); assert.equal(p.addIdeas(l), 0, "twice adds nothing");
  const full = planner(); full.S.areas.forEach((a, i) => { a.name = "Area " + (i + 1); a.steps = a.steps.map((_, k) => "Thing " + i + k); }); assert.equal(full.addIdeas(ideas({ area: "Area 1", ideas: ["one more"] }, { area: "New", ideas: ["x"] })), 0);
  eq(p.ideasAi(null), []); eq(p.ideasAi({ ideas: "swim" }), []); assert.equal(p.ideasAi({ ideas: Array(30).fill({ area: "A", ideas: Array(30).fill(0).map((_, i) => "n" + i) }) }).length, 8);
});
test("the example in the skill file is a plan the planner takes whole", () => {
  const p = planner(), skill = readFileSync(new URL("../skill/SKILL.md", import.meta.url), "utf8"), o = p.findJson(skill.slice(skill.indexOf("```json"), skill.indexOf("```", skill.indexOf("```json") + 7) + 3));
  p.addPlans(p.fromAi(o)); p.addFixed(p.fixedAi(o)); p.addIdeas(p.ideasAi(o)); const g = p.mainGoal(); eq([g.title, g.days, g.time, g.min], ["Fill a sketchbook with 50 drawings", [0, 3], "20:15", 25]);
  eq([p.S.fixed.length, p.S.fixed[0].min], [1, 510]); eq(p.squares().map(q => q.text), ["Fill a sketchbook with 50 drawings", "sleep before eleven", "swim again"]);
});
test("a plan turns the vague square into the concrete goal", () => {
  const p = planner(); p.S.areas[0] = { name: "Languages", steps: ["Learn Korean!", "watch films", "", "", "", "", "", ""] }; assert.equal(p.twin(p.fromAi(plan(K))[0]), undefined);
  const [g] = p.addPlans(p.fromAi(plan(K))); assert.equal(p.S.goals.length, 1); eq(p.S.areas[0].steps.slice(0, 3), ["Pass the beginner test", "watch films", ""]); eq([g.status, g.sq, g.area, g.time, g.min, g.days], ["later", "0.0", "Languages", "07:30", 15, WD]);
  assert.equal(p.S.started, true); assert.equal(p.squares()[0].id, g.id); p.addPlans(p.fromAi(plan(K))); assert.equal(p.S.goals.length, 1, "pasting it twice doesn't double it"); assert.equal(p.squares().length, 2);
  p.save(); assert.equal(JSON.parse(p.localStorage.m.get("goal-planner")).started, true, "one save() after it is enough");
});
test("a plan updates the goal it is about", () => {
  const p = planner("2027-01-06"); p.S.areas[2] = { name: "Languages", steps: ["", "learn korean", "", "", "", "", "", ""] }; const g = p.takeSquare(2, 1); Object.assign(g, { why: "My neighbours", steps: [{ t: "Install a flashcard app", done: true }, { t: "Buy a notebook", done: true }, { t: "Find a course", done: false }] });
  p.setPlan(g.id, { days: WD, time: "18:00", min: 30 }); p.setStatus(g.id, "main"); p.place("2027-01-04"); const [x] = p.addPlans(p.fromAi(plan({ ...K, why: "" })));
  assert.equal(x, g); assert.equal(g.status, "main"); assert.equal(g.title, "Pass the beginner test"); assert.equal(g.why, "My neighbours", "an empty field in the plan deletes nothing"); assert.equal(p.S.areas[2].steps[1], "Pass the beginner test"); assert.equal(g.sq, "2.1");
  eq(g.steps, [{ t: "Buy a notebook", done: true }, { t: "Install a flashcard app", done: true }, { t: "Learn the alphabet", done: false }]); eq(p.S.blocks.map(b => b.time + "/" + b.min), Array(3).fill("07:30/15"), "the week moves along");
  p.tickStep(g.id, 2); p.addPlans(p.fromAi(plan(K))); eq(g.steps[2], { t: "Learn the alphabet", done: true, on: "2027-01-06" }, "a ticked step stays ticked"); p.tickStep(g.id, 2);
  p.addPlans(p.fromAi(plan({ from: "Pass the beginner test", title: "Pass the beginner test in October", steps: [] }))); eq([p.S.goals.length, g.title, g.time, g.min, g.days, g.steps.length], [1, "Pass the beginner test in October", "07:30", 15, WD, 3]);
  p.setStatus(g.id, "done"); p.addPlans(p.fromAi(plan({ from: "Pass the beginner test in October", title: "Pass the next test", area: "languages" }))); eq(p.S.goals.map(y => [y.title, y.status]), [["Pass the beginner test in October", "done"], ["Pass the next test", "later"]], "a goal that was reached stays as it is"); eq(p.S.areas[2].steps.slice(0, 2), ["Pass the next test", "Pass the beginner test in October"]);
});
test("two plans from one wish become two goals", () => {
  const p = planner(); p.S.areas[0] = { name: "Languages", steps: ["learn korean", "", "", "", "", "", "", ""] }; const g = p.takeSquare(0, 0);
  const out = p.addPlans(p.fromAi(plan({ ...K, title: "Learn Korean words" }, { ...K, title: "Learn Korean grammar" }, { ...K, title: "learn korean grammar", time: "20:00" })));
  eq(p.S.goals.map(x => x.title), ["Learn Korean words", "learn korean grammar"]); assert.equal(p.S.goals[0], g); eq(out.map(x => x.time), ["07:30", "20:00"]); eq(p.S.areas[0].steps.slice(0, 3), ["Learn Korean words", "learn korean grammar", ""]);
});
test("a plan never writes over anything else in the grid", () => {
  const p = planner(), full = i => ({ name: "Area " + i, steps: Array.from({ length: 8 }, (_, j) => `wish ${i} ${j}`) }); p.S.areas = Array.from({ length: 8 }, (_, i) => full(i)); let before = plain(p.S.areas);
  p.addPlans(p.fromAi(plan({ title: "New goal", area: "Somewhere" }, { title: "Another", area: "Area 3" }))); eq(p.S.areas, before); assert.equal(p.S.goals.length, 2, "the goals are there anyway");
  p.S.areas[7] = { name: "", steps: Array(8).fill("") }; p.S.areas[3].steps[4] = ""; p.addPlans(p.fromAi(plan({ title: "Third", area: "Somewhere" }, { title: "Fourth", area: "area 3!" }, { title: "Fifth" }))); before[7] = { name: "Somewhere", steps: ["Third", ...Array(7).fill("")] }; before[3].steps[4] = "Fourth"; eq(p.S.areas, before); eq(p.S.goals.slice(3).map(g => [g.area, g.sq]), [["Area 3", "3.4"], ["", ""]]);
  const q = planner(); q.S.areas[1] = { name: "", steps: ["read more books", "x", "Read more books.", "", "", "", "", ""] }; q.addPlans(q.fromAi(plan({ from: "read more books", title: "Ten pages before bed", area: "Reading" }))); eq(q.S.areas[1], { name: "Reading", steps: ["Ten pages before bed", "x", "Ten pages before bed", "", "", "", "", ""] }, "the same wish twice, and the area gets its name");
  const r = planner(); r.S.areas[4].name = "Korean"; r.addPlans(r.fromAi(plan({ ...K, from: "korean" }))); eq([r.S.areas[4].steps[0], r.S.areas[0].name, r.S.goals[0].area], ["Pass the beginner test", "", "Korean"], "the wish was a whole area"); eq(r.clean(plain(r.S)), plain(r.S));
});
test("hostile plans stay text", () => {
  const p = planner(), o = p.findJson('{"__proto__":{"hacked":1},"goals":[{"__proto__":{"hacked":1},"title":"<script>x</script>","sq":"0.0","status":"main","id":"a","days":{"toString":1},"steps":[{"t":{"toString":1}},"<b>"],"why":{"toString":1},"minutes":{"valueOf":1,"toString":1}}]}'), [g] = p.addPlans(p.fromAi(o));
  eq([g.status, g.sq, g.days, g.why, g.min, g.steps], ["later", "", [], "", 30, [{ t: "<b>", done: false }]]); assert.notEqual(g.id, "a"); assert.equal(p["({}).hacked"], undefined); assert.equal(p.esc(g.title), "&lt;script&gt;x&lt;/script&gt;"); eq(p.addPlans(null), []); eq(p.addPlans([null, {}, { title: "" }]), []);
});
test("the skill file is a real ZIP file with the same text as SKILL.md", () => {
  const read = f => readFileSync(new URL(f, import.meta.url)), skill = read("../skill/SKILL.md").toString().replace(/\r\n/g, "\n"), ctx = vm.createContext({ TextEncoder }); vm.runInContext(readFileSync(new URL("../src/zip.js", import.meta.url), "utf8"), ctx);
  const zip = Buffer.from(vm.runInContext("zipOf", ctx)([["goal-planner/SKILL.md", skill], ["ä.txt", ""]])), one = Buffer.from(vm.runInContext("zipOf", ctx)([["goal-planner/SKILL.md", skill]]));
  assert.ok(one.equals(read("../skill/goal-planner-skill.zip")), "the file on the website is out of date, run the build"); assert.ok(read("../index.html").includes(skill), "the page holds the whole skill file");
  const end = zip.length - 22; assert.equal(zip.readUInt32LE(end), 0x06054b50); assert.equal(zip.readUInt16LE(end + 10), 2); let at = zip.readUInt32LE(end + 16); assert.equal(at + zip.readUInt32LE(end + 12), end);
  for (const [name, body] of [["goal-planner/SKILL.md", skill], ["ä.txt", ""]]) { // read back like an unzip program does: list first, then the file it points to
    assert.equal(zip.readUInt32LE(at), 0x02014b50); const n = zip.readUInt16LE(at + 28), start = zip.readUInt32LE(at + 42), size = zip.readUInt32LE(at + 24); assert.equal(zip.subarray(at + 46, at + 46 + n).toString(), name); assert.equal(zip.readUInt32LE(start), 0x04034b50);
    const data = zip.subarray(start + 30 + n, start + 30 + n + size); assert.equal(data.toString(), body); assert.equal(zip.readUInt32LE(at + 16), crc32(data)); assert.equal(zip.readUInt32LE(start + 14), crc32(data)); at += 46 + n; }
  assert.equal(planner().aiText(skill).split("\n")[0], "# Goal Planner", "the copied text starts after the file's header");
});
test("aiText() gives the AI the grid and what's fixed", () => {
  const p = planner(); p.S.areas[0] = { name: "Health", steps: ["run a half marathon", "sleep earlier", "", "", "", "", "", ""] }; p.S.areas[1].steps[0] = "read more"; p.S.fixed.push(p.newFixed({ title: "Work", days: WD, time: "09:00", min: 480 }));
  assert.equal(p.aiText("  SKILL \n"), "SKILL\n\n# My situation\n\nToday is 2027-01-06. I am planning 2027.\n\nMy grid:\n- Health: run a half marathon; sleep earlier\n- No name yet: read more\n\nFixed in my week:\n- Work: Mon to Fri, 09:00, 480 minutes\n\nI already have the planner, so please skip step 5. Start with step 1 now and ask me your first question.\n");
  assert.match(planner().aiText("x"), /- still empty[\s\S]*- nothing entered yet/);
  const g = goalIn(p, { title: "Run a half marathon" }); p.setStatus(g.id, "main"); assert.match(p.aiText("x"), /minutes\n\nMy main goal for the next three months: Run a half marathon\n\nI have already chosen it, and I already have the planner\. Please skip steps 1 and 5, start with step 2 for this goal and ask me your first question\.\n$/);
  p.setDates(g.id, { start: "2027-01-11", by: "2027-10-17" }); Object.assign(g, { measure: "Finish without walking", days: [1, 5], time: "18:30", if: "I get home", then: "I put on my shoes" }); assert.match(p.aiText("x"), /My main goal: Run a half marathon\n- What I want to be able to do: Finish without walking\n- From 2027-01-11 to 2027-10-17\n- When: [^\n]*18:30[^\n]*\n- If I get home, then I put on my shoes\.\n\nI have/);
});

/* ---------- files ---------- */
test("the calendar file follows the rules for calendar files", () => {
  const p = planner(), size = l => Buffer.byteLength(l), title = "Übungsstück für Anfänger, größer; schöner \\ 매일 아침 한국어 단어를 외우고 문장을 읽어요 \u{1F427}\u{1F427} und danach noch eine sehr lange Zeile mit Umlauten: äöüßÄÖÜ äöüßÄÖÜ";
  const g = goalIn(p, { title: "Goal, with; signs\\" }), bl = [blockIn(p, { date: "2027-03-28", time: "02:30", min: 45, title }), blockIn(p, { date: "2027-12-31", goal: g.id }), blockIn(p, { date: "2027-01-06", time: "07:30", min: 15, title: "x" })]; bl[2].title = "two\nlines\r\nand\rmore\u0007";
  const t = p.ics(bl), lines = t.split("\r\n"); assert.ok(t.endsWith("END:VCALENDAR\r\n")); assert.ok(!/[^\r]\n|\r[^\n]/.test(t), "every line ends with CR LF"); assert.ok(lines.every(l => size(l) <= 75), "at most 75 bytes"); assert.ok(lines.some(l => size(l) > 72)); assert.ok(!t.includes("\ufffd"));
  const whole = t.replace(/\r\n /g, "").split("\r\n"); assert.ok(whole.includes("SUMMARY:" + title.replace(/\\/g, "\\\\").replace(/,/g, "\\,").replace(/;/g, "\\;"))); assert.ok(whole.includes("SUMMARY:Goal\\, with\\; signs\\\\")); assert.ok(whole.includes("SUMMARY:two\\nlines\\nand\\nmore"));
  assert.ok(whole.includes("DTSTART:20270328T023000"), "no time zone, no Z"); assert.ok(whole.includes("DURATION:PT45M")); assert.ok(whole.includes("DTSTART;VALUE=DATE:20271231")); assert.ok(whole.includes("DTEND;VALUE=DATE:20280101")); assert.equal(whole.filter(l => /^DTSTAMP:\d{8}T\d{6}Z$/.test(l)).length, 3);
  for (const k of ["BEGIN:VCALENDAR", "VERSION:2.0", "END:VCALENDAR"]) assert.equal(whole.filter(l => l === k).length, 1); assert.equal(whole.filter(l => l === "BEGIN:VEVENT").length, 3); assert.equal(new Set(whole.filter(l => l.startsWith("UID:"))).size, 3);
  const n = p.ics(bl, true); assert.equal(n.split("SUMMARY:Focus time\r\n").length, 4); assert.ok(!/Goal\\|lines|한국어/.test(n)); for (let i = 60; i < 90; i++) for (const c of ["a", "ü", "한", "\u{1F427}"]) { const l = "x".repeat(i - 50) + c.repeat(50); assert.equal(p.fold(l).replace(/\r\n /g, ""), l); assert.ok(p.fold(l).split("\r\n").every(y => size(y) <= 75)); }
});
test("the calendar file can remind people, if they want it to", () => {
  const p = planner("2027-01-06"), at = (date, time, o = {}) => blockIn(p, { date, time, min: 15, title: "Flashcards, please", ...o }), bl = [at("2027-01-05", "07:30"), at("2027-01-06", "07:30", { done: true }), at("2027-01-06", "19:00"), at("2027-01-07", ""), at("2027-01-08", "07:30")], alarms = (...a) => p.ics(bl, ...a).split("BEGIN:VEVENT").slice(1).map(e => (/BEGIN:VALARM\r\nACTION:DISPLAY\r\nDESCRIPTION:(.*)\r\nTRIGGER:(.*)\r\nEND:VALARM\r\nEND:VEVENT/.exec(e) || []).slice(1).join(" "));
  assert.ok(!p.ics(bl).includes("VALARM"), "none unless asked for"); assert.ok(!p.ics(bl, false, NaN).includes("VALARM")); assert.deepEqual(alarms(false, 10), ["", "", "Flashcards\\, please -PT10M", "", "Flashcards\\, please -PT10M"], "only what is still to come and has a time"); assert.deepEqual(alarms(true, 0)[2], "Focus time PT0M", "when it starts, and without the title");
});
const full = () => { const p = planner("2027-01-06"), g = goalIn(p, { title: "Learn Korean 한국어", days: WD, time: "07:30", steps: ["a"] }); p.S.areas[0].steps[0] = "learn korean"; p.setStatus(g.id, "main"); p.place("2027-01-04"); p.S.reviews["2027-01-04"] = { well: "ü", dropped: "", change: "" }; p.S.started = true; return p; };
const fails = (promise, why) => assert.rejects(promise, e => { assert.equal(e.message, why); return true; });
test("a backup without a password comes back the same", async () => {
  const p = full(), o = await p.makeBackup(), text = JSON.stringify(o); eq([o.app, o.kind, o.v, o.made, "locked" in o], ["goal-planner", "backup", 1, "2027-01-06", false]); p.S.goals[0].title = "changed later"; assert.equal(o.state.goals[0].title, "Learn Korean 한국어", "the backup is a copy");
  const q = planner("2027-02-01"), s = plain(await q.openBackup(JSON.parse(text))); assert.equal(s.saved, "2027-01-06"); assert.equal(s.started, true); assert.deepEqual(s, { ...plain(o.state), saved: "2027-01-06" });
});
test("a backup with a password can only be opened with it", async () => {
  const p = full(), o = JSON.parse(JSON.stringify(await p.makeBackup("geheim ü 비밀"))), text = JSON.stringify(o); assert.ok(!("state" in o)); assert.ok(!/Korean|한국어|goals/.test(text)); assert.ok(o.locked.it >= 600000);
  const s = plain(await p.openBackup(o, "geheim u\u0308 비밀".normalize("NFD"))); assert.deepEqual(s, { ...plain(p.S), saved: "2027-01-06" }, "also when another device writes the ü differently");
  await fails(p.openBackup(o), "needs-password"); await fails(p.openBackup(o, ""), "needs-password"); await fails(p.openBackup(o, "wrong"), "wrong-password");
  for (const bad of [{ salt: "" }, { iv: null }, { data: "%%%" }, { data: undefined }, { it: 1e12 }, { it: -1 }, { it: nasty() }]) await fails(p.openBackup({ ...o, locked: { ...o.locked, ...bad } }, "geheim ü 비밀"), "damaged"); await fails(p.openBackup({ ...o, locked: "x" }, "x"), "damaged");
  const junk = { ...o, locked: { ...await p.lock("not a plan", "x") } }; await fails(p.openBackup(junk, "x"), "damaged"); await fails(planner("2027-01-06", { crypto: null }).openBackup(o, "geheim ü 비밀"), "no-crypto"); assert.equal(await p.unlock(await p.lock("ä한", "pw"), "pw"), "ä한");
});
test("other files are refused", async () => {
  const p = planner(); for (const x of [null, undefined, 5, "x", [], {}, { app: "other", kind: "backup" }, { app: "goal-planner", kind: "ai-plan", goals: [] }]) await fails(p.openBackup(x), "not-ours"); for (const state of [undefined, null, "x", [], {}, { goals: "x" }]) await fails(p.openBackup({ app: "goal-planner", kind: "backup", state }), "damaged");
  const s = await p.openBackup({ app: "goal-planner", kind: "backup", made: "<b>", state: everywhere("<img>") }); assert.equal(s.saved, ""); assert.equal(s.areas.length, 8);
});

test("the app blocker gets every open goal and idea, but no reasons", () => {
  const p = planner(); assert.equal(p.handover(), null);
  p.S.areas[2].name = "Health"; p.S.areas[2].steps[0] = "Run 10 km"; p.S.areas[2].steps[1] = "Sleep by 11"; p.S.areas[2].steps[5] = "Old wish"; p.S.areas[4].steps[3] = "Call a friend";
  goalIn(p, { title: "Drive less", status: "later", area: "Home" }); goalIn(p, { title: "Old wish", status: "done", sq: "2.5" }); goalIn(p, { title: "Run 10 km", status: "side", area: "Health", sq: "2.0", steps: [{ t: "Shoes" }], if: "secret" });
  goalIn(p, { title: "Learn Korean", status: "main", why: "secret reason", then: "open the book", steps: [{ t: "Buy the book", done: true }, { t: "Ten words" }, { t: "Ten words" }, { t: "a".repeat(200) }] });
  const h = p.handover(), l = ["open the book", "Ten words", "a".repeat(80)], ids = p.S.goals.map(g => g.id);
  eq(h, { app: "goal-planner", kind: "goal", v: 1, title: "Learn Korean", lines: l, goals: [{ i: ids[3], t: "Learn Korean", a: "", l, m: 1 }, { i: "2.0", t: "Run 10 km", a: "Health", l: ["Shoes"] }, { i: ids[0], t: "Drive less", a: "Home", l: [] }, { i: "2.1", t: "Sleep by 11", a: "Health", l: [] }, { i: "4.3", t: "Call a friend", a: "", l: [] }], w: { f: [], b: [] } });
  assert.ok(!JSON.stringify(h).match(/secret|Old wish/)); p.S.goals.pop(); eq([p.handover().title, p.handover().lines, p.handover().goals.length], ["", [], 4]);
});

test("the app blocker gets the plan of this week and the next", () => {
  const p = planner("2027-01-14"); // a Thursday
  p.S.fixed.push(p.newFixed({ title: "Work", days: [0, 1, 2, 3, 4], time: "09:00", min: 480 }), p.newFixed({ title: "No days", days: [] }));
  const g = goalIn(p, { title: "Learn Korean", status: "main", sq: "0.1", days: [1, 4], time: "07:30", min: 25, why: "secret", since: "2027-01-01" }), id = p.S.goals[0].id;
  const put = o => p.S.blocks.push(p.newBlock(o)); put({ date: "2027-01-12", time: "08:00", min: 25, goal: id, done: true }); put({ date: "2027-01-10", time: "08:00", goal: id }); put({ date: "2027-01-25", time: "08:00", goal: id }); put({ date: "2027-01-24", time: "", min: 45, title: "Dinner" });
  const w = p.handover().w, B = p.S.blocks;
  eq(w.f, [{ i: p.S.fixed[0].id, t: "Work", d: "12345", h: "09:00", n: 480 }]);
  eq(w.b, [{ i: B[0].id, g: "0.1", t: "Learn Korean", d: "2027-01-12", h: "08:00", n: 25, x: 1 }, ...["15", "19", "22"].map(d => ({ i: "", g: "0.1", t: "Learn Korean", d: `2027-01-${d}`, h: "07:30", n: 25 })), { i: B[3].id, t: "Dinner", d: "2027-01-24", h: "", p: 2, n: 45 }]);
  assert.ok(!JSON.stringify(w).includes("secret"));
});

/* ---------- all together ---------- */
test("a year of random use never breaks the rules", () => {
  for (const seed of [1, 2, 3, 4]) {
    const p = planner("2026-12-20"), r = random(seed), pick = a => a[Math.floor(r() * a.length)], n = k => Math.floor(r() * k); p.S.sun = seed % 2 === 0; let today = "2026-12-20", ticked = 0;
    const g = () => (pick(p.S.goals) || {}).id, near = () => p.add(today, n(21) - 7), ws = () => p.weekStart(p.add(today, n(3) * 7 - 7));
    const acts = [() => { today = p.add(today, n(9)); day(p, today); }, () => { p.S.areas[n(8)].steps[n(8)] = pick(["learn korean", "Learn Korean words", "run", "read more books", "", "cook"]); }, () => { const a = n(8), i = n(9) - 1; p.leaveSquare(a, i); }, () => { p.takeSquare(n(8), n(9) - 1); }, () => p.setStatus(g(), pick(["main", "main", "side", "later", "paused", "done"])), () => p.again(g(), pick([undefined, p.add(today, n(300) - 20)])), () => p.setDates(g(), pick([{ start: p.add(today, n(200) - 60) }, { by: p.add(today, n(300) - 30) }, { start: p.add(today, n(60)), by: p.add(today, n(300)) }, { start: "", by: "" }])),
      () => { const can = p.canPlace(ws()), w = ws(), c = p.canPlace(w); assert.equal(p.place(w), c); assert.equal(p.canPlace(w), 0); return can; }, () => p.put(g(), near(), n(4)), () => { const w = ws(), c = p.ideasFor(w).length; assert.equal(p.takeIdeas(w).length, c); assert.equal(p.ideasFor(w).length, 0); }, () => p.takeOut((pick(p.S.blocks.filter(x => !x.done)) || {}).id), () => p.setPlan(g(), { time: pick(["07:30", "19:00", "", "x"]), min: pick([10, 30, "45"]), days: Array.from({ length: n(5) }, () => n(7)) }), () => p.copyWeek(ws()), () => { const b = pick(p.S.blocks); if (b) p.move(b.id, { date: near(), time: pick(["08:00", ""]), min: 20 }); },
      () => { const b = pick(p.S.blocks.filter(x => !x.done && x.date <= today)); if (b) { p.move(b.id, { done: true }); ticked++; } }, () => { const b = pick(p.S.blocks.filter(x => !x.done && x.date > today)); if (b) { const own = b.date; p.tick(b.id); assert.deepEqual([b.date, b.was], [today, own]); if (r() < 0.4) { p.tick(b.id); assert.deepEqual([b.date, b.was, b.done], [own, "", false]); } else ticked++; } }, () => { p.addStep(g(), pick(["Buy a notebook", "Call the club"])); p.tickStep(g(), n(4)); }, () => { p.review(ws(), { closer: pick(["yes", "bit", "no"]), ...(r() < 0.5 ? { on: today } : {}) }); }, () => { p.addPlans(p.fromAi(plan({ ...K, title: pick(["Learn Korean every day", "Run a half marathon", "Read ten pages"]), from: pick(["", "learn korean", "run"]) }))); }, () => { if (r() < 0.15) p.removeGoal(g()); }, () => { p.S.reviews[p.weekKey(ws())] = { well: "x", dropped: "", change: "" }; }];
    for (let i = 0; i < 700; i++) {
      pick(acts)(); const S = p.S, m = plain(S.mains), main = p.mainGoal(), where = `seed ${seed}, step ${i}, ${today}`;
      assert.ok(S.goals.filter(x => x.status === "main").length <= 1, where); assert.equal(S.blocks.filter(b => b.done).length, ticked, "what was ticked never disappears, " + where);
      m.forEach((e, j) => { assert.ok(e.from <= e.to, where); if (j) assert.ok(m[j - 1].to <= e.from, where); }); if (main) { const e = m[m.length - 1]; assert.deepEqual([e.goal, e.to], [main.id, main.until], where); assert.ok(main.since <= main.until && main.since <= e.from && !main.start && (!main.by || main.by >= main.until), where); } else if (m.length) assert.ok(m[m.length - 1].to <= today, where);
      const sq = S.goals.map(x => x.sq).filter(Boolean); assert.equal(new Set(sq).size, sq.length, where); if (i % 10 === 0) { assert.deepEqual(plain(p.clean(plain(S))), plain(S), "a saved plan comes back the same, " + where); p.dayItems(near()); p.ahead().items.forEach(b => assert.ok(!b.done && b.date > today, where)); p.quarters(); p.totals(p.add(today, -90), today); const due = p.reviewDue(); assert.ok(due === "" || p.weekStart(due) === due); p.squares().forEach(q => assert.ok(!q.id || p.goal(q.id))); }
    }
    assert.ok(p.yearWeeks().length >= 53); assert.ok(ticked > 5);
  }
});
