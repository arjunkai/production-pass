# production-pass

**Makes a working web app or website look and feel finished,** page by page, without redesigning it. An
[Agent Skill](https://agentskills.io/) for Claude Code and other agents.

![A recipe page before and after a pass. After: a star rating beside the author, cooking time and servings added to the facts, and the step number lined up with the column.](evals/pictures/recipe-before-after.png)

*One page from the [blind tests](evals/README.md), made by version 1.6.0. The owner, not knowing which was which, liked it best of four. They did not always
choose the skill's version: see [Does it help?](#does-it-help)*

It is a method, not a style, and it is about the interface, not servers or deployment. The agent runs your app in a browser and goes through every page to
its end, in light and dark themes, at the window sizes people use. On each page it:

- checks names, placement, behaviour, states and numbers against a baseline of standard app
  conventions ("System setting", not "By the computer"; preferences in Settings; empty, error
  and first-run states; 24 px targets; 4.5:1 text);
- lists anything uneven, cramped, bare, misaligned or hollow, with the fix it proposes, and makes
  the fixes you approve;
- removes what makes an interface look AI-made or cheap (emoji icons, purple gradients, cards in
  cards, badges everywhere) and picks free, well-made icons, type and components when something
  must be added;
- makes figures credible: the number behind every verdict, its range and count, the field's own
  name for each measure, and how it is calculated;
- names the production apps or design systems each control follows, and researches the ones it
  can't;
- rewrites interface text to be plain, short and consistent;
- checks that things are where users look for them;
- tries every interaction for real, including keyboard and the alternative to every drag, and
  walks each page's main task as four kinds of user;
- checks forms, odd text (long, right-to-left, emoji), forced colours and the console, and records
  what each page does before a fix so nothing is lost after it;
- checks claims and figures against the app's own methods and sources when it follows one;
- measures text and control contrast in each theme, and alignment, cramped boxes, uneven rows and
  blurry images at each window size, with bundled scripts;
- checks a website's prices and facts against the sources it cites, and asks of every choice the page made
  (a video, a link, an example, a default) what the best one would be for the person reading, and what it was
  compared with;
- compares the page before and after by measurement, so a pass that made something worse says so;
- keeps a coverage ledger: every surface with its passes and scores, every feature with what
  backs it and whether that matters for your app, what you said to keep, and what is left; and
  ends each pass with a report from it.

Before it changes anything it shows you what it found on each page and what it would change,
with its recommendation for each; you approve all, some or none. Tell it to go ahead without
asking and it fixes as it goes and reports after.

## Does it help?

**This version, 1.10.0, has not been blind-tested, and the newest evidence is against the skill.** In the latest blind test, 1.7.0 and 1.6.0 were compared
with the same model asked plainly to do the job, on three new pages:

- **The owner,** picking without knowing which was which, put the plain version first on all three. A round earlier they had put 1.6.0 above plain
  on two pages of three.
- **AI judges** put 1.6.0 above plain in 5 of 6 judgements, 1.7.0 above plain in 4 of 6, and 1.7.0 above 1.6.0 in only 1 of 6.
- **It costs more:** 1.7.0 used 2.5 times the tokens of the plain request.
- **What it did do:** it fixed faults the others left, such as "3,5" hours being billed as 35.

1.9.0 was the answer to that, and is unproven; 1.10.0 adds only a check for maps and 3D scenes. It does less: it keeps a page's layout and spacing, tries the smallest fix first, asks for a shorter record, and measures whether
a pass has packed the page.

For only finding faults, earlier versions did no better than a plain request. The tests are small:
[evals/](evals/README.md) has every page, verdict, prompt and limit.

## Contents

```
production-pass/
├── SKILL.md                     the method
├── references/
│   ├── app-standards.md         the baseline: names, placement, behaviour, states, numbers
│   ├── wording.md               the wording checklist, the newcomer test, phrases to cut
│   ├── data-display.md          showing figures credibly: ranges, counts, significance
│   ├── hardening.md             lossy actions, double submits, secrets, states nobody designed
│   ├── ai-tells.md              what makes an interface look AI-made or cheap, with tests
│   ├── assets.md                free icon sets, type, imagery and libraries, with licences
│   ├── lessons.md               checks from a real pass, each with its case and fix
│   ├── signifiers.md            what bold, colour and highlights mean, and an audit
│   ├── sources.md               where to look things up; the other skills this one drew on
│   ├── ledger.md                the coverage ledger: surfaces, scores, feature backing, report
│   ├── repo.md                  the repository's README and GitHub page, as a surface of its own
│   ├── commands.md              the steps for each command
│   ├── websites.md              guides, courses, docs and product pages: what changes there
│   ├── scenes.md                maps, 3D views and drawings with parts to press
│   └── rubric.md                scoring each surface 0 to 4 per dimension, from Nielsen, WCAG, ISO 9241-110
├── evals/                       blind tests: method, results, limits, and how to run them
├── tests/                       tests of the scripts, on pages with planted faults
└── scripts/
    ├── scan.mjs                 one command: every scan below, every size and theme, and the pictures
    ├── delta.mjs                before against after: what a pass made worse, and whether it packed the page
    ├── layout-scan.js           misaligned, cramped, uneven, blurry, cut off, long lines; lists every section
    ├── contrast-scan.js         WCAG AA contrast; also works alone, pasted into the browser console
    ├── contrast-pixels.mjs      contrast of text over pictures and gradients
    ├── state-scan.mjs           flashing, jumping, covered and unresponsive controls
    ├── press-scan.mjs           what a press leaves behind: nothing shown, focus lost, two of something, a second press that goes too far
    ├── field-scan.mjs           odd values typed into every field: what changed without a word
    ├── save-scan.mjs           what a save loses: two windows, a very long line, a wrong value on the way out
    ├── weigh-scan.js            which controls stand out most, and what is behind a press
    ├── view-scan.mjs            the page's own breakpoints, and what a new view forgets
    ├── icon-scan.mjs            tab icon, home-screen icon, share image
    ├── axe-scan.mjs             runs axe-core if you have it
    ├── scene-scan.mjs          a map or 3D scene: each kind of thing in each state, side by side; motion; frame cost
    ├── frame-scan.mjs           one animation, stopped at six moments
    ├── record.mjs               the record of a pass, and which of its boxes are empty
    ├── smooth-scan.mjs          focus rings and highlights cut off, flickering hover, content that moves
    ├── touch-scan.mjs           what only a phone user meets
    ├── table-scan.js            blank columns, unaligned numbers, headings that scroll away
    ├── site-scan.mjs            several pages of one site: hollow pages, dead or hijacked links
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
| `/production-pass` | The full pass: every page, findings, then the fixes you approve |
| `/production-pass quick` | The five things most worth fixing, and a score |
| `/production-pass look` | Spacing, alignment, anything cheap or crowded |
| `/production-pass words` | Every string, now and proposed |
| `/production-pass facts` | Prices, dates and claims checked against full sources |
| `/production-pass accessibility` | Keyboard, contrast, zoom, screen reader names |
| `/production-pass stress` | Empty, slow, broken and odd cases; forms |
| `/production-pass new-user` | Someone new, with no guide: do they get it, and where do they stop? |
| `/production-pass fix 1 3 5` | Makes those findings, then tests each again |

Add what to look at: `/production-pass look the pricing page`. Or ask for it in plain words: "do a production pass on the dashboard", "make the settings pages
look like a real app", "check every page in light and dark mode".

`node scripts/scan.mjs <url>` runs every scan and takes the pictures (it needs `playwright-core` and Chrome, and uses `axe-core` if it
is there). With `--press` it also presses buttons and types into fields, and with `--save` it also saves forms: test data only. The scripts
read the page you point them at and write only to the folder you name; they send nothing anywhere. site-scan.mjs also
opens the page's outside links, to see whether they still work.

The contrast script also works on its own: open any page, paste `scripts/contrast-scan.js` into
the console, and read the tables it prints.

`tests/run.mjs` runs the scripts on pages with planted faults, and on a clean page where they must
find nothing.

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
