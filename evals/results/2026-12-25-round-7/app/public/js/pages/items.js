import { api } from '../api.js';
import { ask, button, empty, field, h, input, mark, pounds, say, select, tile } from '../dom.js';
import { money, pence, typed } from '../format.js';
import { app } from '../main.js';

const view = { q: '', kind: 'all' };

function editItem(item) {
  const name = input({ value: item?.name || '', maxlength: 80 });
  const kind = select([['Tools', 'Tools'], ['Garden', 'Garden'], ['Party', 'Party']], item?.kind || 'Tools');
  const stock = input({ value: item ? String(item.stock) : '1', inputmode: 'numeric', class: 'num' });
  const day = pounds({ value: item ? typed(item.day) : '' });
  const week = pounds({ value: item ? typed(item.week) : '' });
  const deposit = pounds({ value: item ? typed(item.deposit) : '0.00' });
  const replace = pounds({ value: item ? typed(item.replace) : '' });
  const active = h('input', { type: 'checkbox', checked: item ? item.active : true });
  return ask({
    title: item ? item.name : 'Add an item',
    lead: item ? `${item.out} out, ${item.inShop} in the shop now` : null,
    action: item ? 'Save item' : 'Add item',
    body: h('div.dlg-body.grid',
      field('Name', name, { wide: true }),
      field('Kind', kind), field('How many the shop has', stock),
      field('Price for a day (£)', day, { hint: 'With VAT' }), field('Price for a week (£)', week, { hint: 'With VAT' }),
      field('Deposit for each (£)', deposit), field('Cost to replace one (£)', replace),
      h('label.tick.wide', active, h('span', h('strong', 'For hire'), h('span.soft', 'Untick to stop hiring it out. Bookings that already have it carry on as they are.'))),
      item ? h('p.soft.wide', 'New prices are for new bookings. A booking keeps the prices of the day it was made.') : null),
    run: async () => {
      const body = {
        name: name.value, kind: kind.value, stock: Number(stock.value.trim() || NaN), day: pence(day.value), week: pence(week.value),
        deposit: pence(deposit.value || '0'), replace: pence(replace.value), active: active.checked, version: item?.version,
      };
      const saved = item ? await api.put(`/items/${item.id}`, body) : await api.post('/items', body);
      say(item ? `${saved.name} saved.` : `${saved.name} added.`);
      app.refresh();
      return saved;
    },
  });
}

export default async function items(page) {
  const all = await api.get('/items?all=1');
  const list = h('div.cards');
  const search = input({ type: 'search', placeholder: 'Find an item', 'aria-label': 'Find an item', value: view.q });
  const kinds = [['all', 'All'], ['Tools', 'Tools'], ['Garden', 'Garden'], ['Party', 'Party'], ['stopped', 'Not for hire']];
  const tabs = h('div.chips', { role: 'group', 'aria-label': 'Kind of item' });

  function draw() {
    tabs.replaceChildren(...kinds.map(([id, name]) => h('button', {
      type: 'button', class: view.kind === id ? 'on' : '', 'aria-pressed': String(view.kind === id),
      onclick: () => { view.kind = id; draw(); },
    }, name)));
    const q = view.q.trim().toLowerCase();
    const rows = all.filter((i) => (view.kind === 'stopped' ? !i.active : i.active && (view.kind === 'all' || i.kind === view.kind)))
      .filter((i) => i.name.toLowerCase().includes(q));
    if (!rows.length) {
      list.replaceChildren(empty(q ? 'No item has that name' : 'Nothing here',
        q ? 'Try a shorter word, or look under All.' : view.kind === 'stopped' ? 'Every item is for hire at the moment.' : 'Add the first item of this kind.'));
      return;
    }
    list.replaceChildren(...rows.map((i) => h('button.item', { type: 'button', onclick: () => editItem(i) },
      tile(i.icon),
      h('span.item-name', h('strong', i.name), h('span.soft', `${i.kind} · deposit ${money(i.deposit)}`)),
      h('span.item-price', h('span', h('strong', money(i.day)), ' a day'), h('span', h('strong', money(i.week)), ' a week')),
      h('span.item-stock', i.active ? null : mark('cancelled', 'Not for hire'),
        h('span', { class: i.inShop ? '' : 'due' }, `${i.inShop} of ${i.stock} in the shop`)))));
  }

  search.addEventListener('input', () => { view.q = search.value; draw(); });
  page.append(
    h('header.head', h('div', h('h1', 'Items'), h('p.soft', `${all.filter((i) => i.active).length} kinds of thing for hire`)),
      button('Add an item', { icon: 'add', kind: 'main', onclick: () => editItem() })),
    h('div.bar', search, tabs), list,
    h('p.foot', 'Prices include VAT. How a price is worked out is in ', h('a', { href: '#/help' }, 'Help'), '.'),
  );
  draw();
}
