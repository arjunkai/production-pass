// Runs the bundled scripts on pages with planted faults and checks they find them, and nothing else.
// Needs playwright-core and Chrome:  npm i --no-save playwright-core axe-core && node tests/run.mjs
// One part by itself: page, scan, scene or site. On a busy computer run them one at a time: `cost` is timed.
// axe-core is optional: without it two checks are left out, and the run says so.
// PLAYWRIGHT_CORE can point at an existing copy, AXE_CORE at axe.min.js; CHROME at a browser other than the installed one.
import { execFile } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { axeFile, axeScan } from "../scripts/axe-scan.mjs";
import { delta } from "../scripts/delta.mjs";
import { frameScan } from "../scripts/frame-scan.mjs";
import { iconScan } from "../scripts/icon-scan.mjs";
import { loadScan } from "../scripts/load-scan.mjs";
import { compareCost, costScan, graphics, motionScan, NO_HOOK, quick, sceneScan } from "../scripts/scene-scan.mjs";
import { siteScan } from "../scripts/site-scan.mjs";
const here = fileURLToPath(new URL(".", import.meta.url));
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE || "playwright-core");
const chrome = process.env.CHROME ? { executablePath: process.env.CHROME } : { channel: "chrome" };
const browser = await chromium.launch(chrome);
const part = (n) => !process.argv[2] || process.argv[2] === n;
let failed = 0;
const check = (name, ok, got) => { if (!ok) failed++; console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok ? "" : `\n      got ${JSON.stringify(got)}`}`); };
const has = (list, ...words) => words.every((w) => (list || []).some((x) => JSON.stringify(x).includes(w))), only = (list, n, ...words) => list.length === n && has(list, ...words);
const file = (f) => pathToFileURL(`${here}fixtures/${f}`).href;
const at = async (f, size = { width: 1366, height: 900 }) => { const p = await browser.newPage({ viewport: size }); await p.goto(file(f)); await p.waitForTimeout(350); return p; };
// The fixtures over a real address: a picture can be late, a file can be missing.
const PAGES = { "/home": "<h1>Home</h1><p>Our kitchen opens at seven and serves breakfast until eleven, with bread from the oven next door and eggs from the farm up the road.</p>", "/menu": "<h1>Menu</h1>", "/dates": "<h1>Meetings</h1><p>We met on March 3, 2020 and again on April 7, 2020, and talked about hives, honey, winter feeding and the summer fair in the park.</p><p>Loading...</p>" };
const server = createServer((q, r) => { const f = q.url.split(/[?#]/)[0]; try { r.setHeader("content-type", f.endsWith("svg") ? "image/svg+xml" : "text/html"); r.end(PAGES[f] ? `<!DOCTYPE html><meta name="viewport" content="width=device-width"><header>The Corner Table, open every day</header>${PAGES[f]}<footer>12 Mill Lane, telephone 0123</footer>` : readFileSync(`${here}fixtures${f}`)); } catch { r.statusCode = 404; r.end(); } });
await new Promise((r) => server.listen(0, r)); const base = `http://127.0.0.1:${server.address().port}`;

if (part("page")) {
  const [bad, good] = [await loadScan(browser, `${base}/load-shift.html`), await loadScan(browser, `${base}/load-steady.html`)];
  check("moves: a late picture that pushes the text down, and by what", bad.jumps.length === 1 && has(bad.jumps, "This text"), bad); check("moves: the page that keeps room for it is quiet", !good.jumps.length && good.score < 0.1, good);
  const size = [[1366, 700]], [f, w, l, s, p] = [await delta(browser, file("calm-before.html"), file("calm-fuller.html"), size), await delta(browser, file("calm-before.html"), file("calm-wider.html"), size), await delta(browser, file("pass-before.html"), file("pass-after.html"), size), await delta(browser, file("pass-before.html"), file("pass-before.html"), size), await delta(browser, file("clean.html"), file("scan.html"), [[1366, 700], [390, 844]])];
  check("before and after: a first screen that got fuller, in words and in row height", f.worse.filter((x) => x.startsWith("fuller")).length === 2 && has(f.worse, "words on the first screen", "tall"), f.worse); check("before and after: more room is not a fault", !w.worse.length, w.worse);
  check("before and after: the main button that lost its fill, and a frame that did not move", only(l.worse, 1, "lost its fill", "Sign up") && l.still, l); check("before and after: the same page twice gives nothing", !s.worse.length, s);
  check("before and after: one that now slides sideways, on the phone only", has(p.worse, "sideways") && p.worse.filter((x) => x.startsWith("sideways")).every((x) => x.includes("390x844") && !x.includes("1366")), p.worse);
  const [n, d, g, a] = [await iconScan(browser, file("icons-none.html")), await iconScan(browser, file("icons-dark.html")), await iconScan(browser, file("icons-good.html")), await iconScan(browser, file("icons-none.html"), { site: false })];
  check("icons: none, no home-screen icon, a broken share image", only(n, 3, "no tab icon", "no home-screen", "does not load"), n); check("icons: a dark mark on a dark tab", only(d, 1, "dark tab"), d); check("icons: the good one is quiet; an app is not asked for a share image", !g.length && a.length === 1, [g, a]);
  const x = await frameScan(browser, file("frames.html"), { press: "Flashes" }), y = await frameScan(browser, file("frames.html"), { press: "Fades" }); check("frames: the flash half way, and not the plain fade", only(x.flash, 1, "background") && !y.flash.length && y.ms === 400, [x, y]);
  if (axeFile()) { const o = await axeScan(await at("axe.html")), c = await axeScan(await at("clean.html")); check("axe: the button with no name and the field with no label", only(o, 2, "button-name", "label"), o); check("axe: the clean page reports nothing", !c.length, c); } else console.log("left out  axe: axe-core is not installed");
}
if (part("scan")) { // the whole command, as a pass runs it
  const dir = mkdtempSync(join(tmpdir(), "pp-")), go = (js, args, env) => new Promise((r) => execFile(process.execPath, [`${here}../scripts/${js}`, ...args], { env: { ...process.env, ...env } }, (e, out, err) => r(out + err)));
  const lines = (o) => o.split("\n").filter((l) => /^ {2}- /.test(l)), small = ["--sizes", "1366x700,390x844", "--themes", "light"];
  const o = await go("scan.mjs", [`${here}fixtures/clean.html`, "--out", join(dir, "before")]);
  check("scan: the clean page reports nothing, and says what no script did", !lines(o).length && o.includes("not done by any script") && o.includes("sections: nav; Page title; Cards"), o);
  const b = await go("scan.mjs", [`${base}/scan.html`, "--out", join(dir, "bad"), ...small]);
  check("scan: an error, a missing file, and a page too wide for the phone and only there", b.includes("broken on purpose") && b.includes("404: ") && b.includes(".wide") && /wider than the window.*\[390x844 light\]/.test(b), b);
  if (axeFile()) check("scan: axe finds the faint text, and a fade caught half way is not one", /color-contrast: .*1 element\(s\), first #faint/.test(b), b); else console.log("left out  axe in the scan: axe-core is not installed");
  const q = await go("scan.mjs", [`${base}/empty`, "--out", join(dir, "none"), ...small], { AXE_CORE: join(dir, "none") });
  check("scan: a page with nothing on it is not a pass", q.includes("This is not a pass") && q.includes("0 of 2 views"), q); check("scan: says so when axe is not there", q.includes("axe: not run") && q.includes("do them by hand"), q);
  const gone = await go("scan.mjs", ["http://127.0.0.1:9/", "--out", join(dir, "gone"), ...small]); check("scan: a page that does not open is not a pass", gone.includes("not run: ") && gone.includes("0 of 0 views") && gone.includes("axe: not run"), gone);
  const m = await go("scan.mjs", [file("clean.html"), "--out", join(dir, "more"), ...small, "--also", "axe.html"]); check("scan: takes a file: address, and more pages, each with its pictures", m.includes("looked at: 2 page(s), 4 of 4") && readdirSync(join(dir, "more")).some((f) => f.startsWith("first-axe-html-390x844")), m);
  const d = await go("delta.mjs", [`${here}fixtures/pass-before.html`, `${here}fixtures/pass-after.html`, "--sizes", "1366x700"]); check("before and after: runs by itself", d.includes("lost its fill") && d.includes("It hardly moved"), d);
  rmSync(dir, { recursive: true, force: true });
}
// The things in a map or a 3D scene, pictured in every state; how they move; what a frame costs.
if (part("scene")) {
  const dir = mkdtempSync(join(tmpdir(), "pp-scene-")), f = { scale: 1 };
  const o = await sceneScan(browser, file("scene.html"), { ...f, save: dir }), none = await sceneScan(browser, file("clean.html"), f), moved = () => motionScan(browser, file("scene.html"), { seconds: 3 }), n = await motionScan(browser, file("scene-clean.html"), { seconds: 3 });
  check("scene: a sheet for each kind, the home view in each state, and the one nobody can see", existsSync(join(dir, "scene-crane.png")) && existsSync(join(dir, "scene-home-night.png")) && only(o.hidden, 1, "Ghost") && o.kinds.length === 5 && o.columns.length === 4, o); check("scene: without a hook it says so", none.hook === false && NO_HOOK.includes("cannot be checked"), none);
  check("scene: Chrome is started with a graphics card", process.env.ANGLE || graphics().join().startsWith("--use-angle="), graphics());
  let m = await moved(); for (let i = 0; i < 2 && m.tried.includes("stalled"); i++) m = await moved(); // a busy computer can stall in the very frame of the planted drop, which is then left out
  check("motion: a drop in one frame, a turn on the spot; a bend and a slope are quiet", only(m.jumps, 2, "changes height", "turns 90") && !n.jumps.length && n.tried.startsWith("2 moving"), [m, n]);
  rmSync(dir, { recursive: true, force: true });
  const fast = await chromium.launch({ ...chrome, args: quick }), a = await costScan(fast, file("scene-clean.html")), b = await costScan(fast, `${file("scene-clean.html")}?slow=6`); await fast.close();
  check("cost: a slower frame is seen, and noise is not", compareCost(a, b).startsWith("slower") && compareCost(a, { ms: a.ms + 0.05, low: a.high + 0.01, high: a.high + 0.1 }).startsWith("no change"), [a, b]);
}
if (part("site")) {
  const c = await browser.newContext(), o = await siteScan(c, ["/home", "/menu", "/dates"].map((x) => base + x), { settle: 300, links: false }), by = (x) => o.report.find((p) => p.url.endsWith(x));
  check("site: the hollow page, dates gone by, loading that never ends; the good page is quiet", by("menu").hollow && by("dates").allPast && by("dates").stuck.length === 1 && !by("home").hollow && !by("home").allPast, o.report);
}
server.close();
await browser.close();
console.log(failed ? `${failed} failed` : "all passed");
process.exit(failed ? 1 : 0);
