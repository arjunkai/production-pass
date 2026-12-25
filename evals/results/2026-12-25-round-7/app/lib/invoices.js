import { addDays, daysFrom, hirePrice, vatIn } from '../public/js/rules.js';
import { Refused, book, find, nextId, today } from './store.js';
import { sums } from './bookings.js';

export const DAYS_TO_PAY = 30;

export function issue(b) {
  if (b.status !== 'returned') throw new Refused(409, 'An invoice can be issued once everything is back.');
  if (book.invoices.some((i) => i.bookingId === b.id)) throw new Refused(409, 'This booking already has an invoice.');
  const s = sums(b);
  const c = find('customers', b.customerId, 'customer');
  const lines = b.lines.map((l) => ({
    text: l.name, qty: l.qty, days: s.days, amount: l.qty * hirePrice(l.day, l.week, s.days), vat: true,
  }));
  if (s.off) lines.push({ text: `Discount of ${b.discount}%`, amount: -Math.round(s.off), vat: true });
  if (s.delivery) lines.push({ text: 'Delivery and collection', amount: s.delivery, vat: true });
  for (const ch of b.charges) {
    lines.push({ text: ch.kind === 'late' ? `Late: ${ch.text}` : `Damage: ${ch.text}`, amount: ch.amount, vat: ch.kind === 'late' });
  }
  const total = lines.reduce((sum, l) => sum + l.amount, 0);
  const withVat = lines.reduce((sum, l) => (l.vat ? sum + l.amount : sum), 0);
  const invoice = {
    id: `INV-${nextId('invoice')}`, bookingId: b.id, issued: today(), due: addDays(today(), DAYS_TO_PAY),
    shop: { ...book.settings.shop }, to: { name: c.name, address: c.address }, from: b.from, back: b.to,
    lines, total, withVat, vatRate: book.settings.vatRate, vat: vatIn(withVat, book.settings.vatRate),
  };
  book.invoices.push(invoice);
  return invoice;
}

export function withState(inv) {
  const { owed } = sums(find('bookings', inv.bookingId, 'booking'));
  const late = owed > 0 && inv.due < today();
  const state = !owed ? 'paid' : late ? 'late' : owed < inv.total ? 'part' : 'unpaid';
  return { ...inv, owed, state, overdueBy: late ? daysFrom(inv.due, today()) : 0 };
}
