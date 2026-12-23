# The production pass rubric, draft (production-pass 1.5.0)

A rubric for scoring each surface of a web app, and the app as a whole, on how close it is to the
standard of a shipped production app. The production pass scores with it; the scores go in the
ledger (ledger.md) and the grade goes in the end-of-pass report.

**Status: draft.** It is assembled from established instruments (section 2), but no study has
measured its own reliability (do two reviewers give the same scores?) or validity (do higher
scores mean fewer user problems?). Read every score as one reviewer's structured judgement with
the evidence attached, not as a measurement. Section 8 says what it would take to change that.

## Contents

1. What it measures, and what it is not for
2. What it is built from
3. Rules for using it
4. The dimensions and their anchored levels
5. Evidence a score must cite
6. Combining scores: surface and app
7. Re-scoring after fixes
8. Limits, and what would make it stronger
9. Sources

## 1. What it measures, and what it is not for

**Measures:** for each surface (page, panel, dialog, overlay), seven dimensions, each 0 to 4:
Look, Words, Placement, Interaction, Access, States, and Figures where the surface shows them.
They match the ledger's columns.

**For:** telling the app's owner where the app stands, which surfaces and dimensions are
weakest, and whether a pass moved them.

**Not for:** comparing different apps, certifying accessibility (WCAG conformance needs its own
full audit), predicting adoption, or grading the people who built it.

## 2. What it is built from

| Instrument | What it gives the rubric |
|---|---|
| Nielsen's 10 usability heuristics (1994; current text at NN/g) | What each dimension checks; the mapping is in section 4 |
| Nielsen's severity scale for usability problems, 0 to 4 (cosmetic to catastrophe), rated on frequency, impact and persistence | How serious each finding is, and the cap a finding puts on its dimension's score (rule 3) |
| WCAG 2.2, level AA | The Access dimension: pass or fail per success criterion |
| ISO 9241-110:2020 interaction principles: suitability for the user's tasks, self-descriptiveness, conformity with user expectations, learnability, controllability, use error robustness, user engagement | A second check that the dimensions cover interaction quality as the standard defines it |
| Platform and design-system conformance (Material 3, Apple HIG, Fluent 2) | "Conformity with user expectations" made concrete: app-standards.md |
| Nielsen and Landauer (1993); Hertzum and Jacobsen (2001) | The limits of one reviewer (section 8) |

## 3. Rules for using it

Each rule is one line; the reason follows.

1. **Score after looking, with evidence; never from the code alone.**
   Why: heuristic evaluation is an inspection of the interface as used (Nielsen); a score with no
   capture or measurement behind it cannot be checked (section 5).
2. **Rate every finding's severity 0 to 4 before scoring the dimension.**
   Why: Nielsen's scale separates how bad a problem is from how many there are; frequency, impact
   and persistence decide it.
3. **Open findings cap the dimension.** A severity-4 finding caps it at 0; a severity-3 finding at 1;
   three or more at severity 2 cap it at 2; one or two at severity 2, or any at severity 1, cap it
   at 3. Only a dimension with no open finding above severity 0 can score 4. (Until 1.4.0 a single
   severity-2 finding capped it at 2. On a very well made public service that graded 0 of 3 pages at
   production standard, the same band as an unfinished site, so the grade told nothing apart.)
   Why: one catastrophe makes a surface unusable whatever else is good; averaging would hide it.
4. **Any WCAG 2.2 AA failure caps Access at 2.**
   Why: conformance is pass or fail per criterion; a surface that fails one does not conform.
5. **Report the parts, never only one number.** Every grade is shown with its profile and its
   weakest dimension named.
   Why: a single composite hides what drives it and invites false precision (OECD and JRC
   handbook on composite indicators).
6. **Say it is one reviewer's score**, and how many reviewers there were.
   Why: one evaluator finds only part of the problems and rates severity unreliably (section 8).
7. **Score the surface as it is now**, after this pass's fixes, and keep the earlier score in the
   ledger for comparison.

## 4. The dimensions and their anchored levels

Each dimension lists the heuristics and principles it draws on, then what each level looks like.
A level holds only if everything in it is true.

### Look (L)
Draws on: heuristic 8 (aesthetic and minimalist design), heuristic 4 (consistency and
standards); ISO user engagement. Checks: the look words in method.md, ai-tells.md, lessons.md.
- **0** Broken layout: overlapping or clipped content, unreadable text, a panel drawn over
  another.
- **1** Works but looks unfinished: mismatched sizes and spacing throughout, several AI tells
  (emoji icons, cards in cards, gradients), hollow controls.
- **2** Mostly even, with visible problems: one cramped list, a misaligned column, one hollow
  button, a stray tell.
- **3** Production standard: even, aligned, roomy, no AI tells; minor items written down (a 2 px
  misalignment, one radius off the scale).
- **4** Nothing to fix in either theme at any size checked.

### Words (W)
Draws on: heuristic 2 (match between system and the real world), heuristic 4, heuristic 6
(recognition rather than recall); ISO self-descriptiveness, conformity with user expectations.
Checks: wording.md, app-standards.md section 1.
- **0** Text that misleads: a button that does something other than its label, an error that
  blames the wrong cause.
- **1** Many coined or internal terms; users must ask what labels mean; fragments that do not
  parse.
- **2** Mostly plain, with a few failures of the newcomer test, a term used two ways, or a
  repeated explanation.
- **3** Standard names, sentence case, one name per thing, nothing said twice; minor items (one
  wordy hint).
- **4** Every string passes the newcomer and cold-read tests.

### Placement (P)
Draws on: heuristic 6, heuristic 4, heuristic 7 (flexibility and efficiency of use); ISO
suitability for the user's tasks, conformity with user expectations. Checks: app-standards.md
section 3 (inventory, tree test, walk-through).
- **0** A core task cannot be found from the navigation.
- **1** Several controls in the wrong kind of place (preferences in a view menu, actions far from
  their object); two routes to the same thing.
- **2** One or two misplaced controls; a vague menu label ("More", "Tools") hiding something
  users need.
- **3** Everything where a newcomer looks first in the walk-through; minor items (a rarely used
  control one level deeper than ideal).
- **4** A tree test or walk-through finds every task on the first try.

### Interaction (I)
Draws on: heuristic 1 (visibility of system status), heuristic 3 (user control and freedom),
heuristic 7; ISO controllability. Checks: method.md, "Interactions", lessons.md.
- **0** An interaction that loses work, traps the user, or does nothing.
- **1** Glitches users notice in normal use: a drag that flip-flops, a menu that flickers, no
  feedback after an action.
- **2** Works, with rough edges: a jump on hover, focus not returned after a dialog, no undo
  where one is expected.
- **3** Clean by pointer and keyboard; every drag has a single-press alternative; minor items.
- **4** Nothing to fix after trying every interaction on the surface.

### Access (A)
Draws on: WCAG 2.2 AA. Checks: contrast-scan.js in each theme, keyboard pass, targets, reduced
motion, status messages.
- **0** A task cannot be done by keyboard, or text is unreadable (well below 3:1).
- **1** Several AA failures: contrast, missing focus, unlabeled controls.
- **2** One or two AA failures (rule 4 caps any failure here).
- **3** No AA failure found by the scan and the keyboard pass; minor items (a focus ring that is
  hard to see in one theme but passes).
- **4** No AA failure, and the checks the scan cannot do (focus order, screen-reader names,
  reflow, zoom) were done by hand.

### States (S)
Draws on: heuristic 1, heuristic 5 (error prevention), heuristic 9 (help users recognise,
diagnose and recover from errors), heuristic 10 (help and documentation); ISO use error
robustness, learnability. Checks: app-standards.md section 5.
- **0** A state crashes or blanks the surface (an empty list throws, an error shows nothing).
- **1** Several states missing: no empty state, raw errors, a layout that breaks on long text.
- **2** One or two weak states: an empty state that does not say what fills it, an error with no
  next step.
- **3** Empty, first run, loading, error, long content and zoom all handled; minor items.
- **4** All states checked in both themes, including offline and unsaved work.

### Figures (F), on surfaces that show figures
Draws on: heuristic 2, heuristic 10; ISO self-descriptiveness. Checks: data-display.md.
- **0** A figure that is wrong, or presented as fact when it is not.
- **1** Bare verdicts and unlabelled numbers; no counts; decorative charts.
- **2** Labelled, but missing ranges or counts, or significance shown by red and green.
- **3** Every figure named, ranged, counted and explained; minor items.
- **4** As 3, and a newcomer can say what each figure means without help.

## 5. Evidence a score must cite

Each score in the ledger cites, in a few words:
- **captures**: the screenshot names, with theme and window size;
- **measurements** where the dimension has them: contrast ratios from the scan, widths and gaps
  in px, target sizes, Core Web Vitals;
- **the findings** that capped it, with their severity (rule 3);
- **what was tried by hand** for Interaction, Access and States.

A score without evidence is recorded as "not scored", not guessed.

## 6. Combining scores: surface and app

**A surface's grade** is its profile with the weakest dimension named, then the lowest score:

```
Settings: L3 W3 P2 I3 A3 S3 (weakest: Placement) -> 2
```

The lowest score, not the mean, because a surface is only as usable as its weakest part (rule 3
applied across dimensions). A surface is at **production standard** when every dimension is 3
or 4.

**The app's grade** is a table and two lines, never one number:

```
| Dimension | Median across surfaces | Surfaces below 3 |
|---|---|---|
| Look | 3 | 2 (Reports, Billing) |
| Words | 3 | 1 (Team) |
| ...  |   |   |

At production standard: 14 of 20 surfaces (70%). Never scored: 3 (Export dialog, ...).
Weakest dimension across the app: Placement (median 2). One reviewer.
```

If the owner wants a single word for the app's shape, use the share at production standard with
a band, always beside the table: **production standard** (every surface at 3 or 4),
**nearly there** (75% or more), **in progress** (40% to 74%), **early** (under 40%). These bands
are a convention of this rubric, not a finding.

**Beside every grade, print the count of open findings by severity** ("2, with 0 / 1 / 3 / 4 at
severity 4 / 3 / 2 / 1"). The caps in rule 3 keep a grade honest but hide progress: in a blind test two
versions of one page both graded 2, though the newer was better on every dimension that could be
scored. The count shows what the cap hides.

## 7. Re-scoring after fixes

1. Recapture the surface at the same sizes and themes as the first score.
2. Close each fixed finding only with new evidence (a new capture or measurement).
3. Re-score every dimension the fix touched; a fix for one dimension can lower another (a
   dark-mode fix that breaks light mode).
4. Keep both scores in the ledger with their dates: "P 1 -> 3 (2026-03-02)".
5. When comparing two versions, also give each dimension a verdict (better, the same, worse) with
   its reason, from a reader who has not been told which is newer.
6. A score rises only when the finding that capped it is closed; it never rises because other
   things improved around it.

## 8. Limits, and what would make it stronger

- **One reviewer finds only part of the problems.** In Nielsen and Landauer's model, problems
  found grow as N(1 − (1 − L)^n), with L about 31% for a single evaluator or test user on
  average across their projects; NN/g recommends three to five independent evaluators for a
  heuristic evaluation.
- **Reviewers disagree.** Across eleven studies, evaluators using the same method on the same
  interface found noticeably different problems; pairwise agreement ranged from about 5% to 65%
  (Hertzum and Jacobsen 2001, "the evaluator effect").
- **Severity from one evaluator is unreliable**; Nielsen recommends the mean of about three
  evaluators' ratings.
- **An inspection is not a user test.** Heuristic scores predict some problems real users meet
  and miss others; watching five users try the core tasks finds problems no inspection does.
- **An AI reviewer is still one reviewer**, with its own blind spots, and the same model re-run
  is not an independent second evaluator. A fresh agent given only the captures and this rubric,
  never the first reader's findings, is still worth running: it reduces anchoring, and where the
  two disagree is where to look again. Report it as a second reading, not a second evaluator.

To strengthen a score: have two or three people (or different reviewers) score the same
surfaces independently and compare; run a short user test of the core tasks; and, to validate
the rubric itself, check whether surfaces it scores higher produce fewer problems in user tests.

## 9. Sources

- Jakob Nielsen, "10 Usability Heuristics for User Interface Design" (1994, updated),
  https://www.nngroup.com/articles/ten-usability-heuristics/
- Jakob Nielsen, "Severity Ratings for Usability Problems",
  https://www.nngroup.com/articles/how-to-rate-the-severity-of-usability-problems/
- NN/g, "Heuristic Evaluations: How to Conduct",
  https://www.nngroup.com/articles/how-to-conduct-a-heuristic-evaluation/
- Jakob Nielsen and Thomas K. Landauer, "A mathematical model of the finding of usability
  problems", Proceedings of INTERCHI '93, 206 to 213; summarised in NN/g, "Why You Only Need to
  Test with 5 Users", https://www.nngroup.com/articles/why-you-only-need-to-test-with-5-users/
- Morten Hertzum and Niels Ebbe Jacobsen, "The Evaluator Effect: A Chilling Fact About Usability
  Evaluation Methods", International Journal of Human-Computer Interaction 13(4), 2001, 421 to
  443, https://doi.org/10.1207/S15327590IJHC1304_05
- ISO 9241-110:2020, "Ergonomics of human-system interaction, Part 110: Interaction
  principles", https://www.iso.org/standard/75258.html (principle names as listed in the 2020
  edition; the full text is paid)
- WCAG 2.2, https://www.w3.org/TR/WCAG22/
- OECD and European Commission JRC, *Handbook on Constructing Composite Indicators* (2008).
- The structure (status, rules with reasons, limits stated plainly) follows the model of a
  published idea-grading rubric draft; the 0 to 4 per-dimension scale also appears in the
  Impeccable family's audit skill.
