import { api } from './api.js';
import { ask, button, h, icon, once, say } from './dom.js';
import { count, longDay } from './format.js';

const PAGES = [
  ['today', 'Today', 'today'],
  ['bookings', 'Bookings', 'bookings'],
  ['new', 'New booking', 'add'],
  ['items', 'Items', 'items'],
  ['customers', 'Customers', 'customers'],
  ['invoices', 'Invoices', 'invoices'],
  ['reports', 'Reports', 'reports'],
  ['settings', 'Settings', 'settings'],
  ['help', 'Help', 'help'],
];

const ROUTES = [
  [/^today$/, 'today', () => import('./pages/today.js')],
  [/^items$/, 'items', () => import('./pages/items.js')],
  [/^bookings$/, 'bookings', () => import('./pages/bookings.js')],
  [/^new$/, 'new', () => import('./pages/bookingform.js')],
  [/^bookings\/([A-Z0-9-]+)$/, 'bookings', () => import('./pages/booking.js')],
  [/^bookings\/([A-Z0-9-]+)\/change$/, 'bookings', () => import('./pages/bookingform.js')],
  [/^customers$/, 'customers', () => import('./pages/customers.js')],
  [/^customers\/([A-Z0-9-]+)$/, 'customers', () => import('./pages/customer.js')],
  [/^invoices$/, 'invoices', () => import('./pages/invoices.js')],
  [/^invoices\/([A-Z0-9-]+)$/, 'invoices', () => import('./pages/invoice.js')],
  [/^reports$/, 'reports', () => import('./pages/reports.js')],
  [/^settings$/, 'settings', () => import('./pages/settings.js')],
  [/^help$/, 'help', () => import('./pages/help.js')],
];

const main = document.getElementById('main');
const strip = document.getElementById('strip');
let turn = 0;
let here = '';
let unsaved = null;

export const app = {
  boot: null,
  go: (path) => {
    unsaved = null;
    if (location.hash === `#/${path}`) show();
    else location.hash = `#/${path}`;
  },
  refresh: () => show({ still: true }),
  // A page with a form gives a test for "something here is not saved".
  guard: (test) => {
    unsaved = test;
  },
  hello: boot,
};

const look = () => document.documentElement.dataset.look;

function setLook(next) {
  document.documentElement.dataset.look = next;
  localStorage.setItem('hire.look', next);
  drawShell();
}

function drawShell() {
  const { shop, today, practice } = app.boot;
  const now = here.split('/')[0].split('?')[0] || 'today';
  const item = ([id, name, pic]) =>
    h('a', { href: `#/${id}`, class: id === now ? 'on' : '', 'aria-current': id === now ? 'page' : null }, icon(pic), h('span', name));
  const other = look() === 'dark' ? 'light' : 'dark';
  const lookButton = () => button(other === 'dark' ? 'Dark' : 'Light', {
    icon: other === 'dark' ? 'moon' : 'sun', kind: 'side-look', 'aria-label': `Use the ${other} look`, onclick: () => setLook(other),
  });
  document.getElementById('side').replaceChildren(
    h('a.shop', { href: '#/today' }, h('img', { src: '/mark.svg', width: 30, height: 30, alt: '' }), h('span', shop.name)),
    h('nav', { 'aria-label': 'Pages' }, PAGES.map(item)),
    h('div.side-foot', h('p', longDay(today)), practice ? h('p.soft', 'Practice day') : null, lookButton()),
  );
  const more = h('button', { type: 'button', class: 'more', onclick: openMore }, icon('more'), h('span', 'More'));
  document.getElementById('tabs').replaceChildren(
    ...PAGES.slice(0, 4).map(([id, name, pic]) => item([id, id === 'new' ? 'New' : name, pic])), more,
  );
}

function openMore() {
  const dlg = h('dialog.sheet', { 'aria-label': 'More pages' },
    h('nav', PAGES.slice(4).map(([id, name, pic]) => h('a', { href: `#/${id}`, onclick: () => dlg.close() }, icon(pic), h('span', name)))),
    h('div.row', button(look() === 'dark' ? 'Light look' : 'Dark look', {
      icon: look() === 'dark' ? 'sun' : 'moon', onclick: () => { setLook(look() === 'dark' ? 'light' : 'dark'); dlg.close(); },
    }), button('Close', { onclick: () => dlg.close() })));
  dlg.addEventListener('close', () => dlg.remove());
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  document.body.append(dlg);
  dlg.showModal();
}

function drawStrip() {
  const n = app.boot.waiting;
  strip.hidden = !n;
  if (!n) return;
  strip.replaceChildren(
    icon('text', 18),
    h('p', h('strong', `${count(n, 'text')} waiting to go. `), 'The text service isn’t answering. The book tries again every 30 seconds.'),
    button('Try now', {
      kind: 'small',
      onclick: once(async () => {
        const { waiting } = await api.post('/texts/try');
        say(waiting ? 'Still no answer from the text service.' : 'The waiting texts have gone.');
        await boot();
      }),
    }),
  );
}

async function boot() {
  app.boot = await api.get('/boot');
  drawShell();
  drawStrip();
}

async function show({ still } = {}) {
  turn += 1;
  const mine = turn;
  const hash = location.hash.replace(/^#\/?/, '') || 'today';
  here = hash;
  const [path, search] = hash.split('?');
  const found = ROUTES.map(([test, , load]) => ({ hit: path.match(test), load })).find((r) => r.hit);
  const page = h('div.page');
  try {
    await boot();
    if (!found) throw new Error('There is no such page.');
    const module = await found.load();
    if (mine !== turn) return;
    await module.default(page, { id: found.hit[1], query: Object.fromEntries(new URLSearchParams(search)) });
  } catch (err) {
    page.replaceChildren(h('div.empty', h('h1', 'This page didn’t open'), h('p', err.message),
      h('div.row', button('Try again', { kind: 'main', onclick: () => show() }), h('a', { class: 'btn plain', href: '#/today' }, h('span', 'Go to Today')))));
  }
  if (mine !== turn) return;
  main.replaceChildren(page);
  const heading = page.querySelector('h1')?.textContent || 'Hire book';
  document.title = app.boot ? `${heading} · ${app.boot.shop.name}` : heading;
  if (!still) {
    window.scrollTo(0, 0);
    main.focus({ preventScroll: true });
  }
}

let settled = location.hash;
window.addEventListener('hashchange', async () => {
  if (location.hash === settled) return;
  if (unsaved?.()) {
    const wanted = location.hash;
    history.replaceState(null, '', settled || '#/today');
    const leave = await ask({
      title: 'Leave without saving?', lead: 'What you changed on this page is not saved yet.',
      action: 'Leave', close: 'Stay here', kind: 'danger', run: () => true,
    });
    if (!leave) return;
    unsaved = null;
    location.hash = wanted;
    return;
  }
  unsaved = null;
  settled = location.hash;
  show();
});

window.addEventListener('beforeunload', (e) => {
  if (unsaved?.()) e.preventDefault();
});

document.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return;
  if (e.target.closest('input, textarea, select')) return;
  if (e.key === 'n') location.hash = '#/new';
  if (e.key === '/') {
    const box = main.querySelector('input[type=search]');
    if (box) {
      e.preventDefault();
      box.focus();
    }
  }
});

setInterval(async () => {
  try {
    const before = app.boot;
    app.boot = await api.get('/boot');
    if (before?.waiting !== app.boot.waiting) drawStrip();
    if (before?.today !== app.boot.today) drawShell();
    // Pages that only show things follow what others do. A page somebody types in is left alone.
    const shows = /^(today|bookings\/[A-Z0-9-]+)$/.test(here.split('?')[0]);
    if (shows && !document.querySelector('dialog[open]') && (before?.saves !== app.boot.saves || before?.today !== app.boot.today)) show({ still: true });
  } catch {
    // The next press says that the book isn't answering.
  }
}, 10000);

show();
