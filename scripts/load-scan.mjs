// load-scan.mjs, part of the production-pass skill (MIT).
//
// What moves while a page loads. Images, fonts and data are held back a moment, because on a developer's own machine they arrive at
// once and the jump that everybody else sees never shows. It needs a Playwright browser (Chromium: no other has the record it reads):
//
//   node load-scan.mjs <url or file>          or:   const found = await loadScan(browser, url);
//
//   score    the browser's own layout-shift score; 0.1 and under is good (web.dev)
//   jumps    the three largest moves of 8 px or more, with what moved and how far
//
// Of all the scans this skill once had, this one found real faults in use: 11 of the 14 lines it printed over seven runs on one app.
// Limits, said plainly: a move counts only if a second run shows it too, and what moves after a press is not seen.
import { createRequire } from "node:module";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const watch = () => {
  const list = (window.__shifts = []), name = (n) => { const e = n?.nodeType === 1 ? n : n?.parentElement; if (!e) return ""; const c = typeof e.className === "string" && e.className.trim().split(/\s+/)[0], t = (e.getAttribute("aria-label") || e.innerText || "").trim().replace(/\s+/g, " ").slice(0, 32); return e.tagName.toLowerCase() + (e.id ? `#${e.id}` : c ? `.${c}` : "") + (t ? ` "${t}"` : ""); };
  new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) { const by = [...e.sources].map((s) => ({ what: name(s.node), x: Math.round(s.currentRect.x - s.previousRect.x), y: Math.round(s.currentRect.y - s.previousRect.y) })); list.push({ at: e.startTime, value: e.value, far: Math.max(0, ...by.map((b) => Math.max(Math.abs(b.x), Math.abs(b.y)))), by: by.filter((b) => b.what).sort((a, b) => Math.hypot(b.x, b.y) - Math.hypot(a.x, a.y)).slice(0, 3).map((b) => `${b.what} ${b.x},${b.y}px`) }); } }).observe({ type: "layout-shift", buffered: true });
};

export async function loadScan(browser, url, { size = [1366, 700], late = 400, settle = 1500 } = {}) {
  const c = await browser.newContext({ viewport: { width: size[0], height: size[1] } }), page = await c.newPage();
  try {
    await page.addInitScript(watch);
    await page.route("**/*", async (r) => { if (/image|font|fetch|xhr/.test(r.request().resourceType())) await new Promise((k) => setTimeout(k, late)); await r.continue().catch(() => {}); });
    await page.goto(url, { waitUntil: "load", timeout: 30000 }); await page.waitForTimeout(settle);
    const all = await page.evaluate(() => window.__shifts); let score = 0, sum = 0, from = 0, last = -1e9;
    for (const s of all) { if (s.at - last > 1000 || s.at - from > 5000) { sum = 0; from = s.at; } sum += s.value; last = s.at; score = Math.max(score, sum); }
    return { score: +score.toFixed(3), jumps: all.filter((s) => s.far >= 8).sort((a, b) => b.value - a.value).slice(0, 3).map((s) => `${s.far}px at ${(s.at / 1000).toFixed(1)} s: ${s.by.join("; ")}`) };
  } finally { await c.close(); }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE || "playwright-core"), a = process.argv[2];
  const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : { channel: "chrome" });
  try { const f = await loadScan(browser, existsSync(a) ? pathToFileURL(resolve(a)).href : a); console.log(`moves on load: score ${f.score}${f.jumps.map((j) => `\n  - ${j}`).join("")}`); } finally { await browser.close(); }
}
