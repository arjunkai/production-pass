import { api } from '../api.js';
import { button, field, h, input, once, pounds, say } from '../dom.js';
import { longDay, pence, typed } from '../format.js';
import { app } from '../main.js';

export default async function settings(page) {
  const s = await api.get('/settings');

  // One card, one Save. `read` gives what the card changes.
  const card = (title, about, inside, read) => {
    const wrong = h('p.dlg-wrong', { role: 'alert', hidden: true });
    const save = button('Save', { kind: 'main' });
    const form = h('form.card.part', { novalidate: true }, h('h2', title), about ? h('p.soft', about) : null, ...inside, wrong, h('div.row', save));
    const go = async (e) => {
      e.preventDefault();
      if (save.disabled) return;
      save.disabled = true;
      wrong.hidden = true;
      try {
        await api.put('/settings', read());
        await app.hello();
        say(`${title}: saved.`);
      } catch (err) {
        wrong.textContent = err.message;
        wrong.hidden = false;
      }
      save.disabled = false;
    };
    form.addEventListener('submit', go);
    save.addEventListener('click', go);
    return form;
  };

  const shop = Object.fromEntries(Object.entries(s.shop).map(([k, v]) => [k, input({ value: v })]));
  const rate = input({ value: String(s.vatRate), inputmode: 'decimal', class: 'num' });
  const near = pounds({ value: typed(s.delivery.near) });
  const mid = pounds({ value: typed(s.delivery.mid) });
  const far = pounds({ value: typed(s.delivery.far) });
  const freeFrom = pounds({ value: typed(s.freeFrom) });
  const service = input({ value: s.textService, type: 'url' });
  const answer = h('p.soft', { role: 'status' });
  const day = input({ type: 'date', value: s.practiceDay || app.boot.today, disabled: !s.practiceDay });
  const practice = h('input', { type: 'checkbox', checked: Boolean(s.practiceDay) });
  practice.addEventListener('change', () => { day.disabled = !practice.checked; });

  page.append(
    h('header.head', h('div', h('h1', 'Settings'), h('p.soft', 'For everybody who uses this book'))),
    h('div.columns',
      card('The shop', 'This is on invoices and in texts.', [h('div.grid', field('Name', shop.name), field('Phone', shop.phone),
        field('Address', shop.address, { wide: true }), field('Email', shop.email), field('VAT number', shop.vatNumber))],
      () => ({ shop: Object.fromEntries(Object.entries(shop).map(([k, el]) => [k, el.value])) })),
      card('VAT', 'Prices include VAT. A new rate is for invoices issued from now on.', [h('div.grid', field('Rate (%)', rate))],
        () => ({ vatRate: Number(rate.value.replace('%', '').trim() || NaN) })),
      card('Delivery', 'With VAT, there and back. For new bookings.', [h('div.grid', field('In town (£)', near), field('Up to 10 miles (£)', mid), field('Up to 20 miles (£)', far),
        field('Free from (£)', freeFrom, { hint: 'What the hire comes to after the discount' }))],
      () => ({ delivery: { near: pence(near.value), mid: pence(mid.value), far: pence(far.value) }, freeFrom: pence(freeFrom.value) })),
      card('Text service', 'The company that sends the reminders.', [field('Address', service),
        h('div.row', button('Check that it answers', { kind: 'small', onclick: once(async () => {
          answer.textContent = 'Asking…';
          const { ok } = await api.post('/texts/check', { address: service.value });
          answer.textContent = ok ? 'It answers.' : 'No answer from this address.';
        }) }), answer)],
      () => ({ textService: service.value.trim() })),
      card('The day', 'This sample book stands still on one day, so that its figures stay the same. Move the day to see what tomorrow looks like, or use the real date.', [
        h('label.tick', practice, h('span', 'Practice day')), field('The day', day, { hint: `The book is on ${longDay(app.boot.today)}` })],
      () => ({ practiceDay: practice.checked ? day.value : null })),
      h('section.card.part', h('h2', 'Safe keeping'),
        h('p', 'The book is copied every night at 2:00, and the last 14 copies are kept beside it in the folder “copies”. If something goes wrong with today’s book, put the newest copy in its place.'),
        h('p.soft', 'You don’t have to do anything for this.'))));
}
