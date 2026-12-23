# Production pass: Hollin Road Physiotherapy dashboard

Reviewed 22 December 2026. Findings only; `index.html` was not changed.

**Verdict: not ready to ship.** The layout is sound, but three statements on the first screen are false: the colours of the weekly chart, the direction of the waiting time, and the no-show rate. Fix findings 1 to 3 first. Findings 4 to 14 should also be fixed before anyone relies on the page.

There are 34 findings: 3 at severity 4, 11 at severity 3, 11 at severity 2 and 9 at severity 1.

Severity: **4** makes the page wrong or unusable, **3** is a serious problem, **2** is a clear flaw, **1** is polish, **0** is not a problem. Line numbers refer to `index.html`. Unless a finding says otherwise, it was seen or measured in Chrome.

## Severity 4: the page says something false

**1. This week: the key's colours are swapped.**
The key shows attended as pale and to come as dark, but the bars are drawn the other way round. Monday and today look as if they are still to come, and Wednesday and Thursday look attended.
*Fix:* in the key (line 303), give "attended" the class `seen` and "to come" the class `todo`.

**2. Average wait: the trend is reported backwards.**
The page says "Getting longer: 11.5 days in the first four, 9.1 in the last four". The wait is getting shorter. The same mistake appeared for both clinicians tried and on all six other dates tried.
*Fix:* swap the two phrases on line 316, so a positive difference reads "Getting longer".

**3. No-show rate: the headline figure is wrong.**
It shows 8.6% beside "196 of 2,479", which is 7.9%. The clinic average lower in the same panel says 7.9%. For Ravi Menon the headline is 13.9% and his own row says 12.2%. The code divides missed by attended, not by all appointments (line 322).
*Fix:* use the rate already worked out, `pct(all.r)`.

## Severity 3: serious problems

**4. No-show rate: the title gives the wrong period.**
It says "last 12 months". The data covers 12 weeks, 28 Sept to 19 Dec, as the line below it says (line 180).
*Fix:* "No-show rate, last 12 weeks".

**5. No-show rate, By weekday: the bars do not start at zero.**
Monday's bar is about 8 times as long as Tuesday's, but the rates are 11.6% and 4.2%, a ratio of 2.8. The clinician bars beside them do start at zero, so the two charts cannot be compared and the average line sits in a different place in each (line 329).
*Fix:* start the weekday bars at zero by dropping the third argument to `item()`.

**6. Average wait: a clinician's name stays after returning to Everyone.**
Choose Ines Carvalho, then Everyone. The panel shows the whole clinic's figure but still says "with Ines Carvalho" (line 294 sets the name and never clears it).
*Fix:* `withName = c ? ' with ' + c.name : ''`.

**7. Average wait: the chart's numbers are printed on top of the line.**
Every value label overlaps its own point by 6 to 9 px at every size. The latest value, 8.5, is the hardest to read (line 354).
*Fix:* raise the labels so they clear the points, about 10 px above each one and 12 px above the larger last one.

**8. Next 12 appointments: the list runs off the screen on phones.**
At 320, 375, 390 and 414 px wide the page is 442 px wide, so it scrolls sideways and "(waited 11 days)" is cut off. The cause is a fixed 340 px minimum column (line 144). It also fails WCAG 1.4.10, Reflow.
*Fix:* `grid-template-columns: 64px minmax(0, 1fr)`, and let the "waited" note wrap.

**9. Filter: no sign of keyboard focus.**
Tabbing to the dropdown changes nothing on screen, because line 43 removes the outline. It is the only control on the page. Fails WCAG 2.4.7.
*Fix:* delete line 43; the page's own 3 px outline (line 33) then applies.

**10. Filter: its label is not connected to it.**
The label points to `clinician` but the dropdown's id is `who` (line 161). A screen reader gets no name for the control, and clicking the label does nothing. Fails WCAG 1.3.1 and 4.1.2.
*Fix:* `for="who"`.

**11. No-show rate: the counts are too pale to read.**
"56 of 482" and the other ten counts measure 2.42:1 on white at 14 px; the minimum is 4.5:1 (line 100). These counts are what the percentages rest on.
*Fix:* use the existing `--muted` colour, which measures 6.37:1.

**12. Owner's window (2560 px): the header and footer do not line up with the panels.**
The title starts at 676 px and the panels at 36 px. The filter ends at 1884 px and the panels at 2524 px. The width limit is lifted for the panels only (lines 126 to 128).
*Fix:* give the header, panels and footer one shared limit. I recommend about 1760 px, because at full width the table's columns are too far apart to follow along a row.

**13. All panels: missing data breaks the page.**
For a clinician with no past appointments, the page shows "NaN days", "NaN%" and "Getting longer: NaN days", then stops with an error. The panels below keep the previous selection's figures. A newly hired clinician would cause this. With nothing upcoming, the list is blank and says "Everyone has replied to the reminder."
*Fix:* give each panel an empty state, such as "No first appointments in the last 12 weeks" and "No upcoming appointments", and skip the averages when there is nothing to count.

**14. Next 12 appointments: patient names are inserted as page code.**
A test name containing HTML ran its script (lines 341 to 346). The sample names are harmless, but this must be fixed before real bookings are used. Clinician names are inserted the same way.
*Fix:* insert names as text (`textContent`) or escape them.

## Severity 2: clear flaws

**15. Next 12 appointments: a system code is shown to staff.**
"NO_REPLY" appears in the Reminder reply column (line 345).
*Fix:* "No reply".

**16. Next 12 appointments: the filter does not apply, and nothing says so.**
With Ravi Menon chosen, the list and its "5 of 12 have not replied" still cover everyone (line 337).
*Fix:* list the chosen clinician's next 12 and say so in the heading. If the list is meant to cover the whole clinic, title it "Next 12 appointments, all clinicians".

**17. No-show rate: days a clinician does not work show as 0.0%.**
Ravi Menon's Tuesday and Saturday read "0.0%, 0 of 0", which looks like a perfect record.
*Fix:* show "Day off" with no percentage, as the weekly chart already does.

**18. Next 12 appointments: "Provider" is used for "clinician".**
Everywhere else the page says clinician (line 192).
*Fix:* "Clinician".

**19. Average wait: spelling mistake.**
"first appoinments" (line 317).
*Fix:* "first appointments".

**20. Next 12 appointments: the last heading is not above its column.**
"Reminder reply" is right-aligned and its values are left-aligned. At 1440 px the heading starts 183 px to the right of them, and at 2560 px the gap is over 500 px (line 113).
*Fix:* remove the right alignment.

**21. No-show rate, phones: names are cut short.**
"Ravi Me…", "Tom W…", "Amara …" and "Wednes…" appear at 390 px, with no way to see the rest (lines 138 and 139).
*Fix:* put the name on its own line above the bar on phones, or widen the name column and let names wrap.

**22. Average wait: the chart does not redraw when the window changes size.**
Going from 1440 to 2560 px leaves it at its old width, floating in the middle of the panel. Going down to 390 px shrinks its text to about 9 px. Turning a phone has the same effect.
*Fix:* redraw the chart when its container changes size (`ResizeObserver`).

**23. Windows contrast themes: every bar disappears.**
With forced colours on, the weekly bars, the key's swatches and all the no-show bars vanish. The daily split between attended and missed is lost.
*Fix:* under `@media (forced-colors: active)`, give bars and swatches system colours and a border, with a different border or pattern for each status.

**24. Header: the page goes out of date without saying so.**
The date, time and all figures are fixed when the page loads (lines 209 and 358; read from the code). A dashboard left open all morning shows old counts beside a time that looks current.
*Fix:* refresh the figures every few minutes and label the time "Updated 18:19".

**25. Filter: changes are not announced.**
Choosing a clinician changes most of the page, but a screen reader is told nothing. Relates to WCAG 4.1.3.
*Fix:* add a short status message (`role="status"`), such as "Showing figures for Ravi Menon".

## Severity 1: polish

**26. The gap above the no-show panel is uneven.** It is 6 px; the other gaps are 18 px.
*Fix:* delete line 48.

**27. The appointments panel has narrower side padding.** It has 12 px and the other panels have 26 px, so its heading and table do not line up with the panels above.
*Fix:* delete line 49.

**28. The "Average wait" heading is smaller and lighter than the others.** It is 15.2 px at weight 600; the others are 17.9 px at 700.
*Fix:* delete line 76.

**29. The filter's arrow touches its right edge.** It sits 1 px from the border (line 41).
*Fix:* `right 14px center`.

**30. Phones: the chart's latest week has no date.** The last date is dropped on narrow charts, although 8.5 is the emphasised value.
*Fix:* always keep the last date and drop a middle one instead.

**31. Small phones and large text: the "Closed" labels collide.** They overlap at 320 px, nearly touch at 390 px and spill out of their columns at 200% text size.
*Fix:* use smaller text there, or a dash with "Closed" under the date.

**32. The chosen clinician is not remembered.** Reloading returns to Everyone, and a view cannot be bookmarked or shared.
*Fix:* keep the choice in the page address, for example `?clinician=ravi-menon`.

**33. Next 12 appointments: two facts share one column.** "No reply, missed last visit" sits under "Reminder reply", but a missed visit is not a reply.
*Fix:* move "Missed last visit" beside the patient's name.

**34. Next 12 appointments: a very long name widens the page.** A 136-character unbroken name pushed a 1440 px window to 1647 px.
*Fix:* add `overflow-wrap: anywhere` to the table cells.

## Decisions for you

- **Page width on your screen (12).** A shared limit of about 1760 px, or everything at full width? I recommend the limit.
- **Appointments list (16).** Should it follow the filter? I recommend yes, because the control says "Show figures for".
- **Dark theme.** The page is light only, which looks deliberate, so I have not counted it as a fault. Add one only if staff ask for it.

## Scores

Each part is scored 0 (broken) to 4 (nothing to fix). The worst open finding caps the score, so one serious fault gives a low number. A dash means not applicable.

| Part | Look | Words | Placement | Interaction | Access | States | Figures |
|---|---|---|---|---|---|---|---|
| Header and filter | 1 | 4 | 3 | 1 | 1 | 2 | – |
| This week | 3 | 3 | 3 | – | 2 | 3 | 0 |
| Average wait | 1 | 0 | 3 | – | 2 | 1 | 0 |
| No-show rate | 2 | 1 | 3 | – | 1 | 1 | 0 |
| Next 12 appointments | 1 | 2 | 2 | – | 1 | 1 | 3 |

None of the five parts is at production standard (3 or more throughout). Figures is the weakest area.

These are one reviewer's judgements. A second AI reader, given only the screenshots and the scoring guide, also put no part at production standard. It independently found 1 to 5, 7 to 9, 11, 12, 15 to 21, 26 to 30 and 31 in part, and raised nothing that is not listed here. It differed by one point on several scores, and is not a substitute for a human reviewer.

## What was checked

- **Sizes:** 2560x1300, 1440x900, 1366x650, 1024x768, 820x1000, 390x844 and 320x640, measured and captured to the end of the page. The 2560, 1440 and 390 px captures were looked at closely, 1024, 820 and 320 px in part, and 1366x650 by measurement only. Widths of 375, 414, 600 and 679 px were measured for overflow only.
- **Figures:** the headline totals, rates and wait averages were recounted from the page's own data. Apart from findings 2, 3 and 5, those checked agree.
- **Use:** the filter by script with two of the five clinicians and back to Everyone, Tab focus, label click, reload, and window resizing.
- **Dates:** a Sunday, an early Monday, a Wednesday midday, a Saturday evening, Christmas week and New Year's Day. The dates and closed days shown were correct.
- **Other conditions:** 200% text size, forced colours, a dark system setting, long names, missing data, and the skill's contrast scan with Everyone and two clinicians selected.
- **Console:** no errors or failed requests with the sample data. Errors appeared only in the missing-data tests (13).
- **Not checked:** a real screen reader, a real phone, browsers other than Chrome, printing, a full automated accessibility audit, or real users.
