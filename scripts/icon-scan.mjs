// icon-scan.mjs, part of the production-pass skill (MIT).
//
// The logo where nobody looks for it: the browser tab, the phone's home screen, a shared link. It needs a Playwright browser:
//
//   node icon-scan.mjs <url or file> [--app]          or:   const found = await iconScan(browser, url, { site: true });
//
//   Reports: no tab icon, or one that does not load; one that cannot be seen on a light or a dark tab; one that is not square; and,
//   for a public website (not with --app), no home-screen icon, no share image, or one that does not load.
//
// It says nothing about whether the logo is good: websites.md, section 5. A finding is a candidate.
import { createRequire } from "node:module";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

// What the browser draws behind an icon in a tab, light and dark (Chrome's own colours, active and not).
const TABS = { light: ["#ffffff", "#dee1e6"], dark: ["#3c3c3c", "#1f1f1f"] };

export async function iconScan(browser, url, { site = true } = {}) {
  const found = [], pages = {};
  try {
    for (const theme of ["light", "dark"]) { const c = await browser.newContext({ colorScheme: theme }); pages[theme] = await c.newPage(); await pages[theme].goto(url, { waitUntil: "load" }); }
    const page = pages.light;
    const has = await page.evaluate(() => { const l = (s) => [...document.querySelectorAll(s)].map((e) => e.href || e.content || ""); return { icons: l('link[rel~="icon" i]'), touch: l('link[rel="apple-touch-icon" i],link[rel="apple-touch-icon-precomposed" i]'), share: l('meta[property="og:image"],meta[name="twitter:image"]'), web: /^http/.test(location.protocol), root: location.origin + "/favicon.ico" }; });
    const get = async (u) => {
      if (!u) return null;
      if (/^data:/.test(u)) return u;
      const full = new URL(u, url).href;
      if (/^file:/.test(full)) return existsSync(fileURLToPath(full)) ? full : null;
      const r = await page.request.get(full, { timeout: 8000 }).catch(() => null), type = r?.headers()["content-type"] || "";
      return r?.ok() && !/text\/html/.test(type) ? `data:${type || "image/x-icon"};base64,${(await r.body()).toString("base64")}` : null;
    };
    const named = has.icons.length ? has.icons : has.web ? [has.root] : [], loaded = [];
    for (const u of named) { const d = await get(u); if (d) loaded.push([u, d]); else if (has.icons.length) found.push(`tab icon does not load: ${u.slice(0, 90)}`); }
    if (!named.length || (!has.icons.length && !loaded.length)) found.push("no tab icon: the tab shows the browser's blank page");
    const last = loaded.find(([u]) => /\.svg|image\/svg/.test(u)) || loaded.at(-1); // browsers take the SVG when there is one
    if (last) for (const [theme, colours] of Object.entries(TABS)) {
      const r = await pages[theme].evaluate(async ([src, colours]) => {
        const img = new Image(); img.src = src; try { await img.decode(); } catch { return { broken: true }; }
        const c = Object.assign(document.createElement("canvas"), { width: 16, height: 16 }), x = c.getContext("2d", { willReadFrequently: true });
        const lum = (r, g, b) => { const f = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
        const seen = colours.map((bg) => { x.fillStyle = bg; x.fillRect(0, 0, 16, 16); const b = lum(...x.getImageData(0, 0, 1, 1).data); x.drawImage(img, 0, 0, 16, 16); const d = x.getImageData(0, 0, 16, 16).data; let n = 0; for (let i = 0; i < d.length; i += 4) { const l = lum(d[i], d[i + 1], d[i + 2]); if ((Math.max(l, b) + 0.05) / (Math.min(l, b) + 0.05) >= 1.8) n++; } return n / 256; });
        return { seen: Math.min(...seen), shape: img.naturalWidth && img.naturalHeight ? img.naturalWidth / img.naturalHeight : 1 };
      }, [last[1], colours]).catch(() => null); // a file on disk cannot always be read back
      if (!r) continue;
      if (r.broken) { found.push("tab icon does not draw"); break; }
      if (r.seen < 0.06) found.push(`tab icon nearly vanishes on a ${theme} tab (${Math.round(r.seen * 100)}% of it can be seen)`);
      if (theme === "light" && Math.abs(r.shape - 1) > 0.05) found.push(`tab icon is not square (${r.shape.toFixed(2)} to 1)`);
    }
    if (site) for (const [k, list, none] of [["home-screen icon", has.touch, "no home-screen icon (apple-touch-icon, 180 x 180): a phone uses a small picture of the page"], ["share image", has.share, "no share image (og:image): a shared link shows no picture"]]) {
      if (!list.length) found.push(none); else for (const u of new Set(list)) if (!(await get(u))) found.push(`${k} does not load: ${u.slice(0, 90)}`);
    }
    return found;
  } finally { for (const p of Object.values(pages)) await p.context().close(); }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE || "playwright-core"), a = process.argv[2];
  const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : { channel: "chrome" });
  try { const f = await iconScan(browser, existsSync(a) ? pathToFileURL(resolve(a)).href : a, { site: !process.argv.includes("--app") }); console.log(f.length ? f.map((x) => `  - ${x}`).join("\n") : "icons: nothing found"); } finally { await browser.close(); }
}
