# Wording checklist

Read every string a user can see: navigation, page titles, headings, labels, buttons, menus,
tooltips, placeholders, empty states, errors, confirmations, messages, and text that appears only
in a state (loading, offline, selected). Pictures of the app inside the app are part of its words, and
go stale: compare each with the app as it is today. For standard names of common controls, see
[app-standards.md](app-standards.md), section 1.

## Contents

1. The rules
2. Tests to run on a string
3. Phrasing to cut; too compressed; said twice
4. Patterns by kind of string
5. Make a glossary
6. Sources

## 1. The rules

- **Plain.** The words a user would say out loud to a colleague. No internal names, no code
  names, no metaphors in controls.
- **Short, but whole.** Cut words that do not change the meaning, and stop before the string
  becomes a fragment (section 3). A label is a few words; a sentence of
  help is one sentence.
- **Sentence case.** Capitalise the first word and proper nouns only, in buttons, titles, tabs
  and menus. This is the rule in Microsoft's, Google's, Material's, GitHub's and Atlassian's
  guides. Apple's macOS guidelines use title case for menus and buttons; an app that is meant to
  feel native on the Mac may follow that. Pick one and use it everywhere.
- **Buttons name their action.** A verb, and the object when it is not obvious: "Save changes",
  "Delete project", "Invite people". Not "OK", "Submit", "Yes", "Go", "Click here".
- **One name per thing.** The nav item, the page title, the button that creates one, and the
  message that confirms it all use the same noun. Not "project" here and "workspace" there.
- **Numbers over adjectives.** "3 failed, 41 passed" over "a few failures". "Saved 2 minutes ago"
  over "recently saved".
- **Active and direct.** "We couldn't reach the server" or "Couldn't reach the server", not
  "The server could not be reached by the application".
- **Say it once.** A heading does not repeat the page title; help text does not restate the
  label; a tooltip adds something or is not there.
- **No AI-sounding phrasing** (section 3), no hype, no exclamation marks in errors, at most one
  per screen anywhere, no emoji in controls, no em dashes as decoration.
- **Match production apps.** When a big app has the same control, use its words unless there is
  a reason not to (see app-standards.md).

## 2. Tests to run on a string

- **Newcomer test.** Any label, header or term a first-time user would have to ask about has
  failed. Rename it to the name the field already uses for that thing, not a phrase coined for
  the app. A column headed "Same order (r)" made the app's owner ask "what does same order
  mean?"; the measure is a correlation, and reviewers are described by "Agreement (r)" and
  "Leniency". When the owner, or anyone, asks "what does X mean?", that is a finding: fix the
  name (and add a tooltip), don't only answer the question.
- **Stranger test.** Would someone who uses Windows, a Mac or a phone daily, and has never seen
  this app, know what the control does from its words alone?
- **Read-aloud test.** Read it aloud. If it sounds like a press release or a robot, rewrite it.
- **Swap test.** Could the same words sit on a different button and still fit? Then they are too
  vague ("Continue", "Proceed", "Manage").
- **Squeeze test.** Remove a word. If the meaning holds, keep it removed. If it does not, put it
  back: short is good only while it still makes sense (see "Too compressed" below).
- **Cold-read test.** Read the string aloud, alone, to someone who has never seen the app. Do they
  know what it refers to and what to do? Headings, tabs and table headers are often read out of
  context, so each must make sense on its own [NN/g microcontent].
- **State test.** Read the string in each state it appears in: empty, one, many, error, loading.
  "1 files" and "0 results found." are bugs.
- **Width test.** Long names, translations and large text settings: does it wrap well, truncate
  with an ellipsis and a tooltip, or overflow?
- **Same-claim test.** Put each rewrite beside the original. It keeps every number, name and
  limit, keeps cause apart from correlation, and claims exactly as much: no stronger, no weaker.
  A rewording that changes what a result means is not a wording fix; in an app that follows a
  method it is a finding against the method [Humanizer, "what to protect"].

## 3. Phrasing to cut

These read as generated or as marketing. Rewrite them in plain words, with a number or a name.

- **Inflated verbs and nouns:** leverage, utilize, empower, unlock, unleash, elevate, supercharge,
  streamline, seamless, robust, cutting-edge, powerful, intuitive, effortless, journey,
  experience (as a noun for a feature), solution, ecosystem, insights (as a vague plural).
- **Filler openers and closers:** "Simply", "Just", "Easily", "Please note that", "It's worth
  noting", "In order to", "Feel free to", "Let's", "Get started" on a button that does one
  specific thing.
- **Chatty or cute:** "Oops!", "Uh oh", "Hang tight", "Whoops, something went wrong",
  "Nothing to see here", "All set!" on every success, "You're all caught up!" repeated.
- **Hedging and padding:** "may potentially", "a variety of", "various", "a number of",
  "currently" (when it is always current), "successfully" ("Saved" says it).
- **Structures:** "not just X, but Y"; "X, Y, and Z" lists of three adjectives; a question as a
  heading ("Ready to dive in?"); a colon reveal ("The best part: ...").
- **In longer text** (help, READMEs, reports, release notes): a dramatic one-line closer; arguing
  with no one ("It's not about X"); the same opening on sentence after sentence; an "-ing" tail
  that adds nothing ("..., ensuring a smooth experience"); "serves as" and "features" for is and
  has; chatbot leftovers ("I hope this helps", "Great question"); text about the document
  instead of its subject ("This section explains...") [Humanizer; Wikipedia, "Signs of AI
  writing"].

One sign alone proves little: a single dash or a single "serves as" is normal writing. Report a
cluster, with the instances, not each one [Humanizer]. And watch for what these rules produce
when pushed too hard: comma splices, invented specifics to sound concrete, and a drumbeat of
short fragments [taste-skill, copy tells].

### Too compressed: the opposite failure

Told to be plain and short, generated text often overshoots: fragments and clipped labels drop
the words a reader needs to know what is meant. It is as AI-sounding as hype, and harder to
spot, because each string looks tidy. Real examples from one app, all since rewritten:

| Was | Problem |
|---|---|
| "Plain counts." | A fragment: counts of what, and why plain? |
| "Sat out", "Due", "Taken out" as headings | A verb or adjective with no subject; who sat out, what is due? |
| "As a reviewer" as a tab | A preposition phrase, not the name of a place |
| "No ranks: each figure says how many grades it rests on, and is left out on too few." | Compressed rules joined by a colon; reads like a note to self |
| "Your world it was given", "Who it was told it is" | Word order squeezed until it no longer parses |
| "Opens at Small town" | Missing the subject and the meaning of "opens" (what opens, and where is Small town?) |

The fix:
- **A heading or tab names a thing**, in a complete noun phrase the field uses: "Members who
  missed this week", "Reviews given", not "Sat out", "As a reviewer".
- **A note is a sentence**, with a subject and a verb: "Figures based on fewer than 3 grades are
  hidden."
- **Say what a word refers to** when it could refer to several things ("the brief it was given",
  not "it was given").
- **Balance against the cut rule.** Cut words that change nothing; keep the words that say who,
  what and when. GOV.UK aims for short sentences and plain words, and Microsoft's guide for
  "bigger ideas, fewer words", but neither asks for fragments; Apple asks for words people
  understand at a glance [GOV.UK, MS style, Apple HIG writing]. NN/g finds plain language helps
  experts as well as novices [NN/g plain language].

### Said twice: redundancy and logic

Each fact appears once, in the one place a user will see it when they need it. Repetition makes
users read more to learn nothing new, which is cognitive load the interface adds for no gain
[NN/g cognitive load]; "omit needless words" is Krug's third law of usability, and GOV.UK writes
for users who scan and skip [Krug; GOV.UK].

Look for, on each screen and across each flow:
- **The same fact in a heading, a note and a tooltip.** Keep the clearest one, usually the
  heading or the label; cut the others.
- **A count beside a list that already shows it.** "From 8 grades" above a list of the 8 grades
  says nothing the list does not. Keep a count only where the items are hidden (a folded list, a
  tab, a figure resting on data the user cannot see).
- **An explanation repeated in every row.** Say it once in the column header's tooltip or the
  table's folded note.
- **A note that restates its control.** "Turn this on to enable notifications" under a
  "Notifications" toggle. Cut it, or replace it with what the control does not say (what
  changes, when).
- **A confirmation that repeats the action the user just saw happen.** Show the new state; keep
  a message only for what is not visible (it was sent, it can be undone).
- **The same explanation on several screens of a flow.** Say it where the decision is made.

Then check the logic of what is left: does each statement still follow from what is on the
screen, and would a newcomer reach the same conclusion? A statement whose evidence was cut with
the repetition needs its evidence back, once.

## 4. Patterns by kind of string

- **Page title:** the noun the nav uses. "Projects", not "Your project overview dashboard".
- **Section heading:** a noun phrase. "Members", "Danger zone", "Billing".
- **Table header that names a measure:** the field's own name for it ("Agreement (r)", not a
  coined phrase), with its unit, and a hover tooltip (also shown on keyboard focus) that says in
  one sentence what it measures: "How closely this reviewer's order matches the others', from -1
  to 1."
- **Field label:** a noun, above the field. "Email", "Project name". The placeholder is an example
  ("name@company.com"), never the label.
- **Help under a field:** one sentence on what is not obvious: format, limits, what happens next.
- **Toggle:** names the thing that is on when it is on: "Email notifications", not "Disable
  emails" (a double negative when off).
- **Error:** what happened, then what to do. "Couldn't save the file. Check your connection and
  try again." Name the field for form errors: "Enter an email address." Never blame the user,
  never show only a code, never paste a provider's raw message with addresses in it.
- **Empty state:** what will be here and how it gets here, with the action if there is one. "No
  projects yet. Create a project to see it here." [Create project]
- **Confirmation dialog:** the title asks the question with the object ("Delete 'Q3 plan'?"),
  the body says what is lost ("Its 12 tasks are deleted too. You can't undo this."), and the
  button repeats the verb ("Delete project") beside Cancel.
- **Success message:** past tense, short, with undo when it applies: "Project archived. Undo".
- **Loading:** a spinner or skeleton; words only if it takes more than a few seconds, and then
  what is happening: "Importing 1,240 rows...".
- **Tooltip:** the control's name, plus its shortcut if it has one: "Collapse sidebar [".
- **Counts and times:** numerals ("3 projects"), correct plurals, relative times for recent
  ("2 min ago") and absolute dates for old ("12 Mar"), one date format across the app.
- **Punctuation:** no full stop on labels, buttons, headings or single-phrase tooltips; full
  stops on sentences in help, errors and empty states. Straight or curly quotes, one kind
  everywhere. An ellipsis on a menu item that opens a dialog for more input ("Rename...").

## 5. Make a glossary

Before rewording a page, list the app's nouns and verbs with the one name each should have:

```
project (not: workspace, board)      create (not: add, new) for projects
member (not: user, teammate)          remove for members, delete for projects
```

Apply it everywhere in the pass, add it to the pass record, and, if the project keeps its
interface strings in one file, check the whole file against it.

## 6. Sources

- [GOV.UK]: GOV.UK, "Writing for GOV.UK" (content design guidance),
  https://www.gov.uk/guidance/content-design/writing-for-gov-uk
- [MS style]: Microsoft Writing Style Guide, "Top 10 tips for Microsoft style and voice",
  https://learn.microsoft.com/en-us/style-guide/top-10-tips-style-voice, and "Use simple words,
  concise sentences",
  https://learn.microsoft.com/en-us/style-guide/word-choice/use-simple-words-concise-sentences
- [Apple HIG writing]: Apple Human Interface Guidelines, "Writing",
  https://developer.apple.com/design/human-interface-guidelines/writing
- [NN/g microcontent]: "Microcontent: How to Write Headlines, Page Titles, and Subject Lines"
  ("Headline text has to stand on its own"),
  https://www.nngroup.com/articles/microcontent-how-to-write-headlines-page-titles-and-subject-lines/
- [NN/g cognitive load]: "Minimize Cognitive Load to Maximize Usability",
  https://www.nngroup.com/articles/minimize-cognitive-load/
- [Krug]: Steve Krug, *Don't Make Me Think, Revisited* (3rd ed., New Riders, 2014), chapter 5,
  "Omit needless words".
- [NN/g plain language]: "Plain Language Is for Everyone, Even Experts",
  https://www.nngroup.com/articles/plain-language-experts/
- The clarify skill (Impeccable) and the ux-writing skill (Christopher Greer) for the button,
  error and empty-state patterns.
- [Humanizer]: blader/humanizer (MIT), https://github.com/blader/humanizer: what a rewrite must
  keep, a pattern counting only in a cluster, and the patterns of longer AI-written text.
- [taste-skill, copy tells]: Leonxlnx/taste-skill (MIT), https://github.com/Leonxlnx/taste-skill:
  what over-corrected copy looks like.
- [Wikipedia]: "Wikipedia:Signs of AI writing",
  https://en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing
