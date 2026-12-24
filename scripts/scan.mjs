// scan.mjs, part of the production-pass skill (MIT). The few checks a script does well, and the pictures, in one command:
//
//   node scan.mjs <url or file> [--out folder] [--sizes 2560x1300,1366x700,390x844] [--themes light,dark] [--theme-js "js run with THEME"]
//                 [--also "#lesson-2,/about"] [--site]
//
//   moves on load   what jumps while the page opens (load-scan.mjs)
//   console         errors and warnings; request: files and data that failed to load
//   sideways        the page is wider than the window, and what sticks out
//   axe             contrast, names and labels, by axe-core if it is on this computer (axe-scan.mjs). It says so if it is not
//
// Nothing is pressed, typed or saved, and an empty list is not a pass. Until 2.0.0 this ran twelve more scripts. Over seven runs on one app they
// printed 275 lines about layout, contrast, hovering and phones, of which 5 were real, and the ones that pressed and saved tested nothing. They are gone.
//
// `--also` takes more pages or views of the same site, at the first size and on the phone. `--site` adds a public website's icons and share image.
// Pictures: the first screen at each size and theme, and the page to its end (cut where sections start; the phone four screens side by side).
// PLAYWRIGHT_CORE can point at a copy of playwright-core, AXE_CORE at axe.min.js, CHROME at a browser.
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { axeScan } from "./axe-scan.mjs";
import { iconScan } from "./icon-scan.mjs";
import { loadScan } from "./load-scan.mjs";
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE || "playwright-core");
const arg = (n, d) => { const i = process.argv.indexOf(`--${n}`); return i < 0 ? d : process.argv[i + 1]; }, has = (n) => process.argv.includes(`--${n}`);
const url = /^(https?|file):/.test(process.argv[2]) ? process.argv[2] : pathToFileURL(resolve(process.argv[2])).href;
const out = resolve(arg("out", "scan-out")), sizes = arg("sizes", "2560x1300,1366x700,390x844").split(","), themes = arg("themes", "light,dark").split(",");
const also = arg("also", "").split(",").map((s) => s.trim()).filter(Boolean), all = {}, firsts = {}, seen = new Map(), t0 = Date.now(); let pictures = 0, axe = null, tested = 0, looked = 0;
mkdirSync(out, { recursive: true });
const add = (kind, text, where, key = text) => { const k = `${kind}|${key}`; if (!seen.has(k)) seen.set(k, { kind, text, where: new Set() }); seen.get(k).where.add(where); };
const settle = (p) => p.evaluate(async () => { await document.fonts.ready; await Promise.race([new Promise((r) => setTimeout(r, 1500)), Promise.all(document.getAnimations().filter((a) => a.effect?.getComputedTiming().endTime !== Infinity).map((a) => a.finished.catch(() => {})))]); });
const shot = async (p, name, opt = {}) => { pictures++; await p.screenshot({ path: `${out}/${name}.png`, ...opt }); };
const own = (u) => { try { return !/^https?:/.test(u) || new URL(u).host === new URL(url).host; } catch { return true; } };

// Run in the page: what sticks out of the window, and the page's sections in order.
const sideways = () => {
  const by = document.documentElement.scrollWidth - document.documentElement.clientWidth; if (by <= 1) return null;
  const who = [...document.querySelectorAll("body *")].filter((e) => e.checkVisibility() && e.getBoundingClientRect().right > document.documentElement.clientWidth + 1).sort((a, b) => b.getBoundingClientRect().right - a.getBoundingClientRect().right)[0];
  return { by, who: who ? `${who.tagName.toLowerCase()}${who.id ? `#${who.id}` : who.classList[0] ? `.${who.classList[0]}` : ""} "${(who.innerText || "").trim().replace(/\s+/g, " ").slice(0, 32)}"` : "" };
};
const look = () => {
  const big = (e) => e.checkVisibility() && e.getBoundingClientRect().height > 24, name = (e) => e.querySelector("h1,h2,h3")?.innerText.trim().replace(/\s+/g, " ").slice(0, 40) || `${e.tagName.toLowerCase()}${e.id ? `#${e.id}` : e.classList[0] ? `.${e.classList[0]}` : ""}`;
  let parts = [...document.querySelectorAll("header,main>*,section,article,aside,footer,nav,[role=region]")].filter(big);
  if (!parts.length) for (parts = [document.body]; parts.length === 1 && [...parts[0].children].some(big); ) parts = [...parts[0].children].filter(big); // a page of plain divs
  const canvas = [...document.querySelectorAll("canvas")].some((c) => { const r = c.getBoundingClientRect(); return r.width * r.height > innerWidth * innerHeight * 0.3; });
  return { sections: [...new Set(parts.map(name))].slice(0, 24), bare: document.body.innerText.trim().length < 20 && ![...document.querySelectorAll("canvas,img,input,button,a")].some((e) => e.checkVisibility()), canvas, hook: !!window.sceneCheck };
};

const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : { channel: "chrome" });
async function visit(part, size, theme) {
  const [width, height] = size.split("x").map(Number), where = `${part && `${part} `}${size} ${theme}`, tag = part && `${part.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "") || "also"}-`;
  const page = await browser.newPage({ viewport: { width, height }, colorScheme: theme });
  try {
    page.on("console", (m) => { if (["error", "warning"].includes(m.type()) && own(m.location()?.url || "")) add("console", m.text().slice(0, 160), where); }); // not what an embedded player says to itself
    page.on("pageerror", (e) => add("console", String(e).slice(0, 160), where));
    page.on("requestfailed", (r) => add("request", `failed: ${r.url().slice(0, 120)}`, where));
    page.on("response", (r) => r.status() >= 400 && add("request", `${r.status()}: ${r.url().slice(0, 120)}`, where));
    await page.goto(part ? new URL(part, url).href : url, { waitUntil: "load" });
    if (arg("theme-js")) await page.evaluate(`const THEME=${JSON.stringify(theme)};${arg("theme-js")}`);
    await settle(page);
    const it = await page.evaluate(look); all[where] = it; all.main ||= it; looked++;
    if (it.bare) { add("nothing to test", "the page showed almost nothing. Is it running, signed in and loaded? This is not a pass: do it by hand", where, "bare"); }
    else tested++;
    const pic = (await page.screenshot({ path: `${out}/first-${tag}${size}-${theme}.png` })).toString("base64"), key = part + size; pictures++;
    if (theme === themes[0]) firsts[key] = pic; else if (firsts[key] === pic) { add("theme", `${theme} looks the same as ${themes[0]}: no ${theme} theme, or it is switched in the page (--theme-js)`, where, "same"); return false; }
    const wide = await page.evaluate(sideways); if (wide) add("sideways", `${wide.by}px wider than the window${wide.who ? `, because of ${wide.who}` : ""}`, where, wide.who);
    try {
      let a = await axeScan(page); axe ??= !!a;
      if (a?.length) { await page.waitForTimeout(1000); a = await axeScan(page); } // a page caught half way through a fade reads as faint text
      for (const v of a || []) add("axe", `${v.id}: ${v.help}, ${v.n} element(s), first ${v.first}`, where, v.id + v.first);
    } catch (e) { add("not run", `axe: ${String(e).slice(0, 120)}. Do contrast and names by hand`, where, "axe"); }
    if (width >= 600) { // to its end, cut where sections start, up to a screen and a half a picture
      const { tall, tops } = await page.evaluate(async (step) => { // scroll through once, so what loads late is there
        for (let y = 0; y < document.documentElement.scrollHeight && y < 40000; y += step) { scrollTo({ top: y, behavior: "instant" }); await new Promise((r) => setTimeout(r, 40)); }
        scrollTo({ top: 0, behavior: "instant" }); await new Promise((r) => setTimeout(r, 120));
        return { tall: document.documentElement.scrollHeight, tops: [...document.querySelectorAll("header,main>*,section,article,aside,footer")].map((e) => Math.round(e.getBoundingClientRect().top + scrollY)) }; }, height);
      const most = Math.max(height * 1.5, 1400);
      for (let y = 0, n = 1; y < tall - 40; n++) { const next = y + most >= tall ? tall : Math.max(...tops.filter((v) => v > y + most * 0.6 && v <= y + most), 0) || Math.round(y + most); await shot(page, `part-${tag}${size}-${theme}-${String(n).padStart(2, "0")}`, { fullPage: true, clip: { x: 0, y, width, height: next - y } }); y = next; }
    } else {
      const tall = await page.evaluate(() => document.documentElement.scrollHeight), pics = [];
      for (let y = 0; y < tall && pics.length < 60; y += height) { await page.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), y); await page.waitForTimeout(60); pics.push((await page.screenshot()).toString("base64")); }
      for (let i = 0; i < pics.length; i += 4) { const four = pics.slice(i, i + 4), sheet = await browser.newPage({ viewport: { width: four.length * (width + 4), height } });
        await sheet.setContent(`<body style="margin:0;display:flex;gap:4px;background:#f0f">${four.map((b) => `<img src="data:image/png;base64,${b}">`).join("")}`); await shot(sheet, `phone-${tag}${theme}-${i / 4 + 1}`); await sheet.close(); }
    }
  } catch (e) { add("not run", `the page: ${String(e).split("\n")[0].slice(0, 160)}. This is not a pass: do it by hand`, where); } finally { await page.close(); }
  return true;
}
try {
  for (const theme of themes) for (const size of sizes) if (!(await visit("", size, theme))) break;
  for (const part of also) for (const size of new Set([sizes[0], ...sizes.filter((s) => parseInt(s) < 600).slice(0, 1)])) await visit(part, size, themes[0]);
  for (const part of ["", ...also]) try { // alone, one page at a time: anything beside it makes a page load differently
    const f = await loadScan(browser, part ? new URL(part, url).href : url, { size: sizes[0].split("x").map(Number) }); all[`moves ${part}`.trim()] = f;
    if (f.score > 0.1 || f.jumps.length) for (const x of f.jumps.length ? f.jumps : [`score ${f.score}`]) add("moves on load (real only if a second run shows it)", `${x} (score ${f.score})`, part);
  } catch (e) { add("not run", `moves on load: ${String(e).split("\n")[0].slice(0, 120)}. Watch the page open by hand`, part, `moves${part}`); }
  if (has("site")) for (const x of (all.icons = await iconScan(browser, url, { site: true }).catch((e) => [`not run: ${String(e).slice(0, 120)}`]))) add("icons", x, "");
} finally { await browser.close(); }
writeFileSync(`${out}/scan.json`, JSON.stringify(all, null, 1));
const by = {}, views = sizes.length * themes.length; for (const s of seen.values()) (by[s.kind] ||= []).push(s);
for (const [k, rows] of Object.entries(by)) { console.log(`${k}: ${rows.length}`);
  for (const r of rows.slice(0, 10)) { const w = [...r.where].filter(Boolean); console.log(`  - ${r.text}${!w.length || (w.length === views && !also.length) ? "" : ` [${w.join(", ")}]`}`); }
  if (rows.length > 10) console.log(`  - and ${rows.length - 10} more`); }
console.log(`looked at: ${1 + also.length} page(s), ${tested} of ${looked} views with something on them. ${pictures} pictures in ${out}. ${((Date.now() - t0) / 1000).toFixed(0)} s`);
console.log(axe ? "axe: run. It finds part of the problems: keyboard, focus and zoom are done by hand" : `axe: not run (${axe === false ? "axe-core is not on this computer: npm i --no-save axe-core, or AXE_CORE" : "no page to run it on"}). Contrast and names were not checked: do them by hand`);
if (all.main?.sections.length) console.log(`sections: ${all.main.sections.join("; ").slice(0, 600)}`);
if (all.main?.canvas) console.log(`scene: most of this page is one canvas, which this scan cannot see into. If it is a map or a 3D scene, see scenes.md${all.main.hook ? "" : "; it has no window.sceneCheck yet, so ask for one now"}`);
console.log("pressing, typing, saving, two windows, slow services: not done by any script. Do them by hand.");
