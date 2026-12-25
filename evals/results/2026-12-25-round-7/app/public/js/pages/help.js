import { h } from '../dom.js';
import { money } from '../format.js';
import { app } from '../main.js';

export default async function help(page) {
  const { freeFrom, vatRate, shop } = app.boot;
  const parts = [
    ['Prices', [
      'The day it goes out and the day it comes back both count: Friday to Sunday is three days.',
      'Up to six days, every day costs the price for a day, but never more than the price for a week.',
      'From seven days, every full week costs the price for a week and the days left over cost the price for a day. The days left over never cost more than one more week.',
      'A booking keeps the prices of the day it was made. When you change a price under Items, it is for new bookings, and for items you add to a booking later.',
    ]],
    ['Discount and delivery', [
      'A discount comes off the hire. It doesn’t come off delivery, late charges or damage.',
      `Delivery is free when the hire comes to ${money(freeFrom)} or more after the discount. You can change this in Settings.`,
    ]],
    ['Paying and deposits', [
      'Nothing goes out until the hire and the deposit are paid. Customers with an account pay on the invoice instead, within 30 days, and leave no deposit.',
      'A deposit is the customer’s money. It is held until everything is back and is never counted as money taken.',
      'Late and damage charges come out of the deposit, and what is left goes back to the customer. If the charges come to more than the deposit, the rest is added to what the customer has to pay.',
    ]],
    ['Taking things back', [
      'Open the booking and press Take items back. If only some came back, type how many. The booking stays out until the last one is in.',
      'If something was dropped off on an earlier day, choose that day under Came back on. Coming back early doesn’t make the hire cheaper.',
    ]],
    ['Late returns', [
      'Every day after the day it was due costs the price for a day, for each thing that is still out. A discount doesn’t count here.',
      'Late charges stop once they reach what it costs to replace the thing. Nobody pays more than a new one for keeping it too long.',
      'Something that is late counts as out until it is back, so the book won’t promise it to somebody else.',
    ]],
    ['Cancelling', [
      'Three days or more before it goes out, cancelling costs nothing. One or two days before, half of the hire is charged. On the day itself or later, all of it is.',
      'The deposit always goes back in full, and delivery is never charged.',
      'A text that is still waiting for a cancelled booking is not sent.',
    ]],
    ['VAT and invoices', [
      `Every price in the book includes VAT, now at ${vatRate}%. The invoice shows how much of the total it is.`,
      'Damage charges are outside VAT, so they have a line of their own.',
      'An issued invoice never changes, not even when the VAT rate does.',
    ]],
    ['Reminders by text', [
      'From the day before, you can send a customer a reminder that their hire goes out or is due back. Press Send reminder on Today or on the booking.',
      'If the text service doesn’t answer, the text waits here and the book tries again every 30 seconds until it goes. A customer never gets the same reminder twice.',
      'Texts only reach mobiles. If the text service turns a number down, the book says so and you can ring the customer instead.',
    ]],
    ['Two people at once', [
      'You can have the book open at the counter and in the yard. The stock is checked again at the moment a booking is saved, so the last one can’t go to two customers.',
      'If somebody else changed a booking while you were changing it, the book tells you, and nothing they did is overwritten.',
    ]],
    ['Drafts', [
      'A new booking you began is kept in this browser until it is in the book or you press Start again. You can look something up and come back to it.',
      'Changes to a booking that is already in the book are not kept. The page asks before you leave it.',
    ]],
    ['Keys', [
      'Press n for a new booking, and / to go to the search box on Bookings, Items, Customers and Invoices.',
    ]],
  ];
  const id = (title) => `help-${title.toLowerCase().replace(/\W+/g, '-')}`;
  page.append(
    h('header.head', h('div', h('h1', 'Help'), h('p.soft', `The rules ${shop.name} works by, and how the book follows them`))),
    h('div.split.help',
      h('div.stack', parts.map(([title, lines]) => h('section.card.part', { id: id(title) }, h('h2', title), lines.map((l) => h('p', l))))),
      h('nav.card.part.side-sum', { 'aria-label': 'On this page' }, h('h2', 'On this page'),
        parts.map(([title]) => h('button', { type: 'button', class: 'btn link', onclick: () => {
          document.getElementById(id(title)).scrollIntoView({ block: 'start', behavior: 'smooth' });
        } }, h('span', title))))));
}
