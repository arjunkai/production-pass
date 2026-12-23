# AI tells: what makes an interface look AI-made or cheap

Load this when asking "does anything look AI-made or cheap?" Models asked to build an interface
with little direction drift to the most common patterns in their training data. Anthropic calls
this "distributional convergence" and names the usual result: Inter, purple gradients on white,
minimal animation [Anthropic 2025]. Users have seen thousands of these screens, so the patterns
read as "made quickly by a tool", not "made by a team that cares".

None of these is banned in every product. Each is a tell when it is a default: used everywhere,
for decoration, without carrying meaning. Each entry gives why it reads as cheap, what
production apps do instead, and a quick test.

## Contents

1. Visual tells
2. Structure and layout tells
3. Wording tells
4. Functional tells
5. Sources

## 1. Visual tells

**Emoji as icons.** Emoji in buttons, headings, nav and list bullets ("🚀 Launch", "✅ Done").
- Cheap because: emoji render differently on every OS, clash with the type, and say "no icon set
  was installed" [StrictThemes].
- Production apps: one icon set, one stroke weight, or no icon (see assets.md). Emoji only where
  users write them (messages, reactions).
- Test: search the source and the strings file for emoji outside user content.

**An icon on every heading, button and menu item.**
- Cheap because: icons that carry no meaning slow reading and dilute the ones that do; most
  icons are not understood without a label [NN/g icons]. A large rounded icon above every heading
  looks templated [Impeccable].
- Production apps: icons on navigation, toolbar buttons and universal actions; plain text
  elsewhere. Menus in Linear and GitHub mix icon and text-only items freely.
- Test: cover the icons. If nothing is lost, remove them.

**Purple-blue gradients and gradient text.**
- Cheap because: indigo and purple are the models' default accent, often traced (half in jest,
  by Tailwind's co-creator in 2025) to Tailwind UI's `indigo-500` buttons spreading through
  tutorials [prg.sh; Anthropic 2025]. Gradient text is decoration, not meaning [Impeccable].
- Production apps: one brand colour used sparingly on solid fills; text in solid colours.
- Test: search for `background-clip: text` and gradients on large surfaces; ask whether the accent
  is a choice or the framework's default.

**Glassmorphism and glows.** Frosted translucent cards, blurred backgrounds, coloured shadows
glowing round buttons and cards.
- Cheap because: they lower contrast over busy backgrounds, and the glow is the largest shadow
  preset tinted with the accent [NN/g glassmorphism; StrictThemes].
- Production apps: blur only on overlays that float over content (macOS sidebars and menus),
  opaque enough to keep text at 4.5:1; neutral, small shadows.
- Test: run the contrast scan; search for `backdrop-filter` and coloured `box-shadow`.

**Everything rounded and shadowed.** Every element a pill or a large-radius card with a soft
shadow.
- Cheap because: it is the generator's "friendly" default and erases hierarchy: if everything
  floats, nothing does [Refactoring UI; Impeccable; StrictThemes].
- Production apps: a small radius scale (often 4 to 8 px for controls, a little more for
  dialogs); shadows only on things that float (menus, dialogs, dragged items); borders or
  background steps for the rest.
- Test: list the distinct `border-radius` and `box-shadow` values. Many are a reason to look, not a fault: a
  well-made site may have ten. The fault is two values for the same role.

**Badges and pills everywhere.** Status chips on every row, "New", "Beta", "AI", counts on every
tab, uppercase micro-labels with wide letter spacing.
- Cheap because: when everything is tagged, tags carry no signal [Impeccable].
- Production apps: a badge for a state the user acts on (unread, failed, needs review); plain text
  for the rest.
- Test: count badges on the first screen. A badge with the same value on every row is noise.

**Sparkle marks.** ✨ on buttons, headings, empty states and success messages.
- Cheap because: the icon is ambiguous and over-used; it is neither clearly a star nor sparkles
  and is unlikely to be understood without learning it [NN/g sparkles].
- Production apps: if the product has AI features, one mark used only for them, with a label;
  never decoration.
- Test: every sparkle marks an AI feature and has a label, or it goes.

**Too many colours.** A new accent per section, a new grey per element, rainbow statuses.
- Cheap because: each element was decided alone [StrictThemes; Impeccable].
- Production apps: neutrals, one accent, and the semantic set (error, warning, success), all from
  tokens.
- Test: list distinct colours in computed styles; any not in the tokens is a finding.

**Side-stripe accents.** A thick coloured left border on cards, alerts and list items.
- Cheap because: the most over-used "design touch" in generated dashboards [Impeccable].
- Production apps: a tinted background, an icon, or a thin full border.
- Test: search for `border-left` wider than 1 px.

**Coloured lines as decoration.** An accent underline under a label, a tag or a heading; every link on
the page underlined in the brand colour.
- Cheap because: a line under words reads as a link, and dozens of bright lines pull the eye to
  nothing. An owner called them "random red lines".
- Production apps: body links underlined in a quiet version of the text colour, stronger on hover;
  the current tab marked with one line in the text colour; the accent kept for one job.
- Test: layout-scan.js, `accentLines`. Look at each one that is not a link: an error field or a brand rule is fine.

**Default type everywhere.** One default family at near-identical sizes (14, 15, 16 px), or
monospace to look "technical".
- Cheap because: no type scale was chosen [StrictThemes; Impeccable].
- Production apps: a type scale with clear steps; the system font or one well-made family for the
  interface; monospace only for code and aligned data.
- Test: layout-scan.js, `sizes`. Two sizes for the same role is the fault. Close sizes alone are not: all of twelve
  excellent sites measured had some.

**Decorative charts and stats.** A sparkline or ring that shows nothing a user needs, "hero
metrics" (big number, small label, gradient), invented statistics.
- Cheap because: it looks like data and is decoration [Impeccable].
- Production apps: a figure only when it is real, labelled and useful (data-display.md).
- Test: for each chart or big number, name the decision it supports.

## 2. Structure and layout tells

**Cards inside cards.** Every group in a bordered, shadowed box, nested two or three deep.
- Cheap because: every group gets a container by reflex [StrictThemes; Impeccable].
- Production apps: spacing and headings group content; one level of surface, dividers inside.
- Test: more than one level of nested bordered or shadowed containers is a finding.

**A marketing headline on a working page.** A landing-page hero (centred headline, subtitle, two buttons) at
the top of an app, or a headline over about three times the body size on an account, tool, docs or service page.
- Cheap because: it is a marketing template on a screen people work in [prg.sh; StrictThemes].
- Production apps: a left-aligned page title, the main action top right, content right below.
- Test: does the first screen show the user's own content, or a pitch?

**Identical card grids.** Three or six equal cards, each an icon, a heading and two lines.
- Cheap because: it is the generator's default section [prg.sh; Impeccable].
- Production apps: a list or table for things of one kind; varied sizes where importance varies.
- Test: would a list or table say the same in less space?

**Template chrome.** Small moves a generator repeats on every page: an arrow on the end of every
link and button ("View all →"), one word of each headline picked out in italic or a colour,
"01 / 02 / 03" on things that are not steps, every section fading and sliding up as it scrolls
in, and the stock palettes (cream with terracotta; near-black with an acid green).
- Cheap because: they are the generator's defaults, so they mark the page as generated
  [Anthropic frontend-design skill].
- Production apps: an arrow where the link leaves the page or moves on, numbers on real steps,
  motion on what changed, and the app's own colours.
- Test: does this mark say something here that its absence would not? A middle dot between meta
  items ("3 files · 2 min ago") is normal (GitHub, YouTube) and is not on this list.

**Greeting banners.** "Welcome back, Alex 👋" across the top of a tool.
- Cheap because: it pushes the work down and says nothing (common practice).
- Production apps: the work first; a greeting, if any, is small.

## 3. Wording tells

Filler and hype (seamlessly, unlock, elevate, supercharge, effortless, powerful, all-in-one),
exclamation marks, "Let's get started!", "Oops!", title case, coined names for things that have
standard ones, and sentences that restate the heading. The opposite tell is as common: text
squeezed into fragments ("Sat out", "Plain counts.") when the model was told to be brief. The list and rewrites are in wording.md
section 3; Wikipedia's "Signs of AI writing" catalogues the same patterns in prose [Wikipedia].
Test: read the page aloud. If it sounds like a launch announcement, rewrite it.

## 4. Functional tells

Generated interfaces often look finished and are not: no validation, no error states, no
required-field marks, no focus rings, no keyboard support [prg.sh]. Test: work through the states
in app-standards.md section 5; anything missing is a finding, however good the page looks.

## 5. Sources

- [Anthropic 2025]: Anthropic, "Improving frontend design through Skills" (12 November 2025),
  https://claude.com/blog/improving-frontend-design-through-skills
- [Anthropic frontend-design skill]: anthropics/skills, `frontend-design/SKILL.md` (Apache 2.0),
  https://github.com/anthropics/skills (its list of template moves to avoid)
- [prg.sh]: "Why Your AI Keeps Building the Same Purple Gradient Website" (26 October 2025),
  https://prg.sh/ramblings/Why-Your-AI-Keeps-Building-the-Same-Purple-Gradient-Website
- [StrictThemes]: "AI slop in UI: the tells, and how to check for them",
  https://strictthemes.com/guides/ai-slop-ui-tells/
- [Impeccable]: Paul Bakaus, the Impeccable skill's "DON'T" lists and absolute bans, and its
  quieter and distill commands, https://github.com/pbakaus/impeccable
- [Refactoring UI]: Adam Wathan and Steve Schoger, *Refactoring UI* (2018): fewer borders, a
  shadow scale tied to elevation.
- [NN/g icons]: "Icon Usability", https://www.nngroup.com/articles/icon-usability/
- [NN/g sparkles]: "The Proliferation and Problem of the Sparkles Icon",
  https://www.nngroup.com/articles/ai-sparkles-icon-problem/
- [NN/g glassmorphism]: "Glassmorphism: Definition and Best Practices",
  https://www.nngroup.com/articles/glassmorphism/
- [Wikipedia]: "Wikipedia:Signs of AI writing",
  https://en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing (the basis of the humanizer skill)
