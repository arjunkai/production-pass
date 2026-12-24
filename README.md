# production-pass

**Uses your app the way real people would, finds what breaks, and fixes it.**

An [Agent Skill](https://agentskills.io/) for Claude Code and other coding agents. Point it at a web app or a website that already works, before you call it finished.

## What it does

1. **Asks people who know nothing about it.** Fresh AI agents open your app with no guide and say what they think it is for, what they tried, and where they stopped.
2. **Does the main job for real,** from start to finish, and uses the result where it is meant to be used.
3. **Tries to break it.** Two windows at once, a double press, a changed mind, half-typed work, a service that is down, wrong numbers, promises that aren't true.
4. **Shows you a list,** worst first. You choose what gets fixed.
5. **Fixes those, and tests each one again.** The report also says what it didn't check.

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
| `/production-pass` | All of it: new people, real use, breaking it, then the fixes you approve |
| `/production-pass new-user` | Does someone new get it, and where do they stop? |
| `/production-pass stress` | Two windows, double presses, lost work, forms, failing services |
| `/production-pass words` | Every piece of text, now and proposed |
| `/production-pass facts` | Prices, dates and claims checked against their sources |
| `/production-pass accessibility` | Keyboard, contrast, zoom and screen reader names |
| `/production-pass look` | What looks cheap, crowded or out of line: a report, not a redesign |
| `/production-pass fix 1 3 5` | Fixes those findings and tests each again |

You can name the part to look at: `/production-pass stress the checkout`.

**Use a copy with test data.** It presses, types and saves for real.

## An example

![Before: an idea with six buttons, Mark to build, Shortlist, Shelve, Reject, thumbs up and thumbs down. A new tester pressed the thumb to keep the idea, and it kept nothing and said nothing. After: Save idea, Shelve and Reject. The next tester saved an idea in one press, knew it was kept, and set up its first test.](assets/before-after.png)

One finding from a real app, redrawn and simplified. The app worked and its automated tests passed. It took someone new to show that saving an idea wasn't clear.

The testers are AI agents with a browser and no hints, not real people.

## What testing showed

- **New testers and hand checks find the most.** They found most of what mattered in the app it was built on. Scripts found little, so only a few are left.
- **It finds things a plain request misses.** On the same app, the skill found 26 problems in about 77 minutes. A plain "use the app and fix what you find" found 10 in about 22 minutes. No problem was on both lists, so each missed what the other found.
- **Still to do:** that was one run of each, on one app, with version 2.0.0. Version 3.0.0 hasn't been tested as a whole yet.

The full results are in [evals/](evals/README.md).

## What's inside

`SKILL.md` has the steps and the ground rules. `references/` holds the checks in detail, and `scripts/` a few small tools.

<details>
<summary>Every file</summary>

```
production-pass/
├── SKILL.md                     the steps, the jobs and the ground rules
├── references/
│   ├── commands.md              the steps for each job
│   ├── hardening.md             two windows, lost work, failing services, forms: what to do to an app before its users do
│   ├── method.md                the detailed method, for a whole app or a close look
│   ├── app-standards.md         the baseline: names, placement, behaviour, states, numbers
│   ├── wording.md               the wording checklist, the newcomer test, phrases to cut
│   ├── data-display.md          showing figures credibly: ranges, counts, significance
│   ├── websites.md              guides, courses, docs, shops and product pages: what changes there
│   ├── scenes.md                maps, 3D views and drawings with parts to press
│   ├── ai-tells.md              what makes an interface look AI-made or cheap, for `look`
│   ├── lessons.md               checks from real passes, each with its case and fix
│   ├── test-map.md              the kinds of test an app can need, and how far each has got (a trial)
│   ├── ledger.md                keeping track over a whole app: surfaces, features, report
│   ├── repo.md                  a repository's README and GitHub page
│   └── sources.md               where to look things up; the other skills this one drew on
├── assets/                      the picture in this file
├── evals/                       blind tests: method, results, limits, and how to run them
├── tests/                       tests of the scripts, on pages with planted faults
└── scripts/
    ├── scan.mjs                 one command: what moves on load, errors, sideways scroll, axe-core, and the pictures
    ├── load-scan.mjs            what moves while a page loads
    ├── axe-scan.mjs             runs axe-core if you have it
    ├── site-scan.mjs            several pages of one site: hollow pages, dead or hijacked links
    ├── icon-scan.mjs            a website's tab icon, home-screen icon, share image
    ├── scene-scan.mjs           pictures of a map or 3D scene, each kind of thing in each state, for somebody to look at
    ├── frame-scan.mjs           one animation, stopped at six moments
    ├── delta.mjs                optional: how far a page moved from an earlier copy
    └── wiring-snapshot.js       run before and after a fix: what the page lost or gained
```

</details>

**The scripts.** `node scripts/scan.mjs <url>` opens a page in Chrome, reports what moves while it loads, errors, sideways scrolling and accessibility faults, and takes pictures. It needs `playwright-core`, and uses `axe-core` if it is there. The scripts read the page you point them at, write only to the folder you name, and send nothing anywhere. `site-scan.mjs` also opens a page's outside links, to see whether they still work. `node tests/run.mjs` (the same two packages) tests the scripts on pages with planted faults, and on a clean page where they must find nothing.

## What changed in 3.0.0

It now does one thing: use the app and find what breaks. Redesigning pages is gone, with the jobs `design`, `quick`, `grade`, `compare` and `play` and thirteen scripts. New testers and hand checks now come before any script. Three checks are new:

- Do the main job once, and use what it makes where it is meant to be used.
- For every new refusal, name the honest person it stops.
- After a result is shown, change everything it was made from.

A [map of the kinds of test](references/test-map.md) is on trial. It has not been shown to help yet.

## Credits

The method is original writing, but it stands on ideas from these skills and guides. No text is
copied from them; credit for the ideas is theirs.

- [Impeccable](https://github.com/pbakaus/impeccable) by Paul Bakaus (Apache 2.0), itself based
  on Anthropic's frontend-design skill: the final quality pass (`polish`), the critique and
  audit workflows, interaction states, and the clarify, layout, typeset and harden commands.
- [web-design-reviewer](https://github.com/github/awesome-copilot) from GitHub's awesome-copilot
  collection: the capture, fix and re-verify loop on a running site.
- [ux-writing](https://content-designer.github.io/ux-writing-skill/) by Christopher Greer (MIT):
  the standards for interface copy.
- refactoring-ui by wondelai (MIT), after *Refactoring UI* by Adam Wathan and Steve Schoger:
  hierarchy, spacing scales and the squint test.
- On figures: Tufte, Few, the UK Government Analysis Function's guidance on communicating
  uncertainty, Kay et al. (CHI 2016), Hullman (TVCG 2020) and Cohen (1988), cited in
  `references/data-display.md`.
- On AI-made looks: Anthropic's "Improving frontend design through Skills", Nielsen Norman Group,
  and practitioners' write-ups, cited in `references/ai-tells.md`.
- On wording and findability: GOV.UK content design, the Microsoft and Apple style guidance, and
  NN/g on microcontent, tree testing and card sorting.
- [WCAG 2.2](https://www.w3.org/TR/WCAG22/), Apple's Human Interface Guidelines, Material 3,
  Microsoft Fluent 2 and the Microsoft Writing Style Guide, GitHub Primer, the Atlassian Design
  System, IBM Carbon and Nielsen Norman Group: the standards in `references/app-standards.md`,
  each cited where it is used.
- From a survey of the most-starred interface skills (December 2026), ideas only, each cited
  where it is used and listed in `references/sources.md`, section 7:
  [Hallmark](https://github.com/Nutlope/hallmark),
  [taste-skill](https://github.com/Leonxlnx/taste-skill),
  [Humanizer](https://github.com/blader/humanizer),
  [ui-ux-pro-max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill),
  [gstack](https://github.com/garrytan/gstack) (the smallest fix),
  [Jakub Krehel's skills](https://github.com/jakubkrehel/skills) (the order in which to try fixes, a limit on findings),
  [ui-final-polish](https://github.com/JohnWayneeee/ai-agent-skills) (a small budget of changes),
  [Addy Osmani's agent-skills](https://github.com/addyosmani/agent-skills),
  [Ponytail](https://github.com/DietrichGebert/ponytail),
  [andrej-karpathy-skills](https://github.com/multica-ai/andrej-karpathy-skills),
  [Anthropic's skills](https://github.com/anthropics/skills) and
  [Cursor's plugins](https://github.com/cursor/plugins) (pstack and the team kit).
- The rules for looking at every page to its end, proposing every fix before making it, keeping a
  pass record and asking only about taste come from a real production pass on a working app.

## License

MIT. See [LICENSE](LICENSE). The fonts inside the test pages are under the SIL Open Font License: [evals/results/FONTS.md](evals/results/FONTS.md).
