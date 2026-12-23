// contrast-pixels.mjs, part of the production-pass skill (MIT).
//
// Measures what contrast-scan.js can only list "to check by eye": text over pictures, gradients,
// video, canvas, blends and filters. Run contrast-scan.js first; it leaves its list on the page.
//
//   import { contrastPixels } from "./contrast-pixels.mjs";
//   const rows = await contrastPixels(page);
//
// It photographs each text twice, once with all text made transparent, and compares the text's colour with
// every pixel behind it. `worst` is the ratio the weakest twentieth of the area falls to; `below`
// is the share of the area that misses the ratio the text needs.
// Limits: gradient-filled text has no single colour, so it is compared by its own drawn pixels.

export async function contrastPixels(page, { max = 60 } = {}) {
  const blank = await (await page.context().browser().newContext()).newPage(); // decodes pictures away from the page's own security policy
  await page.bringToFront();
  const n = await page.evaluate(() => (window.__byEye || []).length);
  const rows = [];
  for (let i = 0; i < Math.min(n, max); i++) {
    const t = await page.evaluate((i) => {
      const { node: el, ink } = window.__byEye[i];
      if (!el.isConnected) return null;
      el.scrollIntoView({ block: "center", inline: "nearest", behavior: "instant" });
      const node = [...el.childNodes].find((n) => n.nodeType === 3 && n.textContent.trim());
      const range = document.createRange();
      range.selectNodeContents(node || el);
      const r = node ? [...range.getClientRects()].find((r) => r.width > 1) : el.getBoundingClientRect();
      if (!r) return null;
      const x = Math.max(0, r.left), y = Math.max(0, r.top), s = getComputedStyle(el), px = parseFloat(s.fontSize);
      const clip = { x, y, width: Math.min(r.right, innerWidth) - x, height: Math.min(r.bottom, innerHeight) - y };
      return clip.width < 2 || clip.height < 2 ? null : { clip, need: px >= 24 || (px >= 18.66 && s.fontWeight >= 700) ? 3 : 4.5, text: (node || el).textContent.trim().slice(0, 40), ink };
    }, i);
    if (!t) continue;
    await page.waitForTimeout(80);
    const withText = await page.screenshot({ clip: t.clip });
    await page.evaluate(() => {
      const s = (window.__noText = new CSSStyleSheet());
      s.replaceSync("*, *::before, *::after, *::placeholder { transition: none !important; color: transparent !important; -webkit-text-fill-color: transparent !important; text-shadow: none !important } text, tspan { fill: transparent !important; stroke: transparent !important }");
      const roots = [document];
      for (const r of roots) { r.adoptedStyleSheets = [...r.adoptedStyleSheets, s]; for (const e of r.querySelectorAll("*")) { if (e.shadowRoot) roots.push(e.shadowRoot); } }
      // Gradient text is a background: take it away as well.
      window.__gt = window.__byEye.map((f) => f.node).filter((e) => getComputedStyle(e).backgroundClip === "text").map((e) => [e, e.style.backgroundImage]);
      for (const [e] of window.__gt) e.style.backgroundImage = "none";
      window.__roots = roots;
    });
    const bare = await page.screenshot({ clip: t.clip });
    await page.evaluate(() => {
      // Put the colours back with transitions still off, or the page fades them in and the next measure is wrong.
      window.__noText.replaceSync("*, *::before, *::after, *::placeholder { transition: none !important }");
      for (const r of window.__roots) for (const e of r.querySelectorAll("*")) getComputedStyle(e).color;
      for (const r of window.__roots) r.adoptedStyleSheets = r.adoptedStyleSheets.filter((x) => x !== window.__noText);
      for (const [e, v] of window.__gt) e.style.backgroundImage = v;
    });
    const m = await blank.evaluate(async ([a, b, need, known]) => {
      const read = async (s) => {
        const p = await createImageBitmap(new Blob([Uint8Array.from(atob(s), (c) => c.charCodeAt(0))]));
        const x = new OffscreenCanvas(p.width, p.height).getContext("2d");
        x.drawImage(p, 0, 0);
        return x.getImageData(0, 0, p.width, p.height).data;
      };
      const [t, g] = [await read(a), await read(b)];
      const f = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
      const lum = (d, i) => 0.2126 * f(d[i]) + 0.7152 * f(d[i + 1]) + 0.0722 * f(d[i + 2]);
      // The text's colour is the one of the pixels that change most when it is taken away.
      const px = [];
      for (let i = 0; i < t.length; i += 4) px.push([Math.abs(t[i] - g[i]) + Math.abs(t[i + 1] - g[i + 1]) + Math.abs(t[i + 2] - g[i + 2]), i]);
      px.sort((a, b) => b[0] - a[0]);
      if (!px.length || px[0][0] < 6) return { worst: 1, below: 100, note: "text not visible at all" };
      const core = px.slice(0, Math.max(4, Math.round(px.length * 0.02))).map(([, i]) => lum(t, i)).sort((a, b) => a - b);
      const ink = known ? lum(known, 0) : core[core.length >> 1]; // thin letters are drawn paler than their colour
      const all = px.map(([, i]) => { const l = lum(g, i); return (Math.max(l, ink) + 0.05) / (Math.min(l, ink) + 0.05); }).sort((a, b) => a - b);
      return { worst: +all[Math.floor(all.length / 20)].toFixed(2), below: Math.round((100 * all.filter((r) => r < need).length) / all.length) };
    }, [withText.toString("base64"), bare.toString("base64"), t.need, t.ink]);
    rows.push({ i, text: t.text, needs: t.need, ...m, fails: m.worst < t.need });
  }
  await blank.context().close();
  return { rows: rows.sort((a, b) => a.worst - b.worst), left: Math.max(0, n - max) };
}
