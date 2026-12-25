import {
  $, $$, el, api, amount, ask, count, DAYS, dayAndTime, money, notice, noticeOnNextPage, shortDate, showName, STATUS, toPence, toWhole,
} from '/common.js';

const DRAFT = 'new-order';
const id = new URLSearchParams(location.search).get('id');
const form = $('#order-form');
const fields = form.elements;

let settings = null;
let products = [];
let order = null;
let lines = [];
let unsaved = false;

const blankLine = () => ({ productId: '', qty: '1' });
const blankOrder = () => ({
  customer: '', phone: '', method: 'collection', address: '', date: '', time: '', discount: '0', deposit: '', notes: '', lines: [blankLine()],
});

/* ---------- The form and what is in it ---------- */

function read() {
  return {
    customer: fields.customer.value,
    phone: fields.phone.value,
    method: fields.method.value,
    address: fields.address.value,
    date: fields.date.value,
    time: fields.time.value,
    discount: fields.discount.value,
    deposit: fields.deposit.value,
    notes: fields.notes.value,
    lines,
  };
}

function fill(values) {
  for (const name of ['customer', 'phone', 'method', 'address', 'date', 'time', 'discount', 'deposit', 'notes']) {
    fields[name].value = values[name];
  }
  lines = values.lines;
  renderLines();
  update();
}

function savedLine(productId) {
  return order && order.lines.find((line) => line.productId === Number(productId));
}

function priceOf(productId) {
  const before = savedLine(productId);
  if (before) return before.price;
  const product = products.find((p) => p.id === Number(productId));
  return product ? product.price : 0;
}

function freeOf(product) {
  const held = order ? order.lines.filter((l) => l.productId === product.id).reduce((sum, l) => sum + l.qty, 0) : 0;
  return Math.max(0, product.stock + held);
}

function renderLines() {
  const shown = lines.filter((line) => !line.removed);
  $('#lines').replaceChildren(...shown.map((line, index) => {
    const about = el('span', { className: 'line-about' });
    const describe = () => {
      const product = products.find((p) => p.id === Number(line.productId));
      about.textContent = product ? `${money(priceOf(line.productId))} each, ${count(freeOf(product))} free` : '';
    };
    const select = el('select', {
      'aria-label': `Product, item ${index + 1}`,
      oninput: () => { line.productId = select.value; describe(); },
    },
    el('option', { value: '' }, 'Choose a product'),
    ...products.map((p) => el('option', { value: p.id }, p.name)));
    select.value = String(line.productId);
    const qty = el('input', {
      type: 'number', min: '1', step: '1', inputMode: 'numeric', value: line.qty, 'aria-label': `How many, item ${index + 1}`,
      oninput: () => { line.qty = qty.value; },
    });
    const remove = el('button', {
      className: 'link', type: 'button', 'aria-label': `Remove item ${index + 1}`,
      onclick: () => {
        line.removed = true;
        renderLines();
        changed();
        $('#add-line').focus();
      },
    }, 'Remove');
    describe();
    return el('div', { className: 'line' }, select, qty, about, remove);
  }));
}

function update() {
  const kept = lines.filter((line) => !line.removed);
  const goods = kept.reduce((sum, line) => sum + priceOf(line.productId) * (toWhole(line.qty) || 0), 0);
  const discount = Math.round((goods * (toWhole(fields.discount.value) || 0)) / 100);
  const delivering = fields.method.value === 'delivery';
  const charge = order && order.method === 'delivery' ? order.deliveryCharge : settings.deliveryCharge;
  const total = goods - discount + (delivering ? charge : 0);
  const paid = Boolean(order) && fields.paid.checked;

  $('#address-row').hidden = !delivering;
  $('#charge').textContent = `(${money(charge)})`;
  $('#sum-goods').textContent = money(goods);
  $('#sum-discount').textContent = `−${money(discount)}`;
  $('#discount-row').hidden = !discount;
  $('#sum-delivery').textContent = money(charge);
  $('#delivery-row').hidden = !delivering;
  $('#sum-total').textContent = money(total);
  $('#sum-balance').textContent = paid ? 'Paid' : money(total - (toPence(fields.deposit.value) || 0));
}

function changed() {
  unsaved = true;
  update();
  if (!order) sessionStorage.setItem(DRAFT, JSON.stringify(read()));
}

/* ---------- Checking and saving ---------- */

function findProblems() {
  const found = [];
  const add = (field, message) => found.push({ field, message });
  const kept = lines.filter((line) => !line.removed);

  if (!fields.customer.value.trim()) add('customer', 'Enter the customer’s name.');
  if (!fields.phone.value.trim()) add('phone', 'Enter a phone number.');
  if (fields.method.value === 'delivery' && !fields.address.value.trim()) add('address', 'Enter the delivery address.');
  if (!fields.date.value) add('date', 'Choose a date.');
  if (!fields.time.value) add('time', 'Choose a time.');
  if (!kept.length) add('lines', 'Add at least one item.');
  if (lines.some((line) => !line.productId)) add('lines', 'Choose a product for every item, or remove the item.');
  if (kept.some((line) => !(toWhole(line.qty) >= 1))) add('lines', 'Enter how many of each item, as a whole number.');
  if (!(toWhole(fields.discount.value || '0') <= 100)) add('discount', 'The discount must be a whole number from 0 to 100.');
  if (fields.deposit.value.trim() && Number.isNaN(toPence(fields.deposit.value))) add('deposit', 'Enter the deposit as an amount, such as 20.00.');
  return found;
}

function showProblems(found) {
  const box = $('#problems');
  $$('[aria-invalid]', form).forEach((field) => field.removeAttribute('aria-invalid'));
  box.hidden = !found.length;
  if (!found.length) return;
  box.replaceChildren(
    el('strong', {}, 'The order has not been saved.'),
    el('ul', {}, ...found.map((problem) => el('li', {}, problem.message))),
  );
  for (const { field } of found) {
    if (field && field !== 'lines' && fields[field] instanceof HTMLElement) fields[field].setAttribute('aria-invalid', 'true');
  }
  box.focus();
  box.scrollIntoView({ block: 'center' });
}

function toSend() {
  const values = read();
  return {
    ...values,
    discount: toWhole(values.discount || '0'),
    deposit: values.deposit.trim() ? toPence(values.deposit) : 0,
    lines: lines.filter((line) => !line.removed).map((line) => ({ productId: Number(line.productId), qty: toWhole(line.qty) })),
  };
}

function takeAnother() {
  fill({ ...read(), customer: '', phone: '', address: '', discount: '0', deposit: '', lines: [blankLine()] });
  $$('details', form).forEach((box) => { box.open = false; });
  unsaved = false;
  window.scrollTo(0, 0);
  fields.customer.focus();
}

async function refreshProducts() {
  const result = await api('GET', 'products');
  if (result.ok) products = result.data.sort((a, b) => a.name.localeCompare(b.name));
}

async function save(event) {
  event.preventDefault();
  const found = findProblems();
  showProblems(found);
  if (found.length) return;

  const another = event.submitter && event.submitter.value === 'another';
  const buttons = $$('button', form);
  buttons.forEach((button) => { button.disabled = true; });
  const result = order
    ? await api('PUT', `orders/${order.id}`, { ...toSend(), status: fields.status.value, paid: fields.paid.checked, version: order.version })
    : await api('POST', 'orders', toSend());
  if (!result.ok || another) buttons.forEach((button) => { button.disabled = false; });

  if (!result.ok) return showProblems([{ field: result.field, message: result.error }]);

  unsaved = false;
  if (order) {
    noticeOnNextPage(`Order ${order.id} saved.`);
    return location.reload();
  }
  sessionStorage.removeItem(DRAFT);
  const { id: number, customer, due, total } = result.data;
  const message = `Order ${number} saved for ${customer}: ${money(total)}, due ${dayAndTime(due)}.`;
  if (another) {
    await refreshProducts();
    takeAnother();
    notice(`${message} The date and time are kept for the next one.`);
    return;
  }
  noticeOnNextPage(message);
  location.href = '/orders';
}

async function cancelOrder() {
  let paid = '';
  if (order.paid) paid = ' It has been paid for, so settle that with the customer.';
  else if (order.deposit) paid = ` A deposit of ${money(order.deposit)} was taken, so settle that with the customer.`;
  const sure = await ask(`Cancel order ${order.id}?`, `${order.customer}’s items go back into stock. A cancelled order can’t be opened again.${paid}`, 'Cancel the order', 'Keep the order');
  if (!sure) return;
  const result = await api('POST', `orders/${order.id}/cancel`);
  if (!result.ok) return showProblems([{ message: result.error }]);
  unsaved = false;
  noticeOnNextPage(`Order ${order.id} cancelled. Its items are back in stock.`);
  location.reload();
}

async function deleteOrder() {
  const result = await api('DELETE', `orders/${order.id}`);
  if (!result.ok) return showProblems([{ message: result.error }]);
  unsaved = false;
  noticeOnNextPage(`Order ${order.id} deleted.`);
  location.href = '/orders';
}

async function clearForm() {
  const sure = await ask('Clear the form?', 'Everything typed for this order goes.', 'Clear the form', 'Keep it');
  if (!sure) return;
  fill(blankOrder());
  showProblems([]);
  sessionStorage.removeItem(DRAFT);
  unsaved = false;
}

/* ---------- Opening the page ---------- */

function openNew() {
  $('nav a[href="/new-order"]').setAttribute('aria-current', 'page');
  $('#new-actions').hidden = false;
  const draft = sessionStorage.getItem(DRAFT);
  fill(draft ? JSON.parse(draft) : blankOrder());
  if (draft) {
    if (fields.notes.value) $('#notes-box').open = true;
    notice('Your unfinished order is back where you left it.');
  }
}

function openSaved() {
  document.title = `Order ${order.id} · Bakery book`;
  $('nav a[href="/orders"]').setAttribute('aria-current', 'page');
  $('#title').replaceChildren(`Order ${order.id} `, el('span', { className: `tag ${order.status}` }, STATUS[order.status]));
  $('#intro').textContent = `Taken on ${shortDate(order.taken)}. Nothing changes until you save.`;
  $('#progress').hidden = false;
  $('#edit-actions').hidden = false;

  const [date, time] = order.due.split('T');
  fields.status.value = order.status;
  fields.paid.checked = order.paid;
  fill({
    ...order,
    date,
    time,
    discount: String(order.discount),
    deposit: order.deposit ? amount(order.deposit) : '',
    lines: order.lines.map((line) => ({ productId: String(line.productId), qty: String(line.qty) })),
  });
  $('#notes-box').open = Boolean(order.notes);

  if (order.status === 'collected') {
    $('#items').disabled = true;
    $('#items-locked').hidden = false;
    $('#cancel-order').hidden = true;
  }
  if (order.status === 'cancelled') {
    $('#intro').textContent = `Taken on ${shortDate(order.taken)}. This order was cancelled, so it can’t be changed.`;
    $$('fieldset', form).forEach((set) => { set.disabled = true; });
    [fields.notes, fields.deposit].forEach((field) => { field.disabled = true; });
    $('#progress').hidden = true;
    $$('[type=submit], #cancel-order', form).forEach((button) => { button.hidden = true; });
  }
}

async function open() {
  const wanted = [api('GET', 'settings'), api('GET', 'products')];
  if (id) wanted.push(api('GET', `orders/${encodeURIComponent(id)}`));
  const results = await Promise.all(wanted);
  const failed = results.find((result) => !result.ok);
  if (results[0].ok) showName(results[0].data.name);
  if (failed) {
    $('#title').textContent = id ? 'Order not found' : 'New order';
    $('#intro').replaceChildren(`${failed.error} `, el('a', { href: '/orders' }, 'Go to all orders'));
    return;
  }

  settings = results[0].data;
  products = results[1].data.sort((a, b) => a.name.localeCompare(b.name));
  order = id ? results[2].data : null;
  const closed = settings.closedDays.map((day) => `${DAYS[day]}s`).join(', ');
  $('#hours').textContent = `Open ${settings.opens} to ${settings.closes}.${closed ? ` Closed on ${closed}.` : ''}`;
  if (order) openSaved();
  else openNew();
  form.hidden = false;
}

form.addEventListener('input', changed);
form.addEventListener('submit', save);
$('#add-line').addEventListener('click', () => {
  lines.push(blankLine());
  renderLines();
  changed();
  $('#lines .line:last-child select').focus();
});
$('#clear').addEventListener('click', clearForm);
$('#cancel-order').addEventListener('click', cancelOrder);
$('#delete-order').addEventListener('click', deleteOrder);
window.addEventListener('beforeunload', (event) => {
  if (order && unsaved) event.preventDefault();
});

open();
