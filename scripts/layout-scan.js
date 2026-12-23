// layout-scan.js, part of the production-pass skill (MIT).
//
// Paste into the browser console, or pass the whole file to your browser tool's evaluate call.
// Run it at every window size of the pass, the widest first: a bar that lines up on a laptop can
// sit hundreds of pixels off on a large screen. It lists:
//   misaligned   full-width blocks whose text does not start on the page's main edge (the right one in right-to-left text)
//   cramped      text too close to the side of a box with a border or a fill, or touching its top or bottom
//   uneven       like boxes in one row with different heights, or prices and buttons at their feet that are not level
//   blurry       images and picture backgrounds drawn across more device pixels than the file has
//   broken       images that failed to load
//   empty        boxes with a border or a fill and nothing visible in them
//   cut          outlines in drawings that run past the drawing's own edge and are sliced off
//   sideways     what makes the whole page scroll sideways
//   accentLines  coloured underlines and borders, and which of them are not links
//   longLines    paragraphs whose drawn lines run past 85 characters (66ch is not 66 characters)
//   parted       a number torn from its unit at the end of a line
//   sizes        the text sizes in use with how many characters each carries, and neighbours too close to tell apart
//   headless     tables taller than the window whose headings scroll away
//   fields       fields with no label, and a phone layout that is missing or blocks zoom
//   pictures     drawings with parts to press: how many, and whether each has a mark while nothing is pointed at
//   outside      links to other sites: whether they behave one way, and whether a new tab is announced
//   notices      a boxed message that is narrower than the table or panel it sits on
//   sections     every section in order with its height and padding: the list to look through one by one
//
// Limits, said plainly: it measures, it does not judge. A clean result is a start, never a pass.
// An intended offset (an indented quote) is listed too: look before changing it.
// Text in SVG and iframes is not read, and images not loaded yet are only counted (`notLoaded`): scroll first.

(() => {
  const every = [], walk = root => { for (const e of root.querySelectorAll('*')) { if (/^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE)$/.test(e.tagName)) continue; every.push(e); if (e.shadowRoot) walk(e.shadowRoot); } }; walk(document.body);
  const all = sel => every.filter(e => e.matches(sel)), up = e => e.assignedSlot || e.parentElement || e.getRootNode().host || null;
  const R = e => e.getBoundingClientRect(), memo = new Map(), C = e => memo.get(e) || (memo.set(e, getComputedStyle(e)), memo.get(e));
  // Any colour syntax to [r, g, b, alpha] through a one-pixel canvas: oklch() and lab() numbers are not red, green and blue.
  const pen = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true }), known = new Map();
  const rgba = c => { if (!known.has(c)) { pen.clearRect(0, 0, 1, 1); pen.fillStyle = '#0000'; pen.fillStyle = c; pen.fillRect(0, 0, 1, 1); const d = pen.getImageData(0, 0, 1, 1).data; known.set(c, [d[0], d[1], d[2], d[3] / 255]); } return known.get(c); };
  const seen = e => { const r = R(e); return r.width > 1 && r.height > 1 && r.right > 0 && e.checkVisibility({ opacityProperty: true, visibilityProperty: true }); };
  const name = e => (e.tagName.toLowerCase() + (e.id ? '#' + e.id : e.classList[0] ? '.' + e.classList[0] : '')) + ' "' + (e.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 32) + '"';
  const line = (c, side) => parseFloat(c[`border${side}Width`]) > 0 && c[`border${side}Style`] != 'none' && rgba(c[`border${side}Color`])[3] > .05;
  const filled = c => rgba(c.backgroundColor)[3] > .03;
  // Every visible line of text under root, trimmed to what its scrollers and clipped boxes let through.
  const lines = new Map(), textBoxes = root => { if (lines.has(root)) return lines.get(root); const out = [], w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) { const p = n.parentElement; if (!n.data.trim() || !p || p.closest('svg,script,style,noscript') || !seen(p)) continue;
      const g = document.createRange(); g.selectNodeContents(n); for (const r of g.getClientRects()) { if (r.width <= 1) continue; const t = { left: r.left, right: r.right, top: r.top, bottom: r.bottom, of: p, node: n };
        for (let a = p; a && a != document.body && a != document.documentElement; a = up(a)) { const c = C(a); if (c.overflowX != 'visible' || c.overflowY != 'visible') { const b = R(a); if (b.left > t.left + 1) { t.left = b.left; t.cutLeft = 1; } if (b.right < t.right - 1) { t.right = b.right; t.cutRight = 1; } t.top = Math.max(t.top, b.top); t.bottom = Math.min(t.bottom, b.bottom); } if (c.position == 'fixed') break; }
        if (t.right - t.left > 1 && t.bottom - t.top > 1) out.push(t); } } lines.set(root, out); return out; };
  // 1. Alignment: the first text of each full-width block, or the box it sits in, should share one edge.
  const shell = document.querySelector('main,[role=main]'), sr = shell && R(shell), view = document.documentElement.clientWidth;
  const beside = sr && sr.width > view * .5 && sr.width < view * .97 && Math.abs(sr.left - (view - sr.right)) > 40; // a sidebar: judge the main part by itself
  const wide = beside ? sr.width * .97 : view * .97, L = beside ? sr.left : 0, W = beside ? sr.right : view;
  const blocks = every.filter(e => /^(HEADER|NAV|MAIN|ARTICLE|SECTION|FOOTER|DIV|ASIDE|FORM|UL)$/.test(e.tagName) && R(e).width > wide && (!beside || shell.contains(e)) && seen(e) && ![...e.children].some(c => R(c).width > wide && seen(c)));
  const edges = blocks.map(e => { const t = textBoxes(e).filter(r => !r.cutLeft && r.left >= L); if (!t.length) return null; const rtl = C(e).direction == 'rtl';
    const first = t.reduce((a, b) => (rtl ? b.right > a.right : b.left < a.left) ? b : a), from = r => Math.round(rtl ? W - r.right : r.left), xs = [from(first)];
    const lo = Math.min(...t.map(r => r.left)), hi = Math.max(...t.map(r => r.right)); if (Math.abs(lo - L - (W - hi)) < 12 && (C(first.of).textAlign == 'center' || hi - lo < (W - L) * .6)) return null; // centred on the page
    for (let a = first.of; a && a != e; a = up(a)) if (filled(C(a)) || line(C(a), 'Left') || line(C(a), 'Right')) xs.push(from(R(a)));
    // A logo or an icon on the edge starts the block as well as text does.
    const marks = [...e.querySelectorAll('img,svg,input,button')].filter(m => R(m).width > 8 && seen(m)).map(m => from(R(m))).filter(x => x >= 0); if (marks.length && Math.min(...marks) < xs[0]) xs.push(Math.min(...marks));
    return { e, xs }; }).filter(Boolean);
  const tally = {}; for (const b of edges) for (const x of new Set(b.xs)) if (x > 0) tally[x] = (tally[x] || 0) + 1;
  const main = +(Object.entries(tally).sort((a, b) => b[1] - a[1])[0] || [0])[0];
  const misaligned = edges.filter(b => b.xs.every(x => Math.abs(x - main) > 3)).map(b => { const x = b.xs[0]; return `${name(b.e)} starts at ${x}, page edge is ${main} (${x - main > 0 ? '+' : ''}${x - main}px)`; });
  // 2. Cramped: text too close to the edge of a box that has a border or a fill.
  const boxes = all('button,a,label,span,[role=radio],[role=tab],li,div,p').filter(e => { const c = C(e); return (line(c, 'Left') && line(c, 'Right') || (parseFloat(c.borderRadius) > 0 && filled(c))) && seen(e) && !e.querySelector('img,iframe,video'); });
  const cramped = []; for (const e of boxes) { const t = textBoxes(e); if (!t.length) continue; const r = R(e), c = C(e); let rows = 0, end = -1e9;
    for (const x of [...t].sort((a, b) => a.bottom - b.bottom)) if (x.top + (x.bottom - x.top) / 2 > end) { rows++; end = x.bottom; }
    const l = t.reduce((a, b) => b.left < a.left ? b : a), q = t.reduce((a, b) => b.right > a.right ? b : a), side = Math.min(l.cutLeft ? 99 : l.left - r.left, q.cutRight ? 99 : r.right - q.right);
    const short = t.length == 1 && t[0].node.data.trim().length < 3, need = rows > 2 ? 14 : short || rows == 1 && !e.matches('button,a,label,[role]') ? 4 : 8; // a small tag or a number in a circle needs less
    if (side < need - .5) cramped.push(side < -1 ? `${name(e)}: text runs ${(-side).toFixed(0)}px out of its box` : `${name(e)}: ${side.toFixed(0)}px beside the text, ${rows} line(s), wants ${need}`);
    else if (c.display != 'inline' && line(c, 'Top') && line(c, 'Bottom') && c.overflowY == 'visible') { const tall = Math.min(Math.min(...t.map(x => x.top)) - r.top, r.bottom - Math.max(...t.map(x => x.bottom))); if (tall < 1.5) cramped.push(`${name(e)}: ${tall.toFixed(0)}px above or below the text`); } }
  // 3. Uneven: like boxes in one row with different heights, or feet (a price, a button) that do not sit level.
  const uneven = [], groups = new Map(); for (const e of boxes) { const p = up(e), k = groups.get(p) || groups.set(p, new Map()).get(p), id = e.tagName + Math.round(R(e).top / 3); k.set(id, [...(k.get(id) || []), e]); }
  for (const [p, k] of groups) for (const row of k.values()) { if (row.length < 2 || C(row[0]).display == 'inline') continue;
    const h = row.map(e => Math.round(R(e).height)); if (Math.max(...h) - Math.min(...h) > 2) uneven.push(`${name(p)}: heights ${h.join(', ')}`);
    const feet = row.map(e => { const t = textBoxes(e), f = t.at(-1); return f && t.length > 1 && f.node != t[0].node && f.node.data.trim().length <= 24 ? Math.round(f.bottom) : null; });
    if (feet.every(f => f != null) && Math.max(...feet) - Math.min(...feet) > 3) uneven.push(`${name(p)}: last lines end at ${feet.join(', ')}`); }
  // 4. Accent lines: coloured underlines and borders that are not links or focus rings.
  const vivid = s => { const c = rgba(s); return c[3] > .2 && Math.max(...c.slice(0, 3)) - Math.min(...c.slice(0, 3)) > 70; };
  const accents = every.filter(e => { if (e.closest('svg')) return false; const c = C(e); return ((c.textDecorationLine.includes('underline') && vivid(c.textDecorationColor)) || (line(c, 'Bottom') && vivid(c.borderBottomColor)) || (line(c, 'Top') && vivid(c.borderTopColor))) && seen(e); });
  // 5. Blurry images. An image with a srcset reports a size already divided by its density, so read the file's own.
  const real = (src, i) => { const f = new Image(); f.src = src; return f.naturalWidth ? f : i; };
  const stretch = (w, h, f, fit) => ({ contain: Math.min, 'scale-down': (a, b) => Math.min(a, b, 1), cover: Math.max, none: () => 1 }[fit] || ((a, b) => a))(w / f.naturalWidth, h / f.naturalHeight) * devicePixelRatio;
  const vector = s => /\.svg(\W|$)|data:image\/svg/.test(s), says = (n, f, s) => `${n}: ${f.naturalWidth}px file stretched ${s.toFixed(1)} times`, blurry = [];
  const pictures = all('img').filter(i => seen(i) && i.currentSrc), broken = pictures.filter(i => i.complete && !i.naturalWidth).map(i => i.alt || i.currentSrc.split('/').pop().slice(0, 40));
  for (const i of pictures) if (i.naturalWidth && !vector(i.currentSrc)) { const f = real(i.currentSrc, i), s = stretch(R(i).width, R(i).height, f, C(i).objectFit); if (s > 1.15) blurry.push(says(i.alt || i.currentSrc.split('/').pop().slice(0, 40), f, s)); }
  for (const e of every) { const c = C(e), m = c.backgroundImage.match(/^url\("(.+?)"\)$/); if (!m || vector(m[1]) || !/^(cover|contain|100%)/.test(c.backgroundSize) || !seen(e)) continue; const f = real(m[1], {}); if (!f.naturalWidth) continue; const s = stretch(R(e).width, R(e).height, f, c.backgroundSize); if (s > 1.15) blurry.push(says(`background of ${name(e)}`, f, s)); }
  // 6. Empty: a visible box with nothing in it, which is what a failed script or missing data leaves.
  const MEDIA = 'input,textarea,select,img,video,iframe,canvas,progress,meter,hr,object,embed,svg,button', bare = e => !e.shadowRoot && C(e).backgroundImage == 'none' && ['::before', '::after'].every(p => /^(none|normal|"")$/.test(getComputedStyle(e, p).content));
  const empty = every.filter(e => { if (e.closest('svg') || e.matches(MEDIA)) return false; const c = C(e), r = R(e); return r.width > 60 && r.height > 36 && (line(c, 'Left') || filled(c)) && !e.textContent.trim() && !e.querySelector(MEDIA) && seen(e) && bare(e) && [...e.querySelectorAll('*')].every(k => bare(k) && !filled(C(k)) && !line(C(k), 'Left')); }).map(name);
  const count = l => [...l.reduce((m, x) => m.set(x, (m.get(x) || 0) + 1), new Map())].map(([x, n]) => n > 1 ? `${x} (${n} times)` : x); // colour swatches and skeletons come in sets
  // 7. Cut: an outline drawn on the very edge of a drawing loses its outer half.
  const cut = all('svg rect,svg path,svg circle,svg ellipse,svg polygon,svg polyline,svg line').filter(e => { const c = C(e), svg = e.ownerSVGElement; if (c.stroke == 'none' || !(parseFloat(c.strokeWidth) >= 1) || C(svg).overflow == 'visible' || e.closest('defs,clipPath,mask,symbol,marker,pattern') || !seen(svg) || R(svg).width < 48) return false;
    const m = e.getScreenCTM(), b = e.getBBox(), s = R(svg); if (!m || !c.visibility.startsWith('v')) return false; const half = parseFloat(c.strokeWidth) * (c.vectorEffect == 'non-scaling-stroke' ? 1 : Math.sqrt(Math.abs(m.a * m.d - m.b * m.c))) / 2;
    const p = [[b.x, b.y], [b.x + b.width, b.y], [b.x, b.y + b.height], [b.x + b.width, b.y + b.height]].map(([x, y]) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]), xs = p.map(a => a[0]), ys = p.map(a => a[1]);
    const room = Math.min(Math.min(...xs) - s.left, s.right - Math.max(...xs), Math.min(...ys) - s.top, s.bottom - Math.max(...ys)); return room > -1 && half - room > .75; }).map(e => `${name(e.ownerSVGElement)}: the outline of ${name(e).replace(' ""', '')} is sliced by the edge of the drawing`);
  // 8. Sideways: the page is wider than the window; name the outermost things that stick out.
  const doc = document.scrollingElement, out = doc.scrollWidth > doc.clientWidth + 1 && C(document.body).overflowX != 'hidden' && C(document.documentElement).overflowX != 'hidden' ? every.filter(e => { if (R(e).right <= doc.clientWidth + 1 - scrollX || !seen(e)) return false; for (let a = up(e); a && a != document.body; a = up(a)) if (C(a).overflowX != 'visible') return false; return true; }) : [];
  const sideways = out.filter(e => !out.includes(up(e))).map(e => `${name(e)}: ends ${Math.round(R(e).right - doc.clientWidth)}px past the window`).slice(0, 8);
  // 9. Sections: what is on the page, in order, with the space round each. Look at every one of these by itself.
  let parts = all('header,main>*,section,article,aside,footer,nav,[role=region]').filter(e => R(e).height > 24 && seen(e) && !e.closest('svg'));
  // An older page of plain divs and tables has no such tags: walk down from the body to where it divides.
  if (parts.reduce((n, e) => Math.max(n, R(e).bottom + scrollY), 0) - Math.min(...parts.map(e => R(e).top + scrollY), 1e9) < doc.scrollHeight / 2) { const kids = e => [...e.children].filter(k => R(k).height > 40 && seen(k) && !/^(SVG|IMG|P|UL|OL|H\d)$/i.test(k.tagName)); let level = [document.body];
    for (let i = 0; i < 14 && level.length < 4; i++) { const next = level.flatMap(e => { const k = kids(e); return k.length ? k : [e]; }); if (next.length === level.length && next.every((e, n) => e === level[n])) break; level = next; } parts = level.slice(0, 24); }
  const sections = parts.map(e => { const r = R(e), c = C(e), h = e.querySelector('h1,h2,h3'); return { section: (h ? h.innerText.trim().replace(/\s+/g, ' ').slice(0, 40) : name(e)), tag: e.tagName.toLowerCase(), top: Math.round(r.top + scrollY), height: Math.round(r.height), padTop: Math.round(parseFloat(c.paddingTop)), padBottom: Math.round(parseFloat(c.paddingBottom)) }; });
  // 10. Reading: long lines, numbers torn from their units, too many sizes, headings that scroll away, fields without names.
  const own = e => [...e.childNodes].filter(n => n.nodeType == 3 && n.data.trim()), at = (n, i) => { const g = document.createRange(); g.setStart(n, i); g.setEnd(n, i + 1); return g.getClientRects()[0]; };
  const longLines = all('p,li,dd,blockquote').filter(e => !e.querySelector('p,li,div,table') && e.innerText?.trim().length > 120 && seen(e) && !e.closest('pre')).map(e => { const per = {}, w = document.createTreeWalker(e, 4); let n; while ((n = w.nextNode())) for (let i = 0; i < n.data.length; i++) { const r = at(n, i); if (r?.width) { const k = Math.round((r.top + r.bottom) / 24); per[k] = (per[k] || 0) + 1; } } const m = Math.max(0, ...Object.values(per)); return m > 85 ? `${name(e)}: ${m} characters` : null; }).filter(Boolean);
  const unit = /(\d) (GB|MB|TB|kWh|kW|W|A|px|ms|mm|cm|km|kg|g|ml|h|min|minutes?|hours?|days?|weeks?|months?|years?|am|pm|tokens|billion|million|%)(?![\w-])/g, parted = []; { const w = document.createTreeWalker(document.body, 4); let n, m; while ((n = w.nextNode())) { const p = n.parentElement; if (!p || p.closest('script,style,svg,noscript,pre,textarea') || !unit.test(n.data)) continue; unit.lastIndex = 0; if (!seen(p)) continue; while ((m = unit.exec(n.data))) { const a = at(n, m.index), b = at(n, m.index + 2); if (a && b && b.top - a.top > 8) parted.push(`"${n.data.slice(Math.max(0, m.index - 18), m.index + m[0].length).trim()}"`); } unit.lastIndex = 0; } }
  const chars = {}; for (const e of every) { const t = own(e); if (!t.length || e.closest('svg') || !seen(e)) continue; const s = Math.round(parseFloat(C(e).fontSize) * 2) / 2; chars[s] = (chars[s] || 0) + t.reduce((a, n) => a + n.data.trim().length, 0); }
  const steps = Object.keys(chars).map(Number).sort((a, b) => a - b), sizes = { used: steps.map(s => `${s}px: ${chars[s]}`), close: steps.slice(1).map((s, i) => [steps[i], s]).filter(([a, b]) => b / a < 1.1).map(p => p.join(' and ')) };
  const headless = all('table').filter(e => e.querySelector('thead th') && R(e).height > innerHeight && C(e.querySelector('thead')).display != 'none' && ![...e.querySelectorAll('thead,thead tr,thead th')].some(h => C(h).position == 'sticky') && seen(e)).map(e => `${name(e)}: ${Math.round(R(e).height)}px tall in a ${innerHeight}px window`);
  const tag = document.querySelector('meta[name=viewport]')?.content, fields = all('input:not([type=hidden]):not([type=submit]):not([type=button]):not([type=image]),select,textarea').filter(e => seen(e) && !e.labels?.length && !e.getAttribute('aria-label') && !e.getAttribute('aria-labelledby') && !e.title).map(e => `${name(e)}${e.placeholder ? ` (placeholder "${e.placeholder}")` : ''}: no label`);
  if (!tag) fields.push('no viewport tag: a phone draws this page 980px wide and shrinks it'); else if (/user-scalable\s*=\s*(no|0)|maximum-scale\s*=\s*1(\.0*)?\s*(,|$)/.test(tag)) fields.push(`the viewport tag stops people zooming in: ${tag}`);
  // 11. Drawings with parts to press. A stranger should see which parts those are before pointing at one.
  const pictures2 = all('svg').filter(s => R(s).width > 150 && seen(s)).map(s => { const p = [...s.querySelectorAll('*')].filter(e => C(e).cursor == 'pointer' && C(up(e)).cursor != 'pointer'); if (p.length < 2) return null; const still = [...s.querySelectorAll('*')].filter(e => C(e).cursor != 'pointer' && !e.children.length && !e.closest('defs') && R(e).width > 6 && R(e).height > 6).length; return `${name(s)}: ${p.length} parts can be pressed, among ${still} shapes that cannot. Point at each pressable one without moving the mouse: what tells them apart?`; }).filter(Boolean);
  // 12. Links to other sites: one behaviour, and a new tab is said before it opens.
  const away = all('a[href]').filter(a => /^https?:$/.test(a.protocol) && a.host != location.host && seen(a)), fresh = away.filter(a => a.target == '_blank'), silent = fresh.filter(a => !/new (tab|window)/i.test(`${a.innerText} ${a.getAttribute('aria-label') || ''} ${a.title} ${getComputedStyle(a, '::after').content}`) && !a.querySelector('svg,img') && !/[\u2197\u29c9]/.test(a.innerText + getComputedStyle(a, '::after').content));
  const outside = [away.length > fresh.length && fresh.length ? `${away.length - fresh.length} outside links replace the page and ${fresh.length} open a new tab: pick one` : '', away.length && !fresh.length ? `all ${away.length} outside links replace the page: would the reader lose their place?` : '', silent.length ? `${silent.length} of ${fresh.length} open a new tab without saying so, such as ${name(silent[0])}` : ''].filter(Boolean);
  // 13. A message about the thing below it is as wide as that thing. A box that stops part of the way across looks left over.
  const boxed = e => filled(C(e)) || (line(C(e), 'Left') && line(C(e), 'Right')), notices = every.filter(e => { if (!/^(DIV|P|ASIDE|SECTION|OUTPUT)$/.test(e.tagName) || !boxed(e) || !seen(e) || e.querySelector('input,select,textarea,table,img,h1,h2') || R(e).height > 220 || (e.innerText || '').trim().length < 40) return false;
    let n = e.nextElementSibling; while (n && !seen(n)) n = n.nextElementSibling; if (!n) return false; const t = n.matches('table') ? n : n.children.length == 1 && n.firstElementChild.matches('table') ? n.firstElementChild : boxed(n) && n.children.length > 1 ? n : null; if (!t) return false;
    const a = R(e), b = R(t); e._by = Math.round(b.right - a.right); return b.top >= a.bottom - 2 && b.top - a.bottom < 60 && Math.abs(a.left - b.left) < 4 && a.width > b.width * .35 && a.right < b.right - Math.max(24, b.width * .06); }).map(e => `${name(e)} stops ${e._by}px short of what it sits on`);
  return { width: innerWidth, density: devicePixelRatio, notices, pageEdge: main, blocks: edges.length, edges: Object.entries(tally).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([x, n]) => `${x}px: ${n}`), misaligned, cramped: count(cramped).slice(0, 20), crampedTotal: cramped.length, uneven, blurry, broken, notLoaded: all('img').filter(i => !i.complete).length, empty: count(empty), cut: [...new Set(cut)].slice(0, 10), sideways, accentLines: { count: accents.length, onNonLinks: accents.filter(e => !e.closest('a')).map(name).slice(0, 10) }, longLines: longLines.slice(0, 12), parted: count(parted).slice(0, 12), sizes, headless, fields: fields.slice(0, 12), pictures: pictures2, outside, sections };
})()
