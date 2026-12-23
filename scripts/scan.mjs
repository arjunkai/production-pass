// scan.mjs, part of the production-pass skill (MIT). Every scan and capture for a page in one command:
//
//   node scan.mjs <url or file> [--out folder] [--sizes 2560x1300,1366x700,390x844] [--themes light,dark] [--press] [--save] [--theme-js "js run with THEME"] [--also "#lesson-2,#lesson-3,/about"] [--site] [--beside "https://a well-made page of the same kind"] [--app] [--no-record]
//
// Prints one short merged list: each finding once, with the sizes and themes it shows at. Full results go to
// <out>/scan.json. `--also` takes more pages or parts of the same site: each gets the layout and contrast scans, and
// they are pictured side by side, three to a sheet, wide and on a phone. Nothing but the browser is needed for that. Pictures: the first screen at each size and theme, the page to its
// end at every size and theme (cut where sections start; the phone four screens side by side, at full scale). PLAYWRIGHT_CORE can point at a copy.
//
// `--press` presses every kind of button and types odd values into every field: test data only.
// `--save` also saves each form, on the `--also` pages too, reads back what was kept and does it in two windows: test data only, never a live site. `--site` also asks for what a public
// website needs (a share image, a home-screen icon). It starts pass-record.md, three short
// tables (`--app`, for a pass over a whole app, adds its features, jobs, sections and actions), and ends by saying which are still empty; `--no-record` starts none, for a job that is not a pass. `--beside` pictures another page's first screen next to yours.
import { createRequire } from "node:module";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { stateScan } from "./state-scan.mjs";
import { smoothScan } from "./smooth-scan.mjs";
import { touchScan } from "./touch-scan.mjs";
import { contrastPixels } from "./contrast-pixels.mjs";
import { axeScan } from "./axe-scan.mjs";
import { fieldScan } from "./field-scan.mjs";
import { pressScan } from "./press-scan.mjs";
import { viewScan } from "./view-scan.mjs";
import { iconScan } from "./icon-scan.mjs";
import { saveScan } from "./save-scan.mjs";
import { findRecord, goAnyway, sayRecord, startRecord, waitsFor } from "./record.mjs";
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE || "playwright-core");
const arg = (n, d) => { const i = process.argv.indexOf(`--${n}`); return i < 0 ? d : process.argv[i + 1]; };
const url = /^(https?|file):/.test(process.argv[2]) ? process.argv[2] : pathToFileURL(resolve(process.argv[2])).href;
const out = resolve(arg("out", "scan-out")), sizes = arg("sizes", "2560x1300,1366x700,390x844").split(","), themes = arg("themes", "light,dark").split(",");
const js = (n) => readFileSync(new URL(n, import.meta.url), "utf8");
const begun = findRecord(out, process.argv[2]); let waits = begun ? waitsFor(begun) : "";
if (waits && process.argv.includes("--anyway")) waits = goAnyway(begun, arg("anyway"));
mkdirSync(out, { recursive: true });
const firsts = {}, all = {}, seen = new Map(), t0 = Date.now(), pressing = process.argv.includes("--press"); let pictures = 0, axe = false;
const add = (kind, text, where, key = text) => { const k = `${kind}|${key}`; if (!seen.has(k)) seen.set(k, { kind, text, where: new Set(), n: 0 }); const s = seen.get(k); s.where.add(where); s.n++; };
const settle = (p) => p.evaluate(async () => { await document.fonts.ready; await Promise.race([new Promise((r) => setTimeout(r, 1500)), Promise.all(document.getAnimations().filter((a) => a.effect?.getComputedTiming().endTime !== Infinity).map((a) => a.finished.catch(() => {})))]); });
const shot = async (p, name, opt = {}) => { pictures++; await p.screenshot({ path: `${out}/${name}.png`, ...opt }); };
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : { channel: "chrome" });
// A page of the same kind, beside this one at the same size.
const beside = async (mine) => {
  const [bw, bh] = sizes[0].split("x").map(Number), c = await browser.newContext({ viewport: { width: bw, height: bh }, colorScheme: themes[0] }), p = await c.newPage();
  try {
    if (!mine) { await p.goto(url, { waitUntil: "load" }); await settle(p); mine = (await p.screenshot()).toString("base64"); }
    await p.goto(arg("beside"), { waitUntil: "domcontentloaded", timeout: 30000 }); await p.waitForTimeout(4000);
    const words = await p.evaluate(() => document.body.innerText.length), pic = (await p.screenshot()).toString("base64"), sheet = await browser.newPage({ viewport: { width: 1928, height: 60 } });
    await sheet.setContent(`<body style="margin:0;display:flex;gap:8px;background:#f0f">${[mine, pic].map((b) => `<img style="width:960px;align-self:start" src="data:image/png;base64,${b}">`).join("")}`); await shot(sheet, "beside", { fullPage: true }); await sheet.close();
    all.beside = words < 300 ? `${arg("beside")} showed almost nothing: it may have refused a script, so try another` : `beside.png: this page on the left, ${arg("beside")} on the right. Write three things it does better`;
  } catch (e) { all.beside = `${arg("beside")} did not open (${String(e).split("\n")[0].slice(0, 80)}): try another`; }
  await c.close();
};
if (waits) { // the comparison is one of the things being waited for
  if (arg("beside")) { mkdirSync(out, { recursive: true }); await beside(); console.log(`beside: ${all.beside}`); }
  console.log(waits); await browser.close(); process.exit(2);
}
try {
  for (const theme of themes) for (const size of sizes) {
    const [width, height] = size.split("x").map(Number), where = `${size} ${theme}`, first = theme === themes[0];
    const page = await browser.newPage({ viewport: { width, height }, colorScheme: theme });
    page.on("console", (m) => { const from = m.location()?.url || ""; if (["error", "warning"].includes(m.type()) && (!/^https?:/.test(from) || new URL(from).host === new URL(url).host)) add("console", m.text().slice(0, 160), where); }); // not what an embedded player says to itself
    page.on("pageerror", (e) => add("console", String(e).slice(0, 160), where));
    page.on("requestfailed", (r) => add("request", `failed: ${r.url().slice(0, 120)}`, where));
    page.on("response", (r) => r.status() >= 400 && add("request", `${r.status()}: ${r.url().slice(0, 120)}`, where));
    await page.goto(url, { waitUntil: "load" });
    if (arg("theme-js")) await page.evaluate(`const THEME=${JSON.stringify(theme)};${arg("theme-js")}`);
    await settle(page);
    const wide = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
    if (wide[0] > wide[1]) add("sideways", `page is ${wide[0]}px wide in a ${wide[1]}px window`, where);
    const c = await page.evaluate(js("contrast-scan.js")), res = (all[where] = { contrast: c });
    if (c.eye?.length && (size === sizes[0] || width < 600)) for (const t of (res.pixels = (await contrastPixels(page)).rows)) if (t.worst < t.needs) add("contrast over a picture or gradient", `${t.worst}:1 at its weakest, needs ${t.needs}, "${t.text}"`, where, t.text);
    for (const t of c.text) if (t.ratio < t.needs) add("contrast", `${t.ratio}:1 needs ${t.needs}, ${t.fg} on ${t.bg}, ${t.size}, ${t.element} "${t.text}"`, where, t.element + t.fg + t.bg + t.note);
    for (const t of c.controls.filter((x) => x.needs.includes("required"))) add("control edge", `${t.ratio}:1 ${t.element} "${t.text}"`, where, t.element + t.fill + t.behind);
    for (const t of c.small) add("under 12px", `${t.size} ${t.element} "${t.text}"`, where, t.size + t.element);
    const a = await axeScan(page).catch((e) => [{ id: "axe", help: `did not finish: ${String(e).slice(0, 80)}`, n: 0, first: "" }]);
    if (a) { axe = true; res.axe = a; for (const v of a) if (v.id !== "color-contrast") add("axe", `${v.id}: ${v.help}, ${v.n} element(s), first ${v.first}`, where, v.id); } // contrast is measured above
    const pic = (await page.screenshot({ path: `${out}/first-${size}-${theme}.png` })).toString("base64"); pictures++;
    if (first) firsts[size] = pic; else if (firsts[size] === pic) { add("theme", `${theme} looks the same as ${themes[0]}: no ${theme} theme, or it is switched in the page (--theme-js)`, where, "same"); await page.close(); break; }
    if (first) { // sizes and shapes do not change with the theme: measured once
      const l = (res.layout = await page.evaluate(js("layout-scan.js")));
      for (const k of ["misaligned", "cramped", "uneven", "blurry", "broken", "empty", "cut", "longLines", "parted", "headless", "fields", "pictures", "outside", "notices"]) for (const x of l[k]) add(k, x, where, x.replace(/[-+]?\d+(\.\d+)?/g, "#"));
      for (const x of l.accentLines.onNonLinks) add("coloured line, not a link", x, where);
      if (size === sizes[0]) {
        all.sections = l.sections;
        all.actions = await page.evaluate(() => { // one of each kind of button: a list of forty rows is one action
          const kinds = new Map(); for (const e of document.querySelectorAll("button,[role=button],input[type=submit]")) { const t = (e.getAttribute("aria-label") || e.innerText || e.value || "").trim().replace(/\s+/g, " "); if (!t || !e.checkVisibility()) continue; const k = `${e.className}|${e.parentElement?.className}|${e.parentElement?.tagName}`; kinds.set(k, [...(kinds.get(k) || []), t]); }
          return [...new Set([...kinds.values()].flatMap((v) => (v.length > 4 ? [`${v[0].slice(0, 30)} (and ${v.length - 1} like it)`] : v)))]; });
        all.scene = await page.evaluate(() => { const big = [...document.querySelectorAll("canvas")].some((c) => { const r = c.getBoundingClientRect(); return r.width * r.height > innerWidth * innerHeight * 0.3; }); return big ? `most of this page is one canvas, which these scans cannot see into. If it is a map or a 3D scene, run scene-scan.mjs (scenes.md)${window.sceneCheck ? "" : "; it has no window.sceneCheck yet, so ask for one now"}` : ""; });
        all.stands = await page.evaluate(js("weigh-scan.js"));
        await page.evaluate(js("wiring-snapshot.js")).catch(() => {}); all.wiring = await page.evaluate(() => window.wiringSnapshot?.items);
      }
      if (size === sizes[0] || (width < 600 && process.argv.includes("--press"))) { const s = (res.state = await stateScan(page, { press: pressing }));
        for (const k of ["flashes", "shifts", "silent", "jumps", "covered"]) for (const x of s[k]) add(k, x, where); }
      for (const t of (res.tables = await page.evaluate(js("table-scan.js")))) for (const x of t.found) add("table", `${t.table}: ${x}`, where);
      if (process.argv.includes("--press")) { await page.goto(url, { waitUntil: "load" }); await page.evaluate(() => { try { localStorage.clear(); } catch {} }); await page.reload(); await settle(page); } // pressing changed the page: picture it as a visitor finds it
    }
    if (width >= 600) { // the page to its end, cut where sections start, up to a screen and a half (two on a short window) a picture
      const { tall, tops } = await page.evaluate(async (step) => { // scroll through once, so what loads late is there
        for (let y = 0; y < document.documentElement.scrollHeight && y < 40000; y += step) { scrollTo({ top: y, behavior: "instant" }); await new Promise((r) => setTimeout(r, 40)); }
        scrollTo({ top: 0, behavior: "instant" }); await new Promise((r) => setTimeout(r, 120));
        return { tall: document.documentElement.scrollHeight, tops: [...document.querySelectorAll("header,main>*,section,article,aside,footer")].map((e) => Math.round(e.getBoundingClientRect().top + scrollY)) }; }, height);
      const most = Math.max(height * 1.5, 1400);
      for (let y = 0, n = 1; y < tall - 40; n++) { const next = y + most >= tall ? tall : Math.max(...tops.filter((v) => v > y + most * 0.6 && v <= y + most), 0) || Math.round(y + most);
        await shot(page, `part-${size}-${theme}-${String(n).padStart(2, "0")}`, { fullPage: true, clip: { x: 0, y, width, height: next - y } }); y = next; }
    }
    if (width < 600) { // (a phone has no hover: the state scan runs there only to press) the phone to its end, four screens to a picture
      await page.evaluate(() => scrollTo(0, 0)); const tall = await page.evaluate(() => document.documentElement.scrollHeight), pics = [];
      for (let y = 0; y < tall && pics.length < 60; y += height) { await page.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), y); await page.waitForTimeout(60); pics.push((await page.screenshot()).toString("base64")); }
      for (let i = 0; i < pics.length; i += 4) { const four = pics.slice(i, i + 4), sheet = await browser.newPage({ viewport: { width: four.length * (width + 4), height } });
        await sheet.setContent(`<body style="margin:0;display:flex;gap:4px;background:#f0f">${four.map((b) => `<img src="data:image/png;base64,${b}">`).join("")}`); await shot(sheet, `phone-${theme}-${i / 4 + 1}`); await sheet.close(); }
    }
    await page.close();
  }
  // More pages of the same site, side by side.
  const also = arg("also", "").split(",").map((s) => s.trim()).filter(Boolean);
  for (const size of also.length ? [sizes[0], ...sizes.filter((s) => parseInt(s) < 600).slice(0, 1)] : []) {
    const [width, height] = size.split("x").map(Number), cells = [];
    for (let i = 0; i < also.length; i += 4) cells.push(...(await Promise.all(also.slice(i, i + 4).map(async (part) => {
      const page = await browser.newPage({ viewport: { width, height }, colorScheme: themes[0] }), where = `${part} ${size}`;
      page.on("pageerror", (e) => add("console", String(e).slice(0, 160), where));
      const r = await page.goto(new URL(part, url).href, { waitUntil: "load" }).catch((e) => add("request", `${part}: ${String(e).slice(0, 120)}`, where));
      if (r && r.status() >= 400) add("request", `${r.status()}: ${part}`, where);
      await settle(page);
      const l = await page.evaluate(js("layout-scan.js")), c = await page.evaluate(js("contrast-scan.js"));
      for (const k of ["misaligned", "cramped", "uneven", "blurry", "broken", "empty", "cut", "sideways", "longLines", "parted", "fields"]) for (const x of l[k]) add(k, x, where, x.replace(/[-+]?\d+(\.\d+)?/g, "#"));
      for (const x of c.text) if (x.ratio < x.needs) add("contrast", `${x.ratio}:1 needs ${x.needs}, ${x.element} "${x.text}"`, where, x.element + x.fg + x.bg);
      // Leave out empty side margins, so a wide page is still readable in the sheet.
      const x = await page.evaluate(() => { const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), L = [], R = []; let n; while ((n = w.nextNode())) { if (!n.data.trim() || !n.parentElement.checkVisibility()) continue; const g = document.createRange(); g.selectNodeContents(n); for (const r of g.getClientRects()) if (r.width > 1 && r.right > 0 && r.left < innerWidth) { L.push(r.left); R.push(r.right); } } return { l: Math.max(0, Math.min(...L) - 40), r: Math.min(innerWidth, Math.max(...R) + 40), h: document.documentElement.scrollHeight }; });
      const cell = { part, pic: (await page.screenshot({ fullPage: true, clip: { x: x.l, y: 0, width: Math.max(200, x.r - x.l), height: x.h } })).toString("base64") };
      await page.close();
      return cell;
    }))));
    const each = width < 600 ? 5 : 3, w = width < 600 ? width : 840;
    for (let i = 0; i < cells.length; i += each) { const some = cells.slice(i, i + each), sheet = await browser.newPage({ viewport: { width: some.length * (w + 8), height: 60 } });
      await sheet.setContent(`<body style="margin:0;display:flex;gap:8px;align-items:start;background:#f0f">${some.map((c) => `<figure style="margin:0;width:${w}px"><figcaption style="font:16px Arial;background:#000;color:#fff;padding:4px">${c.part.replace(/[<&]/g, "")}</figcaption><img style="width:100%;display:block" src="data:image/png;base64,${c.pic}"></figure>`).join("")}`);
      await shot(sheet, `also-${width}-${i / each + 1}`, { fullPage: true }); await sheet.close(); }
  }
  // How it feels in use: focus rings, highlights, what moves while loading and scrolling. Then the same page on a phone.
  const [w, h] = sizes[0].split("x").map(Number), press = process.argv.includes("--press"), feel = await (await browser.newContext({ viewport: { width: w, height: h } })).newPage();
  const [s, t] = await Promise.all([smoothScan(feel, url, { press, shots: out }).catch((e) => ({ error: String(e) })), touchScan(browser, url, { press }).catch((e) => ({ error: String(e) }))]);
  all.smooth = s; all.touch = t;
  for (const [k, x] of [["smooth-scan", s], ["touch-scan", t]]) if (x.error) add("not run", `${k}: ${x.error.slice(0, 160)}`, "");
  for (const k of ["rings", "outlines", "covered", "flickers", "motion", "oddOnes", "bars"]) for (const x of s[k] || []) add(k, x, sizes[0]);
  for (const k of ["load", "scroll"]) { const m = s.shifts?.[k]; if (m && (m.score > 0.1 || m.jumps.length)) for (const x of m.jumps.length ? m.jumps : [`score ${m.score}`]) add(`moves on ${k} (score ${m.score}; real only if a second run shows it)`, x, sizes[0]); }
  for (const [k, x] of Object.entries(t)) if (Array.isArray(x)) for (const y of x) add(`phone, ${k}`, y, "phone");
  // What fixed sizes and a look miss: the page's own breakpoints, other views, the icons; then, with --press, what a press and a wrong value do.
  const no = (n) => (e) => { add("not run", `${n}: ${String(e).slice(0, 160)}`, ""); return null; };
  const [v, icons] = await Promise.all([viewScan(browser, url).catch(no("view-scan")), iconScan(browser, url, { site: process.argv.includes("--site") }).catch(no("icon-scan"))]);
  all.views = v; all.icons = icons;
  for (const x of v?.breaks || []) add("breakpoint", x, ""); for (const x of v?.views || []) add("after changing view", x, ""); for (const x of icons || []) add("icons", x, "");
  if (pressing) {
    const [p, f] = await Promise.all([pressScan(browser, url, { lanes: 3 }).catch(no("press-scan")), fieldScan(browser, url, { lanes: 3 }).catch(no("field-scan"))]);
    all.press = p; all.fields = f;
    for (const [k, x] of Object.entries(p || {})) if (Array.isArray(x)) for (const y of x) add(k, y, "");
    for (const [k, x] of Object.entries(f || {})) if (Array.isArray(x)) for (const y of x) add(`field, ${k}`, y, "");
  }
  if (process.argv.includes("--save")) { // after the presses, not beside them: on a server they would share its data
    all.saves = [];
    for (const part of ["", ...arg("also", "").split(",").map((s) => s.trim()).filter(Boolean)]) { // a form is often on another view than the first
      const o = await saveScan(browser, part ? new URL(part, url).href : url).catch(no("save-scan")); if (o) all.saves.push(`${part && `${part} `}${o.tried}`);
      for (const [k, x] of Object.entries(o || {})) if (Array.isArray(x)) for (const y of x) add(`saving, ${k}`, y, part);
    }
  }
  if (arg("beside")) await beside(firsts[sizes[0]]);
} finally { await browser.close(); }
writeFileSync(`${out}/scan.json`, JSON.stringify(all, null, 1));
const by = {}; for (const s of seen.values()) (by[s.kind] ||= []).push(s);
const everywhere = sizes.length * themes.length, SAY = { silent: "no answer to hover", parted: "number torn from its unit", headless: "table headings scroll away", pictures: "drawings with parts to press", cut: "outline cut off by its drawing", covered: "covered", notices: "a message narrower than what it sits on", noAnswer: "pressed, and nothing changed", likeHover: "chosen looks like pointed at", lost: "the choice cannot be seen", focusLost: "the keyboard is nowhere", moved: "moves what it should not", twice: "pressed twice", early: "closed before it had opened", backOpen: "still open after Back", notLinks: "opens an address and is not a link", swaps: "another button under the second press", through: "pressed twice in a dialog", slides: "the list moves under a still pointer", "saving, typingLost": "typing lost when another window saves", "saving, overwrote": "one window undoes the other", "saving, silentSave": "Save on leaving fails and says nothing", "saving, cut": "saving cuts long text", "field, changed": "field changed a value and said nothing", "field, lost": "field lost a good value", "field, limits": "field ignores its own limits", "field, short": "field cuts long text", "field, html": "field puts typed tags in the page", "field, wide": "field makes the page too wide" };
for (const [k, rows] of Object.entries(by)) { console.log(`${SAY[k] || k}: ${rows.length}`);
  for (const r of rows.slice(0, 10)) console.log(`  - ${r.text}${r.n > r.where.size ? ` (x${r.n})` : ""}${r.where.size === everywhere || ![...r.where].join("") ? "" : ` [${[...r.where].join(", ")}]`}`);
  if (rows.length > 10) console.log(`  - and ${rows.length - 10} more in scan.json`); }
const st = all[`${sizes[0]} ${themes[0]}`].state; console.log(`sections: ${all.sections.map((s) => `${s.section} (${s.height}px)`).join("; ").slice(0, 900)}`);
console.log(`hover: ${st.checked} tried of ${st.checked + st.left}, ${st.kinds} kinds. ${pictures} pictures in ${out}. ${((Date.now() - t0) / 1000).toFixed(0)} s`);
if (!axe) console.log("axe: not run (axe-core is not installed)");
if (all.scene) console.log(`scene: ${all.scene}`);
console.log(pressing ? `buttons: ${all.press?.tried}. Fields: ${all.fields?.tried}` : "buttons and fields: not tried (--press, with test data)");
console.log(`saving: ${all.saves ? `forms, ${all.saves.join("; ")}` : "not tried (--save, with test data)"}`);
if (all.stands.top.length) console.log(`stands out most: ${all.stands.top.map((s) => `"${s.name}" (${s.how})`).join(", ")}${all.stands.behind.length ? `. Behind a press: ${all.stands.behind.join(", ")}` : ""}`);
if (all.beside) console.log(`beside: ${all.beside}`);
const about = { url: process.argv[2], sections: all.sections.map((s) => s.section), actions: all.actions, stands: all.stands.top, app: process.argv.includes("--app") }, record = process.argv.includes("--no-record") ? findRecord(out, about.url) : startRecord(out, about);
if (record) console.log(sayRecord(record));
if (record && !begun) console.log(`Now, before any fix: fill ${about.app ? '"First", "Features"' : '"First"'} and "Choices" in that file (--beside <address> pictures a page next to this one, and does not have to wait). The next scan of this page waits for them.`);
