import { h, input } from './dom.js';

let made = 0;

// A box to type in with a list under it. `find(text)` gives rows, `draw(row)` shows one, `pick(row)` takes it.
export function picker({ find, draw, pick, type, none, ...props }) {
  made += 1;
  const id = `list${made}`;
  const box = input({ role: 'combobox', 'aria-expanded': 'false', 'aria-controls': id, 'aria-autocomplete': 'list', ...props });
  const list = h('ul.options', { id, role: 'listbox', hidden: true });
  let rows = [];
  let at = -1;

  const close = () => {
    list.hidden = true;
    box.setAttribute('aria-expanded', 'false');
    box.removeAttribute('aria-activedescendant');
  };
  const take = (row) => {
    close();
    pick(row, box);
  };
  const light = () => {
    [...list.children].forEach((li, i) => li.setAttribute('aria-selected', String(i === at)));
    if (at >= 0) {
      box.setAttribute('aria-activedescendant', `${id}-${at}`);
      list.children[at].scrollIntoView({ block: 'nearest' });
    }
  };
  const open = () => {
    rows = find(box.value.trim().toLowerCase());
    at = -1;
    list.replaceChildren(...(rows.length
      ? rows.map((row, i) => h('li', { id: `${id}-${i}`, role: 'option', onmousedown: (e) => { e.preventDefault(); take(row); } }, draw(row)))
      : [h('li.none', none || 'Nothing by that name')]));
    list.hidden = false;
    box.setAttribute('aria-expanded', 'true');
  };

  box.addEventListener('focus', open);
  box.addEventListener('click', () => list.hidden && open());
  box.addEventListener('input', () => {
    type?.(box.value);
    open();
  });
  box.addEventListener('blur', close);
  box.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (list.hidden) open();
      if (!rows.length) return;
      at = (at + (e.key === 'ArrowDown' ? 1 : -1) + rows.length) % rows.length;
      light();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (!list.hidden && rows.length) take(rows[Math.max(at, 0)]);
    } else if (e.key === 'Escape' && !list.hidden) {
      e.stopPropagation();
      close();
    }
  });
  return { box, wrap: h('div.picker', box, list) };
}
