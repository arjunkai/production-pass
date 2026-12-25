# The tracking list

One file in the project, such as `docs/checked.md`. It says what was checked, on which version, and by what, so that it is not done again and nobody takes "passed" for "right".

```markdown
# What has been checked
Last pass: <date>, on <version or commit>.

| What | Kind | State | Rests on (a test, or who did it and how) | Checked on | Open |
|---|---|---|---|---|---|
| New project, from start to results | whole job | done | by hand, made-up and real data | 1.4.0 | none |
| Settings, 41 controls | pressed | done | test_settings.py | 1.4.0 | none |
| Totals on Reports | figures | partly | recomputed: 12 of 30 | 1.3.2 | rounding |
| "Works offline" | promise | not started | | | |

| Rule, limit or formula | Rests on | Tried on real data? |
|---|---|---|
| Interval on a share | Wilson 1927, opened | yes |
| "Too small" is under 4 units | our own choice | no: do this first |
```

- **Kinds:** whole job, new people, pressed, promise, figures, losing work, outside services, typing, odd states, phone. Leave out what does not fit the app.
- **A tick is for one version.** What changed since is unticked. Let the project's own tests say so where they can.
- **Pressed is not right.** (Case: a list said 387 of 387 controls, and one of the app's own rules was still wrong on real data.)
- **A kind with no "out of" has no percentage.** Say partly.
- Findings the owner declined stay, with why, so they are not raised again. So does what the owner called good.
