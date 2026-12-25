// Runs load-scan.mjs on a page with a planted jump and on a steady one:  npm i --no-save playwright-core && node tests/run.mjs
// PLAYWRIGHT_CORE can point at an existing copy; CHROME at a browser other than the installed one.
import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { loadScan } from "../scripts/load-scan.mjs";
const here = fileURLToPath(new URL(".", import.meta.url));
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE || "playwright-core");
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : { channel: "chrome" });
const server = createServer((q, r) => { try { r.setHeader("content-type", q.url.endsWith("svg") ? "image/svg+xml" : "text/html"); r.end(readFileSync(`${here}fixtures${q.url.split(/[?#]/)[0]}`)); } catch { r.statusCode = 404; r.end(); } });
await new Promise((r) => server.listen(0, r));
const base = `http://127.0.0.1:${server.address().port}`, bad = await loadScan(browser, `${base}/load-shift.html`), good = await loadScan(browser, `${base}/load-steady.html`);
await browser.close(); server.close();
const ok = [bad.jumps.length === 1 && bad.jumps[0].includes("This text"), !good.jumps.length && good.score < 0.1];
console.log(`${ok[0] ? "pass" : "FAIL"}  a late picture that pushes the text down, and by what\n${ok[1] ? "pass" : "FAIL"}  the page that keeps room for it is quiet`);
process.exit(ok.every(Boolean) ? 0 : 1);
