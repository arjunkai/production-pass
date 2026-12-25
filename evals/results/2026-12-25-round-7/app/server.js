import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { addDays, isDate } from './public/js/rules.js';
import * as bookings from './lib/bookings.js';
import * as invoices from './lib/invoices.js';
import * as texts from './lib/texts.js';
import { report } from './lib/reports.js';
import { freeFor, mostPromised, outNow } from './lib/stock.js';
import { Refused, book, clean, find, nextId, sameVersion, save, saves, today } from './lib/store.js';

const PORT = Number(process.env.PORT || 5501);
const PUBLIC = path.join(path.dirname(fileURLToPath(import.meta.url)), 'public');
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml',
};

const booking = (id) => find('bookings', id, 'booking');

// Runs a change to one booking, saves the book and answers with the booking as it is now.
const act = (id, change) => {
  const b = booking(id);
  change(b);
  save();
  return bookings.full(b);
};

function itemView(item) {
  const out = outNow(item.id);
  return { ...item, out, inShop: Math.max(0, item.stock - out) };
}

function readItem(body) {
  const name = clean(body.name, 80);
  if (!name) throw new Refused(400, 'Type a name for the item.');
  for (const [key, what] of [['day', 'the price for a day'], ['week', 'the price for a week'], ['deposit', 'the deposit'], ['replace', 'what it costs to replace']]) {
    if (!Number.isInteger(body[key]) || body[key] < 0) throw new Refused(400, `Type ${what} in pounds, such as 12.50.`);
  }
  if (!body.day || !body.week) throw new Refused(400, 'The prices for a day and a week must be above zero.');
  if (!Number.isInteger(body.stock) || body.stock < 0 || body.stock > 9999) throw new Refused(400, 'Type how many the shop has, as a whole number.');
  return {
    name, kind: ['Tools', 'Garden', 'Party'].includes(body.kind) ? body.kind : 'Tools',
    stock: body.stock, day: body.day, week: body.week, deposit: body.deposit, replace: body.replace, active: body.active !== false,
  };
}

function customerView(c) {
  const own = book.bookings.filter((b) => b.customerId === c.id).map(bookings.summary);
  return { ...c, bookings: own.length, owed: own.reduce((sum, b) => sum + b.owed, 0) };
}

const boot = () => ({
  today: today(), practice: Boolean(book.settings.practiceDay), shop: book.settings.shop, vatRate: book.settings.vatRate,
  delivery: book.settings.delivery, freeFrom: book.settings.freeFrom, waiting: texts.waiting().length, saves: saves.count,
});

function todayPage() {
  const day = today();
  const tomorrow = addDays(day, 1);
  const rows = (test) => book.bookings.filter(test)
    .map((b) => ({ ...bookings.summary(b), address: b.delivery.address, reminder: texts.reminderOf(b) }));
  return {
    today: day,
    goingOut: rows((b) => b.status === 'booked' && b.from <= day),
    comingBack: rows((b) => b.status === 'out' && b.to === day),
    late: rows((b) => bookings.isLate(b)),
    tomorrowOut: rows((b) => b.status === 'booked' && b.from === tomorrow),
    tomorrowBack: rows((b) => b.status === 'out' && b.to === tomorrow),
  };
}

function changeSettings(body) {
  const s = book.settings;
  if (body.shop) {
    const shop = Object.fromEntries(['name', 'address', 'phone', 'email', 'vatNumber'].map((k) => [k, clean(body.shop[k], 200)]));
    if (!shop.name || !shop.phone) throw new Refused(400, 'The shop needs a name and a phone number.');
    s.shop = shop;
  }
  if ('vatRate' in body) {
    if (!Number.isFinite(body.vatRate) || body.vatRate < 0 || body.vatRate > 50) throw new Refused(400, 'Type the VAT rate as a number between 0 and 50.');
    s.vatRate = body.vatRate;
  }
  if (body.delivery) {
    const all = [body.delivery.near, body.delivery.mid, body.delivery.far, body.freeFrom];
    if (all.some((n) => !Number.isInteger(n) || n < 0)) throw new Refused(400, 'Type each price in pounds, such as 18.');
    s.delivery = { near: body.delivery.near, mid: body.delivery.mid, far: body.delivery.far };
    s.freeFrom = body.freeFrom;
  }
  if ('textService' in body) {
    if (!/^https?:\/\/\S+$/.test(body.textService)) throw new Refused(400, 'The address starts with http:// or https://.');
    s.textService = body.textService;
  }
  if ('practiceDay' in body) {
    if (body.practiceDay !== null && !isDate(body.practiceDay)) throw new Refused(400, 'Choose a day.');
    s.practiceDay = body.practiceDay;
  }
}

const routes = [
  ['GET', '/api/boot', () => boot()],
  ['GET', '/api/today', () => todayPage()],

  // The things for hire. ?all=1 adds the ones the shop has stopped hiring out.
  ['GET', '/api/items', ({ query }) => book.items.filter((i) => i.active || query.all).map(itemView)],
  ['POST', '/api/items', ({ body }) => {
    const item = { id: `I${nextId('item')}`, icon: 'box', ...readItem(body), version: 1 };
    book.items.push(item);
    save();
    return itemView(item);
  }],
  ['PUT', '/api/items/:id', ({ id, body }) => {
    const item = find('items', id, 'item');
    sameVersion(item, body.version, 'item');
    const next = readItem(body);
    const top = mostPromised(id);
    if (next.stock < top.qty) throw new Refused(409, `${top.qty} are promised on ${top.day.split('-').reverse().join('/')}, so the stock can’t be less than that.`);
    Object.assign(item, next, { version: item.version + 1 });
    save();
    return itemView(item);
  }],
  ['GET', '/api/free', ({ query }) => {
    const { from, to, except } = query;
    if (!isDate(from) || !isDate(to) || to < from || addDays(from, 90) < to) return {};
    return Object.fromEntries(book.items.map((i) => [i.id, freeFor(i, from, to, except)]));
  }],

  ['GET', '/api/customers', () => book.customers.map(customerView)],
  ['POST', '/api/customers', ({ body }) => {
    const c = bookings.newCustomer(body);
    save();
    return customerView(c);
  }],
  ['GET', '/api/customers/:id', ({ id }) => {
    const c = find('customers', id, 'customer');
    return { customer: customerView(c), bookings: book.bookings.filter((b) => b.customerId === id).map(bookings.summary) };
  }],
  ['PUT', '/api/customers/:id', ({ id, body }) => {
    const c = find('customers', id, 'customer');
    sameVersion(c, body.version, 'customer');
    Object.assign(c, bookings.readCustomer(body), { version: c.version + 1 });
    save();
    return customerView(c);
  }],

  ['GET', '/api/bookings', () => book.bookings.map(bookings.summary)],
  ['POST', '/api/bookings', ({ body }) => {
    const b = bookings.create(body);
    save();
    return bookings.full(b);
  }],
  ['GET', '/api/bookings/:id', ({ id }) => {
    const b = booking(id);
    return { ...bookings.full(b), reminder: texts.reminderOf(b), terms: b.status === 'booked' ? bookings.cancelTerms(b) : null };
  }],
  ['PUT', '/api/bookings/:id', ({ id, body }) => act(id, (b) => bookings.change(b, body))],
  ['POST', '/api/bookings/:id/out', ({ id }) => act(id, bookings.handOver)],
  ['POST', '/api/bookings/:id/payments', ({ id, body }) => act(id, (b) => bookings.pay(b, body))],
  ['POST', '/api/bookings/:id/refund', ({ id }) => act(id, bookings.giveBack)],
  ['POST', '/api/bookings/:id/back', ({ id, body }) => act(id, (b) => bookings.takeBack(b, body))],
  ['POST', '/api/bookings/:id/cancel', ({ id, body }) => act(id, (b) => bookings.cancel(b, body.why))],
  ['POST', '/api/bookings/:id/invoice', ({ id }) => {
    const invoice = invoices.issue(booking(id));
    save();
    return invoice;
  }],
  ['POST', '/api/bookings/:id/text', ({ id }) => texts.remind(booking(id))],

  ['GET', '/api/invoices', () => book.invoices.map(invoices.withState)],
  ['GET', '/api/invoices/:id', ({ id }) => ({
    invoice: invoices.withState(find('invoices', id, 'invoice')), vatRate: book.settings.vatRate,
  })],

  ['GET', '/api/reports', ({ query }) => report(query.from, query.to)],

  ['GET', '/api/settings', () => book.settings],
  ['PUT', '/api/settings', ({ body }) => {
    changeSettings(body);
    save();
    return book.settings;
  }],

  ['POST', '/api/texts/try', async () => {
    await texts.tryAgain();
    return { waiting: texts.waiting().length };
  }],
  ['POST', '/api/texts/check', async ({ body }) => ({ ok: await texts.check(clean(body.address)) })],
].map(([method, pattern, run]) => ({ method, run, parts: pattern.split('/') }));

function match(method, pathname) {
  const parts = pathname.split('/');
  for (const r of routes) {
    if (r.method !== method || r.parts.length !== parts.length) continue;
    if (r.parts.every((p, i) => p === ':id' || p === parts[i])) {
      const at = r.parts.indexOf(':id');
      return { run: r.run, id: at < 0 ? null : decodeURIComponent(parts[at]) };
    }
  }
  return null;
}

async function readBody(req) {
  let text = '';
  for await (const part of req) {
    text += part;
    if (text.length > 500000) throw new Refused(413, 'That is too much to save at once.');
  }
  if (!text) return {};
  try {
    return JSON.parse(text);
  } catch {
    throw new Refused(400, 'The book couldn’t read what was sent.');
  }
}

function sendFile(pathname, res) {
  const file = path.join(PUBLIC, pathname === '/' ? 'index.html' : path.normalize(pathname));
  if (!file.startsWith(PUBLIC) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
    res.writeHead(404, { 'content-type': 'text/plain' });
    return res.end('Not here');
  }
  res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-cache' });
  return fs.createReadStream(file).pipe(res);
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (!url.pathname.startsWith('/api/')) return sendFile(url.pathname, res);
  const answer = (status, value) => {
    res.writeHead(status, { 'content-type': 'application/json', 'cache-control': 'no-store' });
    res.end(JSON.stringify(value));
  };
  try {
    const found = match(req.method, url.pathname);
    if (!found) throw new Refused(404, 'The book has no such page.');
    const body = req.method === 'GET' ? {} : await readBody(req);
    return answer(200, await found.run({ id: found.id, body, query: Object.fromEntries(url.searchParams) }));
  } catch (err) {
    if (err instanceof Refused) return answer(err.status, { error: err.message, ...err.more });
    console.error(err);
    return answer(500, { error: 'Something went wrong in the book. Nothing was saved. Try again.' });
  }
});

server.listen(PORT, () => {
  console.log(`Hire book on http://localhost:${PORT}`);
  texts.startTrying();
});
