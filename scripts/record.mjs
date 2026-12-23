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
  ["Whole page", "what it is for, and the three changes that would make the biggest difference"],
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
const TRIES = ["What it needs, and that broken or missing", "Pressed twice, and in two windows", "Back in the middle, and undone"];
const PARTS = ["First", "Choices", "Steps", "Sections", "Actions"];
const cell = (s) => String(s).replace(/\s+/g, " ").replace(/\|/g, "/").trim().slice(0, 48);
const table = (head, rows) => [`| ${head.join(" | ")} |`, `|${"---|".repeat(head.length)}`, ...rows.map((r) => `| ${head.map((_, i) => r[i] ?? "").join(" | ")} |`)].join("\n");

export function makeRecord({ url = "", sections = [], actions = [] } = {}) {
  return `# Pass record: ${url}

Fill each box with what the step produced, in a few words. "not run: why" is an answer; "done" and "ok" are not. Keep the four tables as they
are and add notes below them: scan.mjs and delta.mjs read them, and say what is still empty.

## First

Before any fix. The next scan of this page waits for this table and the one after it.

${table(["Look", "What you saw"], FIRST.map(([a, b]) => [`${a} (${b})`]))}

## Choices

What the page chose for its reader: a recommendation, a default, an order, a statement of fact. The costliest first, three at least.

${table(["Choice", "Compared with (two, opened)", "Best for this person? Keep or change, and why"], [[], [], []])}

## Steps

${table(["Step", "What it produced"], STEPS.map(([a, b]) => [`${a} (${b})`]))}

## Sections

${table(["Section", "One line, after looking at its picture"], sections.slice(0, 10).map((s) => [cell(s)]))}

## Actions

What can go wrong with each. Write what happened when you tried it, "not tried", or "cannot happen". These are only the first buttons seen: put
the ones that change, send or lose something in their place. If there are none, write "None:" and how you know.

${table(["Action", ...TRIES], actions.slice(0, 8).map((s) => [cell(s)]))}
`;
}

const WEAK = /^(done|ok|okay|yes|fine|good|checked|pass(ed)?|all good|n\/?a|✓|✔|x|-|–|\.\.\.|…|not run)\.?$/i;
export function checkRecord(text) {
  const out = { boxes: 0, empty: [], weak: [], notTried: 0, notRun: 0 };
  const there = text.split(/^## /m).slice(1);
  // A record rewritten without its tables has nothing empty in it, and says nothing about what was skipped.
  for (const p of PARTS) if (!there.some((t) => t.split("\n")[0].trim() === p)) { out.gone = [...(out.gone || []), p]; out.boxes++; out.count = (out.count || 0) + 1; }
  for (const part of there) {
    const name = part.split("\n")[0].trim(), rows = part.split("\n").filter((l) => /^\s*\|/.test(l)).slice(2), gaps = [];
    if (!PARTS.includes(name)) continue;
    if (!rows.length && name !== "Sections" && !/^None: *\w/m.test(part)) { out.boxes++; out.count = (out.count || 0) + 1; gaps.push("no rows"); }
    rows.forEach((l, n) => {
      const c = l.trim().replace(/^\||\|$/g, "").split("|").map((s) => s.trim()), who = c[0].replace(/ \(.*/, "") || `row ${n + 1}`, boxes = name === "Choices" ? c : c.slice(1), none = boxes.filter((b) => !b).length;
      out.boxes += boxes.length; out.notTried += boxes.filter((b) => /^not tried/i.test(b)).length; out.notRun += boxes.filter((b) => /^not run\W+\w/i.test(b)).length;
      if (none) gaps.push(none === boxes.length ? who : `${who} (${none})`);
      const weak = boxes.filter((b) => WEAK.test(b)); if (weak.length) out.weak.push(`${name}, ${who}: "${weak[0]}"`);
      out.count = (out.count || 0) + none;
    });
    if (gaps.length) out.empty.push(rows.length && gaps.length === rows.length && gaps.every((g) => !/\)$/.test(g)) ? `${name}: all of it` : `${name}: ${gaps.join(", ")}`);
  }
  out.count ||= 0;
  return out;
}

// What has to be there before anything is changed: read afterwards, it changes nothing.
export function waitsFor(file) {
  const r = checkRecord(readFileSync(file, "utf8")), open = [...(r.gone || []).map((g) => `${g}: taken out`), ...r.empty].filter((e) => /^(First|Choices):/.test(e));
  return open.length ? `This scan waits. Fill these in ${file} first, a few words each:\n${open.map((e) => `  - ${e}`).join("\n")}\nA comparison made after the fixes changes nothing. "not run: why" is an answer. (--anyway scans without them.)` : "";
}

export function sayRecord(file) {
  const r = checkRecord(readFileSync(file, "utf8")), lines = [];
  lines.push(r.count ? `record: ${r.count} of ${r.boxes} boxes empty in ${file}` : `record: every box filled in ${file}`);
  if (r.gone) lines.push(`  - table taken out: ${r.gone.join(", ")}. Put it back: without it nobody can see what was skipped`);
  if (r.empty.length) lines.push(`  - ${r.empty.join("; ")}`);
  if (r.weak.length) lines.push(`  - says nothing: ${r.weak.slice(0, 6).join("; ")}`);
  if (r.notTried || r.notRun) lines.push(`  - ${r.notTried} "not tried", ${r.notRun} "not run"`);
  lines.push(r.count || r.weak.length || r.notTried || r.notRun ? "  Nothing with an empty or untried box is called checked. The report repeats these lines." : "  The report says so.");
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
  const file = join(out, NAME); writeFileSync(file, makeRecord(about)); return file;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const f = process.argv[2] ? resolve(process.argv[2]) : findRecord(join(process.cwd(), "x"));
  if (!f || !existsSync(f)) { console.log("no pass-record.md found: scan.mjs writes one"); process.exit(1); }
  console.log(sayRecord(f)); process.exit(checkRecord(readFileSync(f, "utf8")).count ? 1 : 0);
}
