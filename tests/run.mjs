// Runs the bundled scripts on pages with planted faults and checks they find them, and nothing else.
// Needs playwright-core and Chrome:  npm i --no-save playwright-core && node tests/run.mjs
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
import { touchScan } from "../scripts/touch-scan.mjs";
const here = fileURLToPath(new URL(".", import.meta.url));
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE || "playwright-core");
const script = (n) => readFileSync(`${here}../scripts/${n}`, "utf8");
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : { channel: "chrome" });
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
// The harder pages: each block or control says what it wants, and most are traps that must stay quiet.
const at = async (file, size = { width: 1366, height: 900 }) => { const p = await browser.newPage({ viewport: size }); await p.goto(pathToFileURL(`${here}fixtures/${file}`).href); await p.waitForTimeout(350); return p; };
const has = (list, ...words) => words.every((w) => (list || []).some((x) => JSON.stringify(x).includes(w))), only = (list, n, ...words) => list.length === n && has(list, ...words);
await Promise.all([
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
// How it feels, and several pages of one site: these need a server.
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
await browser.close();
console.log(failed ? `${failed} failed` : "all passed");
process.exit(failed ? 1 : 0);
