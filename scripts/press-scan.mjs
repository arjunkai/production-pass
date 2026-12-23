// press-scan.mjs, part of the production-pass skill (MIT).
//
// state-scan.mjs asks what a control does when it is pointed at. This presses each one, on a fresh copy of the page every
// time, and asks what the person is left with. It needs a Playwright browser:
//
//   node press-scan.mjs <url or file>          or:   const found = await pressScan(browser, url);
//
//   noAnswer    nothing on the screen changed within two seconds of the press
//   likeHover   choosing a thing looks the same as pointing at it, so the press seems to do nothing
//   lost        once the pointer leaves, the chosen thing looks as it did before
//   focusLost   after the press, or after closing what it opened, the keyboard is nowhere on the page
//   moved       things above the control, or beside it, moved
//   twice       a quick double press adds two of something
//   early       Escape pressed before a thing has finished opening is ignored, or leaves something invisible in the way
//   backOpen    a dialog that stays open when the person goes Back to another view
//   notLinks    a press that opens another address and is not a link: no new tab, no copy, no status bar
//
// Limits, said plainly: it presses buttons, so use test data and never someone else's live site. Links and submit buttons are
// not pressed. Two of each kind of control are tried, up to `max`. A finding is a candidate: do it by hand before changing anything.
import { createRequire } from "node:module";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { setUp } from "./state-scan.mjs";

const DIALOG = "dialog[open],[role=dialog],[role=alertdialog],[aria-modal=true]";
const STATES = ["aria-pressed", "aria-selected", "aria-checked", "aria-current"];

const tools = ([DIALOG, STATES]) => {
  const seen = (e) => { const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2 && e.checkVisibility({ opacityProperty: true, visibilityProperty: true }); };
  const say = (e) => `${e.tagName.toLowerCase()} "${(e.getAttribute("aria-label") || e.innerText || e.id || "").trim().replace(/\s+/g, " ").slice(0, 32)}"`;
  const T = (i) => window.__targets[i];
  const P = (window.__p = {
    find: (i) => {
      const e = T(i);
      if (!e?.isConnected) return null;
      let r = e.getBoundingClientRect();
      if (r.top < 60 || r.bottom > innerHeight - 60) { e.scrollIntoView({ block: "center", behavior: "instant" }); r = e.getBoundingClientRect(); }
      const left = Math.max(0, r.left - 10), top = Math.max(0, r.top - 10);
      for (const [a, b] of [[0.5, 0.5], [0.2, 0.5], [0.5, 0.15], [0.8, 0.8]]) {
        const x = r.left + r.width * a, y = r.top + r.height * b, hit = document.elementFromPoint(x, y);
        if (!hit || !(hit === e || e.contains(hit) || e.getRootNode() !== document)) continue;
        return { x, y, name: say(e), link: !!e.closest("a[href]"), submit: e.matches("[type=submit]") || (e.matches("button:not([type])") && !!e.form),
          button: e.matches("button,summary,[role=button],[role=tab],[role=option]"), drawn: e instanceof SVGElement,
          current: STATES.some((s) => ["true", "page"].includes(e.getAttribute(s))), state: STATES.some((s) => e.hasAttribute(s)) || e.matches("[role=tab],[role=option]"),
          clip: { x: left, y: top, width: Math.max(1, Math.min(innerWidth - left, r.width + 20)), height: Math.max(1, Math.min(innerHeight - top, r.height + 20)) } };
      }
      return null;
    },
    dialogs: () => [...document.querySelectorAll(DIALOG)].filter(seen).length,
    state: () => ({
      dialogs: P.dialogs(), body: !document.activeElement || document.activeElement === document.body, scroll: scrollY,
      text: document.body.innerText + [...document.querySelectorAll("input,textarea,select")].map((e) => e.value + e.checked).join(),
      lists: [...document.querySelectorAll("ul,ol,tbody,[role=list],[role=listbox],[role=grid],[role=feed]")].map((e) => e.children.length),
    }),
    mark: () => {
      const worth = (e) => e.matches("button,a,input,select,textarea,img,svg") || [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim());
      window.__was = [...document.querySelectorAll("body *")].filter((e) => worth(e) && seen(e)).map((e) => { const r = e.getBoundingClientRect(); return { e, x: r.left, y: r.top, b: r.bottom }; });
    },
    moved: (i) => {
      const me = T(i), at = window.__was.find((w) => w.e === me), out = [];
      if (!at || !me.isConnected) return "";
      const mine = me.getBoundingClientRect(), home = me.closest("section,form,ul,ol,table,nav,header,footer,aside") || me.parentElement;
      for (const w of window.__was) {
        if (!w.e.isConnected || !seen(w.e) || me.contains(w.e) || w.e.contains(me) || w.b < 0 || w.y > innerHeight) continue;
        const r = w.e.getBoundingClientRect(), dx = Math.round(r.left - w.x), dy = Math.round(r.top - w.y);
        const over = w.x < mine.right && r.right > mine.left; // a total in the next column that grows is an answer
        if ((w.b <= at.y + 1 && over && Math.abs(dy) > 2) || (Math.abs(dx) > 2 && !home.contains(w.e))) out.push({ e: w.e, dx, dy });
      }
      if (!out.length) return "";
      const { e, dx, dy } = out[0];
      return `${out.length} thing(s) that have nothing to do with it move, first ${say(e)}, by ${Math.abs(dy) > Math.abs(dx) ? `${dy}px` : `${dx}px sideways`}`;
    },
    // Something nobody can see, lying where the control is.
    blocked: (i, x, y) => {
      const e = T(i), hit = document.elementFromPoint(x, y);
      if (!e?.isConnected || !seen(e) || !hit || hit === e || e.contains(hit) || hit.contains(e) || P.dialogs()) return "";
      for (let n = hit; n && n !== document.body; n = n.parentElement) if (Number(getComputedStyle(n).opacity) < 0.05) return `<${n.tagName.toLowerCase()}${n.id ? ` id="${n.id}"` : ""}>`;
      return "";
    },
  });
  // Printing and new windows cannot be seen in a picture, and still count as an answer.
  window.__did = 0;
  window.print = () => { window.__did++; };
  window.open = () => { window.__did++; return null; };
};

export async function pressScan(browser, url, { max = 20, lanes = 4, size = [1366, 800], settle = 400, colorScheme = "light" } = {}) {
  const found = { noAnswer: [], likeHover: [], lost: [], focusLost: [], moved: [], twice: [], early: [], backOpen: [], notLinks: [] };
  const put = (k, t) => { if (!found[k].includes(t)) found[k].push(t); };
  const same = (a, b) => !!a && !!b && a.equals(b);
  // A hash that names a view ("#/orders") is an address; one that only names a place on the page is not.
  const where = (u) => { const x = new URL(u); return x.origin + x.pathname + (/^#!?\//.test(x.hash) ? x.hash : ""); };
  const short = (u) => { const x = new URL(u); return (x.pathname.split("/").pop() || "/") + x.hash; };

  // Every try gets its own copy of the page, with nothing saved by the one before.
  const withPage = async (work) => {
    const c = await browser.newContext({ viewport: { width: size[0], height: size[1] }, colorScheme });
    try {
      const page = await c.newPage(), did = { n: 0 };
      for (const e of ["dialog", "popup", "download", "filechooser"]) page.on(e, (d) => { did.n++; if (e === "dialog") d.dismiss().catch(() => {}); });
      await page.goto(url, { waitUntil: "load" });
      await page.waitForTimeout(settle);
      const { tries } = await page.evaluate(setUp, 2);
      await page.evaluate(tools, [DIALOG, STATES]);
      return await work({
        page, did, tries,
        find: (i) => page.evaluate((i) => window.__p.find(i), i),
        state: () => page.evaluate(() => window.__p.state()),
        rest: async (extra = 0) => { await page.evaluate(() => window.__rest(700)).catch(() => {}); if (extra) await page.waitForTimeout(extra); },
        shot: (clip) => page.screenshot(clip ? { clip } : {}).catch(() => null),
        here: () => page.evaluate(() => !!window.__p).catch(() => false),
      });
    } finally { await c.close(); }
  };

  const total = await withPage(async (o) => o.tries);
  let tried = 0;

  const press = (i) => withPage(async (o) => {
    const { page } = o, at = await o.find(i);
    if (!at || at.link || at.submit || at.current) return null;
    const from = page.url();
    if (!at.button && !at.drawn && !at.state) { // only a pointer cursor: all that is asked is whether it should be a link
      await page.mouse.click(at.x, at.y); await page.waitForTimeout(250);
      if (where(page.url()) !== where(from)) { tried++; put("notLinks", `${at.name}: opens ${short(page.url())} and is not a link`); }
      return null;
    }
    tried++;
    await page.mouse.move(1, 1); await o.rest();
    const atRest = await o.shot(at.clip);
    await page.mouse.move(at.x, at.y, { steps: 2 }); await o.rest(80);
    const screen = await o.shot(), still = same(screen, await o.shot()), pointed = await o.shot(at.clip), was = await o.state();
    await page.evaluate(() => window.__p.mark());
    await page.mouse.click(at.x, at.y); await page.waitForTimeout(60); await o.rest();
    if (where(page.url()) !== where(from)) { put("notLinks", `${at.name}: opens ${short(page.url())} and is not a link`); return null; }
    if (!(await o.here())) return null;
    let now = await o.state(), after = await o.shot();
    const silent = async () => still && !o.did.n && !(await page.evaluate(() => window.__did)) && same(screen, after);
    if (await silent()) {
      await page.waitForTimeout(2000); after = await o.shot(); now = await o.state();
      if (await silent()) put("noAnswer", `${at.name}: nothing on the screen changed in two seconds${now.text !== was.text ? ", though something out of view did" : ""}`);
    }
    if (now.scroll === was.scroll) { const m = await page.evaluate((i) => window.__p.moved(i), i); if (m) put("moved", `${at.name}: ${m}`); }
    const opened = now.dialogs > was.dialogs;
    if (now.body && at.button) put("focusLost", `${at.name}: after the press the keyboard is nowhere`);
    if (!opened && still && (at.state || at.drawn) && !same(screen, after)) { // a choice: it shows while pointed at, and stays after
      const chosen = await o.shot(at.clip);
      await page.mouse.move(1, 1); await o.rest(80);
      if (same(await o.shot(at.clip), atRest)) put("lost", `${at.name}: once the pointer leaves it looks as it did before it was chosen`);
      else if (same(chosen, pointed)) put("likeHover", `${at.name}: chosen looks the same as pointed at`);
    }
    let closes = false;
    if (opened) {
      await page.waitForTimeout(500); // well after it has opened; early() asks about too soon
      await page.keyboard.press("Escape"); await page.waitForTimeout(500); await o.rest();
      const shut = await o.state(); closes = shut.dialogs <= was.dialogs;
      if (closes && shut.body) put("focusLost", `${at.name}: after closing what it opened the keyboard is nowhere`);
    }
    const adds = now.lists.length === was.lists.length ? now.lists.map((n, k) => n - was.lists[k]) : [];
    return { at, had: was.dialogs, opened, closes, adds };
  });

  const early = (i, { at, had }) => withPage(async (o) => {
    const q = await o.find(i); if (!q) return;
    await o.page.mouse.click(q.x, q.y); await o.page.waitForTimeout(40); await o.page.keyboard.press("Escape"); await o.page.waitForTimeout(1000);
    if ((await o.state()).dialogs > had) return put("early", `${at.name}: Escape pressed at once is ignored, and it stays open`);
    const veil = await o.page.evaluate(([i, x, y]) => window.__p.blocked(i, x, y), [i, q.x, q.y]);
    if (veil) put("early", `${at.name}: closed at once, it leaves ${veil} lying over the page, where nobody can see it`);
  });

  // Go to another view of the same page first, open the thing there, then go Back.
  const back = (i, { at, had }) => withPage(async (o) => {
    const { page } = o, from = page.url(), link = page.locator('a[href*="#"]:visible').first();
    if (!(await link.count())) return;
    await link.click({ timeout: 1500 }); await page.waitForTimeout(300);
    if (page.url() === from || !(await o.here())) return;
    const q = await o.find(i); if (!q) return;
    await page.mouse.click(q.x, q.y); await page.waitForTimeout(500);
    if ((await o.state()).dialogs <= had) return;
    await page.goBack({ timeout: 3000 }).catch(() => {}); await page.waitForTimeout(700);
    if ((await o.here()) && (await o.state()).dialogs > had) put("backOpen", `${at.name}: what it opens is still open after going Back to another view`);
  });

  const twice = (i, { at, adds }) => withPage(async (o) => {
    const q = await o.find(i); if (!q) return;
    const a = await o.state();
    await o.page.mouse.click(q.x, q.y); await o.page.waitForTimeout(60); await o.page.mouse.click(q.x, q.y); await o.page.waitForTimeout(700);
    const z = await o.state();
    if (adds.some((n, k) => n > 0 && z.lists[k] - a.lists[k] === n * 2)) put("twice", `${at.name}: pressed twice quickly it adds two (right for "Add a row", wrong for an order or a save)`);
  });

  const one = async (i) => {
    try {
      const r = await press(i); if (!r) return;
      if (r.closes) await early(i, r);
      if (r.opened) await back(i, r);
      if (r.adds.some((n) => n > 0)) await twice(i, r);
    } catch (e) { if (process.env.DEBUG) console.error(i, e); }
  };
  const queue = Array.from({ length: Math.min(total, max) }, (_, i) => i);
  await Promise.all(Array.from({ length: Math.min(lanes, queue.length) }, async () => { while (queue.length) await one(queue.shift()); }));
  return { ...found, tried: `${tried} pressed, ${Math.max(0, total - max)} left` };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE || "playwright-core"), a = process.argv[2];
  const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : { channel: "chrome" });
  try {
    for (const [k, v] of Object.entries(await pressScan(browser, existsSync(a) ? pathToFileURL(resolve(a)).href : a))) if (v.length) console.log(typeof v === "string" ? `buttons: ${v}` : `${k}: ${v.length}\n${v.map((x) => `  - ${x}`).join("\n")}`);
  } finally { await browser.close(); }
}
