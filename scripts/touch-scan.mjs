// touch-scan.mjs, part of the production-pass skill (MIT).
//
// A window made 390 px wide is not a phone: it still has a mouse, hover and no page zoom. This opens
// the page with a phone profile (touch, mobile layout, 3x screen) and, beside it, the same width with
// a mouse, and reports what only a phone user meets. It needs a Playwright browser:
//
//   import { touchScan } from "./touch-scan.mjs";
//   const found = await touchScan(browser, "http://localhost:3000/", { press: true });
//
//   viewport    no viewport tag, or one that blocks zoom
//   sideways    what makes the page wider than the phone (390 px, then 320 px)
//   cutOff      a tab, chip or label whose last letters are cut, so it reads as a mistake
//   split       a number torn from its unit, or a code or reference broken over two lines
//   small       targets under 24 px with a neighbour too close (WCAG 2.5.8), found by hit testing
//   fields      text under 16 px (iPhone zooms in on it), or the wrong on-screen keyboard
//   bars        sticky and fixed bars that take over 25% of the screen, upright or on its side
//   tall        100vh boxes, which are taller than the screen while the address bar shows
//   hoverOnly   text a mouse shows on hover and a tap does not
//   unseen      a tap whose result appears off the screen (needs press)
//   bigText     what is cut off or pushed off the side at 200% text size
//   phones      telephone numbers that cannot be tapped to call
//
// Limits, said plainly: it is Chrome pretending to be a phone. It has no address bar, no on-screen
// keyboard, no notch and no Safari, so `fields` and `tall` are read from the styles, not seen.
// `press` taps buttons: test data only, never someone else's live site. A finding is a candidate.

const PHONE = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, userAgent: "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36" };

// Helpers that live in the page.
const helpers = () => {
  const T = (window.__t = {});
  T.R = (e) => e.getBoundingClientRect();
  T.seen = (e) => { const r = T.R(e); return r.width > 1 && r.height > 1 && e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }); };
  T.say = (e) => (e.getAttribute("aria-label") || e.innerText || e.value || e.placeholder || e.id || "").trim().replace(/\s+/g, " ").slice(0, 40);
  T.name = (e) => `${e.tagName.toLowerCase()} "${T.say(e)}"`;
  // Each run of text on the screen, with its own boxes.
  T.texts = () => { const out = [], w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) { const p = n.parentElement; if (!n.data.trim() || !p || p.closest("script,style,noscript,option,template") || !T.seen(p)) continue;
      const g = document.createRange(); g.selectNodeContents(n); const rects = [...g.getClientRects()].filter((r) => r.width > 1); if (rects.length) out.push({ n, p, rects, text: n.data.trim().replace(/\s+/g, " ") }); }
    return out; };
  // The nearest ancestor that clips sideways, and whether it can be scrolled.
  T.clip = (e) => { for (let a = e; a && a !== document.body && a !== document.documentElement; a = a.parentElement) { const o = getComputedStyle(a).overflowX; if (o !== "visible" && a.clientWidth > 1) return { a, scrolls: /auto|scroll/.test(o) && a.scrollWidth > a.clientWidth + 1 }; } return null; };
  T.targets = () => [...document.querySelectorAll("a[href],button,summary,select,input:not([type=hidden]),textarea,[role=button],[role=tab],[role=radio],[role=checkbox],[role=switch],[role=menuitem],[role=option],[onclick]")].filter((e) => T.seen(e) && !e.disabled);
  // One or two of each kind of like thing are enough.
  T.sample = (list, each = 2) => { const n = {}; return list.filter((e) => { const k = [e.tagName, e.className.baseVal ?? e.className, e.parentElement?.tagName, e.parentElement?.className?.baseVal ?? e.parentElement?.className].join("|").replace(/\b(is-|active|selected|on)\S*/g, ""); return (n[k] = (n[k] || 0) + 1) <= each; }); };
};

const still = (W) => {
  const T = window.__t, out = { viewport: [], sideways: [], cutOff: [], split: [], fields: [], tall: [], phones: [] };
  const meta = document.querySelector("meta[name=viewport]")?.content || "";
  if (!/width\s*=/.test(meta)) out.viewport.push(`no viewport tag: the phone lays the page out ${innerWidth}px wide and shrinks it to fit`);
  const max = +(meta.match(/maximum-scale\s*=\s*([\d.]+)/) || [])[1];
  if (/user-scalable\s*=\s*(no|0)/.test(meta) || max < 2) out.viewport.push(`zoom is blocked (${meta}) [WCAG 1.4.4]`);
  if (/viewport-fit\s*=\s*cover/.test(meta) && ![...document.styleSheets].some((s) => { try { return [...s.cssRules].some((r) => r.cssText.includes("safe-area-inset")); } catch { return true; } })) out.viewport.push("viewport-fit=cover with no safe-area-inset: content can sit under the notch");
  // Sideways: never compare with innerWidth, which a phone widens to fit whatever overflows.
  if (/width\s*=/.test(meta) && document.documentElement.scrollWidth > W + 1) {
    const wide = [...document.querySelectorAll("body *")].filter((e) => T.seen(e) && T.R(e).right + scrollX > W + 1 && !T.clip(e.parentElement));
    out.sideways = wide.filter((e) => !wide.some((o) => o !== e && e.contains(o))).slice(0, 5).map((e) => `${T.name(e)} reaches ${Math.round(T.R(e).right + scrollX)}px on a ${W}px screen${e.closest("table") ? " (in a table: give it a scroll box of its own)" : ""}`);
  }
  const texts = T.texts();
  for (const t of texts) {
    const c = T.clip(t.p); if (!c || t.p.closest("svg")) continue;
    const box = T.R(c.a), edge = Math.min(box.left + c.a.clientLeft + c.a.clientWidth, W), r = t.rects.at(-1), lost = r.right - edge;
    if (lost < 2 || r.left > edge - 2) continue;
    if (c.scrolls) { // A half-shown item says "there is more". One that lost only a letter or two reads as a mistake.
      if (!t.p.closest("pre,code,td,th") && lost < parseFloat(getComputedStyle(t.p).fontSize) * 1.1) out.cutOff.push(`"${t.text.slice(0, 40)}" loses its last ${Math.round(lost)}px at the edge of a row that scrolls`);
    } else if (![...(function* () { for (let a = t.p; a; a = a.parentElement) { yield a; if (a === c.a) break; } })()].some((a) => getComputedStyle(a).textOverflow === "ellipsis" || getComputedStyle(a).webkitLineClamp !== "none")) out.cutOff.push(`"${t.text.slice(0, 40)}" is cut by ${Math.round(lost)}px and cannot be scrolled to`);
  }
  // Split: a number and its unit, or one code, on two lines.
  const unit = /[-+−£$€]?\d[\d,.]*\s?(?:kWh|MWh|kW|W|GB|MB|KB|TB|kg|g|km|m|cm|mm|ml|px|ms|°C|°F|mph|am|pm|%)(?![\w])|\b[A-Z][A-Za-z0-9]*(?:-[A-Z0-9][A-Za-z0-9]*)+\b/g;
  for (const t of texts) {
    if (t.p.closest("svg,pre")) continue;
    for (const m of t.n.data.matchAll(unit)) { const g = document.createRange(); g.setStart(t.n, m.index); g.setEnd(t.n, m.index + m[0].length); const rr = [...g.getClientRects()].filter((r) => r.width > 1);
      if (rr.length > 1 && Math.abs(rr.at(-1).top - rr[0].top) > 4) out.split.push(`"${m[0].replace(/\s+/g, " ")}" in "${t.text.slice(0, 40)}"`); }
  }
  // The unit is often in an element of its own.
  for (const t of texts) { if (!/^(kWh|MWh|kW|GB|MB|kg|km|px|ms|am|pm|%)\b/.test(t.text) || t.p.closest("svg")) continue;
    const before = texts[texts.indexOf(t) - 1]; if (before && /\d$/.test(before.text) && before.p.parentElement.contains(t.p) && t.rects[0].top - before.rects.at(-1).bottom > -4 && getComputedStyle(t.p).display.startsWith("inline")) out.split.push(`"${before.text.slice(-12)} ${t.text.slice(0, 12)}"`); }
  for (const e of document.querySelectorAll("input,select,textarea")) {
    if (!T.seen(e) || /^(checkbox|radio|range|color|file|submit|button|reset|image|hidden)$/.test(e.type)) continue;
    const size = parseFloat(getComputedStyle(e).fontSize), about = [e.name, e.id, e.autocomplete, e.placeholder, e.getAttribute("aria-label"), ...[...(e.labels || [])].map((l) => l.innerText)].join(" ").toLowerCase(), who = `${e.tagName.toLowerCase()} "${([...(e.labels || [])].map((l) => l.innerText)[0] || T.say(e)).trim().replace(/\s+/g, " ").slice(0, 32)}"`;
    if (size < 15.9) out.fields.push(`${who}: ${size}px text, so an iPhone zooms in on focus; use 16px`);
    if (e.tagName !== "INPUT") continue;
    const board = e.inputMode || e.type;
    if (/\be-?mail\b/.test(about) && !/search|find|filter/.test(about) && board !== "email") out.fields.push(`${who}: opens the letter keyboard; use type=email`);
    if (/\b(phone|mobile|telephone|tel)\b/.test(about) && !/search|find|filter|\be-?mail\b/.test(about) && !/tel|numeric/.test(board)) out.fields.push(`${who}: opens the letter keyboard; use type=tel`);
    if (/one-time-code|card number|\bcvc\b|\breading\b|\bquantity\b/.test(about) && !/numeric|decimal|number|tel/.test(board)) out.fields.push(`${who}: opens the letter keyboard; use inputmode=numeric`);
  }
  // 100vh, unless a dvh or svh line follows it in the same rule.
  const walk = (rules) => { for (const r of rules) { if (r.cssRules?.length && !(r instanceof CSSStyleRule)) { if (!r.media || matchMedia(r.media.mediaText).matches) walk(r.cssRules); } else if (r.style) for (const p of ["height", "min-height"]) if (/\b(100vh|9\dvh)\b/.test(r.style.getPropertyValue(p))) { let e = null; try { e = [...document.querySelectorAll(r.selectorText)].find(T.seen); } catch {} if (e) out.tall.push(`${r.selectorText} { ${p}: ${r.style.getPropertyValue(p)} }`); } } };
  for (const s of document.styleSheets) try { walk(s.cssRules); } catch { out.unread = (out.unread || 0) + 1; }
  for (const t of texts) { const m = t.text.match(/(?:\+\d{1,3}[\s-]?)?\(?0?\d{2,5}\)?[\s-]\d{3,4}[\s-]\d{3,4}\b/); if (m && !t.p.closest("a,button,input,pre,code,svg") && !/\d{4}[- ]\d{4}[- ]\d{4}/.test(t.text)) out.phones.push(m[0]); }
  for (const k in out) if (Array.isArray(out[k])) out[k] = [...new Set(out[k])];
  return out;
};

// WCAG 2.5.8. An undersized box is hit tested first: padding on ::after or a wrapping label can make it large enough.
const small = () => {
  const T = window.__t, all = T.targets(), out = [], box = new Map(all.map((e) => [e, T.R(e)])), mid = (r) => [r.left + r.width / 2, r.top + r.height / 2];
  const under = all.filter((e) => { const r = box.get(e); return r.width < 23.5 || r.height < 23.5; });
  const inline = (e) => e.matches("a") && getComputedStyle(e).display.startsWith("inline") && [...e.parentElement.childNodes].some((n) => n !== e && n.nodeType === 3 && n.data.trim().length > 1);
  let below44 = all.filter((e) => { const r = box.get(e); return !inline(e) && r.height < 43.5; }).length;
  for (const e of under) {
    if (inline(e) || (e.matches("input,select") && getComputedStyle(e).appearance === "auto" && e.matches("[type=checkbox],[type=radio]") && e.labels?.length)) continue;
    e.scrollIntoView({ block: "center", inline: "nearest", behavior: "instant" });
    const [x, y] = mid(T.R(e)), mine = (h) => h && (h === e || e.contains(h) || (e.labels && [...e.labels].some((l) => l.contains(h))) || (h.closest("label")?.control === e));
    if ([[-11, -11], [11, -11], [-11, 11], [11, 11]].every(([a, b]) => mine(document.elementFromPoint(x + a, y + b)))) continue;
    const r = T.R(e); let near = null;
    for (const o of all) { if (o === e || e.contains(o) || o.contains(e) && o.matches("label") || (o.href && o.href === e.href)) continue; const q = T.R(o); const dx = Math.max(q.left - x, 0, x - q.right), dy = Math.max(q.top - y, 0, y - q.bottom), [ox, oy] = mid(q);
      if (Math.hypot(dx, dy) < 11.9 || ((q.width < 23.5 || q.height < 23.5) && Math.hypot(ox - x, oy - y) < 23.9)) { near = o; break; } }
    if (near) out.push(`${T.name(e)} is ${Math.round(r.width)} by ${Math.round(r.height)}px, too close to ${T.name(near)}`);
  }
  scrollTo(0, 0);
  return { small: out, below44: `${below44} of ${all.length} targets are under 44px tall` };
};

// Sampled from what is on the screen, not from boxes: a bar can be half empty, or live in a web component.
const bars = () => { const T = window.__t, who = new Map(); let rows = 0;
  const holder = (x, y) => { let e = document.elementFromPoint(x, y); while (e?.shadowRoot) { const i = e.shadowRoot.elementFromPoint(x, y); if (!i || i === e) break; e = i; }
    for (let a = e; a; a = a.parentElement || a.getRootNode().host) { const p = getComputedStyle(a).position, r = T.R(a); if ((p === "fixed" || (p === "sticky" && (r.top <= 2 || r.bottom >= innerHeight - 2))) && r.height < innerHeight * 0.9) return a; } return null; };
  for (let y = 2; y < innerHeight; y += 4) { const h = [0.15, 0.5, 0.85].map((f) => holder(innerWidth * f, y)).filter(Boolean); if (h.length < 2) continue; rows++; who.set(h[0], (who.get(h[0]) || 0) + 4); }
  return { share: (rows * 4) / innerHeight, who: [...who].map(([e, px]) => `${T.name(e)} ${px}px`) }; };

// What can be read on the page now: text, and where it is.
const words = () => window.__t.texts().map((t) => { const r = t.rects[0], x = Math.min(Math.max(r.left + r.width / 2, 0), innerWidth - 1), y = r.top + r.height / 2, on = y > 0 && y < innerHeight && r.left < innerWidth && r.right > 0; const h = on && document.elementFromPoint(x, y); return { text: t.text, on: !!(h && (t.p.contains(h) || h.contains(t.p) || getComputedStyle(t.p).pointerEvents === "none")), below: r.top >= innerHeight }; });
const fresh = (a, b) => { const had = {}; for (const t of a) had[t.text] = (had[t.text] || 0) + 1; return b.filter((t) => !(had[t.text]-- > 0)); };

const open = async (browser, url, options) => { const c = await browser.newContext(options), p = await c.newPage(); await p.goto(url, { waitUntil: "load" }); await p.waitForTimeout(500); await p.evaluate(`(${helpers})()`); return p; };

export async function touchScan(browser, url, { press = false, max = 24, colorScheme = "light", settle = 450 } = {}) {
  const phone = { ...PHONE, colorScheme }, page = await open(browser, url, phone);
  const found = await page.evaluate(still, 390);
  // Again with every folded part open: tables behind "Show the figures" are where units break.
  await page.evaluate(() => document.querySelectorAll("details:not([open])").forEach((d) => { d.open = true; d.dataset.folded = ""; }));
  await page.waitForTimeout(150);
  const unfolded = await page.evaluate(still, 390);
  for (const k of ["sideways", "cutOff", "split", "fields", "phones"]) found[k] = [...new Set([...found[k], ...unfolded[k]])];
  await page.evaluate(() => { document.querySelectorAll("[data-folded]").forEach((d) => { d.open = false; }); scrollTo(0, 0); });
  Object.assign(found, await page.evaluate(small));
  // Bars are measured part way down, upright and on its side.
  found.bars = [];
  for (const [n, w, h] of [["upright", 390, 844], ["on its side", 844, 390]]) {
    await page.setViewportSize({ width: w, height: h }); await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight * 0.45, behavior: "instant" })); await page.waitForTimeout(400);
    await page.evaluate(() => scrollBy({ top: 200, behavior: "instant" })); await page.waitForTimeout(600); // many headers shrink once the page is scrolled down
    const b = await page.evaluate(bars); if (b.share > 0.25) found.bars.push(`${n}: ${Math.round(b.share * 100)}% of the screen (${b.who.join(", ")})`);
  }
  // 200% text. Only a mobile profile obeys this property, which is also how Safari's text size control works.
  await page.setViewportSize({ width: 390, height: 844 }); await page.waitForTimeout(150);
  await page.evaluate(() => document.documentElement.style.setProperty("text-size-adjust", "200%")); await page.waitForTimeout(250);
  const big = await page.evaluate(still, 390);
  found.bigText = [...big.sideways.filter(() => !found.sideways.length), ...big.cutOff.filter((c) => c.includes("cannot") && !found.cutOff.some((f) => f.slice(0, 12) === c.slice(0, 12)))].slice(0, 8);
  await page.context().close();
  // 320 px, the width of the smallest phones and of 400% zoom on a laptop [WCAG 1.4.10].
  const tiny = await open(browser, url, { ...phone, viewport: { width: 320, height: 568 } });
  const at320 = await tiny.evaluate(still, 320); await tiny.context().close();
  found.at320 = [...at320.sideways, ...at320.cutOff.filter((c) => c.includes("cannot"))].filter(() => !found.sideways.length).slice(0, 8);
  // Hover against tap, on the same width, so the only difference is the finger.
  const mouse = await open(browser, url, { viewport: PHONE.viewport, colorScheme }), touch = await open(browser, url, phone);
  found.hoverOnly = []; found.unseen = [];
  const pick = () => { const T = window.__t; window.__pick = T.sample([...new Set([...document.querySelectorAll("a[href],button,summary,[tabindex],[title],[aria-describedby],[data-tip],[data-tooltip],svg rect,svg circle,svg path,svg g,abbr")])].filter(T.seen)); return window.__pick.length; };
  const count = Math.min(await mouse.evaluate(pick), await touch.evaluate(pick), 70);
  const at = (p, i) => p.evaluate((i) => { const e = window.__pick[i]; if (!e?.isConnected) return null; e.scrollIntoView({ block: "center", behavior: "instant" }); const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, h = document.elementFromPoint(x, y); return h && (h === e || e.contains(h)) ? { x, y, name: window.__t.name(e), title: e.getAttribute("title"), bare: !e.innerText?.trim() && !e.matches("input,select,textarea") || e.matches("abbr"), leaves: e.matches("a[href]:not([href^='#'])"), submit: e.matches("[type=submit]") || (e.matches("button:not([type])") && !!e.form) } : null; }, i);
  for (let i = 0; i < count; i++) {
    await mouse.mouse.move(1, 1); const m = await at(mouse, i); if (!m) continue;
    if (m.title && m.bare && !(await mouse.evaluate((t) => document.body.innerText.includes(t), m.title))) { found.hoverOnly.push(`${m.name}: title "${m.title.slice(0, 60)}" never shows on touch`); }
    await mouse.waitForTimeout(40); const a = await mouse.evaluate(words); await mouse.mouse.move(m.x, m.y, { steps: 2 }); await mouse.waitForTimeout(180);
    const shown = fresh(a, await mouse.evaluate(words)).filter((t) => t.on).map((t) => t.text); if (!shown.length || shown.join(" ") === m.name.match(/"(.*)"/)[1]) continue;
    const say = `${m.name}: hover shows "${shown.join(" ").slice(0, 60)}"`;
    if (m.leaves) { found.hoverOnly.push(`${say}, but a tap follows the link`); continue; }
    if (!press) { found.hoverOnly.push(`${say}; tap not tried`); continue; }
    const t = await at(touch, i); if (!t || t.submit) continue;
    await touch.touchscreen.tap(t.x, t.y); await touch.waitForTimeout(settle);
    const now = (await touch.evaluate(words)).filter((w) => w.on).map((w) => w.text).join(" "); if (!shown.some((s) => now.includes(s))) found.hoverOnly.push(`${say}, a tap does not`);
  }
  await mouse.context().close(); await touch.context().close();
  if (press) {
    const p = await open(browser, url, phone);
    const choose = () => { const T = window.__t; window.__pick = T.sample(T.targets().filter((e) => e.matches("button,summary,[role=tab],[role=button],[role=radio],input[type=radio],input[type=checkbox]"))); return window.__pick.length; };
    const n = await p.evaluate(choose);
    found.pressed = `${Math.min(n, max)} of ${n}`;
    for (let i = 0; i < Math.min(n, max); i++) {
      // A fresh page each time: "Copied" changing back to "Copy" looks like the next button's result.
      if (i) { await p.reload(); await p.waitForTimeout(250); await p.evaluate(`(${helpers})()`); await p.evaluate(choose); }
      const t = await at(p, i); if (!t) continue;
      await p.waitForTimeout(60); const a = await p.evaluate(words); await p.touchscreen.tap(t.x, t.y); await p.waitForTimeout(settle + 350);
      const f = fresh(a, await p.evaluate(words)), self = t.name.match(/"(.*)"/)[1];
      const other = f.filter((w) => !self.includes(w.text)); if (other.length && !other.some((w) => w.on)) found.unseen.push(`${t.name}: "${other.map((w) => w.text).join(" ").slice(0, 60)}" appears ${other[0].below ? "below" : "above or behind something on"} the screen`);
    }
    await p.context().close();
  }
  return found;
}
