# Production pass: Hollin Road Physiotherapy dashboard

Reviewed `index.html` on 22 December 2026. Findings only: the page was not changed.

**Verdict: not ready to ship.** The layout and type are calm and clear, but the page currently tells its reader several wrong things. The chart key is swapped, a falling wait is described as "Getting longer", the headline no-show rate is wrong, and the period is mislabelled. Fix 1 to 11 before anyone uses it. Most of those are one-line changes.

**Count by severity:** 4 at severity 4, 7 at severity 3, 13 at severity 2, 14 at severity 1.

**Severity scale:** 4 = must fix, misleads or blocks; 3 = major; 2 = clear flaw; 1 = minor polish; 0 = not a problem.

Line numbers refer to `index.html`. Figures are from 22 December 2026, 18:20, with "Everyone" selected, unless a finding says otherwise. They were measured in the browser unless marked "from the code".

## Severity 4: the page says something untrue

**1. Appointments this week, chart key: "attended" and "to come" have each other's colours.**
- Wrong: the key shows attended as pale grey and to come as dark. The bars use the reverse. Monday and Tuesday, already finished, read as "to come", and Wednesday and Thursday read as already attended.
- Fix (line 303): use class `seen` on the attended swatch and `todo` on the to-come swatch.

**2. Average wait, summary sentence: the trend is stated backwards.**
- Wrong: "Getting longer: 11.5 days in the first four, 9.1 in the last four." The wait fell. The same error appears for all five clinicians.
- Fix (line 316): `diff` is last minus first, so a positive value means longer. Swap the two phrases.

**3. No-show rate, headline figure: 8.6% is the wrong calculation.**
- Wrong: the sentence beside it says 196 of 2,479, which is 7.9%, and the note below gives the clinic average as 7.9%. The headline divides missed by attended (196 / 2,283) instead of by all appointments. With a clinician selected it also disagrees with that person's own row: Ravi Menon shows 13.9% and 12.2%, Ines Carvalho 4.9% and 4.7%.
- Fix (line 322): use `pct(all.r)`, the rate already calculated for every other figure.

**4. No-show rate, heading: it says "last 12 months" but covers 12 weeks.**
- Wrong: the sentence below gives the range as 28 Sept to 19 Dec, and the data only goes back 12 weeks.
- Fix (line 180): "No-show rate, last 12 weeks".

## Severity 3: major

**5. Average wait, after changing the filter: the previous clinician's name stays.**
- Wrong: choose Kate Brannigan, then Everyone. The sentence still reads "over the last 12 weeks with Kate Brannigan" beside the whole clinic's figures.
- Fix (line 294): reset it each time: `withName = c ? ' with ' + c.name : ''`.

**6. No-shows by weekday: the bars do not start at zero.**
- Wrong: Monday (11.6%) is 2.8 times Tuesday (4.2%), but its bar is drawn 8 times as long. The clinician bars beside it do start at zero, so the same 7.9% average line sits in a different place in each chart. The weekday starting point also changes with each clinician chosen.
- Fix (line 329): drop the third argument so both charts start at zero on the same scale.

**7. Average wait chart: every value label is printed on top of its point.**
- Wrong: all 12 labels overlap their markers and the line. The decimal points are hidden, and the bold "8.5", the most important value, is the hardest to read.
- Fix (line 355): raise the labels from 2 px to about 12 px above the point, and a little more for the larger last point.

**8. Next 12 appointments on phones: the page scrolls sideways and text is cut off.**
- Wrong: at 320, 360, 390 and 430 px wide, the page is 442 px wide. At 390 px "(waited 11 days)" runs off the screen. This fails WCAG 1.4.10 (reflow).
- Fix (line 144): change `minmax(340px,1fr)` to `minmax(0,1fr)`, and allow the waited note to wrap (line 118).

**9. "Show figures for" menu: no visible keyboard focus.**
- Wrong: tabbing to the page's only control changes nothing on screen. This fails WCAG 2.4.7.
- Fix (line 43): delete the rule that removes the outline. The page's own 3 px focus ring then applies.

**10. "Show figures for" menu: the label is not connected to it.**
- Wrong: the label points to `clinician`, but the menu's id is `who`. A screen reader announces an unnamed menu, and clicking the label does nothing. This fails WCAG 1.3.1 and 4.1.2.
- Fix (line 161): `for="who"`.

**11. Next 12 appointments: the filter does not apply, and nothing says so.**
- Wrong: with Ines Carvalho selected, the table still lists all clinicians and still says "5 of 12 have not replied". Every other panel responds to the menu.
- Fix (line 337): filter with `mine` instead of `ALL`, and say "with Ines Carvalho" in the note. If the table is meant to stay clinic-wide, title it "Next 12 appointments, all clinicians".

## Severity 2: clear flaws

**12. Whole page at the owner's 2560 px width: the header and footer do not line up with the panels.**
- Wrong: the panels stretch to 36 px from the window edge, while the clinic name and footer start at 676 px. The menu floats 640 px in from the right edge of the panels. The same happens at 1920 px (356 against 36). In the table, the stretched columns leave gaps of several hundred pixels.
- Fix (lines 126 to 128): remove the rule that lifts the width limit above 1700 px. If a wider layout is wanted, raise the limit on `.wrap` (for example to 1600 px) so header, panels and footer move together.

**13. No-show panel: it sits too close to the row above.**
- Wrong: the gap is 6 px; the gap between every other pair of panels is 18 px.
- Fix (line 48): delete the `margin-top:-12px` rule.

**14. Next 12 appointments panel: its contents start on a different left edge.**
- Wrong: its side padding is 12 px against 26 px in the other panels, so its heading and table sit 14 px to the left of everything above. On phones it is 12 px against 18 px.
- Fix (line 49): delete the `.panel:last-child` padding rule.

**15. Average wait, heading: smaller and lighter than the other three.**
- Wrong: 15.2 px at weight 600, against 17.9 px at weight 700. It also puts the big figure 4 px higher than its neighbour's.
- Fix (line 76): delete the `#h-wait` rule.

**16. Next 12 appointments, "Reminder reply" heading: not above its column.**
- Wrong: the heading is aligned right and the entries left. The heading starts 183 px to the right of its entries at 1440 px, and over 500 px at 2560 px.
- Fix (line 113): delete the right-align rule.

**17. Next 12 appointments: a system code is shown to users.**
- Wrong: "NO_REPLY", in capitals with an underscore, sits beside the normal word "Confirmed".
- Fix (line 345): "No reply".

**18. Average wait, note: spelling mistake.**
- Wrong: "first appoinments".
- Fix (line 317): "first appointments".

**19. No-shows, counts under each percentage: too faint.**
- Wrong: "56 of 482" and the other ten counts have a contrast of 2.42:1; WCAG 1.4.3 requires 4.5:1. These counts show how far each percentage can be trusted.
- Fix (line 100): use `var(--muted)`, which gives 6.37:1.

**20. No-shows on phones: names are cut off.**
- Wrong: at 390 px the rows read "Ravi Me…", "Tom W…", "Kate Br…", "Amara …", "Ines Ca…" and "Wednes…". All five clinicians are cut, with no way to see the full name.
- Fix (lines 138 to 140): on phones, put the name on its own line above the bar and give the bar the full width.

**21. No-shows by weekday, clinician selected: days off are shown as a perfect score.**
- Wrong: Ines Carvalho does not work Mondays or Fridays, yet they read "0.0%, 0 of 0", while the note says Tuesdays, at 2.6%, are missed least. Zero and "no data" look the same.
- Fix (line 327): when there were no appointments, show "Day off" with no percentage and no average line.

**22. No-shows by clinician, clinician selected: the best result is coloured as the worst.**
- Wrong: strong pink marks the highest rate, but it is also used for whoever is selected. Ines Carvalho has the lowest rate of the five and is drawn in the warning colour.
- Fix (line 330): mark the selected person with the bold name and a dark neutral bar. Keep strong pink for the highest rate only.

**23. Forced colours (Windows contrast themes) and printing: all bars disappear.**
- Wrong: the weekly bars, both no-show charts and the key swatches are drawn as background colours, which both modes remove. Only floating numbers and dashed lines remain. The print also leaves the no-show heading alone at the foot of page 1.
- Fix: for contrast themes, give the bars system colours and a border under `@media (forced-colors: active)`. For print, add `print-color-adjust: exact`, `break-inside: avoid` on panels, and hide the menu.

**24. Page left open: the time and figures never update.**
- Wrong: opened at 9:20 and left for three hours, the page still said 9:20 and still listed the 10:00 appointments as next. A clinic dashboard is likely to stay open all day.
- Fix (lines 209 and 358): recalculate every minute and when the tab becomes visible again. Label the time "Updated 9:20".

## Severity 1: polish

**25. "Show figures for" menu: the arrow touches the edge.**
- Wrong: it sits 1 px from the right border.
- Fix (line 41): `right 14px center`, matching the left padding.

**26. Next 12 appointments: "Provider" is a second name for the same people.**
- Wrong: the rest of the page says "clinician".
- Fix (line 192): "Clinician".

**27. "Show figures for" menu: "Everyone" is ambiguous.**
- Wrong: it could mean patients or staff.
- Fix (line 360): "All clinicians".

**28. Appointments this week: a visit in progress is counted as attended.**
- Wrong: at 9:20, all three 9:15 appointments were already counted as attended. Anything that has started is either attended or missed.
- Fix (line 267): count a visit when it is checked in or finished. Until then, keep it in "to come" or add "in progress".

**29. Average wait chart: it does not redraw when the window changes size.**
- Wrong: going from 1440 to 700 px leaves the chart at 477 px in a 606 px space, off centre from its panel edges. Going from phone to desktop leaves it at 322 px in 477 px, with half its labels missing. Rotating a tablet or printing has the same effect.
- Fix (line 349): redraw with a `ResizeObserver` on `#line`.

**30. "Show figures for" menu: the choice is lost on reload and cannot be shared.**
- Wrong: reloading returns to Everyone, and the address never changes.
- Fix (line 361): keep the choice in the address, for example `?clinician=ravi-menon`, and read it on load.

**31. "Show figures for" menu: screen readers are not told that the figures changed.**
- Wrong: the whole page changes silently.
- Fix (line 361): announce one short message in a polite live region, such as "Showing figures for Ravi Menon" (WCAG 4.1.3).

**32. Next 12 appointments: "missed last visit" is in the wrong column.**
- Wrong: it is a fact about the patient, but it is joined to the reminder reply, giving "Confirmed, missed last visit".
- Fix (line 345): put it beside the patient's name as a small note.

**33. Next 12 appointments: "waited 11 days" is in the wrong tense.**
- Wrong: the visit has not happened yet.
- Fix (line 345): "booked 11 days ahead", if the figure runs from booking to the visit, as the note in the wait panel says.

**34. Appointments this week: the holiday sentence is loose.**
- Wrong: "closed Friday and Saturday for the holiday" does not name it. In the week of 28 December it merges two holidays: "closed Monday and Friday for the holiday".
- Fix (line 302): "Closed Friday 25 and Saturday 26 December (bank holidays)".

**35. Appointments this week: missed visits per day have no visible number.**
- Wrong: the split for each day is available to screen readers only. Everyone else sees a thin pink strip and has to guess. The pale "to come" bars are also faint against white (1.61:1).
- Fix (line 309): print the missed count beside the strip when it is above zero, and darken `--next` to at least 3:1.

**36. Average wait: the headline is not the current wait.**
- Wrong: 10.3 days is the 12-week average. The last four weeks average 9.1 and the latest week is 8.5, which is nearer to what a new patient would face.
- Fix (lines 315 and 316): lead with the last four weeks, and give the first four weeks as the comparison.

**37. Long patient names push the table out of its panel.**
- Wrong: a 105-character name with no spaces moved the last column about 60 px past the panel edge at 1366 px. This is an extreme case.
- Fix (line 115): `overflow-wrap: anywhere` on the patient and appointment cells.

**38. Before real bookings are connected: the page is not safe or complete for live data.** (From the code.)
- Wrong: patient names are inserted as raw HTML (line 345), so a name containing markup would run as code. The full appointment list, with names and conditions, is exposed as `window.__appointments` (line 363). There is no loading, error or empty state; with scripts off, the panels are blank. With invented data this is minor; **with real patients it becomes severity 4**.
- Fix: insert names as text, remove the global, and add "Loading appointments", "Couldn't load appointments. Try again." and "No appointments booked" states.

## Questions for the owner

These are choices, not faults, so they are not in the count.

- **Should the appointments table come first?** It starts 1,137 px down, so only its first lines show at 2560x1300 and none of it on a laptop. Recommendation: move it up if reception uses this page, leave it if it is for managers.
- **Should "No reply" rows lead somewhere?** The page shows who has not replied but offers no way to act. Recommendation: make the patient's name a link to their record once one exists.
- **Is a dark theme wanted?** The page is light only, even when the system is set to dark. Recommendation: leave it until the findings above are fixed.
- **Will the screen be visible to patients?** It shows full names with conditions. Recommendation: use initials on any shared display.

## What already works, and should be kept

- One quiet palette with pink kept for missed visits, one clear typeface, and no decoration.
- The average wait chart starts at zero.
- Closed days and days off are labelled in the weekly chart. The bank holidays I tried (Christmas, New Year, Good Friday, early May) came out correctly, as did the Sunday switch to the week ahead.
- The table keeps its structure for screen readers, and the charts have text equivalents.
- The footer says plainly that the data is invented.

## Scores

One reviewer's judgement on the skill's 0 to 4 scale. The most serious open finding caps each score.

| Dimension | Score | Held down by |
|---|---|---|
| Look | 1 | 7, 8, then 12 to 16 |
| Words | 0 | 2, 4 |
| Placement | 1 | 11 |
| Interaction | 1 | 5, 9, 11 |
| Access | 1 | 8, 9, 10, 19 |
| States | 1 | 5, 8, then 21, 23, 24 |
| Figures | 0 | 1, 2, 3, 4, 6 |

## What was checked

- **Sizes:** 2560x1300, 1920x1080, 1440x900, 1366x700, 820x1180, 390x844 and 320x640, each captured to the end of the page. Widths of 360, 430, 500 and 680 px were checked for sideways scrolling only.
- **States:** all five clinicians and back to Everyone; reload; resizing in both directions; keyboard; doubled text size; forced colours; system dark setting; print to A4; scripts off; long names; three hours left open.
- **Dates:** eight other dates and times, including a Sunday, before opening, mid-morning, Christmas, New Year, Easter and the May bank holiday.
- **Figures:** the no-show rate and the wait trend were recalculated from the page's own appointment list.
- **Scans:** the skill's layout and contrast scans. No console errors or failed requests appeared.

**Not checked:** a real screen reader (names and roles were read from the browser's accessibility tree), Safari, Firefox or real phones (Chrome only), an axe-core scan (not installed), the skill's hover scan (the page has no buttons or links), and a second reviewer. Named production apps were not opened for comparison. This is not a full accessibility audit.
