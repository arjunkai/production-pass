// Runs the bundled scripts on pages with planted faults and checks they find them, and nothing else.
// Needs playwright-core and Chrome:  npm i --no-save playwright-core axe-core && node tests/run.mjs
// One part by itself: look, press, save, scene or feel. They can run at the same time, two or three at once; if a hover check then fails,
// run look alone before believing it: those are timed, and a busy computer upsets them.
// axe-core is optional: without it one check is left out, and the run says so.
// PLAYWRIGHT_CORE can point at an existing copy; CHROME at a browser other than the installed one.
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createServer } from "node:http";
import { stateScan } from "../scripts/state-scan.mjs";
import { contrastPixels } from "../scripts/contrast-pixels.mjs";
import { delta } from "../scripts/delta.mjs";
import { siteScan } from "../scripts/site-scan.mjs";
import { smoothScan } from "../scripts/smooth-scan.mjs";
import { axeFile, axeScan } from "../scripts/axe-scan.mjs";
import { fieldScan } from "../scripts/field-scan.mjs";
import { pressScan } from "../scripts/press-scan.mjs";
import { breakScan, changeScan } from "../scripts/view-scan.mjs";
import { iconScan } from "../scripts/icon-scan.mjs";
import { frameScan } from "../scripts/frame-scan.mjs";
import { saveScan } from "../scripts/save-scan.mjs";
import { compareCost, costScan, motionScan, NO_HOOK, quick, sceneScan } from "../scripts/scene-scan.mjs";
import { checkRecord, goAnyway, makeRecord, PICTURED, sayRecord, sceneRecord, startRecord } from "../scripts/record.mjs";
import { execFile } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { touchScan } from "../scripts/touch-scan.mjs";
const here = fileURLToPath(new URL(".", import.meta.url));
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE || "playwright-core");
const script = (n) => readFileSync(`${here}../scripts/${n}`, "utf8");
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : { channel: "chrome" });
const part = (n) => !process.argv[2] || process.argv[2] === n;
let failed = 0;
const check = (name, ok, got) => { if (!ok) failed++; console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok ? "" : `\n      got ${JSON.stringify(got)}`}`); };
const run = async (file, js, width = 1366) => {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  await page.goto(pathToFileURL(`${here}fixtures/${file}`).href);
  await page.waitForTimeout(200);
  const out = await page.evaluate(script(js));
  await page.close();
  return out;
};
if (part("look")) {
const svg = await run("svg-text.html", "contrast-scan.js");
check("contrast: finds the paragraph and the SVG label", svg.text.length === 2 && svg.text.some((t) => t.text === "Low contrast"), svg.text);
check("contrast: finds SVG text that draws under 12px", svg.small.length === 1 && svg.small[0].text === "Draws tiny", svg.small);
const wide = await run("layout.html", "layout-scan.js", 2560);
check("layout: finds the menu off the page edge on a wide screen", wide.misaligned.length === 1 && wide.misaligned[0].startsWith("nav"), wide.misaligned);
check("layout: finds the cramped box", wide.cramped.length === 1 && wide.cramped[0].includes("Cramped box"), wide.cramped);
check("layout: finds last lines that are not level", wide.uneven.some((u) => u.includes("last lines")), wide.uneven);
check("layout: finds the coloured line that is not a link", wide.accentLines.onNonLinks.some((u) => u.includes("Recommended")), wide.accentLines);
check("layout: finds the blurry image", wide.blurry.length === 1, wide.blurry);
check("layout: finds the empty box", wide.empty.length === 1, wide.empty);
check("layout: lists every section", wide.sections.length >= 5, wide.sections);
const laptop = await run("layout.html", "layout-scan.js", 1366);
check("layout: the same menu lines up on a laptop", laptop.misaligned.length === 0, laptop.misaligned);
const cc = await run("clean.html", "contrast-scan.js");
const cl = await run("clean.html", "layout-scan.js", 2560);
check("clean page: contrast scan reports nothing", !cc.text.length && !cc.small.length, cc);
check("clean page: layout scan reports nothing", !cl.misaligned.length && !cl.cramped.length && !cl.uneven.length && !cl.blurry.length && !cl.empty.length && !cl.accentLines.onNonLinks.length, cl);
const page = await browser.newPage({ viewport: { width: 1000, height: 800 } });
await page.goto(pathToFileURL(`${here}fixtures/states.html`).href);
const st = await stateScan(page, { press: true });
check("states: finds the large area that flashes", st.flashes.length === 1 && st.flashes[0].includes("panel"), st);
check("states: finds the hover that moves things", st.shifts.length === 1 && st.shifts[0].includes("Pushes"), st.shifts);
check("states: finds the button that ignores hover", st.silent.length === 1 && st.silent[0].includes("Silent"), st.silent);
check("states: finds the row that jumps when pressed", st.jumps.some((j) => j.includes("Second row")), st.jumps);
}
// The harder pages: each block or control says what it wants, and most are traps that must stay quiet.
const at = async (file, size = { width: 1366, height: 900 }) => { const p = await browser.newPage({ viewport: size }); await p.goto(pathToFileURL(`${here}fixtures/${file}`).href); await p.waitForTimeout(350); return p; };
const has = (list, ...words) => words.every((w) => (list || []).some((x) => JSON.stringify(x).includes(w))), only = (list, n, ...words) => list.length === n && has(list, ...words);
if (part("look")) await Promise.all([
  (async () => { // contrast: 44 cases
    const p = await at("hard-contrast.html"), o = await p.evaluate(script("contrast-scan.js")), want = await p.evaluate(() => [...document.querySelectorAll("[data-want]")].map((e) => [(e.dataset.id || e.id || e.textContent).trim().split(" ")[0], e.dataset.want]));
    let right = 0; for (const [id, w] of want) { const m = (x) => JSON.stringify(x).includes(id + " ") || JSON.stringify(x).includes(id + '"'), got = o.eye.some(m) ? "eye" : o.text.some(m) ? "fail" : o.small.some(m) ? "small" : "ok"; if (got === w) right++; }
    check(`contrast, hard page: at least 34 of ${want.length} read right`, right >= 34, right);
    const { rows } = await contrastPixels(p); check("contrast over pictures: measured, and both answers occur", rows.length > 3 && rows.some((r) => r.fails) && rows.some((r) => !r.fails), rows); })(),
  (async () => { const p = await at("hard-layout.html"), o = await p.evaluate(script("layout-scan.js"));
    check("layout, hard page: the block off the edge, and no trap", o.misaligned.some((x) => x.includes("L04")) && !o.misaligned.some((x) => /L01|L02|L03|L05/.test(x)), o.misaligned);
    check("layout, hard page: blurry from a srcset, a background; broken; cut; sideways", has(o.blurry, "L12") && has(o.blurry, "background") && has(o.broken, "L13") && o.cut.length === 1 && has(o.sideways, "L18"), o);
    check("layout, hard page: scrollers, ellipses and short texts are not cramped or uneven", !has(o.cramped, "L06") && !has(o.cramped, "L07") && !o.uneven.length, [o.cramped, o.uneven]); })(),
  (async () => { const p = await at("reading.html"), o = await p.evaluate(script("layout-scan.js"));
    check("reading: the long line and only that", only(o.longLines, 1, "wide"), o.longLines); check("reading: the number torn from its unit", only(o.parted, 1, "40 GB"), o.parted); check("reading: two sizes too close", has(o.sizes.close, "16 and 17"), o.sizes);
    check("reading: headings that scroll away", o.headless.length === 1, o.headless); check("reading: the field without a label, and the blocked zoom", only(o.fields, 2, "Search", "zooming"), o.fields); })(),
  (async () => { const p = await at("links.html"), o = await p.evaluate(script("layout-scan.js")); check("links: two behaviours, and a new tab that is not announced", only(o.outside, 2, "pick one", "Says nothing"), o.outside); })(),
  (async () => { const p = await at("table.html"), o = await p.evaluate(script("table-scan.js")); check("tables: blank column, numbers on the left, no sort order; the good one is quiet", only(o[0].found, 3, "blank", "right-aligned", "aria-sort") && !o[1].found.length, o); })(),
  (async () => { const url = (f) => pathToFileURL(`${here}fixtures/${f}`).href, size = [[1366, 700]], [d, w] = await Promise.all([delta(browser, url("calm-before.html"), url("calm-fuller.html"), size), delta(browser, url("calm-before.html"), url("calm-wider.html"), size)]);
    check("before and after: a first screen that got fuller, in words and in row height", d.worse.filter((x) => x.startsWith("fuller")).length === 2 && has(d.worse, "words on the first screen", "tall"), d.worse); check("before and after: more room is not a fault", !w.worse.length, w.worse); })(),
  (async () => { const p = await at("picture.html"), o = await p.evaluate(script("layout-scan.js")); check("pictures: asks about the drawing with parts to press, not the other", only(o.pictures, 1, "3 parts", "2 shapes"), o.pictures); })(),
  (async () => { const p = await at("hard-states.html", { width: 1100, height: 800 }), o = await stateScan(p, { press: true });
    check("hover, hard page: six silent controls, no false flash", o.silent.length === 6 && !o.flashes.length && only(o.shifts, 1, "S11"), o); check("hover, hard page: a sideways jump, a covered button, one that leaves", only(o.jumps, 1, "sideways") && only(o.covered, 1, "S7") && only(o.leaves, 1, "S14"), o); })(),
  (async () => { const p = await at("states-hard.html", { width: 1100, height: 800 }), o = await stateScan(p, {}); check("hover, slow page: late effects seen, dead buttons found", only(o.flashes, 1, "panel") && o.shifts.length === 2 && o.silent.length === 3, o); })(),
  (async () => { const kinds = await at("clean.html"), o = await stateScan(kinds, {}); await kinds.evaluate(() => { document.body.innerHTML = Array.from({ length: 40 }, (_, i) => `<button class="same">Row ${i}</button>`).join(""); }); const n = await stateScan(kinds, {}); check("hover: forty like buttons are tried three times", n.checked === 3 && n.left === 37, n); check("clean page: hover scan reports no fault", !o.flashes.length && !o.shifts.length && !o.covered.length, o); })(),
  (async () => { const url = (f) => pathToFileURL(`${here}fixtures/${f}`).href, d = await delta(browser, url("pass-before.html"), url("pass-after.html"), [[1366, 700]]), same = await delta(browser, url("pass-before.html"), url("pass-before.html"), [[1366, 700]]);
    check("before and after: the main button that lost its fill, and a frame that did not move", only(d.worse, 1, "lost its fill", "Sign up") && d.still, d); check("before and after: the same page twice gives nothing", !same.worse.length, same); })(),
  (async () => { const t = await touchScan(browser, pathToFileURL(`${here}fixtures/touch.html`).href, { press: true }), c = await touchScan(browser, pathToFileURL(`${here}fixtures/touch-clean.html`).href, { press: true });
    for (const [k, n, w] of [["viewport", 1, "zoom"], ["cutOff", 1, "Scheduled"], ["split", 1, "1,268"], ["fields", 2, "14px"], ["tall", 1, ".hero"], ["phones", 1, "0123"], ["small", 2, "Up"], ["bars", 1, "on its side"], ["hoverOnly", 1, "3 May"], ["unseen", 1, "3pm"]]) check(`phone: ${k}`, only(t[k], n, w), t[k]);
    check("phone: the clean page reports nothing", Object.values(c).every((x) => !Array.isArray(x) || !x.length), c); })(),
]);
// 1.7.0: what a press, a wrong value, a new view and a breakpoint do; the icons; an animation half way; the record.
const file = (f) => pathToFileURL(`${here}fixtures/${f}`).href, quiet = (o) => Object.values(o).every((x) => !Array.isArray(x) || !x.length);
if (part("press")) await Promise.all([
  (async () => { const o = await pressScan(browser, file("press.html"), { lanes: 3 }), c = await pressScan(browser, file("press-clean.html"), { lanes: 2 });
    for (const [k, n, ...w] of [["noAnswer", 1, "Does nothing"], ["likeHover", 1, "Same as hover"], ["lost", 1, "Choice is lost"], ["focusLost", 1, "Removes itself"], ["moved", 1, "line above"], ["twice", 1, "Orders twice"], ["early", 2, "ignored", "veil"], ["backOpen", 2, "Slow to listen", "Leaves a veil"], ["notLinks", 1, "Should be a link"], ["swaps", 1, "Removes itself"]]) check(`press: ${k}`, only(o[k], n, ...w), o[k]);
    check("press: the page with nothing wrong is quiet", quiet(c), c); })(),
  (async () => { const o = await fieldScan(browser, file("fields.html"), { lanes: 3 }), all = Object.values(o).filter(Array.isArray).flat();
    check("fields: 3.5 became 35, and a comma too", o.changed.includes('"Hours": "3.5" became "35"') && o.changed.includes('"Hours": "3,5" became "35"'), o.changed); check("fields: letters wipe a good amount", has(o.lost, "Amount"), o.lost); check("fields: limits nothing enforces", has(o.limits, "Seats"), o.limits);
    check("fields: long text cut, tags in the page, the page too wide", only(o.short, 1, "Nickname") && only(o.html, 1, "Title") && only(o.wide, 1, "Title"), o); check("fields: the good ones are quiet", !all.some((x) => x.includes("Good")), all); })(),
  (async () => { const [b, g, v, w] = await Promise.all([breakScan(browser, file("views.html")), breakScan(browser, file("views-good.html")), changeScan(browser, file("views.html")), changeScan(browser, file("views-good.html"))]);
    check("breakpoints: too wide at its own 700px, and only there", only(b.found, 1, "700px") && !g.found.length && g.widths.length === 1, [b, g]); check("views: opens part way down, same title, focus lost", only(v.found, 3, "600px down", "tab still says", "keyboard is nowhere"), v); check("views: the good one is quiet, and was tried", !w.found.length && w.views === 1, w); })(),
  (async () => { const [n, d, g, a] = await Promise.all([iconScan(browser, file("icons-none.html")), iconScan(browser, file("icons-dark.html")), iconScan(browser, file("icons-good.html")), iconScan(browser, file("icons-none.html"), { site: false })]);
    check("icons: none, no home-screen icon, a broken share image", only(n, 3, "no tab icon", "no home-screen", "does not load"), n); check("icons: a dark mark on a dark tab", only(d, 1, "dark tab"), d); check("icons: the good one is quiet; an app is not asked for a share image", !g.length && a.length === 1, [g, a]); })(),
  (async () => { const f = await frameScan(browser, file("frames.html"), { press: "Flashes" }), g = await frameScan(browser, file("frames.html"), { press: "Fades" }); check("frames: the flash half way, and not the plain fade", only(f.flash, 1, "background") && !g.flash.length && g.ms === 400, [f, g]); })(),
  (async () => { const p = await at("notice.html"), o = await p.evaluate(script("layout-scan.js")); check("notices: the one that stops short, and only that", only(o.notices, 1, "Short one"), o.notices); })(),
  (async () => { if (!axeFile()) return console.log("left out  axe: axe-core is not installed"); const o = await axeScan(await at("axe.html")), c = await axeScan(await at("clean.html")); check("axe: the button with no name and the field with no label", only(o, 2, "button-name", "label"), o); check("axe: the clean page reports nothing", !c.length, c); })(),
  (async () => { // the whole command, as a pass runs it
    const dir = mkdtempSync(join(tmpdir(), "pp-")), go = (js, args, env) => new Promise((r) => execFile(process.execPath, [`${here}../scripts/${js}`, ...args], { env: { ...process.env, ...env } }, (e, out, err) => r(out + err)));
    const o = await go("scan.mjs", [`${here}fixtures/clean.html`, "--out", join(dir, "before"), "--press", "--save", "--app"], { AXE_CORE: join(dir, "none") }), found = o.split("\n").filter((l) => /^ {2}- /.test(l) && !/^ {2}- (First|Features|Jobs|Steps|Choices|Sections|Actions):/.test(l));
    check("clean page: the whole scan, with presses and saves, reports nothing", !found.length && o.includes("saving: forms, 0 of 0") && o.includes("hover: 1 tried"), o); check("axe: says so when it is not there", o.includes("axe: not run"), o); check("record: the scan says what is empty", /record: \d+ of \d+ boxes empty/.test(o) && o.includes("Steps: all of it"), o);
    const e = await go("scan.mjs", [`${here}fixtures/clean.html`, "--out", join(dir, "before"), "--sizes", "1366x700", "--themes", "light", "--no-record", "--anyway", "trying the beside picture", "--beside", file("layout.html")], {}), w = await go("scan.mjs", [`${here}fixtures/clean.html`, "--out", join(dir, "again")], {}); check("record: the next scan waits for what comes before a fix", w.startsWith("This scan waits") && w.includes("First: all of it") && w.includes("Features: ") && w.includes("Choices: all of it"), w); check("record: --no-record does not silence one that is there; a page beside is pictured", /boxes empty/.test(e) && existsSync(join(dir, "before", "beside.png")), e);
    check("record: going on without them is written down and repeated", e.includes('scanned 1 time(s) without') && e.includes("trying the beside picture"), e);
    const y = await go("scan.mjs", [`${here}fixtures/clean.html`, "--out", join(dir, "again"), "--anyway"], {}), z = await go("scan.mjs", [`${here}fixtures/clean.html`, "--out", join(dir, "z"), "--app", "--beside", file("layout.html")], {}); check("record: --anyway needs a reason; a page beside does not have to wait", y.startsWith("--anyway needs a reason") && existsSync(join(dir, "z", "beside.png")) && z.includes("This scan waits"), [y, z]);
    const d = await go("delta.mjs", [`${here}fixtures/pass-before.html`, `${here}fixtures/pass-after.html`, "--sizes", "1366x700"], {}); check("record: before-and-after says when there is none", d.includes("record: none found"), d);
    const f = await go("scan.mjs", [file("clean.html"), "--out", join(dir, "file"), "--sizes", "1366x700", "--themes", "light", "--no-record"], {}); check("scan: takes a file: address as well as a path", f.includes("hover: 1 tried"), f);
    const mine = startRecord(join(dir, "before"), { url: `${here}fixtures/clean.html` }), other = (mkdirSync(join(dir, "other")), startRecord(join(dir, "other"), { url: "/about", app: true })); check("record: features and jobs are asked for once, in the first page's record", !/Features|Jobs/.test(sayRecord(other)) && readFileSync(other, "utf8").includes("None: the whole app's are in the record of"), sayRecord(other)); check("record: one for each page, shared by its scans", mine.includes("before") && other.includes("other"), [mine, other]); rmSync(dir, { recursive: true, force: true }); })(),
]);
// 1.8.0: second presses, lists that move, what a save keeps, what stands out.
if (part("save")) await Promise.all([
  (async () => { const [o, c] = await Promise.all([pressScan(browser, file("press-two.html"), { lanes: 3 }), pressScan(browser, file("press-two-clean.html"), { lanes: 2 })]);
    check("press: another button under the second press", only(o.swaps, 2, "Clear all", "Remove"), o.swaps); check("press: a double press goes through a dialog, or adds two in it", only(o.through, 2, "Close", "Add"), o.through); check("press: a list that moves under a still pointer, by itself and from another window", only(o.slides, 2, "something new arrives", "in another window"), o.slides);
    check("press: Show and Hide, a rest after a press, and a list that holds still are quiet", quiet(c) && c.tried.startsWith("6"), c); })(),
  (async () => { const [o, c] = await Promise.all([saveScan(browser, file("save.html")), saveScan(browser, file("save-clean.html"))]);
    check("save: typing lost when another window saves", only(o.typingLost, 1, "Name"), o.typingLost); check("save: one window undoes the other", only(o.overwrote, 1, "Room"), o.overwrote); check("save: Save on leaving, with a wrong value, says nothing", only(o.silentSave, 1, "Hours", "no error is in view"), o.silentSave); check("save: 300 letters, 80 kept", only(o.cut, 1, "Bio", "80 kept"), o.cut);
    check("save: the good form is quiet, and was tried; one that sends is left alone", quiet(c) && c.tried === "1 of 2 keep what is saved", c); })(),
  (async () => { const o = await run("weigh.html", "weigh-scan.js"); check("weight: the loudest first, what is far down after it, and what is behind a menu", o.top[0].name === "Take the tour" && o.top[0].how.includes("filled") && o.top.some((t) => t.name === "Delete account" && t.how.includes("below")) && o.behind.join() === "More", o); })(),
]);
// 1.10.0: the things in a map or a 3D scene, in every state; how they move; what a frame costs.
if (part("scene")) { const dir = mkdtempSync(join(tmpdir(), "pp-scene-")), f = { scale: 1 };
  const [o, c, none, m, n] = await Promise.all([sceneScan(browser, file("scene.html"), { ...f, save: dir }), sceneScan(browser, file("scene-clean.html"), f), sceneScan(browser, file("clean.html"), f), motionScan(browser, file("scene.html"), { seconds: 3 }), motionScan(browser, file("scene-clean.html"), { seconds: 3 })]);
  check("scene: black at night, no snow in winter, and one nobody can see", only(o.flat, 1, "Board, night") && only(o.same, 1, "Tree", "winter") && only(o.hidden, 1, "Ghost"), o); check("scene: a sheet for each kind, and the home view in each state", existsSync(join(dir, "scene-crane.png")) && existsSync(join(dir, "scene-home-night.png")), o);
  check("scene: the one with nothing wrong is quiet, and was measured", quiet({ a: c.hidden, b: c.flat, c: c.same, d: c.errors }) && c.canHide && c.kinds.length === 4 && c.columns.length === 4, c); check("scene: without a hook it says so", none.hook === false && NO_HOOK.includes("cannot be checked"), none);
  check("motion: a drop in one frame, a turn on the spot; a bend and a slope are quiet", only(m.jumps, 2, "changes height", "turns 90") && !n.jumps.length && n.tried.startsWith("2 moving"), [m, n]);
  const rec = startRecord(dir, { url: "scene" }); sceneRecord(rec, o); const first = checkRecord(readFileSync(rec, "utf8")); writeFileSync(rec, readFileSync(rec, "utf8").replace(`| House | ${PICTURED} |`, "| House | roof and windows clear |")); sceneRecord(rec, { ...o, kinds: ["House", "Tree"] }); const again = readFileSync(rec, "utf8"), second = checkRecord(again);
  check("scene record: a picture is not a look; what was written stays, and so do the other kinds", first.empty.some((e) => e.startsWith("Scene")) && second.count === first.count - 1 && again.includes("roof and windows clear") && again.includes("| Crane |") && again.split("## Scene").length === 2, [first, second]);
  check("scene record: one with the table taken out is not full", checkRecord(again.replace(/^## Scene$/m, "## Notes")).gone?.includes("Scene"), again.slice(0, 200)); rmSync(dir, { recursive: true, force: true });
  const fast = await chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : { channel: "chrome" }), args: quick }), a = await costScan(fast, file("scene-clean.html")), b = await costScan(fast, `${file("scene-clean.html")}?slow=6`); await fast.close();
  check("cost: a slower frame is seen, and noise is not", compareCost(a, b).startsWith("slower") && compareCost(a, { ms: a.ms + 0.05, low: a.high + 0.01, high: a.high + 0.1 }).startsWith("no change"), [a, b]); }
if (part("press")) { const page = checkRecord(makeRecord({ sections: ["Top"], actions: ["Save"] })), blank = makeRecord({ sections: ["Top"], actions: ["Save"], app: true }), fill = (w) => blank.replace(/\|  (?=\|)/g, `| ${w} `), n = checkRecord(blank), f = checkRecord(fill("opened it, three things")), k = checkRecord(fill("done")), t = checkRecord(fill("not tried"));
  check("record: one page asks for two short tables, a whole app for seven", page.boxes < 15 && page.empty.length === 2 && n.empty.length === 7 && checkRecord(blank.replace(/^## Actions/m, "## Other")).gone?.[0] === "Actions", [page, n]);
  check("record: every empty box is counted, and a filled one is not", n.count === n.boxes && n.count > 14 && !f.count && !f.weak.length, [n, f]); check('record: "done" says nothing, "not tried" is counted', k.weak.length > 0 && t.notTried > 14, [k, t]);
  const g = checkRecord("# Pass record: x\n\n## What was checked\n- Everything\n"); check("record: one rewritten without its tables is not full", g.count === 2 && g.gone.length === 2, g); }
// How it feels, and several pages of one site: these need a server.
if (part("feel")) {
const PAGES = { "/home": "<h1>Home</h1><p>Our kitchen opens at seven and serves breakfast until eleven, with bread from the oven next door and eggs from the farm up the road.</p>", "/menu": "<h1>Menu</h1>", "/dates": "<h1>Meetings</h1><p>We met on March 3, 2020 and again on April 7, 2020, and talked about hives, honey, winter feeding and the summer fair in the park.</p><p>Loading...</p>" };
const server = createServer((q, r) => { const f = q.url.split(/[?#]/)[0]; try { r.setHeader("content-type", f.endsWith("svg") ? "image/svg+xml" : "text/html"); r.end(PAGES[f] ? `<!DOCTYPE html><meta name="viewport" content="width=device-width"><header>The Corner Table, open every day</header>${PAGES[f]}<footer>12 Mill Lane, telephone 0123</footer>` : readFileSync(`${here}fixtures${f}`)); } catch { r.statusCode = 404; r.end(); } });
await new Promise((r) => server.listen(0, r)); const base = `http://127.0.0.1:${server.address().port}`;
const feel = async (f, parts) => { const c = await browser.newContext({ viewport: { width: 1366, height: 700 } }), r = await smoothScan(await c.newPage(), `${base}/feel-${f}.html`, { press: true, parts }); await c.close(); return r; };
{ const r = await feel("rings", ["rings"]); check("feel: focus rings cut off, covered and absent", only(r.rings, 3, "Cut off by its list", "Covered below", "Shows no focus"), r.rings); check("feel: a heading that lands under the bar", only(r.covered, 1, "#far"), r.covered); }
{ const r = await feel("outline", ["hover"]); check("feel: a highlight cut off by its drawing and crossing its own feet", only(r.outlines, 2, "cut off by svg", "stick out"), r.outlines); }
{ const r = await feel("motion", ["hover"]); check("feel: hover that flickers", only(r.flickers, 1, "Lifts away"), r.flickers); check("feel: hover that is slow, shifts or cannot be read", only(r.motion, 3, "slow:", "moves the layout", "unreadable"), r.motion); check("feel: one unlike its set", only(r.oddOnes, 1, "Three"), r.oddOnes); }
{ const r = await feel("shift", []); check("feel: a late picture that pushes the text down", r.shifts.load.jumps.length === 1, r.shifts); }
{ const r = await feel("bars", ["scroll"]); check("feel: a bar that shrinks and flips", has(r.bars, "moves the whole page", "flips size"), r.bars); }
for (const f of ["steady", "bars-good"]) { const r = await feel(f); check(`feel: nothing on the ${f} page`, !["rings", "covered", "outlines", "flickers", "motion", "oddOnes", "bars"].some((k) => r[k].length) && !r.shifts.load.jumps.length, r); }
{ const c = await browser.newContext(), o = await siteScan(c, ["/home", "/menu", "/dates"].map((x) => base + x), { settle: 300, links: false }), by = (x) => o.report.find((p) => p.url.endsWith(x));
  check("site: the hollow page, dates gone by, loading that never ends; the good page is quiet", by("menu").hollow && by("dates").allPast && by("dates").stuck.length === 1 && !by("home").hollow && !by("home").allPast, o.report); }
server.close();
}
await browser.close();
console.log(failed ? `${failed} failed` : "all passed");
process.exit(failed ? 1 : 0);
