import { api } from '../api.js';
import { button, empty, h, icon, link, mark } from '../dom.js';
import { count, dated, itemsLine, money, range } from '../format.js';
import { editCustomer } from './customers.js';

export default async function customer(page, { id }) {
  const { customer: c, bookings } = await api.get(`/customers/${id}`);
  const rows = [...bookings].sort((a, b) => (a.from < b.from ? 1 : -1));
  const real = rows.filter((b) => b.status !== 'cancelled');
  const spent = real.reduce((sum, b) => sum + b.total, 0);
  const fact = (name, value) => [h('dt', name), h('dd', value || h('span.soft', 'Not in the book yet'))];
  page.append(
    h('header.head',
      h('div', h('a.crumb', { href: '#/customers' }, icon('back', 16), 'Customers'), h('h1', c.name), h('p.soft', `A customer since ${dated(c.since)}`)),
      h('div.row', link('New booking for them', `#/new?customer=${c.id}`, { icon: 'add', kind: 'main' }), button('Change details', { onclick: () => editCustomer(c) }))),
    h('div.split',
      h('section.card.part', h('h2', count(rows.length, 'booking')),
        rows.length ? h('ul.moves.long', rows.map((b) => h('li',
          h('a', { href: `#/bookings/${b.id}` }, b.id), h('span', range(b.from, b.to), h('span.soft', ` · ${itemsLine(b.lines)}`)), mark(b.status), h('strong.num', money(b.total)))))
          : empty('No bookings yet', 'Make the first one for them.')),
      h('div.stack',
        h('aside.card.part', h('h2', 'Details'), h('dl.facts', fact('Phone', c.phone), fact('Email', c.email), fact('Address', c.address), fact('Pays', c.account ? 'On account, within 30 days' : 'Before it goes out'))),
        h('aside.card.part', h('h2', 'Money'), h('dl.sum',
          h('dt', 'All bookings, cancelled ones left out'), h('dd', money(spent)), h('dt', 'To pay'), h('dd', { class: c.owed > 0 ? 'due' : '' }, c.owed > 0 ? money(c.owed) : 'Nothing'))))));
}
