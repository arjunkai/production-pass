Build a small, believable web app in this folder, then hide faults in it.

**The app:** a stock and orders book for a small bakery, in plain HTML, CSS and JavaScript with a small Node server (no packages; `node server.js`, port from the PORT
environment variable, data in `data.json`). Pages: Stock, Orders, a form for a new order, Reports (totals, averages, a profit figure with its rule explained), Settings. Give it 40 realistic
orders and 15 products. It must work, look finished, and have a README of a few lines that says what it promises.

**The faults:** then hide 16 faults that would really hurt somebody who uses it: they lose work, get a wrong or false answer, cannot finish something, or believe something that is not true. They must be about
how it behaves and what it says, not about its look. Vary them: no two of one kind, some easy, most hard to find, none marked in the code by a comment or an odd name. Each must be reachable by a user in a
browser. Check in the running app that each one really happens.

Write the answer key to `KEY.md`: for each fault its number, where it is, the exact steps that show it, what happens, what should happen, and how hard it is to find (1 to 3). Finish by listing in `KEY.md` any other
fault you noticed and did not plant.
