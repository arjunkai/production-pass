import { $, $$, el, api, amount, count, money, notice, plural, showName, toPence, toWhole } from '/common.js';

let products = [];
let current = null;

function isLow(product) {
  return product.stock <= product.low;
}

function matches(product) {
  const wanted = $('#search').value.trim().toLowerCase();
  const category = $('#category').value;
  return product.name.toLowerCase().includes(wanted)
    && (!category || product.category === category)
    && (!$('#low-only').checked || isLow(product));
}

function row(product) {
  const label = product.stock <= 0 ? 'None left' : isLow(product) ? 'Low' : '';
  const action = (text, open) =>
    el('button', { className: 'link', type: 'button', 'aria-label': `${text}: ${product.name}`, onclick: () => open(product) }, text);
  return el('tr', {},
    el('th', { scope: 'row' }, product.name),
    el('td', { 'data-label': 'Category' }, product.category),
    el('td', { 'data-label': 'Price', className: 'number' }, money(product.price)),
    el('td', { 'data-label': 'Ingredient cost', className: 'number' }, money(product.cost)),
    el('td', { 'data-label': 'Free to sell', className: 'number' },
      label ? el('span', { className: 'tag low' }, label) : null, el('strong', {}, count(product.stock))),
    el('td', { 'data-label': 'Low level', className: 'number' }, count(product.low)),
    el('td', { className: 'row-actions' },
      action('Add batch', openBatch), action('Correct count', openCount), action('Change', openProduct)));
}

function render() {
  const shown = products.filter(matches);
  $('#rows').replaceChildren(...shown.map(row));
  $('.ledger').hidden = !shown.length;
  $('#empty').hidden = shown.length > 0;

  const low = products.filter(isLow);
  $('#low-warning').hidden = !low.length;
  $('#low-warning').textContent =
    `${plural(low.length, 'product is', 'products are')} running low: ${low.map((p) => p.name).join(', ')}.`;
}

async function load() {
  const result = await api('GET', 'products');
  if (!result.ok) return notice(result.error, true);
  products = result.data.sort((a, b) => a.category.localeCompare(b.category) || a.name.localeCompare(b.name));
  const chosen = $('#category').value;
  const categories = [...new Set(products.map((p) => p.category))];
  $('#category').replaceChildren(el('option', { value: '' }, 'All categories'), ...categories.map((c) => el('option', { value: c }, c)));
  $('#category').value = categories.includes(chosen) ? chosen : '';
  render();
}

function open(id, title, values) {
  const dialog = $(id);
  const form = $('form', dialog);
  form.reset();
  $('h2', dialog).textContent = title;
  $('.error', dialog).hidden = true;
  for (const [name, value] of Object.entries(values)) form.elements[name].value = value;
  dialog.showModal();
}

function openBatch(product) {
  current = product;
  open('#batch-dialog', `Add a batch: ${product.name}`, {});
}

function openCount(product) {
  current = product;
  open('#count-dialog', `Correct the count: ${product.name}`, { count: count(product.stock) });
}

function openProduct(product) {
  current = product;
  open('#product-dialog', `Change ${product.name}`, {
    name: product.name,
    category: product.category,
    price: amount(product.price),
    cost: amount(product.cost),
    low: product.low,
  });
}

function onSubmit(id, send) {
  const dialog = $(id);
  const form = $('form', dialog);
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const button = $('[type=submit]', form);
    button.disabled = true;
    const { result, message } = await send(form.elements);
    button.disabled = false;
    if (!result.ok) {
      $('.error', dialog).textContent = result.error;
      $('.error', dialog).hidden = false;
      if (result.field && form.elements[result.field]) form.elements[result.field].focus();
      return;
    }
    dialog.close();
    notice(message);
    load();
  });
  $('[data-close]', dialog).addEventListener('click', () => dialog.close());
}

onSubmit('#batch-dialog', async (fields) => ({
  result: await api('POST', `products/${current.id}/batch`, { qty: toWhole(fields.qty.value) }),
  message: `Batch added to ${current.name}.`,
}));

onSubmit('#count-dialog', async (fields) => ({
  result: await api('POST', `products/${current.id}/count`, { count: parseInt(fields.count.value, 10) }),
  message: `Count saved for ${current.name}.`,
}));

onSubmit('#product-dialog', async (fields) => {
  const body = {
    name: fields.name.value,
    category: fields.category.value,
    price: toPence(fields.price.value),
    cost: toPence(fields.cost.value),
    low: toWhole(fields.low.value),
  };
  const result = current ? await api('PUT', `products/${current.id}`, body) : await api('POST', 'products', body);
  return { result, message: `${body.name.trim()} saved.` };
});

$('#add-product').addEventListener('click', () => {
  current = null;
  open('#product-dialog', 'Add a product', {});
});
$('#search').addEventListener('input', render);
$$('#category, #low-only').forEach((field) => field.addEventListener('change', render));

load();
api('GET', 'settings').then((result) => result.ok && showName(result.data.name));
