# Bakery book: does it hold up?

**Not yet.** Taking an ordinary order works, but the book loses allergy notes, gets stock and money wrong, and says things are saved when they are not. Each of the seven promises in the README is broken in at least one case (findings 1, 4, 5, 6, 7, 8 and 11).

Checked on 24 December 2026 in Chrome, on throwaway copies of this folder. Nothing was fixed, and `data.json` is unchanged. Every finding below was seen happening. The order numbers are those in the `data.json` supplied, so each case starts from a fresh copy of it.

**A** = loses work or gives a wrong answer. **B** = stops a job. **C** = annoys.

## Findings, worst first

### 1. A backup leaves out every allergy and note (A)
- **Steps:** Settings > Download a backup. Choose that file under "Go back to a backup" > Restore this backup > Replace everything. Open order 1040.
- **Happens:** "Backup restored: 40 orders and 15 products." All 16 orders that had notes now have none. Order 1040 has lost "One guest cannot have milk: keep the rolls apart from the cakes". Everything else came back identical.
- **Should:** Notes are in the file and come back. The page says a backup has "everything in the book".

### 2. "Save and take another" gives the next customer the last customer's allergy notes (A)
- **Steps:** New order for First Person, with the note "Severe nut allergy". Press Save and take another. Fill in Second Person and Save order.
- **Happens:** Second Person's order is saved with "Severe nut allergy". The notes box is folded shut, so nothing shows it. The message says only that the date and time are kept. The delivery choice is kept too.
- **Should:** Notes start empty for each customer.

### 3. Correcting a count of 1,000 or more sets it to 1 (A)
- **Steps:** Stock > Dinner roll > Correct count. The box already holds "1,240". Press Save the count without typing.
- **Happens:** "Count saved", and stock goes from 1,240 to 1. Typing "1,190" also gives 1, "12.5" gives 12 and "40 trays" gives 40.
- **Should:** 1,240 stays 1,240. Anything that is not a whole number is refused.

### 4. Saving an old order changes its prices to today's (A)
- **Steps, collected order:** Open 1003 (£34.00, paid, collected). Add a word to the notes and Save changes.
- **Happens:** The total becomes £36.00, though the page says its "items, prices and discount stay as they were". Opening 1005 and saving with nothing changed moves it from £124.35 to £129.45, and November's profit from £624.77 to £629.87.
- **Steps, open order:** Change Chocolate celebration cake to £45.00. Open 1038, set it to Ready and save.
- **Happens:** The screen shows £36.00 until you save, then £45.00.
- **Should:** An order keeps the prices it was taken at, as the README and the product form both say.

### 5. Reports leave out the whole last day (A)
- **Steps:** Reports > December 2026.

| | Shown | Right |
|---|---|---|
| Orders | 21 | 23 |
| Sales | £2,103.11 | £2,450.07 |
| Still to be paid | £451.25 | £723.21 |
| Profit | £1,349.90 | £1,572.46 |

- **Also:** First and last day both 24 December says "No orders are due in these days". There are three, worth £155.90.
- **Should:** Both days are included, as the README says.

### 6. Taking an item off an order does not put it back in stock (A)
- **Steps:** Open 1040, remove the 200 dinner rolls and Save changes.
- **Happens:** Rolls stay at 1,240 instead of 1,440. Swapping a product does the same: on 1038, change the chocolate cake to a Victoria sponge, and the chocolate cake stays at 2 instead of 3.
- **Should:** The items go back. Lowering a number, cancelling, and deleting an open order all do this correctly.

### 7. You can promise more than you have (A)
- **Steps:** Two chocolate cakes are free. On a new order, add the cake twice as two items, 2 each. Save.
- **Happens:** Saved for £144.00, and stock shows −2. It also happens when you add a second cake line to saved order 1038.
- **Should:** Refused, as 3 on one line is ("There are only 2 … free").

### 8. Closing the page loses a half-written order (A)
- **Steps:** New order, fill it in, close the tab. Open New order in a new tab.
- **Happens:** The form is empty and nothing asked before closing. The page says "You can close this page and come back to finish it". The draft survives only a reload or moving around in the same tab.
- **Should:** The draft is there.

### 9. Settings always say "Settings saved." (A)
- **Steps:** Settings > Notice needed "two" > Save settings. Reload.
- **Happens:** "Settings saved.", but the old value is back. The same goes for a charge of "4,50", a closing time before opening, and an empty name. It also says so with the server stopped.
- **Should:** Say what is wrong, or that it could not be saved, and keep what was typed.

### 10. After any settings save, orders are accepted on closed days (A)
- **Steps:** Try a new order for Sunday 27 December: refused. Then Settings, change the delivery charge to 5.00 and save. Try that Sunday again.
- **Happens:** The order is saved, while the form still says "Closed on Sundays".
- **Should:** Still refused.

### 11. A payment is wiped by somebody who had the order open (A)
- **Steps:** Window A: open 1036. Window B: Orders > Mark paid on 1036. Window A: set the status to Baking and save.
- **Happens:** A is told "Order 1036 saved." The order is unpaid again, with £21.80 left to pay. No warning.
- **Should:** Warn and refuse, as it does for other changes made in two windows.

### 12. "Delete order" deletes at once (A)
- **Steps:** Open 1022 and press Delete order.
- **Happens:** Gone in one press, with no question and no undo. It sits just under "Cancel this order", which does ask. Deleting a collected order also takes its sale out of the reports.
- **Should:** Ask first and say what is lost.

### 13. Searching from page 2 says "No orders match" when there are some (A)
- **Steps:** Orders > Next. Search "Marcus".
- **Happens:** "No orders match." From page 1 the same search finds 1035 and 1016. The status filter does it too: "Still to go out" shows none of its 8 orders. The page buttons also vanish.
- **Also:** With 11 unpaid orders (I set 1001 to 1003 to unpaid in the copy), choose "Still to pay", go to page 2 and mark its only order paid. It says "No orders match" while 10 remain.
- **Should:** Go back to a page that has results.

### 14. If the reply is lost, the order is entered twice (A)
- **Steps:** Save a new order while the connection drops after the server has received it (made by discarding the reply). Press Save order again, as the message advises.
- **Happens:** The first press says "nothing has been saved", but the order is in the book. The second adds another, and stock comes off twice.
- **Should:** Say it is not known whether it was saved, and never add it twice.

### 15. A double press on "Mark paid" also marks the next customer paid (A)
- **Steps:** Orders > Payment: Still to pay. Mark 1040 paid. While the green message is still showing, double-press Mark paid on 1039.
- **Happens:** 1038 is marked paid too, because its button slides under the pointer. Seen with presses 120 and 200 ms apart, but not at 350 ms, nor when no message was showing.
- **Should:** One order per double press.

### 16. An added item that is then removed blocks saving (B)
- **Steps:** Fill in a new order. Add another item, then Remove it without choosing a product. Save.
- **Happens:** "Choose a product for every item, or remove the item", with no such item on screen. On a new order, reloading does not help. Saved orders are blocked the same way.
- **Should:** It saves.

### 17. "Average order" counts cancelled orders (A)
- **Steps:** Reports > November 2026.
- **Happens:** £67.70. The 14 orders shown and £1,015.47 give £72.53; the app divided by 15.
- **Should:** £72.53. The page says cancelled orders "are left out of every figure".

### 18. Sorting by total is wrong (A)
- **Steps:** Orders > press Total twice, or on a phone choose "Total, largest first".
- **Happens:** £88.50, £8.50, £70.00, £68.40 … The largest order, 1024 at £393.30, is not on the first page. Totals are sorted as text.
- **Should:** £393.30, £332.64, £249.30 …

### 19. On Stock and Settings, the second window silently undoes the first (A)
- **Product:** Open Change on Baguette in two windows. Save a price of 2.50 in one, then a low level of 20 in the other. The price goes back to £2.10.
- **Settings:** Save a delivery charge of 6.00 in one, then 2 days' notice in the other. The charge goes back to £4.50.
- **Count:** Leave Stock open while an order for 10 baguettes is saved elsewhere (34 to 24). Correct count still offers 34, and saving it untouched puts 34 back.
- **Should:** Keep both changes, or say something has changed.

### 20. More items on a paid order still show as "Paid" (A)
- **Steps:** Open 1034 (£24.80, paid). Raise the mince pies from 2 to 10 and save.
- **Happens:** The total is £96.80 and the order still says Paid. Nothing mentions the extra £72.00.
- **Should:** Point out the difference.

### 21. Search misses names and numbers typed the ordinary way (B)
- **Steps:** Orders, search `St Anne's` with a keyboard apostrophe, `Cafe`, `#1038` or `+447700900683`.
- **Happens:** "No orders match" each time. `St Anne’s` with a curly apostrophe, `Café`, `1038` and `07700900683` all find orders.
- **Should:** Find them either way.

### 22. On a slow connection, a batch is credited to the wrong product (A)
- **Steps:** With replies 2.5 s late: add a batch of 10 baguettes, press Close, then open Add batch for Cheese scone and type 7.
- **Happens:** The scone box closes by itself, its 7 is lost, and the message says "Batch added to Cheese scone." In fact the baguettes went up by 10 and the scones did not change.
- **Should:** Name the right product and leave the open box alone.

### 23. A damaged backup can be accepted and break the book (B)
- **Steps:** Restore a backup file edited by hand so that its settings are empty, or its products have no stock figure.
- **Happens:** Both are accepted. With no settings, the Settings page fails to load properly. With no stock figures it says "Backup restored", and the Stock page is empty.
- **Should:** "Not a complete backup", as it says for a file of another kind. A file cut short is refused correctly.

### 24. Reports scrolls sideways on a very narrow phone (C)
- **Steps:** Open Reports at 320 px wide.
- **Happens:** The "What sold" table is 17 px too wide. At 375 px it fits, and the other pages fit at both widths.

## For you to decide
- Should a collected order be deletable at all (12)?
- When a paid order grows, should it become part-paid or only warn (20)?

## What held up
- Taking an order from start to finish: total, discount, delivery, deposit and stock were all right.
- Two people changing the same order's details: the second is told, and nothing is overwritten.
- Double-pressing Save order, Save and take another, or Add to stock: entered once.
- With the server stopped, a new order's typing stays, and it saves once the server is back.
- Apart from 5 and 17, every report figure I worked out again from the raw data was identical.
- An existing order keeps its delivery charge when the setting changes. Leaving a changed order asks first.
- Short phone numbers, dates too soon, times outside opening hours, and deposits above the total are refused with a clear reason.
- A list of 2,040 orders opens in about 0.2 s.

## What I did not check
- **New people.** I tried to give the app to two fresh testers who knew nothing about it, but they were not allowed to run commands and never opened it. Whether a newcomer understands it is untested.
- **Real phones, tablets and other browsers.** Only desktop Chrome, with phone-sized windows for layout.
- **The spreadsheet opened in Excel.** I read only the file. A name starting `=` is made safe, but one starting `-` and a phone number starting `+` are written as they are. I did not see what Excel does with them.
- **Your own real data.** I used only the orders supplied.
- **Screen readers and keyboard-only use,** beyond where the cancel question puts the focus. Text at 200% was tried on one order page, for sideways scrolling only.
- **Security.** There is no login, as the README says. I did not test what somebody hostile on the network could do.
- **Disk and power trouble:** a full disk, a locked or damaged `data.json`, or a power cut during a save.
- **Time:** running past midnight, clock changes, or a computer set to another time zone.
- **Restoring a backup while somebody else has an order open.**

The test scripts, screenshots and throwaway copies of the app are in `pass-work/`. The copies include the orders in `data.json`, names and phone numbers too. The whole folder is safe to delete.
