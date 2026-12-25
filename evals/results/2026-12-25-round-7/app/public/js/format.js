const POUNDS = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' });

export const money = (pence) => POUNDS.format(pence / 100 || 0);

// For a box that somebody types in: 12.50, with no pound sign.
export const typed = (pence) => (pence / 100).toFixed(2);

// Reads what somebody typed as pounds, and gives pence. NaN when it isn't an amount.
export const pence = (text) => Math.round(parseFloat(String(text).replace('£', '')) * 100);

const at = (iso) => new Date(`${iso.slice(0, 10)}T12:00:00Z`);
const say = (iso, how) => at(iso).toLocaleDateString('en-GB', { ...how, timeZone: 'UTC' }).replace(',', '');

export const day = (iso) => say(iso, { weekday: 'short', day: 'numeric', month: 'short' });
export const shortDay = (iso) => say(iso, { day: 'numeric', month: 'short' });
export const longDay = (iso) => say(iso, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
export const dated = (iso) => say(iso, { day: 'numeric', month: 'short', year: 'numeric' });
export const moment = (iso) => `${day(iso)}, ${iso.slice(11, 16)}`;

export const range = (from, to) => (from === to ? day(from) : `${day(from)} to ${day(to)}`);

export const count = (n, one, many = `${one}s`) => `${n.toLocaleString('en-GB')} ${n === 1 ? one : many}`;

export function itemsLine(lines) {
  return lines.map((l) => (l.qty > 1 ? `${l.name} × ${l.qty}` : l.name)).join(', ');
}
