// axe-scan.mjs, part of the production-pass skill (MIT).
//
// Runs axe-core (Deque, MPL-2.0) on a page if a copy is on this computer. It is not part of the skill and is never
// installed for you: `npm i --no-save axe-core`, or point AXE_CORE at an axe.min.js. It is also looked for beside PLAYWRIGHT_CORE. It needs a Playwright page:
//
//   import { axeScan } from "./axe-scan.mjs";
//   const found = await axeScan(page);                    null when there is no axe-core
//   const found = await axeScan(page, { forced: true });  in forced colours, where its colour rule reads the wrong colours
//
// Each row: the rule broken, what it means, how many elements, the first one. An empty list is a start, never a pass:
// axe finds part of the problems and none of the judgement calls.
import { createRequire } from "node:module";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

export function axeFile() {
  const own = process.env.AXE_CORE;
  if (own) return [own, join(own, "axe.min.js")].find((f) => f.endsWith(".js") && existsSync(f)) || null;
  for (const from of [import.meta.url, pathToFileURL(join(process.cwd(), "x.js")).href, ...(process.env.PLAYWRIGHT_CORE ? [pathToFileURL(join(process.env.PLAYWRIGHT_CORE, "x.js")).href] : [])]) try { return createRequire(from).resolve("axe-core/axe.min.js"); } catch {}
  return null;
}

export async function axeScan(page, { forced = false } = {}) {
  const file = axeFile();
  if (!file) return null;
  await page.evaluate(readFileSync(file, "utf8") + ";0");
  return page.evaluate(async (forced) => {
    const r = await axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"], resultTypes: ["violations"], rules: forced ? { "color-contrast": { enabled: false } } : {} });
    return r.violations.map((v) => ({ id: v.id, help: v.help, impact: v.impact, n: v.nodes.length, first: v.nodes[0].target.flat().join(" ").slice(0, 80) }));
  }, forced);
}
