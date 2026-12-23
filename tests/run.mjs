// Runs the bundled scripts on pages with planted faults and checks they find them, and nothing else.
// Needs playwright-core and Chrome:  npm i --no-save playwright-core && node tests/run.mjs
// PLAYWRIGHT_CORE can point at an existing copy; CHROME at a browser other than the installed one.
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import { stateScan } from "../scripts/state-scan.mjs";
const here = fileURLToPath(new URL(".", import.meta.url));
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE || "playwright-core");
const script = (n) => readFileSync(`${here}../scripts/${n}`, "utf8");
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : { channel: "chrome" });
let failed = 0;
const check = (name, ok, got) => { if (!ok) failed++; console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok ? "" : `\n      got ${JSON.stringify(got)}`}`); };
const run = async (file, js, width = 1366) => {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  await page.goto(pathToFileURL(`${here}fixtures/${file}`).href);
  await page.waitForTimeout(200);
  const out = await page.evaluate(script(js));
  await page.close();
  return out;
};
const svg = await run("svg-text.html", "contrast-scan.js");
check("contrast: finds the paragraph and the SVG label", svg.text.length === 2 && svg.text.some((t) => t.text === "Low contrast"), svg.text);
check("contrast: finds SVG text that draws under 12px", svg.small.length === 1 && svg.small[0].text === "Draws tiny", svg.small);
const wide = await run("layout.html", "layout-scan.js", 2560);
check("layout: finds the menu off the page edge on a wide screen", wide.misaligned.length === 1 && wide.misaligned[0].startsWith("nav"), wide.misaligned);
check("layout: finds the cramped box", wide.cramped.length === 1 && wide.cramped[0].includes("Cramped box"), wide.cramped);
check("layout: finds last lines that are not level", wide.uneven.some((u) => u.includes("last lines")), wide.uneven);
check("layout: finds the coloured line that is not a link", wide.accentLines.onNonLinks.some((u) => u.includes("Recommended")), wide.accentLines);
check("layout: finds the blurry image", wide.blurry.length === 1, wide.blurry);
check("layout: finds the empty box", wide.empty.length === 1, wide.empty);
check("layout: lists every section", wide.sections.length >= 5, wide.sections);
const laptop = await run("layout.html", "layout-scan.js", 1366);
check("layout: the same menu lines up on a laptop", laptop.misaligned.length === 0, laptop.misaligned);
const cc = await run("clean.html", "contrast-scan.js");
const cl = await run("clean.html", "layout-scan.js", 2560);
check("clean page: contrast scan reports nothing", !cc.text.length && !cc.small.length, cc);
check("clean page: layout scan reports nothing", !cl.misaligned.length && !cl.cramped.length && !cl.uneven.length && !cl.blurry.length && !cl.empty.length && !cl.accentLines.onNonLinks.length, cl);
const page = await browser.newPage({ viewport: { width: 1000, height: 800 } });
await page.goto(pathToFileURL(`${here}fixtures/states.html`).href);
const st = await stateScan(page, { press: true });
check("states: finds the large area that flashes", st.flashes.length === 1 && st.flashes[0].includes("panel"), st);
check("states: finds the hover that moves things", st.shifts.length === 1 && st.shifts[0].includes("Pushes"), st.shifts);
check("states: finds the button that ignores hover", st.silent.length === 1 && st.silent[0].includes("Silent"), st.silent);
check("states: finds the row that jumps when pressed", st.jumps.some((j) => j.includes("Second row")), st.jumps);
await browser.close();
console.log(failed ? `${failed} failed` : "all passed");
process.exit(failed ? 1 : 0);
