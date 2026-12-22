# The coverage ledger

The ledger is how the user always knows what has been done for every part of their app: which
surfaces have been looked at, read and tested, how they scored, what backs each feature, what the
app's owner said to keep, and what is left. It lives in the repository (for example
`docs/passes.md`, with features in `docs/feature-evidence.md` if the list is long) and is
updated as the pass goes, not at the end.

Every pass starts by reading it (or creating it) and ends by reporting from it. A surface with
no row has not been checked, whatever was fixed on it.

## Contents

1. Surfaces
2. Scores
3. Features and their backing
4. Said good
5. Pass records
6. The end-of-pass report

## 1. Surfaces

Every page, panel, sheet, dialog, menu and overlay gets one row, including the ones that only
appear in a state (first run, an error page, a ceremony, a settings sub-page). List them from
the router, the navigation and a walk through the app; a surface found later is added the
moment it is found.

```markdown
| Surface | Files | Last look pass | Last wording pass | Last interaction test | Score (L W P I A S) | Open | State |
|---|---|---|---|---|---|---|---|
| Settings | pages/Settings.tsx | 2026-03-02, light and dark, 1280x800 and 1366x700 | 2026-03-02 | 2026-03-02, pointer and keyboard | 3 3 2 3 3 3 | Theme buried under "Display" | in progress |
| Export dialog | components/Export.tsx | none | none | none | | never checked | to do |
```

- **Last look pass**: the date, the themes and the window sizes actually captured.
- **Last wording pass**: the date every string on the surface was read (wording.md).
- **Last interaction test**: the date, and how (pointer, keyboard, touch); what was dragged,
  resized, opened.
- **Open**: findings not yet fixed, each in a few words.
- **State**: `to do`, `in progress`, `done`, `owner's call` (waiting on a taste decision), or
  `blocked` (needs a decision outside the interface).

A surface is **done** only when all three passes are dated after its last change, every score is
3 or 4, and nothing is open except owner's calls. A change to a done surface sets it back to
`in progress` until it is looked at again.

## 2. Scores

Score each surface with [rubric.md](rubric.md): 0 to 4 on Look, Words, Placement, Interaction,
Access and States (L W P I A S), plus Figures (F) on surfaces that show figures. The rubric gives
the anchored levels, the cap each open finding puts on its dimension, the evidence each score
cites, and how scores combine. In the surfaces table, write the scores in that order, with the
earlier score kept beside a changed one ("P 1 -> 3"). A score with no evidence is "not scored".

## 3. Features and their backing

List each feature or design rule once: the controls, behaviours and displays a user meets, and
the rules behind them (a default, a limit, a formula). For each, record what backs it and how
strong that is.

```markdown
| # | Feature | Where it lives | What backs it | Evidence | Backing matters? | Verdict |
|---|---|---|---|---|---|---|
| F1 | Undo instead of a confirmation for deleting a row | List page | NN/g, "Confirmation Dialogs Can Prevent User Errors" | study | yes: data loss | keep |
| F2 | Ranks shown with no interval | Leaderboard | none | none | yes: shown as fact | change |
| F3 | Confetti when a goal is met | Home | none | design judgement | no: flavour | keep (flavour) |
```

**Evidence levels**, strongest first:
1. **study**: published research that tests this or a close case (NN/g, Baymard, a paper).
2. **guideline**: an official guideline or standard (WCAG, a platform's guidelines, a design
   system's documented rule).
3. **shipped practice**: documented practice in shipped apps (name the apps, and when checked).
4. **design judgement**: a reasoned choice with no source; say the reasoning in a few words.
5. **none**: no reason recorded.

**Does backing matter here?** It does when the feature:
- helps the user make a **decision**, or shows **data as fact** (scores, ranks, estimates);
- affects **accessibility**, **safety**, **money** or **privacy**;
- is a **default** most users will never change.

It need not for **decoration and flavour** (a theme, a celebration, a name with a joke in it),
which is labelled `flavour` and kept if it is cheap and harmless. A clear, labelled judgement is
enough for layout choices among patterns that production apps all use; say which apps.

**Verdicts**: `keep` (backed, or flavour), `change` (the source says otherwise), `research`
(backing matters and none is recorded yet), `cut` (no backing, matters, and costs the user).

When a source **challenges** a feature, the verdict is `change` or `cut`, never `keep` with a
note. Look for backing in sources.md.

## 4. Said good

What the owner has said is right. These are never changed by a pass; if a rule disagrees, ask. Name the
exact element and where it is ("the release list at the top of Settings", not "the layout"), so a
later pass can find it; when an entry is unclear, ask (lessons.md, 66).

```markdown
| What | What the owner said | When |
|---|---|---|
| The sidebar's icon rail | "this looks right now" | 2026-03-02 |
```

## 5. Pass records

One short record per pass, newest first.

```markdown
## Pass of <date>: <surfaces>

Sizes: <width x height, ...> (why these). Themes: light, dark. Data: <empty, typical, heavy>.

### Fixed
- <surface>: <what was wrong, in one of the look words> -> <what changed>. Follows: <apps or source>.

### Renamed
| Was | Now | Standard it follows |
|---|---|---|

### Left, and why
- <surface>: <finding>. <owner's call | blocked: needs <decision> | could not reproduce>.

### Patterns used
| Control | Follows | Source that settled it |
|---|---|---|
```

## 6. The end-of-pass report

End every pass with a short report to the user, from the ledger, in plain words:

```
Grade: <the app table from rubric.md section 6>; at production standard <n> of <total>
(<band>); weakest dimension <name>; scored by <n> reviewer(s).
Surfaces: <n> of <total> passed this time; <n> done overall, <n> in progress, <n> never checked
(<list the never-checked ones>).
Scores: lowest now <surface> (<profile>); biggest gains <surface> (<before> -> <after>).
Features: <n> of <total> backed (study or guideline <n>, shipped practice <n>); <n> design
judgement; <n> none. Unbacked where it matters: <list, each with the verdict>.
Tested by hand: <what was dragged, resized, opened, keyboard-tested, in which themes and sizes>.
Left: <owner's calls, with options and a recommendation>; <blocked items>; <next surfaces>.
```

Say plainly where research backing is worth getting (the unbacked features that matter) and
where a labelled judgement is enough (flavour, and layout choices between patterns production
apps all use).
