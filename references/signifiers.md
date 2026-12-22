# Signifiers: what emphasis means, and checking it is consistent

Load this for any page with bold, coloured, tinted or highlighted text, and for activity feeds,
logs and tables of computed values. A signifier is a perceptible cue that tells users how to use
something: that it can be clicked, that it will change, that it has more behind it. Users learn
an app's cues fast and then rely on them; a cue that means two things, or nothing, makes them
hunt and click wrongly.

## Contents

1. What the research says
2. The rules: one meaning per kind of emphasis
3. Activity feeds and logs
4. Computed and changing values
5. What games do
6. The audit
7. Finding the words worth emphasising
8. Sources

## 1. What the research says

- **Weak cues cost time.** In NN/g's eyetracking study of 71 users, pages whose clickable
  elements had weak or absent cues (flat buttons, links styled like plain text) took about 22%
  longer and drew more fixations, and some users clicked a heading they took for the link
  [NN/g flat UI].
- **Clickable things must look clickable, consistently, and static things must not.** One link
  style throughout; "static items should not have the same color as hyperlinks"; users should
  never have to scrub the screen with the pointer to find what is clickable [NN/g clickable
  elements].
- **Emphasis draws the eye before reading.** Colour, weight and size are seen pre-attentively, so
  each use of them competes for attention; use them for what the user needs first [NN/g
  preattentive].
- **Games teach the same lesson at scale.** Strategy games with deep systems mark every term
  that has more behind it, and let the player open it in place (section 5).

One app owner's rule, tested against this: "highlighted values are calculated or can change;
bold names are clickable; emphasis that is neither misleads". The research supports the
principle (every cue has one meaning, applied everywhere) and the last clause strongly. The
exact mapping is a convention each app sets; the one below matches what the production apps
and games named here do, so it is the default.

## 2. The rules: one meaning per kind of emphasis

| Cue | Means | Must have |
|---|---|---|
| Link style (accent colour, or underline on hover) | Opens something: a person, an object, a page | A real target; the same style everywhere; a pointer cursor; focusable |
| Bold or medium weight on a name inside a sentence | An entity the user can open (person, item, project) | It is a link to that entity |
| Bold in a heading or a table's first column | Structure: what this group or row is about | Nothing else; it is not a link unless the row opens |
| Tint, dotted underline or info mark on a value | Computed, or has an explanation behind it | A tooltip or popover that says how it is worked out |
| A "live" mark, a timestamp, or a change indicator (arrow, +/−) | The value changes over time | The comparison it changed against ("vs last week") and when it was updated |
| Accent fill | Selected, or the primary action | Only those two uses on a page |
| Semantic colour (red, amber, green) | Error, warning, success | An icon or word as well, never colour alone [WCAG 1.4.1] |

Rules that follow:
- **Every emphasised thing is one of: clickable, a heading, a computed or changing value, a
  selected state, or a status.** Anything else is decoration; remove the emphasis.
- **No look-alikes.** A bold name that does not open, or a tinted value with no explanation,
  teaches users that the cue means nothing, and they stop trusting the real ones.
- **One style per meaning, across the whole app.** A person's name looks the same in the feed,
  in a table and in a sheet's title, and opens the same place.
- **Keyboard and touch too.** A link is focusable and works with Enter; a tooltip that explains
  a value also opens on focus or tap, not only on hover [WCAG 1.4.13].

## 3. Activity feeds and logs

In production activity feeds, the names of people and objects in each line are links to them:
GitHub's feeds and timelines link users, repositories, issues and pull requests; Linear's
activity links people and issue IDs; Slack makes @mentions and #channels clickable; Jira's
activity links people and issue keys (common practice; check the current app).

So in a feed line such as "Teo reached level 4":
- "Teo" is styled as an entity link and opens Teo (a profile, a side sheet).
- The event text ("reached level 4") is plain.
- A changed value worth checking ("level 4") may link to where it is shown, or carry a tooltip.
- Times are quiet and, if useful, link to the event's own view.
- If nothing in a line can be opened, nothing in it is bold.

## 4. Computed and changing values

- **Mark a derived figure and make its working one step away.** A dotted underline, an info mark
  or a tint, with a tooltip or popover giving the formula and its inputs; a folded "How is this
  calculated?" for a whole table (data-display.md). Stripe documents each dashboard metric's
  formula with a worked example [Stripe].
- **Show change against something named.** "+12% vs previous 30 days", not a bare arrow.
- **Say when a live value was last updated** ("Updated 2 min ago"), and avoid making values that
  update often flash or jump.
- **Break a total into its parts on demand.** A score built from parts shows the parts on hover
  or click, with the sign of each (section 5's games do this for every number).

## 5. What games do

- **Paradox strategy games** (Crusader Kings III, Victoria 3) use nested tooltips: every
  important term is highlighted, hovering opens its tooltip, and terms inside that tooltip are
  highlighted again. Victoria 3's developers describe using them both for game concepts and for
  detailed breakdowns of numbers [Paradox Victoria 3 diary 29]. The lesson: highlight means
  "there is more behind this", consistently, and the breakdown of a computed number is one
  hover away. A design write-up suggests keeping the depth to two or three levels [Ardeljan].
- **MMO chat links** (World of Warcraft and others): shift-clicking an item puts a coloured,
  bracketed link in chat; clicking it opens the item's tooltip. Names and items in chat are
  entities you can open, styled so they cannot be mistaken for plain text [Engadget].
- **Civilization VI**: right-clicking an item in the tech or civics tree opens its Civilopedia
  entry; players asked for the same from every mention [CivFanatics]. The lesson: every name of
  a thing should lead to its explanation.
- **Stat tooltips**: RPG and strategy stat screens show each stat's sources (+2 from X, −1 from
  Y) on hover. A total with no breakdown reads as arbitrary.

For screenshots of how specific games lay this out, see the Game UI Database (sources.md).

## 6. The audit

Run on each page, in each theme:

```
1. List every bold, coloured, tinted, underlined or highlighted element on the page
   (scan by eye, or query computed styles: font-weight >= 600, color != body text colour,
   background-color != surface, text-decoration).
2. For each, write which one it is:
   clickable  | heading | computed or changing value | selected | status
3. Check each against its row in the table in section 2:
   - clickable: it opens something, with the shared link style, by pointer and keyboard;
   - heading: it is structural and not a link unless its row opens;
   - computed or changing: it has its explanation or comparison one step away;
   - selected or status: accent or semantic colour, with a word or icon as well.
4. Anything that is none of these: remove the emphasis.
5. Anything clickable that is not emphasised: give it the link style.
6. Check the same kind of thing looks the same on every page (a person's name, a value).
```

Record the findings in the pass record as "signifier: <element> was <cue> with no <meaning>;
now <fix>".

## 7. Finding the words worth emphasising

The audit in section 6 starts from what is already emphasised. This one starts from the plain
text, and finds the words that should be: a pass that only removes wrong emphasis leaves pages
flat, with every name of a thing as dead text. Real case: a person's panel read "Associate at
Design team." in plain words; the team has its own colour and its own panel, and nothing on
the line said so or led there. The app's owner had to ask for it.

**What earns emphasis in running text: a named thing that has a place.** Nothing else. Not
adjectives, not verbs, not a state word ("Idle"), not a number (those have their own rows in
section 2).

1. **List the app's entities once**: every kind of thing that has its own page, panel or place
   (a person, a team, a project, a file, a place), and the identity mark each kind already has
   elsewhere in the app (an avatar, a colour chip, an icon). Write the list in the pass record.
2. **On each surface, read every sentence and label for a mention of one by name.** A proper
   name ("Design team", "Dara Novak", "Invoice 24"), not the kind ("the team", "an invoice").
3. **Each mention becomes that entity's link, with its mark before the name**, in the one
   entity style used everywhere (section 2: "one style per meaning"). The mark is the entity's
   identity, the same wherever it appears; a colour chip says which, never how good.
4. **Then cut, so it is not bulk.** Leave a mention plain when:
   - the surface is that entity's own (no link to where the reader already is);
   - the same entity is already linked in the same block (link the first mention);
   - it is inside a button, a link or a heading that opens something else;
   - the line already has its one emphasis, and this is not the thing the reader is most likely
     to go to next. One emphasis per line; in a line with two entities, the one the line is
     about stays plain if it is the surface's subject, and the other is the link.
5. **Check the count.** A block of five lines with more than two or three links has become a
   paragraph of links: go back to step 4. A table column of the same entity kind is one column
   of links, which is fine (it is the row's name).
6. **Give a bare panel its introduction before its exit.** A panel whose only content is a
   one-line fact and a button to "open the full page" makes the reader leave to learn anything.
   Show the two or three facts that answer "who or what is this?" (a portrait or mark, a role, a
   one-line description), then the button. Not scores, and not everything on the full page.

The test for each word: *does this name have a "there", and could the reader want to go there
from here?* Yes: link and mark. No: plain.

Record as "emphasis: <surface> named <entity> in plain text; now its link with its mark", and
"emphasis: left plain on <surface> because <reason from step 4>".

## 8. Sources

- [NN/g flat UI]: Kate Moran, "Flat UI Elements Attract Less Attention and Cause Uncertainty"
  (2017), https://www.nngroup.com/articles/flat-ui-less-attention-cause-uncertainty/
- [NN/g clickable elements]: "Beyond Blue Links: Making Clickable Elements Recognizable",
  https://www.nngroup.com/articles/clickable-elements/
- NN/g, "Flat Design: Its Origins, Its Problems, and Why Flat 2.0 Is Better for Users",
  https://www.nngroup.com/articles/flat-design/ ; NN/g's signifiers topic,
  https://www.nngroup.com/topic/signifiers/
- Don Norman, "Signifiers, not affordances", ACM Interactions 15(6), 2008.
- [NN/g preattentive]: "Dashboards: Making Charts and Graphs Easier to Understand",
  https://www.nngroup.com/articles/dashboards-preattentive/
- [Paradox Victoria 3 diary 29]: Victoria 3 Dev Diary #29, "User Experience", Paradox forum,
  https://forum.paradoxplaza.com/forum/developer-diary/victoria-3-dev-diary-29-user-experience.1506484/
- [Ardeljan]: Philip Ardeljan, "Tooltips in tooltips", https://philip.design/blog/tooltips-in-tooltips
- [Engadget]: "The ins and outs of chatlinks" (2009),
  https://www.engadget.com/2009-10-30-the-ins-and-outs-of-chatlinks.html
- [CivFanatics]: "How can this game still miss contextual help?",
  https://forums.civfanatics.com/threads/how-can-this-game-still-miss-contextual-help.600627/
- [Stripe]: Billing analytics, https://docs.stripe.com/billing/subscriptions/analytics
- [WCAG 1.4.1, 1.4.13]: https://www.w3.org/TR/WCAG22/
