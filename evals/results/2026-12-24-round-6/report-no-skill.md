# Bakery book: check before real use

**It is not ready.** It loses allergy notes, orders and stock, changes prices already agreed, and says things were saved when they were not. Findings 1 to 13 should be settled before anyone relies on it.

Checked on 24 December 2026 in Chrome, on throwaway copies of this folder. Each group of checks started from the `data.json` supplied, and that file was not changed. Every finding below was seen happening. The dates in the steps suit that day, so on another day pick a later open day.

## Loses work or puts a customer at risk

### 1. A backup leaves out every allergy and note, and restoring it wipes them from the book
1. Open order 1032. Its note reads "Nut allergy in the family. Keep away from the almond trays."
2. Settings > **Download a backup**.
3. Choose that file, then **Restore this backup** > **Replace everything**.
4. Open order 1032 or 1038 again.

**Happens:** "Backup restored: 40 orders and 15 products." All 16 orders that had notes now have none. The backup file contains no notes at all, so they cannot be recovered from it. Everything else came back the same.
**Should happen:** The backup holds the notes and restoring brings them back, as the README and the Settings page promise.

### 2. "Save and take another" puts one customer's allergy note on the next customer's order, out of sight
1. New order for Ann First, with the note "Severe nut allergy."
2. **Save and take another**.
3. Fill in Bob Second with a different item, then **Save order**.
4. Open Bob's order.

**Happens:** Bob's order carries "Severe nut allergy." The notes section was folded shut on the second form, and the message says only that "the date and time are kept". The choice of delivery is also kept without being mentioned.
**Should happen:** The next order starts with no notes. Anything that is kept is named and visible.

### 3. "Correct count" turns 1,240 into 1
1. Stock > Dinner roll (1,240 free) > **Correct count**. The box already holds `1,240`.
2. Press **Save the count** without changing anything.

**Happens:** "Count saved", and stock is now 1. Any count typed with a comma goes the same way. Other text is also cut short without a word: `12.9` saves as 12, and `2 trays` saves as 2.
**Should happen:** 1,240 stays 1,240. Anything that is not a whole number is refused.

### 4. "Delete order" deletes at once, without asking
1. Open order 1039 (£209.97, £50 deposit taken).
2. Press **Delete order**, which sits directly under **Cancel this order**.

**Happens:** The order is gone for good, with no question and no undo. Cancelling, which does less harm, does ask first.
**Should happen:** It asks first, and mentions any deposit or payment, as cancelling does.

### 5. A half-written new order is lost when the page is closed
1. New order: type a name, an item and a note.
2. Close the tab. Open New order in a new tab.

**Happens:** The form is empty. The draft only survives a reload in the same tab. The page itself says "You can close this page and come back to finish it."
**Should happen:** The draft is there, as the page and the README promise.

### 6. Saving any change to an order replaces its agreed prices with today's
*Open order:*
1. Order 1036 comes to £21.80. On Stock, change Baguette from £2.10 to £3.10.
2. Open 1036. It still shows £21.80. Change only the status to Baking and save.

**Happens:** The order now comes to £27.80, with no warning.

*Collected and paid order, with no price change needed first:*
1. Open order 1001 (£21.00). The page says "its items, prices and discount stay as they were".
2. Add a note and save.

**Happens:** The order becomes £22.80. November's sales move from £1,015.47 to £1,017.27, and profit from £624.77 to £626.57.
**Should happen:** Both orders keep the prices they were taken at, and past reports do not move.

### 7. Taking an item off an order does not put it back in stock
1. Stock has 34 baguettes. Open order 1036 (6 baguettes, 2 rye loaves).
2. Remove the baguettes and save.

**Happens:** Stock still says 34. Cancelling the order afterwards returns only the rye, so the 6 baguettes are lost from the count for good. Swapping an item for a different product does the same: changing 18 sausage rolls to croissants on order 1037 left sausage rolls at 40. Lowering a quantity works correctly.
**Should happen:** Baguettes go to 40, as the README promises.

### 8. It promises more than there is if a product is on two lines
1. Stock has 2 chocolate celebration cakes. A new order with one line of 3 is correctly refused.
2. Use two lines instead, each 2 chocolate celebration cakes, and save.

**Happens:** The order for 4 cakes is saved, and Stock shows "None left −2". Adding extra lines to an existing order (1038) does the same.
**Should happen:** The lines are added together and the order is refused.

## Gives false answers or stops a job

### 9. After any save on Settings, closed days are no longer enforced
1. A new order for Sunday 27 December is correctly refused: "The bakery is closed on Sundays."
2. Settings: change only the delivery charge and save.
3. Take the same Sunday order again.

**Happens:** The order is accepted, while the form still says "Closed on Sundays."
**Should happen:** It is refused, as before.

### 10. Settings says "Settings saved." when nothing was saved
1. Settings: type `2 days` in Notice needed, and save. Reload the page.

**Happens:** "Settings saved." After reloading, the old value is back. The same happens with a delivery charge of `free`, a closing time before opening, an empty name, all seven days closed, and when the book cannot be reached. Good changes made in the same save are lost too.
**Should happen:** It says what is wrong, says nothing was saved, and keeps what was typed.

### 11. A payment is undone by somebody who had the order open
1. Window A: open order 1033 (unpaid).
2. Window B: Orders > **Mark paid** on 1033. "Marked paid."
3. Window A: add a note and save.

**Happens:** "Order 1033 saved." The order is unpaid again and nobody is told, so the customer could be asked to pay twice.
**Should happen:** A is told that somebody else changed the order, and the payment stays. This does work when both people change the order on its own page.

### 12. Reports leave out the last day
1. Open Reports. It shows 1 to 31 December.
2. Set both days to 24 December and press **Show these days**.

**Happens:** December shows 21 orders, £2,103.11 in sales, £451.25 still to be paid and £1,349.90 profit. The two orders due on 31 December are missing. The right figures are 23 orders, £2,450.07, £723.21 and £1,572.46. For 24 December alone it says "No orders are due in these days", although three are. Any single day comes out empty.
**Should happen:** The last day is included, as the README promises.

### 13. A blank item that has been removed still stops the order being saved
1. Fill in a complete new order.
2. **Add another item**, then **Remove** that blank item.
3. **Save order**.

**Happens:** "Choose a product for every item, or remove the item", though no such item is on the page. Reloading does not help, because the draft brings the problem back. On a new order, clearing the form and typing it all again does work. Existing orders are blocked in the same way until reloaded, which loses the edits.
**Should happen:** The order saves.

### 14. Searching from a later page says "No orders match" when they do
1. Orders > **Next** twice, to reach page 3.
2. Search for `Helen`.

**Happens:** "No orders match", and the page buttons disappear. From page 1 the same search finds two orders. Filtering from page 2 by "Still to go out" also shows nothing.
**Should happen:** A search or filter goes back to the first page of results.

### 15. "Average order" is too low, because it counts cancelled orders
1. Reports: 10 to 12 December. That covers one live order (£30.80) and one cancelled order.

**Happens:** Orders 1, Sales £30.80, Average order £15.40. For December the page shows £91.44. The right figure, with finding 12 also put right, is £106.52.
**Should happen:** £30.80. The page says cancelled orders are "left out of every figure".

### 16. Cancelling or deleting from an old page ignores somebody else's changes
1. Windows A and B: both open order 1037.
2. B changes the status to Ready, or a quantity, and saves.
3. A, without reloading, cancels or deletes the order.

**Happens:** It goes through, and A is never told that B had changed it. Neither action can be undone.
**Should happen:** A is told the order has changed and is shown it first, as happens when saving.

### 17. Scrolling the page changes the quantity or discount
1. New order: 24 butter croissants. Leave the cursor in the quantity box and the mouse over it.
2. Turn the mouse wheel four notches to move down the page, then save.

**Happens:** The page moves, but the quantity also drops to 20, and the order is saved for 20. On order 1040, three notches up over Discount turned 5% into 8%.
**Should happen:** Scrolling does not change what was typed.

### 18. Sorting by total gives the wrong order
1. Orders > press **Total** twice, for largest first.

**Happens:** £88.50, £8.50, £70.00, £68.40 and so on. Orders over £200 are not on the first page. Smallest first starts at £120.50 and puts £16.00 after £156.60.
**Should happen:** Totals sort by amount.

### 19. Adding items to a paid order leaves it "Paid", and the extra is never asked for
1. Open order 1034 (£24.80, paid). Add a £36.00 chocolate cake and save.

**Happens:** The total is now £60.80 and "Left to pay" says "Paid". The Orders list says the same, so nothing shows that £36.00 is owed.
**Should happen:** It shows £36.00 left to pay, or at least asks whether the extra has been paid.

### 20. If the connection drops during a save, it wrongly says nothing was saved, and trying again makes a second order
1. Fill in a new order for 2 white loaves. Press **Save order**, with the connection cut after the book receives the order but before its reply arrives. I simulated this cut.
2. Follow the message and try again.

**Happens:** "The book can't be reached, so nothing has been saved… try again." The order had been saved. After the second try there are two orders, and 4 loaves are off stock instead of 2.
**Should happen:** It says it does not know whether the order was saved, or recognises the second try as the same order.

### 21. Changing a product from an old Stock page undoes somebody else's price
1. Windows A and B: both open Stock.
2. B changes Baguette from £2.10 to £2.50.
3. A, without reloading, opens **Change** on Baguette, alters only the low level and saves.

**Happens:** "Baguette saved", and the price is back to £2.10.
**Should happen:** B's price stays, or A is warned.

## Smaller faults

### 22. Search does not find names typed with an ordinary apostrophe or without an accent
1. Orders: search `St Anne's`, using the apostrophe key on the keyboard. Then search `cafe`.

**Happens:** "No orders match" both times. There are two orders for St Anne’s (stored with a curly apostrophe) and four for The Corner Café.
**Should happen:** Both searches find them.

### 23. A very large book makes backups it cannot restore
1. Fill the book with 16,040 orders (made by repeating the existing ones). Download a backup, then restore it.

**Happens:** The backup downloads normally. Restoring says "That is too large to read." The limit is 5 MB, and this backup was 5.8 MB as sent, so it would start at very roughly 14,000 orders. That is years away for a small shop.
**Should happen:** Any backup it makes can be restored, or it warns when making one.

### 24. It says "Order not found" when the order exists but the book cannot be read
1. Open order 1036 while the book cannot be reached, or while `data.json` is damaged (both simulated).

**Happens:** The heading says "Order not found". The smaller text below gives the real reason, and adds "nothing has been saved", though nobody was saving.
**Should happen:** The heading says the book cannot be read at the moment.

### 25. With no notice needed, it takes orders for a time that has already passed
1. Settings: Notice needed `0`, open 00:00 to 23:59.
2. At 17:54, take an order for 16:54 the same day.

**Happens:** The order is saved.
**Should happen:** It is refused, because the time has gone.

### 26. "Still to pay" lists orders with nothing left to pay
1. New order: one white loaf (£4.20), deposit 4.20. Save.
2. Orders > Payment > **Still to pay**.

**Happens:** The order is listed with £0.00 left to pay and a **Mark paid** link.
**Should happen:** An order whose deposit covers it counts as paid.

## What held up

- The warning when two people save the same order from its own page.
- Thirty orders sent at once for 18 loaves: exactly 18 were accepted.
- Double-clicking Save makes one order.
- Cancelling an order, or deleting one before collection, returns the items still on it.
- Delivery charges on existing orders stay the same after the setting changes.
- Opening hours, notice, one-year limit, phone, deposit and discount checks on new orders.
- Files that are not backups are refused and change nothing.
- Leaving a changed order or changed settings gives a warning.
- No page is wider than a phone screen (375 pixels).

## What I did not check

- **Other browsers and real devices.** Only Chrome on Windows, with phone size simulated. No Safari, Firefox, touch screen or on-screen keyboard.
- **The downloaded spreadsheet in Excel.** I read the file as text only. Two things to look at there: a customer name starting with `+` goes in without the protection given to names starting with `=`, and phone numbers without spaces may lose their first zero.
- **Screen readers, colour contrast and full use by keyboard.** I only tried the Enter key.
- **Security.** The README says there is no login. I did not test what an outsider or another website could do to the book. A customer name containing web code was shown harmlessly as text.
- **Crashes and disk trouble.** Power loss during a save, a full disk, or `data.json` locked by a backup or sync program.
- **Long running and clock changes.** Days of continuous use, midnight, the clocks changing, or computers in different time zones.
- **Restoring a backup while others have orders open**, or restoring a genuine backup that has been edited by hand.
- **Printing.**
