// The shop's rules for days and prices. The server and the pages both use this file.
// Dates are "YYYY-MM-DD" strings. Money is whole pence.

const DAY = 86400000;

const stamp = (iso) => Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10));

export const isDate = (text) =>
  /^\d{4}-\d{2}-\d{2}$/.test(text || '') && new Date(stamp(text)).toISOString().slice(0, 10) === text;

export const addDays = (iso, n) => new Date(stamp(iso) + n * DAY).toISOString().slice(0, 10);

export const daysFrom = (a, b) => Math.round((stamp(b) - stamp(a)) / DAY);

// The day it goes out and the day it comes back both count.
export const hireDays = (from, to) => daysFrom(from, to) + 1;

export function eachDay(from, to) {
  const days = [];
  for (let d = from; d <= to; d = addDays(d, 1)) days.push(d);
  return days;
}

export function hirePrice(day, week, days) {
  if (days < 7) return Math.min(days * day, week);
  const weeks = Math.floor(days / 7);
  return weeks * week + (days % 7) * day;
}

export const deliveryPrice = (charge, hire, freeFrom) => (hire >= freeFrom ? 0 : charge);

export const lateDays = (due, back) => Math.max(0, daysFrom(due, back));

export const lateCharge = (line, days) => days * line.day * line.qty;

// How much of the hire is kept when a booking is cancelled, in per cent.
export function cancelShare(daysBefore) {
  if (daysBefore > 3) return 0;
  return daysBefore > 0 ? 50 : 100;
}

// Prices include VAT, so the VAT is a part of the amount and not added to it.
export const vatIn = (amount, rate) => Math.round((amount * rate) / (100 + rate));

export const ZONES = [
  { id: 'collect', name: 'Customer collects' },
  { id: 'near', name: 'Delivered in town' },
  { id: 'mid', name: 'Delivered up to 10 miles' },
  { id: 'far', name: 'Delivered up to 20 miles' },
];

export const zoneName = (id) => ZONES.find((z) => z.id === id)?.name || '';
