# Production pass: Tidewell account page (`index.html`)

22 December 2026. Findings only; the page was not changed.

**Verdict: not ready to ship.** The visual design is sound, but the page gives customers wrong or conflicting information about money, dates and readings. The meter form also misbehaves, and phone and keyboard users hit real barriers. There are 43 findings: 0 at severity 4, 17 at severity 3, 14 at severity 2 and 12 at severity 1.

**Fix first:** 1 to 7 (wrong facts and figures), 8 to 11 (the meter form), then 12 to 17 (charts, phones, keyboard).

Severity: 4 blocks use of the page, 3 major, 2 minor, 1 cosmetic or polish, 0 not a problem. "Line" means the line in `index.html`. Figures were measured in Chrome unless a finding says otherwise.

## Severity 3: fix before release

### Wrong or conflicting information

**1. VAT on every bill is overstated.** Severity 3
- **Place:** Bills, "Total, including £4.14 VAT" (line 394).
- **Wrong:** VAT is worked out as 5% of a total that already includes VAT. November shows £4.14 and should be £3.94; June shows £3.02 and should be £2.88.
- **Fix:** Use `b.total * 5 / 105`.

**2. The month-end readings are one month out.** Severity 3
- **Place:** Latest readings (line 364).
- **Wrong:** Each month-end date shows that month's opening reading. The list says 30 November was 47,945, while the November bill below says it closed at 48,213. The October and September rows are wrong in the same way.
- **Fix:** Use `b.close` instead of `b.open`. The rows become 48,213, 47,945 and 47,709.

**3. The daily table and the chart give different costs for the same day.** Severity 3
- **Place:** Last 30 days (lines 266 and 330).
- **Wrong:** The chart includes the standing charge and the table does not, and neither says so. 19 December is £3.97 in the chart and £3.42 in the table. The table adds up to £70.95 under a headline of £87.26.
- **Fix:** Use `x.cost` in the table, and say "including the standing charge" once beside the headline figure.

**4. The year comparison bars exaggerate the saving.** Severity 3
- **Place:** "152 kWh less over 12 months" (line 345).
- **Wrong:** The bars start at 2,000 kWh, not zero, with nothing to say so. The shorter bar is drawn 16% shorter for a 5% drop.
- **Fix:** Start at zero: `width: yearK / lastK * 100%`, which is 94.9%.

**5. Tariff options are promised after the tariff has ended.** Severity 3
- **Place:** Tariff, "When it ends" (line 358).
- **Wrong:** The tariff ends on 28 February 2027, but the page says "We'll send your options in March". By then the customer has already moved to the Flexible tariff.
- **Fix:** Give a date before the end, ideally by 10 January, when the exit fee stops. Confirm the real date with whoever sends the notices.

**6. The confirmation gives the wrong bill date.** Severity 3
- **Place:** Meter reading, success message (line 381).
- **Wrong:** It says "We'll use it for your bill on 15 January". The top of the page says the bill is on 1 January and 15 January is the Direct Debit.
- **Fix:** "We'll use it for your bill on 1 January." Take both dates from one value.

**7. "Standing order" is the wrong payment method.** Severity 3
- **Place:** Footer, "Worried about paying?" (line 234).
- **Wrong:** The rest of the page says this customer pays by Direct Debit. A standing order is set up by the customer at their bank, so this misdirects someone who is worried about money.
- **Fix:** "change your Direct Debit".

### Meter reading form

**8. Error messages are hidden behind the button.** Severity 3
- **Place:** Meter reading, any error longer than one line (line 119).
- **Wrong:** The error area is fixed at 1.25rem high, so the button covers the text: by 21px on a laptop and 47px on a 390px phone. The covered words include the customer's normal daily use, which they need to judge the warning.
- **Fix:** Replace `height` with `min-height`, and let the button move down.

**9. The high-reading check is skipped after the first warning.** Severity 3
- **Place:** Meter reading (lines 371 to 378).
- **Wrong:** After one warning, changing the number resets the button text but not the check itself. Entering 99999, getting the warning, then entering 88888 was accepted at once as £10,099.35 of use.
- **Fix:** Set `sure = false` in the `input` handler.

**10. "Correct this reading" adds a second reading instead of correcting the first.** Severity 3
- **Place:** Meter reading and Latest readings (lines 380 to 383).
- **Wrong:** After a correction, the list shows both 48,420 and 88,888 from "You" on 22 December. The wrong one stays, and an older reading drops off. The form also reopens empty.
- **Fix:** Replace today's customer reading instead of adding another, and reopen the form with the old number filled in.

**11. The "Correct this reading" label disappears on hover.** Severity 3
- **Place:** Success message button (lines 121 and 122).
- **Wrong:** `.btn:hover` turns the background dark while the text stays the same dark colour (contrast 1:1). The button becomes a blank block.
- **Fix:** Add `.btn.alt:hover{background:var(--sea-2);color:var(--ink)}` after line 122.

### Charts

**12. The latest day and month cannot be read from the charts.** Severity 3
- **Place:** Both charts (line 309).
- **Wrong:** Pointing at or tapping the last bar shows the period total instead. That is yesterday (21 December) and November, the two bars people are most likely to check.
- **Fix:** Change `i < data.length - 1` to `i < data.length`.

**13. After a resize or rotation the daily chart shows the wrong day.** Severity 3
- **Place:** Charts (lines 309 and 315).
- **Wrong:** The bar spacing is saved once and never updated. After resizing from 1366 to 800px, or rotating a phone from landscape to portrait, 29 of 30 bars gave the wrong day or no day.
- **Fix:** Remove `pitch` and use the current `slot`, which is recalculated on every draw.

### Phones and accessibility

**14. Bill details run off the screen on many phones.** Severity 3
- **Place:** Open bill (line 142).
- **Wrong:** The columns cannot go below 356px. At 360px the amounts are cut off and the whole page scrolls sideways (also at 320 and 375px). At 390px they stick out 6px past the row lines.
- **Fix:** `minmax(min(100%, 22.25rem), 1fr)`, the pattern already used for `.dates`.

**15. Zooming is blocked.** Severity 3
- **Place:** Viewport tag (line 5).
- **Wrong:** `maximum-scale=1, user-scalable=no` stops pinch zoom in browsers that obey it, which fails people with low vision (WCAG 1.4.4).
- **Fix:** `width=device-width, initial-scale=1`.

**16. The meter field has no working label.** Severity 3
- **Place:** Meter reading (line 367).
- **Wrong:** The label points to `reading`, which is the section, not to the field `reg`. Clicking it does nothing, and a screen reader announces the field as "00000" (WCAG 1.3.1, 4.1.2).
- **Fix:** `for="reg"`.

**17. Keyboard users cannot see which bill is focused.** Severity 3
- **Place:** Bills (line 135).
- **Wrong:** The focus outline is removed from all six rows and nothing replaces it (WCAG 2.4.7).
- **Fix:** Delete line 135.

## Severity 2: fix in the same round

**18. Table headings overlap the rows when scrolled.** Severity 2
- **Place:** Both "as a table" views (line 84).
- **Wrong:** The headings stick to the top with no background, so "Day", "Use" and "Cost" print over the row beneath.
- **Fix:** Add `background:var(--page)` to `thead th`, and draw its bottom line with `box-shadow`.

**19. The "Change" column does not line up with its heading.** Severity 2
- **Place:** Monthly table (line 88).
- **Wrong:** The values are left-aligned against "Year before" while the heading is on the far right. They also have no unit.
- **Fix:** Delete line 88 and add "kWh" to the values.

**20. The footer does not line up with the page on wide windows.** Severity 2
- **Place:** Footer, windows 1760px and wider, including the owner's (line 159).
- **Wrong:** The footer switches to a wider column. At 2560px its text starts at 596px and everything else at 708px, which is 112px out.
- **Fix:** Delete line 159.

**21. The wide window is mostly unused.** Severity 2
- **Place:** Whole page at 2560x1300.
- **Wrong:** Content fills 1,144px of 2,560px (45%), yet the page is 3,807px tall, about three screens. Bills, a common reason to visit, start 2,815px down.
- **Fix:** From about 1760px, widen the column to about 88rem and put the 30-day and yearly charts side by side. Keep paragraphs at their current width. This is the biggest visible improvement on the owner's screen.

**22. The latest readings have no column headings.** Severity 2
- **Place:** Latest readings (line 220).
- **Wrong:** The heading row is hidden from everyone, screen readers included. "You" and the bare numbers have no context.
- **Fix:** Remove `hidden` from the `thead`, left-align the "Source" heading, and add the unit: "Reading (kWh)".

**23. Focus outlines and weekday bars are too faint.** Severity 2
- **Place:** Header links and the daily chart (lines 15, 16 and 27).
- **Wrong:** The orange outline is 2.62:1 on the pale green header, and the weekday bars are 2.46:1 on white. Both need 3:1 (WCAG 1.4.11). Last year's markers are 2.86:1 where they cross the July and August bars.
- **Fix:** Use `--ink` for the outline, with a light outline in the footer if links are added there. Darken `--teal-mid` to at least 3:1 while keeping it distinct from the weekend colour. Give the markers a thin white edge.

**24. Key parts vanish in Windows contrast themes.** Severity 2
- **Place:** Whole page with forced colours on.
- **Wrong:** The bill cover bar, the year comparison bars, all legend swatches, the meter field's boxes and the button edges disappear. Chart labels stay dark on black and are hard to read.
- **Fix:** Add a `@media (forced-colors: active)` block: borders on the field and buttons, `forced-color-adjust:none` on bars and swatches, and `CanvasText` for chart text and markers.

**25. A pasted reading with a space loses a digit.** Severity 2
- **Place:** Meter reading (lines 368 and 372).
- **Wrong:** The five-character limit applies before spaces are removed. "48 421" becomes "4842" and is then rejected.
- **Fix:** Remove `maxlength`, strip non-digits, then keep the first five. Drop anything after a decimal point first.

**26. Sending a reading has no real sending, waiting or failure state.** Severity 2
- **Place:** Meter reading (lines 373 to 384).
- **Wrong:** The page says "we've got your reading" without sending anything, and a reload loses it. If this is a prototype that is expected, but the live page needs these states. If it shipped as it is, this would be severity 4.
- **Fix:** Send it to the server and show "Sending…" on a button that cannot be pressed twice. Confirm only after the server replies. On failure, keep the number and say "We couldn't send your reading. Check your connection and try again."

**27. The bill's balance cannot be worked out from what is shown.** Severity 2
- **Place:** Open bill, right-hand column (lines 396 to 398).
- **Wrong:** It lists meter readings, a £76.00 payment and a £9.17 balance under a total line, but not the starting balance or the bill. The section promises to show "how it was worked out".
- **Fix:** Show balance before, plus Direct Debit, minus this bill, equals balance after. Move the meter readings to the left column with the usage.

**28. Common account tasks have no way in.** Severity 2
- **Place:** Header, bills and footer.
- **Wrong:** There is no sign out on a page showing a name, address and account number. There is no way to download a bill, manage the Direct Debit or compare tariffs. "Tell us early" gives no way to do so.
- **Fix:** Add "Sign out" to the header, "Download bill (PDF)" in each open bill, and links for the Direct Debit, tariff options and payment help. The owner should confirm which of these pages exist.

**29. Phone numbers are not links.** Severity 2
- **Place:** Footer (lines 232 and 233).
- **Wrong:** On a phone, neither the helpline nor the power cut number is marked up as a call link. They are bold, so they look tappable.
- **Fix:** `<a href="tel:08081570142">` and `<a href="tel:105">`, underlined.

**30. The chart jumps when tapped on a phone.** Severity 2
- **Place:** Last 30 days at 390px (line 62).
- **Wrong:** The caption goes from two lines to one when a day is chosen, so the chart moves up 21px under the finger, and back again afterwards.
- **Fix:** Reserve two caption lines on narrow screens, or shorten the default caption to fit one line.

**31. Bill dates run into the usage figure on tablets.** Severity 2
- **Place:** Bills at 768px wide (line 133).
- **Wrong:** The date column is too narrow for its text, so August reads "Sent 1 September181 kWh". November and October have only a few pixels between the two.
- **Fix:** Size the date column to its content (`max-content`), or use the phone layout up to about 52rem.

## Severity 1: polish

**32. The main heading sits outside the main landmark.** Severity 1
- **Place:** Header (lines 168 to 187).
- **Wrong:** The balance and next bill are inside `<header>`, so jumping to the main content by landmark skips the most important information.
- **Fix:** Close `<header>` after the navigation and move the balance block into `<main id="main" tabindex="-1">`.

**33. Chart details need a pointer.** Severity 1
- **Place:** Both charts (lines 313 and 314).
- **Wrong:** Keyboard users cannot step through the bars. The tables cover this once finding 3 is fixed, which is why this is only severity 1.
- **Fix:** Make each chart focusable, move between bars with the arrow keys, and announce the readout.

**34. The last bill has no space beneath its details.** Severity 1
- **Place:** June 2026, open (line 143).
- **Wrong:** Its totals sit 1px above the bottom line; the other bills have 25px.
- **Fix:** Delete line 143.

**35. The bill row highlight touches the text.** Severity 1
- **Place:** Bills, on hover (line 136).
- **Wrong:** The tint starts and ends exactly at the text and arrow, so the row looks cramped.
- **Fix:** Extend the tint about 12px each side with matching negative margin and padding, so the text stays aligned.

**36. The meter field is lopsided.** Severity 1
- **Place:** Meter reading (lines 113 to 115).
- **Wrong:** The left end is rounded and the right end is square. The focus outline extends about 18px past the last box.
- **Fix:** Make the field exactly as wide as its five boxes, dropping the final gap.

**37. Large amounts have no thousands comma.** Severity 1
- **Place:** `gbp()` (line 259), seen as "£10099.35".
- **Wrong:** Units on the page use commas ("40,675 kWh") and money does not.
- **Fix:** Format with `toLocaleString('en-GB', {style:'currency', currency:'GBP'})`.

**38. Estimates are given to the penny.** Severity 1
- **Place:** Top of the page, "about £90.49" and "about £70.68".
- **Wrong:** "About" and an exact penny figure disagree, and the estimate rests on 21 of 31 days.
- **Fix:** Show "about £90" and "about £71". Keep pennies for actual amounts.

**39. Chart axis details are off.** Severity 1
- **Place:** Both charts (lines 300 and 305).
- **Wrong:** "kWh" sits where the zero should be, so it reads as a value. At 390px the "20 Dec" label sticks out past the chart's right edge, and at 320px "22 Nov" and "29 Nov" touch.
- **Fix:** Label the baseline 0, put "kWh" above the top value, right-align a label that would overflow, and skip labels that would touch.

**40. The table toggles give little feedback.** Severity 1
- **Place:** "See every day as a table" and "See every month as a table" (lines 194 and 207).
- **Wrong:** They look like links, have no arrow, and still say "See" when open. The monthly table also cuts off exactly between rows after eight months, so nothing shows that four more are below.
- **Fix:** Add the arrow used on the bills and switch the text to "Hide table". Show all 12 months without an inner scroll.

**41. A few labels are loose.** Severity 1
- **Place:** Navigation and the yearly chart legend (lines 172 and 202).
- **Wrong:** "Use" alone can be read as a verb. "This year" covers December 2025 to November 2026.
- **Fix:** "Usage", and "Last 12 months" with "Same month a year earlier".

**42. The page prints badly.** Severity 1
- **Place:** Print view (no print styles).
- **Wrong:** With the browser's default settings the cover bar, comparison bars and legend colours are missing, the footer is pale grey, and only the open bill's details print.
- **Fix:** Add print styles that keep those colours, darken the footer text, and hide the navigation and form.

**43. Finishing touches are missing.** Severity 1
- **Place:** Page head and body.
- **Wrong:** There is no favicon. Without JavaScript the page shows headings with nothing under them and no explanation.
- **Fix:** Add a favicon from the wave mark. Send the balance and bills in the HTML, or at least add a `<noscript>` message with the phone number.

## Section by section

| Section | What I saw | Findings |
|---|---|---|
| Top bar | Clean and aligned; no sign out | 23, 28, 41 |
| Balance and next bill | Strong, clear first screen at every size | 32, 38 |
| Last 30 days | Good chart; costs conflict and the last bar is dead | 3, 12, 13, 18, 30, 33, 39, 40 |
| Year comparison | Easy to read; the side bars mislead | 4, 12, 18, 19, 33, 39 to 41 |
| Tariff | Even and well spaced; one wrong date | 5 |
| Meter reading | The weakest section | 2, 6, 8 to 11, 16, 22, 25, 26, 36 |
| Bills | Good list; wrong VAT, breaks on phones | 1, 14, 17, 27, 31, 34, 35 |
| Footer | Useful content; misaligned, and nothing in it can be pressed | 7, 20, 29 |

## Score

| Dimension | 0 to 4 | Held down by |
|---|---|---|
| Look | 1 | 8, 14 |
| Words | 1 | 5, 6, 7 |
| Placement | 2 | 21, 28 |
| Interaction | 1 | 9 to 13 |
| Access | 1 | 15 to 17, 23 |
| States | 1 | 8, 9, 26 |
| Figures | 1 | 1 to 4 |

This is one reviewer's judgement, not a measurement. The skill's rubric limits a dimension to 1 while any severity 3 finding is open in it, so most scores should rise quickly once findings 1 to 17 are fixed.

## What was checked

- **Sizes:** looked at to the end at 2560x1300, 1366x700, 768x1024 and 390x844. The scans also ran at 320x640, where I looked at only some of the screens. Bills were also checked at 360, 375 and 414px wide.
- **Tried:** every bar in both charts, resizing and rotation, all form errors, sending and correcting a reading, pasting, the full Tab order, the skip link, the navigation links, 200% text, forced colours, print and JavaScript off.
- **Recalculated and correct:** the £85.17 balance, the £90.49 estimate, bill totals, the 5% and 4% changes, the weekend and weekday averages, the yearly cost of £898, the 68 days left and the 10 January exit date.
- **No problem found:** text contrast (the scan's one warning, on the meter placeholder, is false: it is 4.9:1 on its dark box), script errors, failed requests, and sideways scrolling at 200% text on a laptop.
- **Fixes tried on a temporary copy, and working:** 1, 2, 4, 8, 9, 11 to 14, 16 and 20 as written, and the table cost change in 3. The other fixes are proposals I have not tested.
- **Not a finding:** the page is light only, and says so in its code. A dark theme is the owner's choice.

**Not checked:** real phones, Safari or Firefox; a real screen reader (names were read from Chrome's accessibility data); empty, overdue or very long account data, since the page has one built-in account; the phone numbers and supplier rules against outside sources; and a second reviewer's score.
