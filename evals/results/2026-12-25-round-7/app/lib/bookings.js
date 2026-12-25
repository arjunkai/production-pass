import {
  ZONES, cancelShare, daysFrom, deliveryPrice, hireDays, hirePrice, isDate, lateCharge, lateDays,
} from '../public/js/rules.js';
import { Refused, book, clean, find, nextId, now, sameVersion, today } from './store.js';
import { freeFor } from './stock.js';

const add = (list, pick) => list.reduce((sum, x) => sum + pick(x), 0);
const paidAs = (b, kind) => add(b.payments.filter((p) => p.kind === kind), (p) => p.amount);

export function sums(b) {
  const days = hireDays(b.from, b.to);
  const hire = add(b.lines, (l) => l.qty * hirePrice(l.day, l.week, days));
  const net = hire - (hire * b.discount) / 100;
  const { zone, charge, freeFrom } = b.delivery;
  const delivery = zone === 'collect' ? 0 : deliveryPrice(charge, net, freeFrom);
  const late = add(b.charges.filter((c) => c.kind === 'late'), (c) => c.amount);
  const damage = add(b.charges.filter((c) => c.kind === 'damage'), (c) => c.amount);
  const total = b.status === 'cancelled' ? b.cancelled.fee : net + delivery;
  const paid = paidAs(b, 'hire') - paidAs(b, 'refund');
  const kept = b.kept || 0;
  const held = paidAs(b, 'deposit') - paidAs(b, 'deposit back') - kept;
  return {
    days, hire, off: hire - net, net, delivery, late, damage, total, paid, held, kept,
    owed: Math.max(0, total - paid),
    over: Math.max(0, Math.floor(paid - total)),
    depositDue: b.status === 'booked' ? Math.max(0, b.deposit - held) : 0,
  };
}

export const isLate = (b) => b.status === 'out' && b.to < today();

const remember = (b, text) => {
  b.history.push({ at: now(), text });
  b.version += 1;
};

const customerOf = (b) => book.customers.find((c) => c.id === b.customerId);

export function summary(b) {
  const s = sums(b);
  const c = customerOf(b);
  return {
    id: b.id, from: b.from, to: b.to, status: isLate(b) ? 'late' : b.status, zone: b.delivery.zone,
    customerId: c.id, customer: c.name, phone: c.phone, account: c.account,
    lines: b.lines.map((l) => ({ name: l.name, qty: l.qty, back: l.back })),
    days: s.days, total: s.total, owed: s.owed, depositDue: s.depositDue,
  };
}

export function full(b) {
  return {
    booking: b, sums: sums(b), customer: customerOf(b), late: isLate(b), today: today(),
    texts: book.texts.filter((t) => t.bookingId === b.id),
    invoice: book.invoices.find((i) => i.bookingId === b.id)?.id || null,
  };
}

const lineFor = (item, l) => ({
  itemId: item.id, name: item.name, qty: l.qty, back: l.back || 0,
  day: item.day, week: item.week, deposit: item.deposit,
});

function checkDates(from, to) {
  if (!isDate(from) || !isDate(to)) throw new Refused(400, 'Choose the day it goes out and the day it comes back.');
  if (to < from) throw new Refused(400, 'It can’t come back before it goes out.');
  if (hireDays(from, to) > 90) throw new Refused(400, 'A hire can be 90 days at most.');
}

function checkLines(lines, from, to, except) {
  if (!Array.isArray(lines) || !lines.length) throw new Refused(400, 'Add at least one item.');
  const short = [];
  for (const l of lines) {
    const item = find('items', l.itemId, 'item');
    if (!Number.isInteger(l.qty) || l.qty < 1) throw new Refused(400, `Type how many of ${item.name}.`);
    const free = freeFor(item, from, to, except);
    if (l.qty - (l.back || 0) > free) short.push({ itemId: item.id, name: item.name, free });
  }
  if (short.length) {
    const said = short.map((s) => `${s.name}: ${s.free ? `only ${s.free} free` : 'none free'}`).join('. ');
    throw new Refused(409, `Not enough on these dates. ${said}. Choose fewer, other dates or another item.`, { short });
  }
}

function checkMoney(body) {
  if (!Number.isFinite(body.discount) || body.discount < 0 || body.discount > 100) throw new Refused(400, 'A discount is between 0 and 100 per cent.');
  if (!Number.isInteger(body.deposit) || body.deposit < 0) throw new Refused(400, 'Type the deposit in pounds, such as 50.');
}

function deliveryFor(wanted, before) {
  const zone = ZONES.find((z) => z.id === wanted?.zone)?.id;
  if (!zone) throw new Refused(400, 'Choose how it gets to the customer.');
  const address = clean(wanted.address, 300);
  if (zone !== 'collect' && !address) throw new Refused(400, 'Type the address to deliver to.');
  const same = before && before.zone === zone;
  return {
    zone, address: zone === 'collect' ? '' : address,
    charge: same ? before.charge : book.settings.delivery[zone] || 0,
    freeFrom: same ? before.freeFrom : book.settings.freeFrom,
  };
}

export function readCustomer(body) {
  const name = clean(body.name, 120);
  const phone = clean(body.phone, 30);
  if (!name) throw new Refused(400, 'Type the customer’s name.');
  if (phone.replace(/\D/g, '').length < 10) throw new Refused(400, 'Type a phone number with its area code.');
  return { name, phone, email: clean(body.email, 120), address: clean(body.address, 300), account: Boolean(body.account) };
}

export function newCustomer(body) {
  const read = readCustomer(body);
  const c = { id: `C${nextId('customer')}`, ...read, since: today(), version: 1 };
  book.customers.push(c);
  return c;
}

export function create(body) {
  checkDates(body.from, body.to);
  if (body.from < today()) throw new Refused(400, 'A new booking can’t start in the past.');
  checkLines(body.lines, body.from, body.to);
  checkMoney(body);
  const delivery = deliveryFor(body.delivery);
  let customer;
  if (body.newCustomer) {
    customer = newCustomer(body.newCustomer);
  } else {
    customer = find('customers', body.customerId, 'customer');
  }
  const b = {
    id: `B${nextId('booking')}`, customerId: customer.id, made: now(), from: body.from, to: body.to,
    lines: body.lines.map((l) => lineFor(find('items', l.itemId, 'item'), { qty: l.qty })),
    discount: body.discount, deposit: body.deposit, delivery, note: clean(body.note, 1000),
    status: 'booked', payments: [], charges: [], history: [], version: 0,
  };
  remember(b, 'Booking made');
  book.bookings.push(b);
  return b;
}

export function change(b, body) {
  if (b.status !== 'booked' && b.status !== 'out') throw new Refused(409, 'This booking is finished, so it can’t be changed.');
  sameVersion(b, body.version, 'booking');
  checkDates(body.from, body.to);
  if (b.status === 'booked' && body.from !== b.from && body.from < today()) {
    throw new Refused(400, 'It can’t go out on a day that has passed.');
  }
  checkLines(body.lines, body.from, body.to, b.id);
  checkMoney(body);
  const next = {
    ...b, ...body,
    lines: body.lines.map((l) => lineFor(find('items', l.itemId, 'item'), l)),
    delivery: deliveryFor(body.delivery, b.delivery),
    note: clean(body.note, 1000),
  };
  remember(next, 'Booking changed');
  Object.assign(b, next);
}

const pounds = (p) => `£${(p / 100).toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export function handOver(b) {
  if (b.status !== 'booked') throw new Refused(409, 'This booking has already gone out or was cancelled.');
  if (b.from > today()) throw new Refused(409, 'It goes out on a later day. Change the dates first to hand it over early.');
  const s = sums(b);
  if (!customerOf(b).account) {
    if (s.owed > 0) throw new Refused(409, `${pounds(s.owed)} of the hire is still to pay. Take the payment first.`);
    if (s.depositDue > 0) throw new Refused(409, `${pounds(s.depositDue)} of the deposit is still to pay. Take it first.`);
  }
  b.status = 'out';
  remember(b, b.delivery.zone === 'collect' ? 'Handed over' : 'Sent out for delivery');
}

const HOW = ['Card', 'Cash', 'Bank transfer'];

export function pay(b, body) {
  const s = sums(b);
  const kind = body.kind === 'deposit' ? 'deposit' : 'hire';
  const most = kind === 'deposit' ? s.depositDue : s.owed;
  if (!Number.isInteger(body.amount) || body.amount <= 0) throw new Refused(400, 'Type an amount above zero, such as 25.00.');
  if (body.amount > most) throw new Refused(400, `That is more than is owed. ${pounds(most)} is left to pay.`);
  b.payments.push({ at: now(), kind, amount: body.amount, how: HOW.includes(body.how) ? body.how : 'Card' });
}

export function giveBack(b) {
  const { over } = sums(b);
  if (!over) throw new Refused(409, 'There is nothing to give back on this booking.');
  b.payments.push({ at: now(), kind: 'refund', amount: over, how: 'Card' });
  remember(b, `${pounds(over)} given back`);
}

export function takeBack(b, body) {
  if (b.status !== 'out') throw new Refused(409, 'This booking is not out, so nothing can come back on it.');
  const on = body.on;
  if (!isDate(on) || on < b.from || on > today()) throw new Refused(400, 'Choose a day between the day it went out and today.');
  const rows = (body.lines || []).filter((r) => r.qty > 0);
  if (!rows.length) throw new Refused(400, 'Say how many of each item came back.');
  for (const r of rows) {
    const l = b.lines[r.line];
    if (!l || !Number.isInteger(r.qty) || r.qty > l.qty - l.back) {
      throw new Refused(409, 'Some of these are already marked as back. Open the booking again to see what is still out.');
    }
    if (!Number.isInteger(r.damage) || r.damage < 0) throw new Refused(400, `Type the damage charge for ${l.name} in pounds.`);
  }
  const days = lateDays(b.to, on);
  for (const r of rows) {
    const l = b.lines[r.line];
    if (days) {
      b.charges.push({
        kind: 'late', at: on, text: `${l.name}, ${days} ${days === 1 ? 'day' : 'days'} late`, amount: lateCharge(l, days),
      });
    }
    if (r.damage) {
      const why = clean(r.why, 200);
      b.charges.push({ kind: 'damage', at: on, text: why ? `${l.name}: ${why}` : `${l.name}, damaged`, amount: r.damage });
    }
    l.back += r.qty;
  }
  const count = add(rows, (r) => r.qty);
  if (b.lines.some((l) => l.back < l.qty)) {
    remember(b, `${count} ${count === 1 ? 'item' : 'items'} came back, the rest is still out`);
    return;
  }
  settle(b);
  b.status = 'returned';
  b.returned = on;
  remember(b, 'Everything is back');
}

// Charges come out of the deposit, and what is left of it goes back to the customer.
function settle(b) {
  const { held, late, damage } = sums(b);
  b.kept = Math.min(held, late + damage);
  const back = held - b.kept;
  if (back > 0) b.payments.push({ at: now(), kind: 'deposit back', amount: back, how: 'Card' });
}

export function cancelTerms(b) {
  const share = cancelShare(daysFrom(today(), b.from));
  const { net, paid, held } = sums(b);
  const fee = Math.round((net * share) / 100);
  return { share, fee, back: Math.max(0, paid - fee), owes: Math.max(0, fee - paid), deposit: held };
}

export function cancel(b, why) {
  if (b.status !== 'booked') throw new Refused(409, 'Only a booking that has not gone out can be cancelled.');
  const terms = cancelTerms(b);
  if (terms.back) b.payments.push({ at: now(), kind: 'refund', amount: terms.back, how: 'Card' });
  if (terms.deposit) b.payments.push({ at: now(), kind: 'deposit back', amount: terms.deposit, how: 'Card' });
  b.status = 'cancelled';
  b.cancelled = { on: today(), fee: terms.fee, why: clean(why, 200) };
  remember(b, 'Booking cancelled');
}
