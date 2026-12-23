// state-scan.mjs, part of the production-pass skill (MIT).
//
// Hover and press faults cannot be seen in a screenshot. This moves a real pointer over everything
// that can be pressed and reports what the page does. It needs a Playwright page:
//
//   import { stateScan } from "./state-scan.mjs";
//   const found = await stateScan(page, { press: true });
//
//   flashes    hovering lights up a large area, which flickers as the pointer crosses it
//   shifts     hovering moves other things
//   silent     hovering changes nothing at all, so it does not look pressable
//   jumps      pressing a button moves that button from under the pointer
//
// Limits, said plainly: `press` clicks buttons, so use test data and never someone else's live site.
// Links and submit buttons are not pressed. It checks the first `max` things it finds and says how
// many it left. A finding is a candidate: look at it before changing anything.

const snapshot = () => {
  const out = [];
  for (const e of document.querySelectorAll("body *")) {
    const r = e.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) continue;
    const s = getComputedStyle(e);
    out.push({ e, x: r.left + scrollX, y: r.top + scrollY, area: r.width * r.height, look: [s.filter, s.opacity, s.backgroundColor, s.fill], fine: [s.color, s.boxShadow, s.borderColor, s.textDecorationLine, s.textDecorationColor, s.outlineStyle, s.transform, s.stroke, s.strokeWidth].join() });
  }
  return out;
};

export async function stateScan(page, { press = false, max = 60, settle = 260 } = {}) {
  await page.evaluate(`window.__snap = ${snapshot}`);
  const total = await page.evaluate(() => {
    const seen = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 4 && r.height > 4 && s.visibility !== "hidden" && Number(s.opacity) > 0; };
    const named = [...document.querySelectorAll("a[href],button,summary,[role=button],[role=tab],[role=option],[role=menuitem]")];
    // Things that are only a pointer cursor, such as parts of a drawing.
    const cursor = [...document.querySelectorAll("body *")].filter((e) => getComputedStyle(e).cursor === "pointer" && getComputedStyle(e.parentElement).cursor !== "pointer" && !e.matches("a,button,summary,label,input,select") && !e.closest("a,button,summary,label"));
    window.__targets = [...new Set([...cursor, ...named])].filter(seen);
    return window.__targets.length;
  });
  const found = { flashes: [], shifts: [], silent: [], jumps: [], checked: Math.min(total, max), left: Math.max(0, total - max) };
  for (let i = 0; i < Math.min(total, max); i++) {
    await page.mouse.move(1, 1); // leave the last thing first, or its hover state shifts what is measured next
    await page.waitForTimeout(60);
    const at = await page.evaluate((i) => {
      const e = window.__targets[i];
      if (!e.isConnected) return null;
      e.scrollIntoView({ block: "center", behavior: "instant" });
      const r = e.getBoundingClientRect();
      // A point that really belongs to the thing: something may be drawn over its middle.
      for (const [fx, fy] of [[0.5, 0.5], [0.5, 0.1], [0.1, 0.5], [0.9, 0.5], [0.5, 0.9], [0.04, 0.04], [0.96, 0.96]]) {
        const x = r.left + r.width * fx, y = r.top + r.height * fy, hit = document.elementFromPoint(x, y);
        if (hit && (hit === e || e.contains(hit))) return { x, y, name: `${e.tagName.toLowerCase()} "${(e.getAttribute("aria-label") || e.innerText || e.getAttribute("data-k") || e.id || "").trim().replace(/\s+/g, " ").slice(0, 32)}"`, current: !!e.closest('[aria-current],[aria-selected=true]'), button: e.matches("button:not([type=submit]),summary,[role=button],[role=tab]") };
      }
      return null;
    }, i);
    if (!at) continue;
    await page.waitForTimeout(settle);
    // Two looks before the hover: whatever changes by itself (an animation) is left out.
    await page.evaluate(() => { window.__a = window.__snap(); });
    await page.waitForTimeout(90);
    await page.evaluate(() => {
      const now = new Map(window.__snap().map((o) => [o.e, o]));
      window.__a = window.__a.filter((a) => { const o = now.get(a.e); return o && Math.abs(a.x - o.x) < 0.2 && Math.abs(a.y - o.y) < 0.2 && a.look.join() === o.look.join() && a.fine === o.fine; });
      window.__n = now.size;
    });
    await page.mouse.move(at.x, at.y, { steps: 2 });
    await page.waitForTimeout(settle);
    const d = await page.evaluate(() => {
      const b = new Map(window.__snap().map((o) => [o.e, o])), screen = innerWidth * innerHeight;
      let flash = 0, moved = 0, changed = false;
      for (const a of window.__a) {
        const o = b.get(a.e);
        if (!o) { changed = true; continue; }
        const look = a.look.join() !== o.look.join();
        if (look || a.fine !== o.fine) changed = true;
        const outline = a.e instanceof SVGElement && getComputedStyle(a.e).fill === "none"; // a line round a thing is not a flash
        if (look && !outline && a.area > screen * 0.05) flash = Math.max(flash, a.area / screen);
        if (Math.abs(a.x - o.x) > 1.5 || Math.abs(a.y - o.y) > 1.5) moved++;
      }
      return { flash, moved, changed: changed || moved > 0 || b.size !== window.__n };
    });
    if (d.flash) found.flashes.push(`${at.name}: ${Math.round(d.flash * 100)}% of the screen changes on hover`);
    if (d.moved) found.shifts.push(`${at.name}: ${d.moved} thing(s) move on hover`);
    if (!d.changed && !at.current) found.silent.push(at.name);
    if (press && at.button) {
      const before = await page.evaluate((i) => window.__targets[i].getBoundingClientRect().top, i);
      await page.mouse.click(at.x, at.y);
      await page.waitForTimeout(settle);
      const after = await page.evaluate((i) => (window.__targets[i].isConnected ? window.__targets[i].getBoundingClientRect().top : null), i);
      if (after !== null && Math.abs(after - before) > 2) found.jumps.push(`${at.name}: moves ${Math.round(after - before)}px when pressed`);
    }
  }
  return found;
}
