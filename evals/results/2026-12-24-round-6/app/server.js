'use strict';

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const PORT = Number(process.env.PORT) || 3000;
const BOOK_FILE = path.join(__dirname, 'data.json');
const PUBLIC = path.join(__dirname, 'public');

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const STATUSES = ['new', 'baking', 'ready', 'collected'];
const PAGES = {
  '/': 'stock.html',
  '/orders': 'orders.html',
  '/new-order': 'order.html',
  '/order': 'order.html',
  '/reports': 'reports.html',
  '/settings': 'settings.html',
};
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
};

class Refusal extends Error {
  constructor(message, field, status = 400) {
    super(message);
    this.field = field;
    this.status = status;
  }
}

/* ---------- The book on disk ---------- */

function readBook() {
  return JSON.parse(fs.readFileSync(BOOK_FILE, 'utf8'));
}

function writeBook(book) {
  const temporary = `${BOOK_FILE}.tmp`;
  fs.writeFileSync(temporary, JSON.stringify(book, null, 2));
  fs.renameSync(temporary, BOOK_FILE);
}

/* ---------- Dates, kept as plain text in the shop's own time ---------- */

const two = (n) => String(n).padStart(2, '0');
const dateText = (d) => `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
const timeText = (d) => `${two(d.getHours())}:${two(d.getMinutes())}`;

function toDate(text) {
  const [year, month, day] = text.split('-').map(Number);
  return new Date(year, month - 1, day);
}

function daysFromToday(count) {
  const d = new Date();
  return dateText(new Date(d.getFullYear(), d.getMonth(), d.getDate() + count));
}

function isDate(text) {
  return /^\d{4}-\d{2}-\d{2}$/.test(text) && dateText(toDate(text)) === text;
}

const isTime = (text) => /^([01]\d|2[0-3]):[0-5]\d$/.test(text);

function longDate(text) {
  return toDate(text).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
}

/* ---------- Reading what was sent ---------- */

const words = (value, longest) => String(value ?? '').trim().slice(0, longest);

function whole(value, least, most, message, field) {
  if (!Number.isInteger(value) || value < least || value > most) throw new Refusal(message, field);
  return value;
}

/* ---------- Orders ---------- */

function sums(order) {
  const goods = order.lines.reduce((sum, line) => sum + line.qty * line.price, 0);
  const discountAmount = Math.round((goods * order.discount) / 100);
  const total = goods - discountAmount + order.deliveryCharge;
  return { goods, discountAmount, total, balance: order.paid ? 0 : total - order.deposit };
}

function tally(lines) {
  const counts = new Map();
  for (const line of lines) counts.set(line.productId, (counts.get(line.productId) || 0) + line.qty);
  return counts;
}

function findOrder(book, id) {
  const order = book.orders.find((o) => o.id === id);
  if (!order) throw new Refusal(`Order ${id} is not in the book.`, null, 404);
  return order;
}

function findProduct(book, id) {
  const product = book.products.find((p) => p.id === id);
  if (!product) throw new Refusal('That product is not in the book.', null, 404);
  return product;
}

function checkDue(date, time, settings, order) {
  if (!isDate(date)) throw new Refusal('Choose a date.', 'date');
  if (!isTime(time)) throw new Refusal('Choose a time.', 'time');
  const [oldDate, oldTime] = order ? order.due.split('T') : [];

  if (date !== oldDate) {
    const earliest = daysFromToday(settings.noticeDays);
    if (date < earliest) throw new Refusal(`The earliest date you can take is ${longDate(earliest)}.`, 'date');
    if (date > daysFromToday(365)) throw new Refusal('Choose a date within the next year.', 'date');
    const day = toDate(date).getDay();
    if (settings.closedDays.includes(day)) {
      throw new Refusal(`The bakery is closed on ${DAYS[day]}s. Choose another day.`, 'date');
    }
  }
  if (time !== oldTime && (time < settings.opens || time > settings.closes)) {
    throw new Refusal(`Choose a time between ${settings.opens} and ${settings.closes}.`, 'time');
  }
  return `${date}T${time}`;
}

function checkDetails(body, settings, order) {
  const customer = words(body.customer, 80);
  if (!customer) throw new Refusal('Enter the customer’s name.', 'customer');

  const phone = words(body.phone, 30);
  const digits = phone.replace(/\D/g, '').length;
  if (!/^[+\d][\d\s()-]*$/.test(phone) || digits < 10 || digits > 15) {
    throw new Refusal('Enter a phone number with at least 10 digits.', 'phone');
  }

  const method = body.method === 'delivery' ? 'delivery' : 'collection';
  const address = method === 'delivery' ? words(body.address, 200) : '';
  if (method === 'delivery' && !address) throw new Refusal('Enter the delivery address.', 'address');

  let deliveryCharge = 0;
  if (method === 'delivery') {
    deliveryCharge = order && order.method === 'delivery' ? order.deliveryCharge : settings.deliveryCharge;
  }

  return {
    customer,
    phone,
    method,
    address,
    deliveryCharge,
    due: checkDue(words(body.date, 10), words(body.time, 5), settings, order),
    discount: whole(body.discount, 0, 100, 'The discount must be a whole number from 0 to 100.', 'discount'),
    deposit: whole(body.deposit, 0, 10000000, 'Enter the deposit as an amount, such as 20.00.', 'deposit'),
    notes: words(body.notes, 1000),
  };
}

function checkLines(sent, book, held) {
  if (!Array.isArray(sent) || !sent.length) throw new Refusal('Add at least one item.', 'lines');
  return sent.map((line) => {
    const product = findProduct(book, line.productId);
    const qty = whole(line.qty, 1, 5000, `Enter how many of ${product.name}, from 1 to 5,000.`, 'lines');
    const already = held.get(product.id) || 0;
    const free = product.stock + already;
    if (qty > already && qty > free) {
      throw new Refusal(
        `There are only ${Math.max(0, free).toLocaleString('en-GB')} of ${product.name} free. Lower the number, or add a batch on the Stock page first.`,
        'lines',
      );
    }
    return { productId: product.id, qty, price: product.price, cost: product.cost };
  });
}

function checkDeposit(order) {
  if (order.deposit > sums(order).total) {
    throw new Refusal('The deposit is more than the order comes to.', 'deposit');
  }
}

function addOrder(book, body) {
  const details = checkDetails(body, book.settings);
  const lines = checkLines(body.lines, book, new Map());
  const now = new Date();
  const order = {
    id: book.nextOrder,
    ...details,
    lines,
    paid: false,
    status: 'new',
    taken: `${dateText(now)}T${timeText(now)}`,
    version: 1,
  };
  checkDeposit(order);
  for (const [id, qty] of tally(lines)) findProduct(book, id).stock -= qty;
  book.nextOrder += 1;
  book.orders.push(order);
  return order;
}

function changeOrder(book, id, body) {
  const order = findOrder(book, id);
  if (order.status === 'cancelled') throw new Refusal('This order was cancelled, so it can’t be changed.', null, 409);
  if (body.version !== order.version) {
    throw new Refusal(
      'Somebody else changed this order while you had it open. Your changes have not been saved. Open the order again to see theirs.',
      null,
      409,
    );
  }

  const settled = order.status === 'collected';
  const details = checkDetails(settled ? { ...body, discount: order.discount } : body, book.settings, order);
  const held = tally(order.lines);
  const lines = checkLines(settled ? order.lines : body.lines, book, held);
  if (!STATUSES.includes(body.status)) throw new Refusal('Choose a status.', 'status');

  const changed = { ...order, ...details, lines, status: body.status, paid: body.paid === true, version: order.version + 1 };
  checkDeposit(changed);

  for (const [productId, qty] of tally(lines)) {
    findProduct(book, productId).stock -= qty - (held.get(productId) || 0);
  }
  Object.assign(order, changed);
  return order;
}

function putBack(book, order) {
  if (order.status === 'collected' || order.status === 'cancelled') return;
  for (const [id, qty] of tally(order.lines)) findProduct(book, id).stock += qty;
}

function cancelOrder(book, id) {
  const order = findOrder(book, id);
  if (order.status === 'collected') throw new Refusal('This order has been collected, so it can’t be cancelled.', null, 409);
  if (order.status === 'cancelled') throw new Refusal('This order is already cancelled.', null, 409);
  putBack(book, order);
  order.status = 'cancelled';
  order.version += 1;
  return order;
}

function payOrder(book, id) {
  const order = findOrder(book, id);
  if (order.status === 'cancelled') throw new Refusal('This order was cancelled, so there is nothing to pay.', null, 409);
  order.paid = true;
  return order;
}

function deleteOrder(book, id) {
  const order = findOrder(book, id);
  putBack(book, order);
  book.orders = book.orders.filter((o) => o !== order);
  return { id };
}

function orderRow(order) {
  const { total, balance } = sums(order);
  const { id, customer, phone, method, due, status, paid } = order;
  return { id, customer, phone, method, due, status, paid, total, balance };
}

/* ---------- Products ---------- */

function checkProduct(book, body, self) {
  const name = words(body.name, 60);
  if (!name) throw new Refusal('Enter a name.', 'name');
  if (book.products.some((p) => p !== self && p.name.toLowerCase() === name.toLowerCase())) {
    throw new Refusal(`There is already a product called ${name}.`, 'name');
  }
  const category = words(body.category, 30);
  if (!category) throw new Refusal('Choose a category.', 'category');
  return {
    name,
    category,
    price: whole(body.price, 1, 1000000, 'Enter the price as an amount, such as 4.20.', 'price'),
    cost: whole(body.cost, 0, 1000000, 'Enter the ingredient cost as an amount, such as 1.35.', 'cost'),
    low: whole(body.low, 0, 100000, 'Enter the low level as a whole number.', 'low'),
  };
}

function addProduct(book, body) {
  const id = Math.max(0, ...book.products.map((p) => p.id)) + 1;
  const product = { id, ...checkProduct(book, body), stock: 0 };
  book.products.push(product);
  return product;
}

function changeProduct(book, id, body) {
  const product = findProduct(book, id);
  return Object.assign(product, checkProduct(book, body, product));
}

function addBatch(book, id, body) {
  const product = findProduct(book, id);
  product.stock += whole(body.qty, 1, 100000, 'Enter how many were baked, as a whole number.', 'qty');
  return product;
}

function countStock(book, id, body) {
  const product = findProduct(book, id);
  product.stock = whole(body.count, 0, 100000, 'Enter the count as a whole number.', 'count');
  return product;
}

/* ---------- Reports ---------- */

function report(book, from, to) {
  if (!isDate(from) || !isDate(to)) throw new Refusal('Choose both dates.', 'from');
  if (from > to) throw new Refusal('The first day must be before the last day.', 'from');

  const inPeriod = book.orders.filter((o) => o.due >= from && o.due <= to);
  const sold = inPeriod.filter((o) => o.status !== 'cancelled');

  const figures = { orders: sold.length, sales: 0, delivery: 0, discounts: 0, cost: 0, owed: 0 };
  const byProduct = new Map();
  for (const order of sold) {
    const { total, discountAmount, balance } = sums(order);
    figures.sales += total;
    figures.delivery += order.deliveryCharge;
    figures.discounts += discountAmount;
    figures.owed += balance;
    for (const line of order.lines) {
      const row = byProduct.get(line.productId) || { qty: 0, value: 0 };
      row.qty += line.qty;
      row.value += line.qty * line.price;
      byProduct.set(line.productId, row);
      figures.cost += line.qty * line.cost;
    }
  }

  figures.average = inPeriod.length ? Math.round(figures.sales / inPeriod.length) : 0;
  figures.profit = figures.sales - figures.delivery - figures.cost;

  const products = [...byProduct]
    .map(([id, row]) => ({ name: findProduct(book, id).name, ...row }))
    .sort((a, b) => b.value - a.value);
  return { from, to, ...figures, products };
}

/* ---------- Settings and backups ---------- */

function changeSettings(book, body) {
  const name = words(body.name, 60);
  if (!name) throw new Refusal('Enter the bakery’s name.', 'name');
  if (!isTime(body.opens) || !isTime(body.closes) || body.opens >= body.closes) {
    throw new Refusal('Closing time must be later than opening time.', 'closes');
  }
  const { closedDays } = body;
  if (!Array.isArray(closedDays) || !closedDays.every((day) => DAYS[day]) || closedDays.length > 6) {
    throw new Refusal('Leave at least one day open.', 'closedDays');
  }
  book.settings = {
    name,
    opens: body.opens,
    closes: body.closes,
    closedDays,
    noticeDays: whole(body.noticeDays, 0, 60, 'Notice must be a whole number of days, from 0 to 60.', 'noticeDays'),
    deliveryCharge: whole(body.deliveryCharge, 0, 10000, 'Enter the delivery charge as an amount, such as 4.50.', 'deliveryCharge'),
  };
  return book.settings;
}

function backup(book) {
  return {
    kind: 'bakery-book-backup',
    made: daysFromToday(0),
    settings: book.settings,
    products: book.products,
    nextOrder: book.nextOrder,
    orders: book.orders.map((o) => ({
      id: o.id,
      customer: o.customer,
      phone: o.phone,
      method: o.method,
      address: o.address,
      due: o.due,
      lines: o.lines,
      discount: o.discount,
      deliveryCharge: o.deliveryCharge,
      deposit: o.deposit,
      paid: o.paid,
      status: o.status,
      taken: o.taken,
      version: o.version,
    })),
  };
}

function restore(book, body) {
  const wrong = () => new Refusal('This file is not a complete backup from this book. Nothing has been changed.', 'file');
  if (!body || body.kind !== 'bakery-book-backup' || !body.settings) throw wrong();
  if (!Array.isArray(body.products) || !Array.isArray(body.orders) || !Number.isInteger(body.nextOrder)) throw wrong();
  const ids = new Set(body.products.map((p) => p.id));
  const sound = body.orders.every(
    (o) => Number.isInteger(o.id) && o.customer && o.due && Array.isArray(o.lines) && o.lines.every((l) => ids.has(l.productId)),
  );
  if (!sound) throw wrong();

  book.settings = body.settings;
  book.products = body.products;
  book.nextOrder = body.nextOrder;
  book.orders = body.orders.map((o) => ({ notes: '', ...o }));
  return { orders: book.orders.length, products: book.products.length };
}

/* ---------- Requests ---------- */

function answer(method, parts, query, body) {
  const book = readBook();
  const [area, idText, action] = parts;
  const id = Number(idText);
  const saved = (result) => {
    writeBook(book);
    return result;
  };
  const route = [method, area, idText && ':id', action].filter(Boolean).join(' ');

  switch (route) {
    case 'GET settings': return book.settings;
    case 'PUT settings': return saved(changeSettings(book, body));

    case 'GET products': return book.products;
    case 'POST products': return saved(addProduct(book, body));
    case 'PUT products :id': return saved(changeProduct(book, id, body));
    case 'POST products :id batch': return saved(addBatch(book, id, body));
    case 'POST products :id count': return saved(countStock(book, id, body));

    case 'GET orders': return book.orders.map(orderRow);
    case 'POST orders': return saved(orderRow(addOrder(book, body)));
    case 'GET orders :id': return findOrder(book, id);
    case 'PUT orders :id': return saved(orderRow(changeOrder(book, id, body)));
    case 'DELETE orders :id': return saved(deleteOrder(book, id));
    case 'POST orders :id cancel': return saved(orderRow(cancelOrder(book, id)));
    case 'POST orders :id paid': return saved(orderRow(payOrder(book, id)));

    case 'GET reports': return report(book, query.get('from') || '', query.get('to') || '');
    case 'GET backup': return backup(book);
    case 'POST restore': return saved(restore(book, body));
    default: throw new Refusal('There is nothing at that address.', null, 404);
  }
}

function readBody(request) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    request.on('data', (chunk) => {
      size += chunk.length;
      if (size <= 5000000) chunks.push(chunk);
    });
    request.on('end', () => {
      if (size > 5000000) return reject(new Refusal('That is too large to read.', null, 413));
      if (!size) return resolve({});
      try {
        const body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
        resolve(body && typeof body === 'object' ? body : {});
      } catch {
        reject(new Refusal('That could not be read.'));
      }
    });
    request.on('error', reject);
  });
}

function sendJson(response, status, value) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  response.end(JSON.stringify(value));
}

function sendFile(response, pathname) {
  const file = path.join(PUBLIC, PAGES[pathname] || pathname);
  const known = file.startsWith(PUBLIC + path.sep) && fs.existsSync(file) && fs.statSync(file).isFile();
  if (!known) {
    response.writeHead(404, { 'Content-Type': TYPES['.html'] });
    response.end(fs.readFileSync(path.join(PUBLIC, 'missing.html')));
    return;
  }
  response.writeHead(200, {
    'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream',
    'Cache-Control': 'no-cache',
  });
  response.end(fs.readFileSync(file));
}

const server = http.createServer(async (request, response) => {
  try {
    const url = new URL(request.url, 'http://localhost');
    const pathname = decodeURIComponent(url.pathname);
    if (!pathname.startsWith('/api/')) return sendFile(response, pathname);
    const body = await readBody(request);
    const parts = pathname.slice(5).split('/').filter(Boolean);
    sendJson(response, 200, answer(request.method, parts, url.searchParams, body));
  } catch (error) {
    if (error instanceof Refusal) {
      return sendJson(response, error.status, { error: error.message, field: error.field });
    }
    console.error(error);
    sendJson(response, 500, { error: 'The book could not be read or written. Nothing has been saved.' });
  }
});

server.listen(PORT, () => console.log(`The bakery book is open at http://localhost:${PORT}`));
