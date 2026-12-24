# production-pass

**Uses your app like real people do, finds what breaks, and fixes it.** An [Agent Skill](https://agentskills.io/) for Claude Code and other agents.

It gives a working web app or website to people who know nothing about it, does its main job for real, and then tries to break it: two windows at once, a double press, a changed
mind, unsaved work, a service that fails, a figure that is wrong, a page that says something untrue. It fixes what is broken, after you approve, and tells you what it did not check.

**It does not make pages look better, and does not try.** In the last two blind rounds the owner put the page made by a plain request first, on all six pages, above three versions of this skill. If a page needs design
work, the skill says so and tells you to ask for that plainly, without it.

## Before and after

From one full pass over a real app, a dashboard with a 3D view:

| | Before | After |
|---|---|---|
| New people who understood what it is for | none: 4 of 4 took it for a game | 2 of 2 later ones knew from its first words |
| Presses to find the box where you say what you want | five or more | two |
| A new, empty app that opened with nothing in it | 3 of 40 tries | 0 of 40, in a trial of the fix. Not repeated 40 times on the final build |
| Time estimates that were over by 15% or more | 13 of 19 stored runs | 2 of 19, worked out again on the same runs. Not yet seen on a new one |

"New people" here are fresh AI agents with a browser and no hints. Nobody has yet watched real ones.

## How it was tested, and what that doesn't show

**The newest test: the same app, from the same version, once with the skill (2.0.0) and once without.**

| | With the skill | A plain request to use the app and fix what it finds |
|---|---|---|
| Time | about 77 minutes, with a redesign and the owner's pauses in it | about 22 minutes |
| Problems found | 26 | 10 |
| Found by both | none | none |
| New faults it made | 6, found and fixed the same day | none reported, and nobody has looked |

- **It settles nothing.** One run each, the tasks were not quite the same, and the session that used the skill did the comparing. By the clock the plain one did better, and two of its ten were found by
  nobody else, in hours of later testing. They looked in different places: the skill met what a new person meets, the plain session what breaks when a form is filled in and a mind changed.
- **The scripts did badly.** Of 327 lines they printed, 18 were real. Layout, contrast, hover and phone checks printed 275, 5 of them real, all one fault the pass itself had made. The scripts that pressed, typed
  and saved tested nothing. What moves while a page loads was worth reading: 11 of 14.
- **People and hand checks did well.** One of six testers found the worst fault, and between them they found most of what mattered. In later testing of that app about 71 of 125 faults were led to by one of the skill's written checks.

**The older tests** were about pages, not use. [evals/](evals/README.md) has every page, verdict, prompt and limit.

- Rounds 4 and 5: the owner, not knowing which was which, put the plain request first on six pages of six. In round 3 they had preferred the skill to it on two of three.
- **The AI judges and the owner disagreed.** In round 4 the AI judges put version 1.6.0 above the plain request 5 times of 6, and the owner 0 of 3.
- **Finding planted faults showed no difference:** 24 of 24 with and without the skill in one round, 22 and 23 of 24 with it against 23 without in the next.
- One trial of the 2.0.0 check on one page, not blind: it left the layout as it was and fixed what a plain request had left in, among it "3,5" hours saved as 35 and two windows undoing each other.

So by the newest evidence what the skill adds is real use and new people, on one app.

**Not tried:** version 3.0.0 as a whole; a second app; real people; and, in the newest test, websites, shops, checking facts against sources, a repository's front page, and the script for single animations.

## What changed in 3.0.0

What was tried and lost is gone; the history keeps it. The design step. The jobs `design`, `quick`, `grade`, `compare` and `play`. Thirteen scripts, and the files on assets, signifiers and scoring. New people and hand checks
now come before any script, and there are three new checks: do the main job once and use what it makes where it is meant to be used; for every new refusal, name the honest person it stops; after a
result is shown, change every input it was made from. A map of the kinds of test done and not done takes the place of the form that was to be filled in, which passes had skipped: it is on trial since
this version, and not yet shown to help. It is 3.0.0 because calling it by name no longer does the same thing.

## Contents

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

## Install

Claude Code, as a plugin (version 2.1.275 or later):

```
/plugin install production-pass --marketplace arjunkai/production-pass
```

On an older version: `/plugin marketplace add arjunkai/production-pass`, then
`/plugin install production-pass@production-pass`.

Or by hand, for yourself: copy the `production-pass` folder to `~/.claude/skills/`.
For one project: copy it to `.claude/skills/` in the repository and commit it.

Other agents that read Agent Skills: put the folder wherever that agent loads skills from.

The skill needs a browser the agent can drive (for example the Playwright or Chrome DevTools MCP
servers) and the app's source.

## Use

One command, with a word after it for the job:

| Command | What you get |
|---|---|
| `/production-pass` | New people, real use, breaking it, a short scan, then the fixes you approve |
| `/production-pass new-user` | Someone new, with no guide: do they get it, and where do they stop? |
| `/production-pass stress` | Two windows, twice, changed minds, unsaved work, forms, failing services |
| `/production-pass words` | Every string, now and proposed |
| `/production-pass facts` | Prices, dates and claims checked against full sources |
| `/production-pass accessibility` | Keyboard, contrast, zoom, screen reader names |
| `/production-pass look` | Spacing, alignment, anything cheap or crowded: a report, not a redesign |
| `/production-pass fix 1 3 5` | Makes those findings, then tests each again |

Add what to look at: `/production-pass stress the checkout`. Or ask in plain words: "do a production pass on the dashboard", "would a new person get this?", "try to break the booking form".
Use test data: it presses, types and saves.

`node scripts/scan.mjs <url>` runs the short scan and takes the pictures (it needs `playwright-core` and Chrome, and uses `axe-core` if it is there). The scripts read the page you point them at and write only
to the folder you name; they send nothing anywhere. site-scan.mjs also opens the page's outside links, to see whether they still work. `tests/run.mjs` runs the scripts on pages with planted
faults, and on a clean page where they must find nothing.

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
