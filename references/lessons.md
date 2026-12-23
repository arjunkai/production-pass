# Lessons from a real pass

Fixes asked for during the production passes of one working app, written as general checks.
That app had a dashboard and a 3D scene of the things it manages, so some cases come from a
scene; the rule under each is general. "The owner" is the person the app belongs to, who asked
for the pass. Each gives the rule, the real case in one line, and the fix. Run them on every page:
each is a mistake a working app makes easily and a production app does not. Where another
reference covers the rule in depth, it is named.

## Contents

- Layout and grouping: 1, 2, 6, 7, 13, 20, 24
- Controls: 3, 4, 5, 8, 9, 14, 17, 18, 21, 22
- Navigation and placement: 12, 16
- Settings and set-up: 15, 21, 23
- Words and figures: 10, 11
- Themes: 19, 30
- Maps, overlays and status: 25, 26, 27, 28, 29, 31
- Hardening and content: 32, 33, 34, 35, 36, 52 (references/hardening.md)
- Scenes, motion and live panels: 37, 38, 39, 40, 41, 42, 46, 47, 51, 55
- Labels, fields and tags: 43, 44, 45, 49
- Highlights and scene states: 48, 50
- Measuring and records: 53, 54, 56, 57, 59
- Things that wait on someone else: 58
- Density, lists and records: 60, 61, 62, 63, 64, 65, 66
- Sources and method: 67, 68
- States of a control: 69
- Websites and rechecking: 70, 71, 72, 73, 74, 75
- Drawings, hover and linked parts: 76, 77, 78, 79, 80

## The checks

**Which lessons apply.** Lessons 28, 30, 37, 38, 40, 42, 46 to 48, 50, 51, 54 and 55 are about
maps, canvases and 3D scenes: skip them on an app without one. The rest apply to any interface.

1. **Controls of different kinds get their own rows, next to what they are about.**
   Case: two disclosures and a checkbox sat side by side on one line, read as the same kind of
   thing, and opened in different places.
   Fix: one row per control; each control placed beside the content it changes.

2. **Lists show one item per line.**
   Case: a two-column label and value list squeezed long text into a narrow column.
   Fix: a single column, one item per line, the label above or before its value.

3. **Picked presets are tokens, suggestions are chips, and both are saved as their own field.**
   Case: topics to pick were plain grey buttons that silently wrote into a free-text box.
   Fix: picked items shown as tokens with a remove button; suggestions as light chips with a
   plus; the picked list stored as its own field, separate from the user's own words.

4. **Selected is the filled one.**
   Case: a selected chip or filter looked emptier than an unselected one.
   Fix: the selected state has the fill (and often a check mark); unselected is quiet
   (app-standards.md, filters).

5. **A row that opens something opens from anywhere on it, with the same highlight as similar
   rows.**
   Case: some rows opened only from their name, and highlighted differently from the rows next
   to them.
   Fix: the whole row is the target, with one hover and selected style for every such list.

6. **A number gets its own column and space.**
   Case: figures were set so close to the text they labelled that they read as part of it.
   Fix: a separate, right-aligned column with a clear gap (data-display.md).

7. **Long pages fold older items.**
   Case: open panels stacked 5,000 px deep, so the latest item was far from the earlier ones.
   Fix: the newest open; older items folded to one line each, opened on demand.

8. **One way to order a list, and it is clean.**
   Case: a ranking with two modes (pick, then arrows) and a reset button confused users.
   Fix: one list from a shuffled start; drag the whole row (not a ghost image) with arrows as the
   single-press alternative; no flip-flop at the swap point, other rows slide, a cancelled drag
   restores (app-standards.md, sortable lists).

9. **Words over unlabelled icons, and no button the row already does.**
   Case: a panel icon meant "read", and nobody could tell.
   Fix: a word on the button, or no button at all when clicking the row does the same thing.
   Don't add buttons a user doesn't need.

10. **Verdicts show their evidence.**
    Case: "About the same" with nothing behind it looked unconvincing.
    Fix: the figure, its range, the count, a standard statistic with a strength word, and how it
    is calculated; the not-significant in quieter ink, the significant emphasised by weight, not
    colour (data-display.md).

11. **Use the field's standard names.**
    Case: column headers "Same order" and "Beside other reviewers" made the owner ask what they
    meant.
    Fix: the name the field uses ("Agreement (r)", "Compared with other reviewers"), with a
    header tooltip; any "what does X mean?" is a finding (wording.md).

12. **The sidebar folds like a production app's.**
    Case: the folded sidebar flashed while folding, its tooltips floated far from their icons,
    and a selected item overflowed the rail.
    Fix: fold to an icon rail with a chevron on the edge line (shown on hover, centred
    vertically); resize by dragging the edge; tooltips about 8 px from the icon with a pointer
    and a short show delay; no flash when folding; square icon buttons, short centred dividers,
    about 4 px between items; the selected item fits inside the rail (app-standards.md,
    sidebars).

13. **Check stacking and overflow whenever a layout changes.**
    Case: after a change to scrolling, a sticky table header drew over a side panel.
    Fix: after any layout or scroll change, scroll every page with every panel open and check
    what draws over what.

14. **Focus rings for keyboards, quiet focus for pointers.**
    Case: a heavy focus ring meant for keyboard users appeared on every mouse click on a
    dropdown, and looked like a selected tab.
    Fix: show the strong ring on `:focus-visible` only; fields show focus with a quiet edge and
    a soft glow. The ring still meets 3:1 when it does show.

15. **Settings summarise, then open on demand.**
    Case: dozens of identical dropdowns and a "Test this model" button on every row.
    Fix: one summary line per item ("All roles: Model X"), details opened on demand, one test
    button where it is needed, short button labels, roomy rows.

16. **Preferences live in Settings.**
    Case: graphics, motion and sound sat in a View menu.
    Fix: move them to Settings; the View menu keeps view commands only (app-standards.md,
    placement).

17. **Dark-theme fields sit a step lighter than their panel.**
    Case: fields darker than their panel looked hollow, like holes in the page.
    Fix: a field fill one step lighter than the surface it is on.

18. **Say what a checkbox does before it is ticked.**
    Case: a checkbox's meaning appeared only after it was ticked.
    Fix: a one-line hint under the checkbox, always shown.

19. **Check every change in both themes.**
    Case: fixes made while looking at dark mode left light mode untested.
    Fix: recapture each fix in light and dark before calling it done.

20. **Measure widths after every change.**
    Case: a new table column pushed the table past the window.
    Fix: after any change that adds content, check `scrollWidth` against `clientWidth` on the
    page and its tables at every window size in the pass.

21. **Actions sit in settings rows, not inside sentences or under every card.**
    Case: buttons inside a sentence and a full-width "Test connection" under every card looked
    bulky and took more emphasis than the block they sat in.
    Fix: the settings-row pattern (words on the left, one small action on the right, centred
    on them), as GitHub's and Stripe's settings and macOS System Settings do; a card's routine
    action (Test connection) small on its title line.

22. **Secondary buttons are light; only the main action is heavy.**
    Case: many equal, heavy buttons in one section, each looking like the main action.
    Fix: secondary buttons in medium weight with a thin edge and no shadow, small inside rows;
    one filled main action per view (GitHub Primer, Linear; app-standards.md, buttons).

23. **A getting-started checklist leaves by itself.**
    Case: a set-up card stayed until the user pressed "Hide this card", a chore with no purpose.
    Fix: the checklist disappears once its steps are done, as Stripe's and Linear's set-up
    guides do; no hide or dismiss button needed while it is useful.

24. **Cards in a row share their rows, and lists are not counted twice.**
    Case: a two-line title in one card pushed only that card's content down, so the cards'
    contents started at different heights; a count sat over a list that already showed it.
    Fix: lay the cards on a grid with CSS subgrid (`grid-template-rows: subgrid`) so title,
    body and actions line up across the row; drop the count where the list shows its items
    (wording.md, "Said twice").

25. **One format per view, never two at once.**
    Case: on a map, names that fit sat on their buildings and one long name stood beside its
    building, so the same kind of label looked like two kinds and read as a bug.
    Fix: choose the format for the whole set (all on the shapes at one shared size, or all
    beside), and change it for all of them together.

26. **A badge belongs to the thing it qualifies, sized in screen pixels.**
    Case: a warning badge pinned to a shape's corner in drawing units sat too close to the edge
    when zoomed in and ran into the name when zoomed out.
    Fix: attach the status to the label it qualifies (a tinted plate with the icon before the
    name), or size and inset the badge in screen pixels so it sits the same at every zoom.

27. **A selection ring goes outside the thing, with a gap, at one thickness.**
    Case: a thick two-colour ring drawn on a tile's own edge crowded the dots inside it.
    Fix: a thin ring (2 px) in the app's "selected" colour, a 2 to 3 px gap outside the shape,
    non-scaling, so nothing inside the thing is touched (Apple's maps: outline and colour).

28. **A moving token follows the same path engine as its other view, or none.**
    Case: on a flat map view, moving markers looped at odd speeds and cut straight through blocks
    to their destination, while the 3D view of the same place had a tested movement engine.
    Fix: run the same simulation in both views and change only how it is drawn; keep tokens on
    the street, in a lane, coloured by where they are going.

29. **An action on a status line is part of the line.**
    Case: a filled button at the end of a floating status bar hung against its edge and, when
    the words were long, wrapped onto a second row out of line with them.
    Fix: a quiet text action after a hairline, on the same row; the words shorten with an
    ellipsis in a narrow window rather than push the action down; name what it does ("Run at
    full speed", not "Skip the wait").

30. **Overlays take the light of what they float over.**
    Case: dark labels and a dark card sat on a sunlit 3D scene because they followed the rest of
    the app's dark theme.
    Fix: the labels and cards over a scene follow the scene's day or night, whatever the page's
    theme.

31. **Try the researched pattern, then let the owner choose between two good ones.**
    Case: an anchored card beside the clicked thing (Apple Maps, Mapbox) was built; the owner
    preferred the docked panel for its room and because the app's other view already used one.
    Fix: when shipped apps use both patterns, build the better-supported one, show it, and keep
    the owner's choice; write down that both were tried.

32. **Ask before what loses work; name both choices.**
    Case: "Clear call history" deleted every stored call on one click.
    Fix: a modal dialog with a question naming the loss, the safe choice named and focused, the
    action named in the danger style (hardening.md, section 1).

33. **Disabled is quiet and solid, not dashed.**
    Case: dashed Save buttons read as broken or unfinished.
    Fix: a solid grey with the quieter ink, still readable; Save disabled until something changed.

34. **Flavour text belongs where the play is, not on a settings page.**
    Case: an item's playful one-line character sketch, written for the app's game-like view, sat
    under its settings row and read as nonsense.
    Fix: settings rows say what a setting does; character lines stay in the views where the play
    happens.

35. **Placeholders are general examples, never the builder's own data.**
    Case: a profile box showed the developer's own projects as its example text.
    Fix: neutral examples any user could have.

36. **A control that starts slow work says so on itself.**
    Case: "Show estimate" took a few seconds with no sign, so it was pressed repeatedly.
    Fix: the button turns busy (spinner, "Estimating…", no second press) until the answer is in;
    choose the cue by how long the work takes (hardening.md, item 7).

37. **A state painted over a whole thing reads as a missing texture.**
    Case: in a 3D scene, winter turned whole trees, lawns and roofs white, and the scene looked
    uncoloured.
    Fix: the state lies on the thing and the thing shows at its edge (snow on the crown, inside the
    lawn's and the roof's edge), with soft rims, never torn ones.

38. **A highlight is a crisp line of constant width, in two tones.**
    Case: a selection glow drawn at half size and blurred was fuzzy, vanished on pale ground and
    smeared across what stood in front.
    Fix: a line 2 to 3 px wide at full resolution with a dark hairline outside it (one of the two
    always has contrast, WCAG C40), drawn fainter where the thing is hidden (Blender uses 0.35).

39. **Look at the picture one device pixel at a time, at the owner's screen density.**
    Case: screenshots shown small looked sharp; at the owner's 1.5 pixels per CSS pixel, lines
    thinner than a pixel broke into dots and an edge blur hazed the widest view.
    Fix: capture at that density, magnify without smoothing, and fix what breaks: thicken or drop
    sub-pixel lines, remove blur that grows with distance, and let the top quality level pay for
    true multisampling.

40. **Judge motion from a recording's numbers, not from stills.**
    Case: small vehicles moving through a scene looked fine in screenshots and dropped off a ramp
    in two frames.
    Fix: record positions frame by frame and read them for jumps of speed, heading and height;
    slow the thing where the ground changes, and tip it to the slope.

41. **A panel beside live activity keeps its shape.**
    Case: a list with a row for each running job grew, shrank and jumped every second.
    Fix: steady lines whose numbers change in place, and the item-by-item list folded, always
    present and capped, with the rest as a count (WCAG 2.2.2; overview first, details on demand).

42. **A fixed view frames what the user came for, not the whole canvas.**
    Case: a map fitted the whole canvas, so the seven things that mattered were 30 px squares whose
    names could not fit, and one lost its name.
    Fix: frame the things with a margin, cap how close it goes, put every name on its thing (two
    lines before a second format), and shade the rim so floating controls stand off it.

43. **Everything that can be pressed says what it is without a press.**
    Case: on a 3D map of the app's providers, connected ones had name labels and ones still
    waiting for an API key were bare placeholders; the owner had to click each one to learn
    which it was.
    Fix: give the unlabelled sibling the same label as the rest, a step quieter (regular weight,
    a muted second line with a state word such as "No key yet"), never dimmed below 4.5:1, since
    it can still be pressed (NN/g: "Icon labels should be visible at all times"; Google Maps
    keeps a place's name and adds "Opening soon"). Check: for every set of like things, does each
    one carry the label the others carry?

44. **A secret field's reveal is an eye inside the field, and its action stands on the field's row.**
    Case: a key field had a "Show" button and a "Save key" button on a row of their own under it,
    unevenly spaced, and the field itself was the browser's unstyled input.
    Fix: an eye icon button at the field's trailing end, named "Show key" and "Hide key"; the one
    action (Save) on the same row as the field, at the field's height; the field in the app's own
    field style (app-standards.md, fields). Check every password, token and key field.

45. **A status tag stands beside the name it qualifies.**
    Case: a panel titled with a thing's name had its state ("No key") as a tag on a line of its
    own under the title.
    Fix: the tag on the title's line, right after the name, as GitHub sets "Open" by a pull
    request's title and Stripe a status by a payment's amount; it wraps under the name only when
    the line has no room.

46. **A pointer lands on the thing it names, whichever way the thing is turned.**
    Case: in a 3D scene, the stem under a figure's name label stood beside the figure in every
    building that faced another way: its offset was worked out along the scene's axis, not the
    object's own.
    Fix: one tested function says where the thing is, and the pointer, the highlight and the
    drawing all use it. Check a pointer, callout or connector on things at every orientation and
    at both ends of the zoom, not on the one the screenshot happened to show.

47. **One kind of light for one kind of thing.**
    Case: one building's doorway threw a soft pool of light on the ground and had a glow laid on
    its sign, while every other door was a plain lit pane; it read as fog, and as a different
    engine.
    Fix: the same treatment for the same kind of source across the scene. An effect that only
    one object has is taken out before another is added.

48. **A highlight follows the thing's own shape.**
    Case: the halo round a small figure was drawn from a capsule stood over it, and read as a
    pill, a shape nothing else in the scene had.
    Fix: read the outline from the geometry that is drawn; keep it visible, fainter, through
    what stands in front, so a thing hidden by another can still be found. Try removing a
    highlight before keeping it, and say what it is still needed for.

49. **A named thing that has a place is a link with its mark; a bare panel introduces before it
    sends away.**
    Case: a person's panel said "Associate at Design team." in plain text, "Now: Idle", and a
    button to the full profile. The team's name led nowhere and the panel said nothing about
    the person.
    Fix: the team's name as its link with its colour chip; a portrait, the role and a
    one-line description before the button (signifiers.md, section 7). One emphasis a line.

50. **A state of the scene reaches everything it should.**
    Case: at night a 3D scene's lobbies and windows were lit and every office floor was dark, so
    people sat working in the dark.
    Fix: when a scene changes state (night, rain, a season, an outage), list every kind of thing
    in it and check each one in that state; the ones nobody designed for it are the finding.

51. **Two surfaces at one height flicker when the view moves; a still picture hides it.**
    Case: a roof's colour was relaid as a flat field a hair above the roof, which was exactly the
    height the snow layer lay at; every roof tore into streaks as the camera moved, and the still
    taken just after the change looked fine in summer.
    Fix: before placing a flat thing, read the heights the existing layers already sit at and
    keep a clear step
    between layers; after touching a shared surface, look at it in every state that lays
    something on it (a season, a selection, a badge) and while the view is moving.

52. **An input that ends a mode is never thrown away.**
    Case: after two idle minutes the scene went into a watch mode by itself, and the first press
    that ended it was swallowed: someone who came back and dragged at once moved nothing until
    they let go and pressed again. The owner called it lag.
    Fix: the input ends the mode and does what it would have done (a drag pans from where the
    view is), or the mode ends only on inputs that have no other meaning. When someone reports
    "lag" or "stuck for a second", check for a swallowed input or a forced animation before
    looking at frame rates, and reproduce their exact case (ask whether the mode was on) before
    calling it found.

53. **A choice the app makes by measuring itself is checked against a second measurement.**
    Case: an "Automatic" graphics setting timed its own frames while a loading spinner was
    turning; the spinner held every reading to the screen's refresh, so every machine looked
    slow and Automatic always chose the lowest level. Nobody noticed, because the setting said
    "Automatic" and the picture was merely plain.
    Fix: record what an automatic choice read and what it chose, and compare with an
    independent measure taken in clean conditions. An automatic setting that lands on the same
    extreme on every machine is a finding, not a result.

54. **Keep a ledger of the things in a scene, not only of pages.**
    Case: a pass over a 3D scene's models fixed what it happened to look at; the owner had to ask
    for "a list of the models you've checked and the models you haven't" to know what was left.
    Fix: for a scene, a canvas or a component library, list every kind of object once, with the
    date it was last looked at closely, the states it was seen in (day, night, each season,
    selected) and what is open; say "not looked at" in plain words where that is the truth.

55. **A shadow with no clear source reads as dirt; thin things cast none.**
    Case: on a building site a scaffold's thin rail threw a dark band with torn edges across the
    block inside the cage. The shadow was real, but a caster that thin is below what the scene's
    shadows can draw cleanly, and nobody looking at the block could tell what the band was.
    Fix: rods, rails, cables and wires are lit and shaded but cast no shadow (engines offer this
    per object: Unity's Cast Shadows, Unreal's Cast Shadow); whatever hangs from them casts none
    either, so no shadow is left lying with nothing holding it. Check every thin thing in a scene
    at the closest zoom, by day and by night, for what it throws onto its neighbours.

56. **Find out the owner's real screen before judging or measuring a picture.**
    Case: five passes looked at a scene, and timed it, in a test browser set to 1.5 device pixels
    a CSS pixel; the owner's screen was at 200%. Their window drew nearly twice the pixels the
    figures were taken at, the top quality level ran at 36 frames a second, and nobody knew.
    Fix: before the first capture, read the real scale and resolution from the machine (the
    system's DPI, or `devicePixelRatio` in a window that is not under emulation) and the size of
    the owner's own window; set the test browser to that, and say on every figure what density
    it was taken at. A figure taken at another density is not the owner's figure.

57. **When a stall cannot be caught with a recorder attached, the app records itself.**
    Case: the owner reported "a couple of seconds" of lag on coming back to the app; two
    sessions tried to reproduce it with a recorder attached to a test window and could not. A
    few dozen lines in the app (long tasks, the gap between frames after a return, a dropped
    connection, a frozen or discarded page, written to the app's own log) caught it on the
    owner's window within half an hour of being shipped, with its length.
    Fix: for anything that happens only on the owner's machine or only after a long wait, add a
    small recorder to the built app that writes one plain line where it happens, kept on the
    machine; read that log before guessing. Record the good returns too, so "it was fine" is
    evidence and not silence.

58. **Anything that waits on a third party is tried end to end before it gets a place in the
    interface.**
    Case: a model provider found on a list of free services was given a place in the app's
    interface, waiting for a key. When the owner went to get the key, the sign-up refused
    their phone number on the web and wanted a foreign phone app; the free quota had ended; the
    data terms could not be found; and it had never been run from the app.
    Fix: before a provider, a payment step, a login or any outside service is shown as "waiting
    for you", someone does the whole of it once from the owner's country: sign up, read the
    terms, make one call. Until then it is a line in a document, not a thing on the screen. Prefer
    the maker's own well-known platform over a list of what is free.

59. **A pattern copied from what engines or libraries do is measured in this app before it is
    kept.**
    Case: lowering the picture's resolution while the camera moves is standard practice (game
    engines, map viewers, a ready-made component). Built here, each change of size rebuilt every
    buffer of the picture and stalled for 0.1 to 0.3 s, so a drag flipped between the two sizes
    four times a second and felt far worse than before. A fixed, cheaper way of drawing gave
    most of the gain with nothing to see.
    Fix: build the researched pattern, then record it doing its job (the stalls, the frame
    times, the switches) before deciding. Keep the simpler fix when the clever one has a cost
    the sources only mention in passing, and write down that both were tried.

60. **Read the density off the page itself before judging a single picture.**
    Case: a capture script was given a flag for two device pixels to the CSS pixel, and the
    browser was started with it; the script's own emulation step then set the page back to one.
    Every picture for the first half hour of a pass was at half the owner's density, and nothing
    in the pictures said so.
    Fix: the first step of every capture run prints the page's own `devicePixelRatio` and the
    window's size, and a run whose numbers differ from the owner's screen is thrown away.

61. **A list's empty answer to a filter is not the list's empty state.**
    Case: on a list of API calls filtered to a task with no calls, the page said "Calls appear
    here when the app asks a model something. Start a run to see them", in an account with ten
    thousand calls.
    Fix: when filters are set and nothing matches, say so ("No calls match these filters") with
    the way to clear them beside it; keep the first-run empty state for a list that really is empty.

62. **A model to copy is outside the thing being checked.**
    Case: the repository guide named one project as its model front page, and the next pass was
    on that same project, so the guide could only agree with it.
    Fix: compare a front page or a screen with two or three well-kept projects of the same kind
    that the pass is not about, and say which.

63. **The page the README becomes elsewhere is checked too.**
    Case: a README that read well on GitHub was also the package's description on PyPI, where one
    picture given by a relative path showed as a broken image.
    Fix: open every page the README is copied to (PyPI, npm, a docs site) and use absolute image
    addresses in it.

64. **A scripted click is not a person's click.**
    Case: a dialog opened by a script's `.click()` never gave focus to its trigger, so "focus not
    returned after closing" looked like a fault when the app was right.
    Fix: focus the trigger first, or use real key and pointer events, before judging where focus
    goes.

65. **A disabled control's label is disabled too.**
    Case: the contrast scan flagged the label of a disabled checkbox at 3:1, and a select's chevron
    (a background image) as "check by eye", among twenty advisory edges on buttons that had text.
    Fix: treat text inside a disabled control's label as disabled (exempt from the ratios), judge a
    select by its chevron, and read the scan's advisory rows as a count to look through, not a list
    of failures.

66. **"Said to be good" names the exact thing.**
    Case: the owner had praised a README's "table of contents"; the README had none, so the pass
    could not tell whether GitHub's own outline was meant or something since removed.
    Fix: each entry in the ledger's "Said good" names the element and where it is, and when one is
    unclear, ask rather than guess.

67. **A proposal is checked against the project's own sources before it is made.**
    Case: on a science app's results, a pass proposed "whole percents with an interval" for
    "1/2 (50.0%)". The project's sources already promised an interval for every share, and its
    code left it out of the main result; the published rounding rule (Cole 2015) keeps one
    decimal under 10%. The proposal was right in direction and too broad in detail, and the gap
    between the docs and the code went unnoticed.
    Fix: read the methods and sources first; quote the rule a change to a figure follows; report
    a place where the docs and the code disagree as a finding of its own.

68. **Text that contradicts the app's method ranks with a bug.**
    Case: after the key was opened, a blind-scoring step still said "file names and genotypes
    stay hidden" and offered "Continue scoring" as the next step. The app's own Methods draft
    marks those scores as not blind and asks for them to be reported apart. The pass caught a
    wrong step state; why it mattered, and the right fix, came only from the methods.
    Fix: a sentence that tells users something the project's method says is false is severity 3
    at least. The fix says what the app will record; it does not take away a path the app keeps
    on purpose (here, scoring after unblinding).

69. **A tinted control is measured in every state.**
    Case: a red label on a red-tinted button passed at rest on one surface and fell to 3.7 to
    4.2:1 on hover, where the tint deepens, and below 4.5 at rest on a darker surface.
    Fix: work out the contrast of a tinted control (a `color-mix` over whatever is below it) at
    rest, hover and pressed, on each surface it sits on, and report the worst.

70. **A bar lines up with the content under it at every width.**
    Case: a section menu had its own side padding while the content sat in a centred column. They
    matched at 1366 px and were 532 px apart on the owner's 2560 px screen.
    Fix: put the bar's contents in the same centred container as the page. Run layout-scan.js at the
    widest size first.

71. **A finding from an earlier run is not lost in a later one.**
    Case: one run reported the menu in lesson 70. A later run, at smaller sizes, did not. The fixes
    were made from the later list, so the owner found it.
    Fix: merge the lists and close every number before calling the work done.

72. **What a fix adds is reviewed like the rest.**
    Case: a "Recommended" tag was squeezed into a card as a fourth line, underlined in the accent.
    It passed every scan and looked cheap.
    Fix: give each option one short descriptor in the same place ("Lowest cost", "Best for most",
    "Most memory"), with 16 px of padding, and keep the last lines level.

73. **A page the reader will need is reachable from the first screen.**
    Case: a course's link to its price guide was the last line of a menu that scrolled by itself.
    Fix: put it in the top bar, on every page.

74. **A headline price carries its date, its range and a way to its sources.**
    Case: "About $42,500" stood alone in large type. The date was a screen lower, and the total
    included old prices and estimates.
    Fix: say the range, what is estimated and when it was checked, right under the figure, with a link.

75. **A cited source is opened, not trusted.**
    Case: a guide's own source gave a card's price as $2,831 while the guide said $2,000, and a model
    listed as 62 GB was a 74.9 GB file.
    Fix: open each source behind a price, size or date, and record which were read in full.

76. **A drawing of a real thing is drawn as that thing looks from there.**
    Case: a computer was flat blocks with a bright orange card and round fans facing a way nobody would
    see from the side. The owner called it "really cheap".
    Fix: work from photographs of the real object seen from the same side: true proportions, a few
    material tones, small real details (slots, screws, connectors), and the accent kept for what is
    selected. If that is not worth the work, use a licensed photo or no picture.

77. **A container does not light up when the pointer crosses it.**
    Case: moving over a drawing brightened the whole circuit board each time the pointer passed between
    two parts, so it flashed.
    Fix: mark with an outline, not a filter over a large area, and wait about 70 ms before marking, so a
    pointer passing through sets nothing off. state-scan.mjs, `flashes`.

78. **A picture and its list light up together.**
    Case: pointing at a part of a drawing outlined it there, while its row in the list beside it changed
    so faintly that the two did not seem connected.
    Fix: the same outline on both sides, whichever one is pointed at.

79. **Labels and details stay attached to their thing.**
    Case: a drawing had floating labels, pointer lines that crossed other parts, and a box underneath with
    the details of whatever was pressed. The owner said it looked "disattached".
    Fix: one list beside the picture, a row for each part with its name, model, job and price. No lines,
    no box somewhere else.

80. **Choosing something does not move it.**
    Case: opening one row closed the row above, so the row being pressed slid away; in another list the
    chosen title turned bold, wrapped, and pushed everything down 21 px.
    Fix: show the short detail in every row, keep one text weight, and mark the choice with a fill or an
    outline. state-scan.mjs, `jumps`.
