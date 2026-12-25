import { api } from '../api.js';
import { button, field, h, icon, input, pounds, put, say, tile } from '../dom.js';
import { count, longDay, money, pence, typed } from '../format.js';
import { picker } from '../picker.js';
import { ZONES, deliveryPrice, hireDays, hirePrice, isDate, vatIn } from '../rules.js';
import { app } from '../main.js';

const DRAFT = 'hire.draft';

function readDraft() {
  try {
    return JSON.parse(localStorage.getItem(DRAFT));
  } catch {
    return null;
  }
}

const EMPTY = { customer: '', fresh: null, from: '', to: '', lines: [], zone: 'collect', address: '', discount: '', deposit: null, note: '' };

export default async function bookingForm(page, { id, query }) {
  const [items, customers, opened] = await Promise.all([
    api.get('/items?all=1'), api.get('/customers'), id ? api.get(`/bookings/${id}`) : null,
  ]);
  const { today, delivery: charges, freeFrom, vatRate } = app.boot;
  const old = opened?.booking;
  if (old && old.status !== 'booked' && old.status !== 'out') throw new Error('This booking is finished, so it can’t be changed.');
  const isOut = old?.status === 'out';
  const byId = new Map(items.map((i) => [i.id, i]));

  const draft = old ? null : readDraft();
  const state = { ...EMPTY, ...draft };
  if (old) {
    Object.assign(state, {
      customer: opened.customer.name, from: old.from, to: old.to, zone: old.delivery.zone, address: old.delivery.address,
      discount: old.discount ? String(old.discount) : '', note: old.note, lines: old.lines.map((l) => ({ ...l })),
    });
  } else {
    state.lines = state.lines.map((l) => ({ ...byId.get(l.itemId), itemId: l.itemId, qty: l.qty, back: 0 })).filter((l) => l.active);
    if (query.customer) {
      state.customer = customers.find((c) => c.id === query.customer)?.name || state.customer;
      state.fresh = null;
    }
  }

  let free = {};
  let changed = false;

  const person = () => opened?.customer || customers.find((c) => c.name.toLowerCase() === state.customer.trim().toLowerCase());
  const datesOk = () => isDate(state.from) && isDate(state.to) && state.to >= state.from;
  const percent = () => Number(state.discount.replace('%', '').trim() || 0);

  // --- what it comes to -------------------------------------------------

  function terms() {
    if (old && old.delivery.zone === state.zone) return old.delivery;
    return { charge: charges[state.zone] || 0, freeFrom };
  }

  function usualDeposit() {
    if (state.fresh ? state.fresh.account : person()?.account) return 0;
    return state.lines.reduce((sum, l) => sum + l.deposit * l.qty, 0);
  }
  if (old && old.deposit !== usualDeposit()) state.deposit = typed(old.deposit);

  function estimate() {
    const days = datesOk() ? hireDays(state.from, state.to) : 0;
    const prices = state.lines.map((l) => (days ? l.qty * hirePrice(l.day, l.week, days) : 0));
    const hire = prices.reduce((sum, p) => sum + p, 0);
    const off = Math.round((hire * (percent() || 0)) / 100);
    const { charge, freeFrom: limit } = terms();
    const delivery = state.zone === 'collect' || !hire ? 0 : deliveryPrice(charge, hire, limit);
    const deposit = state.deposit === null ? usualDeposit() : pence(state.deposit || '0');
    return { days, prices, hire, off, delivery, total: hire - off + delivery, deposit };
  }

  // --- keeping a draft --------------------------------------------------

  const kept = h('p.kept');
  function touch() {
    changed = true;
    if (!old) {
      const at = new Date().toTimeString().slice(0, 5);
      const { lines, ...rest } = state;
      localStorage.setItem(DRAFT, JSON.stringify({ ...rest, at, lines: lines.map(({ itemId, qty }) => ({ itemId, qty })) }));
      kept.textContent = `Kept as a draft in this browser at ${at}`;
    }
    drawSum();
  }

  // --- the customer -----------------------------------------------------

  const who = h('div');
  function drawWho() {
    if (old) {
      who.replaceChildren(h('p.chosen', h('strong', opened.customer.name), h('span.soft', opened.customer.phone)));
      return;
    }
    if (state.fresh) {
      const box = (key, props) => {
        const el = input({ value: state.fresh[key] || '', ...props });
        el.addEventListener('input', () => { state.fresh[key] = el.value; touch(); });
        return el;
      };
      const account = h('input', { type: 'checkbox', checked: state.fresh.account });
      account.addEventListener('change', () => { state.fresh.account = account.checked; touch(); drawDeposit(); });
      who.replaceChildren(h('div.grid',
        field('Name', box('name', { maxlength: 120 })), field('Phone', box('phone', { type: 'tel' }), { hint: 'A mobile gets the reminders' }),
        field('Email', box('email', { type: 'email' })), field('Address', box('address')),
        h('label.tick.wide', account, h('span', h('strong', 'Has an account'), h('span.soft', 'Pays on the invoice, within 30 days, and leaves no deposit')))),
      button('Choose somebody in the book', { kind: 'link', onclick: () => { state.fresh = null; touch(); drawWho(); } }));
      return;
    }
    const chosen = h('div');
    const drawChosen = () => {
      const c = person();
      chosen.replaceChildren(c ? h('p.chosen', h('span', [c.phone, c.address].filter(Boolean).join(' · ')), c.account ? h('span.mark.booked', 'Account') : null) : '');
    };
    const p = picker({
      value: state.customer, placeholder: 'Type a name or a phone number', none: 'Nobody by that name. Add a new customer below.',
      find: (q) => customers.filter((c) => c.name.toLowerCase().includes(q) || c.phone.replace(/\s/g, '').includes(q.replace(/\s/g, '') || ' '))
        .sort((a, b) => a.name.localeCompare(b.name)).slice(0, 8),
      draw: (c) => [h('strong', c.name), h('span.soft', `${c.phone} · ${c.address.split(',').slice(-2).join(',').trim()}`)],
      pick: (c, box) => {
        state.customer = c.name;
        box.value = c.name;
        box.dispatchEvent(new Event('change'));
        whoField.wrong('');
        touch();
        drawChosen();
        drawDeposit();
      },
      type: (text) => { state.customer = text; touch(); drawChosen(); },
    });
    whoField = field('Customer', p.box);
    whoField.insertBefore(p.wrap, whoField.lastChild);
    p.wrap.prepend(p.box);
    who.replaceChildren(whoField, chosen,
      button('New customer', { icon: 'add', kind: 'link', onclick: () => {
        state.fresh = { name: person() ? '' : state.customer, phone: '', email: '', address: '', account: false };
        touch();
        drawWho();
        who.querySelector('input').focus();
      } }));
    drawChosen();
  }
  let whoField;

  // --- the days ---------------------------------------------------------

  const from = input({ type: 'date', value: state.from, min: old ? null : today, disabled: isOut });
  const to = input({ type: 'date', value: state.to, min: state.from || today });
  const fromField = field('Goes out', from);
  const toField = field('Comes back', to);
  const daysNote = h('p.soft.wide');
  async function readFree() {
    daysNote.textContent = datesOk()
      ? `${count(hireDays(state.from, state.to), 'day')}, from ${longDay(state.from)} to ${longDay(state.to)}. Both days count.`
      : 'The day it goes out and the day it comes back both count.';
    const asked = `${state.from}${state.to}`;
    const got = datesOk() ? await api.get(`/free?from=${state.from}&to=${state.to}${old ? `&except=${old.id}` : ''}`).catch(() => ({})) : {};
    if (asked !== `${state.from}${state.to}`) return;
    free = got;
    drawLines();
  }
  from.addEventListener('change', () => {
    state.from = from.value;
    to.min = from.value || today;
    if (state.from && (!state.to || state.to < state.from)) {
      state.to = state.from;
      to.value = state.from;
    }
    touch();
    readFree();
  });
  to.addEventListener('change', () => { state.to = to.value; toField.wrong(''); touch(); readFree(); });

  // --- the items --------------------------------------------------------

  const lines = h('ul.lines');
  const adder = picker({
    placeholder: 'Type an item to add it', 'aria-label': 'Add an item',
    find: (q) => items.filter((i) => i.active && i.name.toLowerCase().includes(q) && !state.lines.some((l) => l.itemId === i.id)),
    draw: (i) => [h('strong', i.name), h('span.soft', `${money(i.day)} a day${i.id in free ? ` · ${free[i.id]} free` : ''}`)],
    pick: (i, box) => {
      box.value = '';
      state.lines.push({ ...i, itemId: i.id, qty: 1, back: 0 });
      touch();
      drawLines();
      box.blur();
    },
  });

  function drawLines() {
    const { prices } = estimate();
    lines.replaceChildren(...state.lines.map((l, at) => {
      const left = free[l.itemId];
      const short = left !== undefined && l.qty - (l.back || 0) > left;
      const qty = input({ value: String(l.qty), inputmode: 'numeric', class: 'qty', 'aria-label': `How many of ${l.name}`, disabled: isOut });
      const set = (n) => {
        l.qty = Math.min(9999, Math.max(1, n));
        touch();
        drawLines();
      };
      qty.addEventListener('change', () => set(Math.round(Number(qty.value)) || 1));
      return h('li', { class: short ? 'short' : '' },
        tile(byId.get(l.itemId)?.icon),
        h('div.line-name', h('strong', l.name),
          h('p.soft', `${money(l.day)} a day, ${money(l.week)} a week`),
          left === undefined ? null : h('p', { class: short ? 'due' : 'soft' }, short ? `Only ${left} free on these dates` : `${left} free on these dates`)),
        h('div.stepper',
          h('button', { type: 'button', 'aria-label': `One less ${l.name}`, disabled: isOut || l.qty <= 1, onclick: () => set(l.qty - 1) }, icon('minus', 16)),
          qty,
          h('button', { type: 'button', 'aria-label': `One more ${l.name}`, disabled: isOut, onclick: () => set(l.qty + 1) }, icon('add', 16))),
        h('span.line-price', prices[at] ? money(prices[at]) : ''),
        isOut ? null : h('button.quiet', { type: 'button', 'aria-label': `Take ${l.name} off`, onclick: () => { state.lines.splice(at, 1); touch(); drawLines(); } }, icon('close', 18)));
    }));
    if (!state.lines.length) lines.replaceChildren(h('li.none', 'No items yet. Type above to add the first one.'));
    drawDeposit();
    drawSum();
  }

  // --- how it gets there, and the money -----------------------------------

  const address = input({ value: state.address, maxlength: 300, disabled: isOut });
  const addressField = field('Address to deliver to', address, { wide: true });
  address.addEventListener('input', () => { state.address = address.value; touch(); });
  const ways = h('div.ways', { role: 'radiogroup', 'aria-label': 'How it gets to the customer' });
  function drawWays() {
    ways.replaceChildren(...ZONES.map((z) => {
      const radio = h('input', { type: 'radio', name: 'zone', value: z.id, checked: z.id === state.zone, disabled: isOut });
      radio.addEventListener('change', () => {
        state.zone = z.id;
        if (z.id !== 'collect' && !state.address) {
          state.address = (state.fresh ? state.fresh.address : person()?.address) || '';
          address.value = state.address;
        }
        touch();
        drawWays();
      });
      return h('label', radio, h('span', z.name), h('span.soft', z.id === 'collect' ? 'Free' : money(charges[z.id])));
    }));
    addressField.hidden = state.zone === 'collect';
  }

  const discount = input({ value: state.discount, inputmode: 'decimal', class: 'num', placeholder: '0' });
  const discountField = field('Discount (%)', discount, { hint: 'Off the hire, not off delivery' });
  discount.addEventListener('input', () => { state.discount = discount.value; touch(); });
  const deposit = pounds({ value: state.deposit ?? '', disabled: isOut });
  const depositField = field('Deposit (£)', deposit, { hint: 'Filled in from the items. Type over it to change it.' });
  deposit.addEventListener('input', () => { state.deposit = deposit.value; touch(); });
  function drawDeposit() {
    if (state.deposit === null) deposit.value = typed(usualDeposit());
  }
  const note = h('textarea', { rows: 3, maxlength: 1000 }, state.note);
  note.addEventListener('input', () => { state.note = note.value; touch(); });

  // --- the sum at the side ------------------------------------------------

  const sum = h('dl.sum');
  const wrong = h('div.wrong', { role: 'alert', hidden: true });
  function drawSum() {
    const e = estimate();
    const row = (name, value, cls) => [h('dt', { class: cls || '' }, name), h('dd', { class: cls || '' }, value)];
    sum.replaceChildren(...[
      row(e.days ? `Hire for ${count(e.days, 'day')}` : 'Hire', money(e.hire)),
      e.off > 0 ? row(`Discount of ${percent()}%`, `−${money(e.off)}`) : null,
      state.zone === 'collect' ? null : row('Delivery', e.hire && !e.delivery ? 'Free' : money(e.delivery)),
      row('Total', money(e.total), 'big'),
      row(`VAT in this, at ${vatRate}%`, money(vatIn(e.total, vatRate)), 'soft'),
      row('Deposit, given back after', money(e.deposit || 0)),
      old ? row('Paid so far', money(opened.sums.paid)) : null,
    ].filter(Boolean).flat());
  }

  function fail(text, ...more) {
    wrong.replaceChildren(h('p', text), ...more);
    wrong.hidden = !text;
    if (text) wrong.scrollIntoView({ block: 'nearest' });
  }

  function check() {
    let first = null;
    const bad = (box, text, el) => {
      box?.wrong(text);
      first = first || { text, el };
    };
    if (!old && !state.fresh && !person()) bad(whoField, state.customer ? 'Nobody in the book has this name. Pick from the list, or add a new customer.' : 'Choose a customer.', whoField);
    if (!old && state.fresh && !state.fresh.name.trim()) bad(null, 'Type the new customer’s name.', who);
    if (!isDate(state.from)) bad(fromField, 'Choose the day it goes out.', from);
    if (!isDate(state.to)) bad(toField, 'Choose the day it comes back.', to);
    else if (state.to < state.from) bad(toField, 'It can’t come back before it goes out.', to);
    if (!state.lines.length) bad(null, 'Add at least one item.', adder.box);
    const short = state.lines.find((l) => free[l.itemId] !== undefined && l.qty - (l.back || 0) > free[l.itemId]);
    if (short) bad(null, `There are not enough of ${short.name} on these dates.`, lines);
    if (state.zone !== 'collect' && !state.address.trim()) bad(addressField, 'Type the address to deliver to.', address);
    if (!(percent() >= 0 && percent() <= 100)) bad(discountField, 'Type a number between 0 and 100.', discount);
    if (Number.isNaN(estimate().deposit) || estimate().deposit < 0) bad(depositField, 'Type an amount such as 50.', deposit);
    return first;
  }

  const save = button(old ? 'Save changes' : 'Save booking', { kind: 'main big' });
  save.addEventListener('click', async () => {
    if (save.disabled) return;
    fail('');
    const first = check();
    if (first) {
      fail(first.text);
      first.el?.scrollIntoView({ block: 'center' });
      return;
    }
    const values = {
      from: state.from, to: state.to, discount: percent(), deposit: estimate().deposit, note: state.note,
      lines: state.lines.map(({ itemId, qty, back }) => ({ itemId, qty, back })),
      delivery: { zone: state.zone, address: state.address },
    };
    save.disabled = true;
    try {
      if (old) {
        await api.put(`/bookings/${old.id}`, { ...old, ...values });
        say(`${old.id} is changed.`);
        app.go(`bookings/${old.id}`);
      } else {
        const buyer = state.fresh ? { newCustomer: state.fresh } : { customerId: person().id };
        localStorage.removeItem(DRAFT);
        const { booking } = await api.post('/bookings', { ...values, ...buyer });
        say(`${booking.id} is in the book.`);
        app.go(`bookings/${booking.id}`);
      }
    } catch (err) {
      fail(err.message, err.data?.changed ? button('Open it as it is now', { kind: 'small', onclick: () => app.refresh() }) : '');
      if (err.data?.short) readFree();
    } finally {
      save.disabled = false;
    }
  });

  if (draft) {
    const startAgain = button('Start again', { kind: 'small', onclick: () => { localStorage.removeItem(DRAFT); app.refresh(); } });
    page.append(h('div.notice', h('p', `This is the draft you began, kept at ${draft.at}.`), startAgain));
  }
  if (old) app.guard(() => changed);

  const part = (title, ...inside) => h('section.card.part', h('h2', title), ...inside);
  put(page,
    h('header.head', h('div', h('h1', old ? `Change ${old.id}` : 'New booking'),
      isOut ? h('p.soft', 'It is out, so only the day it comes back, the discount and the note can change.') : null),
    old ? h('a', { class: 'btn plain', href: `#/bookings/${old.id}` }, h('span', 'Back to the booking')) : null),
    h('div.split',
      h('div.stack',
        part('Who', who),
        part('When', h('div.grid', fromField, toField, daysNote)),
        part('What', isOut ? null : adder.wrap, lines,
          old ? null : h('p.hint', 'Items you add are held for you for 20 minutes while you finish the booking.')),
        part('Getting it there', ways, addressField, h('p.hint', `Delivery is free when the hire comes to ${money(freeFrom)} or more after the discount.`)),
        part('Money and notes', h('div.grid', discountField, depositField, field('Note', note, { wide: true, hint: 'Gate codes, who to ask for, where to leave it' })))),
      h('aside.card.part.side-sum', h('h2', 'What it comes to'), sum, wrong, save, kept)));

  drawWho();
  drawWays();
  drawLines();
  await readFree();
}
