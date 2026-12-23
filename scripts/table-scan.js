// table-scan.js, part of the production-pass skill (MIT).
//
// Paste into the browser console, or pass it to your browser tool's evaluate call, with a full page of rows showing.
// For every table or grid: blank columns, numbers that are not right-aligned, cut cells with no title, a header that
// scrolls away, a sortable table that does not say its order, and columns out of sight. It cannot tell whether a sort
// is right: sort each column both ways by hand (priority and status sort by rank, not by letter).
(() => {
  const R = e => e.getBoundingClientRect(), C = e => getComputedStyle(e), txt = e => (e.innerText || '').trim();
  const num = s => /^[-+(]?\s*[$€£]?\s*\d[\d\s.,]*\s*(%|[KMB]|[KMGT]i?B|ms|s)?\)?$/.test(s), blank = s => s === '';
  const scroller = e => { for (let n = e.parentElement; n; n = n.parentElement) if (/auto|scroll/.test(C(n).overflowY) && n.scrollHeight > n.clientHeight + 4) return n; return document.scrollingElement; };
  return [...document.querySelectorAll('table,[role=grid],[role=table]')].filter(t => R(t).width > 100).map(t => {
    const heads = [...t.querySelectorAll('thead th,[role=columnheader]')], rows = [...t.querySelectorAll('tbody tr,[role=row]')].filter(r => !r.querySelector('[role=columnheader],th[scope=col]'));
    const cells = rows.map(r => [...r.querySelectorAll('td,[role=gridcell],[role=cell]')]), out = [];
    heads.forEach((h, i) => { const col = cells.map(r => r[i]).filter(Boolean), name = txt(h) || `column ${i + 1}`; if (col.length < 3) return;
      const v = col.map(txt), full = v.filter(s => !blank(s));
      if (txt(h) && !full.length && !col[0].querySelector('svg,img,button,[style*=background]')) out.push(`${name}: every cell is blank (loading, missing or zero?)`);
      if (!/phone|id$|code|year|zip/i.test(name) && full.length > 2 && full.filter(num).length / full.length > .8 && !/right|end/.test(C(col[0]).textAlign + C(col[0]).justifyContent)) out.push(`${name}: numbers, not right-aligned`); });
    const cut = cells.flat().flatMap(c => [c, ...c.querySelectorAll('*')]).filter(e => !e.children.length && e.scrollWidth > e.clientWidth + 1 && C(e).textOverflow == 'ellipsis' && !e.closest('[title]')).length;
    if (cut) out.push(`${cut} cut cell(s) with no title: hover one, is the whole text readable?`);
    const s = scroller(t), h = heads[0];
    if (h && s.scrollHeight > s.clientHeight + 4 && R(t).height > s.clientHeight) { const y = s.scrollTop; s.scrollTo({ top: y + s.clientHeight * .8, behavior: 'instant' }); if (R(h).bottom < Math.max(0, s == document.scrollingElement ? 0 : R(s).top) + 1) out.push('the header scrolls away'); s.scrollTo({ top: y, behavior: 'instant' }); }
    if (heads.some(h => h.querySelector('button,[role=button]')) && !heads.some(h => h.getAttribute('aria-sort'))) out.push('sortable, and no header says the current order (aria-sort)');
    if (t.scrollWidth > t.parentElement.clientWidth + 2) out.push(`${t.scrollWidth}px wide in ${t.parentElement.clientWidth}px: which columns are hidden, and does the edge show it?`);
    return { table: txt(heads.find(h => txt(h)) || t).slice(0, 30), rows: rows.length, found: out };
  });
})()
