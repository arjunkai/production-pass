// scene-scan.mjs, part of the production-pass skill (MIT).
//
// This makes pictures for a person or an agent to look at; it judges nothing. It goes through the things drawn in a map or a 3D scene: each
// kind of thing, in each state, close and far, on one sheet, because most faults show side by side and not in any single picture. On one app its
// own flags found nothing, while looking at the sheets found a board that was black at night; the flags are gone.
// It needs a Playwright browser, and a hook in the page (below): without a way to place the camera a scene cannot be pictured, and it says so.
//
// Chrome without a window draws 3D in software unless told otherwise, and a run then takes many minutes. So this starts it with the computer's
// graphics card: --use-angle=d3d11 on Windows, metal on a Mac, gl on Linux. ANGLE=<name> changes that, ANGLE=none leaves the flag out.
//
//   node scene-scan.mjs <url or file> [--out folder] [--size 1920x1000] [--scale 2] [--kinds "House,Tree"]
//   node scene-scan.mjs <url or file> --motion 8      how things move, from their positions; no pictures are taken meanwhile
//   node scene-scan.mjs <url or file> --cost [--label before]      the time a frame takes; run it again after a change to compare
//
// The hook, in a development build only. Everything in it may be async:
//
//   window.sceneCheck = {
//     kinds: () => ["House", "Tree", "Crane"],            every kind the drawing code can draw, the rare ones too: read it from the code
//     states: { time: ["day", "night"], season: ["summer", "winter"] },      the first of each is the usual one
//     set: (name, value) => {},                           put the whole scene in that state, and finish drawing
//     look: (kind, view) => ({ x, y, width, height }),    aim at one of that kind, "near" (the closest zoom) or "far"; if none is there, stand
//                                                         one up, or hold the job that shows it half way. Returns where it is in the window, or false
//     home: () => {},                                     the view people open on
//     positions: () => [{ id, x, y, height, heading }],   for --motion: everything that moves, now; heading in degrees
//   };
//
//   hidden   the hook could not show it, so there is no picture of it
//   jumps    (--motion) it moved, turned or dropped much further in one frame than it usually does. It has not yet found anything in a real app
//
// Limits, said plainly: states are tried one at a time and not every mixture of them. A picture is not a
// look: nothing is checked until somebody writes what they saw. Frame times are only worth comparing with
// themselves: same computer, same view, nothing else running, a few minutes apart.
import { createRequire } from "node:module";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export const NO_HOOK = "This scene cannot be checked yet: the page has no window.sceneCheck, so nothing can place the camera. Say so at the start of the pass, and ask to add the hook described at the top of scene-scan.mjs.";
const open = async (browser, url, { size = [1920, 1000], scale = 2 } = {}) => {
  const c = await browser.newContext({ viewport: { width: size[0], height: size[1] }, deviceScaleFactor: scale }), page = await c.newPage();
  await page.goto(url, { waitUntil: "load" });
  const hook = await page.waitForFunction(() => !!window.sceneCheck, null, { timeout: 5000 }).then(() => true, () => false);
  return { c, page, hook };
};

export async function sceneScan(browser, url, { size, scale, kinds: only, save } = {}) {
  const found = { hidden: [], errors: [] }, { c, page, hook } = await open(browser, url, { size, scale });
  try {
    if (!hook) return { ...found, hook: false, kinds: [], columns: [] };
    page.on("pageerror", (e) => found.errors.push(String(e).slice(0, 140)));
    const { kinds, states } = await page.evaluate(async () => ({ kinds: await window.sceneCheck.kinds(), states: window.sceneCheck.states || {} }));
    const list = [...new Set(kinds.map(String))].filter((k) => !only || only.includes(k)), axes = Object.entries(states);
    const columns = [{ name: axes.map(([, v]) => v[0]).join(", ") || "as it is" }, ...axes.flatMap(([axis, v]) => v.slice(1).map((value) => ({ name: value, axis, value })))];
    const view = page.viewportSize(), draw = () => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    const shoot = async (kind, v) => {
      const at = await page.evaluate(async ([k, v]) => { const r = await window.sceneCheck.look(k, v); return r && typeof r === "object" ? { x: r.x, y: r.y, width: r.width, height: r.height } : !!r; }, [kind, v]); await draw();
      if (!at) return null;
      const box = at === true ? { x: view.width * 0.35, y: view.height * 0.35, width: view.width * 0.3, height: view.height * 0.3 } : at;
      const x = Math.max(0, box.x), y = Math.max(0, box.y), clip = { x, y, width: Math.min(view.width, box.x + box.width) - x, height: Math.min(view.height, box.y + box.height) - y };
      if (clip.width < 2 || clip.height < 2) return null; // aimed at, and out of the window
      const pad = Math.max(clip.width, clip.height) * 0.6, left = Math.max(0, x - pad), top = Math.max(0, y - pad);
      return { round: (await page.screenshot({ clip: { x: left, y: top, width: Math.min(view.width - left, clip.width + 2 * pad), height: Math.min(view.height - top, clip.height + 2 * pad) } })).toString("base64") };
    };
    const shots = {}, homes = [];
    for (const col of columns) {
      if (col.axis) await page.evaluate(([a, v]) => window.sceneCheck.set(a, v), [col.axis, col.value]);
      for (const k of list) { const near = await shoot(k, "near"), far = near && (await shoot(k, "far")); (shots[k] ||= []).push(near && { near, far }); }
      if (await page.evaluate(async () => { if (!window.sceneCheck.home) return false; await window.sceneCheck.home(); return true; })) { await draw(); homes.push({ name: col.name, pic: await page.screenshot() }); }
      if (col.axis) await page.evaluate(([a, v]) => window.sceneCheck.set(a, v), [col.axis, states[col.axis][0]]);
    }
    for (const k of list) { const i = shots[k].findIndex((s) => !s); if (i >= 0) found.hidden.push(`${k}: the hook could not show it ${i ? `in ${columns[i].name}` : ""}`.trim()); }
    if (save) {
      mkdirSync(save, { recursive: true }); const img = (d) => `<img style="width:100%;display:block" src="data:image/png;base64,${d}">`, safe = (t) => String(t).replace(/[<&]/g, "");
      for (const k of list) {
        const sheet = await c.newPage(); await sheet.setViewportSize({ width: Math.min(2400, Math.max(500, columns.length * 380)), height: 200 });
        await sheet.setContent(`<body style="margin:0;padding:8px;font:16px Arial;background:#fff"><b>${safe(k)}</b><div style="display:grid;grid-template-columns:repeat(${columns.length},minmax(0,1fr));gap:8px;margin-top:8px;align-items:start">${columns.map((x) => `<div>${safe(x.name)}</div>`).join("")}${["near", "far"].map((v) => shots[k].map((s) => `<div>${s?.[v] ? img(s[v].round) : "not shown"}</div>`).join("")).join("")}</div>`);
        await sheet.screenshot({ path: join(save, `scene-${k.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.png`), fullPage: true }); await sheet.close();
      }
      for (const h of homes) writeFileSync(join(save, `scene-home-${h.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.png`), h.pic);
    }
    return { ...found, hook: true, kinds: list, columns: [...columns.map((x) => x.name), ...(homes.length ? ["from the home view"] : [])], shown: Object.fromEntries(list.map((k) => [k, shots[k].map(Boolean)])) };
  } finally { await c.close(); }
}

// A picture holds the page up, and the stall then reads as a fault in the motion. So: positions only, read once a frame.
export async function motionScan(browser, url, { seconds = 8, size } = {}) {
  const { c, page, hook } = await open(browser, url, { size, scale: 1 });
  try {
    if (!hook || !(await page.evaluate(() => !!window.sceneCheck.positions))) return { jumps: [], hook, tried: "not run: the hook has no positions()" };
    const frames = await page.evaluate((ms) => new Promise((done) => { const out = [], t0 = performance.now(), f = (t) => { out.push([t, window.sceneCheck.positions().map((p) => ({ id: String(p.id), x: +p.x || 0, y: +p.y || 0, height: +p.height || 0, heading: p.heading === undefined ? null : +p.heading }))]); if (performance.now() - t0 < ms) requestAnimationFrame(f); else done(out); }; requestAnimationFrame(f); }), seconds * 1000);
    const mid = (v) => [...v].sort((a, b) => a - b)[v.length >> 1] || 0, usual = mid(frames.slice(1).map(([t], i) => t - frames[i][0])), tracks = {}, jumps = []; let stalls = 0;
    for (let i = 1; i < frames.length; i++) {
      const dt = frames[i][0] - frames[i - 1][0]; if (dt <= 0) continue; if (dt > usual * 3) { stalls++; continue; } // the page stood still, not the thing
      const was = new Map(frames[i - 1][1].map((p) => [p.id, p]));
      for (const p of frames[i][1]) { const q = was.get(p.id); if (!q) continue; const turn = p.heading === null || q.heading === null ? 0 : Math.abs(((p.heading - q.heading + 540) % 360) - 180); (tracks[p.id] ||= []).push({ at: (frames[i][0] - frames[0][0]) / 1000, speed: Math.hypot(p.x - q.x, p.y - q.y) / dt, drop: Math.abs(p.height - q.height) / dt, turn }); }
    }
    for (const [id, steps] of Object.entries(tracks)) {
      const moving = steps.filter((s) => s.speed > 0), speed = mid(moving.map((s) => s.speed)); if (moving.length < 10) continue;
      const say = (what, s) => jumps.push(`${id}: ${what} at ${s.at.toFixed(1)} s`), worst = (f) => steps.reduce((a, b) => (f(b) > f(a) ? b : a));
      const far = worst((s) => s.speed), drop = worst((s) => s.drop), turn = worst((s) => s.turn);
      if (far.speed > speed * 4) say(`moves ${(far.speed / speed).toFixed(0)} times its usual step in one frame`, far);
      if (drop.drop > speed * 3) say("changes height in one frame instead of following the ground", drop);
      if (turn.turn > 45) say(`turns ${Math.round(turn.turn)} degrees in one frame`, turn);
    }
    return { jumps, hook, tried: Object.keys(tracks).length ? `${Object.keys(tracks).length} moving thing(s), ${frames.length} frames${stalls ? `, ${stalls} left out where the page itself stalled` : ""}` : "found nothing moving to test: watch it by hand" };
  } finally { await c.close(); }
}

// Milliseconds a frame takes, with the browser not waiting for the screen (see `quick` below). Two loads of one page differ by more than
// two runs of one load, so the page is opened afresh for each of three rounds.
export async function costScan(browser, url, { size, rounds = 3, runs = 3, frames = 60 } = {}) {
  const all = []; for (let i = 0; i < rounds; i++) all.push(...(await costOnce(browser, url, { size, runs, frames })));
  const s = all.sort((a, b) => a - b); return { ms: +s[s.length >> 1].toFixed(2), low: +s[0].toFixed(2), high: +s.at(-1).toFixed(2) };
}
async function costOnce(browser, url, { size, runs, frames }) {
  const { c, page, hook } = await open(browser, url, { size, scale: 1 });
  try {
    if (hook) await page.evaluate(() => window.sceneCheck.home?.());
    return await page.evaluate(async ([runs, frames]) => { const go = (n) => new Promise((r) => { const t0 = performance.now(); let k = 0; const f = () => (++k > n ? r((performance.now() - t0) / n) : requestAnimationFrame(f)); requestAnimationFrame(f); }); await go(30); const out = []; for (let i = 0; i < runs; i++) out.push(await go(frames)); return out; }, [runs, frames]);
  } finally { await c.close(); }
}
export const graphics = () => { const g = process.env.ANGLE || { win32: "d3d11", darwin: "metal" }[process.platform] || "gl"; return g === "none" ? [] : [`--use-angle=${g}`]; };
export const quick = ["--disable-frame-rate-limit", "--disable-gpu-vsync"];
// A frame has about 16 ms: a third of one either way is nothing anybody can see, whatever the spread says.
export const compareCost = (a, b) => (Math.abs(b.ms - a.ms) >= 0.33 && (b.low > a.high || b.high < a.low) ? `${b.ms > a.ms ? "slower" : "faster"} by ${Math.abs(Math.round(((b.ms - a.ms) / a.ms) * 100))}%: ${a.ms} ms a frame before (${a.low} to ${a.high}), ${b.ms} now (${b.low} to ${b.high})` : `no change that can be told from the spread: ${a.ms} ms before (${a.low} to ${a.high}), ${b.ms} now (${b.low} to ${b.high})`);

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE || "playwright-core"), arg = (n, d) => { const i = process.argv.indexOf(`--${n}`); return i < 0 ? d : process.argv[i + 1]; }, has = (n) => process.argv.includes(`--${n}`);
  const a = process.argv[2], url = existsSync(a) ? pathToFileURL(resolve(a)).href : a, out = resolve(arg("out", "scan-out")), size = arg("size", "1920x1000").split("x").map(Number);
  const browser = await chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : { channel: "chrome" }), args: [...graphics(), ...(has("cost") ? quick : [])] });
  try {
    if (has("motion")) { const m = await motionScan(browser, url, { seconds: Number(arg("motion")) || 8, size }); console.log(m.hook ? `motion: ${m.tried}${m.jumps.length ? `\n${m.jumps.map((j) => `  - ${j}`).join("\n")}` : ""}` : NO_HOOK); }
    else if (has("cost")) {
      mkdirSync(out, { recursive: true }); const f = join(out, "scene-cost.json"), had = existsSync(f) ? JSON.parse(readFileSync(f, "utf8")) : [], now = { label: arg("label", new Date().toISOString().slice(0, 16)), url: a, ...(await costScan(browser, url, { size })) }, was = had[0];
      writeFileSync(f, JSON.stringify([...had, now], null, 1)); console.log(was ? `cost against "${was.label}": ${compareCost(was, now)}` : `cost: ${now.ms} ms a frame (${now.low} to ${now.high} in nine runs), kept as "${now.label}". Run it again after the change, in the same view`);
    } else {
      const s = await sceneScan(browser, url, { size, scale: Number(arg("scale", 2)), kinds: arg("kinds")?.split(",").map((k) => k.trim()), save: out });
      if (!s.hook) { console.log(NO_HOOK); process.exitCode = 2; }
      else {
        for (const k of ["hidden", "errors"]) if (s[k].length) console.log(`${k}: ${s[k].length}\n${s[k].map((x) => `  - ${x}`).join("\n")}`);
        if (!s.kinds.length || s.hidden.length === s.kinds.length) console.log("found nothing to picture. This is not a pass: look by hand");
        console.log(`scene: ${s.kinds.length} kinds in ${s.columns.length} columns, a sheet for each in ${out}. Nothing has been checked until somebody looks at them. Is that every kind the drawing code can draw? Check the code, not your memory.`);
      }
    }
  } finally { await browser.close(); }
}
