import { $, $$, el, api, amount, ask, DAYS, download, notice, plural, showName, toPence, toWhole } from '/common.js';

const form = $('#settings-form');
const fields = form.elements;
let unsaved = false;

$('#closed-days').append(...[1, 2, 3, 4, 5, 6, 0].map((day) =>
  el('label', { className: 'tick' }, el('input', { type: 'checkbox', name: 'closed', value: String(day) }), ` ${DAYS[day]}`)));

async function load() {
  const result = await api('GET', 'settings');
  if (!result.ok) return notice(result.error, true);
  const settings = result.data;
  showName(settings.name);
  fields.name.value = settings.name;
  fields.opens.value = settings.opens;
  fields.closes.value = settings.closes;
  fields.noticeDays.value = settings.noticeDays;
  fields.deliveryCharge.value = amount(settings.deliveryCharge);
  const closed = settings.closedDays.map(String);
  $$('[name=closed]', form).forEach((box) => { box.checked = closed.includes(box.value); });
  unsaved = false;
}

async function save(event) {
  event.preventDefault();
  const settings = {
    name: fields.name.value.trim(),
    opens: fields.opens.value,
    closes: fields.closes.value,
    closedDays: $$('[name=closed]:checked', form).map((box) => box.value),
    noticeDays: toWhole(fields.noticeDays.value),
    deliveryCharge: toPence(fields.deliveryCharge.value),
  };
  await api('PUT', 'settings', settings);
  unsaved = false;
  showName(settings.name);
  notice('Settings saved.');
}

async function makeBackup() {
  const result = await api('GET', 'backup');
  if (!result.ok) return notice(result.error, true);
  download(`bakery-book-${result.data.made}.json`, JSON.stringify(result.data, null, 2), 'application/json');
  notice(`Backup downloaded with ${plural(result.data.orders.length, 'order')} and ${plural(result.data.products.length, 'product')}.`);
}

function restoreProblem(message) {
  $('#restore-problem').textContent = message;
  $('#restore-problem').hidden = !message;
}

async function restore() {
  restoreProblem('');
  const [file] = $('#file').files;
  if (!file) return restoreProblem('Choose a backup file first.');
  let contents;
  try {
    contents = JSON.parse(await file.text());
  } catch {
    return restoreProblem('This file is not a backup from this book. Nothing has been changed.');
  }
  const sure = await ask('Replace everything in the book?', `Anything added or changed since ${file.name} was made will be lost.`, 'Replace everything');
  if (!sure) return;
  const result = await api('POST', 'restore', contents);
  if (!result.ok) return restoreProblem(result.error);
  $('#file').value = '';
  await load();
  notice(`Backup restored: ${plural(result.data.orders, 'order')} and ${plural(result.data.products, 'product')}.`);
}

form.addEventListener('input', () => { unsaved = true; });
form.addEventListener('submit', save);
$('#backup').addEventListener('click', makeBackup);
$('#restore').addEventListener('click', restore);
window.addEventListener('beforeunload', (event) => {
  if (unsaved) event.preventDefault();
});

load();
