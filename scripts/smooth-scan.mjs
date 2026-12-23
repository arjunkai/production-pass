// smooth-scan.mjs, part of the production-pass skill (MIT).
//
// How the page feels in use, measured. state-scan.mjs says whether a control answers the pointer; this says
// whether the answer is clean. It needs a Playwright page (Chromium), not yet opened:
//
//   import { smoothScan } from "./smooth-scan.mjs";
//   const found = await smoothScan(page, url, { press: false });
//
//   rings      a focus ring that is cut off, covered or not there (real Tab key, then compared as pixels)
//   outlines   a highlight that appears on hover and is cut off by its picture or box, or crosses its own thing
//   covered    a focused control, or the target of a link within the page, that lands under a sticky bar
//   flickers   a thing that moves away from the pointer when hovered, so the hover switches on and off
//   motion     hover changes that are slow, move the layout, or leave text unreadable half way
//   oddOnes    one control in a set of like ones that answers the pointer differently
//   shifts     layout shift while loading (with images, fonts and data made late) and while scrolling
//   bars       sticky bars that jump, or change size and move the page under them
//   slow       many frames over 50 ms, or one over 250, while hovering and scrolling; answers over 200 ms
//
// Limits, said plainly: `press` clicks buttons, so use test data and never someone else's live site. Times are
// from one computer with its processor slowed `cpu` times: compare them, do not quote them. Only Chromium has
// the layout-shift and long-frame records. A finding is a candidate: look at it before changing anything.

// ---- runs in the page -------------------------------------------------------------------------------------
const helpers = () => {
  const S = (window.__s = { shifts: [], frames: [], events: [], runs: [], phase: "load" });
  const watch = (type, f, opt = {}) => { try { new PerformanceObserver((l) => l.getEntries().forEach(f)).observe({ type, buffered: true, ...opt }); } catch {} };
  watch("layout-shift", (e) => { if (!e.hadRecentInput) S.shifts.push({ phase: S.phase, at: Math.round(e.startTime), value: e.value, y: Math.round(scrollY), far: Math.round(Math.max(0, ...[...e.sources].map((s) => Math.max(Math.abs(s.currentRect.x - s.previousRect.x), Math.abs(s.currentRect.y - s.previousRect.y))))), what: [...e.sources].map((s) => s.node && S.name(s.node.nodeType === 1 ? s.node : s.node.parentElement) + ` ${Math.round(s.currentRect.x - s.previousRect.x)},${Math.round(s.currentRect.y - s.previousRect.y)}px`).filter(Boolean).slice(0, 3) }); });
  watch("long-animation-frame", (e) => S.frames.push({ phase: S.phase, ms: Math.round(e.duration), by: [...new Set(e.scripts.map((s) => (s.sourceURL || s.invoker || "").split(/[?#]/)[0].split("/").pop()))].slice(0, 2).join(", ") }));
  watch("event", (e) => S.events.push({ phase: S.phase, type: e.name, ms: e.duration, on: e.target ? S.name(e.target) : "something since removed" }), { durationThreshold: 16 });
  addEventListener("transitionrun", (e) => { const a = e.target.getAnimations?.().find((a) => a.transitionProperty === e.propertyName && !a.effect.pseudoElement), t = a?.effect.getTiming(); S.runs.push({ e: e.target, p: e.propertyName, pseudo: e.pseudoElement, ms: t?.duration, wait: t?.delay }); }, true);
  S.name = (e) => { if (!e?.tagName) return "?"; const c = typeof e.className === "string" && e.className.trim().split(/\s+/)[0]; const t = (e.getAttribute("aria-label") || e.innerText || e.getAttribute("data-k") || "").trim().replace(/\s+/g, " ").slice(0, 32); return e.tagName.toLowerCase() + (e.id ? `#${e.id}` : c ? `.${c}` : "") + (t ? ` "${t}"` : ""); };
  S.up = (e) => e.assignedSlot || e.parentElement || e.getRootNode().host || null; // out of a web component too
  S.seen = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 4 && r.height > 4 && s.visibility !== "hidden" && Number(s.opacity) > 0; };
  // The box a mark is painted in, and how thick its line is: outline, a hard box-shadow ring, or a drawn line.
  S.ring = (e) => {
    const s = getComputedStyle(e), r = e.getBoundingClientRect(), out = (o, t, kind) => ({ l: r.left - o, t: r.top - o, r: r.right + o, b: r.bottom + o, w: t, kind, round: (parseFloat(s.borderTopLeftRadius) || 0) + Math.max(0, o) });
    if (e instanceof SVGElement && e.tagName !== "svg" && s.outlineStyle === "none") {
      if (s.stroke === "none" || !e.getBBox) return null;
      const m = e.getScreenCTM(); if (!m) return null;
      const b = e.getBBox(), k = Math.hypot(m.a, m.b), t = parseFloat(s.strokeWidth) * (s.vectorEffect === "non-scaling-stroke" ? 1 : k), p = [[b.x, b.y], [b.x + b.width, b.y + b.height]].map(([x, y]) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]);
      const X = p.map((q) => q[0]).sort((a, b) => a - b), Y = p.map((q) => q[1]).sort((a, b) => a - b);
      return { l: X[0] - t / 2, t: Y[0] - t / 2, r: X[1] + t / 2, b: Y[1] + t / 2, w: t, kind: "line" };
    }
    const w = parseFloat(s.outlineWidth);
    if (s.outlineStyle !== "none" && w > 0 && !/, 0\)|transparent/.test(s.outlineColor)) return s.outlineStyle === "auto" ? out(1 + parseFloat(s.outlineOffset), 2, "browser") : out(w + parseFloat(s.outlineOffset), w, "outline");
    let best = null; // rings made of shadows: no offset, no blur, some spread
    for (const m of s.boxShadow.matchAll(/(rgba?\([^)]*\)|color\([^)]*\)|oklch\([^)]*\)|oklab\([^)]*\)) (-?[\d.]+)px (-?[\d.]+)px ([\d.]+)px (-?[\d.]+)px( inset)?/g)) if (!m[6] && +m[2] === 0 && +m[3] === 0 && +m[4] <= 1 && +m[5] > 0 && !/, 0\)/.test(m[1])) best = Math.max(best ?? 0, +m[5]);
    return best ? out(best, Math.min(best, 3), "shadow") : null;
  };
  // What each clipping parent leaves of that box: the px of line lost on each side.
  S.cut = (e, g) => {
    const lost = {}; let by = null, pos = getComputedStyle(e).position;
    for (let p = S.up(e); p && p !== document.documentElement; p = S.up(p)) {
      const s = getComputedStyle(p), r = p.getBoundingClientRect(), holds = pos === "absolute" ? s.position !== "static" || s.transform !== "none" : pos === "fixed" ? s.transform !== "none" || s.filter !== "none" : true;
      if (!holds) continue;
      const paint = /paint|strict|content/.test(s.contain) || s.contentVisibility === "auto";
      const cx = paint || s.overflowX !== "visible", cy = paint || s.overflowY !== "visible";
      if (p !== document.body && (cx || cy)) {
        const c = { l: r.left + parseFloat(s.borderLeftWidth), t: r.top + parseFloat(s.borderTopWidth), r: r.right - parseFloat(s.borderRightWidth), b: r.bottom - parseFloat(s.borderBottomWidth) }, room = parseFloat(s.overflowClipMargin) || 0;
        for (const [k, on, d] of [["left", cx, c.l - room - g.l], ["right", cx, g.r - c.r - room], ["top", cy, c.t - room - g.t], ["bottom", cy, g.b - c.b - room]]) if (on && d > Math.max(0.6, g.w * 0.35)) { lost[k] = Math.min(g.w, +d.toFixed(1)); by ||= p; }
      }
      if (pos !== "static" || s.position !== "static") pos = s.position;
    }
    const W = document.documentElement.clientWidth, stuck = pos === "fixed" || pos === "sticky" || scrollY === 0;
    if (g.t < -0.6 && g.b > 0 && stuck) { lost.top ??= Math.min(g.w, -g.t); by ||= document.documentElement; }
    if (g.l < -0.6 && g.r > 0) { lost.left ??= Math.min(g.w, -g.l); by ||= document.documentElement; }
    if (g.r > W + 0.6 && g.l < W) { lost.right ??= Math.min(g.w, g.r - W); by ||= document.documentElement; }
    return by && { lost, by: by === document.documentElement ? "the window" : S.name(by).replace(/ ".*/, ""), text: Object.entries(lost).map(([k, v]) => `${k} (${v.toFixed(1)} of ${g.w.toFixed(1)}px)`).join(", ") };
  };
  S.under = (e) => { // is a fixed or sticky thing drawn over the middle of this?
    const r = e.getBoundingClientRect(), y = r.top + Math.min(r.height / 2, 14); if (y < 0 || y > innerHeight || r.width < 2) return null;
    const hits = [0.15, 0.5, 0.85].map((f) => (e.getRootNode().elementFromPoint ? e.getRootNode() : document).elementFromPoint(Math.min(innerWidth - 2, Math.max(1, r.left + Math.min(r.width, 300) * f)), y));
    if (!hits.every((h) => h && h !== e && !e.contains(h) && !h.contains(e))) return null;
    for (let p = hits[1]; p && p !== document.body; p = S.up(p)) if (/fixed|sticky/.test(getComputedStyle(p).position)) return p.contains(e) ? null : S.name(p).replace(/ ".*/, "");
    return null;
  };
  const LOOK = ["color", "backgroundColor", "borderTopColor", "borderBottomColor", "boxShadow", "opacity", "transform", "scale", "translate", "filter", "fill", "stroke", "outlineStyle", "outlineColor", "textDecorationLine", "textDecorationColor", "backgroundImage", "width", "height"];
  S.look = (root) => { const m = new Map(); for (const e of [root, ...[...root.querySelectorAll("*")].slice(0, 60)]) for (const ps of ["", "::before", "::after"]) { const s = getComputedStyle(e, ps || null); if (ps && (s.content === "none" || s.content === "normal")) continue; m.set([e, ps], LOOK.map((k) => s[k])); } return m; };
  S.changes = (a, b) => { // what differs, leaving out what a child only inherits
    const now = new Map([...b].map(([[e, ps], v]) => [ps + S.id(e), v])), was = new Map([...a].map(([[e, ps], v]) => [ps + S.id(e), v])), out = [];
    for (const [[e, ps], v] of a) { const n = now.get(ps + S.id(e)); if (!n) continue; LOOK.forEach((k, i) => { if (v[i] === n[i]) return; const up = ps ? e : e.parentElement, id = S.id(up); if (/^(color|fill|stroke)$/.test(k) && was.get(id)?.[i] === v[i] && now.get(id)?.[i] === n[i]) return; if (/Color$/.test(k) && k !== "backgroundColor" && v[0] === v[i] && n[0] === n[i]) return; out.push({ e, ps, k, was: v[i], now: n[i] }); }); }
    return out;
  };
  S.ratio = (a, b) => { const L = (c) => { const m = c.match(/^rgba?\(([\d.]+), ([\d.]+), ([\d.]+)(?:, ([\d.]+))?/); if (!m || (m[4] ?? 1) < 0.9) return null; return [0.2126, 0.7152, 0.0722].reduce((t, w, i) => { const v = m[i + 1] / 255; return t + w * (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); }, 0.05); }, x = L(a), y = L(b); return x && y && Math.max(x, y) / Math.min(x, y); };
  const ids = new WeakMap(); let next = 1; S.id = (e) => { if (!e) return 0; if (!ids.has(e)) ids.set(e, next++); return ids.get(e); };
  S.marks = () => { const m = new Map(); const near = [...document.querySelectorAll("svg")].filter((v) => { const r = v.getBoundingClientRect(); return r.width > 40 && r.bottom > 0 && r.top < innerHeight && !v.parentElement.closest("svg"); }); for (const e of near.flatMap((v) => [...v.querySelectorAll("*")]).slice(0, 1500)) { if (e instanceof SVGElement && getComputedStyle(e).fill !== "none") continue; const g = S.ring(e); if (g) { let o = 1; for (let p = e; p && p.tagName !== "svg"; p = p.parentElement) o *= Number(getComputedStyle(p).opacity); m.set(e, { g, on: o > 0.4 && getComputedStyle(e).visibility !== "hidden", key: getComputedStyle(e).stroke + getComputedStyle(e).strokeWidth }); } } return m; };
};

const PRESSABLE = "a[href],button,summary,[role=button],[role=tab],[role=option],[role=menuitem],[role=switch]";
// Two frames, then until the transitions have ended: quicker than a fixed wait, and safe with slow ones.
const calm = (page, most = 900) => page.evaluate(async (most) => { const f = () => new Promise((r) => requestAnimationFrame(r)), t = performance.now(); await f(); await f(); while (performance.now() - t < most && document.getAnimations().some((a) => a.constructor.name === "CSSTransition" && a.playState === "running")) await f(); }, most);

// Compare two PNGs in an empty tab, so a page's own security rules do not get in the way.
async function sides(lab, a, b, box, g) {
  return lab.evaluate(async ([a, b, box, g]) => {
    const px = async (d) => { const i = await createImageBitmap(await (await fetch("data:image/png;base64," + d)).blob()), c = new OffscreenCanvas(i.width, i.height).getContext("2d"); c.drawImage(i, 0, 0); return { d: c.getImageData(0, 0, i.width, i.height).data, w: i.width, h: i.height }; };
    const A = await px(a), B = await px(b), k = A.w / box.width, diff = (x, y) => { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= A.w || y >= A.h) return 0; const i = (y * A.w + x) * 4; return Math.abs(A.d[i] - B.d[i]) + Math.abs(A.d[i + 1] - B.d[i + 1]) + Math.abs(A.d[i + 2] - B.d[i + 2]); };
    let any = 0; for (let y = 0; y < A.h; y++) for (let x = 0; x < A.w; x++) if (diff(x, y) > 40) any++;
    if (!g) return { any };
    const L = (g.l - box.x) * k, T = (g.t - box.y) * k, R = (g.r - box.x) * k, Bt = (g.b - box.y) * k, w = Math.max(1, g.w * k), part = (from, to, at) => { let n = 0, hit = 0; const skip = Math.min((to - from) * 0.45, Math.max((to - from) * 0.2, (g.round || 0) * k)); for (let q = from + skip; q < to - skip; q++) { n++; for (let d = -k; d < w + k; d++) if (at(q, d) > 40) { hit++; break; } } return n ? hit / n : 1; };
    return { any, left: part(T, Bt, (q, d) => diff(L + d, q)), right: part(T, Bt, (q, d) => diff(R - 1 - d, q)), top: part(L, R, (q, d) => diff(q, T + d)), bottom: part(L, R, (q, d) => diff(q, Bt - 1 - d)) };
  }, [a.toString("base64"), b.toString("base64"), box, g]);
}

// ---- the parts --------------------------------------------------------------------------------------------
export async function ringScan(page, lab, { max = 40, budget = 20000, shots } = {}) {
  const out = { rings: [], covered: [], tabs: 0 }, size = page.viewportSize(), seen = new Set(), end = Date.now() + budget;
  await page.evaluate(() => { __s.phase = "keys"; scrollTo({ top: 0, behavior: "instant" }); document.activeElement?.blur?.(); });
  for (let i = 0; i < max && Date.now() < end; i++) {
    await page.keyboard.press("Tab");
    await calm(page, 300); // skip links slide in, rings fade in
    const at = await page.evaluate(async () => { let e = document.activeElement; while (e?.shadowRoot?.activeElement) e = e.shadowRoot.activeElement; if (!e || e === document.body || e.tagName === "IFRAME") return null; window.__f = e; const q = e.getBoundingClientRect(); if (q.top < 12 || q.bottom > innerHeight - 12) e.scrollIntoView({ block: "center", behavior: "instant" }); for (let k = 0, was = NaN; k < 60; k++) { const t = e.getBoundingClientRect().top; if (t === was) break; was = t; await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); } const g = __s.ring(e), r = e.getBoundingClientRect(); return { id: __s.id(e), name: __s.name(e), g, cut: g && __s.cut(e, g), under: __s.under(e), r: { l: r.left, t: r.top, r: r.right, b: r.bottom }, seen: r.width > 2 && r.height > 2 && __s.seen(e), lines: e.getClientRects().length }; });
    if (!at) { if (i) break; continue; }
    if (seen.has(at.id)) break;
    seen.add(at.id); out.tabs++;
    if (!at.seen) continue;
    if (at.under) out.covered.push(`${at.name}: focused, but under ${at.under}`);
    const o = at.g || at.r, pad = at.g ? 6 : 16, /* a child may draw the ring further out */ x = Math.max(0, Math.floor(o.l - pad)), y = Math.max(0, Math.floor(o.t - pad)), box = { x, y, width: Math.ceil(Math.min(size.width, o.r + pad)) - x, height: Math.ceil(Math.min(size.height, o.b + pad)) - y };
    if (box.width < 4 || box.height < 4 || box.width * box.height > size.width * size.height * 0.4) continue; // a scrolling region, not a control
    const a = await page.screenshot({ clip: box });
    if (await page.evaluate((t) => Math.abs(__f.getBoundingClientRect().top - t) > 0.5, at.r.t)) continue; // it is moving by itself
    await page.evaluate(() => __f.blur()); await calm(page, 300);
    const b = await page.screenshot({ clip: box });
    await page.evaluate(() => __f.focus({ preventScroll: true, focusVisible: true }));
    const d = await sides(lab, a, b, box, at.g);
    let line = null;
    if (d.any < 12) line = `${at.name}: nothing visible changes when it is focused`;
    else if (at.g && at.lines === 1) { const weak = ["left", "right", "top", "bottom"].filter((k) => d[k] < 0.7 || (at.g.kind !== "browser" && at.cut?.lost[k] > at.g.w * 0.6)); if (weak.length && weak.length < 4) line = `${at.name}: ring missing on the ${weak.join(" and ")}${at.cut && weak.some((k) => at.cut.lost[k]) ? `, cut off by ${at.cut.by}` : ", something is drawn over it"}`; else if (weak.length === 4 && at.cut) line = `${at.name}: whole ring cut off by ${at.cut.by}`; }
    if (line) { if (shots) { const f = `${shots}-ring-${out.rings.length}.png`; (await import("node:fs")).writeFileSync(f, a); line += ` [${f.split("/").pop()}]`; } out.rings.push(line); }
  }
  // Ten links of one menu with the same fault are one finding.
  const like = new Map(); for (const l of out.rings) { const k = l.replace(/^.*?(?: ".*?")?: /, "").replace(/ \[.*/, ""); like.set(k, [...(like.get(k) || []), l]); }
  out.rings = [...like.values()].map((v) => v[0] + (v.length > 1 ? ` (and ${v.length - 1} more like it)` : ""));
  // Links within the page: does the heading they lead to land under a sticky bar? (By address, so :target rules count.)
  const low = await page.evaluate(async () => { const o = [], ids = [...new Set([...document.querySelectorAll('a[href^="#"]')].map((a) => a.hash.slice(1)).filter(Boolean))].slice(0, 12); for (const id of ids) { const t = document.getElementById(decodeURIComponent(id)); if (!t || !__s.seen(t)) continue; location.hash = id; for (let k = 0, was = NaN; k < 90 && was !== scrollY; k++) { was = scrollY; await new Promise((r) => setTimeout(r, 50)); } const h = t.matches("h1,h2,h3,h4") ? t : t.querySelector("h1,h2,h3,h4") || t, u = __s.under(h); if (u) o.push(`#${id}: its heading lands under ${u}`); } scrollTo({ top: 0, behavior: "instant" }); return o; });
  out.covered.push(...low);
  return out;
}

export async function hoverScan(page, { max = 40, press = false, budget = 25000 } = {}) {
  const out = { outlines: [], flickers: [], motion: [], oddOnes: [], times: {}, held: { none: 0, of: 0 } }, kinds = [];
  const total = await page.evaluate((sel) => { __s.phase = "hover"; const cur = [...document.querySelectorAll("body *")].filter((e) => getComputedStyle(e).cursor === "pointer" && getComputedStyle(e.parentElement).cursor !== "pointer" && !e.closest("a,button,summary,label,input,select")); const all = [...new Set([...cur, ...document.querySelectorAll(sel)])].filter((e) => __s.seen(e) && !e.matches(":disabled,[aria-disabled=true]"));
    // Spread the budget: a few of each kind, not the first forty links of a menu.
    const by = new Map(); for (const e of all) { const k = e.tagName + (typeof e.className === "string" ? e.className : "") + (e.parentElement?.className?.baseVal ?? e.parentElement?.className ?? ""); by.set(k, [...(by.get(k) || []), e]); } const pick = []; for (let i = 0; i < 4; i++) for (const v of by.values()) if (v[i]) pick.push(v[i]); window.__t = pick; return pick.length; }, PRESSABLE);
  const end = Date.now() + budget; let done = 0;
  for (let i = 0; i < Math.min(max, total) && Date.now() < end; i++) {
    done++; await page.mouse.move(1, 1);
    const at = await page.evaluate((i) => { const e = __t[i]; if (!e.isConnected) return null; e.scrollIntoView({ block: "center", behavior: "instant" }); const r = e.getClientRects()[0]; if (!r) return null; for (const [fx, fy] of [[0.5, 0.5], [0.1, 0.5], [0.9, 0.5], [0.5, 0.1], [0.5, 0.9]]) { const x = r.left + r.width * fx, y = r.top + r.height * fy, h = document.elementFromPoint(x, y); if (h && (h === e || e.contains(h))) return { x, y, name: __s.name(e), top: r.top, bottom: r.bottom }; } return null; }, i);
    if (!at) continue;
    await calm(page);
    await page.evaluate((i) => { window.__a = __s.look(__t[i]); window.__m = __s.marks(); }, i);
    await page.waitForTimeout(60);
    await page.evaluate(() => { const m = __s.marks(); window.__own = new Set([...m].filter(([e, n]) => { const w = __m.get(e); return !w || w.on !== n.on || w.key !== n.key; }).map(([e]) => e)); __s.runs.length = 0; });
    await page.mouse.move(at.x, at.y, { steps: 2 });
    await page.waitForTimeout(60); // some pages wait a moment before marking
    await calm(page);
    const d = await page.evaluate((i) => {
      const e = __t[i], ch = __s.changes(__a, __s.look(e)), runs = __s.runs.filter((r) => e.contains(r.e)), css = (k) => k.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase()), o = { motion: [], outlines: [] };
      const real = runs.filter((r) => r.ms > 0);
      const small = e.getBoundingClientRect().height < 80, slow = small && real.filter((r) => r.ms > 400 || r.wait > 150).sort((a, b) => b.ms - a.ms)[0]; if (slow) o.motion.push(`slow: ${slow.p} takes ${Math.round(slow.ms)} ms${slow.wait > 0 ? ` after a wait of ${slow.wait}` : ""}`);
      const lay = [...new Set(real.filter((r) => /^(width|height|top|left|right|bottom|margin|padding|font-size|border-.*width|inset|gap|flex)/.test(r.p)).map((r) => r.p))]; if (lay.length) o.motion.push(`moves the layout: ${lay.join(", ")}`);
      // Text that jumps to its new colour while the fill is still fading (or the other way round) cannot be read for a moment.
      const own = ch.filter((c) => !c.ps), fill = own.find((c) => c.k === "backgroundColor"), ink = own.find((c) => c.k === "color" && fill && fill.e.contains(c.e)); if (fill && ink) { const f = real.find((r) => r.e === fill.e && r.p === "background-color")?.ms || 0, k = real.find((r) => r.e === ink.e && r.p === "color")?.ms || 0; if (Math.abs(f - k) >= 100) { const R = f > k ? __s.ratio(ink.now, fill.was) : __s.ratio(ink.was, fill.now); if (R && R < 2) o.motion.push(`unreadable for a moment: text changes in ${k} ms, its fill in ${f} ms (contrast ${R.toFixed(1)} between them)`); } }
      // Marks that this hover turned on, wherever they are (a list row can light a part of a drawing).
      const now = __s.marks(); for (const [m, n] of now) { if (!m.matches("rect,circle,ellipse,polygon") && !/z\s*$/i.test(m.getAttribute("d") || "")) continue; const w = __m.get(m); if (!n.on || __own.has(m) || (w?.on && w.key === n.key)) continue; const c = __s.cut(m, n.g); if (c) o.outlines.push(`${__s.name(m.closest("g[data-k],g[id]") || m.closest("svg"))}: outline cut off by ${c.by}: ${c.text}`);
        const group = m.parentElement, poke = group && [...group.querySelectorAll("*")].filter((x) => x !== m && x.getBBox && !x.contains(m) && getComputedStyle(x).fill !== "none" && x.tagName !== "g").filter((x) => { const r = x.getBoundingClientRect(), a = [n.g.l - r.left, r.right - n.g.r, n.g.t - r.top, r.bottom - n.g.b]; return r.width && Math.max(...a) > 1 && r.right > n.g.l && r.left < n.g.r && r.bottom > n.g.t && r.top < n.g.b; }); if (poke?.length && group.tagName === "g") o.outlines.push(`${__s.name(group)}: ${poke.length} of its own shapes stick out through the outline`); }
      const g = __s.ring(e), was = null; if (g && !(e instanceof SVGElement) && ch.some((c) => c.e === e && /outline|boxShadow/.test(c.k))) { const c = __s.cut(e, g); if (c) o.outlines.push(`${__s.name(e)}: hover outline cut off by ${c.by}: ${c.text}`); }
      const r = e.getClientRects()[0];
      return { ...o, moved: r && [r.top, r.bottom], ms: real.length ? Math.max(...real.map((r) => Math.round(r.ms))) : ch.length ? 0 : null, key: [...new Set(ch.filter((c) => !/width|height/.test(c.k)).map((c) => css(c.k)))].sort().join(" "), kind: e.tagName + "|" + (typeof e.className === "string" ? e.className : "") + "|" + __s.id(e.parentElement?.matches("li") ? e.parentElement.parentElement : e.parentElement), current: !!e.closest("[aria-current],[aria-selected=true],[aria-pressed=true],[aria-expanded=true]") || /\b(active|current|selected|is-active)\b/i.test(e.className?.baseVal ?? e.className ?? "") };
    }, i);
    out.motion.push(...d.motion.map((m) => `${at.name}: ${m}`)); out.outlines.push(...d.outlines);
    if (d.ms !== null) out.times[d.ms] = (out.times[d.ms] || 0) + 1;
    if (!d.current) kinds.push({ kind: d.kind, key: d.key, name: at.name });
    // Held down, then let go somewhere else, so nothing is pressed.
    const b = await page.evaluate((i) => { const e = __t[i]; window.__h = __s.look(e); return e.matches("button,[role=button]"); }, i);
    if (b && press) { await page.mouse.down(); await page.waitForTimeout(180); const n = await page.evaluate((i) => __s.changes(__h, __s.look(__t[i])).length, i); await page.mouse.move(1, 1); await page.mouse.up(); out.held.of++; if (!n) out.held.none++; }
    // Does it slip out from under the pointer? Stand on the edge it moves away from, and tremble.
    if (d.moved && (d.moved[1] < at.bottom - 1 || d.moved[0] > at.top + 1)) {
      const up = d.moved[1] < at.bottom - 1, y = up ? at.bottom - 0.8 : at.top + 0.8; await page.mouse.move(1, 1); await calm(page);
      await page.evaluate((i) => { window.__on = 0; const e = __t[i]; e.addEventListener("mouseenter", (window.__e = () => window.__on++)); }, i);
      for (let k = 0; k < 24; k++) { await page.mouse.move(at.x + (k % 2), y); await page.waitForTimeout(30); }
      const n = await page.evaluate((i) => { __t[i].removeEventListener("mouseenter", __e); return __on; }, i);
      if (n > 2) out.flickers.push(`${at.name}: hover switched on ${n} times with the pointer resting on its ${up ? "bottom" : "top"} edge`);
    }
  }
  await page.mouse.move(1, 1);
  const by = {}; for (const k of kinds) (by[k.kind] ||= []).push(k);
  for (const v of Object.values(by)) { if (v.length < 3) continue; const n = {}; for (const k of v) n[k.key] = (n[k.key] || 0) + 1; const top = Object.entries(n).sort((a, b) => b[1] - a[1])[0]; if (top[1] >= v.length - 1 && top[1] < v.length) { const odd = v.find((k) => k.key !== top[0]); out.oddOnes.push(`${odd.name}: hover changes ${odd.key || "nothing"}, its ${top[1]} siblings change ${top[0] || "nothing"}`); } }
  out.checked = done; out.left = total - done;
  return out;
}

export async function scrollScan(page, { steps = 40 } = {}) {
  await page.evaluate(() => { scrollTo({ top: 0, behavior: "instant" }); __s.phase = "scroll";
    const bars = [...document.querySelectorAll("body *")].filter((e) => { const p = getComputedStyle(e).position, r = e.getBoundingClientRect(); return (/fixed|sticky/.test(p) || e.matches("header,nav,[role=banner]")) && r.width > innerWidth * 0.5 && r.height > 20 && r.height < innerHeight * 0.4; }).slice(0, 8);
    window.__b = bars.map((e) => ({ e, rows: [] })); window.__go = true;
    (function tick() { const y = scrollY, H = document.documentElement.scrollHeight; for (const b of __b) { const r = b.e.getBoundingClientRect(); b.rows.push([y, r.top, r.height, H, b.e.getAnimations().length || b.e.parentElement.getAnimations().length]); } if (__go) requestAnimationFrame(tick); })(); });
  const z = page.viewportSize(); await page.mouse.move(z.width - 40, z.height / 2);
  for (let i = 0; i < steps; i++) { await page.mouse.wheel(0, i < steps * 0.8 ? 120 : -240); await page.waitForTimeout(70); }
  await page.waitForTimeout(400);
  const bars = await page.evaluate(async () => { __go = false; const o = []; for (const b of __b) { let said = 0; for (let i = 1; i < b.rows.length && said < 2; i++) { const [y0, t0, h0, H0] = b.rows[i - 1], [y, t, h, H, anim] = b.rows[i], ds = y - y0, dt = t - t0, lo = Math.min(0, -ds) - 4, hi = Math.max(0, -ds) + 4; if (!anim && h > 0 && h0 > 0 && (dt < lo || dt > hi) && t > -h && t < innerHeight) { o.push(`${__s.name(b.e).replace(/ ".*/, "")}: jumps ${Math.round(dt)}px at scroll ${Math.round(y)}`); said++; } if (Math.abs(h - h0) > 2 && Math.abs(H - H0 - (h - h0)) < 2) { o.push(`${__s.name(b.e).replace(/ ".*/, "")}: grows or shrinks ${Math.round(h - h0)}px at scroll ${Math.round(y)} and moves the whole page with it`); said++; 
        // Stop right there: does it switch back and forth by itself?
        scrollTo({ top: y0 + Math.abs(ds) / 2, behavior: "instant" }); let n = 0, last = b.e.offsetHeight; for (let k = 0; k < 30; k++) { await new Promise((r) => requestAnimationFrame(r)); if (Math.abs(b.e.offsetHeight - last) > 2) { n++; last = b.e.offsetHeight; } } if (n > 2) o.push(`${__s.name(b.e).replace(/ ".*/, "")}: flips size ${n} times by itself when the page stops there`); } } } return o; });
  return [...new Set(bars)];
}

export async function smoothScan(page, url, { press = false, late = 400, cpu = 4, max = 40, shots, parts = ["rings", "hover", "scroll"] } = {}) {
  const lab = await page.context().newPage(), cdp = await page.context().newCDPSession(page), took = {}, clock = async (k, f) => { const t = Date.now(), r = await f(); took[k] = Date.now() - t; return r; };
  await page.bringToFront();
  await page.addInitScript(helpers);
  // Late images, fonts and data: on a developer's machine they arrive at once and the shift is never seen.
  if (late) await page.route("**/*", async (r) => { if (/image|font|fetch|xhr/.test(r.request().resourceType())) await new Promise((k) => setTimeout(k, late)); await r.continue().catch(() => {}); });
  await clock("load", async () => { await page.goto(url, { waitUntil: "load", timeout: 30000 }).catch(() => {}); await page.waitForTimeout(1500); });
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: cpu });
  const has = (k) => parts.includes(k);
  const bars = has("scroll") ? await clock("scroll", () => scrollScan(page)) : [];
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
  const ring = has("rings") ? await clock("rings", () => ringScan(page, lab, { max, shots })) : { rings: [], covered: [] };
  const hov = has("hover") ? await clock("hover", () => hoverScan(page, { max, press })) : {};
  const raw = await page.evaluate(() => ({ shifts: __s.shifts, frames: __s.frames, events: __s.events }));
  await lab.close();
  const burst = (l) => { let best = 0, sum = 0, from = 0, last = -1e9; for (const s of l) { if (s.at - last > 1000 || s.at - from > 5000) { sum = 0; from = s.at; } sum += s.value; last = s.at; best = Math.max(best, sum); } return +best.toFixed(3); };
  const part = (p) => { const l = raw.shifts.filter((s) => s.phase === p); return { score: burst(l), jumps: l.filter((s) => s.far >= 8).sort((a, b) => b.value - a.value).slice(0, 3).map((s) => `${s.far}px at scroll ${s.y}, ${(s.at / 1000).toFixed(1)} s: ${s.what.join("; ")}`) }; };
  const slow = {}; for (const p of ["scroll", "hover"]) { const f = raw.frames.filter((x) => x.phase === p).sort((a, b) => b.ms - a.ms); if (f.length >= 10 || f[0]?.ms >= 250) slow[p] = `${f.length} frames over 50 ms, worst ${f[0].ms}${f[0].by ? ` (${f[0].by})` : ""}`; }
  const ev = raw.events.filter((e) => e.phase !== "load" && e.ms > 200 && /^(pointerenter|pointerover|keydown|pointerdown|click)$/.test(e.type)).sort((a, b) => b.ms - a.ms).slice(0, 3); if (ev.length) slow.answers = ev.map((e) => `${e.type} on ${e.on}: ${e.ms} ms`);
  return { rings: ring.rings, covered: ring.covered, tabs: ring.tabs, ...hov, shifts: { load: part("load"), scroll: part("scroll") }, bars, slow, took };
}
