// save-scan.mjs, part of the production-pass skill (MIT).
//
// field-scan.mjs types and leaves; this one saves, reads back what was kept, and does it in two windows. It SAVES: test data only, never
// a live site. What was there is put back at the end. It needs a Playwright browser:
//
//   node save-scan.mjs <url or file>          or:   const found = await saveScan(browser, url);
//
//   typingLost  type in one window, save in the other: the typing vanished
//   overwrote   change a different field in each window and save both: the second save put the first one back, and said nothing
//   silentSave  leave with a wrong value and press Save in the question: it closed, and no error is in view (or the wrong value was saved)
//   cut         a very long line was shortened or dropped by the save, and nothing said so
//
// Limits, said plainly: it tries only forms that are on the page when it opens and whose button says Save, Update, Apply or Keep. Anything
// that sends, pays, orders, publishes or deletes is left alone, and so is a form that does not keep what it is given. A change that
// reaches the other window later than two seconds after the save is not seen. A finding is a candidate: do it by hand first.
import { createRequire } from "node:module";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const LONG = "m".repeat(300), WHY = /\b(long|short|limit|at most|max|maximum|characters|letters|too|error|invalid|must|enter|choose|type|could ?n.t|can.?t|cannot|not saved|wrong|between|only)\b/i;
const OTHER = /another|other window|other tab|changed (since|in|by|elsewhere)|newer|someone|conflict|reload/i;

const tools = () => {
  const seen = (e) => { const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2 && e.checkVisibility({ opacityProperty: true, visibilityProperty: true }); };
  const says = (e) => (e.getAttribute("aria-label") || e.innerText || e.value || "").trim().replace(/\s+/g, " ");
  const KIND = "text email tel url number".split(" "), field = (e) => (e.matches("textarea") || KIND.includes(e.type)) && !e.disabled && !e.readOnly && seen(e);
  const SAVE = /^(save|update|apply|keep)\b/i, NEVER = /send|pay|buy|order|book|delete|remove|sign|log ?(in|out)|search|subscribe|publish|post|invite|cookie/i, DIALOG = "dialog[open],[role=dialog],[role=alertdialog],[aria-modal=true]";
  const label = (e) => (e.labels?.[0]?.innerText || e.getAttribute("aria-label") || e.placeholder || e.name || e.id || "a field with no name").trim().replace(/\s+/g, " ").slice(0, 40);
  const Q = (window.__q = {
    // Looked up afresh each time: an app may build the form again while we wait.
    forms: () => {
      const out = [];
      for (const b of document.querySelectorAll("button,input[type=submit],[role=button]")) {
        if (!seen(b) || !SAVE.test(says(b)) || NEVER.test(says(b))) continue;
        let box = b.form || b.parentElement; while (box && box !== document.body && !box.querySelector("input,textarea")) box = box.parentElement;
        const fields = box ? [...box.querySelectorAll("input,textarea")].filter(field) : [];
        if (fields.length && !out.some((f) => f.box === box)) out.push({ box, button: b, fields });
      }
      return out;
    },
    list: () => Q.forms().map((f) => ({ button: says(f.button), fields: f.fields.map((e) => ({ name: label(e), value: e.value, type: e.matches("textarea") ? "textarea" : e.type, numeric: e.type === "number" || /^(numeric|decimal)$/.test(e.inputMode) })) })),
    field: (g, f) => Q.forms()[g]?.fields[f], value: (g, f) => Q.field(g, f)?.value ?? null, button: (g) => Q.forms()[g]?.button,
    lines: () => [...new Set(document.body.innerText.split("\n").map((s) => s.trim()).filter(Boolean))],
    // Text that explains, a field marked wrong, or an alert, where the person is looking.
    inView: (known, why) => {
      const re = new RegExp(why, "i"), at = (e) => { const r = e.getBoundingClientRect(); return seen(e) && r.bottom > 0 && r.top < innerHeight; };
      if ([...document.querySelectorAll("[aria-invalid=true]")].some(at)) return true;
      return [...document.querySelectorAll("body *")].some((e) => { const own = [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.data).join("").trim(); return own && !known.includes(own) && re.test(own) && at(e); });
    },
    ways: () => { const inside = new Set(Q.forms().map((f) => f.button)); window.__ways = [...document.querySelectorAll("a[href],button,[role=button]")].filter((e) => seen(e) && !inside.has(e) && !NEVER.test(says(e)) && (e.matches("a[href]") ? new URL(e.href, location.href).origin === location.origin && !e.target : /^(close|back|cancel|done|×|x)$/i.test(says(e)))).slice(0, 4); return window.__ways.length; },
    asks: () => { const d = [...document.querySelectorAll(DIALOG)].filter(seen).at(-1); return (window.__yes = d && [...d.querySelectorAll("button,[role=button]")].find((e) => seen(e) && /^(save|yes|keep (my )?changes)\b/i.test(says(e)))) ? says(window.__yes) : ""; },
  });
};

export async function saveScan(browser, url, { max = 3, maxFields = 4, size = [1366, 768], settle = 300 } = {}) {
  const found = { typingLost: [], overwrote: [], silentSave: [], cut: [] }, put = (k, t) => { if (!found[k].includes(t)) found[k].push(t); };
  const rooms = [];
  const room = async () => { const c = await browser.newContext({ viewport: { width: size[0], height: size[1] }, locale: "en-US" }); rooms.push(c); return c; };
  const open = async (c) => {
    const p = await c.newPage(); p.on("dialog", (d) => d.accept().catch(() => {}));
    await p.goto(url, { waitUntil: "load" }); await p.waitForTimeout(settle); await p.evaluate(tools); return p;
  };
  const read = async (c, g, f) => { const p = await open(c), v = await p.evaluate(([g, f]) => window.__q.value(g, f), [g, f]); await p.close({ runBeforeUnload: false }); return v; };
  const type = async (p, g, f, text) => {
    const h = (await p.evaluateHandle(([g, f]) => window.__q.field(g, f), [g, f])).asElement(); if (!h) return false;
    await h.focus(); await p.keyboard.press("Control+A"); await p.keyboard.press("Delete");
    if (text.length > 60) await p.keyboard.insertText(text); else if (text) await p.keyboard.type(text);
    await p.keyboard.press("Tab"); await p.waitForTimeout(100); return true;
  };
  const save = async (p, g) => { const b = (await p.evaluateHandle((g) => window.__q.button(g), g)).asElement(); const ok = b ? await b.click({ timeout: 1500 }).then(() => true, () => false) : false; await p.waitForTimeout(600); return ok; };
  const lines = (p) => p.evaluate(() => window.__q.lines()).catch(() => []);
  const news = async (p, before) => { const now = await lines(p); return now.filter((l) => !before.includes(l)).join(" "); };
  const told = async (p, before) => WHY.test(await news(p, before)) || p.evaluate(() => !!document.querySelector("[aria-invalid=true]")).catch(() => false);

  const first = await room(), look = await open(first), forms = await look.evaluate(() => window.__q.list()); await look.close();
  let kept = 0;
  for (let g = 0; g < Math.min(forms.length, max); g++) {
    const { fields, button } = forms[g], words = fields.map((f, i) => ({ ...f, i })).filter((f) => !f.numeric && ["text", "textarea"].includes(f.type)), c = await room();
    if (!words.length) continue;
    try {
      const [a, b] = words, name = (f) => `"${f.name}"`;
      { const p = await open(c); await type(p, g, a.i, "Plain words"); await save(p, g); await p.close(); }
      if ((await read(c, g, a.i)) !== "Plain words") continue; // nothing is kept here, so nothing can be asked
      kept++;

      // Two windows. One is half way through typing while the other saves.
      const A = await open(c), B = await open(c), other = b || a;
      await type(A, g, a.i, "Typed in one window"); await type(B, g, other.i, "Saved in the other"); await save(B, g);
      await A.bringToFront(); await A.evaluate(() => { window.dispatchEvent(new Event("focus")); document.dispatchEvent(new Event("visibilitychange")); }); await A.waitForTimeout(1400);
      const left = await A.evaluate(([g, f]) => window.__q.value(g, f), [g, a.i]);
      if (left !== "Typed in one window") { put("typingLost", `${name(a)}: typed in one window, it ${left ? `became "${left.slice(0, 24)}"` : "vanished"} when ${name(other)} was saved in another`); await type(A, g, a.i, "Typed in one window"); }
      if (b && (await read(c, g, b.i)) === "Saved in the other") {
        const before = await lines(A); await save(A, g); const said = await news(A, before);
        if ((await read(c, g, b.i)) !== "Saved in the other" && !OTHER.test(said)) put("overwrote", `${name(b)}: changed and saved in one window, it went back when ${name(a)} was saved in another`);
      }
      await A.close(); await B.close();

      // A very long line, saved and read back. What is already cut while typing belongs to field-scan.mjs.
      for (const f of words.slice(0, maxFields)) {
        const p = await open(c), had = await p.evaluate(([g, f]) => window.__q.value(g, f), [g, f.i]), before = await lines(p); await type(p, g, f.i, LONG);
        const typed = await p.evaluate(([g, f]) => window.__q.value(g, f), [g, f.i]);
        if (typed === LONG) { await save(p, g); const spoke = await told(p, before); await p.close(); const now = await read(c, g, f.i);
          if (now !== null && now !== LONG && !spoke) put("cut", `${name(f)}: 300 letters typed and saved, ${now === had ? "and none of them kept" : `${now.length} kept`}, and nothing said so`);
        } else await p.close();
      }

      // Find a value the form itself refuses, then leave with it and press Save in the question.
      let bad = null;
      for (const [i, f] of fields.slice(0, 8).entries()) {
        for (const v of f.numeric ? ["abc", "-5", "99999999999"] : f.type === "email" ? ["not an email"] : [""]) {
          const p = await open(c), before = await lines(p); await type(p, g, i, v); await save(p, g); const spoke = await told(p, before); await p.close();
          if (spoke && (await read(c, g, i)) !== v) { bad = { i, v, f }; break; }
        }
        if (bad) break;
      }
      if (bad) {
        const probe = await open(c), ways = await probe.evaluate(() => window.__q.ways()); await probe.close();
        for (let w = 0; w < ways; w++) {
          const p = await open(c); await type(p, g, bad.i, bad.v); await p.evaluate(() => window.__q.ways());
          const known = await lines(p); await p.evaluateHandle((w) => window.__ways[w], w).then((h) => h.asElement()?.click({ timeout: 1500 })).catch(() => {}); await p.waitForTimeout(500);
          const yes = await p.evaluate(() => window.__q?.asks() || "").catch(() => "");
          if (yes) {
            const known2 = [...known, ...(await lines(p))]; await p.evaluateHandle(() => window.__yes).then((h) => h.asElement()?.click({ timeout: 1500 })).catch(() => {}); await p.waitForTimeout(800);
            const shown = await p.evaluate(([k, why]) => window.__q.inView(k, why), [known2, WHY.source]).catch(() => false), now = await read(c, g, bad.i), what = `"${bad.f.name}" with ${bad.v ? `"${bad.v}"` : "nothing"} in it, then leaving and pressing "${yes}"`;
            if (now === bad.v) put("silentSave", `${what}: it saves a value that "${button}" refuses`); else if (!shown) put("silentSave", `${what}: nothing is saved, and no error is in view`);
          }
          await p.close(); if (yes) break;
        }
      }
    } catch (e) { if (process.env.DEBUG) console.error(g, e); (found.errors ||= []).push(`"${button}": not finished, ${String(e).split("\n")[0].slice(0, 100)}`); }
    // Put back what was there, for an app that keeps its data on a server.
    try { const p = await open(c); for (const f of words) await type(p, g, f.i, f.value); await save(p, g); await p.close(); } catch {}
  }
  await Promise.all(rooms.map((c) => c.close()));
  return { ...found, tried: `${kept} of ${forms.length} keep what is saved` };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE || "playwright-core"), a = process.argv[2];
  const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : { channel: "chrome" });
  try { for (const [k, v] of Object.entries(await saveScan(browser, existsSync(a) ? pathToFileURL(resolve(a)).href : a))) if (v.length) console.log(typeof v === "string" ? `forms: ${v}` : `${k}: ${v.length}\n${v.map((x) => `  - ${x}`).join("\n")}`); } finally { await browser.close(); }
}
