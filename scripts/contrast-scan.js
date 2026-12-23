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
// It reads the whole page: each text is scrolled into view, measured against everything painted
// under it (positioned panels, scrims, ::before and ::after, open shadow roots included), and every
// scroll position is put back. Text that nobody can see (clipped, for screen readers only, or
// under something opaque) is counted as hidden, not reported.
//
// It also lists text that draws smaller than 12px once a drawing's scale or a transform is counted.
//
// Limits, said plainly: over pictures, gradients, video, canvas, filters and blends the styles cannot
// say what is behind, so those texts come back in `eye`: contrast-pixels.mjs measures them, or look
// yourself. Text drawn by ::before and ::after, text shadows, iframes (counted) and closed shadow
// roots are not read; colours outside sRGB are clipped to sRGB; disabled controls are skipped
// (WCAG exempts them, but they must still read as disabled). Set OUTLINE to true to draw a red
// outline round each failure for a screenshot; reload the page to remove them.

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

  // The parent as painted: through slots and out of open shadow roots.
  const up = (n) => n.assignedSlot || n.parentElement || n.getRootNode().host || null;
  const roots = [document];
  function everything() {
    const out = [document.body];
    const walk = (root) => {
      for (const el of root.querySelectorAll("*")) {
        if (root !== document || el !== document.body) out.push(el);
        if (el.shadowRoot) {
          roots.push(el.shadowRoot);
          walk(el.shadowRoot);
        }
      }
    };
    walk(document.body);
    return out;
  }
  const inside = (el, sel) => {
    for (let n = el; n; n = up(n)) if (n.matches(sel)) return n;
    return null;
  };

  function opacityChain(el) {
    let o = 1;
    for (let n = el; n; n = up(n)) o *= Number(getComputedStyle(n).opacity);
    return o;
  }

  // Everything painted at a point, topmost first, shadow roots included.
  function stackAt(x, y, root = document) {
    const out = [];
    for (const el of root.elementsFromPoint(x, y)) {
      if (el.getRootNode() !== root) continue;
      if (el.shadowRoot) out.push(...stackAt(x, y, el.shadowRoot));
      out.push(el);
    }
    return out;
  }

  // Scroll positions are put back at the end, inner scrollers included.
  const scrolled = new Map();
  function reveal(el) {
    for (let n = up(el); n; n = up(n)) if (!scrolled.has(n) && (n.scrollHeight > n.clientHeight || n.scrollWidth > n.clientWidth)) scrolled.set(n, [n.scrollLeft, n.scrollTop]);
    el.scrollIntoView({ block: "center", inline: "nearest", behavior: "instant" });
  }
  const PICTURE = "img, video, canvas, iframe, object, embed, image";
  const solid = (n) => {
    const s = getComputedStyle(n);
    return n.matches(PICTURE) || (!(n instanceof SVGElement) && rgba(s.backgroundColor)[3] * opacityChain(n) >= 0.999);
  };

  // The elements painted under a box of el, starting at el; null when el is not visible there
  // (clipped, screen-reader-only, or under something opaque).
  function stackUnder(el, box) {
    for (let go = 0; go < 2; go++) {
      const r = box();
      for (const at of [0.5, 0.1, 0.9]) {
        const x = r.left + r.width * at, y = r.top + r.height / 2;
        if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) continue;
        const all = stackAt(x, y), i = all.indexOf(el);
        if (i < 0) continue;
        const above = all.slice(0, i).filter((n) => { for (let m = n; m; m = up(m)) if (m === el) return false; return true; });
        if (!above.some(solid)) return all.slice(i);
      }
      if (!go) reveal(el);
    }
    return null;
  }

  // ::before and ::after are not elements, so find where a positioned one lies from its style.
  function pseudoCovers(el, which, x, y) {
    const s = getComputedStyle(el, which);
    if (s.content === "none" || s.content === "normal" || s.display === "none" || !/absolute|fixed/.test(s.position)) return null;
    if (rgba(s.backgroundColor)[3] === 0 && s.backgroundImage === "none") return null;
    let box = el;
    while (up(box) && getComputedStyle(box).position === "static" && getComputedStyle(box).transform === "none") box = up(box);
    const r = box.getBoundingClientRect(), left = r.left + box.clientLeft + parseFloat(s.left), top = r.top + box.clientTop + parseFloat(s.top);
    return x >= left && y >= top && x <= left + parseFloat(s.width) && y <= top + parseFloat(s.height) ? s : null;
  }

  // Paint a list of [colour, element] from the bottom up, each opacity group as one sheet.
  const mix = (t, o, b) => t.map((v, i) => v * o + b[i] * (1 - t[3] * o));
  function compose(paints) {
    const open = [{ of: null, o: 1, buf: canvasColour() }];
    const close = () => { const g = open.pop(); open.at(-1).buf = mix(g.buf, g.o, open.at(-1).buf); };
    for (const [c, el] of paints) {
      const groups = [];
      for (let n = el; n; n = up(n)) if (Number(getComputedStyle(n).opacity) < 1) groups.unshift(n);
      while (open.length > 1 && !groups.includes(open.at(-1).of)) close();
      for (const g of groups) if (!open.some((x) => x.of === g)) open.push({ of: g, o: Number(getComputedStyle(g).opacity), buf: [0, 0, 0, 0] });
      open.at(-1).buf = mix([c[0] * c[3], c[1] * c[3], c[2] * c[3], c[3]], 1, open.at(-1).buf);
    }
    while (open.length > 1) close();
    return open[0].buf;
  }

  // What is under a stack: its paints, bottom first, and a note where a style cannot say.
  function paintsOf(stack, skipFirst, x, y) {
    const paints = [];
    let note = "";
    for (let n = stack[0]; n && !note; n = up(n)) {
      const s = getComputedStyle(n);
      if (s.mixBlendMode !== "normal") note = "blend mode: check by eye";
      else if (/invert|brightness|contrast|grayscale|sepia|hue|saturate|url/.test(s.filter)) note = "filter: check by eye";
    }
    for (let i = skipFirst ? 1 : 0; i < stack.length; i++) {
      const el = stack[i], s = getComputedStyle(el);
      const add = (c) => c[3] > 0 && paints.unshift([c, el]);
      if (el.matches(PICTURE)) {
        note ||= `${el.tagName.toLowerCase()} behind: check by eye`;
        break;
      }
      if (el instanceof SVGElement && el.tagName !== "svg") {
        // A drawn shape paints with its fill, not a background.
        if (el.closest("text") || s.fill === "none" || el.tagName === "g") continue;
        if (s.fill.startsWith("url(")) {
          note ||= "gradient or pattern behind: check by eye";
          break;
        }
        const f = rgba(s.fill), fa = f[3] * Number(s.fillOpacity);
        add([f[0], f[1], f[2], fa]);
        if (fa * opacityChain(el) >= 0.999) break;
        continue;
      }
      for (const which of ["::after", "::before"]) {
        const p = pseudoCovers(el, which, x, y);
        if (!p) continue;
        if (p.backgroundImage !== "none" || p.transform !== "none") note ||= "image or gradient behind: check by eye";
        const c = rgba(p.backgroundColor);
        add([c[0], c[1], c[2], c[3] * Number(p.opacity)]);
      }
      // A form control's own background image is its chevron or check mark, not a picture behind text.
      const control = el.matches("select, input, textarea");
      if (s.backgroundImage !== "none" && !control) note ||= s.backgroundClip === "text" ? "gradient text: check by eye" : "image or gradient behind: check by eye";
      const c = rgba(s.backgroundColor);
      add(c);
      if (note || c[3] * opacityChain(el) >= 0.999) break;
    }
    return { paints, note };
  }

  // How far transforms shrink an element: 0.5 means it is drawn at half its size.
  const scales = new Map();
  function scaleOf(el) {
    if (!el) return 1;
    if (!scales.has(el)) {
      const s = getComputedStyle(el), m = s.transform === "none" ? null : new DOMMatrix(s.transform);
      const own = s.scale && s.scale !== "none" ? parseFloat(s.scale) : 1;
      scales.set(el, scaleOf(up(el)) * own * (m && m.is2D ? Math.sqrt(Math.abs(m.a * m.d - m.b * m.c)) || 1 : 1));
    }
    return scales.get(el);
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
    if (inside(el, ":disabled, [aria-disabled='true'], [inert]")) return true;
    // The label of a disabled control is disabled too (lessons.md, 65).
    const label = el.closest("label");
    return !!label?.querySelector(":disabled") || !!(label?.control && label.control.disabled);
  }

  // Hit testing skips what has pointer-events: none (scrims, labels in charts): switch it on meanwhile.
  const page = everything();
  const hits = new CSSStyleSheet();
  hits.replaceSync("*, *::before, *::after { pointer-events: auto !important }");
  for (const r of roots) r.adoptedStyleSheets = [...r.adoptedStyleSheets, hits];

  const textFails = [];
  const byEye = [];
  const controlFails = [];
  const small = [];
  let textChecked = 0;
  let skipped = 0;
  let hidden = 0;

  // 1. Text: every element with its own text, plus field values and placeholders.
  for (const el of page) {
    if (["SCRIPT", "STYLE", "NOSCRIPT", "TEMPLATE", "OPTION"].includes(el.tagName)) continue;
    const inSvg = el instanceof SVGElement;
    if (inSvg && !el.closest("text")) continue; // titles and styles are not drawn
    const isField = el.matches("input:not([type=hidden], [type=checkbox], [type=radio], [type=range], [type=color], [type=file], [type=image]), textarea, select");
    const textNode = [...el.childNodes].find((n) => n.nodeType === 3 && n.textContent.trim());
    if (!textNode && !isField) continue;

    // The first line it is drawn on: the middle of a wrapped text can lie outside every line.
    const box = () => {
      if (!textNode) return el.getBoundingClientRect();
      const range = document.createRange();
      range.selectNodeContents(textNode);
      return [...range.getClientRects()].find((r) => r.width > 1 && r.height > 1) || new DOMRect();
    };
    const first = box();
    if (first.width <= 1 || first.height <= 1) continue;

    const s = getComputedStyle(el);
    if (s.visibility !== "visible") continue;
    if (opacityChain(el) < 0.05) continue;
    if (disabled(el)) {
      skipped++;
      continue;
    }

    let colour = inSvg ? s.fill : s.webkitTextFillColor || s.color;
    let own = inSvg ? Number(s.fillOpacity) : 1;
    let sample = textNode ? textNode.textContent.trim() : el.value;
    if (isField && !el.value && el.placeholder) {
      const p = getComputedStyle(el, "::placeholder");
      colour = p.color;
      own = Number(p.opacity);
      sample = `(placeholder) ${el.placeholder}`;
    }
    if (!sample || own < 0.05) continue; // some libraries hide the placeholder until the field has focus

    const host = s.display === "contents" ? up(el) : el;
    const stack = stackUnder(host, box);
    if (!stack) {
      hidden++;
      continue;
    }
    const at = box();
    let { paints, note } = paintsOf(stack, false, at.left + at.width / 2, at.top + at.height / 2);
    if (colour.startsWith("url(")) note ||= "gradient text: check by eye";
    const c = rgba(colour);
    const bg = compose(paints);
    const fg = compose([...paints, [[c[0], c[1], c[2], c[3] * own], el]]);
    // Judge the size it is drawn at: a drawing or a transform shrinks its text.
    const m = inSvg && el.closest("text").getScreenCTM();
    const px = parseFloat(s.fontSize) * (m ? Math.sqrt(Math.abs(m.a * m.d - m.b * m.c)) : scaleOf(el));
    if (px < 11.95) small.push({ size: `${px.toFixed(1)}px`, text: sample.slice(0, 40), element: label(el) });
    const large = px >= 24 || (px >= 18.66 && Number.parseInt(s.fontWeight, 10) >= 700);
    const need = large ? 3 : 4.5;
    const r = ratio(fg, bg);
    textChecked++;
    if (r < need || note) {
      (note ? byEye : textFails).push({
        ratio: note ? 0 : Number(r.toFixed(2)),
        needs: need,
        text: sample.slice(0, 40),
        element: label(el),
        fg: hex(fg),
        bg: note ? "?" : hex(bg),
        size: `${Number(px.toFixed(1))}px ${s.fontWeight}`,
        note,
        // The exact ink, when nothing but the background is in doubt.
        ink: note.includes("behind") && c[3] * own * opacityChain(el) >= 0.999 ? c.slice(0, 3) : null,
        node: el,
      });
    }
  }

  // 2. Controls: the fill or the border must stand 3:1 from what is behind.
  // Required for fields, checkboxes, switches and the like (WCAG 1.4.11).
  // For a button or tab whose text already says what it is, it is advisory.
  const required = "input:not([type=hidden], [type=submit], [type=button], [type=reset], [type=image]), select, textarea, [role=checkbox], [role=radio], [role=switch], [role=slider], [role=textbox], [role=combobox], [role=searchbox]";
  const controls = "button, input:not([type=hidden]), [role=button], [role=tab], " + required;
  // The strongest edge a style draws: border, outline, or a sharp shadow used as a ring.
  function edgeOf(s, fill, behind) {
    let best = 1;
    const line = (c) => (best = Math.max(best, ratio(over(rgba(c), fill), behind)));
    for (const side of ["Top", "Right", "Bottom", "Left"])
      if (parseFloat(s[`border${side}Width`]) > 0 && s[`border${side}Style`] !== "none") line(s[`border${side}Color`]);
    if (parseFloat(s.outlineWidth) > 0 && s.outlineStyle !== "none") line(s.outlineColor);
    for (const shadow of s.boxShadow.split(/,(?![^(]*\))/)) {
      const [x, y, blur, spread] = (shadow.replace(/^.*\)/, "").match(/-?[\d.]+px/g) || []).map(parseFloat);
      if (blur <= 1 && (spread > 0 || x || y)) line(shadow.match(/^.*\)/)[0]);
    }
    return best;
  }
  for (const el of page) {
    if (!el.matches(controls)) continue;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 1 || rect.height <= 1) continue;
    const s = getComputedStyle(el);
    if (s.visibility !== "visible" || opacityChain(el) < 0.05 || disabled(el) || el.closest("[aria-hidden=true]")) continue;
    if (el.matches("input[type=color], input[type=file]") || (el.matches("input[type=checkbox], input[type=radio], input[type=range]") && s.appearance !== "none")) continue; // drawn by the browser

    const stack = stackUnder(el, () => el.getBoundingClientRect());
    if (!stack) continue;
    const now = el.getBoundingClientRect(), mid = [now.left + now.width / 2, now.top + now.height / 2];
    const { paints } = paintsOf(stack, true, ...mid);
    const behind = compose(paints);
    const fill = over(rgba(s.backgroundColor), behind);
    let best = Math.max(ratio(fill, behind), edgeOf(s, fill, behind));
    if (s.backgroundImage !== "none" && !el.matches(required)) continue; // a picture or gradient is its fill
    const must = el.matches(required);
    if (rgba(s.backgroundColor)[3] === 0 && best === 1 && !must) continue; // a text-only button: its text check covers it
    // Component libraries draw the field on a box that wraps the input, on a sibling, or on ::after.
    for (let n = el; must && best < 3 && n && n !== document.body; n = up(n)) {
      const r = n.getBoundingClientRect();
      if (n !== el && (r.height > now.height + 40 || r.width > now.width + 240 || [...n.querySelectorAll(required)].filter((k) => !k.closest("[aria-hidden=true]")).length > 1)) break;
      const outer = n === el ? behind : compose(paintsOf(stackAt(...mid).slice(stackAt(...mid).indexOf(n)), true, ...mid).paints);
      const kids = n === el ? [] : [...n.children].filter((k) => k !== el && getComputedStyle(k).position === "absolute" && k.getBoundingClientRect().width > now.width * 0.9);
      for (const st of [n, ...kids].flatMap((k) => [getComputedStyle(k), getComputedStyle(k, "::before"), getComputedStyle(k, "::after")])) {
        if (st.content === "none" || st.display === "none") continue;
        const f = over(rgba(st.backgroundColor), outer);
        best = Math.max(best, ratio(f, outer), edgeOf(st, f, outer));
      }
    }
    if (best < 3) {
      controlFails.push({
        ratio: Number(best.toFixed(2)),
        needs: must ? "3 (required)" : "3 (advisory)",
        element: label(el),
        text: (el.innerText || el.getAttribute("aria-label") || el.placeholder || "").trim().slice(0, 40),
        fill: hex(fill),
        behind: hex(behind),
        node: el,
      });
    }
  }

  for (const r of roots) r.adoptedStyleSheets = r.adoptedStyleSheets.filter((x) => x !== hits);
  for (const [n, [x, y]] of scrolled) n.scrollTo({ left: x, top: y, behavior: "instant" });
  const frames = document.querySelectorAll("iframe").length;

  textFails.sort((a, b) => a.ratio - b.ratio);
  controlFails.sort((a, b) => a.ratio - b.ratio);
  if (OUTLINE) for (const f of [...textFails, ...byEye, ...controlFails]) f.node.style.outline = "2px solid red";

  const scheme = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  const strip = (rows) => rows.map(({ node, ink, ...rest }) => rest);
  console.log(
    `contrast-scan: ${textChecked} texts checked, ${textFails.length} below AA, ` +
      `${byEye.length} to check by eye (contrast-pixels.mjs measures them), ${small.length} drawn under 12px, ` +
      `${controlFails.filter((f) => f.needs.includes("required")).length} control edges below 3:1 (${controlFails.filter((f) => f.needs.includes("advisory")).length} more advisory), ` +
      `${skipped} disabled skipped, ${hidden} not visible skipped, ${frames} iframes not read (system theme: ${scheme}; the app's own theme switch may differ)`,
  );
  if (textFails.length) console.table(strip(textFails));
  if (byEye.length) console.table(strip(byEye));
  if (controlFails.length) console.table(strip(controlFails));
  if (small.length) console.table(small);
  window.__byEye = byEye.map(({ node, ink }) => ({ node, ink })); // for contrast-pixels.mjs
  return { text: strip(textFails), eye: strip(byEye), controls: strip(controlFails), small, hidden, frames };
})();
