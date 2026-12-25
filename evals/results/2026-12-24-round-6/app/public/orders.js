import { $, $$, el, api, amount, dayAndTime, download, money, notice, plural, showName, STATUS } from '/common.js';

const PER_PAGE = 10;
const view = { page: 1, sort: 'due', down: true };
let orders = [];

function matches(order) {
  const wanted = $('#search').value.trim().toLowerCase();
  const digits = wanted.replace(/[\s()-]/g, '');
  const status = $('#status').value;
  const payment = $('#payment').value;

  const found = !wanted
    || order.customer.toLowerCase().includes(wanted)
    || String(order.id) === wanted
    || (/^\+?\d{3,}$/.test(digits) && order.phone.replace(/[\s()-]/g, '').includes(digits));
  const rightStatus = !status
    || order.status === status
    || (status === 'open' && ['new', 'baking', 'ready'].includes(order.status));
  const rightPayment = !payment
    || (order.status !== 'cancelled' && order.paid === (payment === 'paid'));
  return found && rightStatus && rightPayment;
}

function compare(a, b) {
  const order = String(a[view.sort]).localeCompare(String(b[view.sort])) || a.id - b.id;
  return view.down ? -order : order;
}

const chosen = () => orders.filter(matches).sort(compare);

function row(order) {
  const owes = order.status !== 'cancelled' && !order.paid;
  return el('tr', {},
    el('td', { 'data-label': 'Order' }, el('a', { href: `/order?id=${order.id}` }, String(order.id))),
    el('th', { scope: 'row' }, order.customer),
    el('td', { 'data-label': 'Due' }, `${dayAndTime(order.due)}${order.method === 'delivery' ? ', delivery' : ''}`),
    el('td', { 'data-label': 'Status' }, el('span', { className: `tag ${order.status}` }, STATUS[order.status])),
    el('td', { 'data-label': 'Total', className: 'number' }, money(order.total)),
    el('td', { 'data-label': 'Left to pay', className: 'number' },
      order.status === 'cancelled' ? '–' : order.paid ? 'Paid' : money(order.balance)),
    el('td', { className: 'row-actions' },
      owes ? el('button', { className: 'link', type: 'button', 'aria-label': `Mark order ${order.id} paid`, onclick: () => markPaid(order) }, 'Mark paid') : null));
}

function render() {
  const all = chosen();
  const start = (view.page - 1) * PER_PAGE;
  const shown = all.slice(start, start + PER_PAGE);

  $('#rows').replaceChildren(...shown.map(row));
  $('.ledger').hidden = !shown.length;
  $('#empty').hidden = shown.length > 0;
  $('#export').disabled = !shown.length;

  $('#pager').hidden = !shown.length;
  $('#where').textContent = `${start + 1} to ${start + shown.length} of ${plural(all.length, 'order')}`;
  $('#back').disabled = view.page === 1;
  $('#next').disabled = start + PER_PAGE >= all.length;

  $('#sort').value = `${view.sort} ${view.down ? 'down' : 'up'}`;
  $$('[data-sort]').forEach((button) => {
    const active = button.dataset.sort === view.sort;
    button.closest('th').setAttribute('aria-sort', active ? (view.down ? 'descending' : 'ascending') : 'none');
  });
}

async function load() {
  const result = await api('GET', 'orders');
  if (!result.ok) return notice(result.error, true);
  orders = result.data;
  render();
}

async function markPaid(order) {
  const result = await api('POST', `orders/${order.id}/paid`);
  if (!result.ok) return notice(result.error, true);
  notice(`Order ${order.id} for ${order.customer} is marked paid.`);
  await load();
}

function csvCell(value) {
  const text = String(value);
  const safe = /^[=@\t\r]/.test(text) ? `'${text}` : text;
  return `"${safe.replace(/"/g, '""')}"`;
}

function exportOrders() {
  const rows = chosen().map((o) => [
    o.id, o.customer, o.phone, o.due.slice(0, 10), o.due.slice(11), o.method, STATUS[o.status], amount(o.total),
    o.status === 'cancelled' ? '0.00' : amount(o.balance),
  ]);
  const head = ['Order', 'Customer', 'Phone', 'Due date', 'Due time', 'Collection or delivery', 'Status', 'Total (£)', 'Left to pay (£)'];
  const text = [head, ...rows].map((cells) => cells.map(csvCell).join(',')).join('\r\n');
  download('bakery-orders.csv', `\ufeff${text}\r\n`, 'text/csv;charset=utf-8');
  notice(`${plural(rows.length, 'order')} downloaded.`);
}

$$('[data-sort]').forEach((button) => button.addEventListener('click', () => {
  view.down = view.sort === button.dataset.sort ? !view.down : false;
  view.sort = button.dataset.sort;
  view.page = 1;
  render();
}));
$('#sort').addEventListener('change', (event) => {
  const [sort, way] = event.target.value.split(' ');
  Object.assign(view, { sort, down: way === 'down', page: 1 });
  render();
});
$('#search').addEventListener('input', render);
$$('#status, #payment').forEach((field) => field.addEventListener('change', render));
$('#back').addEventListener('click', () => { view.page -= 1; render(); });
$('#next').addEventListener('click', () => { view.page += 1; render(); });
$('#export').addEventListener('click', exportOrders);

load();
api('GET', 'settings').then((result) => result.ok && showName(result.data.name));
