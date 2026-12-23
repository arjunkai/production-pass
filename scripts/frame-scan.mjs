// frame-scan.mjs, part of the production-pass skill (MIT).
//
// An animation can start and end right and still flash in the middle. This presses one thing, stops what moves at six moments,
// and puts the pictures side by side. Then it lets it run and counts the slow frames. It needs a Playwright browser:
//
//   node frame-scan.mjs <url or file> --press "text or selector" [--out strip.png]
//   const found = await frameScan(browser, url, { press: "#save", out: "strip.png" });
//
//   flash    a colour or an opacity that goes well outside its own start and end half way
//   slow     frames over 20 ms while it runs for real. Measure it alone: anything else running makes this worse
//   loops    it never ends
//
// Look at the strip: what is leaving fades in its own colour, what is arriving never disappears first, and one thing draws the eye.
// Only animations and transitions made with CSS or element.animate() can be stopped; one drawn by a script is only timed.
import { createRequire } from "node:module";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export async function frameScan(browser, url, { press, out, size = [1366, 800], settle = 400, steps = [0, 0.1, 0.25, 0.5, 0.75, 1] } = {}) {
  const c = await browser.newContext({ viewport: { width: size[0], height: size[1] } }), page = await c.newPage(), pics = [];
  try {
    const target = () => (/^[#.[]|[>:=]/.test(press) ? page.locator(press).first() : page.getByText(press, { exact: false }).first());
    const load = async () => { await page.goto(url, { waitUntil: "load" }); await page.waitForTimeout(settle); await target().hover(); await page.waitForTimeout(300); };
    await load();
    // Stop everything on the first frame after the press, before it has gone anywhere.
    await page.evaluate(() => { const old = new Set(document.getAnimations()); window.__an = []; addEventListener("click", () => requestAnimationFrame(() => { window.__an = document.getAnimations().filter((a) => !old.has(a)); for (const a of window.__an) a.pause(); }), { once: true, capture: true }); });
    await target().click(); await page.waitForTimeout(120);
    const about = await page.evaluate(() => { const end = window.__an.map((a) => a.effect.getComputedTiming().endTime).filter(Number.isFinite); return { n: window.__an.length, ms: Math.round(Math.max(0, ...end)), loops: window.__an.filter((a) => !Number.isFinite(a.effect.getComputedTiming().endTime)).length }; });
    const looks = [];
    if (about.ms) for (const s of steps) {
      looks.push(await page.evaluate((t) => {
        for (const a of window.__an) a.currentTime = Math.min(t, Number.isFinite(a.effect.getComputedTiming().endTime) ? a.effect.getComputedTiming().endTime : t) - (t ? 0.01 : 0);
        const pen = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true });
        const rgb = (v) => { pen.clearRect(0, 0, 1, 1); pen.fillStyle = v; pen.fillRect(0, 0, 1, 1); return [...pen.getImageData(0, 0, 1, 1).data]; };
        return [...new Set(window.__an.map((a) => a.effect.target))].map((e) => { const s = getComputedStyle(e); return { name: `${e.tagName.toLowerCase()} "${(e.innerText || e.id || "").trim().slice(0, 24)}"`, opacity: [Number(s.opacity) * 255], background: rgb(s.backgroundColor), text: rgb(s.color), fill: s.fill.startsWith("url") ? [0] : rgb(s.fill), outline: rgb(s.outlineColor) }; });
      }, about.ms * s));
      if (out) pics.push((await page.screenshot()).toString("base64"));
    }
    const flash = [];
    if (looks.length) looks[0].forEach((_, i) => { for (const k of ["opacity", "background", "text", "fill", "outline"]) { const v = looks.map((l) => l[i]?.[k]).filter(Boolean); let worst = 0, when = 0; v.slice(1, -1).forEach((now, n) => now.forEach((x, ch) => { const [a, b] = [v[0][ch], v.at(-1)[ch]], off = Math.max(Math.min(a, b) - x, x - Math.max(a, b)); if (off > worst) { worst = off; when = n + 1; } })); if (worst > 40) flash.push(`${looks[0][i].name}: its ${k} jumps away at ${Math.round(about.ms * steps[when])} ms and comes back`); } });
    if (out && pics.length) { const w = 560, sheet = await c.newPage(); await sheet.setViewportSize({ width: 3 * (w + 8), height: 400 }); await sheet.setContent(`<body style="margin:0;display:grid;grid-template-columns:repeat(3,${w}px);gap:8px;background:#f0f">${pics.map((p, i) => `<figure style="margin:0"><figcaption style="font:16px Arial;background:#000;color:#fff;padding:4px">${Math.round(about.ms * steps[i])} ms</figcaption><img style="width:100%;display:block" src="data:image/png;base64,${p}"></figure>`).join("")}`); await sheet.screenshot({ path: out, fullPage: true }); await sheet.close(); }
    await load();
    await page.evaluate((ms) => { window.__fr = []; addEventListener("click", () => { let last = performance.now(); const end = last + ms; const tick = (t) => { window.__fr.push(t - last); last = t; if (t < end) requestAnimationFrame(tick); }; requestAnimationFrame(tick); }, { once: true, capture: true }); }, Math.max(about.ms, 300));
    await target().click(); await page.waitForTimeout(Math.max(about.ms, 300) + 200);
    const slow = await page.evaluate(() => window.__fr.slice(1).filter((d) => d > 20).map(Math.round));
    return { ...about, flash, slow, frames: pics.length };
  } finally { await c.close(); }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE || "playwright-core"), a = process.argv[2], arg = (n) => { const i = process.argv.indexOf(`--${n}`); return i < 0 ? undefined : process.argv[i + 1]; };
  if (!arg("press")) { console.log('say what to press: --press "Save" or --press "#save"'); process.exit(1); }
  const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : { channel: "chrome" });
  try {
    const r = await frameScan(browser, existsSync(a) ? pathToFileURL(resolve(a)).href : a, { press: arg("press"), out: resolve(arg("out") || "frames.png") });
    console.log(`${r.n} animation(s), ${r.ms} ms${r.loops ? `, ${r.loops} that never end` : ""}. ${r.frames ? `${r.frames} pictures in ${arg("out") || "frames.png"}: look at them.` : "Nothing here can be stopped and pictured."}`);
    for (const f of r.flash) console.log(`  - ${f}`);
    if (r.slow.length) console.log(`  - ${r.slow.length} slow frame(s), the longest ${Math.max(...r.slow)} ms`);
  } finally { await browser.close(); }
}
