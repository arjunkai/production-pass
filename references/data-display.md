# Showing figures credibly

Load this for any page that shows numbers about something: scores, rates, comparisons,
rankings, trends, statistics. A figure is credible when a user can tell what it is, how sure it
is, what it rests on and how it was worked out, without leaving the page. A verdict word with no
figure behind it ("Good", "About the same", "Trending up") reads as bare, and users cannot tell
whether to trust it.

## Contents

1. A worked case
2. The rules
3. Significance and strength
4. Tables and small charts
5. Checklist for a figure
6. Sources

## 1. A worked case

A column on a people page read "About the same" for each person, against the others who graded
the same work. It read as bare: nothing said what was compared or how sure the verdict was. The
fixed cell shows, in this order:

- the verdict word, in full ink only when the figure backs it;
- the figure itself (the mean difference), with its unit;
- its 90% range;
- Pearson's r with a word for its strength ("r = 0.42, moderate");
- the count it rests on ("from 18 grades");
- and, folded under the table, "How these figures are worked out", one plain line per figure
  with its formula.

The cell got longer, and the page became one users could believe and check.

## 2. The rules

1. **Put the number behind every verdict word.** "About the same (+0.1, range -0.3 to +0.5)",
   not "About the same". The word is the reading aid; the figure is the claim. [Tufte;
   Analysis Function: give the estimate with its range]
2. **Label every figure and its unit, with the field's own name.** A number with no name or unit
   is not a figure. Put the unit in the column header when it is the same for the whole column
   ("Time (ms)"), otherwise beside the number. Name each measure the way the field names it,
   never with a coined phrase: a header "Same order (r)" made the app's owner ask what it meant;
   reviewers are described by "Agreement (r)" and "Leniency". A label a first-time user would
   have to ask about has failed (wording.md, newcomer test). Every header that names a measure
   also has a tooltip, on hover and keyboard focus, saying in one sentence what it measures and
   its range ("How closely this reviewer's order matches the others', from -1 to 1"). The
   folded "How is this calculated?" note gives the formula; the tooltip gives the meaning.
   [Tufte: clear, detailed, thorough labelling; WCAG 1.4.13 for the tooltip's behaviour]
3. **Show the uncertainty.** A range beside the central figure, in words or a light bar, and the
   word "estimate" where it applies. Users read a bare figure as exact, and they decide better
   when the uncertainty is shown. [Analysis Function; Kay et al. 2016; Hullman 2020]
4. **Show what it rests on, and hold back what rests on too little.** Give the count ("from 18
   grades"). Below a minimum count set in advance, show "Not enough data yet (3 of 10)" instead
   of the figure. [Analysis Function: small-sample estimates flagged as unreliable]
5. **Say how it is calculated, where it is shown.** A folded "How is this calculated?" next to
   the table, one plain line per figure with its formula and the minimum count. Stripe's
   analytics documentation states each dashboard metric's formula with a worked example. Put
   caveats beside the figure they apply to, not on a separate help page. [Analysis Function:
   caveats beside the points they relate to; Stripe docs]
6. **Make significance visible by weight and words, not by red and green.** A result the data
   backs is in full ink and named ("Higher than the others"); one it does not back is in quieter
   ink and says so ("About the same: within the range"). Red and green for good and bad adds a
   judgement the figure may not support and fails many colour-blind users. [NN/g preattentive
   attributes; WCAG 1.4.1; Analysis Function wording for "not statistically significant"]
   **A setting or a filter that changes which data a page counts says so on that page.** (Case: a history seemed to have been deleted.)
7. **No unlabelled mini charts.** A dot, bar or sparkline in a cell with no scale, no ends and no
   number is decoration that looks like data. A single value in a cell reads better as text; use
   a small chart only for a series or a comparison, and label its ends or reference line. [Few,
   Show Me the Numbers: tables for looking up individual values]
8. **One statistic per column.** Do not mix a mean, a count and a verdict in one column, or
   change what a column means between rows.
9. **Numbers tabular and right-aligned, text left-aligned.** Tabular figures
   (`font-variant-numeric: tabular-nums`), the same number of decimals down a column, and the
   header aligned with its data. [Few; European Data Portal table guide]
10. **No overall score that hides its parts.** A single composite invites false precision and
    hides what drives it; show the parts, or the composite only beside its parts with the
    weights stated. [OECD and JRC, Handbook on Constructing Composite Indicators]
11. **Order by meaning.** Columns by importance to the task, rows by the figure users compare
    on, or by name when no order means anything. [NN/g data tables]
12. **As many digits as the figure supports.** Percentages in whole numbers between 10% and
    90%; one decimal under 10%, and over 90% only when what is left matters; an interval one
    digit less precise than its figure, if anything. A share from a small count ("1 of 2")
    carries its range beside the count (for a proportion, Wilson's interval), never a bare
    "50.0%". Round on screen and in text meant for people only: files meant for other software
    keep their precision. Where the project's methods name a rule, theirs wins. [Cole 2015;
    Wilson 1927; Brown, Cai and DasGupta 2001]
13. **Missing is not zero.** A true zero, a value not available, one still coming and one out of
    date each look different: a zero is "0"; not available is a word or a symbol the table's
    key explains ("[x]", never "NA", which can mean several things); a figure still loading
    says so; an old one says its age. A figure that rounds to zero but is not zero is marked.
    After a filter, totals and rates are worked out again from the filtered counts and then
    rounded, so the parts shown add up to the total shown. [Analysis Function, "Using symbols
    and shorthand"; taste-skill, operations]

## 3. Significance and strength

- **Ranges.** State the level ("90% range") once, in the header or the explanation. When the
  range includes no difference, the verdict is "about the same", drawn in quieter ink.
- **Correlation.** Give Pearson's r (or the measure used) with a word for its strength. Cohen's
  conventional bands for r are 0.1 small, 0.3 medium, 0.5 large; in an interface "weak",
  "moderate" and "strong" are plainer. Cohen meant them as defaults where a field has no better
  benchmark: use the field's own where it exists. [Cohen 1988]
- **Counts.** A figure on 3 items and one on 300 must not look the same.
- **Words.** "Higher", "lower", "about the same", "not enough data yet". Avoid "significant"
  alone (users read it as "large"); if used, say "statistically significant" and explain it in
  the folded note. [Analysis Function]
- **Practice or test data and real data are never mixed** in one figure; show them apart.

## 4. Tables and small charts

- A table is for looking up and comparing exact values; a chart is for shape (trend,
  distribution, outliers). Pick by the task. [Few; NN/g data tables]
- Every chart has a title that says what it shows, labelled axes or ends, units, and the count
  it rests on. Label series directly, or put the legend next to what it labels.
- A chart in a cell has its scale fixed across rows, so rows compare, and a number beside it.
- Dots on a strip need a scale with labelled ends and a reference (zero, the group's mean);
  without them, users cannot say what a dot's position means.
- Highlight one thing per view at most; highlighting everything highlights nothing. [NN/g
  preattentive attributes]

## 5. Checklist for a figure

```
- [ ] Named with the field's own term (passes the newcomer test), with its unit
- [ ] Header tooltip: what it measures, in one sentence
- [ ] Verdict word backed by the figure next to it
- [ ] Range shown, level stated
- [ ] Count shown; hidden below the minimum, with "Not enough data yet (n of m)"
- [ ] "How is this calculated?" one click away, one plain line per figure
- [ ] Significance by weight and words, not by red and green
- [ ] No unlabelled mini chart; one statistic per column
- [ ] Tabular, right-aligned numbers with consistent decimals
- [ ] Digits the figure supports; a share's range beside its count
- [ ] Zero, not available, pending and stale each look different; totals hold after filtering
- [ ] No composite score without its parts
- [ ] Quieter ink still at least 4.5:1
```

"Quieter ink" means a secondary text colour that still passes contrast, not a faint grey.

## 6. Sources

- Edward Tufte, *The Visual Display of Quantitative Information* (2nd ed., Graphics Press,
  2001): graphical integrity, labelling.
- Stephen Few, *Show Me the Numbers* (2nd ed., Analytics Press, 2012): tables or graphs, table
  design, number alignment.
- Government Analysis Function (UK), "Communicating quality, uncertainty and change",
  https://analysisfunction.civilservice.gov.uk/policy-store/communicating-quality-uncertainty-and-change/
- Matthew Kay, Tara Kola, Jessica Hullman, Sean Munson, "When(ish) is My Bus? User-centered
  Visualizations of Uncertainty in Everyday, Mobile Predictive Systems", CHI 2016,
  https://doi.org/10.1145/2858036.2858558
- Jessica Hullman, "Why Authors Don't Visualize Uncertainty", IEEE TVCG 26(1), 2020,
  https://doi.org/10.1109/TVCG.2019.2934287
- T. J. Cole, "Too many digits: the presentation of numerical data", Arch Dis Child 100(7),
  608-609, 2015, https://doi.org/10.1136/archdischild-2014-307149 (Table 1, rounding rules;
  "recommendations not requirements").
- E. B. Wilson, "Probable inference, the law of succession, and statistical inference", J Am
  Stat Assoc 22, 209-212, 1927, https://doi.org/10.1080/01621459.1927.10502953
- L. D. Brown, T. T. Cai, A. DasGupta, "Interval estimation for a binomial proportion", Stat Sci
  16(2), 101-133, 2001, https://doi.org/10.1214/ss/1009213286 (Wilson's interval for small n).
- Government Analysis Function (UK), "Using symbols and shorthand",
  https://analysisfunction.civilservice.gov.uk/policy-store/symbols-in-tables-definitions-and-help/
- Leonxlnx/taste-skill (MIT), its operations subskill, https://github.com/Leonxlnx/taste-skill
- Jacob Cohen, *Statistical Power Analysis for the Behavioral Sciences* (2nd ed., Erlbaum, 1988).
- OECD and European Commission JRC, *Handbook on Constructing Composite Indicators: Methodology
  and User Guide* (OECD, 2008).
- Nielsen Norman Group, "Data Tables: Four Major User Tasks",
  https://www.nngroup.com/articles/data-tables/, and "Dashboards: Making Charts and Graphs
  Easier to Understand", https://www.nngroup.com/articles/dashboards-preattentive/
- European Data Portal, data visualisation guide, table design,
  https://data.europa.eu/apps/data-visualisation-guide/table-design-scannability
- Stripe, Billing analytics (metric definitions with worked examples),
  https://docs.stripe.com/billing/subscriptions/analytics
- WCAG 2.2, 1.4.1 Use of Color, https://www.w3.org/TR/WCAG22/
