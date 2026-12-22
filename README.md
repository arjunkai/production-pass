# production-pass

An [Agent Skill](https://agentskills.io/) that takes a working web app's interface to the
standard of a shipped production app, page by page.

It is a method, not a style. The agent runs your app in a browser and goes through every page to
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
- tries every interaction for real, including keyboard and the alternative to every drag;
- measures text and control contrast in each theme with a bundled script;
- keeps a coverage ledger: every surface with its passes and scores, every feature with what
  backs it and whether that matters for your app, what you said to keep, and what is left; and
  ends each pass with a report from it.

Before it changes anything it shows you what it found on each page and what it would change,
with its recommendation for each; you approve all, some or none. Tell it to go ahead without
asking and it fixes as it goes and reports after.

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
│   ├── sources.md               where to look things up, with access notes
│   ├── ledger.md                the coverage ledger: surfaces, scores, feature backing, report
│   ├── repo.md                  the repository's README and GitHub page, as a surface of its own
│   └── rubric.md                scoring each surface 0 to 4 per dimension, from Nielsen, WCAG, ISO 9241-110
└── scripts/
    └── contrast-scan.js         paste into the browser console: WCAG AA text and control contrast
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

Ask for it in plain words: "do a production pass on the dashboard", "make the settings pages
look like a real app", "check every page in light and dark mode". In Claude Code you can also
type `/production-pass` with the pages to cover.

The contrast script also works on its own: open any page, paste `scripts/contrast-scan.js` into
the console, and read the tables it prints.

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
- The rules for looking at every page to its end, proposing every fix before making it, keeping a
  pass record and asking only about taste come from a real production pass on a working app.

## License

MIT. See [LICENSE](LICENSE).
