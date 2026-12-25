export const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const STATUS = { new: 'New', baking: 'Baking', ready: 'Ready', collected: 'Collected', cancelled: 'Cancelled' };

export const $ = (selector, root = document) => root.querySelector(selector);
export const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

export function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value === undefined || value === null || value === false) continue;
    if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
    else if (key in node && key !== 'list') node[key] = value;
    else node.setAttribute(key, value);
  }
  node.append(...children.filter((child) => child !== null && child !== undefined));
  return node;
}

/* ---------- Numbers, money and dates ---------- */

export const count = (n) => n.toLocaleString('en-GB');
export const plural = (n, one, many = `${one}s`) => `${count(n)} ${n === 1 ? one : many}`;

export function money(pence) {
  const pounds = Math.abs(pence) / 100;
  const text = pounds.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return `${pence < 0 ? '−' : ''}£${text}`;
}

export const amount = (pence) => (pence / 100).toFixed(2);

export function toPence(text) {
  const plain = String(text).trim().replace(/^£\s*/, '');
  if (!/^(\d+|\d{1,3}(,\d{3})+)(\.\d{1,2})?$/.test(plain)) return NaN;
  return Math.round(Number(plain.replace(/,/g, '')) * 100);
}

export function toWhole(text) {
  const plain = String(text).trim();
  return /^\d+$/.test(plain) ? Number(plain) : NaN;
}

export function toDate(text) {
  const [year, month, day] = text.slice(0, 10).split('-').map(Number);
  return new Date(year, month - 1, day);
}

export const shortDate = (text) =>
  toDate(text).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
export const dayAndTime = (text) => `${shortDate(text)}, ${text.slice(11, 16)}`;

/* ---------- Talking to the book ---------- */

export async function api(method, path, body) {
  try {
    const response = await fetch(`/api/${path}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : {},
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = await response.json();
    return response.ok ? { ok: true, data } : { ok: false, error: data.error, field: data.field, status: response.status };
  } catch {
    return { ok: false, error: 'The book can’t be reached, so nothing has been saved. Check that it is still running, then try again.' };
  }
}

/* ---------- Messages ---------- */

let hideNotice;

export function notice(message, bad = false) {
  const box = $('#notice');
  box.textContent = message;
  box.className = bad ? 'notice bad' : 'notice';
  box.hidden = false;
  clearTimeout(hideNotice);
  if (!bad) hideNotice = setTimeout(() => { box.hidden = true; }, 8000);
}

export function noticeOnNextPage(message) {
  sessionStorage.setItem('notice', message);
}

export function ask(question, detail, yes, no = 'Go back') {
  return new Promise((resolve) => {
    const dialog = el('dialog', { className: 'dialog' },
      el('form', { method: 'dialog' },
        el('h2', {}, question),
        el('p', {}, detail),
        el('div', { className: 'actions' },
          el('button', { className: 'button danger', value: 'yes' }, yes),
          el('button', { className: 'button quiet', value: 'no', autofocus: true }, no))));
    dialog.addEventListener('close', () => {
      dialog.remove();
      resolve(dialog.returnValue === 'yes');
    });
    document.body.append(dialog);
    dialog.showModal();
  });
}

export function download(name, text, type) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const link = el('a', { href: url, download: name });
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/* ---------- Every page ---------- */

export function showName(name) {
  $('#bakery-name').textContent = name;
}

window.addEventListener('pageshow', (event) => {
  if (event.persisted) location.reload();
});

const waiting = sessionStorage.getItem('notice');
if (waiting) {
  sessionStorage.removeItem('notice');
  notice(waiting);
}
