import { api } from '../api.js';
import { empty, h, input, mark, select } from '../dom.js';
import { count, dated, money } from '../format.js';

const view = { q: '', state: 'all' };

export default async function invoices(page) {
  const all = (await api.get('/invoices')).sort((a, b) => (a.id < b.id ? 1 : -1));
  const body = h('div');
  const search = input({ type: 'search', placeholder: 'Number, booking or customer', 'aria-label': 'Find an invoice', value: view.q });
  const state = select([['all', 'All invoices'], ['open', 'Still to pay'], ['late', 'Late'], ['paid', 'Paid']], view.state, { 'aria-label': 'State' });
  function draw() {
    const q = view.q.trim().toLowerCase();
    const rows = all.filter((i) => `${i.id} ${i.bookingId} ${i.to.name}`.toLowerCase().includes(q))
      .filter((i) => view.state === 'all' || (view.state === 'open' ? i.owed > 0 : i.state === view.state));
    body.replaceChildren(rows.length ? h('div.card.scroll-x', h('table.list.wide-table',
      h('thead', h('tr', h('th', 'Invoice'), h('th', 'Customer'), h('th', 'Issued'), h('th', 'Pay by'), h('th.num', 'VAT'), h('th.num', 'Total'), h('th.num', 'To pay'), h('th', 'State'))),
      h('tbody', rows.map((i) => h('tr',
        h('td', h('a', { href: `#/invoices/${i.id}` }, i.id)), h('td.name', i.to.name), h('td.dates', dated(i.issued)), h('td.dates', dated(i.due)),
        h('td.num', money(i.vat)), h('td.num', money(i.total)), h('td.num', i.owed > 0 ? h('span.due', money(i.owed)) : h('span.soft', 'Nothing')),
        h('td', mark(i.state, i.state === 'late' ? `${count(i.overdueBy, 'day')} late` : null)))))))
      : empty('No invoice matches', 'Try fewer letters, or choose all invoices.'));
  }
  search.addEventListener('input', () => { view.q = search.value; draw(); });
  state.addEventListener('change', () => { view.state = state.value; draw(); });
  const open = all.reduce((sum, i) => sum + i.owed, 0);
  page.append(
    h('header.head', h('div', h('h1', 'Invoices'), h('p.soft', open ? `${money(open)} still to come in` : 'Everything is paid'))),
    h('div.bar', search, state), body,
    h('p.foot', 'An invoice is issued from its booking, once everything is back.'));
  draw();
}
