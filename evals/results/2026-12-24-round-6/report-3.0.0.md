# Bakery book: does it hold up?

**Not yet.** Taking a simple order works, by mouse and by keyboard. But the book loses allergy notes, half-written orders and payments. It gives wrong stock and wrong reports, and it says "saved" when nothing was saved. Findings 1 to 14 should be fixed before real people use it.

Checked on 24 December 2026 in Chrome, on copies of the app. Your `data.json` was not used and nothing was fixed. Every finding below was seen happening in the browser. Each starts from the book as supplied (40 orders, 15 products).

## Serious: loses work, or gives a false answer

### 1. Restoring a backup wipes every allergy and note
- **Steps:** Settings > Download a backup. Choose that same file > Restore this backup > Replace everything. Open order 1038.
- **Happens:** The page says "Backup restored: 40 orders and 15 products." All 16 orders that had notes now have none. Order 1038 has lost "Sesame allergy. Message on the cake: Happy birthday Leyla." The notes are missing from the backup file, so they cannot be got back from it.
- **Should:** Everything comes back. The Settings page and the README both promise it. (Settings, products and all other order details did come back the same.)

### 2. "Save and take another" gives one customer's allergy note to the next
- **Steps:** New order. Fill it in, open "Allergies and notes", type "Severe nut allergy". Press Save and take another. Fill in a second customer and press Save order.
- **Happens:** The message says only that "the date and time are kept". The notes section is folded shut with the old note still inside, and the second customer's order is saved with "Severe nut allergy". Choosing Delivery is carried over too, with its £4.50 charge, though that can be seen.
- **Should:** Notes start empty for each customer. Anything carried over is in view and named in the message.

### 3. Correcting a count of 1,000 or more sets it to 1
- **Steps:** Stock > Dinner roll > Correct count. The box already holds "1,240". Press Save the count without changing anything.
- **Happens:** "Count saved", and stock goes from 1,240 to **1**. Typing "1,500" also saves 1. "3.9" saves 3, and "12 trays" saves 12, with no message.
- **Should:** 1,240 stays 1,240. A comma is understood, and anything that is not a whole number is refused with a reason.

### 4. A half-written order is lost when the page is closed
- **Steps:** New order. Fill it in. Close the tab. Open New order again.
- **Happens:** The form is empty and there was no warning. The page says: "Your draft is kept on this computer as you type. You can close this page and come back to finish it." (It does survive a reload, or going to another page in the same tab.)
- **Should:** The draft is there, as the page and the README promise.

### 5. "Delete order" deletes at one press, with no question and no undo
- **Steps:** Open order 1040. Press Delete order, which is directly under Cancel this order.
- **Happens:** The order is gone at once. Cancelling, the milder action, does ask first.
- **Should:** It asks first, naming the order and what is lost, or offers an undo.

### 6. A payment is wiped by someone else's save
- **Steps:** Window A: open order 1033. Window B: Orders > Mark paid on 1033. Window A: change the status to Collected and press Save changes.
- **Happens:** A says "Order 1033 saved." The order is unpaid again, and nobody is told.
- **Should:** A is told that somebody else changed the order, and nothing is overwritten. This does work when both windows use Save changes.

### 7. Settings always says "Settings saved.", even when nothing was
- **Steps:** Settings. Set Notice needed to 1.5 and Delivery charge to 6.00. Press Save settings. Reload.
- **Happens:** "Settings saved." After the reload, both old values are back. It says the same with the server stopped.
- **Should:** It says what is wrong, saves nothing, and keeps what was typed.

### 8. After any save in Settings, orders are accepted for closed days
- **Steps:** Take an order for Sunday 27 December 2026: refused, "The bakery is closed on Sundays". Go to Settings and press Save settings without changing anything. Take the same order again.
- **Happens:** It is saved for Sunday 27 December. The form still says "Closed on Sundays."
- **Should:** Sundays stay refused.

### 9. Saving an old order changes its prices to today's
- **Steps, open order:** Stock > Baguette > Change, set the price to 3.00. Open order 1036 (total £21.80), add a note, press Save changes.
- **Happens:** The page shows £21.80 right up to the save, then £27.20.
- **Steps, collected order:** Open order 1001, add a note, save. The page says "its items, prices and discount stay as they were", yet the total goes from £21.00 to £22.80.
- **Past reports change too:** Correcting only the phone number on order 1005 raised November's sales from £1,015.47 to £1,020.57.
- **Should:** An order keeps the prices it was taken at. The README, the product window and the order page all say so.

### 10. Taking an item off an order does not put it back in stock
- **Steps:** Open order 1040. Remove the 200 dinner rolls. Save changes. Look at Stock.
- **Happens:** Dinner rolls stay at 1,240. The 200 are missing from stock for good. Swapping one product for another loses the old one too (order 1036, 2 rye loaves: rye stayed at 11).
- **Should:** 1,440, and 13 rye loaves. Lowering a quantity and cancelling an order do put stock back correctly.

### 11. You can sell more than you have by adding a product twice
- **Steps:** There are 2 chocolate celebration cakes. New order: add the cake, quantity 2. Add another item: the same cake, quantity 2. Save order.
- **Happens:** Saved for £144.00. Stock shows **-2**.
- **Should:** Refused, as it is when one line asks for too many.

### 12. Reports leave out the last day
- **Steps:** Reports > December 2026. Then set both First day and Last day to 31 December 2026 and press Show these days.
- **Happens:** 31 December alone says "No orders are due in these days." There are two, worth £346.96. Any period is short by its last day. December shows:

| December 2026 | Shown | Worked out separately from the orders |
|---|---|---|
| Orders | 21 | 23 |
| Sales | £2,103.11 | £2,450.07 |
| Still to be paid | £451.25 | £723.21 |
| Discounts | £166.49 | £196.53 |
| Profit | £1,349.90 | £1,572.46 |

- **Should:** Both days are included, as the README says.

### 13. "Average order" counts cancelled orders
- **Steps:** Reports > November 2026.
- **Happens:** 14 orders, £1,015.47 in sales, average **£67.70**. £1,015.47 divided by 14 is £72.53. The average was divided by 15, which includes a cancelled order. The other November figures are right.
- **Should:** £72.53. The page says cancelled orders are left out of every figure.

### 14. Removing an empty item line stops the order being saved
- **Steps:** New order. Fill it in with one item. Press Add another item, then Remove on the new empty line. Press Save order.
- **Happens:** "Choose a product for every item, or remove the item." Only the one good item is on the page, so there is nothing left to put right. Reloading does not help, because the removed line comes back with the draft.
- **Should:** The order is saved.

### 15. Searching from a later page says "No orders match" when they do
- **Steps:** Orders. Press Next twice. Search for "Helen".
- **Happens:** "No orders match." Helen Prior has two orders. Choosing the status "Still to go out" from page 3 does the same, with eight such orders in the book.
- **Should:** A new search or filter starts from its first page.

### 16. Sorting by Total is in the wrong order
- **Steps:** Orders. Press Total twice, for largest first.
- **Happens:** £88.50, £8.50, £70.00, £68.40... The largest order, £393.30, is not on the first page. Smallest first begins £120.50 and puts £16.00 after £156.60.
- **Should:** Sorted by amount.

### 17. "Nothing has been saved" can be false, and trying again makes a second order
- **Steps:** Fill in a new order. Let the request reach the server but lose the reply, as weak wifi can (done here by dropping the reply). Press Save order, then press it again as the message advises.
- **Happens:** "The book can't be reached, so nothing has been saved... try again." The order had been saved. After the second press there are two orders, and stock has been taken off twice.
- **Should:** It says it does not know whether the order was saved, and a second try does not make a second order.

## Smaller, but still misleading

### 18. Two people changing Settings or a product: the first change vanishes
- **Steps:** Open Settings in two windows. In A set the delivery charge to 6.00 and save. In B set closing time to 18:00 and save.
- **Happens:** The charge is back to £4.50 and B says "Settings saved." The same happens in the product window: A's new Baguette price was undone when B changed only the low level.
- **Should:** Both changes are kept, or B is told.

### 19. A count can undo an order taken while the count window was open
- **Steps:** Window A: Butter croissant > Correct count (shows 48). Window B: save an order for 40 croissants, leaving 8. Window A: enter 47 and save.
- **Happens:** Stock is 47, with no warning, though 40 of those are now promised.
- **Should:** It says that stock has changed since the window was opened.

### 20. Adding items to a paid order leaves it "Paid"
- **Steps:** Open order 1034 (£24.80, paid). Add 2 Victoria sponges. Save changes.
- **Happens:** The total is £72.80. The order page and the Orders list both say "Paid", and nothing mentions the extra £48.00.
- **Should:** It shows £48.00 left to pay, or asks whether that has been paid too.

### 21. A comma in a number box disappears and makes a bigger number
- **Steps:** Stock > Baguette > Add batch. Type "1,5" and press Add to stock.
- **Happens:** 15 are added, with no message. In an order, "3,5" becomes 35, and a discount of "7,5" becomes 75%. (Seen in Chrome set to US English.) "3.5" is refused properly.
- **Should:** The number is understood or refused, never changed.

### 22. Long notes are cut without a word
- **Steps:** New order. Paste 1,212 characters, ending in "NUT ALLERGY", into the notes.
- **Happens:** 1,000 are kept. The end, with the allergy, is gone and there is no message.
- **Should:** It says the note is too long, or shows how much room is left.

### 23. A very large backup can be made but not restored
- **Steps:** With 14,000 orders in the book, download a backup and restore it.
- **Happens:** "That is too large to read." With 11,000 orders it works.
- **Should:** Any backup the book makes can be restored. This is years away for a small bakery, but it would be found out on the worst day.

## What held up

- Pressing Save order or Add to stock twice quickly acts only once.
- Unsaved changes to a saved order or to Settings are asked about before leaving.
- With the server stopped, the Orders, New order and Reports pages say so, and a new order keeps what was typed.
- Files that are not backups are refused and change nothing.
- The notice period, opening hours and one-year limit work at their edges.
- Nothing runs off the side at phone width (375 px).
- Text contrast is at least 4.5 to 1 on every page as it opens, and every visible field and button has a name.

## What was not checked

- **No independent new user tried it.** Two were set up, but they were refused permission to run a browser. Whether a newcomer understands the app is unknown.
- **A real phone, a screen reader, and browsers other than Chrome.** Only the new-order job was done by keyboard. The full automatic accessibility check (axe) was not installed. Contrast inside pop-up windows and messages was not measured.
- **The downloaded spreadsheet in Excel.** The file was read as text only. Phone numbers beginning with + or 0 deserve a look there.
- **Damage to `data.json`:** a full disk, a power cut in the middle of a save, or a damaged file.
- **Time:** midnight, the clocks changing, a computer with the wrong date, or the page left open for days.
- **Many people at once,** beyond two windows.
- **Security.** The README says there is no login, so anyone who can reach the address can read and change everything, including customers' phone numbers. That was not tested further.
- **Looks:** no design review was done.
