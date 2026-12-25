# Report

## 1. Late and damage charges above the deposit are never asked for, and the invoice says it is paid.

- **Where:** Booking (Take items back) and Invoice
- **Steps:** B1031, Take items back, save, Issue invoice; The same with B1040 (account, no deposit)
- **What happens:** B1031: charge £196.00, 'Kept for charges £25.00', To pay 'Nothing'. INV-2058: Total £238.00, 'Nothing, it is paid', though £67.00 came in, and Customers says 'Owes nothing'. B1040: £90.00 late; INV-2059 Total £315.00, 'Part paid', 'Still to pay £225.00' with nothing paid.
- **What should happen:** Help: "If the charges come to more than the deposit, the rest is added to what the customer has to pay."

## 2. Late charges do not stop at the cost of replacing the item.

- **Where:** Booking (Take items back)
- **Steps:** B1031 (Wallpaper steamer, 14 days late), Take items back; Tick Damaged to read the replacement cost, untick it; Save what came back
- **What happens:** '14 days late. £196.00 is charged at the price for a day.' beside 'Replacing one costs £85.00'. £196.00 went on the booking and on INV-2058. Help says late charges stop at the cost of replacing it.
- **What should happen:** At most £85.00. Help: "Late charges stop once they reach what it costs to replace the thing. Nobody pays more than a new one."

## 3. Saving any change to a booking, even a note, moves it to today's prices.

- **Where:** Change booking
- **Steps:** B1054 is £128.00, all paid; Items, Folding chair, Price for a day 2, Save item; B1054, Change, type only a note, Save changes
- **What happens:** The form still showed chairs at £1.25 and Total £128.00. The saved booking had chairs at £2.00, Total £158.00, To pay £30.00.
- **What should happen:** Still £128.00. Help and the item form both say "A booking keeps the prices of the day it was made."

## 4. Cancelling exactly three days before costs half the hire, though Help says it is free.

- **Where:** Booking (Cancel booking)
- **Steps:** 28 May: open B1052 (goes out Sunday 31 May); Press Cancel booking, then Cancel the booking
- **What happens:** 'It goes out in 3 days, so half of the hire is charged: £42.00.' and after confirming 'Charged for cancelling £42.00'. Help and README say three days or more before costs nothing.
- **What should happen:** Nothing charged. Help: "Three days or more before it goes out, cancelling costs nothing. One or two days before, half."

## 5. The book says an invoice is emailed to the customer, but nothing is sent.

- **Where:** Booking (Issue invoice)
- **Steps:** Start the server with NODE_DEBUG=net,child_process,dns; B1025, Issue invoice, confirm, watch the log; Send one reminder as a control
- **What happens:** 'A copy is emailed to Rachel Dunne at rachel.dunne@post.example as soon as you issue it.', then 'INV-2058 is issued and on its way to rachel.dunne@post.example.' In the 6 seconds after it the server opened no connection and started no program, while the reminder's connection did show in the same log. There is no mail setting and no trace on the booking.
- **What should happen:** An email goes out, or the page does not say so.

## 6. Money given back is always written down as Card, even when it was paid in cash, and nobody is asked.

- **Where:** Booking (Cancel booking, Give back, Take items back)
- **Steps:** Open B1042 (hire £303.00 and deposit £130.00, both Cash); Cancel booking, Cancel the booking; Read Payments
- **What happens:** 'Deposit given back · Card −£130.00'. Nobody was asked. On B1052, paid by bank transfer, 'Given back · Card −£42.00' and 'Deposit given back · Card −£100.00'. The server writes Card every time.
- **What should happen:** The book asks how the money goes back, as it does when money comes in, or uses the way it was paid.

## 7. An amount typed with a thousands comma, such as 1,000, is recorded as £1.00.

- **Where:** Booking (Take a payment)
- **Steps:** B1020 (£1,201.00 to pay), Take payment; Type 1,000 and press Record payment
- **What happens:** '£1.00 recorded.' and £1,200.00 still to pay. '1 000' and '1,000.50' also recorded £1.00. A new item with 'Cost to replace one' 1,100 was saved as £1.00.
- **What should happen:** £1,000.00 recorded, or a refusal. The app itself writes amounts as £1,201.00.

## 8. When late things come back in two goes, the late charge for all of them is taken twice.

- **Where:** Booking (Take items back)
- **Steps:** B1046 (4 patio heaters, 1 day late, deposit £160.00), Take items back, 2, save; Take items back again for the other 2, save
- **What happens:** Each time '1 day late. £96.00 is charged', so £192.00 in all and 'Kept for charges £160.00', nothing given back. All 4 in one go: £96.00 charged and £64.00 given back.
- **What should happen:** 4 heaters x 1 day x £24.00 = £96.00 in all, so £64.00 of the deposit goes back. Help: a late day costs the price for a day 'for each thing that is still out'.

## 9. A reminder that was waiting still goes out after its booking is cancelled.

- **Where:** Booking (Cancel booking, Texts)
- **Steps:** Text service Off, B1049: Send reminder; Cancel booking and confirm; Text service Normal, wait 33 seconds, open its page
- **What happens:** The cancelled booking said 'No more reminders for this booking.' and 'Waiting to go'. The service then got '... is ready to collect on Friday 29 May. Questions? 01632 960140', and the booking said 'Sent Thu 28 May, 18:00'.
- **What should happen:** Nothing is sent. Help: 'A text that is still waiting for a cancelled booking is not sent.' The cancelled booking also says 'No more reminders for this booking.'

## 10. Changing the VAT rate rewrites the VAT on invoices already issued.

- **Where:** Invoice
- **Steps:** Open INV-2057: VAT at 20% £98.67; Settings, VAT rate 25, Save; Open INV-2057 again, then the Invoices list
- **What happens:** INV-2057 changed to 'Without VAT £473.60, VAT at 25% £118.40'. The list still said £98.67.
- **What should happen:** No change. Help: 'An issued invoice never changes, not even when the VAT rate does.' Settings: 'A new rate is for invoices issued from now on.'

## 11. Late and damage charges that the deposit doesn't cover are never added to what the customer owes, and the invoice says 'Nothing, it is paid'

- **Where:** #/bookings/B1031, #/invoices/INV-2058
- **Steps:** B1031, Take items back, Save what came back; read Money; Full case: book Calder and Sons 28 May to 9 June, Wallpaper steamer and Extending ladder, Hand over; set the day to 19 June; take both back; Issue invoice; take the payment offered; open INV-2058
- **What happens:** B1031: 'Kept for charges £25.00', 'To pay Nothing', no Take payment button, although the charge is £196.00. Calder: invoice Total £560.00 with 'Still to pay £280.00' before any payment; after £280.00 it says 'To pay Nothing, it is paid'. Bookings also says Nothing. Help: 'the rest is added to what the customer has to pay'. The amounts also contain the late-cap fault (48), but the missing debt is separate: with damage only on B1051 (deposit £60.00, charge £100.00) To pay is 'Nothing' too.
- **What should happen:** Help, Paying and deposits: 'If the charges come to more than the deposit, the rest is added to what the customer has to pay.'

## 12. When only some of an item comes back late, the late charge is taken for all of them, and again for all of them at the next return

- **Where:** #/bookings/B1046 (Take items back)
- **Steps:** 28 May, B1046 (4 patio heaters, £24.00 a day, 1 day late), Take items back; Back now 1, read the line, save; Take items back again with the other 3, save
- **What happens:** '1 day late. £96.00 is charged' for one heater, and £96.00 again for the other three: £192.00 instead of £96.00. 'Kept for charges £160.00', nothing goes back instead of £64.00.
- **What should happen:** Help, Late returns: the price for a day for each thing still out. 1 heater is £24.00, then 3 are £72.00, £96.00 in all.

## 13. Late charges don't stop at the price of replacing the item

- **Where:** #/bookings/B1031 (Take items back)
- **Steps:** Fresh data, 28 May, #/bookings/B1031, Take items back; Read the late line, press Save what came back, then Issue invoice
- **What happens:** '14 days late. £196.00 is charged at the price for a day.' for a steamer that costs £85.00 to replace. The booking and INV-2058 both carry '14 days late £196.00'. Help: 'Late charges stop once they reach what it costs to replace the thing.'
- **What should happen:** At most £85.00. README and Help, Late returns: 'Late charges stop once they reach what it costs to replace the thing. Nobody pays more than a new one.'

## 14. The new booking form says delivery is free when the saved booking charges for it

- **Where:** #/new
- **Steps:** #/new, any customer, 30 June to 1 July, Marquee x1, Folding table x4, Folding chair x16, Delivered up to 10 miles with an address, discount 15; Read What it comes to, press Save booking
- **What happens:** Form: Hire £278.00, Discount −£41.70, 'Delivery Free', Total £236.30. Saved booking: 'Delivery £30.00', Total £266.30. The hire after the discount is under £250.00, so the saved one is right and the price told to the customer was £30.00 too low.
- **What should happen:** The hire after the discount is £236.30, below £250, so delivery is £30.00 on both. The form's own line says free from £250.00 'after the discount', and the side should equal what is saved.

## 15. A payment recorded while somebody else has the Change form open is wiped out when they save

- **Where:** #/bookings/B1059/change
- **Steps:** Person A opens #/bookings/B1059/change and types a note; Person B, another browser, opens B1059 and records £114.00 hire and £80.00 deposit; A presses Save changes
- **What happens:** A is told 'B1059 is changed.' The page then says 'Nothing paid yet.', Paid £0.00, To pay £114.00, Held now £0.00. data.json has an empty payments list for B1059. No 'Somebody else changed' message.
- **What should happen:** Both payments stay, or A is told somebody else changed the booking. README: 'nobody's change is written over by somebody else's.'

## 16. An issued invoice changes its VAT and its amount without VAT when the VAT rate is changed in Settings

- **Where:** #/invoices/INV-2041
- **Steps:** #/invoices/INV-2041, note the VAT; Settings, VAT 25, Save; Open INV-2041 again and compare with the list
- **What happens:** Before: Without VAT £340.00, VAT at 20% £68.00. After: Without VAT £326.40, VAT at 25% £81.60. The Invoices list still says £68.00. Help: 'An issued invoice never changes, not even when the VAT rate does.'
- **What should happen:** Still 20% and £68.00. README, Help and the issue dialog: 'An issued invoice never changes, not even when the VAT rate does.' Settings: a new rate is for invoices issued from now on.

## 17. Changing anything on a booking moves its items to today's prices

- **Where:** #/bookings/B1061/change
- **Steps:** Book Hannah Whitfield 2 to 4 June, Floor sander x1 (£114.00), record £114.00; Items, Floor sander: day 45, week 180, Save item; On the booking press Change, type only a note, Save changes
- **What happens:** The form says Total £114.00 up to the save. After it the booking says £45.00 a day, Total £135.00, To pay £21.00.
- **What should happen:** £114.00. README, Help and the item dialog: 'A booking keeps the prices of the day it was made.'

## 18. Things that are late and still out are shown as free and can be booked by somebody else

- **Where:** #/new
- **Steps:** 28 May, #/new, Priya Raman, 29 to 30 May, Patio heater x4; Read what is free, press Save booking
- **What happens:** '4 free on these dates' although all 4 are out late on B1046, and 'B1061 is in the book.' Help: 'Something that is late counts as out until it is back, so the book won’t promise it to somebody else.'
- **What should happen:** None free. README and Help, Late returns: 'Something that is late counts as out until it is back, so the book won't promise it to somebody else.'

## 19. Cancelling exactly three days before charges half the hire instead of nothing

- **Where:** #/bookings/B1052 (Cancel booking)
- **Steps:** 28 May, #/bookings/B1052 (goes out 31 May, £84.00 paid), Cancel booking, Cancel the booking
- **What happens:** 'It goes out in 3 days, so half of the hire is charged: £42.00. £142.00 goes back to the customer.' and £42.00 is kept. On 27 May (4 days) it says 'nothing is charged'. Help: 'Three days or more before it goes out, cancelling costs nothing.'
- **What should happen:** Nothing charged. README and Help, Cancelling: 'Three days or more before it goes out, cancelling costs nothing.'

## 20. The cancel dialog says a cancelled booking can be brought back, but there is no way to do it

- **Where:** #/bookings/B1052 (cancelled)
- **Steps:** #/bookings/B1052, Cancel booking, read the last line, Cancel the booking; Bookings, Status Cancelled, open B1052; try #/bookings/B1052/change
- **What happens:** 'Changed your mind later? Find it in Bookings under Cancelled and bring it back.' The cancelled booking has no buttons, only the links Bookings and Daniel Osei. The list has none. Change says 'This booking is finished, so it can’t be changed.' The money is already written as given back.
- **What should happen:** The dialog says 'Changed your mind later? Find it in Bookings under Cancelled and bring it back.'

## 21. An amount typed with a comma is read as only what stands before it: 1,200.00 is recorded as £1.00

- **Where:** #/bookings/B1020 (Take a payment), #/items
- **Steps:** #/bookings/B1020 (To pay £1,201.00), Take payment, type 1,201.00, Record payment; Items, Marquee, Cost to replace one 1,300, Save item, open it again
- **What happens:** '£1.00 recorded.' and To pay £1,200.00. The replacement cost is saved as 1.00 with 'Marquee, 6 by 3 m saved.' There is no button to take a payment out again.
- **What should happen:** £1,200.00 and £1,300.00, or a message. The app itself writes amounts with a comma.

## 22. 'How busy each item was' leaves out every hire that began before the first day of the period

- **Where:** #/reports
- **Steps:** #/reports, First day and Last day 28 May 2026; Compare with what was out, then press This month
- **What happens:** 28 May: Folding chair, Pressure washer, Cement mixer and others 0% and 0 days, though 60 chairs, 2 washers and 1 mixer were out. May: Folding chair 932 (my count 1,172), Folding table 162 (202), Glasses 45 (61), Scaffold tower 8 (16), Marquee 10 (14), Cement mixer 7 (12), Log splitter 0 (2). The page says 'whenever the hire began or ends'.
- **What should happen:** The page: 'Every day an item was hired between the two days counts, whenever the hire began or ends.'

## 23. On the last days of some months 'Last month' shows this month

- **Where:** #/reports
- **Steps:** Settings, The day, 31 May 2026, Save; #/reports, press Last month
- **What happens:** First day 1 May, last day 31 May 2026, Hire and delivery £8,176.50: this month's figures. On 30 March it gave 1 to 31 March. On 30 May it was right (April, £5,408.60).
- **What should happen:** 1 to 30 April 2026.

## 24. When a save fails the book says 'Nothing was saved', but it keeps the change and shows it as done

- **Where:** #/bookings/B1059, #/new
- **Steps:** mkdir data.json.new in the app folder so that saving fails; #/bookings/B1059, Take payment £114.00; reload; then restart the server and look again; New booking: press Save booking twice with the folder there, remove it, press once more
- **What happens:** 'Something went wrong in the book. Nothing was saved. Try again.' After the reload Paid £114.00 while data.json has no payment; after a restart Paid £0.00. The new booking is in the book three times: B1061, B1062 and B1063.
- **What should happen:** 'Something went wrong in the book. Nothing was saved. Try again.' should be true.

## 25. The draft of a new booking is thrown away before the booking is saved, so a failed save loses it

- **Where:** #/new
- **Steps:** Fill in a new booking with a note; Stop the server (or drop the POST), press Save booking; Go to Items and back to New booking, or reload
- **What happens:** 'The book isn’t answering...' and the page still says 'Kept as a draft in this browser at 18:00', but hire.draft is null. Coming back or reloading shows an empty form without the draft notice.
- **What should happen:** README and Help, Drafts: the draft stays in this browser 'until it is in the book or you press Start again'.

## 26. When the text service is slow the customer gets the same reminder again every 30 seconds

- **Where:** #/bookings/B1050 (Send reminder), waiting strip
- **Steps:** Text service Slow, #/bookings/B1050, Send reminder; Wait 70 seconds and count the texts on the service's page
- **What happens:** 3 identical texts delivered to 07700 900385, at 18:05:57, 18:06:25 and 18:06:55, and it goes on every 30 s. Each try carries a new reference (id-1, id-2, ...). README: 'once each'.
- **What should happen:** One text. Help, Reminders by text: 'A customer never gets the same reminder twice.' README: 'once each'.

## 27. A waiting reminder still goes out after the booking is cancelled or moved

- **Where:** #/bookings/B1049, waiting strip
- **Steps:** Text service Off, #/bookings/B1049, Send reminder (it waits); Cancel the booking; Service Normal, press Try now (or wait 30 s); Again with the booking moved to other days instead of cancelled
- **What happens:** Delivered after the cancelling: 'your hire B1049 (Speaker and microphone set and 1 more) is ready to collect on Friday 29 May.' Also when left alone for 33 s. Moved to 2 June or 20 June, the text still says Friday 29 May. Help: 'A text that is still waiting for a cancelled booking is not sent.'
- **What should happen:** Nothing is sent. Help, Cancelling: 'A text that is still waiting for a cancelled booking is not sent.'

## 28. The book says the invoice is emailed to the customer, but nothing is ever sent

- **Where:** #/bookings/B1036 (Issue the invoice), #/invoices/INV-2058
- **Steps:** #/bookings/B1036, Issue invoice, read the dialog, press Issue invoice; Log every outgoing connection of the server while doing it
- **What happens:** Dialog: 'A copy is emailed to Tom Askwith at tom@askwith.example as soon as you issue it.' Message: 'INV-2058 is issued and on its way to tom@askwith.example.' The log shows no outgoing connection in the 8 seconds after; a reminder sent as a control was logged at once (localhost:5791). The app has no mail code or setting.
- **What should happen:** The dialog: 'A copy is emailed to Tom Askwith at tom@askwith.example as soon as you issue it.' The message after: 'INV-2058 is issued and on its way to tom@askwith.example.'

## 29. 'Items you add are held for you for 20 minutes' isn't true: somebody else can book them straight away

- **Where:** #/new
- **Steps:** A: #/new, Priya Raman, 10 to 11 June, add Log splitter, don't save; B, other browser: book the Log splitter for the same days, Save; A: Save booking
- **What happens:** A's page says 'Items you add are held for you for 20 minutes while you finish the booking.' B's booking is saved at once (B1061). A gets 'Not enough on these dates. Log splitter: none free.'
- **What should happen:** The line under What: 'Items you add are held for you for 20 minutes while you finish the booking.'

## 30. Searching bookings from a later page says 'No booking matches' although there are some

- **Where:** #/bookings
- **Steps:** Fresh data, open #/bookings; Press Next page (once is enough, twice does the same); Type Hannah in the search box
- **What happens:** 'No booking matches. Try fewer letters, or set the status back to any.' From page 1 the same search lists B1034 and B1001. Same result for Priya, B1042 and Hartley from page 2 or 3. The search handler does not go back to page 1, the Status and Still to pay ones do.
- **What should happen:** Hannah Whitfield's two bookings, B1001 and B1034.

## 31. With two customers of the same name, the booking always goes to the first one, whichever was picked.

- **Where:** #/new
- **Steps:** #/new, type sarah, pick the second Sarah Thompson (07700 900861, Orchard House); 15 to 16 June, Wallpaper steamer, Save booking; Also #/customers/C123, New booking for them
- **What happens:** Right after the pick the form says '07700 900347 · 4 Mill Row', and B1061 is saved for C108. 'New booking for them' on C123 shows 07700 900347 too. Finding her by typing her own number also ends at C108.
- **What should happen:** The booking is for the customer who was picked

## 32. A double press on Send out or Hand over on Today also hands over the next booking in the list.

- **Where:** #/today
- **Steps:** The day 29 May 2026, open Today; Double-click Send out on B1047
- **What happens:** 'B1047 is out with Thornwick Primary School PTA.' and 'B1049 is out with Beth Holloway.' Both bookings had status out. It happened with presses 150 and 250 ms apart and with a plain double-click.
- **What should happen:** One press, one booking: B1047 goes out

## 33. 'Nothing was saved. Try again.' is not true: the booking or payment is kept, and trying again makes a second one.

- **Where:** #/new and #/bookings/B1060 (payments)
- **Steps:** mkdir data.json.new in the app's folder; #/new, Tom Askwith, 15 to 16 June, Wallpaper steamer, Save booking; rmdir data.json.new, Save booking again, open #/customers/C104; Same with a £50.00 payment on B1045
- **What happens:** After 'Something went wrong in the book. Nothing was saved. Try again.' the second press gave B1062, and B1061 was there too, both for the same steamer and days. B1045 had two payments of £50.00, Paid £100.00, also in data.json and after a restart.
- **What should happen:** Nothing was saved, as the message says, so the second try makes the only booking

## 34. When only the answer is lost, 'try again' records the payment or the booking a second time.

- **Where:** #/bookings/B1060 (Take a payment dialog) and #/new
- **Steps:** #/bookings/B1045, Take payment, 50; let the request reach the server but drop its answer; Record payment; Press Record payment again; The same with Save booking on #/new
- **What happens:** 'The book isn’t answering. Check that it is running, then try again.', then two payments of £50.00 on B1045. New booking: B1061 and B1062, both the same. It needs a connection that breaks after the request has arrived.
- **What should happen:** It is saved once, or the page says it may already be saved and shows how the booking stands

## 35. In Settings the second person to save puts back the old values over what the first one changed.

- **Where:** #/settings
- **Steps:** #/settings in windows A and B; A: The shop, Phone 01632 960999, Save; B: The shop, Email hire@new.example, Save; Reload
- **What happens:** B was told 'The shop: saved.' and the phone was 01632 960140 again. On Delivery, B's Up to 20 miles £55 went back to £48.00 when A saved In town £20.
- **What should happen:** A's phone number stays, or B is told that somebody else changed it ('Nobody's change is written over by somebody else's', README)

## 36. Leaving Settings with something typed but not saved throws it away without asking.

- **Where:** #/settings
- **Steps:** #/settings, The shop, type '99 New Road' in Address, don't save; Press Items in the menu, come back to Settings
- **What happens:** No question was asked and the address was '18 Harrow Lane, Thornwick TK3 2AB' again. The Change form asks 'Leave without saving?' in the same case. What is lost is one or a few typed boxes.
- **What should happen:** The page asks before it is left, as the Change form does with 'Leave without saving?'

## 37. A number of items that can't be read is turned into 1 and saved without a word.

- **Where:** #/new
- **Steps:** #/new, Hannah Whitfield, 15 to 16 June 2026, add Folding chair; Type 4o (letter o) in the number box and press Save booking straight away
- **What happens:** B1061 was saved with 1 folding chair at £2.50 and only 'B1061 is in the book.' was said. An empty box, 3,000, 0 and -4 also saved 1, and 2.5 saved 3.
- **What should happen:** A sentence says that this isn't a whole number, as the Items and Take items back dialogs do

## 38. The form says that items are held for you for 20 minutes, but nothing is held.

- **Where:** #/new
- **Steps:** Two browser contexts, #/new, 20 to 21 June, both add Log splitter (the shop has one); B: Save booking; A: Save booking
- **What happens:** Adding the item sent no request to the server. B still saw '1 free on these dates' and got B1061. A was told 'Not enough on these dates. Log splitter: none free.' while the page still said 'Items you add are held for you for 20 minutes while you finish the booking.'
- **What should happen:** 'Items you add are held for you for 20 minutes while you finish the booking.'

## 39. Going Back with a dialog open changes the page behind it, and the payment is then recorded on a booking that isn't on the screen.

- **Where:** #/bookings/B1060 (dialogs)
- **Steps:** Open #/bookings/B1059, then #/bookings/B1045; On B1045 press Take payment, then the browser's Back; Press Record payment
- **What happens:** Page B1059, Aisha Malik, To pay £114.00, with 'Take a payment, The hire, £216.00 to pay' over it and no booking number in the box. '£216.00 recorded.' goes to B1045; B1059 has none. On a phone the More sheet also stays open over the page after Back.
- **What should happen:** Back closes the dialog, or the dialog goes with its page. At least it says which booking it is for

## 40. When the customer is changed on a new booking, the delivery address of the first customer stays.

- **Where:** #/new
- **Steps:** #/new, pick Hannah Whitfield, 15 to 16 June, Wallpaper steamer, Delivered in town; Change the customer to Tom Askwith; Save booking
- **What happens:** The address was filled in as '12 Tanner Street, Thornwick TK3 1DF' and stayed when Tom (31 Bridge Road, Elmsby) was picked. The saved booking says Tom Askwith, Deliver to 12 Tanner Street, Thornwick TK3 1DF. Nothing points it out.
- **What should happen:** An address the form filled in from the customer follows the customer, or is marked as somebody else's

## 41. 'New booking for them' puts the customer's name on the draft of another customer's booking and drops the new customer typed there.

- **Where:** #/new?customer=C101
- **Steps:** #/new, New customer Zoe Hart, 07700 900999, 15 to 16 June, Wallpaper steamer, note 'Gate code 4412'; Open #/customers/C101 and press New booking for them; Type a discount
- **What happens:** The form was Zoe's draft (dates, steamer, 'Gate code 4412') with Hannah Whitfield as the customer, under 'This is the draft you began'. After the discount was typed the stored draft had customer 'Hannah Whitfield' and fresh null: Zoe's name and phone were gone.
- **What should happen:** A new booking for Hannah, or a question about what to do with the draft. The draft 'stays in this browser until it is in the book or you press Start again'

## 42. The details typed for a new customer are lost after a look at 'Choose somebody in the book'.

- **Where:** #/new
- **Steps:** #/new, New customer, type a name, phone, email and address; Press Choose somebody in the book, then New customer
- **What happens:** Zoe Hart, 07700 900999, zoe@post.example and 1 High Street were typed. Afterwards all four boxes were empty. It loses four typed boxes, not a whole booking.
- **What should happen:** What was typed is still there

## 43. Two tabs share one draft: a booking begun in the second tab wipes out the one that the first still says is kept.

- **Where:** #/new
- **Steps:** Open #/new in two tabs of one browser, both empty (Start again is not needed, and pressing it would throw the draft away on purpose); Tab 1: Hannah Whitfield, 15 to 16 June, Wallpaper steamer; Tab 2: Tom Askwith, note 'other'; Tab 1: go to Items and back to New, or reload
- **What happens:** Tab 1 kept saying 'Kept as a draft in this browser at 18:09'. On coming back it held Tom Askwith, no items and the note 'other'; Hannah's booking was gone. It also happens with the reported steps. The same draft saved from both tabs made B1061 and B1062.
- **What should happen:** The first draft stays until it is in the book, or tab 1 says that it is no longer kept

## 44. A page can stay out of date for good: a payment made while a dialog was open, or a text sent with Try now, is never shown.

- **Where:** #/bookings/B1060 and #/today
- **Steps:** Two browsers on one booking; A presses Take payment and leaves the dialog open; B records the hire; after 12 s A presses Close and waits 22 s; Also: service Off, B1049 Send reminder, service Normal, Try now, wait 21 s
- **What happens:** A still says Paid £0.00, To pay £114.00 (B1059); a reload shows £114.00 paid. Without a dialog the page follows within 12 s. Second case: 'The waiting texts have gone.', but the page still says 'Reminder waiting to go'; a reload says 'Reminder sent 17:57'.
- **What should happen:** The page follows what others do within 10 seconds, as it does when no dialog is open

## 45. The form says delivery is free when the hire is over £250 only before the discount, and the saved booking charges it.

- **Where:** #/new
- **Steps:** #/new, Hannah Whitfield, 15 to 17 June, Bouncy castle, Delivered in town, Discount 10; Read the side, then Save booking
- **What happens:** The form said Hire £255.00, Discount −£25.50, Delivery Free, Total £229.50. The saved booking said Delivery £18.00, Total £247.50. The form tests the hire before the discount, the server after it.
- **What should happen:** What the side says is what is saved. After the discount the hire is £229.50, so delivery is £18.00

## 46. The days after a full week can cost more than another week: 13 days cost more than 14.

- **Where:** #/new
- **Steps:** #/new, Hannah Whitfield, 1 to 13 July, Cordless drill; Set Comes back to 14 July
- **What happens:** 13 days: £120.00. 14 days: £96.00. The 13 day booking was saved at £120.00. By the rule in Help it should be £96.00.
- **What should happen:** The days left over never cost more than one more week: £96.00 (README; Help, Prices)

## 47. Something that is late and not back yet is offered as free and can be booked.

- **Where:** #/new
- **Steps:** 28 May: the only Scaffold tower is out late on B1040; #/new, Hannah Whitfield, 28 to 29 May, add Scaffold tower; Save booking
- **What happens:** '1 free on these dates' for the tower, '4 free' for the patio heaters (all 4 out late) and '2 free' for the steamer (one of two out late). The booking was saved: 'is in the book.' The stock count stops at the due day, whether or not the thing is back.
- **What should happen:** What is late counts as out until it is back and can't be promised to anybody else (README; Help, Late returns)

## 48. A reminder that the text service turned down is shown as sent.

- **Where:** #/bookings/B1060 (Texts) and #/today
- **Steps:** Text service Normal, #/bookings/B1047 (01632 960221), Send reminder; Look at the text service's page
- **What happens:** 'Reminder sent to 01632 960221.' and 'Reminder sent 17:52' on the booking and on Today. The service: 'Rejected: not a mobile number'. In data.json the text is "state":"sent". Help promises that the book says so.
- **What should happen:** If the service turns a number down, the book says so and you can ring the customer (README; Help, Reminders by text)

## 49. A long phone number line typed for a new customer on the booking form is cut at 30 characters without a word.

- **Where:** #/new
- **Steps:** #/new, New customer: Zoe Hart, Phone '07700 900999 or work 01632 960112', 15 to 16 June, Wallpaper steamer; Save booking and read the phone
- **What happens:** Saved as '07700 900999 or work 01632 960', with nothing said. The box has no limit, while the New customer dialog on Customers stops at 30 characters as you type (it stops, it does not say why). An address of 320 characters was saved as 300, an email over 120 as 120, and the shop's address of 230 in Settings as 200.
- **What should happen:** All of it is kept, or the box stops or says that it is too long, as the New customer dialog on Customers does

## 50. With two customers of the same name, the booking goes to the wrong one

- **Where:** #/new
- **Steps:** Open #/customers/C123 (Sarah Thompson, 07700 900861) and press New booking for them; 22 to 23 June, Hot water urn, Save booking; Or on #/new type 'sarah t' and pick the one with 07700 900861
- **What happens:** The line under the box showed '07700 900347 · 4 Mill Row, Thornwick TK3 2HE' both ways, and both bookings were saved for C108. Finding her by her phone number did the same. The form keeps only the name and takes the first customer with it.
- **What should happen:** The booking belongs to the customer that was chosen

## 51. No nightly copies are made, although Settings says the last 14 are kept and nothing needs doing

- **Where:** #/settings
- **Steps:** Read Settings, Safe keeping; In my copy, start the server with its clock at 01:59:35 (a preload, no source changed) and the real date; Save a payment at 01:59 and at 02:00, wait, list the folder
- **What happens:** The payments were stamped 01:59 and 02:00, and there was no folder 'copies' and no copy. Nothing in server.js or lib/ makes one; the only timer is the 30 second retry of texts. A shop that relies on this has no backup.
- **What should happen:** 'The book is copied every night at 2:00, and the last 14 copies are kept beside it in the folder "copies"'

## 52. When a new booking cannot be saved, its draft is thrown away although the page still says it is kept

- **Where:** #/new
- **Steps:** #/new, Hannah Whitfield, 22 to 23 June, Log splitter, 12 Folding chairs, a note; Let somebody else book the Log splitter for those days; Save booking: it is refused; Go to Items and back to New, or reload
- **What happens:** After the refusal the page still said 'Kept as a draft in this browser at 17:48', but hire.draft was already gone from the browser. On coming back the form was empty: no customer, 'No items yet.', no note.
- **What should happen:** README and Help, Drafts: a new booking is kept in this browser until it is in the book or you press Start again

## 53. If only the answer is lost on the way, pressing Save again makes a second booking or a second payment

- **Where:** #/new
- **Steps:** #/new, Priya Raman, 22 to 23 June, 2 crates of glasses; Let the save reach the server but drop its answer (route: fetch, then abort); Press Save booking again; Same with a £10.00 payment on B1059
- **What happens:** The page said 'The book isn’t answering. Check that it is running, then try again.' After the second press B1061 and B1062 were both in the book. The payment was recorded twice: Hire · Card £10.00 and £10.00, Paid £20.00.
- **What should happen:** Saved once, or a word that it may already be in the book

## 54. When the text service is slow, the customer gets the same reminder again at every try

- **Where:** #/today
- **Steps:** Text service on Slow; Today, Send reminder for B1049, then Try now; Wait for the 30 second try, set the service to Normal, Try now; Count on the text service's page
- **What happens:** Four Delivered texts with the same words to 07700 900437 at 17:55:23, 17:55:28, 17:55:52 and 17:56:08, while the book said 'Reminder waiting to go' and 'Still no answer from the text service.' Every try is sent with a new reference.
- **What should happen:** README and Help: once each; a customer never gets the same reminder twice

## 55. The form's total is not what is saved when a delivery price is changed while the form is open

- **Where:** #/new
- **Steps:** #/new, Hannah Whitfield, 22 June, one crate of glasses, Delivered in town: Total £25.50; In another window: Settings, Delivery, In town 25.00, Save; Wait 11 seconds, then Save booking
- **What happens:** The form still said Delivery £18.00, Total £25.50. The booking was saved with Delivery £25.00, Total £32.50, and only 'B1061 is in the book.' was said.
- **What should happen:** What the side says is what is saved, or a word that the price has changed

## 56. A text the service turns down is shown as sent.

- **Where:** #/today and #/bookings/B1060 (Texts)
- **Steps:** Text service Normal. Today, Send reminder for B1047 (01632 960221); Read the message, the row and the Texts card, then the text service's page
- **What happens:** 'Reminder sent to 01632 960221.', 'Reminder sent 17:55' on Today and 'Sent Thu 28 May, 17:55' on the booking. The service's page says 'Rejected: not a mobile number'. Nobody is told to ring the customer.
- **What should happen:** README and Help: 'If the text service turns a number down, the book says so and you can ring the customer instead.'

## 57. A long note is cut off after two lines on the booking, with nothing to show that there is more.

- **Where:** #/bookings/B1060, record B1020
- **Steps:** #/bookings/B1020, read Note; Compare with the note in its Change form
- **What happens:** It ends at 'The lane floods after rain, so come in' with no dots and nothing to open. Hidden: 'by the top gate, code 4471. A gas pipe runs along the hedge side: no pegs there, use the weights.' The box shows 45 px of 90 at 1440 px wide and 45 of 135 on a phone.
- **What should happen:** The whole note can be read: 'Gate codes, who to ask for, where to leave it'.

## 58. An item's stock can be set below what is promised when the booking is more than 180 days away.

- **Where:** #/items
- **Steps:** New booking 4 to 5 December 2026, Glasses, crate of 36 x12, Save; Items, Glasses, crate of 36, How many the shop has 8, Save item
- **What happens:** 'Glasses, crate of 36 saved.' With the same booking on 4 to 5 July it is refused: '12 are promised on 04/07/2026, so the stock can’t be less than that.'
- **What should happen:** Refused: '12 are promised on 04/12/2026, so the stock can't be less than that.'

## 59. An item the shop has just stopped hiring out can still be booked from a form that was already open.

- **Where:** #/new
- **Steps:** Window 1: #/new, Hannah Whitfield, 4 July, add Bouncy castle; Window 2: Items, Bouncy castle, untick For hire, Save item; Window 1: Save booking
- **What happens:** 'Bouncy castle saved.' in window 2, and a new form there says 'Nothing by that name'. Window 1 still said '1 free on these dates', and B1062 was saved with 1 Bouncy castle for 4 July.
- **What should happen:** Item dialog: 'Untick to stop hiring it out.' The save is refused, as it is when the stock has gone.

## 60. On a slow connection, a second press on Save booking makes the same booking twice.

- **Where:** #/new
- **Steps:** #/new, Hannah Whitfield, 10 June, Cordless drill; Double-click Save booking quickly, or on a slow connection press it again when 'B1061 is in the book.' shows
- **What happens:** With /api/boot 2 s late the button was on again while the form still stood, and a second press made a second booking. With every call 0.3 s late it did too. Contrary to the finding, it also happens on a fast computer: a double-click 20 ms apart made B1061 and B1062 (seen twice). Presses 60 ms or more apart made one booking.
- **What should happen:** One press or two, one booking. The other buttons stay off until the page has changed.

## 61. When two people take back part of the same hire, the second is not told about the first, and the book closes the booking and gives the deposit back while things may still be out.

- **Where:** #/bookings/B1046 (Take items back)
- **Steps:** B1046 in two browsers, press Take items back in both; First: 27 May, Back now 2, Save; Wait 12 s. Second still says '4 still out': 27 May, Back now 2, Save
- **What happens:** First: 'Saved. The rest is still out.' Second: 'Everything is back. £160.00 of the deposit goes back to the customer.' The booking is Returned and nobody is told of the first entry. With 4 typed in the second box the server does refuse, so it only slips through when the numbers fit.
- **What should happen:** The second person is told that two were already marked as back, as Help (Two people at once) says: 'If somebody else changed a booking while you were changing it, the book tells you'.

## 62. Nobody is warned that a hire going out today needs things that are late with somebody else, and the book hands over more than the shop owns.

- **Where:** #/today (Going out, Hand over) with #/items
- **Steps:** The day 26 May 2026: #/new, Daniel Osei, 28 to 29 May, 4 Patio heaters, save, take payment for the hire and the deposit; The day 28 May 2026: the 4 heaters on B1046 are 1 day late; Today: Hand over on B1061; Items, Patio heater
- **What happens:** Today showed B1061 as 'Paid' with Hand over, and the booking's page said nothing about the missing heaters. 'B1061 is out with Daniel Osei.' Items then said '8 out, 0 in the shop now' for something the shop has 4 of. It is not only number 106: the booking was fine when it was made, and handing over checks no stock.
- **What should happen:** Today or the booking says that the heaters are not in the shop, and the hand-over is stopped or questioned. Help: 'Something that is late counts as out until it is back'.

## 63. When part of a hire is back and the rest is kept longer, the extra days are charged for the things that are already back too.

- **Where:** #/bookings/B1046/change
- **Steps:** B1046, Take items back, 27 May, Back now 3, Save; Change, Comes back 30 May 2026, Save changes
- **What happens:** The form says 'Patio heater £384.00', 'Hire for 6 days £384.00'; after saving Total £384.00, To pay £96.00. By hand 3 x £72.00 + 1 x £96.00 = £312.00, so £24.00 more. The three returned on the due day are charged for the extra days, and nothing says so.
- **What should happen:** The extra days are charged for the one heater that is kept. The three that came back on the due day cost their three days: 3 x £72 + 1 x £96 = £312.00, so £24.00 more.

## 64. A damage charge typed for an item with 0 back now is thrown away without a word, so something lost or broken on site cannot be charged that way.

- **Where:** #/bookings/B1043 (Take items back)
- **Steps:** Window 1440 x 1200, B1043, Take items back; Marquee 1, Folding table 10, all others 0; At Folding chair (0) tick Damaged, 28.00, '2 chairs lost in the river'; Save what came back
- **What happens:** 'Saved. The rest is still out.' No charge on the page; the booking in data.json has "charges":[] and the reason is nowhere
- **What should happen:** The £28.00 is recorded, or the box says that a charge needs something to have come back.

## 65. An open Cancel box does not notice a payment somebody else takes, so it never says that money has to go back to the customer.

- **Where:** #/bookings/B1059 (Cancel booking)
- **Steps:** B1059 in two browsers; A presses Cancel booking and leaves the box open; B records £114.00 hire and £80.00 deposit; A presses Cancel the booking
- **What happens:** A's box only says 'It goes out in 5 days, so nothing is charged.' and the message only 'B1059 is cancelled.' The book has written 'Given back −£114.00' and 'Deposit given back −£80.00'. Nobody was told that £194.00 has to go back.
- **What should happen:** The first person is told that the booking changed, or that £194.00 goes back. The Cancel box is meant to say how much goes back, and Help says the book tells you when somebody else changed a booking.

## 66. The cancel box says a cancelled booking can be brought back, but there is no way to do it.

- **Where:** Booking (Cancel booking)
- **Steps:** Open B1052, Cancel booking, read the question, Cancel the booking; Bookings, status Cancelled, open B1052
- **What happens:** The question says 'Changed your mind later? Find it in Bookings under Cancelled and bring it back.' The cancelled booking has only the links 'Bookings' and 'Daniel Osei', and no button. The Cancelled list and B1041 are the same.
- **What should happen:** A button that brings the booking back, as the box says.

## 67. On a laptop-size window the Save button of a long Take items back box is off the screen and cannot be scrolled to.

- **Where:** Booking (Take items back)
- **Steps:** Window 1280 by 800 (also 1366 by 768 and 1440 by 900), open B1043; Take items back, turn the mouse wheel
- **What happens:** The box is 933 px high from -67 to 867 and does not scroll. The title is cut off and Save what came back is at 814 to 853, below the edge. At 1440 by 900 it is at 864 to 903. It fits at 1920 by 1080 and on a phone. Tab does reach the button, but it is never seen.
- **What should happen:** Save what came back and Close can be seen and pressed.

## 68. A discount that leaves part of a penny makes a booking impossible to pay, so it can never be handed over

- **Where:** #/bookings/B1061 (Take a payment, Hand over / Send out)
- **Steps:** 28 May, book Hannah Whitfield 28 to 30 May, Folding chair x15, Cordless drill x2, Wallpaper steamer x1, collects, discount 5, deposit 0, Save; Take payment, record the 161.74 that is filled in; Type 161.73 instead, then press Hand over
- **What happens:** 'That is more than is owed. £161.74 is left to pay.' After 161.73, Hand over says '£0.01 of the hire is still to pay. Take the payment first.', and £0.01 is refused as well (seen on the 30-chair case). With 3 chairs for 1 day at 5% £3.56 is accepted, then '£0.00 of the hire is still to pay.' Account customer, 17 chairs: the unpaid INV-2058 says 'Part paid' and its £20.19 is refused.
- **What should happen:** The amount the dialog fills in can be paid, and the booking can then go out. Help, Paying and deposits: nothing goes out until hire and deposit are paid.

## 69. An item that is no longer for hire can't be taken back from a booking that has it out

- **Where:** #/bookings/B1040 (Take items back)
- **Steps:** Items, Scaffold tower, untick For hire, Save item; #/bookings/B1040, Take items back
- **What happens:** 'There is nothing left to bring back on this booking.' and no dialog. B1053 with the Cement mixer unticked lists only the Plate compactor and stays Out after saving. The item dialog says 'Bookings that already have it carry on as they are.' It works again once For hire is ticked, but nothing says so.
- **What should happen:** The tower is listed and can be taken back. Item dialog: 'Bookings that already have it carry on as they are.'

## 70. With many different items the Take items back window is taller than the screen, and its Save button can't be reached

- **Where:** #/bookings/B1043?back=1
- **Steps:** Window 1366 x 768, open #/bookings/B1043?back=1; Turn the wheel over the dialog
- **What happens:** The dialog is 933 px high, from -83 to 851 px, overflow hidden. The title is above the screen and Close and Save what came back stand at 798 to 837 px, below the 768 px window. Wheel and Tab bring nothing into view. At 1440 x 900 the buttons are at 864 to 903. At 390 px wide it scrolls. Only Enter, a keyboard focus nobody can see, or zooming out gets it saved.
- **What should happen:** The list scrolls and Save what came back can be pressed.

## 71. After 'Somebody else changed this customer', closing the dialog and opening it again keeps failing with the old details.

- **Where:** #/customers/C101 and #/items
- **Steps:** #/customers/C101 in windows A and B; A: Change details, Phone 07700 900001, Save customer; B: Change details, change the email, Save customer; B: Close, Change details again, save again (also after 12 s)
- **What happens:** 'Somebody else changed this customer while you had it open.' every time, with the old 07700 900112 in the box. After a reload it saves. Items does the same with Cement mixer: stock 2 instead of 3. No button to open it as it is now, and nothing says to reload.
- **What should happen:** The way on is given, as for bookings ('Open it as it is now'), or opening it again shows the new details and saves

## 72. On a phone the strip about waiting texts covers the whole bar at the bottom

- **Where:** #/today
- **Steps:** Window 390 by 844, text service Off; Today, Send reminder on B1048; Tap Bookings or More at the bottom
- **What happens:** The strip '1 text waiting to go...' lies over the whole bottom bar. All five buttons are covered; a tap on Bookings did nothing and a tap where More is pressed Try now. The strip has no way to be closed.
- **What should happen:** The bar with Today, Bookings, New, Items and More can be used

## 73. In the dark look an invoice prints as pale grey on white

- **Where:** #/invoices/INV-2041
- **Steps:** Dark look (computer set to dark, or press Dark in the menu); Open an invoice and print it (page.pdf, background graphics off)
- **What happens:** White page with names, items, amounts and Total in rgb(235, 237, 234), the smaller lines in rgb(165, 172, 178). In the light look the same text prints in rgb(25, 27, 29).
- **What should happen:** A readable invoice on paper

## 74. If the disk fails while a text is waiting, the whole book stops within 30 seconds.

- **Where:** every page (server)
- **Steps:** Text service Off, send the reminder for B1049 so that it waits; mkdir data.json.new in the app's folder; Wait up to 35 seconds and open any page
- **What happens:** The server's process ended with code 1 after 29 seconds: 'Error: EISDIR ... at save (store.js) at send (texts.js) at Timeout.tryAgain'. The page said 'The book isn’t answering. Check that it is running, then try again.' With the same disk fault and no text waiting, a press got its 500 and the server was still up 33 seconds later.
- **What should happen:** One failed save is reported and the book goes on, as it does for every press (500 'Something went wrong in the book').

## 75. In a window between about 860 and 1250 px wide, the right side of the Bookings table is cut off with no way to scroll to it.

- **Where:** #/bookings
- **Steps:** Window 1024 x 768, open #/bookings; Look for Total, To pay and Status, and scroll sideways over the table
- **What happens:** The table is 973 px wide in a card of 734 px with overflow hidden. Total shows only '£26', '£1,40'; To pay (from 1036 px) and Status (from 1127 px) are outside the 1024 px window. The wheel moves nothing. At 1200 px Status is still cut; from about 1280 px everything fits. The Invoices table at the same width scrolls (overflow auto).
- **What should happen:** All columns can be read or scrolled to, as on Invoices, whose table scrolls sideways.

## 76. A customer with an account who has to pay for cancelling can never be sent an invoice for it.

- **Where:** #/bookings/B1047 (cancelled) and #/invoices
- **Steps:** #/bookings/B1047 (on account), Cancel booking, confirm; Look for a way to invoice it on the booking and on Invoices
- **What happens:** Dialog: '£107.00 is then still to pay.' The cancelled booking has only Take payment. POST invoice answers 409 'An invoice can be issued once everything is back.' Invoices still says '£2,571.00 still to come in'. Help says customers with an account pay on the invoice. The £107.00 can be taken as a payment, but never billed.
- **What should happen:** A way to invoice the £107.00. Help: 'Customers with an account pay on the invoice instead, within 30 days'.

## 77. Typing more than is still out gives a wrong reason: that some are already marked as back.

- **Where:** Booking (Take items back)
- **Steps:** B1046 (4 patio heaters, 4 still out), Take items back; Type 5, Save what came back
- **What happens:** 'Some of these are already marked as back. Open the booking again to see what is still out.' beside '4 still out'. None were marked as back.
- **What should happen:** Something like "Only 4 are still out".

## 78. The search on Bookings doesn't find a phone number typed without its space.

- **Where:** Bookings
- **Steps:** #/bookings, search 07700900347, then 07700 900347; Search 07700900347 on Customers and in Customer on #/new
- **What happens:** Without the space: 'No booking matches'. With it: B1045 and B1008. Customers and New booking both find Sarah Thompson without the space.
- **What should happen:** Sarah Thompson's two bookings, as with the space. Customers and New booking both find her without it.

## 79. On a phone the 'How busy each item was' table shows only how many the shop has; the busy figures are off the side with no sign of it.

- **Where:** Reports
- **Steps:** 390 by 844, #/reports, scroll to 'How busy each item was'
- **What happens:** Only Item and 'The shop has' are in view and the lines end neatly at the edge. Busy, Hires, Days hired and Brought in are to the right, in a 760 px table inside a 324 px box, with nothing that shows it slides.
- **What should happen:** The busy figure can be read, or something shows there is more to the side.

## 80. The phone's Back changes the page behind an open sheet or form and leaves the sheet up.

- **Where:** Booking (Take a payment) and the More menu
- **Steps:** 390 by 844: from Bookings open B1059, Take payment, type 50; Press the browser's Back, then Record payment; Also: Today, Items, More, Back
- **What happens:** The payment box stayed over the whole screen while the page behind became #/bookings. Record payment then recorded £50.00 on B1059. With More open, Back changed the page behind to Today and the sheet stayed.
- **What should happen:** Back closes what is open, or asks first, as it does on the Change page.

## 81. The search on Bookings doesn't find a phone number typed without its space.

- **Where:** #/bookings
- **Steps:** Fresh data, #/bookings; Type 07700900112 (Hannah Whitfield, in the book as 07700 900112); Type the same in Customers and in the customer box of New booking
- **What happens:** Bookings: 'No booking matches'. With the space it finds B1034 and B1001. Customers and New booking both find Hannah Whitfield without the space.
- **What should happen:** Her bookings, since it finds by phone ('Number, customer, phone or item'). Customers and the customer box in New booking do find the number typed this way

## 82. An item disappears from a kept draft without a word when somebody stops hiring it out.

- **Where:** #/new
- **Steps:** A: #/new, add Wallpaper steamer and Cordless drill, go to Today; B: Items, Wallpaper steamer, untick For hire, Save item; A: open New booking again
- **What happens:** 'This is the draft you began, kept at 18:01.' with only 'Cordless drill, 18 V' and Hire for 3 days £36.00. No message about the steamer.
- **What should happen:** The draft is as it was left, or it says that the steamer can't be hired any more

## 83. On New booking the message beside Save stays when its cause is gone, and says the opposite of the line it is about.

- **Where:** #/new
- **Steps:** #/new, Hannah Whitfield, 5 to 7 June, add Marquee, Save booking; Change the dates to 5 to 7 July
- **What happens:** The line said '2 free on these dates' while 'There are not enough of Marquee, 6 by 3 m on these dates.' still stood above Save booking. 'Add at least one item.' also stayed after an item was added.
- **What should happen:** The message goes when what it is about is put right

## 84. The Deposit box keeps £0.00 after going from an account customer to a new customer, while £30.00 is saved

- **Where:** #/new
- **Steps:** #/new, Calder and Sons (account), 10 June, Cordless drill: Deposit 0.00; Press New customer, type a name and a phone, leave Has an account off; Compare the Deposit box with the side, then save
- **What happens:** The box still said 0.00 while the side said 'Deposit, given back after £30.00', and the saved booking said 'Asked for £30.00'. Picking a listed customer without an account does correct the box.
- **What should happen:** The box is filled in from the items and says what is saved

## 85. After Try now has sent the texts, the row still says 'Reminder waiting to go'

- **Where:** #/today
- **Steps:** Text service Off, Today, Send reminder on B1048; Text service Normal, press Try now; Wait 40 seconds and read the row, then reload
- **What happens:** 'The waiting texts have gone.' and the strip went, but the row still said 'Reminder waiting to go' 40 seconds later. After a reload it said 'Reminder sent 17:56'.
- **What should happen:** 'Reminder sent' with the time

## 86. 'It answers.' stays beside the text service's address after the address is changed to a dead one

- **Where:** #/settings
- **Steps:** #/settings, Text service: Check that it answers; Type http://localhost:1 in Address
- **What happens:** 'It answers.' still stood under the new, dead address.
- **What should happen:** The answer goes away or is marked as being for the old address

## 87. By keyboard, the New booking form drops your place after every change to the items or the delivery

- **Where:** #/new
- **Steps:** #/new with Folding chair, Tab to +, press Enter twice; Go to Customer collects, press the down arrow twice; With the mouse: type 30 in the number box, press + once
- **What happens:** After one Enter the number was 2 and the focus was on BODY, so the second Enter did nothing. The arrow moved to 'near' and then the focus was on BODY, so the second did nothing. After typing 30 the first press on + left 30 and the second gave 31. The cross also needed two presses.
- **What should happen:** Two more chairs; the second delivery choice; 31

## 88. After moving the day in Settings, the line under the box still names the old day

- **Where:** #/settings
- **Steps:** #/settings, The day: choose another day (I used 31 May 2026), Save
- **What happens:** 'The day: saved.' and the side menu said 'Sunday 31 May 2026', while the line under the box still said 'The book is on Thursday 28 May 2026'.
- **What should happen:** 'The book is on Friday 29 May 2026'

## 89. The link 'Skip to the page' opens 'This page didn't open. There is no such page.'

- **Where:** every page
- **Steps:** Open #/today; Press Shift+Tab until 'Skip to the page' shows (one Tab goes to New booking instead, because the page takes the focus when it opens); Press Enter
- **What happens:** The address became #main and the page 'This page didn’t open. There is no such page.' From a Change form with something typed it asked 'Leave without saving?'
- **What should happen:** The keyboard goes to the page's own content and the page stays.

## 90. On the booking form in a window of about 861 to 1100 px the item names and prices are squeezed to one word a line and printed under the - / + buttons.

- **Where:** #/new
- **Steps:** Window 1024 by 700, #/new, 20 to 22 June, add Marquee, Folding table, Folding chair; Read the lines under What
- **What happens:** The name column is 0 px wide at 861 to 1024 px and about 54 px at 1100. 'Marquee, 6 by 3 m £95.00 a day...' runs one word a line and the number box covers part of it. At 900 px the £18.00 and the x stand outside the card.
- **What should happen:** Name, price and 'n free on these dates' can be read beside the number box

## 91. What is damaged is not kept when the charge is £0.

- **Where:** #/bookings/B1043 (Take items back)
- **Steps:** B1043, Take items back; At Marquee tick Damaged, type 0 and 'Small tear in the back wall, no charge'; Save what came back
- **What happens:** 'Everything is back.' The words are not on the booking and not in data.json. An empty charge is refused ('Type the damage charge in pounds, such as 25.00.'), but 0 is taken and the note dropped.
- **What should happen:** The note is kept with a charge of £0.00, or the box refuses 0 and says so.

## 92. After part of a hire is back, the reminder still tells the customer to bring back the things already returned.

- **Where:** #/bookings/B1043 (Send reminder)
- **Steps:** B1046 (1 day late): Take items back, Back now 3, Save; Send reminder and read the text service's page; The same on B1043 with 1 marquee and 10 tables back
- **What happens:** 'your hire B1046 (Patio heater x4) was due back on Wednesday 27 May' with one heater still out (Today shows 'Patio heater'). 'your hire B1043 (Marquee, 6 by 3 m and 10 more) is due back on Friday 29 May' although the marquee is back.
- **What should happen:** The text names what is still out, as Today does in its list.

## 93. When a booking is moved after its reminder went out, the page keeps saying 'Reminder sent', and the right day cannot be sent any more that day.

- **Where:** #/bookings/B1049 (Texts) and #/today
- **Steps:** Today, Send reminder at B1049; B1049, Change: Goes out 28 May 2026, Delivered in town with an address, Save changes; Look at Texts, on the booking and Today
- **What happens:** The customer has 'is ready to collect on Friday 29 May'. The booking, now Thu 28 May and delivered, says 'Reminder sent 17:54' with no Send reminder button, and the server answers 'Today’s reminder for this booking is already on its way or sent.' Nothing says that the text named another day.
- **What should happen:** The book says that the customer was told another day, or lets a new reminder be sent, because it is no longer the same one.

## 94. A reminder for a hire that has not gone out yet names a day that has passed: 'will be delivered on Thursday 28 May', sent on Saturday 30 May.

- **Where:** #/bookings/B1042 (Send reminder)
- **Steps:** Move the day to 30 May 2026; #/bookings/B1042 and B1045, Send reminder; Read the text service's page
- **What happens:** Delivered on Saturday 30 May: 'your hire B1042 (Bouncy castle and 1 more) will be delivered on Thursday 28 May' and 'B1045 ... is ready to collect on Thursday 28 May'. A return the same day correctly says 'was due back on Thursday 28 May'.
- **What should happen:** A text that is true on the day it is sent. For returns the book already changes 'is due back' to 'was due back'.

## 95. After a new delivery price is set, the Change form of an older booking shows the new price in the list and the old one in the sum, and gives the new free limit as if it applied.

- **Where:** #/bookings/B1054/change with #/settings (Delivery)
- **Steps:** Settings, Delivery, Up to 10 miles 35, Save; #/bookings/B1054/change, compare Getting it there with What it comes to; Settings, Free from 90, Save, open the form again
- **What happens:** 'Delivered up to 10 miles £35.00' chosen, while the sum says 'Delivery £30.00'. Then 'Delivery is free when the hire comes to £90.00 or more after the discount.' beside 'Hire for 2 days £98.00, Delivery £30.00'. The amount charged stays right (£30.00); the form's words are wrong for this booking.
- **What should happen:** The form shows what this booking pays: £30.00, and its own limit of £250.00. Settings says new prices are for new bookings.

## 96. A booking whose deposit is not paid counts as fully paid in Bookings: 'To pay: Nothing', and 'Still to pay' leaves it out.

- **Where:** #/bookings with #/today
- **Steps:** #/bookings/B1045, Take payment, record the hire of £216.00, leave the deposit; Press Hand over; #/bookings, search B1045, then tick Still to pay
- **What happens:** Hand over refuses: '£120.00 of the deposit is still to pay. Take it first.' The list says To pay 'Nothing' and with Still to pay ticked 'No booking matches'. Today says '£120.00 deposit'. The CSV headings are Number, Customer, Phone, Goes out, Comes back, Items, Total, To pay, Status: no deposit. 'To pay' means the hire only everywhere, but the app uses 'still to pay' for the deposit as well, so the filter misleads.
- **What should happen:** Bookings shows that £120.00 is still wanted before it can go out, as Today does ('£120.00 deposit').

## 97. On a slow connection a second press on Take items back opens two boxes, and after saving the first the second still says that nothing came back.

- **Where:** #/bookings/B1046 (Take items back)
- **Steps:** #/bookings/B1046, double-click Take items back (no slow connection needed); In the box on top: 27 May, Back now 2, Save what came back
- **What happens:** Two dialogs open, also with a plain double click at full speed. After 'Saved. The rest is still out.' the second box still stands there with '4 still out' and '1 day late. £96.00 is charged'. Saving it with 4 is refused with 'Some of these are already marked as back.'
- **What should happen:** One box, closed after saving.

## 98. On a slow connection, going to another page after pressing Take back on Today makes the Take items back box jump up over that other page.

- **Where:** #/today (Take back), then any other page
- **Steps:** Today, with the answer to /api/bookings/B1050 held back by 1.2 s; Press Take back at B1050, after 0.3 s press Items; Wait two seconds
- **What happens:** The Items page with 'Take items back' over it, and the address #/bookings/B1050. The box names the item and the due day, but no booking or customer. With B1051 held back 0.6 s it opened over Customers.
- **What should happen:** Items, and nothing else.

## 99. Searching Items for something that is not for hire says 'No item has that name', even under All.

- **Where:** #/items
- **Steps:** Items, Lawn scarifier, untick For hire, Save item; With All chosen type scarifier in the search box
- **What happens:** 'No item has that name. Try a shorter word, or look under All.' All is already chosen and doesn't show it even without a search. It is only under Not for hire.
- **What should happen:** The item is found and marked 'Not for hire', or the page says to look under Not for hire.

## 100. After an item is renamed, searching Bookings by its new name does not find the bookings that have it.

- **Where:** #/bookings with #/items
- **Steps:** Items, Wallpaper steamer, name 'Steam wallpaper stripper', Save item; #/bookings, search stripper
- **What happens:** Items says '1 of 2 in the shop', but Bookings says 'No booking matches'. 'steamer' still finds B1031, B1027 and B1008. Today also keeps 'Wallpaper steamer'. Nothing says that bookings keep the old name.
- **What should happen:** B1031, which has it and is 14 days late. The search box says it finds by item.

## 101. When a customer is given an account, the bookings they already have still ask for a deposit, while Today says 'On account'.

- **Where:** #/bookings/B1045 with #/customers/C108 and #/today
- **Steps:** #/customers/C108, Change details, tick Has an account, Save customer; Look at B1045 on Today, then open it and press Take payment
- **What happens:** Today: 'On account'. Booking: 'on account' at the top, but 'Asked for £120.00, Held now £0.00', and Take payment offers 'The deposit, £120.00 to pay'. Hand over is not blocked. The box just ticked says 'leaves no deposit'.
- **What should happen:** No deposit is asked for. The box just ticked says 'Pays on the invoice, within 30 days, and leaves no deposit'.

## 102. If the last part of a hire was dropped off on an earlier day than the part recorded before it, the booking says that everything came back on that earlier day.

- **Where:** #/bookings/B1046
- **Steps:** B1046, Take items back, 28 May, Back now 2, Save; Take items back again, Came back on 26 May, Back now 2, Save; Read Came back under The hire
- **What happens:** 'Came back Tue 26 May' on the same page as 'Patio heater, 1 day late £96.00'. The day of the entry made last is shown, not the last day something came in.
- **What should happen:** 28 May, the day the last of it was in.

## 103. By keyboard, you are thrown back to the top of Today every time anybody saves something.

- **Where:** #/today
- **Steps:** Today, Tab to Send reminder at B1048; Let somebody else save something (a £1.00 payment on B1059), wait 11 seconds; Press Tab
- **What happens:** With no save the focus stayed for 11 seconds. After the save the focus was on BODY and the next Tab landed on New booking at the top.
- **What should happen:** Focus stays on the same button when the page redraws itself.

## Not checked

- Nothing was watched in a browser or on a running server: my part was the code only.
- What rests on the stylesheet (Take items back too tall, Bookings table cut, item names squeezed, note cut, dark print, strip over the phone menu) is worked out from the CSS and needs one look each.
- Contrast, screen reader wording and touch sizes: not judged from code.
- The real date (practice day off) and a server left running over midnight: only read.
- The nightly copy at 2:00 and the 14 kept copies: it would need the clock to pass 2:00.
- The real date in place of the practice day.
- A real phone, a screen reader and large text: I used a phone-sized Chrome window.
- Many items or customers, and very long names.
- Two people taking a payment or taking things back at the same moment.
- Screen reader and keyboard-only use: only the n and / keys and Enter in the lists were used
- Whether Enter in a field saves the long Take items back box when its button is off the screen
- Keeping only the last 14 copies: no copy was ever made, so there was nothing to count
- A server that stops in the middle of a save, or a full disk
- Other browsers than Chrome
- The whole main job at phone width, by keyboard only, or in the dark look: only the Take back window was looked at on a phone, as the job here was the figures
- Real midnight passing while a page is open: only the day setting was moved, and the server's clock was shifted once for the 2:00 copies
- A broken or missing data.json at start
- Unreadable content in the browser's stored draft, and two tabs sharing one draft
- The nightly copy at 2:00 was not waited for (the computer's clock may not be changed); that finding rests on the source
- No real email check is possible: the app has nothing to send mail with
- Typing on a real phone or touch keyboard: only a 390 px window with touch switched on
- Two people were two separate browser contexts driven by a script, not two computers
- The rest of 'Things outside the app' (30 s waits, a broken data.json, a server stopped on every page) and most of 'States nobody designed' (1,000 items, 200% text, keyboard alone) belong to other parts; I only did those that lose or double somebody's work
- I didn't add up every figure in Reports, Invoices and the CSV by hand; only the sums that a finding needed
- A text service that answers with nonsense or a very long answer: the stand-in cannot do it. The code takes any 200 as sent
