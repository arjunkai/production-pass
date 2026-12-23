// layout-scan.js, part of the production-pass skill (MIT).
//
// Paste into the browser console, or pass the whole file to your browser tool's evaluate call.
// Run it at every window size of the pass, the widest first: a bar that lines up on a laptop can
// sit hundreds of pixels off on a large screen. It lists:
//   misaligned   full-width blocks whose text does not start on the page's main left edge
//   cramped      text too close to the side of a box with a border or a fill
//   uneven       like boxes in one row with different heights, or last lines that are not level
//   blurry       images drawn across more device pixels than the file has
//   empty        boxes with a border or a fill and nothing in them
//   accentLines  coloured underlines and borders, and which of them are not links
//   sections     every section in order with its height and padding: the list to look through one by one
//
// Limits, said plainly: it measures, it does not judge. A clean result is a start, never a pass.
// An intended offset (a centred block, an indented quote) is listed too: look before changing it.
// Text in SVG, shadow DOM and iframes is not read, and "cramped" looks at the sides only.

(() => {
  const R = e => e.getBoundingClientRect(), C = e => getComputedStyle(e);
  const seen = e => { const r = R(e), c = C(e); return r.width > 1 && r.height > 1 && c.visibility != 'hidden' && c.display != 'none' && r.right > 0; };
  const name = e => (e.tagName.toLowerCase() + (e.id ? '#' + e.id : e.classList[0] ? '.' + e.classList[0] : '')) + ' "' + (e.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 32) + '"';
  const textBoxes = root => { const out = [], w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) { if (!n.data.trim() || !seen(n.parentElement) || n.parentElement.closest('svg,script,style,noscript')) continue;
      const g = document.createRange(); g.selectNodeContents(n); for (const r of g.getClientRects()) if (r.width > 1) out.push(r); } return out; };
  // 1. Alignment: the leftmost text of each full-width block should share one edge.
  const blocks = [...document.querySelectorAll('body *')].filter(e => seen(e) && R(e).width > innerWidth * .97 && /^(HEADER|NAV|SECTION|FOOTER|DIV|ASIDE)$/.test(e.tagName) && ![...e.children].some(c => seen(c) && R(c).width > innerWidth * .97));
  const edges = blocks.map(e => { const t = textBoxes(e); return t.length ? { e, x: Math.round(Math.min(...t.map(r => r.left))) } : null; }).filter(Boolean);
  const tally = {}; for (const b of edges) tally[b.x] = (tally[b.x] || 0) + 1;
  const main = +(Object.entries(tally).sort((a, b) => b[1] - a[1])[0] || [0])[0];
  const misaligned = edges.filter(b => Math.abs(b.x - main) > 3).map(b => `${name(b.e)} starts at ${b.x}, page edge is ${main} (${b.x - main > 0 ? '+' : ''}${b.x - main}px)`);
  // 2. Cramped: text too close to the edge of a box that has a border or a fill.
  const boxes = [...document.querySelectorAll('button,a,label,span,[role=radio],[role=tab],li,div,p')].filter(e => { const c = C(e); return seen(e) && (parseFloat(c.borderLeftWidth) > 0 && parseFloat(c.borderRightWidth) > 0 && c.borderLeftStyle != 'none' || (parseFloat(c.borderRadius) > 0 && c.backgroundColor != 'rgba(0, 0, 0, 0)')) && !e.querySelector('img,iframe,video'); });
  const cramped = []; for (const e of boxes) { const t = textBoxes(e); if (!t.length) continue; const r = R(e), lines = new Set(t.map(x => Math.round(x.top / 4))).size;
    const side = Math.min(Math.min(...t.map(x => x.left)) - r.left, r.right - Math.max(...t.map(x => x.right))), need = lines > 2 ? 14 : lines == 1 && !e.matches('button,a,label,[role]') ? 4 : 8; // a small tag, such as a video's length, needs less
    if (side < need - .5) cramped.push(`${name(e)}: ${side.toFixed(0)}px beside the text, ${lines} line(s), wants ${need}`); }
  // 3. Uneven: like boxes in one row with different heights, or last lines that do not sit level.
  const uneven = []; for (const p of new Set(boxes.map(e => e.parentElement))) { const k = boxes.filter(e => e.parentElement == p && e.tagName == boxes.find(b => b.parentElement == p).tagName); if (k.length < 2) continue;
    const row = k.filter(e => Math.abs(R(e).top - R(k[0]).top) < 3); if (row.length < 2) continue;
    const h = row.map(e => Math.round(R(e).height)); if (Math.max(...h) - Math.min(...h) > 2) uneven.push(`${name(p)}: heights ${h.join(', ')}`);
    const last = row.map(e => Math.round(Math.max(...textBoxes(e).map(r => r.bottom)))); if (Math.max(...last) - Math.min(...last) > 3) uneven.push(`${name(p)}: last lines end at ${last.join(', ')}`); }
  // 4. Accent lines: coloured underlines and borders that are not links or focus rings.
  const vivid = s => { const m = (s.match(/[\d.]+/g) || []).map(Number); return m.length > 2 && !/^color/.test(s) && (m[3] ?? 1) > .2 && Math.max(...m.slice(0, 3)) - Math.min(...m.slice(0, 3)) > 70; };
  const lines = [...document.querySelectorAll('body *')].filter(e => seen(e) && !e.closest('svg')).filter(e => { const c = C(e); return (c.textDecorationLine.includes('underline') && vivid(c.textDecorationColor)) || (parseFloat(c.borderBottomWidth) > 0 && c.borderBottomStyle != 'none' && vivid(c.borderBottomColor)) || (parseFloat(c.borderTopWidth) > 0 && c.borderTopStyle != 'none' && vivid(c.borderTopColor)); });
  // 5. Blurry images: drawn across more device pixels than the file has.
  const blurry = [...document.images].filter(i => seen(i) && i.naturalWidth && !/\.svg|data:image\/svg/.test(i.currentSrc)).map(i => { const r = R(i), cover = C(i).objectFit == 'cover', s = cover ? Math.max(r.width / i.naturalWidth, r.height / i.naturalHeight) : r.width / i.naturalWidth; return { i, s: s * devicePixelRatio }; }).filter(x => x.s > 1.15).map(x => `${x.i.alt || x.i.currentSrc.split('/').pop().slice(0, 40)}: ${x.i.naturalWidth}px file stretched ${x.s.toFixed(1)} times`);
  // 6. Empty: a visible box with nothing in it, which is what a failed script or missing data leaves.
  const empty = [...document.querySelectorAll('body *')].filter(e => { const c = C(e), r = R(e); return seen(e) && !e.closest('svg') && r.width > 60 && r.height > 36 && !e.children.length && !e.textContent.trim() && !e.matches('input,textarea,select,img,video,iframe,canvas,progress,meter,hr,object,embed') && c.backgroundImage == 'none' && (parseFloat(c.borderLeftWidth) > 0 && c.borderLeftStyle != 'none' || c.backgroundColor != 'rgba(0, 0, 0, 0)') && /^(none|normal|"")$/.test(getComputedStyle(e, '::before').content); }).map(name);
  // 7. Sections: what is on the page, in order, with the space round each. Look at every one of these by itself.
  const parts = [...document.querySelectorAll('header,main>*,section,article,aside,footer,nav,[role=region]')].filter(e => seen(e) && R(e).height > 24 && !e.closest('svg'));
  const sections = parts.map(e => { const r = R(e), c = C(e), h = e.querySelector('h1,h2,h3'); return { section: (h ? h.innerText.trim().replace(/\s+/g, ' ').slice(0, 40) : name(e)), tag: e.tagName.toLowerCase(), top: Math.round(r.top + scrollY), height: Math.round(r.height), padTop: Math.round(parseFloat(c.paddingTop)), padBottom: Math.round(parseFloat(c.paddingBottom)) }; });
  return { width: innerWidth, density: devicePixelRatio, pageEdge: main, blocks: edges.length, misaligned, cramped: cramped.slice(0, 20), uneven, blurry, empty, accentLines: { count: lines.length, onNonLinks: lines.filter(e => !e.closest('a')).map(name).slice(0, 10) }, sections };
})()
