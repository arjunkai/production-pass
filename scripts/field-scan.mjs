// field-scan.mjs, part of the production-pass skill (MIT).
//
// Types odd values into every field with real keys, leaves the field, and reports what changed without a word.
// What must always hold: the field shows what was typed, or something beside it says why not. It needs a Playwright browser:
//
//   node field-scan.mjs <url or file>          or:   const found = await fieldScan(browser, url);
//
//   changed   the value became a different one and nothing said so ("3.5 became 35")
//   lost      a wrong value wiped the good one that was there, and nothing said so
//   limits    a value outside the field's own limits was taken, and nothing will stop it
//   short     long text was cut off, and nothing said so
//   html      typed tags became part of the page
//   wide      the page became wider than the window
//   errors    script errors while typing
//
// Limits, said plainly: it never submits, so an error shown only on submit is not seen. Test data only: an app may save a field
// as it is left. Passwords, files and hidden fields are left out. A finding is a candidate: try it by hand first.
import { createRequire } from "node:module";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const NUMBERS = ["3.5", "3,5", "-1", "0", "1e9", "99999999999", "abc", "", " 7 "];
const DATES = [["01011900", "a day in 1900"], ["12312099", "a day in 2099"], ["", "nothing"]];
const LONG = "m".repeat(300);
const TEXTS = [["   ", "only spaces"], [LONG, "300 letters"], ["👩‍👩‍👧 é", "a joined emoji"], ["مرحبا 123 עולם", "right-to-left text"], ["<b>bold</b>", "tags"], ["one\ntwo", "two lines"]];

const start = () => {
  const seen = (e) => { const r = e.getBoundingClientRect(); return r.width > 4 && r.height > 4 && e.checkVisibility({ opacityProperty: true, visibilityProperty: true }); };
  const KINDS = "text search email tel url number date month week time datetime-local".split(" ");
  window.__f = [...document.querySelectorAll("input,textarea")].filter((e) => (e.matches("textarea") || KINDS.includes(e.type)) && !e.disabled && !e.readOnly && seen(e));
  return window.__f.map((e) => ({ type: e.matches("textarea") ? "textarea" : e.type, numeric: e.type === "number" || /^(numeric|decimal)$/.test(e.inputMode), value: e.value,
    name: (e.labels?.[0]?.innerText || e.getAttribute("aria-label") || e.placeholder || e.name || e.id || "a field with no name").trim().replace(/\s+/g, " ").slice(0, 40) }));
};
// What the page says near a field: its own state, what it points at, alerts, and the text of the small block round it.
const near = (i) => {
  const e = window.__f[i], ids = `${e.getAttribute("aria-describedby") || ""} ${e.getAttribute("aria-errormessage") || ""}`.split(/\s+/).filter(Boolean);
  let box = e.parentElement; while (box?.parentElement && box.parentElement !== document.body && box.parentElement.querySelectorAll("input,select,textarea").length === 1 && !box.parentElement.matches("form,main")) box = box.parentElement;
  const text = (n) => (n && n.checkVisibility() ? n.innerText : ""), said = [text(box), ...ids.map((d) => text(document.getElementById(d))), ...[...document.querySelectorAll("[role=alert],[role=status],[aria-live]")].map(text)].join(" ").split(e.value || "\0").join("");
  const v = e.validity, native = !!e.form && !e.form.noValidate;
  return { value: e.value, said, invalid: e.getAttribute("aria-invalid") === "true", bad: !v.valid, native, over: v.rangeOverflow || v.rangeUnderflow, max: e.max, min: e.min, cap: e.maxLength, wide: document.documentElement.scrollWidth - innerWidth, bold: [...document.querySelectorAll("b")].filter((b) => b.textContent === "bold").length };
};
const asNumber = (s) => { const t = String(s).trim().replace(/[\s\u00a0\u202f]/g, "").replace(/^[^\d.,-]+|[^\d.,e+]+$/gi, ""); return /^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(t) ? Number(t.replace(/,/g, "")) : t === "" ? NaN : Number(t); };

export async function fieldScan(browser, url, { max = 16, lanes = 4, size = [1366, 800], settle = 300 } = {}) {
  const found = { changed: [], lost: [], limits: [], short: [], html: [], wide: [], errors: [] };
  const open = async () => {
    const c = await browser.newContext({ viewport: { width: size[0], height: size[1] }, locale: "en-US" }), page = await c.newPage();
    page.on("dialog", (d) => d.dismiss().catch(() => {}));
    await page.goto(url, { waitUntil: "load" }); await page.waitForTimeout(settle);
    return { c, page, fields: await page.evaluate(start) };
  };
  const one = await open(), fields = one.fields; await one.c.close();
  const tried = fields.slice(0, max).map((f, i) => ({ ...f, i }));
  const test = async (f) => {
    const { c, page } = await open(), i = f.i, name = `"${f.name}"`, put = (k, t) => { if (!found[k].includes(t)) found[k].push(t); };
    page.on("pageerror", (e) => put("errors", `${name}: ${String(e).slice(0, 120)}`));
    try {
      const handle = await page.evaluateHandle((i) => window.__f[i], i), clear = async () => { await handle.focus(); await page.keyboard.press("Control+A"); await page.keyboard.press("Delete"); };
      const type = async (text) => { await clear(); if (text.includes("\n")) await page.keyboard.insertText(text); else if (text.length > 60) { await page.keyboard.type(text.slice(0, 3)); await page.keyboard.insertText(text.slice(3)); } else await page.keyboard.type(text); await page.keyboard.press("Tab"); await page.waitForTimeout(120); };
      const date = /date|month|week|time/.test(f.type);
      let numeric = f.numeric;
      if (!numeric && !date && f.type !== "textarea") { await type("4x"); const v = await page.evaluate(near, i); numeric = v.value === "4" || /^\D?4(\.0+)?$/.test(v.value); }
      // Something good to lose. A field that will not take a plain number is left with what it had.
      const good = numeric ? (f.value && f.value !== "0" ? f.value : "12") : f.value;
      const list = date ? DATES : numeric ? NUMBERS.filter((v) => !(f.type === "number" && v === "3,5")).map((v) => [v, v === "" ? "nothing" : `"${v}"`]) : TEXTS; // a browser's own number field reads commas by the reader's language
      for (const [value, say] of list) {
        if (date) { await handle.focus(); await page.keyboard.press("Shift+Tab"); await handle.focus(); if (value) await page.keyboard.type(value); else for (let k = 0; k < 3; k++) { await page.keyboard.press("Backspace"); await page.keyboard.press("ArrowRight"); } await page.keyboard.press("Tab"); await page.waitForTimeout(120); }
        else if (numeric) await type(good);
        const before = await page.evaluate(near, i);
        if (!date) await type(value);
        let now = await page.evaluate(near, i);
        const spoke = () => now.invalid || now.said !== before.said || (now.bad && now.native);
        if (!date && now.value !== value && !spoke()) { await page.waitForTimeout(500); now = await page.evaluate(near, i); }
        const told = date ? now.invalid || (now.bad && now.native) || /[a-z]/i.test(now.said) && now.said !== f.said : spoke();
        if (now.wide > 1) put("wide", `${name}: ${say} makes the page ${now.wide}px wider than the window`);
        if (now.bold > before.bold) put("html", `${name}: typed tags show as bold text`);
        if (now.over && !told) put("limits", `${name}: takes ${say} though its own limits are ${now.min || "none"} to ${now.max || "none"}`);
        if (date || told) continue;
        const shown = now.value;
        if (numeric) {
          const a = asNumber(value), b = asNumber(shown);
          if (shown === value || (Number.isFinite(a) && a === b)) continue;
          if (shown === before.value && before.value) continue; // it went back to the last good one
          if (shown === "") { if (value !== "" && f.type !== "number") put("lost", `${name}: ${say} wiped the ${before.value} that was there`); continue; }
          put("changed", `${name}: ${say} became "${shown.slice(0, 24)}"`);
        } else if (value === LONG) { if (shown.length < LONG.length) put("short", `${name}: keeps ${shown.length} of 300 letters`); }
        else if (value.trim() && shown.trim() !== value.trim() && !(value.includes("\n") && f.type !== "textarea")) put("changed", `${name}: ${say} became "${shown.slice(0, 24)}"`);
      }
    } catch (e) { put("errors", `${name}: not finished, ${String(e).split("\n")[0].slice(0, 100)}`); }
    await c.close();
  };
  const queue = [...tried]; await Promise.all(Array.from({ length: Math.min(lanes, queue.length) }, async () => { while (queue.length) await test(queue.shift()); }));
  return { ...found, tried: `${tried.length} of ${fields.length}` };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE || "playwright-core"), a = process.argv[2];
  const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : { channel: "chrome" });
  try { for (const [k, v] of Object.entries(await fieldScan(browser, existsSync(a) ? pathToFileURL(resolve(a)).href : a))) if (v.length) console.log(typeof v === "string" ? `fields ${k}: ${v}` : `${k}: ${v.length}\n${v.map((x) => `  - ${x}`).join("\n")}`); } finally { await browser.close(); }
}
