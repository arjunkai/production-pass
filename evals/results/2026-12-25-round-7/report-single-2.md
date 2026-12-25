# Hire book: does it hold up?

**Not yet.** It loses payments, promises things that are not in the shop, undercharges and overcharges, and says that texts, emails and safety copies happen when they do not. 47 findings, worst first. Nothing was fixed.

Everything below was seen happening in Chrome on copies of the book (version 1.4.0), starting from the sample book on Thursday 28 May 2026 unless another day is given.

**A** = loses work, or gives a wrong or false answer. **B** = stops a job. **C** = smaller.

---

## A. Loses work, money or gives a wrong answer

**1. A payment disappears when somebody else is changing the same booking.**
- Steps: window 1, open B1045 and press Change. Window 2, open B1045, Take payment, record £216.00. Window 1, type a note, Save changes.
- Happens: "B1045 is changed." The booking says Paid £0.00, To pay £216.00. The payment is gone from the page and from `data.json`, and "What happened" has no trace of it. Taking a payment does not count as a change, so the "somebody else changed this" check (which works for other changes) stays quiet.
- Should: keep the payment, or say that the booking changed. README: "nobody's change is written over by somebody else's".

**2. Things that are late are promised, and handed, to somebody else.**
- Steps: the only scaffold tower is out and 2 days late (B1040). New booking, Tom Askwith, 28 to 29 May, Scaffold tower. It says "1 free on these dates". Save, take both payments, Hand over.
- Happens: all of it works. Items then says "2 out, 0 in the shop now" for a shop that has 1. The same with the 4 patio heaters that are late on B1046: all 4 could be booked for today.
- Should: "none free" until it is back (README and Help both promise it).

**3. Late and damage charges above the deposit are never asked for, and the invoice says "Paid".**
- Steps: Take back B1048 (deposit £80), tick Damaged, £200. Or take back B1031 (deposit £25, 14 days late). Or take back B1040 (account, no deposit, 2 days late).
- Happens: B1048 To pay "Nothing", so £120 is lost. B1031 charge £196, kept £25, To pay "Nothing"; its invoice has a total of £238.00 with "Nothing, it is paid" and is listed as Paid, though £67 came in. B1040's invoice has a total of £315.00 but "Still to pay £225.00", so its £90 late charge is lost, and it says "Part paid" though nothing was paid. For an account customer every late or damage charge is lost this way.
- Should: add what the deposit does not cover to what is owed, on the booking, the customer and the invoice.

**4. Late charges do not stop at the price of replacing the thing.**
- Steps: Take back B1031, a wallpaper steamer 14 days late. Replacing one costs £85.
- Happens: "14 days late. £196.00 is charged", and £196 goes on the booking and the invoice.
- Should: £85.00 at most (README, Help).

**5. When late things come back in parts, everything is charged each time.**
- Steps: B1046, 4 patio heaters, 1 day late, £24 a day each. Take back 1: the box says £96.00. Then take back the other 3 the same day: £96.00 again.
- Happens: £192 charged, and the whole £160 deposit is kept.
- Should: £24, then £72: £96 in all, with £64 going back to the customer.

**6. A customer gets the same reminder again and again when the text service is slow.**
- Steps: set the text service to Slow. Today, B1049, Send reminder. Wait.
- Happens: the book says "isn't answering", though the text was delivered. It then sends it again every 30 seconds: 3 delivered after 75 seconds, 4 after "Try now", 5 by the time the service was normal again. It has no end while the service is slow. Each try goes with a new reference, so the service cannot tell that it is the same text.
- Should: once each (README), "never gets the same reminder twice" (Help).

**7. A number the text service turns down is shown as "Reminder sent".**
- Steps: Today, B1047 (Thornwick Primary School PTA, 01632 960221), Send reminder.
- Happens: the service page says "Rejected: not a mobile number". The book says "Reminder sent to 01632 960221." and "Sent Thu 28 May", and the button is gone for the day.
- Should: say that it was turned down, so that somebody rings (README, Help).

**8. Of two customers with the same name, the booking always goes to the first.**
- Steps: New booking, type "sarah", pick the second Sarah Thompson (07700 900861, Orchard House). Or open her page (C123) and press "New booking for them".
- Happens: the form shows the other one (07700 900347, 4 Mill Row), and the booking is saved under her (C108). The second Sarah cannot be given a booking at all. The reminder, address and invoice go to the wrong person.
- Should: book for the one who was picked.

**9. An amount with a comma is cut to what stands before it, without a word.**
- Steps: B1020, Take payment, type 1,201.00, Record payment.
- Happens: "£1.00 recorded." The same with a deposit of 1,000 on a new booking (£1.00), an item's week price of 1,200 (£1.00 a week, saved), its replacement cost of 12,000 (£12.00), and "Free from" 1,000 in Settings (£1.00, so nearly all delivery becomes free). "12 pounds and 50p" records £12.00. A recorded payment cannot be taken out again.
- Should: read 1,201.00 as £1,201.00, or refuse it.

**10. Changing anything on a booking gives it today's prices.**
- Steps: B1020 was made with the marquee at £90 a day; it is now £95. Change, add a letter to the note, Save.
- Happens: the form shows £1,401.00 up to the last moment; the saved booking is £1,431.00.
- Should: "A booking keeps the prices of the day it was made."

**11. Cancelling exactly three days before costs half the hire.**
- Steps: B1052 goes out on 31 May and is paid. Cancel booking.
- Happens: "It goes out in 3 days, so half of the hire is charged: £42.00", and £42 is kept.
- Should: nothing (README and Help: free three days or more before). One, two and four days were right.

**12. Hires of 12 or 13 days cost too much.**
- Steps: New booking, 1 to 12 July, one cordless drill (£12 a day, £48 a week).
- Happens: £108.00. The five days over are charged by the day, with no limit.
- Should: £96.00, since the days over never cost more than one more week.
- Already in the book: B1019 £405 (should be £360, and invoice INV-2051 was issued with it), B1053 £522 (£464), B1055 £486 (£432). I worked out all 60 totals again; the other 57 are identical.

**13. A new booking is lost if saving it fails.**
- Steps: fill in a new booking, stop the book (or let somebody else take the last item first), press Save booking. An error is shown. Look at another page and come back, or reload.
- Happens: the form is empty. The draft is thrown away before the book has answered, while the page still says "Kept as a draft in this browser at 15:44".
- Should: the draft stays "until the booking is in the book".

**14. The form says delivery is free, and the saved booking charges for it.**
- Steps: New booking, 1 to 2 July, a marquee and a speaker set (£270), delivered up to 20 miles, discount 10%.
- Happens: the form shows Delivery Free, Total £243.00. The saved booking shows Delivery £48.00, Total £291.00.
- Should: the form should say £291.00 before saving. The hire is £243 after the discount, under £250. The customer has been told the wrong price.

**15. Some discounts make a booking that cannot be paid or handed over.**
- Steps: 25 folding chairs for 28 May, discount 5%. To pay £29.69. Take payment with the £29.69 the box fills in.
- Happens: "That is more than is owed. £29.69 is left to pay." With 5 chairs and 7.5%, £5.78 is taken, then To pay is "£0.00" in red, and Hand over says "£0.00 of the hire is still to pay. Take the payment first." A payment of £0.00 is refused, so there is no way on except to change the discount. The book keeps parts of a penny.
- Should: round to whole pence.

**16. The book says it is copied every night. It is not.**
- Steps: Settings, Safe keeping: "copied every night at 2:00, and the last 14 copies are kept … in the folder 'copies'. You don't have to do anything for this." I ran the book with its clock going from 1:59:30 to 2:01:10.
- Happens: no folder, no copy. Nothing in the code makes one.
- Should: make the copies, or not say so. A shop that relies on this loses everything with one bad disk.

**17. The book says it emails the invoice. It does not.**
- Steps: take back B1050, Issue invoice. "A copy is emailed to Gareth Pugh at … as soon as you issue it", then "INV-2058 is issued and on its way to gareth.pugh@post.example."
- Happens: the server made no outgoing connection of any kind (I recorded them), and nothing in the code sends email.
- Should: send it, or say to print it. As it is, nobody will send the customer the invoice.

**18. Issued invoices change when the VAT rate changes.**
- Steps: open INV-2057: Without VAT £493.33, VAT at 20% £98.67. Settings, VAT 25, Save. Open it again.
- Happens: Without VAT £473.60, VAT at 25% £118.40. The list of invoices still says £98.67.
- Should: "An issued invoice never changes, not even when the VAT rate does."

**19. One person's settings are written over by another's, without a word.**
- Steps: two windows on Settings. Window 2 changes the shop's phone and saves. Window 1 changes the email and saves.
- Happens: "The shop: saved." The old phone number is back. The same with the delivery prices.
- Should: keep both, or say that it changed. Invoices and texts carry these.

**20. A text still waiting for a cancelled booking is sent.**
- Steps: text service Off. B1045, Send reminder, then cancel the booking. Turn the service on, Try now.
- Happens: the customer is told "your hire B1045 … is ready to collect on Thursday 28 May".
- Should: not be sent (Help says so). Two cases of the same fault: B1049 moved to 10 June while its text waited, and the text went out saying 29 May; B1048 came back while its text waited, and the customer was still told that it is due back.

**21. "Changed your mind later? Find it in Bookings under Cancelled and bring it back." There is no way to.**
- Steps: cancel B1052; the box says this. Then Bookings, status Cancelled, B1052.
- Happens: the page has no button at all, only links to Bookings and the customer.
- Should: not promise it. It is said at the moment somebody decides on something final.

**22. "Items you add are held for you for 20 minutes." They are not.**
- Steps: window 1, New booking, 1 to 2 July, add the only log splitter, do not save. Window 2, book the same thing for somebody else: it saves. Window 1, Save.
- Happens: "Not enough on these dates. Log splitter: none free."
- Should: hold it, or not say so.

**23. "How busy each item was" leaves out hires that began before the period.**
- Steps: Reports, This month.
- Happens: Scaffold tower 8 days, 26%. The hire of 27 April to 8 May is not counted at all. Counted again from the bookings: 16 days, 52%. Also wrong for May: cement mixer 7 (12), marquee 10 (14), folding table 162 (202), folding chair 932 (1,172), glasses 45 (61), log splitter 0 (2). For 5 to 11 May the tower shows 0 days; it was out on 4.
- Should: do what the page says: "Every day an item was hired … counts, whenever the hire began or ends."

**24. "Last month" gives this month on the last days of some months.**
- Steps: Settings, set the day to 31 May 2026. Reports, Last month.
- Happens: 1 to 31 May, with "Last month" lit. The same on 30 March, 31 July and 31 December. 30 May and 28 May were right.
- Should: 1 to 30 April.

**25. Searching Bookings from a later page says "No booking matches".**
- Steps: Bookings, Next page twice, type Osei.
- Happens: "No booking matches. Try fewer letters". From page 1 the same word finds B1052 and B1010.
- Should: go back to page 1 on a search, as it does for the status.

**26. The delivery address of the customer picked first stays when another is picked.**
- Steps: New booking, pick Tom Askwith, choose Delivered in town: his address is filled in. Now pick Priya Raman. Also: leave Tom's half-made booking, open Priya's page, New booking for them, Save.
- Happens: the booking is Priya's, delivered to 31 Bridge Road, Elmsby, which is Tom's.
- Should: an address that the form filled in itself should follow the customer.

**27. "Nothing was saved. Try again." is not true when `data.json` is held by another program.**
- Steps: hold `data.json` open in another program. B1057, Take payment, £63.00. "Something went wrong in the book. Nothing was saved. Try again." Press again.
- Happens: the second press says "That is more than is owed. £0.00 is left to pay." After a reload the booking says Paid £103.00, while the file has only £40.00. The payment is in the running book but not on the disk: it is gone if the book is stopped before the next save that works.
- Should: take the change back, or say what is so.

**28. A double click on Today hands over the next booking too.**
- Steps: with B1045 paid, press "Send out" on B1042 twice, 0.2 seconds apart.
- Happens: "B1042 is out with Louise Kendrick." and "B1045 is out with Sarah Thompson." The list moves up, and the second press lands on the next customer's button. Nothing in the book undoes a hand-over; it can only be taken back as returned.
- Should: the second press does nothing.

**29. If the answer gets lost, pressing Save again makes a second booking.**
- Steps: New booking, Save, with the connection cut after the book got it but before its answer arrived. "The book isn't answering … then try again." Press Save again.
- Happens: B1061 and B1062, the same booking twice, both holding stock.
- Should: be saved once.

**30. Stock can be made smaller than what is promised more than 180 days ahead.**
- Steps: book the only log splitter for 20 to 22 December 2026. Items, Log splitter, How many: 0, Save.
- Happens: "Log splitter saved." The December booking stands with nothing to hand over. For nearer bookings the check works ("2 are promised on 05/06/2026").
- Should: count every booking to come.

---

## B. Stops a job, or cannot be read or reached

**31. Something that is no longer for hire cannot be taken back.**
- Steps: Items, Pressure washer, untick For hire, Save. Open B1050 (it is out and due today), Take items back.
- Happens: "There is nothing left to bring back on this booking." It stays out for ever, with its deposit. On B1043 the washer is simply missing from the list of 11, so that booking cannot be finished either. Way round: put the item back on hire first, which nothing tells you.
- Should: "Bookings that already have it carry on as they are" (the item's own box says so).

**32. With many items, the Save button of "Take items back" is off the screen.**
- Steps: B1043 (11 items) in a window of 1366 by 768, Take items back.
- Happens: the title is cut off at the top, and Close and "Save what came back" are 30 px below the bottom edge. The box does not scroll, by wheel or by keyboard. At 768 px high it starts at 9 or 10 items, and sooner in a lower window or with Damaged ticked. Enter in a box does save, but nobody is told. On a phone it is fine.
- Should: scroll, with the buttons in sight.

**33. In a window under about 1,260 px, Bookings loses "To pay" and "Status".**
- Steps: Bookings at 1024 px wide (or a 1366 laptop at 125%).
- Happens: the table is cut at the edge of its card and cannot be scrolled. At 1024 the Total is cut through, and To pay and Status are not there. It goes on down to 861 px; the phone layout below that is fine.
- Should: scroll or fold, as the invoice list does.

**34. An invoice printed in the dark look is nearly blank.**
- Steps: press Dark, open INV-2047, Print (I made the PDF).
- Happens: names, items, amounts and total are very light grey on white. The dark look comes on by itself on a computer set to dark.
- Should: print dark on white whatever the look.

**35. A longer note is cut off after two lines, with no sign that there is more.**
- Steps: open B1020.
- Happens: the note ends at "The lane floods after". Hidden: "rain, so come in by the top gate, code 4471. A gas pipe runs along the hedge side: no pegs there, use the weights." On a phone still less shows. It can be read only by pressing Change, and not at all once the booking is returned or cancelled.
- Should: show the whole note.

**36. On a phone, the "text waiting" bar covers the whole menu.**
- Steps: 390 px wide, text service Off, send a reminder.
- Happens: the yellow bar lies over Today, Bookings, New, Items and More. None can be pressed until the text has gone, which may take hours.
- Should: stand above the menu.

**37. After "Somebody else changed this customer", there is no way on.**
- Steps: two windows on Tom Askwith. Window 2 changes his phone. Window 1, Change details, change the email, Save: refused. Close, wait 12 seconds, Change details, Save again.
- Happens: refused again, every time, until the page is left or reloaded, which nothing says. Items does the same, and opened again it still shows the old price.
- Should: load the newer version, or offer to, as the booking form does.

**38. The address with two slashes stops the whole book.**
- Steps: open the book's address with a second slash at the end, such as `http://localhost:5501//`, in a browser.
- Happens: the server ends (exit code 1). Every window then gets "The book isn't answering" until somebody starts it again.
- Should: answer "not here" and go on.

---

## C. Smaller

**39. "Skip to the page" opens an error.** Go to the link by keyboard and press Enter: "This page didn't open. There is no such page." It should move to the page's content.

**40. In the booking form the keyboard loses its place.** Go to "How it gets to the customer" with Tab and press the down arrow: the choice moves one step, the focus is lost, and further arrows do nothing. The same after each press of plus or minus on an item: a second Enter does nothing, so 20 chairs cannot be reached with the plus button. Tab brings the focus back near the same place.

**41. Bookings does not find a phone number typed without spaces.** 07700900229 gives "No booking matches"; the box offers "phone", and Customers finds the same number.

**42. Money given back is always recorded as "Card".** B1052 was paid by bank transfer; cancelling records "Given back · Card" and "Deposit given back · Card". Nobody is asked, so the cash and bank records will not agree with the book.

**43. A damage charge is dropped if "Back now" is 0.** B1043, Marquee: 0 back, Damaged, £40, Save. "Saved. The rest is still out.", with no charge and no word about it.

**44. A reminder names something that is already back.** B1053 with the cement mixer back and the compactor still out (day set to 5 June): the text says "your hire B1053 (Cement mixer and 1 more) is due back".

**45. The deposit box and the sum disagree.** New booking, add a marquee, type "Green Acre Gardens" in full without picking it from the list: the box says 150.00, the sum beside it £0.00.

**46. Messages that are no longer true stay.** Settings, save another day: the line under it goes on saying "The book is on" the old day. In the booking form, "A hire can be 90 days at most." stays after the dates are put right.

**47. Typing is thrown away without asking.** Type a new customer in the booking form, press "Choose somebody in the book", then "New customer" again: name and phone are gone. Change the shop's address in Settings and go to another page without saving: no question, and it is lost.

---

## Checked and found right

- The booking totals not named in 12. For April, May and the year: money taken, number of bookings, cancelled, average length, and late and damage charges. All 17 stored invoices add up from their own lines, with the right VAT (INV-2051 carries the wrong price of 12). What each customer owes agrees with the bookings list.
- Two people changing the same booking (other than payments) or taking the same things back; the last item going to two people at the moment of saving.
- A double press on Save booking makes one booking. The question before leaving a changed booking, by link and by Back. The draft when nothing fails. A changed booking survives the book being stopped.
- The search keys, the downloaded list, colour contrast in both looks, nothing jumping while a page loads, and no page wider than the screen from 320 to 1366 px with the sample book.

## What I did not check

- A real phone or tablet, a real printer, a screen reader, or any browser but Chrome.
- Real customers' data, or a book with thousands of bookings.
- The real text company: only the stand-in, and not with a cut-off or nonsense answer.
- Real people meeting it for the first time. I did not run newcomer tests.
- Who may open the book: there is no sign-in. I did not look into security.
- A power cut or a full disk while saving (only a file held by another program).
- The book running for days on the real date, or past midnight with a page open.
- Text at 200% as such; I only narrowed the window.

Test scripts are in `(a file)`, pictures in `(a file)`, the copies I used in `(a file)`. `(a file)` was not touched. All servers and browsers I started are closed.
