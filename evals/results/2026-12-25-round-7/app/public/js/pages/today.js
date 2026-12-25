import { api } from '../api.js';
import { button, empty, h, icon, link, mark, once, put, say } from '../dom.js';
import { count, day, itemsLine, longDay, money } from '../format.js';
import { daysFrom, zoneName } from '../rules.js';
import { app } from '../main.js';

export function reminderButton(id, reminder) {
  if (!reminder) return null;
  if (reminder.state === 'sent') return h('span.told', icon('text', 16), `Reminder sent ${reminder.at.slice(11, 16)}`);
  if (reminder.state === 'waiting') return h('span.told.wait', icon('text', 16), 'Reminder waiting to go');
  return button('Send reminder', {
    icon: 'text', kind: 'small',
    onclick: once(async () => {
      const t = await api.post(`/bookings/${id}/text`);
      say(t.state === 'sent' ? `Reminder sent to ${t.to}.` : 'The text service isn’t answering. The text is kept and goes as soon as it does.');
      await app.refresh();
    }),
  });
}

function row(b, act, extra) {
  const place = b.zone === 'collect' ? null : h('p.place', icon('truck', 16), h('span', b.address || zoneName(b.zone)));
  return h('li.job',
    h('div.job-who',
      h('a', { href: `#/bookings/${b.id}` }, b.customer),
      h('p.soft', `${b.id} · ${b.phone}`)),
    h('div.job-what', h('p', itemsLine(b.lines.filter((l) => l.back < l.qty).map((l) => ({ ...l, qty: l.qty - l.back })))), place),
    h('div.job-act', extra, act));
}

const owes = (b) => {
  if (b.account) return h('span.soft', 'On account');
  const left = [b.owed > 0 ? `${money(b.owed)} to pay` : '', b.depositDue ? `${money(b.depositDue)} deposit` : ''].filter(Boolean);
  return left.length ? h('span.due', left.join(' and ')) : h('span.fine', 'Paid');
};

export default async function today(page) {
  const t = await api.get('/today');

  const handOver = (b) => button(b.zone === 'collect' ? 'Hand over' : 'Send out', {
    kind: 'main small',
    onclick: once(async () => {
      await api.post(`/bookings/${b.id}/out`);
      say(`${b.id} is out with ${b.customer}.`);
      await app.refresh();
    }),
  });
  const takeBack = (b) => link('Take back', `#/bookings/${b.id}?back=1`, { kind: 'main small' });

  const part = (title, rows, draw, none) => h('section.card.jobs',
    h('header', h('h2', title), h('span.tally', String(rows.length))),
    rows.length ? h('ul', rows.map(draw)) : h('p.none', none));

  const lateBy = (b) => {
    const n = daysFrom(b.to, t.today);
    return h('span.mark.late', `${count(n, 'day')} late`);
  };

  const figure = (n, words, tone) => h('div.figure', { class: n && tone ? tone : '' }, h('strong', String(n)), h('span', words));
  const quiet = !t.goingOut.length && !t.comingBack.length && !t.late.length;

  put(page,
    h('header.head', h('div', h('h1', 'Today'), h('p.soft', longDay(t.today))), link('New booking', '#/new', { icon: 'add', kind: 'main' })),
    h('div.figures',
      figure(t.goingOut.length, 'going out'), figure(t.comingBack.length, 'coming back'),
      figure(t.late.length, 'late', 'hot'), figure(t.tomorrowOut.length + t.tomorrowBack.length, 'to get ready for tomorrow')),
    quiet ? empty('A quiet day', 'Nothing goes out or comes back today.', link('See all bookings', '#/bookings')) : null,
    t.late.length ? part('Late', t.late, (b) => row(b, takeBack(b), [lateBy(b), reminderButton(b.id, b.reminder)])) : null,
    quiet ? null : part('Going out', t.goingOut, (b) => row(b, handOver(b), [b.from < t.today ? mark('late', `Since ${day(b.from)}`) : null, owes(b)]), 'Nothing left to go out today.'),
    quiet ? null : part('Coming back', t.comingBack, (b) => row(b, takeBack(b)), 'Nothing left to come back today.'),
    part('Tomorrow: going out', t.tomorrowOut, (b) => row(b, reminderButton(b.id, b.reminder), owes(b)), 'Nothing goes out tomorrow.'),
    part('Tomorrow: coming back', t.tomorrowBack, (b) => row(b, reminderButton(b.id, b.reminder)), 'Nothing is due back tomorrow.'),
  );
}
