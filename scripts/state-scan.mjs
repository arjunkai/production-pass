// state-scan.mjs, part of the production-pass skill (MIT).
//
// Hover and press faults cannot be seen in a screenshot. This moves a real pointer over everything
// that can be pressed and reports what the page does. It needs a Playwright page:
//
//   import { stateScan } from "./state-scan.mjs";
//   const found = await stateScan(page, { press: true });
//
//   flashes    hovering changes the look of a large area strongly enough to flicker as the pointer crosses it
//   shifts     hovering moves other things (a card that only lifts itself is fine)
//   silent     hovering changes nothing at all, so it does not look pressable
//   jumps      pressing a button moves that button from under the pointer
//   covered    things that look pressable and that the pointer cannot reach, because something lies over them
//   leaves     buttons that went to another page when pressed; the scan comes back and goes on
//
// Limits, said plainly: `press` clicks buttons, so use test data and never someone else's live site.
// Links and submit buttons are not pressed, and Escape is sent after each press to close what it opened.
// Of controls that look alike it tries three (`each: Infinity` tries all), up to `max` in all, and says how many it left. A finding is a candidate: look at
// it before changing anything.

export const setUp = (each) => {
  const every = [], walk = (root) => { for (const e of root.querySelectorAll("*")) { every.push(e); if (e.shadowRoot) walk(e.shadowRoot); } };
  walk(document.body);
  const up = (e) => e.assignedSlot || e.parentElement || e.getRootNode().host || null;
  const seen = (e) => { const r = e.getBoundingClientRect(); return r.width > 4 && r.height > 4 && e.checkVisibility({ opacityProperty: true, visibilityProperty: true }); };
  const off = (e) => e.matches(":disabled,[aria-disabled=true]") || e.closest("[inert]");
  const PRESS = "a[href],button,summary,[role=button],[role=tab],[role=option],[role=menuitem]";
  // Things that are only a pointer cursor, such as parts of a drawing.
  const cursor = every.filter((e) => getComputedStyle(e).cursor === "pointer" && up(e) && getComputedStyle(up(e)).cursor !== "pointer" && !e.matches("a,button,summary,label,input,select") && !e.closest("a,button,summary,label"));
  const list = [...new Set([...cursor, ...every.filter((e) => e.matches(PRESS))])].filter((e) => seen(e) && !off(e));
  // Controls that look alike are one kind. Try the first, last and middle of each, and every kind once before any kind twice.
  const id = (e) => (e ? e.tagName + "." + (e.getAttribute("class") || "") : ""), kinds = new Map();
  for (const e of list) { const k = [id(e), e.getAttribute("role"), e.getAttribute("data-k") || "", !!e.closest("[aria-current],[aria-selected=true]"), id(up(e)), id(up(e) && up(up(e)))].join("|"); kinds.set(k, [...(kinds.get(k) || []), e]); }
  const picks = [...kinds.values()].flatMap((k) => (k.length <= each ? k : [k[0], k.at(-1), k[k.length >> 1], ...k.slice(1)].slice(0, each)).map((e, n) => ({ e, n, more: Math.max(0, k.length - each) }))).sort((a, b) => a.n - b.n);
  window.__targets = picks.map((p) => p.e);
  window.__more = picks.map((p) => p.more);
  const text = (s) => [s.color, s.boxShadow, s.borderColor, s.borderWidth, s.borderStyle, s.textDecorationLine, s.textDecorationColor, s.textDecorationThickness, s.textUnderlineOffset, s.outlineStyle, s.transform, s.translate, s.scale, s.stroke, s.strokeWidth, s.fontWeight, s.letterSpacing, s.backgroundImage, s.backgroundSize, s.backgroundPosition, s.backdropFilter, s.clipPath, s.width, s.height].join();
  window.__snap = (near) => {
    const out = [], now = [], again = (root) => { for (const e of root.querySelectorAll("*")) { now.push(e); if (e.shadowRoot) again(e.shadowRoot); } };
    again(document.body);
    for (const e of now) {
      const r = e.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) continue;
      const s = getComputedStyle(e);
      let fine = text(s) + e.getAttribute("aria-expanded") + e.getAttribute("data-state"); // a menu that opens elsewhere
      // An underline or a tint is often drawn on ::before or ::after.
      if (near && (near.contains(e) || e.contains(near))) for (const p of ["::before", "::after"]) { const q = getComputedStyle(e, p); if (q.content !== "none") fine += [q.content, q.opacity, q.backgroundColor, text(q)].join(); }
      out.push({ e, x: r.left + scrollX, y: r.top + scrollY, area: Math.max(0, Math.min(r.right, innerWidth) - Math.max(r.left, 0)) * Math.max(0, Math.min(r.bottom, innerHeight) - Math.max(r.top, 0)), look: [s.filter, s.opacity, s.backgroundColor, s.fill], shown: s.visibility === "visible" && Number(s.opacity) > 0.02, fine });
    }
    return out;
  };
  const pen = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true });
  const rgb = (c) => { pen.clearRect(0, 0, 1, 1); pen.fillStyle = "#fff"; pen.fillRect(0, 0, 1, 1); pen.fillStyle = c; pen.fillRect(0, 0, 1, 1); return pen.getImageData(0, 0, 1, 1).data; };
  // A row or a card that takes a faint tint is the usual hover; a flash is a change you see from the side of your eye.
  window.__strong = (a, b) => a[0] !== b[0] || Math.abs(a[1] - b[1]) > 0.15 || [2, 3].some((i) => { if (a[i] === b[i] || /url/.test(a[i] + b[i])) return false; const [p, q] = [rgb(a[i]), rgb(b[i])]; return Math.max(...[0, 1, 2].map((k) => Math.abs(p[k] - q[k]))) > 24; });
  // Wait for transitions to end instead of a fixed time.
  window.__rest = (cap) => Promise.race([new Promise((r) => setTimeout(r, cap)), new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() => Promise.all(document.getAnimations().filter((a) => a.playState === "running" && a.effect?.getComputedTiming().endTime < 2000).map((a) => a.finished.catch(() => {})))).then(() => new Promise((r) => setTimeout(r, 110)))]);
  return { total: list.length, tries: window.__targets.length, kinds: kinds.size };
};

export async function stateScan(page, { press = false, max = 60, settle = 400, each = 3 } = {}) {
  const home = page.url();
  const { total, tries, kinds } = await page.evaluate(setUp, each);
  const found = { flashes: [], shifts: [], silent: [], jumps: [], covered: [], leaves: [], checked: 0, kinds, left: Math.max(0, total - Math.min(tries, max)) };
  const rest = () => page.evaluate((ms) => window.__rest(ms), settle);
  for (let i = 0; i < Math.min(tries, max); i++) {
    await page.mouse.move(-10, -10); // right out of the window: a corner can have a hover of its own
    const at = await page.evaluate((i) => {
      const e = window.__targets[i];
      if (!e?.isConnected) return null;
      const name = `${e.tagName.toLowerCase()} "${(e.getAttribute("aria-label") || e.innerText || e.getAttribute("data-k") || e.id || "").trim().replace(/\s+/g, " ").slice(0, 32)}"${window.__more[i] ? ` (and ${window.__more[i]} more like it)` : ""}`;
      let r = e.getBoundingClientRect();
      if (r.width < 4 || r.height < 4 || !e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return null;
      const find = () => {
        r = e.getBoundingClientRect();
        // A point that really belongs to the thing: something may be drawn over its middle.
        const line = e.getClientRects()[0] || r; // a link over two lines: its middle can lie between them
        for (const b of [r, line]) for (const [fx, fy] of [[0.5, 0.5], [0.5, 0.1], [0.1, 0.5], [0.9, 0.5], [0.5, 0.9], [0.04, 0.04], [0.96, 0.96]]) {
          const x = b.left + b.width * fx, y = b.top + b.height * fy;
          let hit = document.elementFromPoint(x, y);
          while (hit?.shadowRoot && hit !== e) { const deep = hit.shadowRoot.elementFromPoint(x, y); if (!deep || deep === hit) break; hit = deep; }
          if (hit && (hit === e || e.contains(hit))) return { x, y, name, current: !!e.closest("[aria-current],[aria-selected=true],[aria-pressed=true]"), button: e.matches("button:not([type=submit]),summary,[role=button],[role=tab]") || (e.matches("button") && !e.form) };
        }
      };
      let hit = r.top > 60 && r.bottom < innerHeight - 60 ? find() : null;
      if (!hit) { e.scrollIntoView({ block: "center", behavior: "instant" }); hit = find(); }
      if (hit) return hit;
      const over = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return over ? { name, covered: `${over.tagName.toLowerCase()}${over.id ? "#" + over.id : over.classList[0] ? "." + over.classList[0] : ""}` } : null; // null: outside the window, such as a skip link
    }, i);
    if (!at) continue;
    if (at.covered) { found.covered.push(`${at.name}: under ${at.covered}`); continue; }
    found.checked++;
    await rest();
    const hover = async (extra) => {
      // Two looks before the hover: whatever changes by itself (an animation) is left out.
      await page.evaluate((i) => { window.__a = window.__snap(window.__targets[i]); }, i);
      await page.waitForTimeout(60);
      await page.evaluate((i) => {
        const now = new Map(window.__snap(window.__targets[i]).map((o) => [o.e, o]));
        window.__a = window.__a.filter((a) => { const o = now.get(a.e); return o && Math.abs(a.x - o.x) < 0.2 && Math.abs(a.y - o.y) < 0.2 && a.look.join() === o.look.join() && a.fine === o.fine; });
        window.__had = new Set(now.keys());
      }, i);
      await page.mouse.move(at.x, at.y, { steps: 2 });
      await rest();
      if (extra) await page.waitForTimeout(extra);
      return compare();
    };
    const compare = () =>
      page.evaluate((i) => {
        const me = window.__targets[i], b = new Map(window.__snap(me).map((o) => [o.e, o])), screen = innerWidth * innerHeight;
        let flash = 0, moved = 0, changed = false;
        const far = new Set(), near = (e) => me.contains(e) || e.contains(me) || (me.parentElement !== document.body && me.parentElement?.contains(e)), note = (e) => { if (near(e)) changed = true; else far.add(e); };
        for (const a of window.__a) {
          const o = b.get(a.e);
          if (!o) { note(a.e); continue; }
          const look = a.look.join() !== o.look.join();
          if (look || a.fine !== o.fine || a.shown !== o.shown) note(a.e);
          const outline = a.e instanceof SVGElement && getComputedStyle(a.e).fill === "none"; // a line round a thing is not a flash
          // A menu that opens is not a flash either: it was not there before.
          if (look && !outline && a.shown && o.shown && a.area > screen * 0.05 && window.__strong(a.look, o.look)) flash = Math.max(flash, a.area / screen);
          if (Math.abs(a.x - o.x) > 1.5 || Math.abs(a.y - o.y) > 1.5) { note(a.e); if (a.shown && a.area && !me.contains(a.e) && !a.e.contains(me)) moved++; }
        }
        for (const e of b.keys()) if (!window.__had.has(e)) note(e);
        // Away from the pointer, only what changes on both looks is an answer to it: pages also move by themselves.
        if ([...far].some((e) => window.__far?.has(e))) changed = true;
        window.__far = far;
        return { flash, moved, changed };
      }, i);
    await page.evaluate(() => { window.__far = null; });
    let d = await hover(0);
    if (!d.changed) {
      await page.waitForTimeout(250); // some menus open after a delay
      await page.evaluate(() => { window.__far = null; });
      d = await compare();
    }
    if (d.flash || d.moved || !d.changed) {
      // Look again before reporting: a page also moves by itself.
      await page.mouse.move(-10, -10);
      await rest();
      const again = await hover(200);
      d = { flash: Math.min(d.flash, again.flash), moved: Math.min(d.moved, again.moved), changed: d.changed || again.changed };
    }
    if (d.flash) found.flashes.push(`${at.name}: ${Math.round(d.flash * 100)}% of the screen changes on hover`);
    if (d.moved) found.shifts.push(`${at.name}: ${d.moved} thing(s) move on hover`);
    if (!d.changed && !at.current) found.silent.push(at.name);
    if (press && at.button) {
      const place = (i) => { const e = window.__targets?.[i], r = e?.isConnected && e.getBoundingClientRect(); return r && r.width ? [r.left, r.top] : null; };
      const before = await page.evaluate(place, i);
      await page.mouse.click(at.x, at.y);
      await page.waitForTimeout(120);
      const after = await rest().then(() => page.evaluate(place, i)).catch(() => null);
      if (page.url() !== home || !(await page.evaluate(() => !!window.__targets).catch(() => false))) {
        found.leaves.push(at.name);
        await page.goto(home);
        await page.waitForTimeout(settle);
        await page.evaluate(setUp, each);
        continue;
      }
      if (before && after) {
        const [x, y] = [after[0] - before[0], after[1] - before[1]];
        if (Math.abs(x) > 2 || Math.abs(y) > 2) found.jumps.push(`${at.name}: moves ${Math.round(Math.abs(y) > Math.abs(x) ? y : x)}px ${Math.abs(y) > Math.abs(x) ? "" : "sideways "}when pressed`);
      }
      await page.keyboard.press("Escape");
    }
  }
  return found;
}
