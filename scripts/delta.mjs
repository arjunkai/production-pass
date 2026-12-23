// delta.mjs, part of the production-pass skill (MIT). What a pass changed, and what it made worse.
//
//   node delta.mjs <before: url or file> <after: url or file> [--sizes 2560x1300,1366x700,390x844,320x640]
//
// Measures both versions the same way and prints only what is new in the second: faults that were not there,
// main buttons that lost their fill, a first screen that got fuller (more words, shorter rows, smaller text), and how
// far the page's frame moved (the width of its content and its height). Every line is put back or explained in the report.
// Fuller is measured because a pass drifts that way by itself: each addition is reasonable, and the page loses its calm.
//
// Limits, said plainly: it sees the page as it loads, so a fault that needs a press is missed. PLAYWRIGHT_CORE can
// point at a copy of playwright-core, CHROME at a browser.
import { findRecord, sayRecord } from "./record.mjs";
import { createRequire } from "node:module";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { touchScan } from "./touch-scan.mjs";

const js = (n) => readFileSync(new URL(n, import.meta.url), "utf8");
const KINDS = ["misaligned", "cramped", "uneven", "blurry", "broken", "empty", "cut", "sideways", "longLines", "parted", "headless", "fields"];
const same = (x) => x.replace(/[-+]?\d+(\.\d+)?/g, "#");

const measure = () => {
  const pen = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true });
  const light = (c) => { pen.clearRect(0, 0, 1, 1); pen.fillStyle = c; pen.fillRect(0, 0, 1, 1); const [r, g, b, a] = pen.getImageData(0, 0, 1, 1).data; return a < 128 ? null : (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255; };
  const ground = light(getComputedStyle(document.body).backgroundColor) ?? light(getComputedStyle(document.documentElement).backgroundColor) ?? 1, buttons = {};
  for (const e of document.querySelectorAll("button,a,[role=button],input[type=submit]")) {
    const r = e.getBoundingClientRect(), t = (e.innerText || e.value || "").trim().replace(/\s+/g, " ").slice(0, 40);
    if (!t || r.width < 8 || r.height < 20) continue;
    const f = light(getComputedStyle(e).backgroundColor), b = (buttons[t] ||= { n: 0, filled: 0 });
    b.n++;
    if (f !== null && Math.abs(f - ground) > 0.35) b.filled++; // stands out from the page: the look of a main button
  }
  // The width the content really takes, without the few things that stick out.
  const xs = [], w = document.createTreeWalker(document.querySelector("main,[role=main]") || document.body, NodeFilter.SHOW_TEXT);
  let n;
  while ((n = w.nextNode())) { if (!n.data.trim() || !n.parentElement?.checkVisibility?.()) continue; const g = document.createRange(); g.selectNodeContents(n); for (const r of g.getClientRects()) if (r.width > 1) xs.push([r.left, r.right]); }
  const L = xs.map((x) => x[0]).sort((a, b) => a - b), R = xs.map((x) => x[1]).sort((a, b) => a - b);
  // How full the first screen is: its words, the height of the rows that repeat, and the size most of its text has.
  const mid = (v) => v.sort((a, b) => a - b)[v.length >> 1] || 0, sizes = []; let words = 0;
  const t = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while ((n = t.nextNode())) { const e = n.parentElement, s = n.data.trim(); if (!s || !e?.checkVisibility?.({ opacityProperty: true, visibilityProperty: true })) continue; const g = document.createRange(); g.selectNodeContents(n); const r = g.getBoundingClientRect(); if (r.width < 2 || r.bottom < 0 || r.top > innerHeight) continue; const k = s.split(/\s+/).length; words += k; for (let i = 0; i < k; i++) sizes.push(parseFloat(getComputedStyle(e).fontSize)); }
  const sets = [...document.querySelectorAll("tbody,ul,ol,[role=list],[role=rowgroup]")].filter((l) => l.children.length > 3 && !l.closest("nav")).map((l) => [...l.children].map((c) => c.getBoundingClientRect()).filter((r) => r.height > 8 && r.width > 200).map((r) => r.height)).filter((h) => h.length > 3).sort((a, b) => b.length - a.length);
  return { words, row: Math.round(mid(sets[0] || [])), type: mid(sizes), buttons, width: xs.length ? Math.round(R[Math.floor((R.length - 1) * 0.98)] - L[Math.floor(L.length * 0.02)]) : 0, height: document.documentElement.scrollHeight };
};

export async function delta(browser, before, after, sizes = [[2560, 1300], [1366, 700], [390, 844], [320, 640]]) {
  const read = async (url, [width, height]) => {
    const page = await browser.newPage({ viewport: { width, height } });
    await page.goto(url, { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready.then(() => {}));
    await page.waitForTimeout(300);
    const layout = await page.evaluate(js("layout-scan.js")), contrast = await page.evaluate(js("contrast-scan.js")), more = await page.evaluate(measure);
    await page.close();
    return { ...more, faults: [...KINDS.flatMap((k) => (layout[k] || []).map((x) => `${k}: ${x}`)), ...contrast.text.filter((t) => t.ratio < t.needs).map((t) => `contrast: ${t.element} "${t.text}" ${t.ratio}:1, needs ${t.needs}`)] };
  };
  const worse = new Map(), add = (x, where) => worse.set(x, [...(worse.get(x) || []), where]);
  let frame = null, calm = null;
  await Promise.all(sizes.map(async (size, i) => {
    const [a, b] = await Promise.all([read(before, size), read(after, size)]), had = new Set(a.faults.map(same)), where = size.join("x");
    for (const f of new Set(b.faults)) if (!had.has(same(f))) add(f, where);
    for (const [t, x] of Object.entries(b.buttons)) { const was = a.buttons[t]; if (was?.filled && !x.filled) add(`lost its fill: "${t}" (${was.filled} of ${was.n} stood out before, 0 of ${x.n} now)`, where); }
    if (!i) {
      const up = Math.round(((b.words - a.words) / Math.max(a.words, 1)) * 100), row = a.row && b.row ? Math.round(((b.row - a.row) / a.row) * 100) : 0;
      calm = { words: [a.words, b.words, up], row: [a.row, b.row, row], type: [a.type, b.type] };
      if (up > 10 && b.words - a.words > 12) add(`fuller: ${b.words} words on the first screen, ${a.words} before (+${up}%). For each thing added: what does the person now do faster? If nothing, take it out`, where);
      if (row < -8) add(`fuller: rows ${b.row}px tall, ${a.row}px before (${row}%). Give the room back, unless the owner asked for more rows`, where);
      if (b.type < a.type - 0.4) add(`fuller: most text on the first screen is ${b.type}px, ${a.type}px before`, where);
      const p = (x, y) => (x ? Math.round(((y - x) / x) * 100) : 0); frame = { size: where, width: [a.width, b.width, p(a.width, b.width)], height: [a.height, b.height, p(a.height, b.height)] };
    }
  }));
  const [a, b] = await Promise.all([before, after].map((u) => touchScan(browser, u)));
  for (const k of ["cutOff", "split", "bigText", "sideways", "bars", "small"]) { const had = new Set((a[k] || []).map(same)); for (const x of b[k] || []) if (!had.has(same(x))) add(`${k}: ${x}`, "phone"); }
  return { worse: [...worse].map(([x, w]) => `${x} [${w.join(", ")}]`), frame, calm, still: Math.abs(frame.width[2]) <= 5 && Math.abs(frame.height[2]) <= 5 };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE || "playwright-core");
  const [before, after] = process.argv.slice(2, 4).map((x) => (existsSync(x) ? pathToFileURL(resolve(x)).href : x)), i = process.argv.indexOf("--sizes");
  const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : { channel: "chrome" });
  try {
    const d = await delta(browser, before, after, ...(i > 0 ? [process.argv[i + 1].split(",").map((s) => s.split("x").map(Number))] : []));
    console.log(d.worse.length ? `New in the second version, ${d.worse.length}:\n${d.worse.map((x) => `  - ${x}`).join("\n")}` : "Nothing new to put back.");
    const say = (n, [x, y, p]) => `${n} ${x} to ${y}px (${p > 0 ? "+" : ""}${p}%)`;
    console.log(`Frame at ${d.frame.size}: ${say("content width", d.frame.width)}, ${say("page height", d.frame.height)}.${d.still ? " It hardly moved, which is right unless section 0 named a change to it." : ""}`);
    console.log(`First screen: ${d.calm.words[0]} to ${d.calm.words[1]} words${d.calm.row[0] ? `, rows ${d.calm.row[0]} to ${d.calm.row[1]}px` : ""}.`);
    const rec = findRecord(resolve(process.argv[2])) || findRecord(resolve("x")); console.log(rec ? sayRecord(rec) : "record: none found. scan.mjs writes one; without it nobody can tell what was skipped.");
  } finally { await browser.close(); }
}
