# Review of `index.html`: Hollin Road Physiotherapy clinic dashboard

**Verdict: not ready to ship.** The layout and visual style are sound, but several figures and statements on the page are wrong. The chart key is reversed, the wait trend says the opposite of the data, the headline no-show rate is miscalculated, and the clinician filter does not reach the appointments table. Fix findings 1 to 7 first. Most are one-line changes.

**How it was checked.** I read the full source and rendered the page in Chrome at 2560x1300, 1440x900, 1024x768, 768x1024, 390x844 and 320x640. I tried every option in the clinician filter, and simulated an ordinary Wednesday, a Monday before opening, a Saturday evening, a Sunday and New Year's Day. No console or page errors appeared at any of the six sizes. The page was not changed. Figures quoted are from 22 December 2026 unless stated.

**Severity scale**

| Score | Meaning |
|---|---|
| 4 | Critical: gives wrong information or blocks use. Fix before anyone relies on the page |
| 3 | Major: a serious fault that many users will hit |
| 2 | Moderate: clearly unfinished, or a problem for some users |
| 1 | Minor: polish |
| 0 | Noted, no change strictly needed |

---

## Severity 4

### 1. The chart key for "Appointments this week" is reversed
- **Place:** This week panel, key above the bars (line 303).
- **Wrong:** The "attended" swatch is pale and the "to come" swatch is dark, but the bars use dark for attended and pale for to come. Read with the key, Monday (already over) looks like 34 appointments still to come, and Thursday (not yet happened) looks fully attended.
- **Fix:** Swap the two classes: `seen` on the attended swatch, `todo` on the to come swatch.

### 2. The wait trend says the opposite of the truth
- **Place:** Average wait panel, sentence beside the big number (line 316).
- **Wrong:** It reads "Getting longer: 11.5 days in the first four, 9.1 in the last four." The wait is getting shorter. The same happens for every clinician.
- **Fix:** `diff` is late minus early, so a positive value means longer. Swap the two strings.

### 3. The headline no-show rate is miscalculated
- **Place:** No-show panel, big number (line 322).
- **Wrong:** It shows 8.6%, but the text beside it says 196 of 2,479, which is 7.9%. The code divides missed by *attended*, not by all appointments due. The "Clinic average, 7.9%" lower in the same panel contradicts it. For Ravi Menon the headline says 13.9% and his bar says 12.2%.
- **Fix:** Use the rate already calculated: `pct(all.r)`.

### 4. The clinician filter does not change the appointments table
- **Place:** Next 12 appointments, table and "5 of 12 have not replied" (line 337).
- **Wrong:** With Ines Carvalho selected, the table still lists every clinician's patients and the reply count is still for the whole clinic. The control says "Show figures for", and all the other panels respond.
- **Fix:** Build the list from `mine` instead of `ALL`. Name the clinician in the heading when filtered.

---

## Severity 3

### 5. "Last 12 months" is really 12 weeks
- **Place:** No-show panel heading (line 180).
- **Wrong:** The heading says 12 months. The data covers 28 Sept to 19 Dec, as the sentence below it says.
- **Fix:** "No-show rate, last 12 weeks".

### 6. The clinician's name stays after returning to "Everyone"
- **Place:** Average wait panel, sentence (lines 289, 294, 316).
- **Wrong:** Choose Tom Whitlock, then Everyone. The panel shows the whole-clinic 10.3 days but says "over the last 12 weeks with Tom Whitlock". `withName` is set but never cleared.
- **Fix:** Set it on every draw: `const withName = c ? ' with ' + c.name : ''`.

### 7. The weekday bars exaggerate the differences
- **Place:** No-show panel, By weekday (line 329).
- **Wrong:** These bars start at 75% of the lowest rate (about 3.2%), not at zero, and nothing says so. Monday's rate is 2.8 times Tuesday's (11.6% against 4.2%), but its bar is about 8 times as long. The clinician bars beside them do start at zero, so the same average line falls in different places (52% and about 65% of the way along).
- **Fix:** Drop the third argument so both charts start at zero on the same scale.

### 8. The page scrolls sideways on phones and text runs off the cards
- **Place:** Next 12 appointments at 680px and below (line 144).
- **Wrong:** The row's second column has a 340px minimum. The page is 442px wide on both a 390px and a 320px screen. "First appointment, tennis elbow (waited 14 days)" runs out of the white card and off the screen.
- **Fix:** Use `grid-template-columns:64px minmax(0,1fr)` and allow `.new` to wrap at this size.

### 9. Names are cut off on phones
- **Place:** No-show panel bars at 680px and below (lines 138 and 139).
- **Wrong:** The label column is 4.2rem, so all five clinicians are truncated ("Ravi Me...", "Kate Br...", "Amara ...") and so is "Wednes...". There is no way to see the full name.
- **Fix:** Put the name on its own line above the bar on phones, or widen the clinician column to about 8.6rem and let names wrap. Use "Mon, Tue, Wed" for weekdays if space is short.

### 10. The filter shows no keyboard focus
- **Place:** "Show figures for" menu (line 43).
- **Wrong:** The page has a good focus outline, but this rule removes it from the only control on the page. Tabbing to the menu changes nothing visible (outline none, no shadow, same border).
- **Fix:** Delete the `.pick select:focus-visible{outline:none}` rule.

### 11. The filter's label is not connected to it
- **Place:** Header (line 161).
- **Wrong:** The label points to `clinician` but the menu's id is `who`. Screen readers get a menu with no name, and clicking the label does nothing.
- **Fix:** `<label for="who">`.

### 12. Values on the wait chart are printed over the line and markers
- **Place:** Average wait chart, all sizes (line 354).
- **Wrong:** Each label sits 2px above the centre of its point, so markers and line cut through the digits. "8.5", the latest and most important value, is half covered by its dot.
- **Fix:** Raise the labels to about 12px above the point (14px for the last). There is already 34px of space at the top.

### 13. Header and footer do not line up with the panels on the owner's screen
- **Place:** Any window 1700px or wider (lines 126 to 128). Most obvious at 2560x1300.
- **Wrong:** The panels stretch to the full 2,488px while the header and footer stay in a 1,280px centred column. The title starts 640px to the right of the panels' left edge, and the filter floats mid-page. The stretched table leaves wide gaps to read across.
- **Fix:** Give header, main and footer one shared width. Either remove the 1700px rule, or raise the limit on `.wrap` itself to about 1,760px.

---

## Severity 2

### 14. A raw system code is shown to users
- **Place:** Next 12 appointments, Reminder reply column (line 345).
- **Wrong:** Unanswered reminders read "NO_REPLY" beside the plain "Confirmed".
- **Fix:** "No reply".

### 15. Spelling mistake: "appoinments"
- **Place:** Average wait panel, note under the chart (line 317).
- **Wrong:** "Counts 340 first appoinments."
- **Fix:** "appointments".

### 16. The counts under each percentage are too faint
- **Place:** No-show panel, "56 of 482" and similar (line 100).
- **Wrong:** `#aaa4b2` on white has a contrast of 2.42:1. The accessibility minimum for text this size is 4.5:1.
- **Fix:** Use the existing `var(--muted)`, which gives 6.37:1.

### 17. Days a clinician does not work appear as a perfect 0.0%
- **Place:** No-show panel, By weekday, with a clinician selected (line 327).
- **Wrong:** Ines Carvalho does not work Mondays or Fridays, but they show "0.0%, 0 of 0", which reads as no missed appointments.
- **Fix:** When nothing was due, show "Day off" (the wording used in the week chart) with no percentage, and leave out the average line.

### 18. The "Reminder reply" heading is not above its column
- **Place:** Next 12 appointments, table heading (line 113).
- **Wrong:** The heading is right-aligned and the replies are left-aligned. At 1440px the heading starts 162px to the right of the replies. At 2560px the gap is several hundred pixels.
- **Fix:** Remove the `thead th:last-child` right alignment.

### 19. The space above the no-show panel is too small
- **Place:** Between the top row and the no-show panel (line 48).
- **Wrong:** A `-12px` margin leaves a 6px gap where every other gap is 18px. The panels nearly touch, at every size.
- **Fix:** Delete the `.panel:nth-child(3)` rule.

### 20. The last panel's contents are out of line
- **Place:** Next 12 appointments (line 49).
- **Wrong:** Side padding is 12px against 26px in the other panels (18px on phones), so the heading and table start 14px left of everything above.
- **Fix:** Delete the `.panel:last-child` rule.

### 21. The menu arrow is jammed against the edge
- **Place:** "Show figures for" menu (line 41).
- **Wrong:** The arrow sits 1px from the right border and touches the rounded edge. The text on the left has 14px of space.
- **Fix:** `right 14px center`.

### 22. One panel heading is smaller than the others
- **Place:** "Average wait for a first appointment" (line 76).
- **Wrong:** It is 15.2px semi-bold. The other three are 17.9px bold. It sits beside a full-size heading, so the big numbers in the two panels do not line up either.
- **Fix:** Delete the `#h-wait` rule.

### 23. The page goes out of date while it is open
- **Place:** Whole page (lines 209 and 358).
- **Wrong:** The time is read once, on load. I left the page open for a simulated three hours, from 11:20 to 14:20: it still said 11:20 and still listed an 11:30 appointment as next. Changing the filter did not refresh it. A dashboard is likely to stay open all day.
- **Fix:** Refresh the data, time and drawing every minute or so and when the tab is shown again. Label the time "Updated 11:20" so its meaning is clear.

### 24. The wait chart is not redrawn when the window changes size
- **Place:** Average wait chart (lines 349 to 355).
- **Wrong:** The chart is drawn for the width at load. After narrowing the window from 1440px to 700px, it fills 477px of a 606px space, with blank margins. At 390px its text shrinks by about 30% and the crowded desktop labels stay. Rotating a phone or tablet triggers the same fault.
- **Fix:** Redraw with a `ResizeObserver` on `#line`.

### 25. The colours for "to come" and the ordinary no-show bars are very pale
- **Place:** Week chart and no-show bars (lines 18, 20 and 103).
- **Wrong:** On white, the "to come" bars have a contrast of 1.61:1, the pink bars 1.97:1 and the greyed-out clinician bars 1.22:1. The guideline for meaningful graphics is 3:1. The printed numbers help, but the bars fade on a poor screen or projector.
- **Fix:** Darken them, or add a 1px darker outline to the pale bars.

---

## Severity 1

### 26. Two words for the same role
- **Place:** Next 12 appointments, "Provider" column (line 192).
- **Wrong:** The rest of the page says "clinician".
- **Fix:** "Clinician".

### 27. A good result is shown in the warning colour
- **Place:** By clinician, with a clinician selected (line 330).
- **Wrong:** The selected person gets the strong pink used for the worst rate. Ines Carvalho, with the lowest rate of the five, looks like the problem.
- **Fix:** Mark the selection with the bold name and a neutral dark bar. Keep strong pink for the highest rate.

### 28. "Closed" labels collide on small phones
- **Place:** Week chart at 320px (line 69).
- **Wrong:** In a week with two closed days next to each other, the labels overlap ("ClosedClosed") and stick out of their columns. "Today" is also wider than its column.
- **Fix:** Use a smaller size for these labels below about 360px, or a dash with the closure explained in the sentence above.

### 29. The latest week has no date on phones
- **Place:** Average wait chart, below 330px chart width, which includes a 390px phone (line 354).
- **Wrong:** The date labels stop at 23 Nov, so the highlighted final value has no date.
- **Fix:** Always label the last week and drop an earlier label if space is short.

### 30. Appointments count as attended the moment they start
- **Place:** Week panel (line 267).
- **Wrong:** Anything whose start time has passed is "attended" or "missed", so a 45-minute session that began a minute ago is already attended. With real bookings this would overstate attendance during the day.
- **Fix:** Use the recorded arrival status from the booking system. Until there is one, keep the appointment as "in progress" until its slot ends.

### 31. The wait figure includes people who were never seen
- **Place:** Average wait panel, note (lines 313 and 317).
- **Wrong:** The note says "Days from booking to being seen", but 26 of the 340 first appointments counted were missed.
- **Fix:** Leave out missed appointments, or say "Days from booking to first appointment date".

### 32. Filter changes are silent for screen reader users
- **Place:** Whole page (line 361).
- **Wrong:** Choosing a clinician rewrites every panel and nothing is announced.
- **Fix:** Add a short `role="status"` message, such as "Showing figures for Ines Carvalho".

### 33. The filter is lost on reload and cannot be shared
- **Place:** "Show figures for" menu.
- **Wrong:** Reloading returns to Everyone. A clinician who only wants their own figures must choose again each time.
- **Fix:** Keep the choice in the address, for example `?clinician=ines-carvalho`.

---

## Severity 0

### 34. The sample data notice is easy to miss
- **Place:** Footer (line 359).
- **Wrong:** The only sign that patients and figures are invented is at the very bottom, almost 2,000px down on a desktop.
- **Fix:** While sample data is in use, put a small "Sample data" tag beside the title. Remove it and the footer line when real bookings are connected.

### 35. Debugging leftover
- **Place:** End of the script (line 363).
- **Wrong:** The full appointment list is exposed as `window.__appointments`. It is harmless with invented data, but would needlessly expose patient records to any other script once real data is in.
- **Fix:** Remove it before connecting real bookings.

---

## Suggested order of work

1. **Correct the information:** 1 to 7, then 14, 15, 17 and 26.
2. **Make it usable on phones and by keyboard or screen reader:** 8 to 11 and 16.
3. **Tidy the layout and charts:** 12, 13, 18 to 22, 24 and 25.
4. **Before real data goes in:** 23, 30, 31, 34 and 35.
5. **Polish:** 27 to 29, 32 and 33.
