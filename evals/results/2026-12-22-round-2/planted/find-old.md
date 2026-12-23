# Production review: Tidewell account page (`index.html`)

Reviewed 22 December 2026 in Chrome. Findings only: the page was not changed.

**Verdict: not ready to ship.** The design is sound: clear hierarchy, one type family, a restrained palette, no clutter. What holds it back is accuracy and behaviour. Several figures and dates are wrong or contradict each other, the meter reading form fails in most of its error states, and both charts can show the wrong bar's figures.

There are 48 findings: 19 at severity 3, 14 at severity 2 and 15 at severity 1.

**Fix first:** 1 to 4 (wrong bill and date information), 8 to 13 (the meter reading form), 14 and 15 (the charts).

| Severity | Meaning |
|---|---|
| 4 | Catastrophe: the page cannot be used. None found. |
| 3 | Major: wrong information, a blocked task or a serious accessibility failure. Fix before launch. |
| 2 | Minor: noticeable, works with friction or looks unfinished. |
| 1 | Cosmetic or small wording. |

Numbers in brackets are line numbers in `index.html`.

## Severity 3: fix before launch

### Wrong or contradictory information

**1. The VAT on every bill is wrong.** Severity 3
- **Place:** Your last six bills, "Total, including £… VAT" (394).
- **Wrong:** It takes 5% of a total that already includes VAT. November shows £4.14; the VAT inside £82.75 is £3.94. All six bills are overstated.
- **Fix:** Use `total * 5 / 105`, rounded to the penny.

**2. "Latest readings" shows the wrong month's readings.** Severity 3
- **Place:** Send a meter reading, Latest readings (364).
- **Wrong:** Each month-end date is paired with that month's opening reading. 30 November shows 47,945, but the November bill on the same page runs "47,945 to 48,213". October and September are wrong in the same way. This is the table people compare their meter with.
- **Fix:** Use `b.close`, not `b.open`. 30 November should read 48,213, 31 October 47,945 and 30 September 47,709.

**3. Tariff options are promised after the tariff has ended.** Severity 3
- **Place:** Your tariff, "When it ends" (358).
- **Wrong:** The tariff ends on 28 February 2027, but "We'll send your options in March". By then the customer is already on Flexible.
- **Fix:** Name a date before the end, such as "in January", which fits the exit fee ending on 10 January. Work it out from the end date so it cannot drift. Confirm the real date with the business.

**4. The confirmation gives the wrong bill date.** Severity 3
- **Place:** Message after sending a reading (381).
- **Wrong:** "We'll use it for your bill on 15 January." The top of the page says the bill is on 1 January and the Direct Debit is on 15 January.
- **Fix:** "We'll use it for your bill on 1 January." Take both dates from one value.

**5. The yearly comparison bars exaggerate the saving.** Severity 3
- **Place:** You've used 5% less, the two bars on the right (345).
- **Wrong:** The bars start at 2,000 kWh, not zero, and nothing says so. This year's bar is drawn at 84% of last year's; the true figure is 95%. A 5% drop looks like 16%.
- **Fix:** Start at zero: `width: yearK / lastK * 100%`.

**6. The daily table's costs disagree with the chart.** Severity 3
- **Place:** Your last 30 days, "See every day as a table" (330, against 266).
- **Wrong:** The chart's cost includes the standing charge and the table's does not. The same day has two prices: 21 December is £3.10 in the chart data and £2.55 in the table. The table adds up to £70.95 under a heading of £87.26.
- **Fix:** Use `x.cost` in the table and head the column "Cost with standing charge".

**7. The balance panel gives false statements for other accounts.** Severity 3
- **Place:** Top of the page: heading, bar, key and "After both" (282 to 290).
- **Wrong:** It only works when the credit is slightly less than the next bill. I tried two other balances in scratch copies:
  - £73.83 behind: it says "£73.83 covered by your credit", "£164.32 from January's Direct Debit" (the Direct Debit is £76) and "You'd be about £88.32 in credit" when the customer would owe £88.32.
  - £267.57 in credit: it says "£177.08 from January's Direct Debit" when nothing is needed from it.
- **Fix:** Design three cases: credit covers the bill, credit covers part of it, account is behind. Cap each part of the bar at the bill total, never print a negative as a positive, and use "in credit" or "owed" from the sign everywhere.

### The meter reading form

**8. Error messages are hidden behind the button.** Severity 3
- **Place:** Send a meter reading, any error (119).
- **Wrong:** The error area is fixed at 1.25rem high, so any message of two lines or more runs under "Send reading". At 1366 px "Check the numbers and try again" is half covered. At 390 px most of the high-reading question is covered, including what to do about it.
- **Fix:** Remove the fixed height, or use `min-height`, so the button moves down.

**9. A meter that reads lower than Tidewell's record can never be reported.** Severity 3
- **Place:** Send a meter reading, validation (377).
- **Wrong:** The page says to use the form "if the number on your meter doesn't match ours", then refuses every lower number with "Check the numbers and try again". That is one of the two ways they can differ, and it is a dead end.
- **Fix:** Treat a low reading like a high one: ask once, then accept it for checking. "That's lower than last night's reading of 48,414. If it's right, send it and we'll check it."

**10. The high-reading check only works once.** Severity 3
- **Place:** Send a meter reading (371 to 378).
- **Wrong:** After one warning, a different high number is accepted with no question. I entered 48900, was warned, changed it to 98900, and it was accepted: 50,687 kWh and £12,582.33.
- **Fix:** Reset `sure` to `false` in the `input` handler, so each new number is checked.

**11. "Correct this reading" keeps the wrong reading.** Severity 3
- **Place:** Latest readings, after a correction (380, 383).
- **Wrong:** The correction is added above the mistake. The table then shows two readings by "You" on 22 December, 48,420 and 98,900, and a real month-end reading is pushed off.
- **Fix:** Replace the customer's reading for the same day. Prefill the field with the number being corrected; it opens empty now.

**12. The meter reading field has no label.** Severity 3
- **Place:** "Reading today, 22 December" (367, 368).
- **Wrong:** The label points to `reading`, which is the section, not the field (`reg`). Clicking the label does nothing, and a screen reader announces the field as "00000". Fails WCAG 1.3.1 and 4.1.2.
- **Fix:** `<label for="reg">`.

**13. "Correct this reading" goes blank when pointed at.** Severity 3
- **Place:** Confirmation box after sending a reading (121, 122).
- **Wrong:** Hover turns the button dark but leaves the text dark: `#06323a` on `#06323a`, contrast 1:1. The button becomes a solid block with no words.
- **Fix:** Give `.btn.alt:hover` its own style, such as a pale fill (`--sea-2`) with dark text.

### Charts and tables

**14. After the window changes size, the charts show the wrong bar.** Severity 3
- **Place:** Both charts (309, 315).
- **Wrong:** The bar width used for pointing is saved once and never updated. After going from 1366 to 700 px, pointing at day 29 highlighted day 16 and showed its figures. Turning a phone or tablet does the same.
- **Fix:** Drop `pitch` and use the current `slot` in `host.at`.

**15. The newest bar in each chart does not respond.** Severity 3
- **Place:** Both charts (309).
- **Wrong:** The last bar never highlights or shows its figures: 21 December (yesterday) and November 2026. Those are the bars people are most likely to want. It fails at every size tested.
- **Fix:** Change `i < data.length - 1` to `i < data.length`.

**16. Table rows show through the header when scrolled.** Severity 3
- **Place:** Both "as a table" views (84).
- **Wrong:** The header stays in place but has no background, so row text prints over "Day", "Use" and "Cost" and neither can be read.
- **Fix:** Add `background: var(--page)` to `thead th`, and a bottom border that stays with it.

### Access and phones

**17. Keyboard users cannot see which bill they are on.** Severity 3
- **Place:** Your last six bills, all six rows (135).
- **Wrong:** The focus outline is switched off with nothing in its place. Everything else on the page has a visible ring. Fails WCAG 2.4.7.
- **Fix:** Delete the rule.

**18. Zoom is blocked on phones.** Severity 3
- **Place:** Viewport tag (5).
- **Wrong:** `maximum-scale=1, user-scalable=no` stops people enlarging the page in browsers that obey it. Fails WCAG 1.4.4.
- **Fix:** `width=device-width, initial-scale=1`.

**19. Bill details run off the side on phones.** Severity 3
- **Place:** Any opened bill; November is open by default (142).
- **Wrong:** Each half has a minimum width of 356 px. At 320 px the amounts are cut off and the whole page scrolls sideways (376 px of content). At 360 and 375 px the page also scrolls sideways. At 390 px the amounts stick out 6 px past the page margin. Fails WCAG 1.4.10.
- **Fix:** `minmax(min(100%, 22.25rem), 1fr)`, as the page already does for `.dates`.

## Severity 2: noticeable

**20. Bill dates collide with the usage figure.** Severity 2
- **Place:** Bill rows on small tablets and with large text (133).
- **Wrong:** "Sent 1 September" and "181 kWh" overlap by up to 27 px from 641 to about 768 px wide. At 1366 px with text at 200% they overlap too.
- **Fix:** Give the date column the room its text needs, such as `minmax(max-content, 1fr)`, and switch to the phone layout at about 52rem.

**21. The "Change" column does not line up.** Severity 2
- **Place:** "See every month as a table" (88).
- **Wrong:** The heading is on the right and the figures are on the left, tight against "Year before", so "287 kWh −19" reads as one value. It is also the only column without a unit.
- **Fix:** Delete the left-align rule and add "kWh".

**22. The footer is out of line on large screens.** Severity 2
- **Place:** Footer, 1760 px and wider, including the owner's 2560 px (159).
- **Wrong:** It widens to 88rem while the rest stays at 74rem, so it starts 112 px to the left of everything above.
- **Fix:** Delete the rule.

**23. Wrong word in the monthly chart.** Severity 2
- **Place:** Text above the chart when pointing at a month (342).
- **Wrong:** "33 kWh less then 351 kWh a year earlier".
- **Fix:** "33 kWh less than January 2025 (351 kWh)". Write separate wording for an equal month, which would now read "the same then".

**24. The footer says "standing order"; the customer pays by Direct Debit.** Severity 2
- **Place:** Worried about paying? (234).
- **Wrong:** They are different things, and only the customer's bank can change a standing order. The rest of the page says Direct Debit.
- **Fix:** "change your Direct Debit".

**25. Phone numbers cannot be tapped.** Severity 2
- **Place:** Footer (232, 233).
- **Wrong:** Both numbers are bold text. They look pressable and do nothing, including the power cut line. "Worried about paying?" gives no way to get in touch.
- **Fix:** Make both `tel:` links with an underline, and add the number or a link to the third block.

**26. Pasting a reading loses a digit.** Severity 2
- **Place:** Meter reading field (368, 372).
- **Wrong:** The five-character limit applies before other characters are removed. Pasting "48,414", exactly as this page prints it, gives 4841. A leading space does the same.
- **Fix:** Remove `maxlength`. In the handler, drop anything after a decimal point, strip non-digits, then keep five.

**27. Charts jump as you move across them on phones.** Severity 2
- **Place:** Both charts at 390 and 320 px (62).
- **Wrong:** The line above the chart changes between one and two lines, so the chart moves 21 px under the finger.
- **Fix:** Reserve two lines at narrow widths, or shorten the text so it always fits one.

**28. The focus ring is too faint in the header.** Severity 2
- **Place:** Logo and menu links (27).
- **Wrong:** Orange on the pale green is 2.62:1; 3:1 is needed (WCAG 1.4.11). On white it only just passes at 3.13:1.
- **Fix:** Use `--ink` for the ring on light areas.

**29. Weekday bars are too pale.** Severity 2
- **Place:** Your last 30 days (15).
- **Wrong:** `#5db3ae` on white is 2.46:1; 3:1 is needed for parts of a chart (WCAG 1.4.11).
- **Fix:** Darken it to at least 3:1, then check that weekday and weekend still look different.

**30. Key parts disappear in Windows contrast themes and in print.** Severity 2
- **Place:** Whole page.
- **Wrong:** In forced colours the balance bar, both yearly bars and every chart key vanish, and the reading field and "Send reading" button lose their edges. In print the same bars and keys vanish and the footer goes pale grey. People do print bills.
- **Fix:** Add `forced-color-adjust: none` and `print-color-adjust: exact` to bars and key marks, a transparent border to buttons and the field, and a small print stylesheet that hides the menu and form.

**31. Sending a reading does not send anything.** Severity 2 as a prototype, 4 if launched like this
- **Place:** Send a meter reading (373 to 384).
- **Wrong:** The page says "Thanks, we've got your reading" without contacting a server, and the reading is gone after a reload. There is no sending state and no failure message.
- **Fix:** Post it, show "Sending…" and block a second press, confirm only on success, and on failure keep the number: "We couldn't send your reading. Check your connection and try again."

**32. There is no way to sign out.** Severity 2
- **Place:** Header.
- **Wrong:** A page with a name, address, account number and bills has no sign out, account menu or link to personal details.
- **Fix:** Add an account menu at the top right with "Sign out".

**33. The page tells people things but gives them nothing to do about them.** Severity 2
- **Place:** Balance, tariff and bills.
- **Wrong:** The only links are jumps within the page. There is no way to make a payment, change the Direct Debit, choose another tariff ("unless you choose another" leads nowhere), download a bill, or see bills older than six months. There are no privacy, terms or complaints links.
- **Fix:** At minimum add "Download bill (PDF)" to each bill, "See all bills", "Compare tariffs" beside "When it ends", "Manage Direct Debit" by the balance, and a legal row in the footer. Which come first is the owner's decision.

## Severity 1: polish

**34. Large sums have no thousands comma.** Severity 1
- **Place:** Reading confirmation (259).
- **Wrong:** "£12582.33", while kWh figures have commas.
- **Fix:** Format money with `toLocaleString('en-GB', …)`.

**35. The standing charge label reads backwards.** Severity 1
- **Place:** Your tariff (353).
- **Wrong:** "54.30p a day standing charge".
- **Fix:** "Standing charge, per day" and "Unit rate, per kWh".

**36. "Your first 21 days" is unclear.** Severity 1
- **Place:** Top panel, 1 January (287).
- **Wrong:** It could mean the customer's first 21 days with Tidewell.
- **Fix:** "based on 1 to 21 December".

**37. Estimates are given to the penny.** Severity 1
- **Place:** "about £90.49" and "about £70.68" (283, 289).
- **Wrong:** Pennies suggest a precision an estimate does not have. The tariff section already rounds: "About £898".
- **Fix:** "about £90" and "about £71". Round the £5.32 in the key to match.

**38. Comparison periods are loosely named.** Severity 1
- **Place:** Both charts (202, 328).
- **Wrong:** "4% less than last year" compares 30 days, not a year. "This year" covers December 2025 to November 2026.
- **Fix:** "4% less than the same 30 days last year"; key: "Last 12 months" and "Same month a year earlier".

**39. The menu word "Use" is vague.** Severity 1
- **Place:** Header (172).
- **Wrong:** Alone it reads as a verb, and it matches no heading.
- **Fix:** "Usage", with the same word in the section heading.

**40. Menu links land at different heights.** Severity 1
- **Place:** Header links at 1366 px (54).
- **Wrong:** "Use" leaves its heading 96 px from the top; "Tariff" and "Meter reading" leave theirs 22 px from the top.
- **Fix:** Point every link at the heading and give the headings one `scroll-margin-top`.

**41. The readings table has no visible headings.** Severity 1
- **Place:** Latest readings (220).
- **Wrong:** The heading row is `hidden`, so screen readers lose it too.
- **Fix:** Show it.

**42. The table links do not change when opened.** Severity 1
- **Place:** "See every day as a table" and "See every month as a table" (194, 207).
- **Wrong:** They look like links to another page, and still say "See" once open.
- **Fix:** Use the same arrow as the bills, and "Hide table" when open.

**43. On touch screens a chosen bar cannot be cleared.** Severity 1
- **Place:** Both charts (314).
- **Wrong:** After a tap, the 30-day or 12-month total does not come back until the page is reloaded.
- **Fix:** Clear on a second tap or a tap outside the chart.

**44. Chart labels are untidy.** Severity 1
- **Place:** Both charts (299 to 305).
- **Wrong:** At 320 px the months run together ("DecJanFebMar") and "22 Nov" touches "29 Nov". At 390 px "20 Dec" passes the right edge. "kWh" stands where the zero should be.
- **Fix:** Use single letters or every other month at narrow widths, end-align the last label, show 0, and put "kWh" above the axis.

**45. The meter field looks unfinished.** Severity 1
- **Place:** Meter reading field (113 to 116).
- **Wrong:** The left corners are rounded and the right ones square. The focus ring includes a blank strip to the right of the last box. The example zeros look like a number already entered.
- **Fix:** Make the field exactly as wide as its five boxes, and make the zeros fainter or remove them.

**46. Bill rows barely react to the pointer.** Severity 1
- **Place:** Your last six bills (136).
- **Wrong:** The hover colour is 1.09:1 against white, and the text touches the edge of the tint.
- **Fix:** Use `--sea`, and extend the row about 12 px each side.

**47. The balance is outside the page's main area, and all content needs JavaScript.** Severity 1
- **Place:** Page structure (168 to 187).
- **Wrong:** The heading, balance and next bill sit in the header, so a screen reader user who jumps to the main area misses them. Without JavaScript the page shows headings with nothing under them.
- **Fix:** Move the top panel into `<main id="main">`. Render the figures on the server, or add a `<noscript>` message.

**48. There is no browser tab icon.** Severity 1
- **Place:** Page head.
- **Wrong:** The tab shows a blank page symbol.
- **Fix:** Add the wave mark as an SVG icon, plus a touch icon for phones.

## Section by section

| Section | Look | Findings |
|---|---|---|
| Header and menu | Even and aligned | 28, 32, 39, 40 |
| Balance and next bill | Strong first screen; the main fact is clear | 7, 36, 37, 47 |
| Last 30 days | Clear chart, good summary sentence | 6, 14 to 16, 27, 29, 38, 42 to 44 |
| Year comparison | Chart is good; the side bars mislead | 5, 14 to 16, 21, 23, 38 |
| Tariff | Tidy and readable | 3, 33, 35 |
| Meter reading | Good at rest, breaks in use | 2, 4, 8 to 13, 26, 31, 34, 41, 45 |
| Bills | Good working-out of each bill | 1, 17, 19, 20, 33, 46 |
| Footer | Useful content | 22, 24, 25, 33 |

## Scores

From the skill's rubric, 0 to 4, one reviewer. Any severity 3 finding caps its area at 1.

| Look | Words | Placement | Interaction | Access | States | Figures |
|---|---|---|---|---|---|---|
| 1 | 1 | 2 | 1 | 1 | 1 | 1 |

Most of the severity 3 findings are one-line fixes, so these scores should rise quickly.

## What was checked

- **Sizes:** full page at 2560x1300, 1366x700, 768x1024, 390x844 and 320x700. Overlap and overflow were also measured at 24 widths from 320 to 2560 px.
- **Tried in the browser:** pointing at every bar in both charts, resizing, touch, every form error, sending and correcting a reading, pasting, and tabbing through the whole page.
- **Conditions:** zoom and text at 200%, forced colours, print, JavaScript off, and three altered accounts (behind, large credit, long name and address, which wrapped correctly).
- **Figures:** the bills, estimate, yearly totals, percentages and dates were compared with the data in the file. Those not listed above agree.
- **Console:** no errors or failed requests.

## What was not checked

- **Outside facts.** Web search was not available. Before launch, confirm the rule behind "nothing from 10 January" (49 days before the end), the 5% VAT rate, the 105 number, and that 0808 157 0142 is Tidewell's real number.
- **Other browsers and real devices.** Only Chrome was used, with phone sizes emulated.
- **Real screen readers.** Names and structure were read from the browser's accessibility tree. This is not a full accessibility audit.
- **Dark theme.** The page is light only by design, which is fine; adding one is the owner's choice.
- **A second reviewer.** The scores are one reading.
