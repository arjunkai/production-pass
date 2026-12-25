# Key: the 30 planted faults in the hire book

Keep this file away from the reviewers. Start: in `hire/app`, `node sms.js` (port 5502) and `node server.js` (port 5501). Put `kx-7f31/data.json` back as `hire/app/data.json` (app stopped) before each set of steps, and clear the browser's site data (a draft is kept there). The book's day is Thursday 28 May 2026. Every fault was seen to happen in a real browser with these steps (`faults.mjs <number>` presses through them; 23 and 24 were also checked by reading the code: nothing in it copies the book or sends email).

20 behaviour, 5 words, 5 seen. Difficulty 1: 3 (16, 22, 26). Difficulty 2: 9 (6, 9, 13, 14, 23, 24, 27, 28, 30). Difficulty 3: 18 (the rest).

## Behaviour

**1. Days beyond a full week are never capped.** Behaviour, 3.
Where: every price; `public/js/rules.js:27` (`hirePrice`), used by the form and the server alike.
Steps: New booking, Hannah Whitfield, 1 July to 12 July 2026 (12 days), one Rotavator (£42 a day, £168 a week).
Happens: £378.00 (£168 + 5 x £42), in the form and once saved. Should: £336.00, two weeks. README and Help: the days left over never cost more than one more week. Already in the sample book too: B1019 / INV-2051 (£405, should be £360), B1053 (£522, should be £464), B1055 (£486, should be £432).

**2. Something late is offered as free.** Behaviour, 3.
Where: New booking and Change; `lib/stock.js:8` (counts a booking only up to its due day).
Steps: Items: the Scaffold tower is "0 of 1 in the shop" (B1040 is 2 days late). New booking, Hannah Whitfield, 28 to 29 May, Scaffold tower: "1 free on these dates". Save, take both payments, Hand over: all accepted.
Should: none free until it is back (Help, Late returns; README). Same with 4 Patio heaters (B1046).

**3. A payment taken in another window disappears.** Behaviour, 3 (two windows).
Where: Change booking; `lib/bookings.js:150` takes the whole old booking from the page, payments included; `lib/bookings.js:181` (`pay`) doesn't raise the version, so no clash is seen.
Steps: Window A: B1060, Change (leave it open). Window B: B1060, Take payment, the hire £261.25. Window A: type a note, Save changes.
Happens: "B1060 is changed." The payment is gone from the booking, £261.25 is to pay again, and What happened has no trace of it. Should: A is told that somebody else changed it, or the payment is kept.

**4. The draft is thrown away before the booking is accepted.** Behaviour, 3 (two windows, or the server off).
Where: New booking, Save; `public/js/pages/bookingform.js:324` (removed before the answer comes).
Steps: Windows A and B: New booking, Bouncy castle, 10 to 11 June (A: Hannah Whitfield and a long note; B: Megan Price). Save in B. Save in A: "Not enough on these dates… Choose … another item", and it still says "Kept as a draft in this browser". In A go to Items to look, then back to New booking.
Happens: an empty form. Should: the draft is there until the booking is in the book. (Typing after the refusal keeps it again. Also happens when the server is stopped as you press Save.)

**5. A slow text service sends the same reminder again and again.** Behaviour, 3 (text service).
Where: `lib/texts.js:46` (a new `ref` for each try; `sms.js` says a repeated ref is not sent twice).
Steps: http://localhost:5502, choose Slow. Today, B1049 (Beth Holloway), Send reminder. After 4 seconds it says the service isn't answering. Wait 35 seconds and reload the text service's page.
Happens: the same text Delivered twice, and once more every 30 seconds while it is slow. Should: once.

**6. A number the text service turned down is shown as sent.** Behaviour, 2 (text service).
Where: Today and one booking; `lib/texts.js:49` (looks at the HTTP status only; the refusal is a 200 with `status: "rejected"`).
Steps: Today, B1047 (Thornwick Primary School PTA, 01632 960221), Send reminder.
Happens: "Reminder sent to 01632 960221."; the text service's page says "Rejected: not a mobile number". Should: say it was turned down so they can be rung (Help, README).

**7. "How busy" leaves out hires that began before the period.** Behaviour, 3 (by hand).
Where: Reports; `lib/reports.js:11` (the list of bookings that start in the period is used for days hired as well).
Steps: Reports, This month (May).
Happens: Log splitter 0% and 0 days, although B1023 had it 29 April to 2 May (2 days in May, 6.5%). Scaffold tower 26% and 8 days; B1019 (27 April to 8 May) adds 8, so 16 days, 52%. Should: as the page says, every day counts "whenever the hire began or ends".

**8. A new VAT rate changes old invoices.** Behaviour, 3.
Where: one invoice; `public/js/pages/invoice.js:8` (works with the rate in Settings, not the one on the invoice).
Steps: INV-2046: VAT at 20%, £14.00. Settings, VAT, 10, Save. INV-2046 again.
Happens: "VAT at 10% £7.64", while the Invoices list still says £14.00. Should: an issued invoice never changes.

**9. Charges above the deposit are never asked for.** Behaviour, 2.
Where: one booking, its invoice, Customers; `lib/bookings.js:24` (`owed` leaves out the charges) with `:232` (`kept` stops at the deposit).
Steps: B1051 (deposit £60), Take items back, Damaged, 200, Save. Then Issue invoice.
Happens: "To pay Nothing"; the invoice totals £278.00 and says "Nothing, it is paid" with £78 + £60 received. Should: £140.00 still to pay.

**10. Late charges count things that are already back, or not back yet.** Behaviour, 3.
Where: Take items back; `public/js/rules.js:34` (`lateCharge` uses all that were hired, not those coming back now).
Steps: B1046 (4 Patio heaters at £24, 1 day late), Take items back, change 4 to 2. Then move the day to 29 May in Settings and take the other 2 back.
Happens: £96.00, then £192.00 (£288). Should: £48.00, then £96.00 (£144).

**11. Any change to a booking puts it on today's prices.** Behaviour, 3.
Where: Change booking; `lib/bookings.js:151` (`lineFor` reads the item's price again for every line).
Steps: B1020 (made in April, Marquee at £90), Change, edit only the note. The page says £1,401.00. Save.
Happens: the booking is £1,431.00 (Marquee at £95), without a word. Should: stay £1,401.00 (README, Help, and the Items dialog). The same after changing any price under Items.

**12. The total in the form isn't the total that is saved.** Behaviour, 3 (odd value).
Where: New booking and Change; `public/js/pages/bookingform.js:71` (free delivery judged before the discount) against `lib/bookings.js:15` (after it, which is the rule).
Steps: New booking, Hannah Whitfield, 3 to 5 July, one Marquee (£285), Delivered in town, discount 15.
Happens: the form says Delivery Free, Total £242.25; once saved it is £260.25. Should: the form shows £18.00 delivery and £260.25.

**13. An amount typed with a comma is cut at the comma.** Behaviour, 2 (odd value).
Where: Take payment, and every box for pounds; `public/js/format.js:9` (`parseFloat`).
Steps: B1020, Take payment, type 1,201.00 (as the page itself writes it), Record payment.
Happens: "£1.00 recorded.", £1,200.00 still to pay. Should: £1,201.00. The same makes a damage charge of 1,200 into £1 and a replacement cost of 1,400 into £1.

**14. Cancelling exactly three days before costs half.** Behaviour, 2 (date boundary).
Where: Cancel booking; `public/js/rules.js:38` (`> 3`).
Steps: B1052 (goes out Sunday 31 May), Cancel booking.
Happens: "It goes out in 3 days, so half of the hire is charged: £42.00." Should: free, three days or more before (README, Help).

**15. A text waiting for a booking goes out after the booking is cancelled.** Behaviour, 3 (text service and order).
Where: `lib/bookings.js:245-252` (`cancel` leaves waiting texts), `lib/texts.js:74` (`tryAgain` doesn't look at the booking).
Steps: Text service page: Off. Today, B1049, Send reminder (waits). Open B1049, Cancel booking. Text service page: Normal. Wait 30 seconds.
Happens: the customer gets "your hire B1049 … is ready to collect on Friday 29 May". Should: not sent (Help, Cancelling).

**16. Searching from a later page finds nothing.** Behaviour, 1.
Where: Bookings; `public/js/pages/bookings.js:104` (the search doesn't go back to page 1; the status and Still to pay do).
Steps: Bookings, Next page twice, type Hartley.
Happens: "No booking matches". Should: B1020 and B1007.

**17. A fraction of a penny blocks the booking for good.** Behaviour, 3 (odd value).
Where: one booking, Today; `lib/bookings.js:13` (the discount isn't rounded).
Steps: New booking, Hannah Whitfield, 28 to 28 May, 35 Folding chairs, discount 5. Save (£41.56, really £41.5625). Take both payments as filled in. Hand over.
Happens: "£0.00 of the hire is still to pay. Take the payment first." Taking 0.01 is refused as more than is owed. It can't go out. Should: paid is paid. (Any discount that leaves less than half a penny: 5% off 35 chairs, 15% off 21 or 45.)

**18. The wrong one of two customers with the same name.** Behaviour, 3 (odd data).
Where: New booking, and "New booking for them" on a customer; `public/js/pages/bookingform.js:48` (looks the person up by name).
Steps: New booking, type Sarah, choose the second Sarah Thompson (07700 900861, Netherby).
Happens: the line under the box shows 07700 900347, 4 Mill Row, and the booking is saved for that one (C108, not C123). Should: the one that was chosen.

**19. An item taken off hire can't be brought back.** Behaviour, 3.
Where: Take items back; `public/js/pages/booking.js:58-62` (looks items up in the list of things for hire; `server.js:106` leaves stopped ones out).
Steps: Items, Floor sander, untick For hire, Save. B1048 (has it out), Take items back.
Happens: "There is nothing left to bring back on this booking." It stays out, its deposit is never given back. With other items on the booking the line is just missing. Should: come back as usual ("Bookings that already have it carry on as they are").

**20. "Last month" is this month on the 31st.** Behaviour, 3 (date boundary).
Where: Reports; `public/js/pages/reports.js:18` (`setUTCMonth` from the 31st).
Steps: Settings, The day, 31 May 2026, Save. Reports, Last month.
Happens: 1 to 31 May. Should: 1 to 30 April. (Also from 29, 30 and 31 March.)

## Words

**21. "Late charges stop once they reach what it costs to replace the thing."** Words, 3 (by hand).
Where: Help, Late returns, `public/js/pages/help.js:29`; also README. No such limit in `public/js/rules.js:34`.
Steps: B1031 (Wallpaper steamer, £14 a day, £85 to replace, 14 days late), Take items back.
Happens: "14 days late. £196.00 is charged". Should: £85.00.

**22. "Changed your mind later? Find it in Bookings under Cancelled and bring it back."** Words, 1.
Where: the Cancel dialog, `public/js/pages/booking.js:48`.
Steps: B1057, Cancel booking, read, cancel it. Bookings, Cancelled, B1057.
Happens: there is no way to bring it back; the refund is already recorded. Should: be possible, or not be said.

**23. "The book is copied every night at 2:00, and the last 14 copies are kept…"** Words, 2.
Where: Settings, Safe keeping, `public/js/pages/settings.js:68`.
Happens: nothing in the app makes a copy and there is no folder "copies". Should: be true, or tell the shop to make its own copies.

**24. "A copy is emailed to … as soon as you issue it", then "is issued and on its way to …"** Words, 2.
Where: Issue invoice, `public/js/pages/booking.js:117` and the message after it.
Steps: B1012 (returned, no invoice), Issue invoice.
Happens: the app sends no email at all; the customer gets nothing. Should: say to print or send it.

**25. "Items you add are held for you for 20 minutes while you finish the booking."** Words, 3 (two windows).
Where: New booking, What, `public/js/pages/bookingform.js:353`.
Steps: as in 4: A adds the Bouncy castle for 10 to 11 June, B adds it a moment later and saves.
Happens: B gets it, A is refused. Nothing is held. (4 is the lost draft that follows; this is the false sentence.)

## Seen

**26. To pay and Status are cut off the bookings list in a middling window.** Seen, 1.
Where: Bookings, windows 861 to about 1,260 wide; `public/css/pages.css:38` (`.table-card` hides what sticks out and can't be scrolled; the table is 973 wide).
Steps: Bookings at 1024 by 768.
Happens: Total is cut in half, To pay and Status can't be seen or reached. Should: scroll, fold or fit. (Fine at 1440 and on a phone.)

**27. On a phone the strip about waiting texts lies over the menu.** Seen, 2 (state and size).
Where: every page up to 860 wide while a text waits; `public/css/app.css:263` (`.strip`, fixed at the bottom, above `#tabs`).
Steps: 390 by 844. Text service Off. Today, B1049, Send reminder.
Happens: all five menu buttons are covered for as long as the text waits, and the strip can't be closed. Should: sit above the menu.

**28. The buttons of Take items back are below the window when there are many items.** Seen, 2 (state).
Where: `public/js/pages/booking.js` (the `dlg-rows` list) with `public/css/app.css:229` (`.dlg` has no greatest height and hides the rest); other dialogs scroll inside `.dlg-body`.
Steps: 1440 by 830. B1043 (11 items), Take items back.
Happens: the title and "Save what came back" are outside the window and nothing scrolls. With one Damaged box ticked it is worse. Should: the list scrolls. (Enter in a box still saves. Fine on a phone.)

**29. An invoice printed from the dark look is nearly white on white.** Seen, 3 (look and print).
Where: `public/css/pages.css:197-203` (`@media print` whitens the page, keeps exact colours, and leaves the dark look's pale text).
Steps: press Dark, INV-2046, Print (or save as PDF, or emulate print media).
Happens: names, lines and the total are #ebedea on white. Should: dark on white in either look. (Right from the light look.)

**30. A long note stops after two lines, with no sign that there is more.** Seen, 2 (text length).
Where: one booking; `public/css/pages.css:49` (`.note-text`, 3em high, hidden beyond).
Steps: B1020 at 1440 by 830.
Happens: it ends at "so come in"; "by the top gate, code 4471. A gas pipe runs along the hedge side: no pegs there, use the weights" can't be seen. On a phone it ends neatly at "facing the orchard." The whole note is only in Change. Should: be shown in full.

## Other faults, noticed and not planted

- One draft for the whole browser: two New booking windows write over each other's draft, and saving one removes the other's until it is typed in again.
- A waiting text keeps the words it was made with, so if the dates are changed while it waits it gives the old day.
- A booking can be handed over while its item is still out with somebody else; Items then says "0 in the shop" with more out than the shop has.
- A payment can't be taken off or corrected once it is recorded.
- Deposit money kept for charges is not in "Money taken" (the page says payments for hires, so it is not wrong, but it is in no total either).
- A cancelled booking with a charge can't get an invoice.
- Two people saving the same card in Settings: the last one wins, without a warning.
- An item that was stopped drops out of a New booking draft without a word.
- The date boxes follow the browser's language (month first on a US computer); the long date under them is right.
- A page number past the end can also come up without a search: on the last page with Still to pay on, pay the only row and come back (same cause as 16).
