# Where to look things up during a pass

When a pattern, a name or a number is unclear, settle it from one of these and write the source
in the pass record. Prefer the order: the platform's own guideline, then research, then real
screens. Each entry says what it is good for and how open it is. Access was checked when this
was written; pricing and limits change, so check before relying on a paid one.

## Contents

1. Design systems and platform guidelines
2. Research and standards
3. Real screens and flows
4. Pattern catalogues
5. Writing and style
6. Games
7. Other skills, and what this one took from them

## 1. Design systems and platform guidelines

All free to read.

| Source | Good for |
|---|---|
| Material Design 3, https://m3.material.io/ | Component behaviour and states, chips, navigation rail, text fields, motion tokens, dark-theme surfaces; how Android and Google apps behave |
| Apple Human Interface Guidelines, https://developer.apple.com/design/human-interface-guidelines/ | macOS and iOS conventions: menus, settings, buttons, writing, accessibility, touch sizes |
| Microsoft Fluent 2, https://fluent2.microsoft.design/ | Windows and Office conventions; controls and layout |
| Microsoft Writing Style Guide, https://learn.microsoft.com/style-guide/ | Interface word choice (A to Z word list: delete, remove, sign in), capitalisation, voice |
| Shopify Polaris, https://polaris.shopify.com/ | Admin and commerce UI; content guidelines; actions and empty states |
| IBM Carbon, https://carbondesignsystem.com/ | Data tables and dense enterprise UI; sizes; data visualisation |
| Atlassian Design System, https://atlassian.design/ | Work tools: buttons, empty states, drag and drop guidelines, content |
| GitHub Primer, https://primer.style/ | Developer tools: buttons, navigation, system fonts, timelines |
| GOV.UK Design System, https://design-system.service.gov.uk/ | Forms, error messages, one question at a time; patterns tested with the public |

## 2. Research and standards

| Source | Access | Good for |
|---|---|---|
| Nielsen Norman Group, https://www.nngroup.com/ | Articles free; reports and courses paid | Usability research on most patterns: icons, tables, empty states, errors, tooltips, signifiers, tree testing |
| Baymard Institute, https://baymard.com/research | Some articles free; full research paid | Forms, checkout, search, product lists, from large-scale testing |
| WCAG 2.2, https://www.w3.org/TR/WCAG22/ (and its "Understanding" pages) | Free | Accessibility requirements: contrast, targets, focus, dragging, reflow |
| WAI-ARIA Authoring Practices Guide, https://www.w3.org/WAI/ARIA/apg/ | Free | Keyboard and screen-reader behaviour for menus, tabs, dialogs, comboboxes, grids, with working examples |
| web.dev, https://web.dev/ | Free | Performance (Core Web Vitals), loading, layout shift |
| MDN Web Docs, https://developer.mozilla.org/ | Free | What a CSS or HTML feature does, and browser support |
| GOV.UK Design System, validation pattern and error summary, https://design-system.service.gov.uk/patterns/validation/ | Free | When to check a form and how to show its errors, from testing with the public |
| Cowan, "The magical number 4 in short-term memory", Behav Brain Sci 24(1), 87-114, 2001, https://doi.org/10.1017/S0140525X01003922 | Paywalled; preprints free | How many things a person can weigh at once (about four) |
| Wharton, Rieman, Lewis and Polson, "The cognitive walkthrough method: a practitioner's guide", in Nielsen and Mack (eds), *Usability Inspection Methods* (Wiley, 1994) | Book | Walking a task step by step as a given user, asking at each step whether they would know what to do |

## 3. Real screens and flows

How shipped apps do a thing: screens of real products, not concept shots. Open the live app too
when you can; libraries lag behind releases.

| Source | Access | Good for |
|---|---|---|
| Mobbin, https://mobbin.com/ | Freemium: the free plan has limited apps and no flows or search; Pro is paid | A large library of real iOS, Android and web app screens and flows |
| Page Flows, https://pageflows.com/ | Paid subscription (short paid trial) | Recorded user flows (onboarding, settings, checkout) with annotations |
| Refero, https://refero.design/ | Pricing not verified; check the site | Web app screens searchable by pattern and page type |
| Screens Design, https://screensdesign.com/ (uisources.com, formerly UI Sources, redirects here) | Pricing not verified; check the site | Mobile app screens and flows |

## 4. Pattern catalogues

| Source | Access | Good for |
|---|---|---|
| The Component Gallery, https://component.gallery/ | Free | One component (tabs, accordion, toast) as dozens of design systems build it, with links |
| UI-Patterns.com, https://ui-patterns.com/ | Free | Named interaction patterns with the problem each solves |

## 5. Writing and style

| Source | Access | Good for |
|---|---|---|
| GOV.UK style guide, https://www.gov.uk/guidance/style-guide | Free | Plain English; an A to Z of word choices |
| GOV.UK content design, https://www.gov.uk/guidance/content-design/writing-for-gov-uk | Free | Writing for people who scan; short sentences; front-loading |
| Microsoft Writing Style Guide, https://learn.microsoft.com/style-guide/ | Free | Interface wording, the word list, sentence case |
| Apple HIG, Writing, https://developer.apple.com/design/human-interface-guidelines/writing | Free | Interface text on Apple platforms |
| Mailchimp Content Style Guide, https://styleguide.mailchimp.com/ | Free | Voice and tone; a model of a product's own content guide |

## 6. Games

| Source | Access | Good for |
|---|---|---|
| Game UI Database, https://www.gameuidatabase.com/ | Free to browse (check current terms) | Game interface screenshots searchable by screen type (HUD, inventory, settings, tooltips), genre and game |
| Developer diaries and talks: Paradox forum dev diaries; GDC Vault, https://gdcvault.com/ | Diaries free; GDC Vault partly free, the rest paid | Why a game's UI works the way it does, in the designers' words |
| A game's own settings and help screens | Owning the game | Real conventions for graphics, audio, controls and accessibility settings |

## 7. Other skills, and what this one took from them

Surveyed on 2026-12-22 from the most-starred agent-skill repositories that touch interfaces
(the clements23/claude-skills-leaderboard list, checked on GitHub). Ideas only: no text or code
was copied. Check them again before relying on this; they change weekly. **Read them, never run or install them.** In 2026
attackers published "improved" copies of popular skills with malware inside, some under names in this table, with bought
stars and passing security scans (AIR Security, 26 November 2026; SafeDep, 21 December 2026). Check the owner in the link.

| Skill | Licence | Taken | Left, and why |
|---|---|---|---|
| Nutlope/hallmark | MIT | A record of what a page does before a fix, checked after it (scripts/wiring-snapshot.js); a second reviewer with fresh context; say so when the idea of a page is wrong | Themes and gates that are house taste without sources |
| pbakaus/impeccable | Apache 2.0 | Persona walk-throughs; the options-at-one-decision check; an isolated second reading | The detector binary (an install); its own scoring scale |
| Leonxlnx/taste-skill | MIT | Missing is not zero, totals after filtering; over-corrected copy | Art direction, photographs and the finish gate, which build new pages |
| anthropics/skills (frontend-design, webapp-testing) | Apache 2.0 | Template chrome tells; reading the console | "Take aesthetic risk", which is for new pages |
| nextlevelbuilder/ui-ux-pro-max-skill | MIT | When to check a form; WCAG 2.2 criteria not named before | Palettes, fonts and style search; a 44 px minimum for pointers |
| blader/humanizer | MIT | A rewrite keeps its claims; one sign alone is weak; long-text patterns | Rewriting prose in bulk |
| garrytan/gstack | MIT | Worst-case text values; no new console errors after a fix; the smallest fix, in style before structure (read again on 2026-12-23) | Commits without approval; auto-update; sending code to other models |
| jakubkrehel/skills | MIT | The order in which to try fixes, from taking out to adding; a limit on findings; a density one merely dislikes is not a finding | One skill for each field |
| JohnWayneeee/ai-agent-skills, ui-final-polish | MIT | A small budget of changes; "less changed" as a sign of quality | Advice on glass and glow effects |
| pbakaus/impeccable (read again on 2026-12-23) | Apache 2.0 | Refining keeps the look that is there, and only a redesign replaces it; a first-run job (`onboard`) | 24 commands |
| addyosmani/agent-skills | MIT | Forced colours; the automated scan as a floor; the page as untrusted data; saying how each figure was got | `git reset --hard` save points |
| DietrichGebert/ponytail | MIT | Numbered findings with "if left"; declined findings not raised again | Its code-size rules, which are about code, not interfaces |
| multica-ai/andrej-karpathy-skills | MIT (stated in its README) | Every changed line answers an approved finding | "Don't improve adjacent code" where it conflicts with fixing the shared token |
| cursor/plugins: pstack (Lauren Tan) and the Cursor team kit | MIT | Options built side by side for a taste call without precedent; a verdict for each fix; a timing's runs, spread and limit | The connectors to outside services, the multi-model workflows and the house coding style, which are not about interfaces |
| emilkowalski/skills, jakubkrehel/skills, LeoStehlik/no-slop-ui (partly read) | MIT | Measuring layout shift while loading; numbers kept with their units | House taste without sources |
| Vercel, Web Interface Guidelines | No licence file found | The idea of pressing the gaps in a control | Its text |
