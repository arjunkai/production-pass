import { api } from '../api.js';
import { ask, button, field, h, icon, input, link, mark, once, pounds, put, say, select, tile } from '../dom.js';
import { count, day, longDay, moment, money, pence, range, typed } from '../format.js';
import { cancelShare, daysFrom, lateCharge, lateDays, zoneName } from '../rules.js';
import { app } from '../main.js';
import { reminderButton } from './today.js';

const KIND = { hire: 'Hire', deposit: 'Deposit', refund: 'Given back', 'deposit back': 'Deposit given back' };

function takePayment({ booking, sums }) {
  const kinds = [];
  if (sums.owed > 0) kinds.push(['hire', `The hire, ${money(sums.owed)} to pay`]);
  if (sums.depositDue > 0) kinds.push(['deposit', `The deposit, ${money(sums.depositDue)} to pay`]);
  const left = { hire: sums.owed, deposit: sums.depositDue };
  const what = select(kinds, kinds[0][0]);
  const amount = pounds({ value: typed(left[what.value]) });
  what.addEventListener('change', () => { amount.value = typed(left[what.value]); });
  const how = select([['Card', 'Card'], ['Cash', 'Cash'], ['Bank transfer', 'Bank transfer']], 'Card');
  return ask({
    title: 'Take a payment', action: 'Record payment',
    body: h('div.dlg-body.grid', field('What it is for', what, { wide: true }), field('Amount (£)', amount), field('How', how)),
    run: async () => {
      const p = pence(amount.value);
      if (!(p > 0)) throw new Error('Type an amount above zero, such as 25.00.');
      await api.post(`/bookings/${booking.id}/payments`, { kind: what.value, amount: p, how: how.value });
      say(`${money(p)} recorded.`);
      app.refresh();
      return true;
    },
  });
}

function cancelBooking({ booking, terms, today }) {
  const why = input({ maxlength: 200 });
  const n = daysFrom(today, booking.from);
  const when = n > 0 ? `It goes out in ${count(n, 'day')}` : 'It goes out today or was due out before';
  const share = cancelShare(n);
  const says = !share ? `${when}, so nothing is charged.`
    : `${when}, so ${share === 100 ? 'all' : 'half'} of the hire is charged: ${money(terms.fee)}.`;
  const back = terms.back + terms.deposit;
  return ask({
    title: `Cancel ${booking.id}?`, action: 'Cancel the booking', kind: 'danger', close: 'Keep it',
    body: h('div.dlg-body',
      h('p', says),
      back ? h('p', `${money(back)} goes back to the customer.`) : null,
      terms.owes ? h('p', `${money(terms.owes)} is then still to pay.`) : null,
      field('Why (if they said)', why),
      h('p.soft', 'Changed your mind later? Find it in Bookings under Cancelled and bring it back.')),
    run: async () => {
      await api.post(`/bookings/${booking.id}/cancel`, { why: why.value });
      say(`${booking.id} is cancelled.`);
      app.refresh();
      return true;
    },
  });
}

async function takeBack({ booking, today }) {
  const known = new Map((await api.get('/items')).map((i) => [i.id, i]));
  const rows = booking.lines
    .map((l, at) => ({ l, at, item: known.get(l.itemId), left: l.qty - l.back }))
    .filter(({ item, left }) => item && left > 0);
  if (!rows.length) {
    say('There is nothing left to bring back on this booking.');
    return null;
  }
  const on = input({ type: 'date', value: today, min: booking.from, max: today });
  const lateNote = h('p.late-note');
  const read = () => rows.map((r) => ({
    line: r.at, qty: Number(r.qty.value), damage: r.broken.checked ? pence(r.cost.value) : 0, why: r.broken.checked ? r.why.value : '',
  }));
  const drawLate = () => {
    const days = on.value ? lateDays(booking.to, on.value) : 0;
    const extra = rows.reduce((sum, r) => (Number(r.qty.value) > 0 ? sum + lateCharge(r.l, days) : sum), 0);
    lateNote.textContent = days ? `${count(days, 'day')} late. ${money(extra)} is charged at the price for a day.` : 'On time, so nothing is charged for being late.';
    lateNote.classList.toggle('due', days > 0);
  };
  const list = h('ul.dlg-rows', rows.map((r) => {
    r.qty = input({ value: String(r.left), inputmode: 'numeric', class: 'qty', 'aria-label': `How many of ${r.l.name} came back` });
    r.qty.addEventListener('input', drawLate);
    r.broken = h('input', { type: 'checkbox' });
    r.cost = pounds({ placeholder: '0.00', 'aria-label': `Damage charge for ${r.l.name} in pounds` });
    r.why = input({ placeholder: 'What is damaged', 'aria-label': `What is damaged on ${r.l.name}`, maxlength: 200 });
    const more = h('div.damage', { hidden: true }, h('span', '£'), r.cost, r.why, h('span.soft', `Replacing one costs ${money(r.item.replace)}`));
    r.broken.addEventListener('change', () => { more.hidden = !r.broken.checked; if (r.broken.checked) r.cost.focus(); });
    return h('li', tile(r.item.icon),
      h('div.line-name', h('strong', r.l.name), h('p.soft', `${r.left} still out`)),
      h('label.back-qty', 'Back now', r.qty),
      h('label.tick', r.broken, h('span', 'Damaged')),
      more);
  }));
  on.addEventListener('change', drawLate);
  drawLate();
  return ask({
    title: 'Take items back', lead: `Due back ${longDay(booking.to)}`, action: 'Save what came back',
    body: h('div', h('div.dlg-top', field('Came back on', on), lateNote), list),
    run: async () => {
      const lines = read();
      if (lines.some((l) => !Number.isInteger(l.qty) || l.qty < 0)) throw new Error('Type whole numbers for what came back.');
      if (lines.some((l) => l.qty > 0 && !(l.damage >= 0))) throw new Error('Type the damage charge in pounds, such as 25.00.');
      const { booking: b, sums } = await api.post(`/bookings/${booking.id}/back`, { on: on.value, lines });
      const given = b.payments.filter((p) => p.kind === 'deposit back').at(-1);
      say(b.status === 'returned'
        ? `Everything is back. ${given ? `${money(given.amount)} of the deposit goes back to the customer.` : sums.kept ? 'All of the deposit is kept for the charges.' : ''}`
        : 'Saved. The rest is still out.');
      app.refresh();
      return true;
    },
  });
}

function issueInvoice({ booking, customer }) {
  return ask({
    title: `Issue the invoice for ${booking.id}?`, action: 'Issue invoice',
    lead: 'An issued invoice doesn’t change, whatever changes in the book afterwards.',
    body: h('div.dlg-body', h('p', customer.email
      ? `A copy is emailed to ${customer.name} at ${customer.email} as soon as you issue it.`
      : `There is no email for ${customer.name}, so print it to post or hand over.`)),
    run: async () => {
      const invoice = await api.post(`/bookings/${booking.id}/invoice`);
      say(customer.email ? `${invoice.id} is issued and on its way to ${customer.email}.` : `${invoice.id} is issued.`);
      app.go(`invoices/${invoice.id}`);
      return true;
    },
  });
}

export default async function booking(page, { id, query }) {
  const all = await api.get(`/bookings/${id}`);
  const { booking: b, sums: s, customer: c, late, today, invoice } = all;

  const handOver = button(b.delivery.zone === 'collect' ? 'Hand over' : 'Send out', {
    kind: 'main', onclick: once(async () => {
      await api.post(`/bookings/${b.id}/out`);
      say(`${b.id} is out with ${c.name}.`);
      await app.refresh();
    }),
  });
  const pay = (kind) => button('Take payment', { kind, onclick: () => takePayment(all) });
  const mayPay = s.owed > 0 || s.depositDue > 0;
  const actions = [];
  if (b.status === 'booked') {
    if (b.from <= today) actions.push(handOver);
    if (mayPay) actions.push(pay(b.from <= today ? 'plain' : 'main'));
  }
  if (b.status === 'out') {
    actions.push(button('Take items back', { kind: 'main', onclick: () => takeBack(all).catch((err) => say(err.message)) }));
    if (mayPay) actions.push(pay('plain'));
  }
  if (b.status === 'returned') {
    actions.push(invoice ? link(`See ${invoice}`, `#/invoices/${invoice}`, { icon: 'invoices' }) : button('Issue invoice', { kind: mayPay ? 'plain' : 'main', icon: 'invoices', onclick: () => issueInvoice(all) }));
    if (mayPay) actions.push(pay('main'));
  }
  if (b.status === 'cancelled' && mayPay) actions.push(pay('main'));
  if (b.status === 'booked' || b.status === 'out') actions.push(link('Change', `#/bookings/${b.id}/change`));
  if (b.status === 'booked') actions.push(button('Cancel booking', { onclick: () => cancelBooking(all) }));

  const fact = (name, ...value) => [h('dt', name), h('dd', value)];
  const row = (name, value, cls) => [h('dt', { class: cls || '' }, name), h('dd', { class: cls || '' }, value)];
  const lines = h('div.scroll-x', h('table.plain-table',
    h('thead', h('tr', h('th', 'Item'), h('th.num', 'How many'), h('th.num', 'A day'), h('th.num', 'A week'), b.status === 'out' ? h('th.num', 'Back') : null)),
    h('tbody', b.lines.map((l) => h('tr', h('td', l.name), h('td.num', String(l.qty)), h('td.num', money(l.day)), h('td.num', money(l.week)),
      b.status === 'out' ? h('td.num', `${l.back} of ${l.qty}`) : null)))));

  const sum = h('dl.sum',
    b.status === 'cancelled'
      ? [row('Hire that was booked', money(s.net), 'soft'), row('Charged for cancelling', money(s.total), 'big')].flat()
      : [row(`Hire for ${count(s.days, 'day')}`, money(s.hire)),
        s.off ? row(`Discount of ${b.discount}%`, `−${money(s.off)}`) : [],
        b.delivery.zone === 'collect' ? [] : row('Delivery', s.delivery ? money(s.delivery) : 'Free'),
        row('Total', money(s.total), 'big')].flat(),
    row('Paid', money(s.paid)),
    s.over ? row('Paid too much', money(s.over), 'due') : null,
    row('To pay', s.owed > 0 ? money(s.owed) : 'Nothing', s.owed > 0 ? 'due' : ''));

  const depositRows = [
    ...(b.status === 'booked' ? row('Asked for', money(b.deposit)) : []),
    ...(b.status === 'booked' || b.status === 'out' ? row('Held now', money(s.held)) : []),
    ...b.charges.flatMap((ch) => row(ch.text, money(ch.amount))),
    ...(s.kept ? row('Kept for charges', money(s.kept)) : []),
    ...b.payments.filter((p) => p.kind === 'deposit back').flatMap((p) => row('Given back', money(p.amount))),
  ];

  put(page,
    h('header.head',
      h('div', h('a.crumb', { href: '#/bookings' }, icon('back', 16), 'Bookings'),
        h('h1', b.id, ' ', mark(late ? 'late' : b.status, late ? `${count(daysFrom(b.to, today), 'day')} late` : null)),
        h('p.soft', h('a', { href: `#/customers/${c.id}` }, c.name), ` · ${c.phone}`, c.account ? ' · on account' : '')),
      h('div.row', actions)),
    b.status === 'cancelled' ? h('div.notice', h('p', `Cancelled on ${longDay(b.cancelled.on)}${b.cancelled.why ? `: ${b.cancelled.why}` : '.'}`)) : null,
    h('div.split',
      h('div.stack',
        h('section.card.part', h('h2', 'The hire'),
          h('dl.facts', fact('Dates', range(b.from, b.to)), fact('Getting it there', zoneName(b.delivery.zone)),
            b.delivery.address ? fact('Deliver to', b.delivery.address) : null,
            b.returned ? fact('Came back', day(b.returned)) : null,
            b.note ? fact('Note', h('div.note-text', b.note)) : null),
          lines),
        h('section.card.part', h('h2', 'Payments'),
          b.payments.length ? h('ul.moves', b.payments.map((p) => h('li', h('span', KIND[p.kind], h('span.soft', ` · ${p.how}`)), h('span.soft', moment(p.at)),
            h('strong.num', `${p.kind === 'refund' || p.kind === 'deposit back' ? '−' : ''}${money(p.amount)}`)))) : h('p.none', 'Nothing paid yet.')),
        h('section.card.part', h('h2', 'What happened'),
          h('ul.moves', [...b.history].reverse().map((e) => h('li', h('span', e.text), h('span.soft', moment(e.at))))))),
      h('div.stack',
        h('aside.card.part', h('h2', 'Money'), sum,
          s.over && b.status !== 'cancelled' ? button(`Give ${money(s.over)} back`, { kind: 'small', onclick: once(async () => {
            await api.post(`/bookings/${b.id}/refund`);
            say(`${money(s.over)} recorded as given back.`);
            await app.refresh();
          }) }) : null),
        depositRows.length ? h('aside.card.part', h('h2', 'Deposit and charges'), h('dl.sum', depositRows)) : null,
        h('aside.card.part', h('h2', 'Texts'),
          all.reminder ? h('div.row', reminderButton(b.id, all.reminder)) : h('p.soft', b.status === 'booked' || b.status === 'out' ? 'A reminder can go out from the day before.' : 'No more reminders for this booking.'),
          all.texts.length ? h('ul.moves', all.texts.map((t) => h('li', h('span', t.kind === 'out' ? 'It goes out soon' : 'It is due back', h('span.soft', ` · to ${t.to}`)),
            h('span.soft', t.state === 'sent' ? `Sent ${moment(t.at)}` : 'Waiting to go')))) : null))),
  );

  if (query.back && b.status === 'out') {
    history.replaceState(null, '', `#/bookings/${b.id}`);
    setTimeout(() => takeBack(all), 0);
  }
}
