# production-pass

**Finishes a working web app or website, then checks that it holds up.** An [Agent Skill](https://agentskills.io/) for Claude Code and other agents. It is about the
interface, not servers or deployment.

It looks at the page once and tells you which it needs, so a page that already looks right does not pay for a redesign:

1. **Design, only if it needs it.** You approve the direction. Then the agent works by its own judgement, with none of this skill's rules in the way.
2. **Check, always.** The skill's scripts and a real use of the page find what is broken, and only that is fixed:
   - numbers that change without a word ("3,5" hours billed as 35), totals that do not add up, facts without a source;
   - work lost on reload, on Back, or when two windows are open; a double press that does something twice;
   - a page that promises what it does not do, such as a form that says "sent" and sends nothing;
   - text too faint, parts no keyboard or phone can reach, things cut off at 200% zoom;
   - for a map or a 3D scene, every kind of thing in every state, side by side.

![A recipe page before and after a pass. After: a star rating beside the author, cooking time and servings added to the facts, and the step number lined up with the column.](evals/pictures/recipe-before-after.png)

*One page from the [blind tests](evals/README.md), made by version 1.6.0, which the owner liked best of four without knowing which was which. In the two rounds after that they
always preferred a plain request: see [Does it help?](#does-it-help)*

You approve the changes before they are made, or tell it to go ahead. It ends with a short report: what changed, what was broken, what you have to decide, and what was not checked.

## Does it help?

**Version 2.0.0 has not been blind-tested.** It is built on what five blind rounds showed:

- **For how a page looks, earlier versions lost.** In the last two rounds the owner, picking without knowing which was which, put the same model asked plainly to do the job first on all
  six pages, over 1.6.0, 1.7.0 and 1.9.0. So 2.0.0 designs with no rules, as that plain request did.
- **For what is broken, the checks earned their place.** In round 4 only the page made with 1.7.0 read "3,5" hours as three and a half; the plain one billed 35. So 2.0.0 checks afterwards, and changes the look only
  where something is broken.
- **It costs more** than a plain request: earlier versions used 2 to 3 times the tokens. The design step is no better than asking plainly, so skip it when the page looks right.

Two trials of 2.0.0 on one page, not blind and with no second opinion: `check`, run on the page the owner had liked best, left its layout as it was (0% wider, 0% taller) and fixed faults the
plain request had left in, among them "3,5" hours saved as 35 and two windows undoing each other's changes. It used 1.9 million tokens, about what the plain request itself costs. The design and the check
together used 3.6 million.

For only finding faults, earlier versions did no better than a plain request. The tests are small:
[evals/](evals/README.md) has every page, verdict, prompt and limit.

## Contents

```
production-pass/
├── SKILL.md                     the steps, the jobs and the ground rules
├── references/
│   ├── app-standards.md         the baseline: names, placement, behaviour, states, numbers
│   ├── wording.md               the wording checklist, the newcomer test, phrases to cut
│   ├── data-display.md          showing figures credibly: ranges, counts, significance
│   ├── hardening.md             lossy actions, double submits, secrets, states nobody designed
│   ├── method.md                the detailed method, for a whole app or a close look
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
| `/production-pass` | A look, then the design if the page needs one, then the check |
| `/production-pass check` | Only the check, for a page whose look you like |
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
