// weigh-scan.js, part of the production-pass skill (MIT). Run in the page; returns what stands out, and what is behind a press.
//
//   top      the controls that draw the eye most, the strongest first: how they are drawn, how big, and where
//   behind   menus and folds that hide other controls until they are pressed
//
// It says what the page looks like, not what is right: compare its order with what matters most to the person using the page. Size,
// fill and place are measured; a picture, an animation or a lot of empty space round a thing also draw the eye, and are not.
(() => {
  const seen = (e) => { const r = e.getBoundingClientRect(); return r.width > 4 && r.height > 4 && e.checkVisibility({ opacityProperty: true, visibilityProperty: true }); };
  const say = (e) => (e.getAttribute("aria-label") || e.innerText || e.value || e.placeholder || "").trim().replace(/\s+/g, " ").slice(0, 32);
  const pen = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true });
  const rgba = (c) => { pen.clearRect(0, 0, 1, 1); pen.fillStyle = c; pen.fillRect(0, 0, 1, 1); return pen.getImageData(0, 0, 1, 1).data; };
  const fill = (e) => { for (let n = e; n; n = n.parentElement) { const c = rgba(getComputedStyle(n).backgroundColor); if (c[3] > 127) return c; } return [255, 255, 255, 255]; };
  const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  const rows = [...document.querySelectorAll("a[href],button,input[type=submit],select,summary,[role=button],[role=tab]")].filter((e) => seen(e) && say(e) && !/^skip to/i.test(say(e))).map((e) => {
    const r = e.getBoundingClientRect(), s = getComputedStyle(e), d = far(fill(e), fill(e.parentElement || e)), edge = parseFloat(s.borderTopWidth) > 0 && rgba(s.borderTopColor)[3] > 60, size = parseFloat(s.fontSize);
    const kind = d > 150 ? "filled" : d > 12 ? "a quiet fill" : edge ? "an outline" : "plain text", first = r.top < innerHeight && r.bottom > 0;
    const area = kind === "plain text" ? Math.min(r.width, say(e).length * size * 0.55) * size : r.width * r.height;
    return { name: say(e), first, how: `${kind}, ${Math.round(r.width)} by ${Math.round(r.height)}, ${first ? "on the first screen" : "below the first screen"}`, score: Math.sqrt(area) * { filled: 4, "a quiet fill": 2, "an outline": 1.6, "plain text": 1 }[kind] * (first ? 1 : 0.4) };
  });
  const names = new Set(), top = rows.sort((a, b) => b.score - a.score).filter((r) => !names.has(r.name) && names.add(r.name)).slice(0, 6).map(({ name, how }) => ({ name, how }));
  const behind = [...new Set([...document.querySelectorAll("[aria-haspopup]:not([aria-haspopup=false]),details:not([open])>summary,[aria-expanded=false]")].filter(seen).map(say).filter(Boolean))].slice(0, 8);
  return { top, behind };
})();
