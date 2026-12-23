// view-scan.mjs, part of the production-pass skill (MIT).
//
// Two things a set of fixed window sizes misses. It needs a Playwright browser:
//
//   node view-scan.mjs <url or file>          or:   const found = await viewScan(browser, url);
//
//   breaks   the page's own width breakpoints, read from its stylesheets: at each one, and 1 px below, is it wider than the window?
//   views    after going to another view of the same page from half way down: does it start at its top, does the tab's title
//            change, and is the keyboard still somewhere on the page?
//
// Limits, said plainly: stylesheets from another site cannot be read. Only links are followed, never buttons. A link to a place
// on the same view is not another view. A finding is a candidate: look before changing anything.
import { createRequire } from "node:module";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

// Every width named in a media query, in px.
const widths = () => {
  const out = new Set(), read = (rules) => {
    for (const r of rules) {
      if (r.media) for (const m of r.media.mediaText.matchAll(/(min-|max-)?width\s*(?::|([<>])(=)?)\s*([\d.]+)(px|r?em)/g)) {
        const px = Number(m[4]) * (m[5] === "px" ? 1 : 16); // the width where the look changes
        out.add(Math.round(m[1] === "max-" || (m[2] === "<" && m[3]) ? px + 1 : px));
      }
      if (r.cssRules) read(r.cssRules);
    }
  };
  for (const s of document.styleSheets) try { read(s.cssRules); } catch {}
  return [...out].filter((w) => w > 320 && w <= 2560).sort((a, b) => a - b);
};

export async function breakScan(browser, url, { max = 10, settle = 300 } = {}) {
  const c = await browser.newContext({ viewport: { width: 1366, height: 800 } }), page = await c.newPage(), found = [];
  try {
    await page.goto(url, { waitUntil: "load" }); await page.waitForTimeout(settle);
    const all = await page.evaluate(widths);
    for (const w of all.slice(0, max)) for (const at of [w - 1, w]) {
      await page.setViewportSize({ width: at, height: 800 }); await page.waitForTimeout(120);
      const over = await page.evaluate(() => {
        const by = document.documentElement.scrollWidth - innerWidth; if (by <= 1) return null;
        const wide = [...document.querySelectorAll("body *")].filter((e) => e.checkVisibility() && e.getBoundingClientRect().right > innerWidth + 1).sort((a, b) => b.getBoundingClientRect().right - a.getBoundingClientRect().right)[0];
        return { by, who: wide ? `${wide.tagName.toLowerCase()}${wide.id ? "#" + wide.id : wide.classList[0] ? "." + wide.classList[0] : ""}` : "" };
      });
      if (over) found.push(`at ${at}px, ${at < w ? "just below" : "at"} its own breakpoint, the page is ${over.by}px too wide${over.who ? `, because of ${over.who}` : ""}`);
    }
    return { found, widths: all, left: Math.max(0, all.length - max) };
  } finally { await c.close(); }
}

export async function changeScan(browser, url, { max = 4, settle = 500 } = {}) {
  const c = await browser.newContext({ viewport: { width: 1366, height: 700 } }), page = await c.newPage(), found = [];
  let views = 0;
  try {
    const load = async () => { await page.goto("about:blank"); await page.goto(url, { waitUntil: "load" }); await page.waitForTimeout(settle); await page.evaluate(() => { window.__same = 1; }); };
    await load();
    const links = await page.evaluate(() => { const seen = new Set(); return [...document.querySelectorAll("a[href]")].map((a, i) => ({ i, to: a.href, text: (a.innerText || a.getAttribute("aria-label") || "").trim().slice(0, 30), a })).filter(({ a, to }) => a.checkVisibility() && a.target !== "_blank" && new URL(to, location.href).origin === location.origin && to !== location.href && !seen.has(to) && seen.add(to)).map(({ i, to, text }) => ({ i, to, text })); });
    for (const l of links) {
      if (views >= max) break;
      await load();
      const was = await page.evaluate((i) => {
        scrollTo({ top: Math.min(600, document.documentElement.scrollHeight), behavior: "instant" });
        const a = document.querySelectorAll("a[href]")[i]; if (!a) return null;
        const was = { y: scrollY, title: document.title, text: document.body.innerText, url: location.href };
        a.focus({ preventScroll: true }); a.click(); return was;
      }, l.i);
      if (!was) continue;
      await page.waitForTimeout(settle);
      const now = await page.evaluate(() => (window.__same ? { y: scrollY, title: document.title, text: document.body.innerText, url: location.href, lost: !document.activeElement || document.activeElement === document.body } : null)).catch(() => null);
      if (!now || now.url === was.url) continue; // another document, or no move at all
      const lines = new Set(was.text.split("\n").map((s) => s.trim()).filter(Boolean)), fresh = now.text.split("\n").map((s) => s.trim()).filter((s) => s && !lines.has(s));
      if (fresh.join("").length < 20) continue; // the same view, another place on it
      views++;
      const name = `"${l.text}"`;
      if (was.y > 100 && now.y > 100) found.push(`${name}: the new view opens ${Math.round(now.y)}px down, not at its top`);
      if (now.title === was.title) found.push(`${name}: the tab still says "${now.title.slice(0, 40)}"`);
      if (now.lost) found.push(`${name}: the keyboard is nowhere on the new view`);
    }
    return { found, views };
  } finally { await c.close(); }
}

export async function viewScan(browser, url, o = {}) {
  const [breaks, views] = await Promise.all([breakScan(browser, url, o), changeScan(browser, url, o)]);
  return { breaks: breaks.found, views: views.found, tried: `${breaks.widths.length - breaks.left} of ${breaks.widths.length} breakpoints, ${views.views} other views` };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE || "playwright-core"), a = process.argv[2];
  const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : { channel: "chrome" });
  try {
    for (const [k, v] of Object.entries(await viewScan(browser, existsSync(a) ? pathToFileURL(resolve(a)).href : a))) if (v.length) console.log(typeof v === "string" ? v : `${k}: ${v.length}\n${v.map((x) => `  - ${x}`).join("\n")}`);
  } finally { await browser.close(); }
}
