# production-pass

**Uses your app the way real people would, finds what breaks, and fixes it.**

An [Agent Skill](https://agentskills.io/) for Claude Code and other coding agents. Point it at a web app or a website that already works, before you call it finished.

## What it does

1. **Asks people who know nothing about it.** Fresh AI agents open your app with no guide and say what they think it is for, what they tried, and where they stopped.
2. **Does the main job for real,** from start to finish, and uses the result where it is meant to be used.
3. **Tries to break it.** Two windows at once, a double press, a changed mind, half-typed work, a service that is down, wrong numbers, promises that aren't true.
4. **Looks a second time.** A fresh agent gets the list and tries only what it shows nobody tried.
5. **Shows you a list,** worst first. You choose what gets fixed.
6. **Fixes those, and tests each one again.** The report also says what it didn't check.

It checks how an app works and reads. It doesn't redesign pages.

## Install

In Claude Code 2.1.275 or later:

```
/plugin install production-pass --marketplace arjunkai/production-pass
```

<details>
<summary>An older version, by hand, or another agent</summary>

- **Older Claude Code:** `/plugin marketplace add arjunkai/production-pass`, then `/plugin install production-pass@production-pass`.
- **By hand:** copy this folder to `~/.claude/skills/production-pass`. For one project, copy it to `.claude/skills/production-pass` in that repository and commit it.
- **Other agents that read Agent Skills:** put the folder wherever that agent loads skills from.

</details>

It needs your app's source, and a browser the agent can drive, such as the Playwright or Chrome DevTools MCP server.

## Use

Type `/production-pass`, or ask in plain words: "do a production pass on the dashboard", "would a new person get this?", "try to break the booking form".

For one part of it, add a word:

| Command | What you get |
|---|---|
| `/production-pass` | All of it: the main job, new people, breaking it, the figures, then the fixes you approve |
| `/production-pass new-user` | Does someone new get it, and where do they stop? |
| `/production-pass stress` | Two windows, double presses, lost work, odd typing, failing services |
| `/production-pass figures` | Every number worked out again from the raw data; every fact and rule traced to its source |
| `/production-pass second-look` | A fresh agent reads the report you have and looks for what it missed |
| `/production-pass fix 1 3 5` | Fixes those findings and tests each again |
| `/production-pass recheck` | Every earlier finding, tried again on today's version |

You can name the part to look at: `/production-pass stress the checkout`.

**Use a copy with test data.** It presses, types and saves for real.

## An example

![Before: an idea with six buttons, Mark to build, Shortlist, Shelve, Reject, thumbs up and thumbs down. A new tester pressed the thumb to keep the idea, and it kept nothing and said nothing. After: Save idea, Shelve and Reject. The next tester saved an idea in one press, knew it was kept, and set up its first test.](assets/before-after.png)

One finding from a real app, redrawn and simplified. The app worked and its automated tests passed. It took someone new to show that saving an idea wasn't clear.

The testers are AI agents with a browser and no hints, not real people.

## What testing showed

- **A second look is worth its price; a team of agents was not.** On an app with 13 screens and 30 hidden faults, one run found all 30 and 12 other serious ones. A fresh agent who read that report added 13 more. A second run that had not read it added 3.
  A team of 11 agents found 52 in all, against 55 for the run and its second look, for four times the tokens.
- **Version 4.0.0 lost nothing by getting much shorter.** In a smaller app with 16 hidden faults, it found all 16, as 3.0.0 did, and 9 other real faults against 4.
- **For finding faults in a small app, a plain request may be enough.** With no skill at all the same model also found all 16, and 6 others, for 30% less.
- **What the skill is for:** what a plain request tends to leave out. New people, real data, separate working-out of figures, and a list of what was checked. On one larger app the skill (2.0.0) found 26 problems and a plain
  request 10, none of them the same.
- **All of this is one run of each,** on one app at a time, built and judged by the same model.

The full results are in [evals/](evals/README.md).

## What's inside

```
production-pass/
├── SKILL.md                the steps and the ground rules (about 1,400 tokens)
├── references/
│   ├── breaks.md           what goes wrong in working apps, to try by hand
│   └── list.md             the tracking list: what was checked, on which version, and what each rule rests on
├── scripts/load-scan.mjs   what moves while a page loads
├── evals/                  tests of the skill: method, results, limits
└── tests/                  a test of the script
```

## What changed in 4.1.0

One step more: the second look. A team with a lead, finders and checkers was built and tested as well, and left out. Its script and results are in [evals/](evals/README.md).

## What changed in 4.0.0

It keeps what found real faults and leaves the rest to the agent. The log of two apps has 45 real faults. Nearly all came from doing the main job, new people,
the list of what goes wrong, figures worked out again, promises tried, every control pressed, and real data. None was traced to
the pages on look, wording, interface standards, websites, 3D scenes or how to show data, and the scripts gave false alarms. Those pages and eight scripts are gone:
about 2,400 tokens of text in place of 50,000.

- **One tracking list** in place of two.
- **New:** use real data early, work figures out with separate code, and write down what each of the app's own rules rests on.
- **Gone as commands:** `words`, `facts`, `accessibility`, `look`, `readme`. Ask for those plainly. Version 3.0.0 still has them, under its tag.

## Credits

The method is original writing, but it stands on ideas from these skills and guides. No text is
copied from them; credit for the ideas is theirs.

- [Impeccable](https://github.com/pbakaus/impeccable) by Paul Bakaus (Apache 2.0): its `harden` command.
- [gstack](https://github.com/garrytan/gstack) (the smallest fix) and [Cursor's plugins](https://github.com/cursor/plugins) (a verdict for each fix).
- Nielsen Norman Group and Apple's Human Interface Guidelines on confirming and undoing; Baymard Institute, GOV.UK and [WCAG 2.2](https://www.w3.org/TR/WCAG22/) on forms.
- Anthropic's [guide to writing skills](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices): only add what the agent doesn't already know.

## License

MIT. See [LICENSE](LICENSE). The fonts inside the test pages are under the SIL Open Font License: [evals/results/FONTS.md](evals/results/FONTS.md).
