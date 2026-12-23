# App standards: the baseline a surface is checked against

Load this first. Check each surface against it: the names on its controls, where its controls
sit and how they behave, and its numbers. A line that differs from this baseline needs a reason
(the project's own rule, or a source that says otherwise); if there is none, it gets fixed.

Each standard names its source in brackets; the keys are listed at the end. "Common practice"
means no guideline sets it, but the major apps agree. Apps rename things between versions: when a
name matters, open the current app and check.

## Contents

1. Names: settings and controls
2. Names: the test, and real renames
3. Placement: where things live
4. Behaviour: controls and patterns
5. States and edges
6. Baseline numbers
7. Sources

## 1. Names: settings and controls

Use the standard name. Avoid the names in the last column: they are invented, vague, or a
developer's word for the thing.

| Thing | Standard name | How the big apps word it | Avoid |
|---|---|---|---|
| Theme setting | Theme (or Appearance): Light, Dark, System setting | Windows: "Choose your mode" Light, Dark. Office: "Use system setting". macOS: Appearance Light, Dark, Auto. iOS: Automatic. Google apps on Android: "System default". GitHub: "Sync with system". Slack: "Sync with OS setting". Notion: "Use system setting" | "By the computer", "Auto-detect", "Follow host", "OS mode" |
| Less animation | Reduce motion | Apple (iOS, macOS): "Reduce motion"; the CSS feature is `prefers-reduced-motion` [MDN]. Windows: "Animation effects" (on or off). Android: "Remove animations" | "Still view", "Calm mode", "Static mode" |
| Alerts | Notifications | Windows, macOS, iOS, Android, Slack, GitHub all say Notifications | "Pings", "Alerts center", "Nudges" |
| The preferences page | Settings | Windows: Settings. macOS 13 and later: "System Settings" and an app's "Settings..." menu item [Apple HIG]. Android, Google, Slack, Linear, Notion: Settings | "Preferences" (older macOS only), "Options" (older Windows only), "Config", "Setup" when it is settings |
| Leaving an account | Sign out (pair: Sign in) | Microsoft and Google: "Sign in", "Sign out" [MS style]. Pick one pair and keep it; macOS uses "Log Out" for the computer session | Mixing "Log in" with "Sign out"; "Exit", "Disconnect" for an account |
| Keep changes | Save (or "Save changes") | Dialogs and forms that do not apply as you go [Apple HIG, Material 3] | "Submit", "Apply" unless changes really apply without closing, "OK" for saving |
| Leave without changes | Cancel | Every platform | "Discard" unless changes are thrown away; "Never mind" |
| Finish a task or close a sheet after edits that already applied | Done | iOS and macOS sheets; Google apps | "Finish", "Complete", "Close and save" |
| Destroy something | Delete [MS style] | Permanent, or to the bin | "Remove" for a permanent delete; "Erase", "Purge", "Nuke" |
| Take out of a list, keep the thing | Remove [MS style] | "Remove from list", "Remove member" | "Delete" when the thing still exists elsewhere |
| Reverse the last action | Undo | Every platform; Gmail and Google Docs show it in a message after the action | "Revert" for one action, "Go back" |
| Find by text | Search (placeholder: "Search" or "Search projects") | Every platform | "Find stuff", "Type to look", "Query" |
| Narrow a list | Filter | Material 3 filter chips; GitHub, Linear, Notion | "Refine", "Scope", "Facets" in the interface |
| Order a list | Sort (options: "Newest first", "Name") | Linear, Notion, GitHub ("Sort"), Google Drive ("Sort by") | "Arrange", "Rank by" unless it is a ranking |
| Reveal more of a list | Show more, or Show all (with the count: "Show all 42") | Google search and apps, GitHub, Slack | "Load more" in a list that is already loaded, "Expand list", "More..." alone |
| Sidebar toggle | Collapse sidebar and Expand sidebar (or Hide and Show sidebar); pick one pair | Linear: Collapse, Expand. Notion: Close sidebar. VS Code: Toggle (in its command list only) | "Minimize nav", "Shrink", an unlabeled toggle with no tooltip |
| Dismiss | Close | The X button's name and tooltip on every platform | "Exit", "Dismiss", "Hide" for a dialog |
| Go to the previous screen | Back | Every platform | "Return", "Previous page" in navigation |
| Nothing here yet | An empty state that says what will fill it and how: "No projects yet. Create one to get started." [NN/g empty states, Atlassian] | Linear, GitHub, Notion | "No data", "Nothing to see here", "Empty" |
| Something failed | What happened, why if known, and what to do: "Couldn't save. Check your connection and try again." [NN/g errors, MS style] | | "Error", "Oops!", "Something went wrong" with no cause, codes without words |
| Loading | A spinner or skeleton; words only when it takes long: "Loading projects..." | | "Please wait", "Hang tight" |
| Copy a link | Copy link, then "Copied" or "Link copied" | GitHub, Google, Slack, Notion | "Share URL", "Grab link" |
| Try again | Try again (or Retry) | Google, Microsoft, Apple | "Reattempt", "Redo" |
| Keyboard help | Keyboard shortcuts | GitHub, Linear, Gmail, Slack (often opened with "?") | "Hotkeys", "Keybinds" in the interface |

## 2. Names: the test, and real renames

A name passes if a person who has never seen the app, but uses Windows, a Mac or a phone every
day, knows what it does from the name alone. When a setting or control exists in the operating
system or in the big apps, use their name: users already know it.

Real renames from a production pass, each a name that failed this test:

| Was | Became | Why |
|---|---|---|
| By the computer | System setting | The OS and Microsoft's own apps say "Use system setting" |
| Still view | Reduce motion | Apple's name for the same setting, and the CSS feature's name |
| Beside other reviewers | Compared with other reviewers | Says what the figure is; "beside" is a position, not a meaning |
| About level | About the same | Plain speech; "level" read as a game level |
| Writes without notes this season, for comparison | Notes off this season (plus one line of why, nearby) | The state in three words; the reason goes in a line under it, not in the label |

Signs a name needs the test: it is a metaphor ("Still view"), a preposition doing a noun's job
("Beside..."), the team's internal word, a whole sentence in a label, or a word that means
something else elsewhere in the app.

## 3. Placement: where things live

| Kind of thing | Where it goes | Source |
|---|---|---|
| Set once and kept (theme, notifications, motion, defaults, account) | Settings | Every platform; [Apple HIG] app menu "Settings..." |
| How the current view looks (zoom, layout, density, sort, show or hide panels, full screen) | A View menu, or the view's own toolbar | macOS and Windows menu bars; VS Code, Figma, Google Docs |
| Acts on the current content (new, share, export, filter) | The toolbar or header of that content | Common practice |
| The main action of the page | One primary button, where the eye lands first (top right of the header, or the end of a form) | [Atlassian buttons], [Primer] (one primary per view) |
| Rare or dangerous actions (delete project, reset) | Lower down, often in a "More" menu or a separate section at the end of Settings | GitHub "Danger zone", Linear, Vercel |
| Account (profile, sign out) | The avatar menu, top right or bottom of the sidebar | Google, GitHub, Slack, Linear |
| Help, shortcuts, what's new | A help menu or "?" button | GitHub, Linear, Notion |
| The state of a thing (open, failed, no key, draft) | A tag on the same line as the thing's name, right after it | GitHub (a pull request's "Open" by its title), Stripe, Linear |
| The name of a thing on a map, scene or canvas | On or over the thing, always, for every thing of a kind that can be pressed; a quieter style for the less important, never no label | [NN/g icons]; Google Maps ("Opening soon" beside the name) |

Rules that follow from the table:

- One primary (filled, accent-coloured) button per view. Others are secondary or quiet.
- Related controls sit together: the filter beside the list it filters, the action beside its
  object.
- One mode at a time: two toggles that cannot both be on are one choice (a segmented control or
  radio group).
- Menus open under their own trigger, aligned to its edge. Triggers in a row that open menus in
  different places, or that look alike but do different kinds of things, confuse.
- Settings that apply at once (toggles, theme) need no Save button [Apple HIG, Windows Settings].
  Forms that apply on submit have Save and Cancel.
- One way to reach each thing from the navigation; a second way (search, a shortcut, a link in
  context) is fine, two menus that both hold it are not.

### Checking placement: every control, every page

For each control, ask: is it in the category and place a user would look for it? Real misplaced
cases from one app: graphics quality, motion and sound sat in a 3D view's View menu (they are
preferences, set once: Settings); a queue of upcoming briefs sat under an unrelated panel (it
belongs beside the thing it feeds). Three quick methods, from information-architecture research:

1. **Inventory.** List every control with its current home (menu, page, panel) and its kind:
   preference, view command, action on content, navigation. Any kind in the wrong home from the
   table above is a finding. Any control reachable from two unrelated homes is a finding.
2. **Quick tree test.** Write the navigation as a plain text tree (menus, pages, sections; no
   visual design). Write 8 to 10 tasks as scenarios that avoid the labels' own words ("You want
   the app to stop animating"). For each, walk the tree as a newcomer would and note the first
   place you would look. Where the first guess is wrong, the label or the location is. Tree
   testing evaluates a hierarchy this way, with real participants when you can get them, and
   reports success and directness (whether people went straight there) [NN/g tree testing].
3. **"Where would you look for X?" walk-through.** On the running app, for each task, start
   from the home screen and follow the information scent: does each label on the way promise
   the target? A label that does not, or a target behind a vague word ("More", "Tools",
   "Misc"), fails [NN/g information scent; NN/g findability tests].

When the right grouping is unclear (a new section, a reorganised menu), ask the owner to sort
the items into groups and name them (a card sort): it shows how users think the items belong
together, and a tree test then checks the result [NN/g card sorting]. Write every move in the
pass record, with the method that settled it.

### What matters most is easiest to reach

The checks above ask whether each thing is where people look. This asks whether the right things are easy. Once for the whole app, before any fix, fill
the record's "Features" table:

1. **List the main features,** the ones in menus and Settings too. For each: how often it is used, by whom, and what it costs them if it is missed. Usage data settles
   this if there is any; then the owner; otherwise it is a guess, and says so. Show the owner the order and ask them to correct it.
2. **Say how each one stands now:** presses from the page people arrive at, and how much it draws the eye. The scan's `stands out most` line gives the
   loudest controls; a fill, size and place on the first screen are measured, pictures and movement are not.
3. **Compare the two orders.** Each mismatch is a finding: used daily and two presses down in "More"; used once, and the loudest button on the page. Raise one,
   quieten the other. Something rare and dangerous stays low, however much it matters.

Often used means easy to reach. Rare but vital (an emergency number, export, cancel) means easy to **find**: one plain name, in the place people look first.

**Then three to five whole jobs, from arriving to finished,** across every page they touch, in the "Jobs" table. Give a fresh agent, who has not read the code
or your findings, the job in the user's words and a browser. Before each press it says where it would look and what it expects. Write where it looked
first, its presses, wrong turns and stops, against the fewest presses that would do. A wrong first look is a finding about a name or a place. A simulated user finds what is hidden or confusing. It does
not know what real people care about: say so, and recommend watching a few.

**A gap in a summary leads to where it is filled.** "Choose a sailing", as a link, not "No sailing chosen". It takes the person to the field and
puts the keyboard there. The same for an empty address in a checkout or a missing detail in a profile. (Case: of four versions of a booking
page, the owner's favourite was the one that did this.)

## 4. Behaviour: controls and patterns

**Buttons.**
- Primary: filled with the accent colour. Secondary: a quiet neutral or tonal fill, or a
  fill with a border. Tertiary: text only. Outline-only secondaries often look hollow or
  disabled; most production apps fill them (GitHub's default button, Material 3 "filled tonal",
  Linear, Slack). [Material 3 buttons], [Primer]
- Text buttons over unlabeled icons. NN/g finds only home, print and search (magnifier)
  recognised almost universally, and says an icon needs a visible text label [NN/g icons]. In
  practice apps also leave close (X), settings (gear), back (arrow) and more (three dots) bare
  (common practice). Every other action gets a word. Every icon-only button has a tooltip and an
  accessible name.
- Destructive actions are confirmed or undoable. Prefer undo for everyday deletes (Gmail, Google
  Drive, Slack); confirm with a dialog only when the loss is big or cannot be undone, and name
  the action on the button ("Delete project", not "OK") [NN/g confirmation].

**Sidebars.**
- Collapses to an icon rail, not to nothing, when the app has a handful of top-level places
  (Gmail, Material 3 navigation rail, VS Code's activity bar). Icons centred in the rail, the
  same size, with the label as a tooltip.
- The toggle is a chevron on the sidebar's edge or a button at its top, and a keyboard shortcut
  ("[" in Linear and Jira; Ctrl+B in VS Code; Ctrl+\ in Notion).
- Resizable by dragging its edge, with a minimum and maximum width; the cursor changes on the
  edge (Slack, Linear, VS Code, Notion).
- The current page is marked with a fill, not only a colour change of the text.

**Filters and selection.**
- Filter chips fill when selected, often with a check mark [Material 3 chips]; unselected ones
  are outlined or quiet. A selected state is never shown by colour alone [WCAG 1.4.1].
- Segmented controls and tabs show the selected item with a fill or an underline, and the
  hover state of a neighbour must not touch or merge with the selected one.

**Tooltips.**
- Inverse colours (dark on a light theme, light on a dark theme) [Material 3 tooltips].
- A short delay on hover (about half a second) and they also appear on keyboard focus.
- Dismissible with Escape, hoverable, and they stay while hovered [WCAG 1.4.13].
- Never the only place information lives; touch screens have no hover [NN/g tooltips].

**Sortable lists.**
- The whole row lifts (a raised surface or shadow) and follows the pointer; the others slide to
  make room; a drop outside the list puts the row back. Atlassian, Trello, Linear, Todoist.
- The drag starts only after the pointer moves a few pixels (about 5 px), so a click is still a
  click (common practice; drag libraries such as dnd-kit set this with an activation distance).
- Every drag has a single-press alternative: move up and down buttons, or a "Move to" menu
  [WCAG 2.5.7], [Atlassian drag and drop].

**Fields.**
- In a dark theme, fields sit a step lighter than the surface they are on [Material 3 text
  fields: filled fields use a higher surface tone]. A field the same colour as its surface reads
  as plain text.
- The field's edge or fill stands 3:1 from what is around it [WCAG 1.4.11].
- A visible label above the field; the placeholder is an example, never the only label.
- A secret (password, API key, token) is masked, with an eye icon button inside the field's
  trailing end that shows and hides it; the button has an accessible name ("Show key", "Hide
  key") and a tooltip. Not a separate "Show" button beside or under the field (Material 3 text
  fields: trailing icon; GitHub and Stripe sign-in; common practice).
- A field and its one action share a row and a height (the field grows, the button keeps its
  size): GitHub's and Vercel's settings forms, Primer's input group. A lone button on a row of
  its own under a field reads as detached.
- No native control is left in the browser's own style beside styled ones: every field wears the
  app's field tokens (edge, radius, fill, height, focus).

**Menus and dialogs.**
- Escape closes; a click outside closes a menu; focus returns to the trigger.
- A dialog is centred, has a title that names the task, and puts the main action last in the
  button row (Windows and the web) or on the right (macOS).
- Keyboard: Tab between controls, arrow keys within a menu, tab list or list.

**Lists and tables.** Sort every column both ways: priority, status and size sort by rank, not by letter. Show the
  number of results and update it when filtered. table-scan.js.
- A list on a summary page is capped (often 5 to 10 rows) with "Show all" to the full list.
- Numbers right-aligned with tabular figures; text left-aligned; the header row sticks when the
  table scrolls. For figures, verdicts and statistics, see data-display.md.
- A row that opens something shows a hover fill and a pointer over its whole width.

**Notices and status.** A thing's own state goes on its own row or card, where people look for that thing: a small symbol, the new fact
first ("10 min late, leaves 15:40"), in words as well as colour. Gatwick's flight board has a status on every row; CalMac puts a coloured
strip on each route's card.
- A bar across the whole content is only for what affects everything. One line: a symbol, a few bold words, a link to the detail
  (CalMac, BC Ferries). It is as wide as what it sits on (layout-scan.js, `notices`).
- The point comes first and the reason after it. Never a paragraph in a box. (Case: a delay was told in three sentences, in a box that
  stopped two thirds of the way across the timetable it was about; "10 to 25 minutes" was in the second sentence.)
- When all is well, say little. (Opened 2026-12-23. No airline's own page could be read.)

**Ratings.** A star, the score and the count together, linked to the reviews: "★ 4.5 (8 reviews)", beside the name or the author.

**Feedback and loading.**
- Under about 0.1 s: no indicator. Up to about 1 s: none, or a subtle one. Longer: a spinner
  or skeleton. Over about 10 s: progress and a way to cancel [NN/g response times].
- Each action shows it worked: the state changes, a short message, or undo.

## 5. States and edges

Production apps are judged on the states nobody designs on purpose. Check each page in each of
these, and capture them.

- **Empty.** Every list, table and panel has an empty state that says what will fill it and
  offers the action that fills it [NN/g empty states]. A first-time account is the worst case:
  open the app as a new user.
- **First run.** The first screen a new user sees has one clear thing to do. Prefer help in
  context (an empty state, a hint beside the control) to an up-front tour; any tour can be
  skipped and never comes back uninvited [NN/g onboarding].
- **Loading.** A skeleton for content that has a known shape, a spinner for a short action,
  progress with a way to cancel for a long one [NN/g skeleton screens, NN/g progress
  indicators]. Nothing jumps when the data arrives.
- **A long job shows itself on every page:** what is running, how far, what it waits for, and Stop. Its end is said there too.
- **A choice made again and again is remembered.** (Case: the same boxes had to be unticked on every visit.)
- **Error.** Errors appear next to their cause (a field, a row, a panel), say what happened and
  what to do, and keep what the user typed [NN/g form errors]. Test with the network off and the
  server stopped.
- **Status messages.** "Saved", "3 results" and similar are announced to screen readers without
  moving focus [WCAG 4.1.3].
- **Long and odd content.** Paste a 120-character name, a word with no spaces, a number in the
  millions, and an empty optional field. Text wraps or truncates with an ellipsis and the full
  text available (tooltip or detail view); no overflow, no layout break (common practice).
- **Zoom and narrow windows.** The page works at 200% text size and reflows without sideways
  scrolling at 320 CSS px wide, for apps that are not inherently two-dimensional [WCAG 1.4.4,
  1.4.10]. At minimum, check every window size the owner and their users really use.
- **Light and dark parity.** Every state above is checked in both themes; a state built once
  usually looks right in one theme only (common practice).
- **Keyboard.** Focus order follows reading order [WCAG 2.4.3]. Shortcuts are shown in tooltips
  and menus and listed in a "Keyboard shortcuts" panel (often "?"). A single-key shortcut
  (like "[") must be possible to turn off or remap, or work only when the relevant part has
  focus [WCAG 2.1.4]. Labels match the
  visitor's system: no ⌘ on Windows.
- **Unsaved work.** Leaving a page or closing a dialog with unsaved changes asks first, or saves
  a draft (common practice).
- **Destructive actions.** Undo for everyday deletes; a confirmation naming the object and what
  is lost for permanent ones [NN/g confirmation].
- **Place and history.** The URL reflects the page and its main state (tab, filter, selected
  item), so reload, Back and a shared link land in the same place (common practice). Each page
  has its own title [WCAG 2.4.2].
- **Speed.** Largest content drawn within 2.5 s, response to a click within 200 ms, layout
  shift under 0.1 (Core Web Vitals "good" thresholds) [web.dev vitals]. Hover and press feedback
  is immediate even when the action is slow.
- **One name per thing.** Build a glossary of the app's nouns and verbs and check every page
  against it (see wording.md); inconsistency breaks the "consistency and standards" heuristic
  [NN/g consistency].

## 6. Baseline numbers

| What | Baseline | Source |
|---|---|---|
| Interface text (labels, buttons, table cells) | 14 px minimum; 12 px only for secondary meta (timestamps, counts) | Common practice; Material 3 body medium and label large are 14 |
| Reading text (paragraphs, help) | 16 px | Common practice; Material 3 body large 16; iOS body 17 pt [Apple HIG] |
| Text contrast | 4.5:1; large text (24 px, or 18.66 px bold) 3:1 | [WCAG 1.4.3] |
| Control edges, focus rings, icons that carry meaning | 3:1 against what is next to them | [WCAG 1.4.11] |
| Pointer targets | 24 by 24 CSS px minimum, or spaced so a 24 px circle fits | [WCAG 2.5.8] |
| Touch targets | 44 by 44 pt (Apple), 48 by 48 dp (Material) | [Apple HIG], [Material 3] |
| Spacing | Steps of 4 px, mostly 8 px multiples; more space between groups than inside them | Material 3 and Atlassian use a 4 and 8 px grid |
| Row heights | 32 to 40 px for dense desktop lists and tables; 48 px default | [Carbon data table] sizes 24, 32, 40, 48, 64 |
| Control heights | One height for buttons, fields and selects in a row (often 32 or 36 px on desktop) | Common practice |
| Line length | 45 to 75 characters for paragraphs, counted on a drawn line; over 85 is a finding | Common practice; typography texts |
| Transitions | 50 to 150 ms for hover and press; 150 to 250 ms for menus and small changes; up to about 400 ms for large moves | [NN/g animation]; Material 3 duration tokens |
| Motion preference | Large motion off, or replaced by a fade, under `prefers-reduced-motion` | [MDN], [WCAG 2.3.3] |
| Focus | Always visible on keyboard focus, never removed without a replacement | [WCAG 2.4.7] |
| Focus not hidden | A focused control is not covered by a sticky header, footer, banner or chat button | [WCAG 2.4.11] |
| Sticky and fixed bars | Together under about 25% of the screen, also on a phone on its side | A working number from this skill, not a standard |
| Loading speed | The largest thing drawn within 2.5 s, measured on a phone profile with a slow line and a slowed processor | web.dev, Largest Contentful Paint |
| 200% text | On a phone profile set `text-size-adjust: 200%` on `html`: nothing is cut and the page does not slide sideways; wide tables get their own scroll box | A desktop window ignores this setting |
| Forced colours | In Windows contrast themes (`forced-colors: active`) every control edge, focus ring, selected state and meaningful icon still shows; nothing is told apart by background colour alone | [MDN forced-colors] |

## 7. Sources

- [WCAG 1.3.5, 1.4.1, 1.4.3, 1.4.4, 1.4.10, 1.4.11, 1.4.13, 2.1.4, 2.3.3, 2.4.2, 2.4.3, 2.4.7,
  2.4.11, 2.5.7, 2.5.8, 3.2.6, 3.3.1, 3.3.3, 3.3.7, 3.3.8, 4.1.3]: Web Content Accessibility
  Guidelines 2.2, https://www.w3.org/TR/WCAG22/ (each criterion has an "Understanding" page at
  https://www.w3.org/WAI/WCAG22/Understanding/)
- [MS style]: Microsoft Writing Style Guide, https://learn.microsoft.com/style-guide/ (see the
  A to Z word list entries for delete, remove, sign in, sign out)
- [Apple HIG]: Apple Human Interface Guidelines,
  https://developer.apple.com/design/human-interface-guidelines/ (accessibility, buttons, the
  menu bar, layout)
- [Material 3]: Material Design 3, https://m3.material.io/ (buttons, chips, navigation rail,
  text fields, tooltips, motion)
- [Atlassian buttons], [Atlassian drag and drop]: Atlassian Design System,
  https://atlassian.design/ (button usage; Pragmatic drag and drop design guidelines)
- [Primer]: GitHub Primer, https://primer.style/
- [Carbon data table]: IBM Carbon, https://carbondesignsystem.com/components/data-table/usage/
- Microsoft Fluent 2, https://fluent2.microsoft.design/
- [NN/g icons]: Nielsen Norman Group, "Icon Usability", https://www.nngroup.com/articles/icon-usability/
- [NN/g errors]: "Error-Message Guidelines", https://www.nngroup.com/articles/error-message-guidelines/
- [NN/g empty states]: "Designing Empty States in Complex Applications",
  https://www.nngroup.com/articles/empty-state-interface-design/
- [NN/g tooltips]: "Tooltip Guidelines", https://www.nngroup.com/articles/tooltip-guidelines/
- [NN/g confirmation]: "Confirmation Dialogs Can Prevent User Errors",
  https://www.nngroup.com/articles/confirmation-dialog/
- [NN/g response times]: "Response Times: The 3 Important Limits",
  https://www.nngroup.com/articles/response-times-3-important-limits/
- [NN/g animation]: "Executing UX Animations: Duration and Motion Characteristics",
  https://www.nngroup.com/articles/animation-duration/
- [NN/g onboarding]: "Onboarding Tutorials vs. Contextual Help",
  https://www.nngroup.com/articles/onboarding-tutorials/
- [NN/g skeleton screens]: https://www.nngroup.com/articles/skeleton-screens/
- [NN/g progress indicators]: https://www.nngroup.com/articles/progress-indicators/
- [NN/g form errors]: "10 Design Guidelines for Reporting Errors in Forms",
  https://www.nngroup.com/articles/errors-forms-design-guidelines/
- [NN/g consistency]: "Maintain Consistency and Adhere to Standards",
  https://www.nngroup.com/articles/consistency-and-standards/
- [web.dev vitals]: "Web Vitals", https://web.dev/articles/vitals
- [NN/g tree testing]: "Tree Testing: Fast, Iterative Evaluation of Menu Labels and Categories",
  https://www.nngroup.com/articles/tree-testing/
- [NN/g card sorting]: "Card Sorting: Uncover Users' Mental Models",
  https://www.nngroup.com/articles/card-sorting-definition/
- [NN/g information scent]: "Information Scent: How Users Decide Where to Go Next",
  https://www.nngroup.com/articles/information-scent/
- [NN/g findability tests]: "Low Findability and Discoverability: Four Testing Methods to
  Identify the Causes", https://www.nngroup.com/articles/navigation-ia-tests/
- [MDN forced-colors]: MDN, `forced-colors`,
  https://developer.mozilla.org/en-US/docs/Web/CSS/@media/forced-colors
- [MDN]: `prefers-reduced-motion`,
  https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion
