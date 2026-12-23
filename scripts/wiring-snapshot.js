// wiring-snapshot.js: what a page does, recorded before a fix and checked after it.
//
// Paste into the browser console (or pass to your browser tool's evaluate call) on a page
// before changing it. The first run records the page's links, controls, fields, headings,
// landmarks and test ids, keeps them in sessionStorage under a key for this address, and
// prints how many it found. Run it again on the same page after the fix: it prints what is
// gone and what is new. Anything gone that the approved change did not mean to remove is a
// regression. Run `wiringSnapshot.reset()` to start over on this page.
//
// The record in sessionStorage is lost with the tab. If you drive the browser from a script, or the
// dev server changes port, keep the `record` the first run returns and hand it back before the second:
//   page.evaluate(r => { window.wiringBefore = r }, record)
//
// Things in closed menus, dialogs and folded parts are recorded too, marked "not shown".
// It cannot tell whether a button still does anything: press each one after a fix.
// It reads the page only; it changes nothing and sends nothing anywhere.

(() => {
  const KEY = "wiring-snapshot:" + location.pathname + location.search + location.hash;

  const visible = el => {
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && cs.visibility !== "hidden" && cs.display !== "none";
  };
  const clean = t => (t || "").replace(/\s+/g, " ").trim().slice(0, 80);

  // The name a person or a screen reader would use for an element.
  const nameOf = el => {
    const by = el.getAttribute("aria-labelledby");
    if (by) return clean(by.split(/\s+/).map(id => document.getElementById(id)?.textContent).join(" "));
    if (el.getAttribute("aria-label")) return clean(el.getAttribute("aria-label"));
    if (el.labels && el.labels.length) return clean([...el.labels].map(l => l.textContent).join(" "));
    if (el.title) return clean(el.title);
    if (el.placeholder) return clean(el.placeholder);
    if (el.alt) return clean(el.alt);
    // Never a field's contents: only a button-like input is named by its value.
    if (el.matches("input, select, textarea, [contenteditable]:not([contenteditable=false])"))
      return /^(submit|button|reset)$/.test(el.type) ? clean(el.value) : "";
    return clean(el.textContent);
  };

  const every = [], walk = root => { for (const e of root.querySelectorAll("*")) { every.push(e); if (e.shadowRoot) walk(e.shadowRoot); } };
  walk(document);
  const all = sel => every.filter(e => e.matches(sel));

  const items = [];
  // A landmark is named only by its label: its text would change with anything inside it.
  const labelOnly = el => el.getAttribute("aria-labelledby") || el.getAttribute("aria-label") ? nameOf(el) : "";
  const add = (kind, el, extra = "") => {
    const id = el.getAttribute("data-testid") || el.getAttribute("data-test") || el.id || "";
    const name = kind === "landmark" ? labelOnly(el) : nameOf(el);
    if (kind !== "test id" && !visible(el)) extra = [extra, "not shown"].filter(Boolean).join(", ");
    items.push({ key: JSON.stringify([kind, name, extra, id]), kind, name, extra, id });
  };

  for (const a of all("a[href]")) add("link", a, a.getAttribute("href"));
  for (const b of all("button, [role=button], [role=menuitem], [role=tab], [role=switch], [role=checkbox], [role=radio], summary"))
    add(b.getAttribute("role") || b.tagName.toLowerCase(), b, b.disabled ? "disabled" : "");
  for (const f of all("input, select, textarea, [contenteditable]:not([contenteditable=false])"))
    if (f.type !== "hidden") add("field", f, [f.type || f.tagName.toLowerCase(), f.name, f.required ? "required" : "", ...["min", "max", "step", "minlength", "maxlength", "pattern", "accept", "autocomplete"].map(a => f.hasAttribute(a) ? `${a}=${f.getAttribute(a)}` : ""), f.options ? `options: ${[...f.options].slice(0, 40).map(o => clean(o.text)).join(", ")}` : ""].filter(Boolean).join(" "));
  for (const h of all("h1, h2, h3, h4, h5, h6, [role=heading]"))
    add("heading", h, h.getAttribute("aria-level") || h.tagName.toLowerCase());
  for (const l of all("main, nav, header, footer, aside, form, [role=main], [role=navigation], [role=search], [role=dialog], [role=region][aria-label]"))
    add("landmark", l, (l.getAttribute("role") || l.tagName.toLowerCase()) + (l.matches("form") ? ` ${l.method} ${l.getAttribute("action") || ""}` : ""));
  for (const t of all("[data-testid], [data-test]"))
    if (!items.some(i => i.id && i.id === (t.getAttribute("data-testid") || t.getAttribute("data-test")))) add("test id", t);

  const now = items.map(i => i.key);
  const saved = window.wiringBefore ? JSON.stringify(window.wiringBefore) : sessionStorage.getItem(KEY);
  window.wiringSnapshot = { items, reset: () => sessionStorage.removeItem(KEY) };

  if (!saved) {
    sessionStorage.setItem(KEY, JSON.stringify(now));
    const counts = {};
    for (const i of items) counts[i.kind] = (counts[i.kind] || 0) + 1;
    console.log(`Recorded ${items.length} items on ${location.pathname}${location.hash}. Run this again after the fix.`);
    console.table(counts);
    return { recorded: items.length, counts, record: now };
  }

  // Compare as multisets, so a page that had two "Delete" buttons and now has one shows a loss.
  const before = JSON.parse(saved);
  const left = [...now];
  const gone = [];
  for (const k of before) {
    const at = left.indexOf(k);
    if (at === -1) gone.push(k); else left.splice(at, 1);
  }
  const row = k => { const [kind, name, extra, id] = JSON.parse(k); return { kind, name, detail: extra, id }; };
  console.log(`${gone.length} gone, ${left.length} new, against the record of ${before.length} items.`);
  if (gone.length) { console.log("Gone (a regression unless the approved change removed it):"); console.table(gone.map(row)); }
  if (left.length) { console.log("New:"); console.table(left.map(row)); }
  return { gone: gone.map(row), added: left.map(row) };
})();
