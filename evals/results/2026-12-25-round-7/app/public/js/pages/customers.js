import { api } from '../api.js';
import { ask, button, empty, field, h, input, mark, say } from '../dom.js';
import { count, money } from '../format.js';
import { app } from '../main.js';

const view = { q: '' };

export function editCustomer(c) {
  const name = input({ value: c?.name || '', maxlength: 120 });
  const phone = input({ type: 'tel', value: c?.phone || '', maxlength: 30 });
  const email = input({ type: 'email', value: c?.email || '', maxlength: 120 });
  const address = input({ value: c?.address || '', maxlength: 300 });
  const account = h('input', { type: 'checkbox', checked: Boolean(c?.account) });
  return ask({
    title: c ? 'Change customer' : 'New customer', action: c ? 'Save customer' : 'Add customer',
    body: h('div.dlg-body.grid', field('Name', name, { wide: true }), field('Phone', phone, { hint: 'A mobile gets the reminders' }), field('Email', email),
      field('Address', address, { wide: true }),
      h('label.tick.wide', account, h('span', h('strong', 'Has an account'), h('span.soft', 'Pays on the invoice, within 30 days, and leaves no deposit')))),
    run: async () => {
      const body = { name: name.value, phone: phone.value, email: email.value, address: address.value, account: account.checked, version: c?.version };
      const saved = c ? await api.put(`/customers/${c.id}`, body) : await api.post('/customers', body);
      say(`${saved.name} saved.`);
      if (c) app.refresh();
      else app.go(`customers/${saved.id}`);
      return saved;
    },
  });
}

export default async function customers(page) {
  const all = (await api.get('/customers')).sort((a, b) => a.name.localeCompare(b.name));
  const list = h('ul.people');
  const search = input({ type: 'search', placeholder: 'Name, phone, email or town', 'aria-label': 'Find a customer', value: view.q });
  function draw() {
    const q = view.q.trim().toLowerCase();
    const rows = all.filter((c) => [c.name, c.phone, c.phone.replace(/\s/g, ''), c.email, c.address].join(' ').toLowerCase().includes(q));
    list.replaceChildren(...(rows.length ? rows.map((c) => h('li', h('a', { href: `#/customers/${c.id}` },
      h('span.who', h('strong', c.name), h('span.soft', c.address || 'No address yet')),
      h('span.soft.phone', c.phone),
      h('span.soft', count(c.bookings, 'booking')),
      h('span.owes', c.account ? mark('booked', 'Account') : null, c.owed > 0 ? h('span.due', `${money(c.owed)} to pay`) : h('span.soft', 'Owes nothing'))))) : [empty('Nobody by that name', 'Try part of the name, or their phone number.')]));
  }
  search.addEventListener('input', () => { view.q = search.value; draw(); });
  page.append(
    h('header.head', h('div', h('h1', 'Customers'), h('p.soft', `${all.length} in the book`)), button('New customer', { icon: 'add', kind: 'main', onclick: () => editCustomer() })),
    h('div.bar', search), h('div.card', list));
  draw();
}
