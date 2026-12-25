import { addDays, eachDay } from '../public/js/rules.js';
import { book, today } from './store.js';

const HOLDS = new Set(['booked', 'out']);

const usedOn = (itemId, day, except) =>
  book.bookings.reduce((sum, b) => {
    if (b.id === except || !HOLDS.has(b.status) || day < b.from || day > b.to) return sum;
    return sum + b.lines.reduce((s, l) => (l.itemId === itemId ? s + l.qty - l.back : s), 0);
  }, 0);

// The fewest that are free on any one day of the hire.
export function freeFor(item, from, to, except) {
  let least = item.stock;
  for (const day of eachDay(from, to)) least = Math.min(least, item.stock - usedOn(item.id, day, except));
  return Math.max(0, least);
}

// How many are out of the shop at this moment.
export const outNow = (itemId) =>
  book.bookings.reduce((sum, b) => {
    if (b.status !== 'out') return sum;
    return sum + b.lines.reduce((s, l) => (l.itemId === itemId ? s + l.qty - l.back : s), 0);
  }, 0);

// The busiest day still to come, for when the stock is made smaller.
export function mostPromised(itemId) {
  let top = { qty: outNow(itemId), day: today() };
  for (const day of eachDay(today(), addDays(today(), 180))) {
    const qty = usedOn(itemId, day);
    if (qty > top.qty) top = { qty, day };
  }
  return top;
}
