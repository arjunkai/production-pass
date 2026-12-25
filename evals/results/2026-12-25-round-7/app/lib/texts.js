import { addDays } from '../public/js/rules.js';
import { Refused, book, find, now, nextId, save, today } from './store.js';

const PATIENCE = 4000;
const EVERY = 30000;

const nice = (iso) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });

function wording(b, kind) {
  const { shop } = book.settings;
  const first = b.lines[0];
  const rest = b.lines.length - 1;
  const what = `${first.name}${first.qty > 1 ? ` x${first.qty}` : ''}${rest ? ` and ${rest} more` : ''}`;
  if (kind === 'out') {
    const how = b.delivery.zone === 'collect' ? 'is ready to collect' : 'will be delivered';
    return `${shop.name}: your hire ${b.id} (${what}) ${how} on ${nice(b.from)}. Questions? ${shop.phone}`;
  }
  const late = b.to < today() ? 'was due back' : 'is due back';
  return `${shop.name}: your hire ${b.id} (${what}) ${late} on ${nice(b.to)}. Questions? ${shop.phone}`;
}

export function kindFor(b) {
  if (b.status === 'booked' && b.from <= addDays(today(), 1)) return 'out';
  if (b.status === 'out' && b.to <= addDays(today(), 1)) return 'back';
  return null;
}

export const reminderOf = (b) => {
  const kind = kindFor(b);
  if (!kind) return null;
  const last = book.texts.filter((t) => t.bookingId === b.id && t.kind === kind && (t.day === today() || t.state === 'waiting')).at(-1);
  return { kind, state: last?.state || 'none', at: last?.at || null };
};

export const waiting = () => book.texts.filter((t) => t.state === 'waiting');

async function send(t) {
  const b = find('bookings', t.bookingId, 'booking');
  t.to = find('customers', b.customerId, 'customer').phone;
  t.tries += 1;
  try {
    const res = await fetch(`${book.settings.textService.replace(/\/+$/, '')}/send`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ to: t.to, text: t.text, ref: `${t.id}-${t.tries}` }),
      signal: AbortSignal.timeout(PATIENCE),
    });
    if (!res.ok) throw new Error(`answered ${res.status}`);
    t.state = 'sent';
    t.at = now();
  } catch {
    t.state = 'waiting';
  }
  save();
}

export async function remind(b) {
  const kind = kindFor(b);
  if (!kind) throw new Refused(409, 'A reminder can go out from the day before.');
  if (reminderOf(b).state !== 'none') throw new Refused(409, 'Today’s reminder for this booking is already on its way or sent.');
  const t = {
    id: `T${nextId('text')}`, bookingId: b.id, kind, day: today(), to: '',
    text: wording(b, kind), state: 'waiting', tries: 0, at: now(),
  };
  book.texts.push(t);
  busy.add(t);
  await send(t).finally(() => busy.delete(t));
  return t;
}

const busy = new Set();

export async function tryAgain() {
  for (const t of waiting()) {
    if (busy.has(t)) continue;
    busy.add(t);
    await send(t).finally(() => busy.delete(t));
  }
}

export function startTrying() {
  setInterval(tryAgain, EVERY).unref();
}

export async function check(address) {
  try {
    const res = await fetch(`${address.replace(/\/+$/, '')}/health`, { signal: AbortSignal.timeout(PATIENCE) });
    return res.ok;
  } catch {
    return false;
  }
}
