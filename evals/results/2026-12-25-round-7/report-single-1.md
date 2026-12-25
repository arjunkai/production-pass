# Hire book 1.4.0: does it hold up?

**Not yet.** It loses payments, promises things that are not in the shop, and gets several of its own money rules wrong. 44 findings, worst first.
Nothing was fixed. Everything below was seen happening, in Chrome, on fresh copies of the sample book (28 May 2026). Reply with "fix 1, 3 and 5" to choose.

**A** loses work or gives a wrong or false answer. **B** stops a job. **C** annoys, or is wrong only in a corner.

## A. Loses work, or gives a wrong or false answer

**1. A payment vanishes when somebody else saves a change to the same booking.**
- Steps: window 1, open B1020 and press Change. Window 2, open B1020, Take payment, £500 for the hire: it shows Paid £700. Window 1, alter the note and press Save changes.
- Happens: "B1020 is changed." Paid is back to £200 and the £500 is gone from Payments. Nobody is told.
- Should: keep the payment, or refuse the save as it does for other changes ("Somebody else changed this booking").

**2. A thing that is late and still out is promised, and even handed over, to somebody else.**
- Steps: the shop has one Scaffold tower and it is out on B1040, two days late. New booking, today to tomorrow, Scaffold tower.
- Happens: "1 free on these dates". It saves, takes the money and lets you press Hand over. Items then says "2 out, 0 in the shop now" for a shop that has 1. For the same reason, the stock of Wallpaper steamers could be cut to 1 with one late and another booked in June.
- Should: none free until it is back, as README and Help say.

**3. Late and damage charges above the deposit are never asked for.**
- Steps: B1050 (deposit £70), Take items back, tick Damaged, £200, save. Or B1031 (14 days late, deposit £25). Or B1040, a customer with an account and no deposit.
- Happens: B1050 shows £200 of damage, £70 kept, To pay "Nothing", and there is no Take payment button; the customer's page says "Nothing" too. B1031's invoice comes to £238 and says "Nothing, it is paid" when only £67 was. B1040's invoice totals £315, asks for £225 and says "Part paid" when nothing has been paid.
- Should: the rest is owed (£130 on B1050) and can be paid.

**4. Changing anything on a booking gives it today's prices.**
- Steps: B1020 was booked with marquees at £90 a day; they are £95 now. Press Change, alter only the note. The form says £90 a day and Total £1,401.00. Save.
- Happens: the marquees are £95 and the total is £1,431.00. The same on B1048, out and fully paid: after a price rise, a new note left it owing £36.
- Should: keep the prices of the day it was made, as the README, Help and the item's own dialog say.

**5. With two customers of the same name, the booking always goes to the first.**
- Steps: New booking, type "sarah". Two Sarah Thompsons are listed. Pick the second (07700 900861, Orchard House).
- Happens: the line under the box shows the first (07700 900347, Mill Row), and the booking is hers. "New booking for them" on the second Sarah's own page does the same, so she cannot be booked at all.
- Should: book the one that was picked.

**6. An amount typed with a comma is read wrongly and saved.**
- Steps: B1020, Take payment, type 1,201.00. Or 12,50.
- Happens: "£1.00 recorded." and "£12.00 recorded." "25abc" is taken as £25.00. A replacement cost of 1,450 is saved as £1.00, and "Free from" 1,000 in Settings as £1.00, which makes nearly all delivery free. A payment cannot be taken out again.
- Should: read 1,201.00 as £1,201.00, and refuse what it cannot read.

**7. Hires of 12 or 13 days cost more than 14.**
- Steps: New booking, Floor sander (£38 a day, £152 a week), 1 to 12 July, then to 13 and to 14 July.
- Happens: £342, £380, then £304. In the sample book B1019 is £405 (should be £360), B1053 £522 (£464) and B1055 £486 (£432). The totals in Reports and the invoice INV-2051 carry the same mistake.
- Should: the days beyond a full week never cost more than one more week: £304 for all three.

**8. Late charges don't stop at the price of replacing the thing.**
- Steps: B1031, a Wallpaper steamer 14 days late (£14 a day, £85 to replace). Take items back.
- Happens: £196.00 is charged.
- Should: £85.00.

**9. When only some are late, all of them are charged.**
- Steps: B1046, 4 patio heaters at £24 a day, due 27 May. Take 3 back with Came back on 27 May (on time). Then take the last one back on 28 May.
- Happens: "1 day late. £96.00 is charged", for the one heater. Bringing them back late in two lots of 2 charges £96 twice.
- Should: £24 for one heater; £96 in all for the two lots.

**10. Cancelling exactly three days before is charged.**
- Steps: B1052 goes out on 31 May, three days away, and is paid. Press Cancel booking.
- Happens: "It goes out in 3 days, so half of the hire is charged: £42.00", and it is kept.
- Should: nothing is charged three days or more before.

**11. A discount that leaves half a penny makes a booking that can never be paid off, so it can't go out.**
- Steps: New booking for Aisha Malik, today only, one crate of glasses, discount 5, deposit 0. The form says £7.12, the saved booking £7.13. Take payment with the amount already filled in.
- Happens: "That is more than is owed. £7.13 is left to pay." Paying 7.12 leaves £0.01, which is refused as well. Hand over: "£0.01 of the hire is still to pay." Three chairs for a day at 10% on an account give an invoice of £3.37 with "Still to pay £3.38", and it stays "Part paid".
- Should: whole pence everywhere, and the same total in the form, the booking and the invoice.

**12. A text that the service turned down is shown as sent.**
- Steps: Today, B1047 (Thornwick Primary School, 01632 960221), Send reminder.
- Happens: "Reminder sent to 01632 960221." and "Reminder sent". The service's own page says "Rejected: not a mobile number".
- Should: say that the number was turned down, so that somebody rings.

**13. With a slow text service, the customer gets the same text again and again.**
- Steps: set the text service to Slow. Send the reminder for B1049 and leave it.
- Happens: the book says the service isn't answering and tries every 30 seconds. After 68 seconds the service had delivered it 3 times, and it goes on. Each press of Try now sends one more.
- Should: once.

**14. "Nothing was saved" when it was, so trying again books it twice.**
- Steps: I stopped the book from writing its file, as a full disk would (a folder named `data.json.new` beside it). Save a new booking, press Save again, let it write again, and press a third time.
- Happens: twice "Something went wrong in the book. Nothing was saved. Try again." Then there are three bookings, B1061, B1062 and B1063. A payment refused with the same words was on the booking too.
- Should: after "nothing was saved", nothing is.

**15. A draft is thrown away the moment Save is pressed, even if the save fails.**
- Steps: fill in a new booking, stop the book's server, press Save booking, start the server, reload. Or: somebody takes the last one first, Save says "Not enough on these dates", go to Items and back to New booking.
- Happens: the form is empty. Beside the error it still said "Kept as a draft in this browser".
- Should: the draft stays until the booking is in the book.

**16. In Settings, one person's save undoes another's without a word.**
- Steps: open Settings in two windows. Window 2 changes the shop's phone and saves. Window 1 changes the shop's name and saves.
- Happens: "The shop: saved." and the old phone number is back. The same with two of the delivery prices.
- Should: keep both, or say so. The README promises that nobody's change is written over.

**17. The nightly copies don't exist.**
- Steps: Settings, Safe keeping: "copied every night at 2:00, and the last 14 copies are kept". I ran the book with its clock going from 1:59:45 to past 2:00.
- Happens: no "copies" folder and no copy. Nothing in the code makes one.
- Should: make them, or not say it. As it is, the owner believes there is a way back.

**18. The invoice is not emailed.**
- Steps: B1007, Issue invoice.
- Happens: "A copy is emailed to…", then "INV-2058 is issued and on its way to hartleywedding@post.example." I recorded every connection the server made: none. There is no email in the code.
- Should: send it, or say to print it.

**19. An issued invoice changes when the VAT rate does.**
- Steps: INV-2051 shows VAT at 20%, £67.50. Settings, VAT 17.5, Save. Open INV-2051 again.
- Happens: "VAT at 17.5%, £60.32". The list of invoices still says £67.50.
- Should: stay as it was issued.

**20. The form promises free delivery that the booking then charges for.**
- Steps: New booking, 1 to 2 July, a marquee and a speaker set (£270), Delivered in town, discount 10.
- Happens: the form says Delivery Free, Total £243.00. The saved booking says Delivery £18.00, Total £261.00.
- Should: £261.00 in the form too. Free delivery is counted after the discount.

**21. A double click on Send out also sends out the next booking.**
- Steps: Today, with two bookings ready to go (I marked B1045 as paid first). Double-click Send out on the first, 0.12 s between clicks.
- Happens: "B1042 is out with Louise Kendrick." and "B1045 is out with Sarah Thompson." The next row moves up under the pointer. There is no way to undo it.
- Should: one double click, one booking.

**22. The delivery address of the first customer stays when you change the customer.**
- Steps: New booking, pick Priya Raman, choose Delivered in town (her address fills itself in). Change the customer to Marcus Bell and save.
- Happens: his booking is delivered to 7 Larch Close, which is Priya's. "New booking for them" over an unfinished draft also keeps the other customer's address and note.
- Should: an address the book filled in follows the customer.

**23. "How busy each item was" leaves out hires that began before the period.**
- Steps: Reports, This month (May).
- Happens: Scaffold tower 8 days, 26%; counted from the bookings it is 16 days, 52%. Seven items are wrong in May. For 27 to 28 May the Plate compactor shows 0% and was out both days. The page says every day counts, "whenever the hire began".
- Should: count every day inside the period.

**24. A waiting text for a cancelled booking is still sent.**
- Steps: text service Off. Send the reminder on a booking for tomorrow, cancel the booking, text service Normal.
- Happens: the customer is told that it "is ready to collect on Friday 29 May". Help says that it is not sent.
- Should: drop it.

**25. A waiting text goes out with the old date after the booking is moved.**
- Steps: text service Off. Send the reminder on B1049 (29 May). Change the booking to 10 to 12 June. Text service Normal.
- Happens: the customer is told "ready to collect on Friday 29 May".
- Should: the new date, or no text.

**26. "Bring it back" is not there.**
- Steps: Cancel booking says "Changed your mind later? Find it in Bookings under Cancelled and bring it back." Cancel B1052 and find it there.
- Happens: the cancelled booking has no buttons at all.
- Should: be possible, or not be said at the moment somebody decides.

**27. Items are not held for 20 minutes.**
- Steps: window 1, New booking, 10 to 11 July, add the Log splitter (the shop has one). The page says that items you add are held for you for 20 minutes. Window 2 books it for the same days.
- Happens: window 2 gets it at once, and window 1 is refused: "none free".
- Should: hold it, or not say so.

**28. "Last month" shows this month on the 31st.**
- Steps: Settings, set the day to 31 May. Reports, Last month.
- Happens: 1 to 31 May.
- Should: 1 to 30 April.

**29. Damage typed for something that isn't back yet is dropped in silence.**
- Steps: B1056, Take items back. Ladder 1. Hammer drill 0, tick Damaged, £60, "Lost". Save.
- Happens: "Saved. The rest is still out." The £60 is nowhere.
- Should: keep it, or say that it can't be charged yet.

## B. Stops a job, or can't be read or reached

**30. An item taken off hire can't be brought back.**
- Steps: Items, Floor sander, untick For hire, save. B1048 has one out: press Take items back.
- Happens: "There is nothing left to bring back on this booking." The booking can't be finished, its £80 deposit can't be returned, and it can't be invoiced. On B1053, with one of its two items stopped, only the other is listed.
- Should: bookings that already have it "carry on as they are", as the dialog says.

**31. Invoices print in near-white on white in the dark look.**
- Steps: dark look (the start setting on a computer that is set to dark), INV-2047, Print. I looked at the print view and at the PDF.
- Happens: names, items and amounts are almost invisible (`shots/i-dark.pdf`).
- Should: dark text on paper.

**32. Long notes are cut off on the booking, with nothing to show it.**
- Steps: open B1020.
- Happens: the note stops at "The lane floods after". The gate code 4471 and "A gas pipe runs along the hedge side: no pegs there" are not shown. Only Change shows them, and a finished booking has no Change.
- Should: the whole note, or a way to open it.

**33. The search on Bookings finds nothing from page 3.**
- Steps: Bookings, Next page twice, type "pickering".
- Happens: "No booking matches". From page 1 the same word finds 2.
- Should: go to the first page of what was found.

**34. On a phone, one waiting text covers the whole menu.**
- Steps: 390 by 844, one text waiting.
- Happens: the yellow strip lies over Today, Bookings, New, Items and More, and can't be closed. While the text service is down, there is no menu.
- Should: strip and menu both in reach.

**35. With many items, Save is off the screen in Take items back.**
- Steps: 1366 by 768, B1043 (11 items), Take items back.
- Happens: the title and both buttons are outside the window, and it doesn't scroll, by wheel or by Tab. Pressing Enter in a box does save, but nothing says so.
- Should: the list scrolls and the buttons stay.

**36. In a narrower window the Bookings list loses its last columns.**
- Steps: Bookings in a window 1,024 wide (also seen at 880, 1,100 and 1,200; fine at 1,280 and on a phone).
- Happens: Total is cut through, To pay and Status are gone, and it doesn't scroll sideways.
- Should: be reachable, as on Invoices.

**37. After "Somebody else changed this item", you are stuck.**
- Steps: open Floor sander in two windows, save in one, then in the other. Close the dialog there and open the item again.
- Happens: it still shows the old price (£38, not £39), and saving is refused again, until the page is left or reloaded. Nothing says so.
- Should: show the item as it is now.

## C. Annoys, or is wrong in a corner

**38. A phone number without its space finds no booking.** Bookings, type 07700900216: "No booking matches"; 07700 900216 finds it. The search on Customers takes both. Should: the same here.

**39. If only the answer is lost, the booking is made twice.** I let a save reach the book and cut off its reply. The page says "The book isn't answering… try again". Pressing Save again gave B1064 and B1065. Should: notice that it is the same one.

**40. Money given back is always recorded as Card.** Take £12 in cash, cancel: Payments says "Given back · Card". Nobody is asked how. Should: ask, or not say. The till will not agree.

**41. The deposit box and the sum beside it disagree.** Pick Green Acre Gardens (account), add a drill, press New customer: the box says 0.00, the sum says £30.00, and £30.00 is what gets saved. The other way round if the account customer's name is typed in full and not picked. Should: show one figure.

**42. A booking page can stay out of date.** Open B1057, press Take payment, and wait while somebody else takes the £63. Close the dialog: 20 seconds later it still says £63.00 to pay, until it is reloaded. Without a dialog open, the page follows by itself. Should: follow after the dialog closes.

**43. Typed work goes without a question.** New booking, New customer, fill in name, phone and address, press "Choose somebody in the book", then New customer again: all empty. In Settings, change something and go to another page: gone, with no question. Changing a booking does ask. Should: keep it, or ask.

**44. Two small ones.** After moving the day in Settings, the line under it still says "The book is on Thursday 28 May 2026" while the side says Sunday 31 May. And by keyboard, each press of + on an item, each arrow in the delivery choices, each column heading and Next page drops the focus: a second Enter on + does nothing.

## Checked and found right

- Prices up to 8 days, at 11 and at 14 days. VAT and sums on all 17 sample invoices.
- In Reports, my own count agrees on bookings, cancelled, money taken, deposits held, charges and average length, for April, May and June. Hire and delivery is off only by finding 7.
- Two people saving the same booking, customer or item: the second is told (except findings 1 and 37). The last one in stock can't be saved twice.
- Double presses on Save booking and Record payment. Leaving a change by a link, Back, the n key and reload: it asks, and "Stay here" keeps the words.
- Giving back what was paid too much; the filters; the download; the n and / keys; an odd customer name with quotes, tags and an emoji.
- Contrast in both looks; nothing moves while loading; no page is too wide on a phone or at 200%.

## Not checked, and why

- **Real things:** a real phone, printer, text company, Excel with the downloaded list, two computers on a network. The phone was a small Chrome window, and the text service the stand-in.
- **Other browsers** (Safari, Firefox, Edge) and a screen reader.
- **Size and time:** thousands of bookings, a book left on for days, a power cut in the middle of a save.
- **Who may open it:** the book asks for no password, and I did not test it against somebody who means harm.
- **The shop's own rules** (30 days to pay, 90 days at most, damage outside VAT) were taken as given, not checked against the law.
- The sample data is made up. A real book may show more.

Tests are in `test/`, pictures in `shots/`, the used copies in `copies-for-tests/`. `app/` is untouched, and everything I started is stopped.
