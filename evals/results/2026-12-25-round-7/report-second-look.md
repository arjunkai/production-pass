# Hire book 1.4.0: the second look

**30 more findings, none of them in the first report.** The worst: typing is wiped by a press made on another page, Enter pressed twice cancels a booking for good, and the whole book can stop by itself.
Everything here was seen happening in Chrome on fresh copies of the sample book (28 May 2026), and seen again from fresh data. Nothing was fixed. Where a finding is close to one in the first report, it says so.

**A** loses work or gives a wrong or false answer. **B** stops a job. **C** annoys, or is wrong only in a corner.

## A. Loses work, or gives a wrong or false answer

**1. A reminder that is still being sent wipes what you type on another page.**
- Steps: text service on Slow. Today, B1049, Send reminder. Without waiting, open B1059, press Change and type a note. After about 4 seconds the reminder gives up.
- Happens: the page under your hands is drawn again and the note is empty. Nothing asks and nothing is said, except that the text service isn't answering. In Settings the same: a new shop name goes back to the old one. In New booking the typing stops half way through a sentence, because the box loses the cursor.
- Should: when the answer comes, redraw only the page it was pressed on.

**2. Enter pressed twice on Cancel booking cancels it, and it can't be undone.**
- Steps: B1042, paid in full, going out today. Go to Cancel booking by keyboard and press Enter twice, or hold it a moment.
- Happens: the first Enter opens the question with the cursor in "Why (if they said)", the second one answers it. "B1042 is cancelled." All £303.00 is charged and the £130.00 deposit is recorded as given back. B1020 went the same way. Take items back does it too: two Enters on B1046 mark all 4 heaters as back, charge £96.00 and close the booking.
- Should: Enter in an optional box doesn't cancel anything. Start on "Keep it".

**3. If only the answer is lost, trying again takes a payment twice, and marks things as back that are still out.** (The first report's 39 is about new bookings.)
- Steps: I let the request reach the book and cut off its reply. B1046, Take items back, 2 of the 4 heaters, save. "The book isn't answering… then try again." Press save again. Also B1020, Take payment, £300, the same.
- Happens: "Everything is back." The booking is Returned with 2 heaters still at the customer's, and the late charge is there twice, so the whole deposit is kept. B1020 has two payments of £300.
- Should: notice that it is the same press.

**4. A booking whose days have passed can still be handed over, without a look at the stock.**
- Steps: B1042 (the only Bouncy castle, 28 to 30 May, paid) is never collected. Set the day to 31 May. New booking for Megan Price, 31 May to 1 June, Bouncy castle: "1 free". Save, take the money, Hand over. Then on Today press Send out on B1042.
- Happens: "B1042 is out with Louise Kendrick." Both bookings now have the one castle out. B1042 is "1 day late" from its first minute; taken back at once, it costs her £101.00, and £29.00 of her £130.00 deposit is returned.
- Should: check the stock when something goes out, and ask for new dates when the old ones are over.

**5. A waiting text and a file that can't be written stop the whole book.**
- Steps: text service Off, send a reminder, so that one text waits. Then keep the book from writing its file, as a full disk or a locked file would (a folder named `data.json.new`).
- Happens: at the next try, within 30 seconds, the server ends with an error. Every page says "The book isn't answering" until somebody starts it again by hand.
- Should: go on, and say that it can't save.

**6. One wrong address stops the book for everybody.**
- Steps: open `http://localhost:5501//` (two slashes at the end).
- Happens: the server ends ("Invalid URL"). Start it again with that tab still open and it is down again in a fifth of a second, because Chrome keeps trying the address.
- Should: "Not here", and carry on.

**7. The stock can be cut below what is promised, if the booking is more than about six months away.**
- Steps: New booking, 2 Garden shredders, 4 to 6 December 2026. Items, Garden shredder, change 2 to 1, save.
- Happens: saved. The booking still has 2. Opened to change its note, it says "Only 1 free" and can't be saved any more. The book looks 180 days ahead, and a booking can be made for any day after that.
- Should: refuse, as it does for a nearer booking ("4 are promised on 28/05/2026, so the stock can't be less than that").

**8. Keeping one thing longer is charged for all of them, also those already back.**
- Steps: B1046, 4 patio heaters to 27 May. Take 3 back with Came back on 27 May. The customer keeps the last one a day longer: Change, Comes back 28 May.
- Happens: £288.00 becomes £384.00. That is £96.00 for one more day of one heater at £24.00.
- Should: £24.00 more.

**9. Once a reminder is sent, a corrected one can't be sent that day.**
- Steps: B1049 (goes out 29 May), Send reminder. The text says "ready to collect on Friday 29 May". Change the booking to 28 to 30 May. Or: B1047, send, then correct the customer's phone number to a mobile.
- Happens: both still say "Reminder sent", and there is no button. Beth Holloway keeps a text with the wrong day, and the school never gets one. (The first report's 25 is about a text that was still waiting.)
- Should: offer the reminder again when the day or the number has changed.

**10. A waiting text goes out after the hire has gone out or come back.**
- Steps: text service Off. Send the reminder for B1050 (due back today) and for B1042 (goes out today). Send B1042 out and take B1050 back. Text service Normal, Try now.
- Happens: Gareth Pugh is told that his washer "is due back on Thursday 28 May" after he returned it. Louise Kendrick is told hers "will be delivered" when it has been. (24 and 25 in the first report are about cancelled and moved bookings.) A related one, with the text service on: set the day to 31 May, and the reminder for B1049 says "is ready to collect on Friday 29 May".
- Should: drop a text that is no longer true.

**11. If a price changes while the form is open, the customer is booked at another price than the one on the screen.**
- Steps: window 1, New booking, 1 to 2 July, Log splitter: Total £96.00. Window 2, Items: £60 a day, and untick For hire. Window 1, Save booking.
- Happens: the form still says £96.00. The booking is made at £120.00, with nothing said, and for an item the shop has stopped hiring out.
- Should: say what changed before it is saved.

**12. Two new bookings in two tabs share one draft, and saving one throws the other's away.**
- Steps: begin a booking in tab 1. The phone rings: New booking in tab 2, Start again, fill it in, with a note. Tab 2 says "Kept as a draft in this browser". Save tab 1. In tab 2, look at Items and come back.
- Happens: tab 2 went on saying that it was kept, but the form is empty.
- Should: keep the draft until its own booking is in the book, as the README says.

**13. Coming back to a booking begun from a customer's page puts the first customer back.**
- Steps: Marcus Bell's page, New booking for them. Press New customer, type Dina Marsh with phone and address, add chairs. "Kept as a draft". Look at Items, press the browser's Back.
- Happens: the customer is Marcus Bell again, and Dina's name, phone and address are gone. The items are still there, so the booking looks right.
- Should: the draft as it was left.

**14. What you type just after Save is lost, and a draft of the saved booking stays behind.**
- Steps: New booking on a slow connection (I held the answer for 2.5 s). Save booking, then add "Gate code 4471" to the note.
- Happens: the booking is in the book without the note. New booking then opens with "This is the draft you began", the same booking once more, ready to be saved twice.
- Should: lock the form while it saves.

**15. "Only 0 free" stays after something has come free, and Save won't ask again.**
- Steps: New booking, 6 June, Bouncy castle: "Only 0 free". Somebody else cancels B1057, which had it. Press Save booking, twice.
- Happens: "There are not enough of Bouncy castle on these dates", each time. The book itself says 1 is free. Only changing the dates or opening the form again helps.
- Should: ask the book at every Save.

**16. Two people can take the same things back twice.**
- Steps: B1043, 60 chairs out. In both windows open Take items back, 30 chairs and 0 of the rest. Save window 1, then window 2, which still says "60 still out".
- Happens: 60 of 60 are back, and 30 chairs are still at the cricket club. No word that somebody was there first.
- Should: say that it changed, as it does for other changes.

**17. A booking whose deposit is unpaid says "To pay: Nothing".**
- Steps: B1057, take the £63.00 for the hire. The £100.00 deposit is still to come.
- Happens: To pay is "Nothing" on the booking, in Bookings and on Priya Raman's page, and the filter "Still to pay" leaves it out. It can't go out like that; Today does say "£100.00 deposit", but only on the last day or two.
- Should: show the deposit wherever "to pay" is shown.

**18. No booking shows its year.**
- Steps: New booking, 5 to 7 June 2027, a marquee.
- Happens: the booking says "Sat 5 Jun to Mon 7 Jun". In Bookings it is "5 Jun to 7 Jun", above B1060 of June 2026. "2027" is nowhere on the booking, the list or the customer's page. A wedding a year ahead, or a year typed wrong, looks like this summer.
- Should: show the year when it isn't this one.

## B. Stops a job, or can't be read or reached

**19. In a window 1,024 wide, the items on the booking form can't be read.** (Another page than the first report's 36.)
- Steps: B1020, Change, or any New booking with items, at 1,024 by 768; also at 960 and 880.
- Happens: each name and price is one word to a line, and the − button lies over it. At 880 the item's price and its × stand outside the card, and the topmost ones lie under the box with the total. See `look/shots/lines-1024.png` and `lines-880.png`. At 1,100 the button no longer covers them, but it is still about a word to a line. Fine from 1,200 and on a phone.
- Should: stack, as on a phone.

**20. "Skip to the page" opens an error.**
- Steps: on any page press Shift+Tab until "Skip to the page" shows, then Enter.
- Happens: "This page didn't open. There is no such page." While changing a booking it asks "Leave without saving?". It is the first thing a person with only a keyboard meets.
- Should: go to the page.

**21. When the book is slow, nothing says so.**
- Steps: B1020, Change, a new note, Save changes, with the book's answers held back (weak Wi-Fi in the yard).
- Happens: after 30 seconds the button is only paler. No "Saving", no message, and no way to tell whether it was saved.
- Should: say that it is saving, and give up with a sentence after a while.

**22. After "Somebody else changed this customer" you are stuck, and sometimes it wasn't somebody else.** (The first report's 37 is about items.)
- Steps: Tom Askwith's page open; his phone is changed in another window. Change details, new email, save: refused. Close, open it again.
- Happens: still the old phone number, and refused again, until the page is reloaded. And on a booking: if only the answer to Save changes is lost, pressing Save again says "Somebody else changed this booking". It was you, and it was saved.
- Should: open with the customer as it is now; notice your own save.

**23. Two buttons throw typing away without a question.**
- Steps: B1059, Change, type a long note; somebody else gives it a discount; Save changes. The only way on is "Open it as it is now". Or: B1050, Take items back, Damaged, £45, a description, then Close.
- Happens: the note is gone. The damage and its description are gone, though Escape in the same dialog does ask.
- Should: keep the words beside the new version; ask on Close as on Escape.

**24. On a phone, Back doesn't close a dialog; it changes the page behind it.**
- Steps: 390 by 844, B1020, Take payment (it fills the screen). Press Back twice.
- Happens: nothing seems to happen, but the page behind is now Today. Record payment still books £100.00 on B1020.
- Should: Back closes the dialog first.

## C. Annoys, or is wrong in a corner

**25. A number of items that isn't plain is changed without a word.** New booking, Folding chair: 0, "12 chairs", 1,5 and an empty box all become 1, and 2.5 becomes 3. Also, the press right after typing is lost: type 40 chairs, then press × on the tables: the tables stay. Should: say what is wrong, and take the press.

**26. Lists don't follow what others do.** Items open, and somebody hands over B1045: 22 seconds later it still says "2 of 2 in the shop" for the hedge trimmers. Bookings still says "Booked" for one that was cancelled. Today does follow, so people will trust the others too. Should: follow, or say how old it is.

**27. Moving a booking to a later week makes it one day long.** B1020 (5 to 7 June), Change, Goes out 12 June: Comes back becomes 12 June as well and the hire falls from £1,401.00 to £467.00. Should: keep the three days, or say so.

**28. The Change page shows two delivery prices.** Put "In town" up to £25 and "Free from" to £400, then open B1042, Change. The choices say £25.00 and "free when the hire comes to £400.00 or more", while the sum beside them says Free on a hire of £303.00. The booking rightly keeps its own terms, but the page tells you otherwise. Should: show this booking's terms.

**29. The charge for a cancelled booking can't be invoiced.** B1047, a school with an account, goes out tomorrow. Cancel it: £107.00 is still to pay. There is no invoice to issue, and the book refuses one ("once everything is back"). Customers with an account pay on the invoice. Should: allow one.

**30. Small ones.**
- The customer list in New booking stops at eight without saying so: type "th" and Tom Askwith is missing. With a few hundred customers somebody will be added twice.
- Enter in the empty Customer box picks Aisha Malik, the first by the alphabet. In the empty item box it adds a Cordless drill.
- While a text is waiting, Today is drawn again every 30 seconds, and somebody using the keyboard is thrown back to the top of the page each time.
- A draft from last week says "kept at 10:04", with no day.
- Change a booking, press Back, Stay here, Back, Leave: the next Back opens the change form again. Pressing Back twice quickly asks the question twice, one on top of the other.
- If a save reaches the book in two pieces, as on a slow network, a letter with an accent can be spoiled: "Café Zoë" was saved as "Caf�� Zoë". I cut the message by hand in the middle of the é; it will be rare.

## What the book has, and who tried it

| Part | First report | This one |
|---|---|---|
| Today: figures, Hand over, Send out, Take back, Send reminder | yes | days that have passed, a slow service, while others work |
| Bookings: search, filters, sorting, pages, download | yes | years, deposits, following others |
| New booking: customer, days, items, delivery, discount, deposit, draft | yes | two tabs, Back, prices that change meanwhile, odd numbers, Enter |
| Changing a booking | yes | part of it already back, lost answers, Back, moved dates |
| Payments, deposits, giving back | yes | lost answers, deposit alone unpaid |
| Taking items back | yes | twice, by Enter, by two people, closed half way |
| Cancelling | yes | by keyboard, for an account |
| Items: change, stop | yes | adding one (right), bookings far ahead |
| Customers: search, new, change | partly | two people, typing in another number |
| Invoices: list, one, print | yes | print in the light look (right) |
| Reports: periods, own days, sorting | yes | one single day (right) |
| Settings: shop, VAT, delivery, texts, the day | yes | the real date, prices against old bookings |
| Help, Skip, More on a phone, light and dark | keys and looks | Skip, More; the look keeps what is typed (right) |
| Promises: prices, discount, deposits, late, cancelling, invoices | yes | things already back |
| Promises: two people, drafts, texts | yes | combined with each other |

## Checked and found right

- 6,860 bookings: every page and the search answer in under 0.2 s; asking what is free over two months takes 0.4 s.
- A customer name of 117 letters, on a wide window and on a phone: no page gets too wide.
- An invoice printed in the light look on A4, also a long one of 14 lines.
- No page is cut at 390, 360 and 320 wide.
- Adding an item, and booking it straight away.

## Not checked

- **Real things:** a phone, a printer, a text company, two computers on a network. Slow and lost answers were made by holding or cutting them in the browser, the full disk by blocking the file.
- **Other browsers** (Safari, Firefox, Edge) and a screen reader.
- **Real people** using it for a day, and a power cut in the middle of a save.
- **Somebody who means harm:** the book has no password; I only noticed that one address stops it.
- **The law:** VAT on cancelled and late charges, how long to keep customers' details.
- Whether the shop means to charge an extension another way than I assumed in 8: neither the README nor Help says.

The scripts are in `look/` (`node a.cjs cancelEnter` runs one), pictures in `look/shots/`, used copies in `look/copies/`. `app/` is untouched, and everything I started is stopped.
