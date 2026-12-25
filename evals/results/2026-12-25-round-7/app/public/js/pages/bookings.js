import { api } from '../api.js';
import { button, empty, h, input, link, mark, select } from '../dom.js';
import { count, itemsLine, money, shortDay } from '../format.js';

const SIZE = 12;
const view = { q: '', status: 'all', owing: false, sort: 'from', up: false, page: 1 };

const COLUMNS = [
  ['id', 'Number', (b) => b.id],
  ['customer', 'Customer', (b) => b.customer.toLowerCase()],
  ['from', 'Dates', (b) => `${b.from}${b.id}`],
  [null, 'Items'],
  ['total', 'Total', (b) => b.total, 'num'],
  ['owed', 'To pay', (b) => b.owed, 'num'],
  ['status', 'Status', (b) => b.status],
];

const STATUSES = [['all', 'Any status'], ['booked', 'Booked'], ['out', 'Out'], ['late', 'Late'], ['returned', 'Returned'], ['cancelled', 'Cancelled']];

function matches(b, q) {
  if (!q) return true;
  return [b.id, b.customer, b.phone, ...b.lines.map((l) => l.name)].join(' ').toLowerCase().includes(q);
}

function download(rows) {
  const cell = (v) => (/[",\n]/.test(v) ? `"${String(v).replace(/"/g, '""')}"` : v);
  const lines = [['Number', 'Customer', 'Phone', 'Goes out', 'Comes back', 'Items', 'Total', 'To pay', 'Status']];
  for (const b of rows) {
    lines.push([b.id, b.customer, b.phone, b.from, b.to, itemsLine(b.lines), (b.total / 100).toFixed(2), (b.owed / 100).toFixed(2), b.status]);
  }
  const file = new Blob([`\ufeff${lines.map((l) => l.map(cell).join(',')).join('\r\n')}`], { type: 'text/csv' });
  const a = h('a', { href: URL.createObjectURL(file), download: 'bookings.csv' });
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

export default async function bookings(page) {
  const all = await api.get('/bookings');
  const body = h('div');
  const tally = h('p.soft');
  const search = input({ type: 'search', placeholder: 'Number, customer, phone or item', 'aria-label': 'Find a booking', value: view.q });
  const status = select(STATUSES, view.status, { 'aria-label': 'Status' });
  const owing = h('input', { type: 'checkbox', checked: view.owing });
  let shown = [];

  function draw() {
    const q = view.q.trim().toLowerCase();
    const by = COLUMNS.find(([id]) => id === view.sort)[2];
    shown = all.filter((b) => matches(b, q))
      .filter((b) => view.status === 'all' || b.status === view.status || (view.status === 'out' && b.status === 'late'))
      .filter((b) => !view.owing || b.owed > 0)
      .sort((a, b) => (by(a) < by(b) ? -1 : by(a) > by(b) ? 1 : 0) * (view.up ? 1 : -1));
    const pages = Math.max(1, Math.ceil(shown.length / SIZE));
    const start = (view.page - 1) * SIZE;
    const rows = shown.slice(start, start + SIZE);

    tally.textContent = `${count(all.length, 'booking')} in the book`;
    if (!rows.length) {
      body.replaceChildren(empty('No booking matches', 'Try fewer letters, or set the status back to any.',
        button('Show all bookings', {
          onclick: () => {
            Object.assign(view, { q: '', status: 'all', owing: false, page: 1 });
            search.value = '';
            status.value = 'all';
            owing.checked = false;
            draw();
          },
        })));
      return;
    }

    const head = COLUMNS.map(([id, name, , side]) => {
      if (!id) return h('th', name);
      const on = view.sort === id;
      return h('th', { class: side || '', 'aria-sort': on ? (view.up ? 'ascending' : 'descending') : null },
        h('button', { type: 'button', class: on ? (view.up ? 'up' : 'down') : '', onclick: () => {
          view.up = on ? !view.up : id !== 'from' && id !== 'total' && id !== 'owed';
          view.sort = id;
          view.page = 1;
          draw();
        } }, name));
    });
    const table = h('table.list',
      h('thead', h('tr', head)),
      h('tbody', rows.map((b) => h('tr',
        h('td', h('a', { href: `#/bookings/${b.id}` }, b.id)),
        h('td.name', b.customer),
        h('td.dates', { 'data-label': 'Dates' }, b.from === b.to ? shortDay(b.from) : `${shortDay(b.from)} to ${shortDay(b.to)}`, h('span.soft', ` · ${count(b.days, 'day')}`)),
        h('td.what', { 'data-label': 'Items' }, h('span', { title: itemsLine(b.lines) }, itemsLine(b.lines))),
        h('td.num', { 'data-label': 'Total' }, money(b.total)),
        h('td.num', { 'data-label': 'To pay' }, b.owed > 0 ? h('span.due', money(b.owed)) : h('span.soft', 'Nothing')),
        h('td.state', mark(b.status))))));
    const go = (n) => () => { view.page = n; draw(); body.scrollIntoView({ block: 'nearest' }); };
    const pager = h('div.pager',
      h('span.soft', `${start + 1} to ${start + rows.length} of ${shown.length}`),
      h('div.row',
        button('Earlier page', { icon: 'back', kind: 'small', disabled: view.page <= 1, onclick: go(view.page - 1) }),
        h('span', `Page ${view.page} of ${pages}`),
        button('Next page', { icon: 'next', kind: 'small', disabled: view.page >= pages, onclick: go(view.page + 1) })));
    body.replaceChildren(h('div.card.table-card', table), pager);
  }

  search.addEventListener('input', () => {
    view.q = search.value;
    draw();
  });
  status.addEventListener('change', () => {
    view.status = status.value;
    view.page = 1;
    draw();
  });
  owing.addEventListener('change', () => {
    view.owing = owing.checked;
    view.page = 1;
    draw();
  });

  page.append(
    h('header.head', h('div', h('h1', 'Bookings'), tally),
      h('div.row', button('Download the list', { icon: 'down', onclick: () => download(shown) }), link('New booking', '#/new', { icon: 'add', kind: 'main' }))),
    h('div.bar', search, status, h('label.tick', owing, h('span', 'Still to pay'))),
    body,
  );
  draw();
}
