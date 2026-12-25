import { $, el, api, count, money, notice, shortDate, showName, toDate } from '/common.js';

const form = $('#period');

const two = (n) => String(n).padStart(2, '0');
const monthName = (month) => toDate(`${month}-01`).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });

function lastDay(month) {
  const [year, number] = month.split('-').map(Number);
  return `${month}-${two(new Date(year, number, 0).getDate())}`;
}

function chooseMonth(month) {
  form.elements.from.value = `${month}-01`;
  form.elements.to.value = lastDay(month);
  show();
}

async function show() {
  const from = form.elements.from.value;
  const to = form.elements.to.value;
  const result = await api('GET', `reports?from=${from}&to=${to}`);
  $('#problem').hidden = result.ok;
  if (!result.ok) {
    $('#problem').textContent = result.error;
    $('#report').hidden = true;
    $('#empty').hidden = true;
    return;
  }

  const report = result.data;
  $('#report').hidden = !report.orders;
  $('#empty').hidden = report.orders > 0;
  $('#report-title').textContent = from === to ? shortDate(from) : `${shortDate(from)} to ${shortDate(to)}`;
  $('#orders').textContent = count(report.orders);
  $('#sales').textContent = money(report.sales);
  $('#average').textContent = money(report.average);
  $('#owed').textContent = money(report.owed);
  $('#discounts').textContent = money(report.discounts);
  $('#work-sales').textContent = money(report.sales);
  $('#work-delivery').textContent = money(-report.delivery);
  $('#work-cost').textContent = money(-report.cost);
  $('#profit').textContent = money(report.profit);
  $('#products').replaceChildren(...report.products.map((row) => el('tr', {},
    el('th', { scope: 'row' }, row.name),
    el('td', { 'data-label': 'Sold', className: 'number' }, count(row.qty)),
    el('td', { 'data-label': 'Before discounts', className: 'number' }, money(row.value)))));
}

async function open() {
  const [settings, orders] = await Promise.all([api('GET', 'settings'), api('GET', 'orders')]);
  if (settings.ok) showName(settings.data.name);
  if (!orders.ok) return notice(orders.error, true);

  const months = [...new Set(orders.data.map((order) => order.due.slice(0, 7)))].sort();
  $('#months').replaceChildren(...months.slice(-4).map((month) =>
    el('button', { className: 'button quiet', type: 'button', onclick: () => chooseMonth(month) }, monthName(month))));
  const now = new Date();
  const thisMonth = `${now.getFullYear()}-${two(now.getMonth() + 1)}`;
  chooseMonth(months.includes(thisMonth) || !months.length ? thisMonth : months.at(-1));
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  show();
});

open();
