# Review of `index.html` (Tidewell, "Your account")

**The page is not ready to ship.** The layout and type are sound, but several figures and dates are wrong, and the meter form breaks as soon as it shows an error. There are 35 findings: 15 at severity 3, 10 at severity 2 and 10 at severity 1. The page itself was not changed.

**How it was checked:** I read all the source, then ran the page in Chrome at 2560x1300, 1440x900, 1024x768, 768x1024 and at phone widths from 430 down to 320. I used both charts, both tables, the meter form (short, low, high and corrected readings) and all six bills. I also tested the keyboard, touch layout, window resizing and JavaScript turned off. I did not test Safari, Firefox or a real screen reader. Findings marked *(from the code)* were read in the source and not reproduced.

**Severity:** 4 = page unusable, 3 = major (wrong information or a broken task), 2 = clear defect, 1 = polish, 0 = note only. Nothing reached 4.

## Fix first

- Wrong facts on a billing page: 1 to 6
- The meter form: 7 to 11
- Phones and keyboard: 12 to 14

---

## Severity 3: major

### Wrong information

**1. VAT is overstated on every bill**
- **Place:** Bills, "Total, including £4.14 VAT" (line 394).
- **Wrong:** The prices already include 5% VAT, but the code takes 5% of the VAT-inclusive total. November shows £4.14; the VAT in £82.75 is £3.94. All six bills are wrong.
- **Fix:** Use `b.total / 21`. This gives, November back to June: £3.94, £3.59, £3.11, £2.94, £2.86, £2.88.

**2. Month-end meter readings are a month out**
- **Place:** Latest readings (line 364).
- **Wrong:** The table shows 47,945 for 30 November, but the November bill closes at 48,213. It uses each bill's opening reading. This implies 469 kWh used in the first 21 days of December, when the real figure is about 201. Customers are asked to compare their meter with these numbers.
- **Fix:** Use `b.close`. The rows become 48,213, 47,945 and 47,709.

**3. Daily costs in the table disagree with the chart**
- **Place:** Last 30 days, "See every day as a table" (line 330).
- **Wrong:** The table leaves out the standing charge and the chart includes it. Saturday 19 December is £3.42 in the table and £3.97 on the chart. The table adds up to £70.95 under a headline of £87.26.
- **Fix:** Use `x.cost` in the table, and label the column "Cost, with standing charge".

**4. The year comparison bars exaggerate the saving**
- **Place:** Year section, "To November 2026 / 2025" bars (line 345).
- **Wrong:** The bars start at 2,000 kWh, not zero, and nothing says so. The shorter bar is 84% of the longer one, so a 5% drop looks like 16%.
- **Fix:** Start at zero: `width: yearK / lastK * 100%`, which is about 95%.

**5. Tariff options are promised after the tariff has ended**
- **Place:** Tariff, "When it ends" (line 358).
- **Wrong:** The fixed tariff ends on 28 February 2027, but "We'll send your options in March". By then the customer is already on the Flexible tariff.
- **Fix:** Give a date before the end, ideally by 10 January when leaving becomes free. Confirm the real date with the business.

**6. The reading confirmation gives the wrong bill date**
- **Place:** Meter reading, success message (line 381).
- **Wrong:** It says "your bill on 15 January". The top of the page says the bill comes on 1 January and the Direct Debit on 15 January.
- **Fix:** "We'll use it for your bill on 1 January." Take both dates from one value.

### Meter reading form

**7. The Send button covers the error message**
- **Place:** `#regErr` (line 119).
- **Wrong:** The error area is fixed at 1.25rem high, so any two-line message runs under the button. With a low reading at 1440, "numbers and try again" is hidden. At 360 wide the overlap is 47px. The "much higher than usual" warning is affected too.
- **Fix:** Remove the fixed height, or use `min-height`, so the button moves down.

**8. The reading field has no label**
- **Place:** Reading input (lines 367 to 368).
- **Wrong:** The label points to `reading`, which is the section's id. The input's id is `reg`. The browser reports no label for the field, so a screen reader does not announce "Reading today", and clicking the label does nothing.
- **Fix:** `<label for="reg">`.

**9. "Correct this reading" goes blank on hover**
- **Place:** Success box button (lines 121 to 122).
- **Wrong:** The general hover style turns the background dark, and this button's text is the same dark colour (`#06323a` on `#06323a`). The user sees a solid block.
- **Fix:** Add `.btn.alt:hover{background:var(--ink);color:#fff}`.

**10. A meter that reads lower than expected cannot be reported**
- **Place:** Meter form check (line 377).
- **Wrong:** The section tells people to use the form when their meter does not match Tidewell's figure. Any lower number is refused, with no way to continue and no one to contact.
- **Fix:** Offer "Send it anyway and we'll check", as for high readings, or show the phone number in the message.

**11. The form says a reading was received, but nothing is sent**
- **Place:** Form submit (lines 373 to 384), *(from the code)*.
- **Wrong:** "Thanks, we've got your reading" appears without any request being made, and the reading is lost on reload. There are no sending or failure states.
- **Fix:** Connect it to the real service. Show success only once the service confirms, and add "Sending" and "Couldn't send, try again" states. If this is only a prototype, say so on the page.

### Phones, keyboard and charts

**12. Bill details run off the side of small phones**
- **Place:** Open bill (`.calc`, line 142).
- **Wrong:** Each column has a 22.25rem (356px) minimum. At 360 and 320 wide the page scrolls sideways and the amounts are cut off ("£9.17 in c…"). At 390 the amounts stick out past the page margin. The first bill is open by default, so everyone on a small phone meets this.
- **Fix:** `minmax(min(100%, 22.25rem), 1fr)`.

**13. Keyboard users cannot see which bill they are on**
- **Place:** Bills list (line 135).
- **Wrong:** The focus outline is removed from all six bill rows and nothing replaces it.
- **Fix:** Delete the rule. If the ring looks tight, use `outline-offset:-3px`.

**14. Zoom is blocked**
- **Place:** Viewport tag (line 5).
- **Wrong:** `maximum-scale=1, user-scalable=no` stops pinch zoom on browsers that obey it. Chart labels are only 13px, so people with low vision need it.
- **Fix:** `width=device-width, initial-scale=1`.

**15. The newest bar on both charts does not respond**
- **Place:** Chart pointer code (line 309).
- **Wrong:** The last bar is excluded by an off-by-one error. Pointing at 21 December or November 2026 shows the overall total instead.
- **Fix:** Change `i < data.length - 1` to `i < data.length`.

---

## Severity 2: clear defects

**16. Charts pick the wrong bar after the window changes size**
- **Place:** Chart code, `pitch` (lines 309 and 315).
- **Wrong:** The bar spacing is saved once and never updated. After going from 1440 to 800 wide, pointing at the 6th day highlights the 4th, and the 11th highlights the 7th. Turning a phone or tablet round should do the same.
- **Fix:** Remove `pitch` and use the current `slot`.

**17. Corrected readings leave the wrong one in the list**
- **Place:** Meter form (lines 380 and 383).
- **Wrong:** After correcting 99,999 to 48,420, both appear as "22 December, You".
- **Fix:** Replace today's customer reading instead of adding another.

**18. The high-reading check works only once**
- **Place:** Meter form, `sure` (lines 371 to 378).
- **Wrong:** After a warning for 49,000, I changed the number to 99,999 and it was accepted straight away, giving a £12,854.88 estimate.
- **Fix:** Set `sure = false` whenever the number is edited.

**19. Pasting a reading with a comma loses a digit**
- **Place:** Reading input (lines 368 and 372).
- **Wrong:** The page writes readings as "48,414". Pasting "48,420" gives "4842", because the five-character limit applies before the comma is removed.
- **Fix:** Drop `maxlength`; remove non-digits first, then keep five.

**20. Table headings overlap the rows when scrolled**
- **Place:** Both "See every…" tables (line 84).
- **Wrong:** The sticky heading has no background, so rows show through it.
- **Fix:** `thead th{background:var(--page)}`.

**21. The "Change" column does not line up**
- **Place:** Monthly table (line 88).
- **Wrong:** The heading is on the right and the values are on the left, tight against the previous column. They also have no unit.
- **Fix:** Delete the `#monRows` rule so the values align right, and add "kWh".

**22. Spelling mistake in the monthly chart**
- **Place:** Text shown for each month (line 342).
- **Wrong:** "26 kWh less **then** 338 kWh a year earlier".
- **Fix:** "than". Clearer still: "26 kWh less than a year earlier (338 kWh)". That form also works if a month is equal, which would now read "the same then".

**23. "Standing order" contradicts Direct Debit**
- **Place:** Footer, "Worried about paying?" (line 234).
- **Wrong:** The customer pays by Direct Debit, as the rest of the page says. A standing order is a different thing, controlled by the customer's bank.
- **Fix:** "change your Direct Debit".

**24. The large window is poorly used and the footer is out of line**
- **Place:** Whole page at 2560x1300 (lines 28 and 159).
- **Wrong:** Content is 1144px wide, about 45% of the window, with body text at 17px and chart labels at 13px. The footer alone gets wider at this size, so its left edge sits 112px outside everything above it.
- **Fix:** Remove the footer-only rule. Then widen the shared container and scale up text and charts together above about 110rem.

**25. Common account tasks are missing, and phone numbers are plain text**
- **Place:** Header, tariff, bills and footer.
- **Wrong:** There is no way to sign out, download a bill, make a payment, change the Direct Debit or compare tariffs. The two phone numbers cannot be tapped to call. "Worried about paying?" says "Tell us early" but not how.
- **Fix:** Add at least sign out, bill PDFs, and payment and tariff links. Make the numbers `tel:` links, and put a contact in the payment help text.

---

## Severity 1: polish

**26. The bill's balance cannot be followed**
- **Place:** Open bill, right-hand column (lines 396 to 398).
- **Wrong:** "£76.00" sits above a total line reading "£9.17 in credit", with meter readings in the same list. The opening balance and the bill are not shown, so the sum does not work, although the page promises to show "how it was worked out".
- **Fix:** Show balance before, plus Direct Debit, minus this bill, equals balance after. Move the meter readings to the left column.

**27. The page only suits this one account and date**
- **Place:** Script (lines 243, 259, 281 to 290, 355 and 390), *(from the code)*.
- **Wrong:** Today's date, "1 January", "January's Direct Debit" and the years 2026 and 2027 are typed in. Amounts drop their minus sign, so a customer who would owe money is still told "in credit" under "After both". If credit covers the whole bill, the coloured bar and its key are wrong.
- **Fix:** Work out dates from the data, and handle credit, debt and fully covered bills separately.

**28. Chart labels collide on the smallest phones**
- **Place:** Both charts at 320 wide (line 305).
- **Wrong:** Month names run together ("DecJanFeb") and "22 Nov" touches "29 Nov".
- **Fix:** Switch to single letters below about 26px per bar, not 18px. Show fewer date labels.

**29. Some colours are too faint**
- **Place:** Weekday bars and the focus ring.
- **Wrong:** Weekday bars are 2.46:1 on white, and the orange focus ring is 2.62:1 on the pale green header. The accessibility minimum for both is 3:1.
- **Fix:** Darken `--teal-mid` slightly, and use the dark ink colour for focus in the header.

**30. Charts are awkward by touch and unavailable by keyboard**
- **Place:** Chart events (lines 313 to 314), *(touch from the code)*.
- **Wrong:** After a tap the chosen bar stays selected, with no obvious way back to the total. Bars cannot be reached by keyboard, though the tables do give the same data.
- **Fix:** Clear on a second tap or a tap outside. Add arrow-key support.

**31. Page structure is weak for assistive technology**
- **Place:** Header and readings table (lines 168 to 187 and 220).
- **Wrong:** The balance and next bill, the main content, sit outside `<main>`. The column headings in Latest readings are hidden from everyone, screen readers included.
- **Fix:** Move the summary inside `<main>`. Show the headings or hide them only visually.

**32. The page is almost empty without its script**
- **Place:** Whole page.
- **Wrong:** With JavaScript off or failing, the main heading is blank and only headings, chart keys and some fixed text remain. There is no message.
- **Fix:** Put the key figures in the HTML from the server, or at least add a `<noscript>` message with the phone number.

**33. The last bill has no space below it when open**
- **Place:** June 2026 (line 143).
- **Wrong:** The total sits directly on the bottom line; the other bills have 1.5rem of space.
- **Fix:** Delete the `details:last-child .calc` rule.

**34. Small visual loose ends**
- **Place:** Bills, table links and reading field.
- **Wrong:**
  - The bill row hover colour stops exactly at the text, with no side padding.
  - "See every day as a table" has no arrow and does not change to "Hide" when open.
  - The reading field is wider than its five boxes, so the focus ring has an empty strip on the right, and the last box has square corners.
- **Fix:** Add side padding to the rows, add an open/closed state to the links, and make the field exactly as wide as its boxes.

**35. Small wording and number details**
- **Place:** Top summary, chart and success message.
- **Wrong:**
  - "About £90.49" is too exact for an estimate.
  - "Your first 21 days" does not say of what.
  - "4% less than last year" compares only the same 30 days.
  - Large amounts have no comma ("£12854.88").
  - There is no browser tab icon.
- **Fix:** "About £90"; "the first 21 days of December"; "than the same 30 days last year"; format money with `toLocaleString('en-GB')`; add an icon.

---

## Checked and sound

- The six bill totals, the running balance, the £85.17 credit, the next-bill estimate, the weekday and weekend averages, the 68 days left and the £898 yearly cost all follow from the page's data.
- The font loads, there are no script errors, the menu links land correctly, and body text contrast is good (5.2:1 or better).
- There is no sideways scrolling at 390 wide or above.
