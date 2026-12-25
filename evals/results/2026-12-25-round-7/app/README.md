# Hire book

The bookings book of a small shop that hires out tools and party equipment: what goes out, what comes back, and what is owed.

Start it with `node server.js` and open http://localhost:5501 (another port: set `PORT`). There is nothing to install.
Reminders go through a text service. `node sms.js` plays that company on port 5502 (`SMS_PORT`); open that address to see the texts it got and to make it slow, refuse or stop answering. Its address is in Settings.
Everything is kept in `data.json`. The sample book stands still on 28 May 2026; Settings can move the day or use the real date.

What the book promises:

- **Prices** include VAT. The day out and the day back both count. A full week costs the week price, and days beyond it the day price, but never more than one more week. A booking keeps the prices of the day it was made.
- **Discount** comes off the hire only. Delivery is free from £250 of hire, after the discount.
- **Deposits** are held, not earned. Late and damage charges come out of them, the rest goes back, and anything the deposit doesn't cover is owed. Nothing goes out before hire and deposit are paid, except to customers with an account.
- **Late returns** cost the day price for each day and each thing still out, up to the price of replacing it. What is late is out until it is back, and can't be promised to anybody else.
- **Cancelling** is free three days or more before, costs half the hire one or two days before, and all of it from the day itself.
- **Invoices** show the VAT; damage is outside it. An issued invoice never changes.
- **Two people** can use the book at once. Stock is checked again when a booking is saved, and nobody's change is written over by somebody else's.
- **Drafts** of a new booking stay in the browser until the booking is in the book.
- **Texts** wait when the service is down and go when it is back, once each. If the service turns a number down, the book says so.
