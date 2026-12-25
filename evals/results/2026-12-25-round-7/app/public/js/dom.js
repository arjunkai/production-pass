import { icon } from './icons.js';

// h('p.soft', { title: 'x' }, 'text', child, ...)
export function h(tag, props, ...children) {
  if (props !== null && (typeof props !== 'object' || props instanceof Node || Array.isArray(props))) {
    children.unshift(props);
    props = null;
  }
  const [name, ...classes] = tag.split('.');
  const el = document.createElement(name || 'div');
  if (classes.length) el.className = classes.join(' ');
  for (const [key, value] of Object.entries(props || {})) {
    if (value === undefined || value === null || value === false) continue;
    if (key.startsWith('on')) el.addEventListener(key.slice(2), value);
    else if (key === 'class') el.className = [el.className, value].filter(Boolean).join(' ');
    else if (key === 'value' || key === 'checked' || key === 'disabled' || key === 'selected') el[key] = value;
    else el.setAttribute(key, value === true ? '' : value);
  }
  el.append(...children.flat(Infinity).filter((c) => c !== null && c !== undefined && c !== false));
  return el;
}

export const put = (el, ...children) => el.append(...children.flat(Infinity).filter(Boolean));

export const button = (text, { icon: name, kind = 'plain', ...props } = {}) =>
  h('button', { type: 'button', class: `btn ${kind}`, ...props }, name ? icon(name, 18) : null, h('span', text));

export const link = (text, href, { icon: name, kind = 'plain' } = {}) =>
  h('a', { href, class: `btn ${kind}` }, name ? icon(name, 18) : null, h('span', text));

let last = 0;

// A label, its box, and a line under it for help or for what is wrong.
export function field(label, control, { hint, wide } = {}) {
  last += 1;
  control.id = control.id || `f${last}`;
  const note = h('p.hint', { id: `${control.id}-note` }, hint || '');
  control.setAttribute('aria-describedby', note.id);
  const box = h('div.field', { class: wide ? 'wide' : '' }, h('label', { for: control.id }, label), control, note);
  box.wrong = (text) => {
    note.textContent = text || hint || '';
    box.classList.toggle('bad', Boolean(text));
    control.setAttribute('aria-invalid', String(Boolean(text)));
  };
  control.addEventListener('input', () => box.wrong(''));
  return box;
}

export const input = (props = {}) => h('input', { type: 'text', autocomplete: 'off', ...props });

export const pounds = (props = {}) => h('input', { type: 'text', inputmode: 'decimal', autocomplete: 'off', class: 'num', ...props });

export const select = (options, value, props = {}) =>
  h('select', props, options.map(([id, name]) => h('option', { value: id, selected: id === value }, name)));

const STATUS = {
  booked: 'Booked', out: 'Out', late: 'Late', returned: 'Returned', cancelled: 'Cancelled',
  paid: 'Paid', part: 'Part paid', unpaid: 'Unpaid',
};
export const mark = (status, text) => h('span.mark', { class: status }, text || STATUS[status]);

export const empty = (title, text, ...actions) =>
  h('div.empty', h('h3', title), h('p', text), actions.length ? h('div.row', actions) : null);

export const tile = (name) => h('span.tile', icon(name, 24));

export function say(text) {
  const box = document.getElementById('said');
  const note = h('div.toast', text);
  box.append(note);
  setTimeout(() => note.remove(), 5500);
}

// Opens a dialog with a form in it. `run` does the work; the dialog stays open if it fails.
export function ask({ title, lead, body, action, kind = 'main', run, close = 'Close' }) {
  return new Promise((done) => {
    const wrong = h('p.dlg-wrong', { role: 'alert', hidden: true });
    const go = h('button', { class: `btn ${kind}` }, h('span', action));
    const shut = button(close, { onclick: () => dlg.close() });
    const form = h('form', { novalidate: true },
      h('header', h('h2', title), lead ? h('p.soft', lead) : null),
      body, wrong,
      h('footer', shut, go));
    const dlg = h('dialog.dlg', { 'aria-label': title }, form);
    let result = null;
    let dirty = false;
    let warned = false;
    const complain = (text) => {
      wrong.textContent = text;
      wrong.hidden = !text;
    };
    form.addEventListener('input', () => {
      dirty = true;
      warned = false;
      complain('');
    });
    dlg.addEventListener('cancel', (e) => {
      if (!dirty || warned) return;
      e.preventDefault();
      warned = true;
      complain('You have typed something here. Press Escape again to throw it away.');
    });
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (go.disabled) return;
      go.disabled = true;
      complain('');
      try {
        result = await run();
        if (result !== false) dlg.close();
      } catch (err) {
        complain(err.message);
      } finally {
        go.disabled = false;
      }
    });
    dlg.addEventListener('close', () => {
      dlg.remove();
      done(result || null);
    });
    document.body.append(dlg);
    dlg.showModal();
  });
}

// Runs a press once, however often it is pressed, and says what went wrong.
export const once = (work) => async (e) => {
  const b = e.currentTarget;
  if (b.disabled) return;
  b.disabled = true;
  try {
    await work(e);
  } catch (err) {
    say(err.message);
  } finally {
    b.disabled = false;
  }
};

export { icon };
