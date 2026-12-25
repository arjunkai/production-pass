import { api } from '../api.js';
import { empty, field, h, input, tile } from '../dom.js';
import { count, dated, money } from '../format.js';
import { app } from '../main.js';

const view = { from: '', to: '', name: 'month', sort: 'busy' };

const iso = (d) => d.toISOString().slice(0, 10);
const wholeMonth = (d) => [
  iso(new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1))),
  iso(new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0))),
];

const PERIODS = {
  month: ['This month', (now) => wholeMonth(now)],
  last: ['Last month', (now) => {
    const d = new Date(now);
    d.setUTCMonth(d.getUTCMonth() - 1);
    return wholeMonth(d);
  }],
  year: ['This year', (now) => [`${now.getUTCFullYear()}-01-01`, `${now.getUTCFullYear()}-12-31`]],
};

export default async function reports(page) {
  const now = new Date(`${app.boot.today}T12:00:00Z`);
  if (view.name) [view.from, view.to] = PERIODS[view.name][1](now);
  const from = input({ type: 'date', value: view.from });
  const to = input({ type: 'date', value: view.to });
  const chips = h('div.chips', { role: 'group', 'aria-label': 'Period' });
  const body = h('div');
  let turn = 0;

  async function draw() {
    turn += 1;
    const mine = turn;
    chips.replaceChildren(...Object.entries(PERIODS).map(([id, [name, days]]) => h('button', {
      type: 'button', class: view.name === id ? 'on' : '', 'aria-pressed': String(view.name === id),
      onclick: () => {
        view.name = id;
        [view.from, view.to] = days(now);
        from.value = view.from;
        to.value = view.to;
        draw();
      },
    }, name)));
    let r;
    try {
      r = await api.get(`/reports?from=${view.from}&to=${view.to}`);
    } catch (err) {
      if (mine === turn) body.replaceChildren(empty('No report for these days', err.message));
      return;
    }
    if (mine !== turn) return;
    const box = (name, value, rule) => h('div.card.stat', h('h3', name), h('strong', value), h('p.soft', rule));
    const sorts = { busy: (a, b) => b.busy - a.busy, income: (a, b) => b.income - a.income, name: (a, b) => a.name.localeCompare(b.name) };
    const rows = [...r.items].sort(sorts[view.sort]);
    const sorter = (id, name, side) => h('th', { class: side || '', 'aria-sort': view.sort === id ? (id === 'name' ? 'ascending' : 'descending') : null },
      h('button', { type: 'button', class: view.sort === id ? (id === 'name' ? 'up' : 'down') : '', onclick: () => { view.sort = id; draw(); } }, name));

    body.replaceChildren(
      h('div.stats',
        box('Hire and delivery', money(r.income), `After discounts, with VAT. A booking belongs to the period it goes out in.`),
        box('Bookings', String(r.bookings), 'Every booking that goes out in the period, cancelled ones left out.'),
        box('An average booking', money(r.average), 'Hire and delivery, divided by the number of bookings.'),
        box('An average hire lasts', `${r.averageDays.toFixed(1)} days`, 'The day it goes out and the day it comes back both count.'),
        box('Cancelled', String(r.cancelled), 'Bookings that would have gone out in the period. They are in none of the other figures here except Money taken.'),
        box('Money taken', money(r.taken), 'Payments for hires recorded in the period, less what was given back. Deposits are not in it.'),
        box('Late and damage charges', money(r.late + r.damage), `${money(r.late)} for late returns and ${money(r.damage)} for damage, on bookings that went out in the period.`),
        box('Deposits held now', money(r.held), 'Held today for bookings that are not back yet, whatever the period. It is the customers’ money.')),
      h('section.card.part', h('h2', 'How busy each item was'),
        h('p.soft', `Every day an item was hired between ${dated(r.from)} and ${dated(r.to)} counts, whenever the hire began or ends. 100% means that all of them were hired on all ${count(r.length, 'day')}.`),
        h('div.scroll-x', h('table.plain-table.busy',
          h('thead', h('tr', sorter('name', 'Item'), h('th.num', 'The shop has'), sorter('busy', 'Busy'), h('th.num', 'Hires'), h('th.num', 'Days hired'), sorter('income', 'Brought in', 'num'))),
          h('tbody', rows.map((i) => h('tr',
            h('td', h('span.with-tile', tile(i.icon), i.name)), h('td.num', String(i.stock)),
            h('td.gauge', h('span.track', h('span', { style: `width:${Math.min(100, i.busy)}%` })), h('span', `${i.busy < 10 && i.busy > 0 ? i.busy.toFixed(1) : Math.round(i.busy)}%`)),
            h('td.num', String(i.hires)), h('td.num', i.itemDays.toLocaleString('en-GB')), h('td.num', money(i.income))))))),
        h('p.soft', 'Days hired: two drills for three days are six days. Hires and Brought in are for bookings that go out in the period: the item’s share of the hire, after the discount and without delivery.')),
      h('section.card.part', h('h2', 'Best customers'),
        r.best.length ? h('ul.moves', r.best.map((c) => h('li', h('a', { href: `#/customers/${c.id}` }, c.name), h('strong.num', money(c.total))))) : h('p.none', 'No bookings in this period.'),
        h('p.soft', 'By hire and delivery on bookings that go out in the period.')));
  }

  const own = () => {
    if (!from.value || !to.value) return;
    Object.assign(view, { name: '', from: from.value, to: to.value });
    draw();
  };
  from.addEventListener('change', own);
  to.addEventListener('change', own);
  page.append(h('header.head', h('div', h('h1', 'Reports'), h('p.soft', 'What came in, and what was busy'))),
    h('div.bar.periods', chips, h('div.between', field('First day', from), field('Last day', to))), body);
  await draw();
}
