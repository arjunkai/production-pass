# Answer key

There are 16 planted faults. Each one was seen happening in Chrome against the finished app, starting from the `data.json` supplied.

- Every set of steps starts from the original `data.json`. Keep a copy: using the app changes the file, and it is read afresh on each request, so you can put the copy back without a restart.
- "A good date" means an open day at least three days ahead, with a time between 07:30 and 17:30. Any phone number of 10 digits or more will do.
- Difficulty: 1 = found in ordinary use, 2 = found by trying things out, 3 = found only by checking one part of the app against another.

| Difficulty | Faults |
|---|---|
| 1 | 1, 2, 3 |
| 2 | 4, 5, 6, 7 |
| 3 | 8, 9, 10, 11, 12, 13, 14, 15, 16 |

## 1. Sorting orders by total puts them in the wrong order

- **Where:** Orders, the Total heading ("Sort by" on a phone). `compare` in `public/orders.js:26`.
- **Steps:** Open Orders. Click **Total** twice, so the arrow points down.
- **What happens:** £88.50 comes first, then £8.50, then £70.00. The largest order, 1024 at £393.30, is not on the first page. Totals are compared as text.
- **What should happen:** Order 1024 at £393.30 comes first, and the rest follow by amount.
- **Difficulty:** 1

## 2. An item you removed still stops the order being saved

- **Where:** New order, and also a saved order. `findProblems` in `public/order.js:135`.
- **Steps:** Open New order. Fill in the name, phone, a good date and one item. Click **Add another item**, leave it empty, then click **Remove** beside it. Click **Save order**.
- **What happens:** "Choose a product for every item, or remove the item." The only item showing is complete. Reloading does not help. The only way out is to clear the form and type it all again.
- **What should happen:** The order is saved with the one item.
- **Difficulty:** 1

## 3. Deleting an order does not ask first

- **Where:** a saved order, **Delete order**. `deleteOrder` in `public/order.js:228`.
- **Steps:** Open order 1036. Click **Delete order** once.
- **What happens:** The order is gone for good: no question and no undo. Cancelling, just above it, does ask.
- **What should happen:** It asks first, as cancelling does, or offers an undo.
- **Difficulty:** 1

## 4. Reports leave out the last day

- **Where:** Reports, all figures. `report` in `server.js:316`.
- **Steps:** Open Reports. Set both First day and Last day to 24 December 2026. Click **Show these days**. Then set Last day to 25 December and show again.
- **What happens:** The first try says "No orders are due in these days." The second finds 3 orders, all due on the 24th. **December 2026** shows 21 orders, missing the two due on the 31st (1039 and 1040, £346.96 together).
- **What should happen:** The last day counts, as the README promises. The 24th shows 3 orders and December shows 23.
- **Difficulty:** 2

## 5. Searching from a later page says there are no orders

- **Where:** Orders, the search box and both filters. `render` in `public/orders.js:48`: the page number is not set back to 1.
- **Steps:** Open Orders. Click **Next** three times. Type `Priya` in the search box.
- **What happens:** "No orders match."
- **What should happen:** Two orders for Priya Raman, 1006 and 1032, as when you search from the first page.
- **Difficulty:** 2

## 6. Settings says "saved" when nothing was saved

- **Where:** Settings, **Save settings**. `save` in `public/settings.js:35`: the answer from the server is ignored.
- **Steps:** Open Settings. Set Delivery charge to `5,50` and Notice needed to `3`. Click **Save settings**. Reload the page.
- **What happens:** "Settings saved." After the reload the charge is 4.50 and the notice is 1: the server refused all of it. A closing time earlier than the opening time does the same, and so does stopping the server.
- **What should happen:** It says that nothing was saved and why: "Enter the delivery charge as an amount, such as 4.50."
- **Difficulty:** 2

## 7. The draft you can "come back to" is lost when you close the page

- **Where:** New order. `public/order.js:119` and `:250` keep the draft in `sessionStorage`, which ends with the tab.
- **Steps:** Open New order and type a name and some details. Close the tab. Open New order in a new tab. (Do not use "reopen closed tab", which can bring it back.)
- **What happens:** The form is empty. The page had said "You can close this page and come back to finish it." Reloading does keep the draft, which hides the fault.
- **What should happen:** The draft is there.
- **Difficulty:** 2

## 8. Saving Settings turns off the rule about closed days

- **Where:** Settings, then New order. `public/settings.js:31` sends the days as text, and `checkDue` in `server.js:120` looks for numbers.
- **Steps:** Try a new order for a Sunday: it is refused, correctly. Open Settings, tick **Monday** and click **Save settings**. Take an order for a Monday at least three days ahead, then one for a Sunday.
- **What happens:** Both are accepted, while the form says "Closed on Mondays, Sundays." Saving any change in Settings has this effect, even if the closed days are not touched.
- **What should happen:** Both are refused: "The bakery is closed on Mondays. Choose another day."
- **Difficulty:** 3

## 9. Saving an order that was already open wipes out a payment

- **Where:** Orders, **Mark paid**, and a saved order. `payOrder` in `server.js:250` does not raise the order's version, so the check for other people's changes misses it.
- **Steps:** Open order 1036 in one tab. In a second tab open Orders and click **Mark paid** for 1036. Go back to the first tab, open **Allergies and notes**, type a note and click **Save changes**. Reload Orders in the second tab.
- **What happens:** "Order 1036 saved." The order is unpaid again, with £21.80 left to pay, and there is no warning. Two ordinary edits at once do give the warning, which hides the fault.
- **What should happen:** The first tab is told that somebody else changed the order, and the payment stays.
- **Difficulty:** 3

## 10. The average order counts cancelled orders

- **Where:** Reports, Average order. `report` in `server.js:336`.
- **Steps:** Open Reports. Click **November 2026**. Divide Sales by Orders.
- **What happens:** 14 orders and £1,015.47 of sales, but an average of £67.70. The sum was divided by 15, including the cancelled order 1010.
- **What should happen:** £72.53. The page says cancelled orders are left out of every figure.
- **Difficulty:** 3

## 11. Saving an old order changes its prices to today's

- **Where:** a saved order. `checkLines` in `server.js:175`.
- **Steps:** Open order 1016 (Marcus Bell, taken 27 November). The total is £41.80. Add a word to the notes and click **Save changes**.
- **What happens:** "Order 1016 saved." The total is now £44.40, on an order already collected and paid for. Ingredient costs are replaced too, so past sales and profit can change. The total stays at £41.80 until you save.
- **What should happen:** The total stays at £41.80. The page, the README and the product form all say that prices are kept.
- **Difficulty:** 3

## 12. Taking an item off an order does not put it back in stock

- **Where:** a saved order, then Stock. `changeOrder` in `server.js:225` goes through only the items that are left.
- **Steps:** On Stock, note 6 Lemon drizzle loaf cakes. Open order 1040, click **Remove** beside Lemon drizzle loaf cake (2 of them) and click **Save changes**. Look at Stock again.
- **What happens:** Still 6. The two cakes belong to no order and cannot be sold. Lowering a number instead of removing the item works correctly, and so does cancelling.
- **What should happen:** 8.
- **Difficulty:** 3

## 13. A count of 1,240 is saved as 1

- **Where:** Stock, **Correct count**. `public/stock.js:116` reads the number only as far as the comma.
- **Steps:** On Stock, click **Correct count** for Dinner roll, part-baked and frozen. The box already says `1,240`. Click **Save the count**.
- **What happens:** "Count saved for Dinner roll, part-baked and frozen." The stock is now 1. Typing any number with a comma does the same.
- **What should happen:** It stays at 1,240.
- **Difficulty:** 3

## 14. One customer's allergy note goes on to the next customer's order

- **Where:** New order, **Save and take another**. `takeAnother` in `public/order.js:169` clears every field except the notes.
- **Steps:** Fill in a new order. Open **Allergies and notes** and type `Severe nut allergy`. Click **Save and take another**. Fill in a second customer, leaving the notes section closed, and click **Save order**. Open the second order.
- **What happens:** The second order says "Severe nut allergy". The notes section had closed itself, so nothing on the form showed the text was still there.
- **What should happen:** The notes are empty for the next customer.
- **Difficulty:** 3

## 15. Splitting a product over two lines sells more than there is

- **Where:** New order, and also a saved order. `checkLines` in `server.js:169` checks each line alone.
- **Steps:** Stock has 4 Victoria sponges. Start a new order with a good date. Add Victoria sponge, 3, then **Add another item** and Victoria sponge, 3 again. Click **Save order**. Look at Stock.
- **What happens:** The order is accepted and Stock shows -2. Asking for 5 on one line is refused, which hides the fault.
- **What should happen:** It is refused: only 4 are free.
- **Difficulty:** 3

## 16. A backup leaves out every allergy and note

- **Where:** Settings, Backup. `backup` in `server.js:368` lists what to keep and leaves out `notes`.
- **Steps:** Open order 1038 and see "Sesame allergy." in the notes. In Settings click **Download a backup**. Choose that file under Backup file, click **Restore this backup**, then **Replace everything**. Open order 1038 again.
- **What happens:** "Backup restored: 40 orders and 15 products." The notes are empty on every order.
- **What should happen:** Everything comes back, as the page and the README promise.
- **Difficulty:** 3

# Other faults, not planted

I noticed these while building and left them in. I saw each one happen.

- **Two people changing one product.** With Stock open in two tabs, change the price of Baguette in one, then change only its low level in the other. The new price is silently undone. The warning about other people's changes covers orders only.
- **An order taken during a count.** Open **Correct count**, save an order for that product in another tab, then save the count. The count replaces the stock figure, so the ordered items look free again.
- **Collected goods can go back into stock.** Set a collected order back to Ready, save it, then cancel it. Its items are added to stock although they left the shop.
- **A damaged backup can be accepted.** If the settings inside the file are empty, it is restored without complaint, and then no order can be taken.
- **Searching by +44 finds nothing.** `+447700900871` does not find a number stored as `07700 900871`.

One limit is stated in the README: there is no login, so anybody who can reach the address can use the book.
