// record.mjs, part of the production-pass skill (MIT).
//
// A record nobody checks is a record nobody fills in: in a blind test it was missing from three passes of three, and none of them
// said so. scan.mjs writes the record with its boxes already named from the page, and scan.mjs and delta.mjs end by
// printing what is still empty. By itself:
//
//   node record.mjs <pass-record.md>
//
// An empty box is a step that was skipped. "not run: why" and "not tried" are answers, and are counted out loud. "done", "ok" and
// "yes" are not answers: write what the step produced.
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const NAME = "pass-record.md";
const FIRST = [
  ["Whole page", "what it is for, what is good and must stay, and what holds it back most, if anything"],
  ["A page like it", "the address of the well-made page you opened beside it, and three things it does better"],
];
const STEPS = [
  ["Baseline", "names, places and states that differ, and whose pattern each fix follows"],
  ["Words", "what changed, now and proposed"],
  ["Figures", "each one worked out again; each fact opened at its source"],
  ["In use", "what was pressed, typed and dragged: pointer, keyboard, touch"],
  ["Four people", "where each one stopped"],
  ["Fresh reader", "what they found, and what was done about it"],
];
const CHECKS = [
  ["Design", "what step 0 decided: the look is fine, or what you changed by your own judgement before opening a rule or a scan; and the copy you kept"],
  ["Figures and facts", "each one worked out again; each fact opened at its source; anything the page promises that is not true"],
  ["In use", "the main job from start to finish, and what you did to break it: wrong values, reload, Back, two windows, twice, a phone"],
  ["Fresh reader", "what they found with a browser, and what was done about it"],
];
const TRIES = ["What it needs, and that broken or missing", "Pressed twice, and in two windows", "Back in the middle, and undone", "Changed or ended under you, and changed your mind"];
const PARTS = ["First", "Features", "Choices", "Jobs", "Steps", "Sections", "Actions"];
// One page needs two short tables. The others are for a whole app (scan.mjs --app): a record too long for the job gets left empty.
const PAGE = ["Choices", "Steps"], WHOLE = "For a whole app.", SCENE = "It has a scene.";
const BEFORE = /^(First|Features|Choices):/; // what is read after the fixes changes nothing
const cell = (s) => String(s).replace(/\s+/g, " ").replace(/\|/g, "/").trim().slice(0, 48);
const table = (head, rows) => [`| ${head.join(" | ")} |`, `|${"---|".repeat(head.length)}`, ...rows.map((r) => `| ${head.map((_, i) => r[i] ?? "").join(" | ")} |`)].join("\n");

export function makeRecord({ url = "", sections = [], actions = [], stands = [], main = "", app = false } = {}) {
  const once = main && `None: the whole app's are in the record of ${main}`;
  const only = (t) => (app ? t : "");
  return `# Pass record: ${url}
${only(`\n${WHOLE}\n`)}
Fill each box with what the step produced, in a few words. "not run: why" is an answer; "done" and "ok" are not. Keep the tables as they
are and add notes below them: scan.mjs and delta.mjs read them, and say what is still empty.

${only(`## First

Before any fix. The next scan of this page waits for this table and the two after it.

${table(["Look", "What you saw"], FIRST.map(([a, b]) => [`${a} (${b})`]))}

## Features

The whole app's, in order of what matters most to the person using it, not of what stands out now. The first rows are what stands out on this
page: put them where they belong, and add what is used often and sits in a menu, in Settings or on another page. Ask the owner to correct the order.

${once || table(["Feature", "How often, how much it matters, and how you know (usage data, the owner, a guess)", "How it stands now: presses to reach it, and how much it stands out", "Raise, lower or keep, and why"], [...stands.slice(0, 3).map((s) => [cell(s.name), "", s.how]), ["(used often, not on the first screen)"], ["(rarely used, and stands out)"]])}

`)}## Choices

What the page chose for its reader: a recommendation, a default, an order, a statement of fact. The costliest first, three at least.

${table(["Choice", "Compared with (two, opened)", "Best for this person? Keep or change, and why"], [[], [], []])}

${only(`## Jobs

Three to five whole jobs, from arriving to finished, across every page they touch. A fresh agent that has not read the code says where it would look
first, then does it with a browser and nothing else.

${once || table(["The job, in the user's words", "Where it looked first, and whether that was right", "Presses, wrong turns, stops, and what fixes them"], [[], [], []])}

`)}## Steps

${table(["Step", "What it produced"], (app ? STEPS : CHECKS).map(([a, b]) => [`${a} (${b})`]))}

${only(`## Sections

${table(["Section", "One line, after looking at its picture"], sections.slice(0, 10).map((s) => [cell(s)]))}

## Actions

What can go wrong with each. Write what happened when you tried it, "not tried", or "cannot happen". These are only the first buttons seen: put
the ones that change, send or lose something in their place. If there are none, write "None:" and how you know.

${table(["Action", ...TRIES], actions.slice(0, 8).map((s) => [cell(s)]))}
`)}`;
}

const WEAK = /^(done|ok|okay|yes|fine|good|checked|pass(ed)?|all good|n\/?a|✓|✔|x|-|–|\.\.\.|…|not run)\.?$/i;
export function checkRecord(text) {
  const out = { boxes: 0, empty: [], weak: [], notTried: 0, notRun: 0 };
  const there = text.split(/^## /m).slice(1);
  // A record rewritten without its tables has nothing empty in it, and says nothing about what was skipped.
  for (const p of [...(new RegExp(`^${WHOLE}`, "m").test(text) ? PARTS : PAGE), ...(new RegExp(`^${SCENE}`, "m").test(text) ? ["Scene"] : [])]) if (!there.some((t) => t.split("\n")[0].trim() === p)) { out.gone = [...(out.gone || []), p]; out.boxes++; out.count = (out.count || 0) + 1; }
  for (const part of there) {
    const name = part.split("\n")[0].trim(), rows = part.split("\n").filter((l) => /^\s*\|/.test(l)).slice(2), gaps = [];
    if (!PARTS.includes(name) && name !== "Scene") continue;
    if (!rows.length && name !== "Sections" && !/^None: *\w/m.test(part)) { out.boxes++; out.count = (out.count || 0) + 1; gaps.push("no rows"); }
    rows.forEach((l, n) => {
      const c = l.trim().replace(/^\||\|$/g, "").split("|").map((s) => s.trim()), who = c[0].replace(/ \(.*/, "") || `row ${n + 1}`, boxes = ["Choices", "Jobs"].includes(name) ? c : c.slice(1), none = boxes.filter((b) => !b || (name === "Scene" && b === PICTURED)).length;
      out.boxes += boxes.length; out.notTried += boxes.filter((b) => /^(not tried|not looked at|could not be shown)/i.test(b)).length; out.notRun += boxes.filter((b) => /^not run\W+\w/i.test(b)).length;
      if (none) gaps.push(none === boxes.length ? who : `${who} (${none})`);
      const weak = boxes.filter((b) => WEAK.test(b)); if (weak.length) out.weak.push(`${name}, ${who}: "${weak[0]}"`);
      out.count = (out.count || 0) + none;
    });
    if (gaps.length) out.empty.push(rows.length && gaps.length === rows.length && gaps.every((g) => !/\)$/.test(g)) ? `${name}: all of it` : `${name}: ${gaps.join(", ")}`);
  }
  out.count ||= 0;
  return out;
}

// One row for each kind of thing in a map or a 3D scene, one column for each state. A list like this once stood for two days with four kinds
// never looked at, honest and unfinished: here an unlooked-at cell is an empty box. What somebody wrote is kept when the scan runs again.
export const PICTURED = "pictured, not looked at";
export function sceneRecord(file, { kinds, columns, shown = {} }) {
  const text = readFileSync(file, "utf8"), old = text.split(/^## Scene$/m)[1]?.split(/^## /m)[0] || "", rows = old.split("\n").filter((l) => /^\s*\|/.test(l)).map((l) => l.trim().replace(/^\||\|$/g, "").split("|").map((s) => s.trim())), head = rows[0] || [];
  const had = (k, c) => { const r = rows.slice(2).find((r) => r[0] === cell(k)), v = r?.[head.indexOf(cell(c))]; return v && v !== PICTURED && !v.startsWith("could not be shown") ? v : ""; };
  const kept = rows.slice(2).map((r) => r[0]).filter((k) => k && !kinds.some((x) => cell(x) === k)); // looked at one kind only, or a kind that has gone
  const body = [...kinds.map((k) => [cell(k), ...columns.map((c, i) => had(k, c) || (shown[k]?.[i] === false ? "could not be shown" : PICTURED))]), ...kept.map((k) => rows.find((r) => r[0] === k))];
  const part = `## Scene\n\nEvery kind of thing the drawing code can draw, in every state. Look at its sheet (scene-<kind>.png) and write what you saw, "nothing wrong" with\nwhat you checked, or "not looked at: why". The pass is not finished while a cell says "${PICTURED}".\n\n${table(["Kind", ...columns.map(cell)], body)}\n`;
  const marked = new RegExp(`^${SCENE}`, "m").test(text) ? text : text.replace(/^(# Pass record: .*\n)/, `$1\n${SCENE}\n`);
  writeFileSync(file, old ? marked.replace(/^## Scene$[\s\S]*?(?=^## |(?![\s\S]))/m, () => `${part}\n`) : `${marked.trimEnd()}\n\n${part}`);
}

// What has to be there before anything is changed: read afterwards, it changes nothing.
export function waitsFor(file) {
  const text = readFileSync(file, "utf8"); if (!new RegExp(`^${WHOLE}`, "m").test(text)) return ""; // a page on its own waits for nothing
  const r = checkRecord(text), open = [...(r.gone || []).map((g) => `${g}: taken out`), ...r.empty].filter((e) => BEFORE.test(e));
  return open.length ? `This scan waits. Fill these in ${file} first, a few words each:\n${open.map((e) => `  - ${e}`).join("\n")}\nA comparison made after the fixes changes nothing. "not run: why" is an answer. (--anyway "the reason" scans without them, and the reason goes in the record and the report.)` : "";
}

// Going on without them is allowed, and is never quiet: in a blind test a pass went round the wait, left all 26 boxes empty and did not say so.
export function goAnyway(file, why) {
  const reason = String(why || "").replace(/\s+/g, " ").trim();
  if (reason.length < 8 || reason.startsWith("--") || WEAK.test(reason)) return `--anyway needs a reason, such as --anyway "the page will not open beside another". It goes in the record and the report.`;
  const text = readFileSync(file, "utf8").trimEnd();
  writeFileSync(file, `${text}${/^## Went ahead without$/m.test(text) ? "" : "\n\n## Went ahead without\n"}\n- ${reason.slice(0, 200)}\n`);
  return "";
}

export function sayRecord(file) {
  const text = readFileSync(file, "utf8"), r = checkRecord(text), lines = [];
  lines.push(r.count ? `record: ${r.count} of ${r.boxes} boxes empty in ${file}` : `record: every box filled in ${file}`);
  if (r.gone) lines.push(`  - table taken out: ${r.gone.join(", ")}. Put it back: without it nobody can see what was skipped`);
  if (r.empty.length) lines.push(`  - ${r.empty.join("; ")}`);
  if (r.weak.length) lines.push(`  - says nothing: ${r.weak.slice(0, 6).join("; ")}`);
  const past = text.split(/^## Went ahead without$/m)[1]?.split(/^## /m)[0].split("\n").filter((l) => l.startsWith("- ")) || [];
  if (past.length) lines.push(`  - scanned ${past.length} time(s) without the tables that come first: "${past.map((l) => l.slice(2)).join('"; "')}"`);
  if (r.notTried || r.notRun) lines.push(`  - ${r.notTried} "not tried", ${r.notRun} "not run"`);
  lines.push(r.count || r.weak.length || r.notTried || r.notRun || past.length ? "  Nothing with an empty or untried box is called checked. The report repeats these lines." : "  The report says so.");
  return lines.join("\n");
}

// One record for a page, however many folders its scans write to: beside the scan's folder, in it, or in a folder next to it.
// `about` leaves out the record of another page.
export function findRecord(near, about) {
  const up = dirname(near), spots = [near, up];
  try { for (const d of readdirSync(up, { withFileTypes: true })) if (d.isDirectory() && d.name !== "node_modules") spots.push(join(up, d.name)); } catch {}
  return spots.map((d) => join(d, NAME)).find((f) => existsSync(f) && (about === undefined || readFileSync(f, "utf8").startsWith(`# Pass record: ${about}\n`))) || null;
}
export function startRecord(out, about) {
  const had = findRecord(out, about.url || ""); if (had) return had;
  // The features and the jobs belong to the whole app: one table of each, in the record of the first page.
  const other = findRecord(out), main = other && readFileSync(other, "utf8").match(/^# Pass record: (.*)/)?.[1];
  const file = join(out, NAME); writeFileSync(file, makeRecord({ ...about, main })); return file;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const f = process.argv[2] ? resolve(process.argv[2]) : findRecord(join(process.cwd(), "x"));
  if (!f || !existsSync(f)) { console.log("no pass-record.md found: scan.mjs writes one"); process.exit(1); }
  console.log(sayRecord(f)); process.exit(checkRecord(readFileSync(f, "utf8")).count ? 1 : 0);
}
