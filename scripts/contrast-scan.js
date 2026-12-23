// contrast-scan.js, part of the production-pass skill (MIT).
//
// Paste into the browser console on a page, or pass the whole file to your
// browser tool's evaluate call. It measures every visible piece of text
// against what is really painted behind it and lists what falls below
// WCAG 2.2 AA:
//   1.4.3  text: 4.5:1, or 3:1 for large text (24px, or 18.66px and bold)
//   1.4.11 the edge or fill of a control against what is around it: 3:1
//
// Run it in every theme, on every page, after animations have finished.
// It reads the whole page, not only the part on screen. Text that is on
// screen is measured against the stack of elements under it (so overlays,
// sticky bars and positioned panels count); text off screen is measured
// against its ancestors only, so scroll and run again if a result looks odd.
//
// It also measures text inside SVG drawings, against the shape under it, and lists text that
// draws smaller than 12px once the drawing's scale is counted. SVG text off screen is scrolled
// into view to be measured, and the page is scrolled back.
//
// Limits, said plainly: background images and gradients are flagged for a
// look by eye, not measured; text shadows, filters, blend modes, shadow DOM
// and iframes are not read; colours outside sRGB are clipped to sRGB;
// disabled controls are skipped (WCAG exempts them, but they must still read
// as disabled). Set OUTLINE to true to draw a red outline round each failure
// for a screenshot; reload the page to remove them.

(() => {
  const OUTLINE = false;

  // Any CSS colour (rgb, hsl, oklch, color-mix, named) to sRGB through a
  // one-pixel canvas, so the script does not have to parse colour syntax.
  const canvas = document.createElement("canvas");
  canvas.width = 1;
  canvas.height = 1;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const seen = new Map();
  function rgba(color) {
    if (seen.has(color)) return seen.get(color);
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = "rgba(0,0,0,0)";
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
    const out = [r, g, b, a / 255];
    seen.set(color, out);
    return out;
  }

  function over(top, bottom) {
    const a = top[3];
    return [0, 1, 2].map((i) => top[i] * a + bottom[i] * (1 - a)).concat(1);
  }

  // Relative luminance and contrast ratio as WCAG 2 defines them.
  function luminance([r, g, b]) {
    const f = (v) => {
      const s = v / 255;
      return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  }
  function ratio(a, b) {
    const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
  }

  // What the browser paints under a page with no background of its own.
  function canvasColour() {
    const scheme = getComputedStyle(document.documentElement).colorScheme || "";
    const dark =
      scheme.includes("dark") &&
      (!scheme.includes("light") || matchMedia("(prefers-color-scheme: dark)").matches);
    return dark ? [18, 18, 18, 1] : [255, 255, 255, 1];
  }

  function opacityChain(el) {
    let o = 1;
    for (let n = el; n; n = n.parentElement) o *= Number(getComputedStyle(n).opacity);
    return o;
  }

  // The elements painted under a point, starting at el. Off screen, or when
  // el does not take part in hit testing, fall back to el's ancestors.
  function stackUnder(el, x, y) {
    if (x >= 0 && y >= 0 && x < innerWidth && y < innerHeight) {
      const all = document.elementsFromPoint(x, y);
      const i = all.indexOf(el);
      if (i >= 0) return all.slice(i);
    }
    const chain = [];
    for (let n = el; n; n = n.parentElement) chain.push(n);
    return chain;
  }

  function backgroundOf(stack, skipFirst) {
    const layers = [];
    let note = "";
    for (let i = skipFirst ? 1 : 0; i < stack.length; i++) {
      const s = getComputedStyle(stack[i]);
      if (stack[i] instanceof SVGElement && stack[i].tagName !== "svg") {
        // A drawn shape paints with its fill, not a background.
        if (stack[i].closest("text") || s.fill === "none" || stack[i].tagName === "g") continue;
        if (s.fill.startsWith("url(")) {
          note ||= "gradient or pattern behind: check by eye";
          continue;
        }
        const f = rgba(s.fill);
        const fa = f[3] * Number(s.fillOpacity) * Number(s.opacity);
        if (fa > 0) layers.push([f[0], f[1], f[2], fa]);
        if (fa >= 0.999) break;
        continue;
      }
      // A form control's own background image is its chevron or check mark, not a picture behind text.
      const control = stack[i].matches("select, input, textarea, button");
      if (s.backgroundImage !== "none" && !control && !note) note = "image or gradient behind: check by eye";
      const c = rgba(s.backgroundColor);
      const a = c[3] * Number(s.opacity);
      if (a > 0) layers.push([c[0], c[1], c[2], a]);
      if (a >= 0.999) break;
    }
    let bg = canvasColour();
    for (let j = layers.length - 1; j >= 0; j--) bg = over(layers[j], bg);
    return { bg, note };
  }

  function hex([r, g, b]) {
    return `#${[r, g, b].map((v) => Math.round(v).toString(16).padStart(2, "0")).join("")}`;
  }
  function label(el) {
    let s = el.tagName.toLowerCase();
    if (el.id) s += `#${el.id}`;
    else if (typeof el.className === "string" && el.className.trim())
      s += `.${el.className.trim().split(/\s+/).slice(0, 2).join(".")}`;
    return s;
  }
  function disabled(el) {
    if (el.closest(":disabled, [aria-disabled='true'], [inert]")) return true;
    // The label of a disabled control is disabled too (lessons.md, 65).
    const label = el.closest("label");
    return !!label?.querySelector(":disabled") || !!(label?.control && label.control.disabled);
  }

  const textFails = [];
  const controlFails = [];
  const small = [];
  let textChecked = 0;
  let skipped = 0;

  // 1. Text: every element with its own text, plus field values and placeholders.
  for (const el of document.body.querySelectorAll("*")) {
    if (["SCRIPT", "STYLE", "NOSCRIPT", "TEMPLATE"].includes(el.tagName) ) continue;
    const inSvg = el instanceof SVGElement;
    if (inSvg && !el.closest("text")) continue; // titles and styles are not drawn
    const isField = el.matches("input:not([type=hidden]):not([type=checkbox]):not([type=radio]), textarea, select");
    const textNode = [...el.childNodes].find((n) => n.nodeType === 3 && n.textContent.trim());
    if (!textNode && !isField) continue;

    const [sx, sy] = [scrollX, scrollY];
    if (inSvg) el.scrollIntoView({ block: "center", inline: "nearest", behavior: "instant" });
    let rect;
    if (textNode) {
      const range = document.createRange();
      range.selectNodeContents(textNode);
      rect = range.getBoundingClientRect();
    } else rect = el.getBoundingClientRect();
    if (rect.width <= 1 || rect.height <= 1) {
      if (inSvg) scrollTo({ left: sx, top: sy, behavior: "instant" });
      continue;
    }

    const s = getComputedStyle(el);
    if (s.visibility !== "visible") continue;
    const opacity = opacityChain(el);
    if (opacity < 0.05) continue;
    if (disabled(el)) {
      skipped++;
      continue;
    }

    let colour = inSvg ? s.fill : s.color;
    let sample = textNode ? textNode.textContent.trim() : el.value;
    if (isField && !el.value && el.placeholder) {
      colour = getComputedStyle(el, "::placeholder").color;
      sample = `(placeholder) ${el.placeholder}`;
    }
    if (!sample) continue;

    const { bg, note } = backgroundOf(stackUnder(el, rect.left + rect.width / 2, rect.top + rect.height / 2), false);
    if (inSvg) scrollTo({ left: sx, top: sy, behavior: "instant" });
    const c = rgba(colour);
    const fg = over([c[0], c[1], c[2], c[3] * opacity], bg);
    // Text in a drawing shrinks with the drawing: judge the size it is drawn at.
    const px = parseFloat(s.fontSize) * (inSvg ? Math.abs(el.closest("text").getScreenCTM().d) : 1);
    if (px < 11.95) small.push({ size: `${px.toFixed(1)}px`, text: sample.slice(0, 40), element: label(el) });
    const large = px >= 24 || (px >= 18.66 && Number.parseInt(s.fontWeight, 10) >= 700);
    const need = large ? 3 : 4.5;
    const r = ratio(fg, bg);
    textChecked++;
    if (r < need || note) {
      textFails.push({
        ratio: Number(r.toFixed(2)),
        needs: need,
        text: sample.slice(0, 40),
        element: label(el),
        fg: hex(fg),
        bg: hex(bg),
        size: `${Number(px.toFixed(1))}px ${s.fontWeight}`,
        note,
        node: el,
      });
    }
  }

  // 2. Controls: the fill or the border must stand 3:1 from what is behind.
  // Required for fields, checkboxes, switches and the like (WCAG 1.4.11).
  // For a button or tab whose text already says what it is, it is advisory.
  const required = "input:not([type=hidden]), select, textarea, [role=checkbox], [role=radio], [role=switch], [role=slider], [role=textbox], [role=combobox], [role=searchbox]";
  const controls = "button, [role=button], [role=tab], " + required;
  for (const el of document.body.querySelectorAll(controls)) {
    const rect = el.getBoundingClientRect();
    if (rect.width <= 1 || rect.height <= 1) continue;
    const s = getComputedStyle(el);
    if (s.visibility !== "visible" || opacityChain(el) < 0.05 || disabled(el)) continue;
    if (el.matches("input[type=checkbox], input[type=radio], input[type=range]") && s.appearance !== "none") continue; // drawn by the browser

    const { bg: behind } = backgroundOf(stackUnder(el, rect.left + rect.width / 2, rect.top + rect.height / 2), true);
    const fill = over(rgba(s.backgroundColor), behind);
    const fillRatio = ratio(fill, behind);
    let borderRatio = 1;
    for (const side of ["Top", "Right", "Bottom", "Left"]) {
      if (parseFloat(s[`border${side}Width`]) > 0 && s[`border${side}Style`] !== "none") {
        borderRatio = Math.max(borderRatio, ratio(over(rgba(s[`border${side}Color`]), fill), behind));
      }
    }
    const hasEdge = rgba(s.backgroundColor)[3] > 0 || borderRatio > 1;
    if (!hasEdge && !el.matches(required)) continue; // a text-only button: its text check covers it
    const best = Math.max(fillRatio, borderRatio);
    if (best < 3) {
      controlFails.push({
        ratio: Number(best.toFixed(2)),
        needs: el.matches(required) ? "3 (required)" : "3 (advisory)",
        element: label(el),
        text: (el.innerText || el.getAttribute("aria-label") || el.placeholder || "").trim().slice(0, 40),
        fill: hex(fill),
        behind: hex(behind),
        node: el,
      });
    }
  }

  textFails.sort((a, b) => a.ratio - b.ratio);
  controlFails.sort((a, b) => a.ratio - b.ratio);
  if (OUTLINE) for (const f of [...textFails, ...controlFails]) f.node.style.outline = "2px solid red";

  const scheme = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  const strip = (rows) => rows.map(({ node, ...rest }) => rest);
  console.log(
    `contrast-scan: ${textChecked} texts checked, ${textFails.filter((f) => f.ratio < f.needs).length} below AA, ` +
      `${textFails.filter((f) => f.note).length} to check by eye, ${small.length} drawn under 12px, ` +
      `${controlFails.filter((f) => f.needs.includes("required")).length} control edges below 3:1 (${controlFails.filter((f) => f.needs.includes("advisory")).length} more advisory), ` +
      `${skipped} disabled skipped (system theme: ${scheme}; the app's own theme switch may differ)`,
  );
  if (textFails.length) console.table(strip(textFails));
  if (controlFails.length) console.table(strip(controlFails));
  if (small.length) console.table(small);
  return { text: strip(textFails), controls: strip(controlFails), small };
})();
