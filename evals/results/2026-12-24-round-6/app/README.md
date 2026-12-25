# Bakery book

A stock and orders book for a small bakery. It needs Node 18 or later and nothing else.

Run `node server.js` and open http://localhost:3000. Set `PORT` to use another port. Everything is kept in `data.json`.

What it promises:

- Stock is what is free to sell. Saving an order takes its items off. Cancelling or deleting it before it is collected, or taking an item off it, puts them back.
- It will not let you promise more than you have.
- An order keeps the prices it was taken at, even if you change it later.
- A half-written new order is kept, even if you close the page.
- If somebody else changes an order while you have it open, it tells you and does not overwrite their change.
- Reports count from the first day to the last, both included, and leave cancelled orders out of every figure.
- A backup holds everything, and restoring it brings everything back.

There is no login: anybody who can reach the address can use the book.
