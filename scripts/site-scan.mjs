// site-scan.mjs, part of the production-pass skill (MIT).
//
// Opens several pages of one website and compares them. It only looks: no press, no form. Needs a Playwright context:
//
//   node site-scan.mjs https://example.org/ https://example.org/menu        or, from a script:
//   import { siteScan } from "./site-scan.mjs";
//   const found = await siteScan(context, ["https://example.org/", "https://example.org/menu"]);
//
//   hollow       a page with almost nothing of its own on it
//   frames       a box from another site (a map, a menu) that drew nothing
//   blocked      a file or frame the browser refused
//   stuck        "Loading..." that never ends
//   ownStartsAt  how far down the page's own content starts, under what every page shares
//   garbled      broken characters
//   allPast      every date on the page has gone by
//   noMobile     no phone layout
//   moved, dead  outside links that now open another domain (read the title: is it still who the page says?), or do not open
//
// Limits, said plainly: outside links are fetched without a browser, so a site that blocks scripts can look dead.
// Only month-day-year dates are read. A finding is a candidate: look before changing anything.
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const MONTHS = "jan feb mar apr may jun jul aug sep oct nov dec".split(" ");
const SOCIAL = /facebook|instagram|twitter|x\.com|linkedin|youtube|tiktok|pinterest/;
const AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/140 Safari/537.36";

function readPage() {
  const vis = (e) => {
    const r = e.getBoundingClientRect(), s = getComputedStyle(e);
    return r.width > 1 && r.height > 1 && s.visibility !== "hidden" && s.display !== "none" && r.right > 0;
  };
  const texts = [];
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let n;
  while ((n = w.nextNode())) {
    const t = n.data.trim().replace(/\s+/g, " "), e = n.parentElement;
    if (!t || !vis(e) || e.closest("script,style,noscript")) continue;
    const g = document.createRange();
    g.selectNodeContents(n);
    texts.push([t, Math.round(g.getBoundingClientRect().top + scrollY)]);
  }
  const bare = (h) => h.replace(/^www\./, "");
  return {
    title: document.title,
    viewport: !!document.querySelector("meta[name=viewport]"),
    height: innerHeight,
    texts,
    media: [...document.querySelectorAll("img,video,canvas,iframe")]
      .filter((e) => vis(e) && e.getBoundingClientRect().height > 120)
      .map((e) => [e.currentSrc || e.src || e.tagName, Math.round(e.getBoundingClientRect().top + scrollY)]),
    links: [...new Set([...document.links]
      .filter((a) => a.protocol.startsWith("http") && bare(a.hostname) !== bare(location.hostname))
      .map((a) => a.href.split("#")[0]))],
  };
}

async function openPage(context, url, settle) {
  const p = await context.newPage(), blocked = new Set();
  p.on("requestfailed", (r) => {
    const e = r.failure()?.errorText || "";
    if (/mixed|BLOCKED/i.test(e) && ["document", "script", "stylesheet"].includes(r.resourceType()))
      blocked.add(`${r.resourceType()} ${r.url().slice(0, 90)} (${e})`);
  });
  await p.goto(url, { waitUntil: "load", timeout: 30000 }).catch(() => {});
  await p.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight * 0.8) {
      scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 150));
    }
    scrollTo(0, 0);
  }).catch(() => {});
  await p.waitForTimeout(settle);
  const d = await p.evaluate(readPage).catch(() => null);
  const frames = [];
  for (const h of await p.$$("iframe")) {
    const b = await h.boundingBox();
    if (!b || b.width < 120 || b.height < 80) continue;
    const f = await h.contentFrame(), src = await h.getAttribute("src");
    if (src && f && /^(about:blank|chrome-error)/.test(f.url() || "about:blank"))
      frames.push(`${Math.round(b.width)}x${Math.round(b.height)} box with nothing in it: ${src.slice(0, 80)}`);
  }
  await p.close();
  return { url, blocked: [...blocked], frames, ...d };
}

async function checkLink(u, out) {
  const base = (h) => h.replace(/^www\./, "").split(".").slice(-2).join(".");
  try {
    const r = await fetch(u, { redirect: "follow", signal: AbortSignal.timeout(12000), headers: { "user-agent": AGENT } });
    const html = await r.text();
    const title = (html.match(/<title[^>]*>([^<]*)/i) || [])[1]?.trim().slice(0, 80);
    if ([404, 410].includes(r.status)) out.dead.push(`${u}: ${r.status}`);
    if (base(new URL(r.url).hostname) !== base(new URL(u).hostname))
      out.moved.push(`${u} now opens ${new URL(r.url).hostname} "${title}"`);
  } catch (e) {
    out.dead.push(`${u}: ${e.cause?.code || e.name}`);
  }
}

export async function siteScan(context, urls, { settle = 7000, links = true, today = new Date() } = {}) {
  const pages = await Promise.all(urls.map((u) => openPage(context, u, settle)));
  const ok = pages.filter((p) => p.texts), count = {};
  for (const p of ok) for (const t of new Set([...p.texts, ...p.media].map((x) => x[0]))) count[t] = (count[t] || 0) + 1;
  const shared = Math.max(2, Math.ceil(ok.length / 2)); // on half the pages or more: part of the frame
  const report = ok.map((p) => {
    const own = p.texts.filter(([t]) => count[t] < shared);
    const ownMedia = p.media.filter(([s]) => count[s] < shared);
    const chars = own.reduce((s, [t]) => s + t.length, 0);
    const all = p.texts.map((x) => x[0]).join(" ");
    const dates = [...all.matchAll(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.? +(\d{1,2}),? +(20\d\d)/gi)]
      .map((m) => new Date(+m[3], MONTHS.indexOf(m[1].toLowerCase()), +m[2])).sort((a, b) => b - a);
    const first = Math.min(...[...own, ...ownMedia].map((x) => x[1]).filter((y) => y > 0));
    return {
      url: p.url,
      noMobile: !p.viewport,
      ownChars: chars,
      hollow: chars < 80 && !ownMedia.length,
      ownStartsAt: ok.length > 2 && Number.isFinite(first) ? `${first}px (${(first / p.height).toFixed(1)} screens)` : "",
      stuck: p.texts.map((x) => x[0]).filter((t) => /^(loading|please wait)\b/i.test(t) && t.length < 40),
      blocked: p.blocked,
      frames: p.frames,
      garbled: [...new Set(p.texts.map((x) => x[0]).filter((t) => /\uFFFD|\u00C3[\u0080-\u00BF]|\u00E2\u20AC|\u00C2[\u00A0-\u00BF]|[A-Za-z]\u00AB[ -]/.test(t)))].slice(0, 5),
      allPast: dates.length > 1 && dates[0] < new Date(today.getFullYear(), today.getMonth(), today.getDate()) ? `${dates.length} dates, the latest ${dates[0].toDateString()}` : "",
    };
  });
  const out = { report, moved: [], dead: [], linksChecked: 0 };
  if (links) {
    const list = [...new Set(ok.flatMap((p) => p.links))].filter((u) => !SOCIAL.test(u));
    out.linksChecked = list.length;
    for (let i = 0; i < list.length; i += 8) await Promise.all(list.slice(i, i + 8).map((u) => checkLink(u, out)));
  }
  return out;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE || "playwright-core");
  const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : { channel: "chrome" });
  try {
    const d = await siteScan(await browser.newContext(), process.argv.slice(2));
    for (const p of d.report) { const said = Object.entries(p).filter(([k, v]) => !["url", "ownChars"].includes(k) && (Array.isArray(v) ? v.length : v)); console.log(p.url); for (const [k, v] of said) console.log(`  ${k}: ${Array.isArray(v) ? v.join("; ") : v}`); }
    console.log(`Outside links: ${d.linksChecked} opened, ${d.moved.length} now at another domain, ${d.dead.length} dead.`);
    for (const x of [...d.moved, ...d.dead]) console.log(`  - ${x}`);
  } finally { await browser.close(); }
}
