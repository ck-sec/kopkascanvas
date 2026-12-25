// Puts src/ together into one file, ../index.html. Run after every change: node goal-planner/src/build.mjs
// One file means people can save it and open it without the website. The script hash in the
// Content-Security-Policy means the browser runs this script and nothing else.
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
const here = new URL(".", import.meta.url);
const read = p => readFileSync(new URL(p, here), "utf8").replace(/\r\n/g, "\n");
const js = "\n" + ["core.js", "zip.js", "penguin.js", "ice.js", "scenes.js", "land.js", "scarf.js", "stage.js", "ui.js"].map(read).join("\n"), skill = read("../skill/SKILL.md");
if (/<\/script/i.test(js + skill)) throw new Error("A closing script tag inside the script or the skill would break the page.");
const css = read("app.css").replace(/\/\*FONT ([a-z-]+)\*\//g, (_, f) => "data:font/woff2;base64," + readFileSync(new URL(`fonts/${f}.woff2`, here)).toString("base64"));
const hash = createHash("sha256").update(js).digest("base64");
const csp = ["default-src 'none'", `script-src 'sha256-${hash}'`, "style-src 'unsafe-inline'", "img-src 'self' data:", "font-src data:",
  "manifest-src 'self'", "worker-src 'self'", "connect-src 'none'", "form-action 'none'", "base-uri 'none'"].join("; ");
const put = (s, mark, v) => { if (!s.includes(mark)) throw new Error("Missing " + mark); return s.replace(mark, () => v); };
let out = read("page.html");
out = put(out, "<!--LICENSE-->", `<!--
Goal Planner, https://kopkascanvas.com/goal-planner/
Source code: https://github.com/ck-sec/kopkascanvas/tree/main/goal-planner

${read("../LICENSE").trim()}

The fonts Special Gothic Expanded One and Onest are under the SIL Open Font License 1.1, https://openfontlicense.org
-->`);
out = put(out, "<!--CSP-->", `<meta http-equiv="Content-Security-Policy" content="${csp}">`);
out = put(out, "/*CSS*/", "\n" + css);
out = put(out, "<!--SKILL-->", skill);
out = put(out, "/*JS*/", js);
writeFileSync(new URL("../index.html", here), out);
const zipOf = new Function(read("zip.js") + "\nreturn zipOf;")(); writeFileSync(new URL("../skill/goal-planner-skill.zip", here), zipOf([["goal-planner/SKILL.md", skill]]));
console.log("index.html written,", Math.round(out.length / 1024), "KB");
