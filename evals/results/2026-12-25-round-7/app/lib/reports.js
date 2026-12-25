import { daysFrom, eachDay, hirePrice, isDate } from '../public/js/rules.js';
import { Refused, book } from './store.js';
import { sums } from './bookings.js';

const add = (list, pick) => list.reduce((sum, x) => sum + pick(x), 0);

export function report(from, to) {
  if (!isDate(from) || !isDate(to) || to < from) throw new Refused(400, 'Choose a first day and a last day, in that order.');
  if (daysFrom(from, to) > 730) throw new Refused(400, 'Choose two years at most.');

  const started = book.bookings.filter((b) => b.from >= from && b.from <= to);
  const kept = started.filter((b) => b.status !== 'cancelled').map((b) => ({ b, s: sums(b) }));
  const income = add(kept, ({ s }) => s.total);

  const inside = (at) => at.slice(0, 10) >= from && at.slice(0, 10) <= to;
  const moves = book.bookings.flatMap((b) => b.payments).filter((p) => inside(p.at));
  const taken = add(moves.filter((p) => p.kind === 'hire'), (p) => p.amount);
  const givenBack = add(moves.filter((p) => p.kind === 'refund'), (p) => p.amount);

  const length = daysFrom(from, to) + 1;
  const items = book.items.map((item) => {
    let itemDays = 0;
    let income = 0;
    let hires = 0;
    for (const { b, s } of kept) {
      const lines = b.lines.filter((l) => l.itemId === item.id);
      if (!lines.length) continue;
      const last = b.to < to ? b.to : to;
      hires += 1;
      itemDays += add(lines, (l) => l.qty) * eachDay(b.from, last).length;
      income += s.hire ? (add(lines, (l) => l.qty * hirePrice(l.day, l.week, s.days)) * s.net) / s.hire : 0;
    }
    return {
      id: item.id, name: item.name, icon: item.icon, stock: item.stock, hires, itemDays, income,
      busy: item.stock ? (100 * itemDays) / (item.stock * length) : 0,
    };
  });

  const byCustomer = new Map();
  for (const { b, s } of kept) byCustomer.set(b.customerId, (byCustomer.get(b.customerId) || 0) + s.total);
  const best = [...byCustomer].sort((a, b) => b[1] - a[1]).slice(0, 5)
    .map(([id, total]) => ({ id, total, name: book.customers.find((c) => c.id === id).name }));

  return {
    from, to, length,
    bookings: kept.length,
    cancelled: started.length - kept.length,
    income,
    late: add(kept, ({ s }) => s.late),
    damage: add(kept, ({ s }) => s.damage),
    taken: taken - givenBack,
    held: add(book.bookings, (b) => sums(b).held),
    average: kept.length ? income / kept.length : 0,
    averageDays: kept.length ? add(kept, ({ s }) => s.days) / kept.length : 0,
    items, best,
  };
}
