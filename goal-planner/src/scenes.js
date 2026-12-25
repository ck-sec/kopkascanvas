/* What the penguin does. Every scene is the penguin plus the things he uses, and one function that draws it for a time:

     const s = Scene(host, "fish", { size: 260 });   // size = his height in px
     s.draw(t, { pull: .4, colour: "#ffce00" });     // t in seconds, the second part says how far the action is

   A picture depends on nothing but these two, so the same call always gives the same picture. That way it can be rendered frame by frame.

     wave                               he stands there and waves
     fish    pull 0..1, colour, bucket  sits at a hole in the ice; pull lifts a fish out and drops it into the bucket (a list of colours)
     flag    plant 0..1, label          rams the red flag into the snow
     read    page 0..1                  reads a book
     scope                              looks into the distance through a spyglass
     clock   at "07:30"                 stands next to a big clock
     mug                                coffee
     stack   blocks [colours], push 0..1  stacks ice blocks; push slides the last one of the list into its place
     knit    rows [colours]             sits and knits, the rows hang down from the needles, the newest at the needles
     trophy  up 0..1                    stands on the podium and lifts the trophy
     slip    k 0..1                     runs, slips, sits there, gets up again
     sleep                              lies on his belly with a nightcap
     juggle  n, drop 0..1               juggles n ice blocks; drop lets them all fall
     robot   ask 0..1, write 0..1       a small robot asks, he thinks and writes it down himself
     skill   give 0..1                  hands the skill file to the small robot, then it starts to ask
     draw                               lies on his belly, a pencil in his beak, and fills in a sheet of paper
     phone, chest                       holds up his phone, sits on a locked chest */
const Scene = (() => {
  const { sin, cos, PI, min, max, abs, floor } = Math, TAU = 2 * PI, clamp = (v, a = 0, b = 1) => min(b, max(a, v)), mix = (a, b, w) => a + (b - a) * w;
  const soft = u => { u = clamp(u); return u * u * (3 - 2 * u); }, part = (u, a, b) => clamp((u - a) / (b - a)), out = u => 1 - (1 - clamp(u)) ** 3, back = u => { u = clamp(u) - 1; return 1 + 2.7 * u * u * u + 1.7 * u * u; }, arc = u => 4 * u * (1 - u);
  const rnd = i => { const v = abs(sin(i * 12.9898 + 4.1) * 43758.5453); return v - floor(v); };
  /* He blinks every few seconds, never in step with anything else. */
  const lids = (t, o = 0) => { const u = (t + o) % 3.7; return u < .16 ? sin(u / .16 * PI) : 0; };
  const tilt = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / PI;
  const LINES = "http://www.w3.org/2000/svg", path = (to, stroke, w) => { const n = document.createElementNS(LINES, "path"); n.setAttribute("fill", "none"); n.setAttribute("stroke", stroke); n.setAttribute("stroke-width", w); n.setAttribute("stroke-linecap", "round"); n.setAttribute("class", "hand"); to.appendChild(n); return n; };

  const S = {
    wave: pen => (t, { hello = 1 } = {}) => pen.draw({ wave: hello, phase: t * 1.15, blink: lids(t), talk: hello * .55 * (sin(t * 5) > .2 ? 1 : .25), t, wind: .12 }),

    fish: pen => {
      Ice.put(pen.back, "stool").at(-4, 6, 0, 1.12, .9);
      const hole = Ice.put(pen.back, "hole").at(430, 6), rings = hole.sub("rings"), bucket = Ice.put(pen.front, "bucket").at(-262, 8, 0, 1.12), inB = Ice.wrap(document.createElementNS(LINES, "g")); pen.front.insertBefore(inB, bucket);
      const rod = Ice.put(pen.front, "rod"), cord = path(pen.front, "#14284b", 4), bob = Ice.put(pen.front, "bobber"), wet = Ice.put(pen.front, "splash"); let fish = null, was = "", had = "";
      return (t, { pull = 0, colour = "#ffce00", bucket: full = [], bite = 0 } = {}) => {
        const k = clamp(pull), up = out(part(k, 0, .34)), fly = part(k, .3, .86), end = soft(part(k, .84, 1)), lift = up * (1 - end);
        pen.draw({ perch: 1, hold: 1, aim: { ra: 6 - 40 * lift + 2 * sin(t * 1.6), br: -4 * lift, hr: 3 - 7 * lift }, look: [mix(.5, -.6, soft(fly) * (1 - end)), mix(.45, -.4, lift)], blink: lids(t), joy: fly > .2 && end < .9 ? 1 : 0, talk: lift * .7, t, wind: .1 + .3 * lift });
        const h = pen.right, a = -58 * lift + 2 * sin(t * 1.6), r = a * PI / 180; rod.at(h[0] - 14 * cos(r) - 4, h[1] + 22, a, 1.02); const tip = [h[0] - 14 * cos(r) - 4 + 1.02 * (250 * cos(r) + 236 * sin(r)), h[1] + 22 + 1.02 * (250 * sin(r) - 236 * cos(r))];
        const rest = [430, -8 + 5 * sin(t * 2.3) + 16 * bite * abs(sin(t * 16))], away = [mix(rest[0], tip[0] + 20, up), mix(rest[1], tip[1] + 210, up)], q = lift > .01 ? away : rest;
        bob.at(q[0], q[1], 6 * sin(t * 2.1)); cord.setAttribute("d", `M${tip[0].toFixed(1)} ${tip[1].toFixed(1)}Q${((tip[0] + q[0]) / 2 + 16 * (1 - lift)).toFixed(1)} ${((tip[1] + q[1]) / 2 + 30 * (1 - lift)).toFixed(1)} ${q[0].toFixed(1)} ${(q[1] - 34).toFixed(1)}`);
        rings.setAttribute("transform", `scale(${(1 + .12 * sin(t * 2.3)).toFixed(3)} 1)`); wet.show(k > .02 && k < .32).at(430, -10 - 120 * arc(part(k, .02, .32)), 0, .7 + k);
        if (was !== colour) { was = colour; if (fish) fish.remove(); fish = Ice.put(pen.front, "fish", colour); pen.front.insertBefore(fish, bucket); }
        const f0 = [q[0], q[1] + 60], f1 = [-262, -120], u = soft(fly); fish.show(k > .03 && k < .97).at(mix(f0[0], f1[0], u), mix(f0[1], f1[1], u) - 330 * arc(u) * (fly > 0 ? 1 : 0), mix(-84, -250, u) + 9 * sin(t * 26) * (1 - u), .92);
        const list = full.slice(-6).join(); if (had !== list) { had = list; inB.innerHTML = ""; full.slice(-6).forEach((c, i) => Ice.put(inB, "fish", c).at(-262 + [-34, 30, -4, -46, 44, 12][i], -146 - (i > 2 ? 26 : 0), [98, 78, 90, 112, 64, 84][i], .82)); }
       
      };
    },

    flag: pen => {
      const mound = Ice.put(pen.back, "heap").at(250, 14, 0, 1.55, 1.1), flag = Ice.put(pen.front, "flag"), cloth = flag.sub("cloth"), name = document.createElementNS(LINES, "text"), snow = Ice.put(pen.front, "splash"); Object.entries({ x: 88, y: -178, "text-anchor": "middle", fill: "#fff", "font-family": "Display, Title, sans-serif", "font-size": 26 }).forEach(([k, v]) => name.setAttribute(k, v)); cloth.appendChild(name); let was;
      return (t, { plant = 0, label = "" } = {}) => {
        const k = clamp(plant), up = soft(part(k, 0, .4)), down = part(k, .5, .62), hit = part(k, .62, 1), high = up * (1 - down ** 2), after = soft(part(k, .7, 1));
        pen.draw({ hold: 1, hop: 0, joy: after > .5 ? 1 : 0, talk: after * .6, aim: { by: -70 * sin(PI * part(k, .3, .62)), ra: mix(mix(4, -58, high), -30, after), br: -5 * high + 6 * down * (1 - hit), la: 110 * after }, look: [.6, -.5 * high], blink: k ? 0 : lids(t), t, wind: .25 + .4 * high });
        const x = mix(pen.right[0] - 8, 262, k > .5 ? 1 : 0), y = k > .5 ? mix(pen.right[1] + 60, 20, down) : pen.right[1] + 60; flag.at(k > .5 ? mix(pen.right[0] - 8, 268, down) : x, y, mix(8, 2 + 3 * sin(hit * 18) * (1 - hit), down), 1.95);
        cloth.setAttribute("transform", `skewY(${(3 * sin(t * 3.1)).toFixed(2)}) scale(${(1 + .025 * sin(t * 3.1 + 1)).toFixed(3)} 1)`); snow.show(hit > 0 && hit < .6).at(262, -20 - 60 * arc(part(hit, 0, .6)), 0, 1.2 + hit); mound.at(262, 16, 0, 1.55, 1.1 - .12 * sin(hit * PI));
        if (was !== label) { was = label; name.textContent = label; name.setAttribute("font-size", Math.min(27, 208 / max(5, label.length)).toFixed(1)); }
      };
    },

    read: pen => {
      Ice.put(pen.back, "stool").at(-4, 6, 0, 1.12, .9); const book = Ice.put(pen.held, "cover");
      return (t, { page = 0 } = {}) => {
        const u = t % 5.2 / 5.2, scan = (u * 4 % 1) * 1.1 - .5;
        pen.draw({ perch: 1, read: 1, look: [mix(.2, .75, scan + .5), .95], blink: lids(t, 1), t, wind: 0, aim: { hr: 3 + 1.5 * sin(t * .8), la: 5 * sin(PI * clamp(page)), by: 0 } });
        book.at((pen.left[0] + pen.right[0]) / 2 + 26, (pen.left[1] + pen.right[1]) / 2 - 24 + 2 * sin(t * 1.7), -3, 1.12);
      };
    },

    scope: pen => { Ice.put(pen.back, "block").at(-20, 14, 0, 1.6, .55); const tube = Ice.put(pen.over, "scope");
      return t => { const s = sin(t * .7); pen.draw({ scope: 1, move: [0, -70], aim: { br: s * 2, hr: -3 + s * 3, ra: 4 * s }, look: [.6, 0], blink: 0, t, wind: .6 }); tube.at(pen.right[0] - 96, pen.right[1] - 44, s * 5 - 2, 1.12); }; },

    clock: pen => { const c = Ice.put(pen.front, "clock"), h = c.sub("hour"), m = c.sub("minute");
      return (t, { at = "07:30", ring = 0 } = {}) => { const [a, b] = at.split(":").map(Number); pen.draw({ hold: 1, aim: { ra: 26 + 3 * sin(t * 1.4) - 24 * ring, rb: -8, br: 2 }, look: [.9, .35], blink: lids(t), joy: ring > .5 ? 1 : 0, t, wind: .1 });
        c.at(372, -196 - 14 * abs(sin(t * 20)) * ring, 5 * sin(t * 34) * ring, 1.9); h.setAttribute("transform", `rotate(${(a % 12) * 30 + b / 2})`); m.setAttribute("transform", `rotate(${b * 6})`); }; },

    mug: pen => { const cup = Ice.put(pen.front, "mug"), steam = cup.sub("steam");
      return (t, { sip = (sin(t * .55 - 1.2) > .78 ? soft((sin(t * .55 - 1.2) - .78) / .16) : 0) } = {}) => { pen.draw({ hold: 1, aim: { ra: 14 - 26 * sip, rb: -26 * sip, hr: -5 * sip, br: -3 * sip }, look: [.5, .5 - .5 * sip], blink: max(lids(t), sip > .6 ? 1 : 0), t, wind: .08 });
        cup.at(pen.right[0] + 6 - 50 * sip, pen.right[1] + 34 - 6 * sip, -12 * sip, 1.22); steam.setAttribute("transform", `translate(0 ${(-6 * (t * .8 % 1)).toFixed(1)}) skewX(${(7 * sin(t * 1.9)).toFixed(1)})`); steam.setAttribute("opacity", (.95 - .5 * (t * .8 % 1)).toFixed(2)); }; },

    stack: pen => {
      const wall = Ice.wrap(document.createElementNS(LINES, "g")); pen.back.appendChild(wall); let had = "", nodes = [];
      const place = i => { const per = [4, 3, 2, 1], r = i < 4 ? 0 : i < 7 ? 1 : i < 9 ? 2 : 3, c = per[r] - 1 - (i - [0, 4, 7, 9][r]); return [292 + (c + (4 - per[r]) / 2) * 112, 8 - r * 94]; };
      return (t, { blocks = [], push = 1 } = {}) => {
        const list = blocks.slice(0, 10), key = list.join(); if (had !== key) { had = key; wall.innerHTML = ""; nodes = list.map(c => Ice.put(wall, "cube", c === "ice" ? undefined : c)); }
        const n = list.length, k = clamp(push), go = part(k, 0, .7), to = n ? place(n - 1) : [0, 0], work = k < 1 && n ? 1 : 0, lean = work * sin(PI * clamp(k * 1.15)), x0 = 190;
        nodes.forEach((b, i) => { const q = place(i); if (i < n - 1 || !work) b.at(q[0], q[1] + (i === n - 1 && k >= 1 ? 0 : 0)); else b.at(mix(x0, q[0], soft(go)), q[1] - 40 * arc(part(k, .1, .9)) * (to[1] < 0 ? 2 : .2), 6 * sin(k * 14) * (1 - k)); });
        pen.draw({ push: max(.0, lean), hold: work ? 0 : .5, joy: work && k > .75 ? 1 : 0, look: [.8, work ? .3 : -.2], blink: lids(t), aim: { bx: 0, la: work ? 0 : -6 + 4 * sin(t * 1.5) }, t, wind: .1 + .4 * lean });
      };
    },

    knit: pen => {
      Ice.put(pen.back, "stool").at(-4, 6, 0, 1.12, .9); const bask = Ice.put(pen.back, "basket").at(-300, 12, 0, 1), balls = Ice.wrap(document.createElementNS(LINES, "g")); pen.back.insertBefore(balls, bask); ["#319156", "#ffce00", "#ff6ea3", "#4d92df"].forEach((c, i) => Ice.put(balls, "yarn", c).at(-368 + i * 45, -78 - (i % 2) * 22, i * 30, .92));
      const strip = Ice.wrap(document.createElementNS(LINES, "g")); strip.setAttribute("class", "hand"); pen.front.appendChild(strip); const pins = Ice.put(pen.front, "needles"), a = pins.sub("needleA"), b = pins.sub("needleB"); let had = "";
      return (t, { rows = [], pace = 1 } = {}) => {
        const s = sin(t * 7 * pace), c = cos(t * 7 * pace);
        pen.draw({ perch: 1, knit: 1, aim: { la: 5 * s, ra: -8 + 5 * c, rb: 6 }, look: [.55, .95], blink: lids(t, 2), t, wind: 0 }); const m = [(pen.left[0] + pen.right[0]) / 2 + 16, (pen.left[1] + pen.right[1]) / 2 - 8]; pins.at(m[0], m[1], -2, 1.24); a.setAttribute("transform", `rotate(${(5 * s).toFixed(1)})`); b.setAttribute("transform", `rotate(${(5 * c).toFixed(1)})`);
        const list = (rows.length ? rows : ["#e5232a"]).slice(-26), key = list.join(); if (had !== key) { had = key; strip.innerHTML = Ice.knitted(-64, 0, 128, list.length, [...list].reverse(), 17, 6) + `<path d="${Array.from({ length: 7 }, (_, i) => `M${-58 + i * 19.4} ${list.length * 17}v20`).join("")}" stroke="${list[0]}" stroke-width="7" stroke-linecap="round" fill="none"/>`; }
        strip.at(m[0] - 2, m[1] + 6, 1.2 * sin(t * 1.6));
      };
    },

    trophy: pen => {
      const pod = Ice.put(pen.back, "podium").at(-30, 8, 0, 1.25), cup = Ice.put(pen.front, "trophy"), bits = Ice.wrap(document.createElementNS(LINES, "g")); pen.back.insertBefore(bits, pod); const C = ["#4d92df", "#319156", "#fe7400", "#ffce00", "#ffffff", "#ff6ea3", "#2d4bd7"], P = Array.from({ length: 26 }, (_, i) => { const n = Ice.wrap(document.createElementNS(LINES, "g")); if (i % 3) { n.innerHTML = `<rect x="-11" y="-7" width="22" height="14" rx="4" fill="${C[i % 7]}"/>`; } else { n.innerHTML = Ice.flake(20, 5, i % 2); n.style.color = "#fff"; } bits.appendChild(n); return n; });
      return (t, { up = 1, party = up } = {}) => {
        const k = back(up), b = sin(t * 3.2); pen.draw({ hold: 1 - .85 * clamp(up), lift: clamp(up), joy: clamp(up * 1.4), talk: clamp(up) * (.6 + .4 * sin(t * 6)), move: [0, -206], aim: { by: 6 * b * up, br: 1.5 * b, la: 6 * b }, blink: 0, t, wind: .3 });
        cup.at(pen.right[0] + 18, pen.right[1] - 8, 4 + 4 * b * up, mix(.9, 1.08, k));
        P.forEach((n, i) => { const u = (t * (.16 + .1 * rnd(i)) + rnd(i + 40)) % 1; n.show(party > .3).at(-470 + 960 * rnd(i + 9) + 26 * sin(t * 2 + i), -1130 + 1130 * u, t * (90 + 160 * rnd(i + 3)) * (i % 2 ? 1 : -1), 1, i % 3 ? .35 + .65 * abs(sin(t * 4 + i)) : 1); });
      };
    },

    slip: pen => {
      Ice.put(pen.back, "crack").at(60, 12, 0, 1.6); const stars = [0, 1, 2].map(i => { const n = Ice.wrap(document.createElementNS(LINES, "g")); n.innerHTML = Ice.star(0, 0, 26, "#ffce00"); pen.front.appendChild(n); return n; });
      return (t, { k = 0 } = {}) => { // 0 to .3 runs, .3 to .45 slips, to .72 sits there, then gets up and goes on
        k = clamp(k); const run = 1 - part(k, .26, .34), fall = part(k, .28, .4) * (1 - part(k, .44, .52)), down = part(k, .42, .5) * (1 - soft(part(k, .74, .92))), up = part(k, .9, 1), x = k < .34 ? mix(-300, 10, k / .34) : k < .46 ? mix(10, 70, part(k, .34, .46)) : 70;
        pen.draw({ run, phase: x / 837 + 1, fall, down, wave: 0, blink: down * (k < .6 ? 1 : lids(t)), talk: fall, joy: up, move: [x, -70 * sin(PI * part(k, .3, .46))], look: [mix(.4, 0, down), .3 * down], t, wind: .9 * run + .7 * fall });
        stars.forEach((n, i) => { const a = t * 4 + i * TAU / 3; n.show(down > .6 && k < .72).at(x + 6 + 120 * cos(a), -560 + 26 * sin(a), 0, .7 + .2 * sin(a)); });
      };
    },

    sleep: pen => { const cap = Ice.put(pen.front, "cap"), z = Ice.put(pen.front, "zzz"), zs = [0, 1, 2].map(i => z.sub("z" + i));
      return t => { const b = sin(t * 1.25); pen.draw({ slide: 1, blink: 1, squash: 1 + .012 * b, t, wind: 0, aim: { hr: 3 + 1.2 * b } }); cap.at(112, -404 - 3 * b, 9 + b, 1.06); z.at(300, -500); zs.forEach((n, i) => { const u = (t * .32 + i * .33) % 1; n.setAttribute("transform", `translate(${(8 * sin(t + i)).toFixed(1)} ${(-46 * u).toFixed(1)})`); n.setAttribute("opacity", (sin(PI * u)).toFixed(2)); }); }; },

    juggle: pen => {
      const C = ["#4d92df", "#319156", "#fe7400", "#ffce00", "#ff6ea3", "#ffffff", "#2d4bd7", "#8dbdf3"], B = C.map(c => Ice.put(pen.front, "cube", c)), puff = Ice.put(pen.front, "splash");
      return (t, { n = 6, drop = 0 } = {}) => {
        const d = clamp(drop), s = sin(t * 6.4), calm = 1 - soft(part(d, 0, .25)); pen.draw({ lift: calm, down: 0, fall: 0, aim: { la: 14 * s * calm, ra: 14 * s * calm, br: 3 * sin(t * 3.2) * calm, by: -10 * abs(s) * calm, hr: 9 * d }, look: [.6 * sin(t * 3.2) * calm, mix(-.9, .8, d)], blink: d > .5 ? max(lids(t), d > .9 ? .35 : 0) : 0, talk: calm * .5 + (d > 0 && d < .6 ? .8 : 0), t, wind: .2 * calm });
        B.forEach((b, i) => { if (i >= n) return b.show(0); const a = (t * .62 + i / n) % 1, x = 330 * cos(PI * a) + 40, y = -470 - 520 * sin(PI * a), fx = [-330, -205, 265, 390, -80, 160, -430, 480][i], fy = 8 - (i > 3 && i < 6 ? 0 : 0), q = part(d, .04 * i, .34 + .06 * i), fall = q * q; b.show(1).at(mix(x, fx, soft(q)), mix(y, fy, fall) - 34 * abs(sin(part(d, .34 + .06 * i, .6 + .06 * i) * PI)), mix(a * 260, [-14, 9, -7, 16, 4, -11, 8, -5][i], soft(q)), .92); }); puff.show(d > .36 && d < .6).at(40, -14 - 40 * d, 0, 2);
      };
    },

    robot: pen => {
      const bot = Ice.put(pen.back, "robot").at(500, 10, 0, 1.55), eyes = bot.sub("eyes"), lamp = bot.sub("lamp"), talk = Ice.put(pen.back, "bubble"), pad = Ice.put(pen.held, "book"), pen2 = path(pen.front, "#ffce00", 17), nib = path(pen.front, "#14284b", 17);
      return (t, { ask = 1, write = 1 } = {}) => {
        const w = clamp(write), s = sin(t * 11) * w; pen.draw({ read: 1, think: 0, look: [mix(.9, .45, w), mix(-.3, .9, w)], blink: lids(t), aim: { hr: mix(-6, 4, w), ra: -58 + 5 * s, rb: 30, rx: 8, ry: -4 }, t, wind: 0 });
        pad.at(pen.left[0] + 58, pen.left[1] + 14, 4, .95); const h = pen.right, tip = [h[0] - 66 + 6 * s, h[1] + 66 + 3 * cos(t * 11) * w]; pen2.setAttribute("d", `M${h[0] + 14} ${h[1] - 40}L${tip[0] + 14} ${tip[1] - 14}`); nib.setAttribute("d", `M${tip[0] + 8} ${tip[1] - 8}L${tip[0]} ${tip[1]}`);
        const k = back(ask); talk.show(ask > .02).at(330, -470 + 5 * sin(t * 1.8), 0, 1.42 * k, 1.42 * k); eyes.setAttribute("transform", `translate(${(-8 * w).toFixed(1)} ${(3 * sin(t * 2)).toFixed(1)}) scale(1 ${(1 - .9 * lids(t, 1.3)).toFixed(2)})`); eyes.setAttribute("transform-origin", "0 -150"); lamp.setAttribute("opacity", ask > .5 ? (.55 + .45 * sin(t * 6)).toFixed(2) : 1); bot.at(500, 10 - 4 * abs(sin(t * 2.4)), 0, 1.55);
      };
    },

    skill: pen => {
      const bot = Ice.put(pen.back, "robot"), eyes = bot.sub("eyes"), lamp = bot.sub("lamp"), talk = Ice.put(pen.back, "bubble"), file = Ice.put(pen.front, "skill");
      return (t, { give = 0 } = {}) => {
        const g = clamp(give), go = soft(part(g, .08, .5)), got = part(g, .5, .62), k = back(part(g, .7, .92)), b = sin(t * 1.8), nod = arc(part(g, .5, .72));
        pen.draw({ hold: 1, aim: { ra: mix(-8 + 3 * b, -30, go * (1 - got)) + 12 * got, br: mix(-1, 5, go * (1 - got)) }, look: [.95, mix(.25, -.05, go)], blink: lids(t), joy: got > .5 && g < .97 ? 1 : 0, talk: g < .08 ? .3 + .3 * sin(t * 5) : 0, t, wind: .1 });
        bot.at(520, 10 - 4 * abs(sin(t * 2.4)) - 26 * nod, 0, 1.55); eyes.setAttribute("transform", `translate(${(-10 * (1 - go)).toFixed(1)} ${(3 * sin(t * 2)).toFixed(1)}) scale(1 ${(1 - .9 * lids(t, 1.3)).toFixed(2)})`); eyes.setAttribute("transform-origin", "0 -150"); lamp.setAttribute("opacity", got > .5 ? (.55 + .45 * sin(t * 9)).toFixed(2) : 1);
        const h = pen.right, to = [518, 6 - 4 * abs(sin(t * 2.4)) - 26 * nod]; file.at(mix(h[0] + 66, to[0], go), mix(h[1] + 124, to[1], go) - 90 * arc(go), mix(6 + 2 * b, 0, go), mix(1.42, 1, go));
        talk.show(k > .02).at(352, -470 + 5 * sin(t * 1.8), 0, 1.42 * k, 1.42 * k);
      };
    },

    draw: pen => { const X = 505, Y = 14, K = 1.25, page = Ice.put(pen.back, "sheet").at(X, Y, 0, K), S9 = Array.from({ length: 9 }, (_, i) => page.sub("s" + i)), pencil = Ice.put(pen.back, "pencil");
      return t => { // the pencil is in his beak: the tip is on the square he fills in, the other end is hidden behind his head
        const n = floor(t / 1.7) % 11, u = t / 1.7 % 1, i = min(n, 8), busy = n < 9, s = busy ? sin(u * 34) : 0, a = sin(t * 1.1), hr = 13 + 1.5 * a + .8 * s; pen.draw({ slide: 1, squash: 1 + .008 * sin(t * 1.25), look: [.75, .9], blink: busy ? lids(t) : 0, joy: busy ? 0 : 1, t, wind: 0, aim: { hr, la: 6 * a } });
        S9.forEach((q, j) => q.setAttribute("opacity", j < i || !busy ? 1 : j > i ? .13 : (.13 + .87 * u).toFixed(2)));
        const r = .22 + floor(i / 3) * .29, x = X + K * (-150 + 300 * (.195 + i % 3 * .31 + .07 * s) + 54 * (1 - r)), y = Y + K * (-74 + 70 * r) - (busy ? 0 : 34); pencil.at(x, y, tilt([x, y], [306, -196]) + 90, 1.5, 2.1); };
    },

    phone: pen => { const ph = Ice.put(pen.front, "phone"); return t => { const b = sin(t * 1.8); pen.draw({ hold: 1, aim: { ra: -14 + 3 * b, br: -1 }, look: [.8, 0], blink: lids(t), talk: .3 + .3 * sin(t * 5), t, wind: .1 }); ph.at(pen.right[0] + 26, pen.right[1] + 60, 7 + 2 * b, 1.4); }; },

    chest: pen => { Ice.put(pen.back, "chest").at(-30, 10, 0, 1.02, .8); return t => { pen.draw({ perch: 1, aim: { la: 3 * sin(t * 1.3), nx: 8 * sin(t * 2.4), fx: -8 * sin(t * 2.4) }, look: [.5 * sin(t * .7), 0], blink: lids(t), joy: sin(t * .5) > .6 ? 1 : 0, t, wind: .05 }); }; }
  };
  return Object.assign((host, name, { size = 240 } = {}) => { const pen = Penguin(host, { size }), f = S[name](pen); return { pen, name, draw: (t, o) => { f(t, o || {}); } }; }, { names: Object.keys(S) });
})();
