import { api } from '../api.js';
import { button, h, icon, mark } from '../dom.js';
import { count, dated, money, range } from '../format.js';
import { vatIn } from '../rules.js';

export default async function invoice(page, { id }) {
  const { invoice: i, vatRate } = await api.get(`/invoices/${id}`);
  const vat = vatIn(i.withVat, vatRate);
  const { shop } = i;
  const damage = i.total - i.withVat;
  const row = (name, value, cls) => [h('dt', { class: cls || '' }, name), h('dd', { class: cls || '' }, value)];
  page.append(
    h('header.head.no-print',
      h('div', h('a.crumb', { href: '#/invoices' }, icon('back', 16), 'Invoices'), h('h1', i.id, ' ', mark(i.state, i.state === 'late' ? `${count(i.overdueBy, 'day')} late` : null)),
        h('p.soft', 'For booking ', h('a', { href: `#/bookings/${i.bookingId}` }, i.bookingId))),
      h('div.row', button('Print', { icon: 'print', kind: 'main', onclick: () => window.print() }))),
    h('article.card.invoice',
      h('div.invoice-top',
        h('div', h('strong.shop-name', shop.name), h('p.soft', shop.address), h('p.soft', `${shop.phone} · ${shop.email}`), h('p.soft', `VAT number ${shop.vatNumber}`)),
        h('div.invoice-no', h('h2', 'Invoice'), h('p', i.id), h('p.soft', `Issued ${dated(i.issued)}`), h('p.soft', `Pay by ${dated(i.due)}`))),
      h('div.invoice-to', h('p.soft', 'To'), h('strong', i.to.name), h('p', i.to.address), h('p.soft', `Hire ${i.bookingId}, ${range(i.from, i.back)}`)),
      h('div.scroll-x', h('table.plain-table',
        h('thead', h('tr', h('th', 'What'), h('th.num', 'How many'), h('th.num', 'Days'), h('th.num', 'Amount'))),
        h('tbody', i.lines.map((l) => h('tr', h('td', l.text), h('td.num', l.qty ? String(l.qty) : ''), h('td.num', l.days ? String(l.days) : ''),
          h('td.num', l.amount < 0 ? `−${money(-l.amount)}` : money(l.amount))))))),
      h('dl.sum',
        row('Without VAT', money(i.withVat - vat)), row(`VAT at ${vatRate}%`, money(vat)),
        damage ? row('Damage, outside VAT', money(damage)) : null,
        row('Total', money(i.total), 'big'), row(i.owed > 0 ? 'Still to pay' : 'To pay', i.owed > 0 ? money(i.owed) : 'Nothing, it is paid'))));
}
