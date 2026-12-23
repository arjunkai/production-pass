# What each command does

Read the row for the job asked for. Every job keeps the ground rules in SKILL.md: look at the real
thing, at the owner's size first, with evidence for each finding. Report-only jobs change nothing.
Each ends with numbered findings, most serious first, and a line on what was not checked and why.

## The full pass (no command word)

SKILL.md, steps 0, 1 if the page needs it, and 2. Before starting, say in one line what will be covered (pages, sizes, themes). For more than about five pages, start with the ones people use most and
list the rest. Do not open this folder's other files before step 2.

## design

Step 1 of SKILL.md by itself. It is the same as asking the agent plainly to make the page look, read and work like a finished product, so say that, and offer `check` afterwards.

## check

Step 2 of SKILL.md by itself, on a page whose look is already good or not in question: keep a copy, scan, use it, fix what is broken after approval, a fresh reader, delta.mjs against the copy. Findings that
are only about the look are listed at the end, in one line each, and not made.

## quick

1. Run `node scripts/scan.mjs <url> --no-record`; on a website, add `--site`, and site-scan.mjs over its main pages.
2. Look at the first screen of each page at those sizes.
3. Report the five things most worth fixing, and a score from rubric.md with the evidence for it. Say plainly that this was not a full pass.

## look

method.md, sections 0, 1, 3 and 9 and ai-tells.md, with scan.mjs. Section by section, one written line each, every size, both
themes. Look for crowding as hard as for gaps: what could go, or have more room? End with the three changes that would improve the look most, each modelled on a named page
opened for this.

## grade

rubric.md. Score each surface from what is on screen, with the evidence and the count of open findings by
severity beside each score. To compare two versions, give a fresh reader the captures without saying
which is newer. Fixes are not proposed unless asked for.

## facts

data-display.md, websites.md section 4 and method.md, section 12. List every price, date, size, quote, name and claim. Open its
source in full. For each: matches, differs (both values), out of date, or source not reached. Check that
every link works. Ask the owner for anything that could not be opened.

## words

wording.md. Every string, including the ones that appear only in a state. Give each change as "now" and
"proposed", keeping every number and limit.

## accessibility

app-standards.md section 5 and 6, and method.md, section 11. Keyboard only, the contrast scan, axe-core (scan.mjs runs it if it is
installed, and says "not run" if not; in forced colours leave out its colour rule: axe-scan.mjs, `forced`), names and roles, 200% zoom, 320 px wide, forced colours, reduced motion. Name the WCAG rule
behind each failure. Add smooth-scan.mjs for focus rings and touch-scan.mjs for touch and 200% text. Say that this is not a conformance audit.

## stress

hardening.md, with `scan.mjs --press --save`: it presses every kind of button, types odd values into every field, and saves each form, in two windows
too. Without test data, neither. Before a release, 13h. Give every outside
service each kind of bad answer (13d). Fill the actions table of the record. Try each state for real, with test data only. On a site that
is not the owner's, look, and do not press or submit.

## new-user

Can someone who has never seen the app work it out with no guide, no tour and no hints? A guide in the repository does not count: most people never open it.

1. Start from a new, empty account or a fresh browser, at the page people really arrive at.
2. Give it to a fresh agent with a browser and one line: "You have just opened this. Find out what it is for and get something useful out of it." Tell it
   nothing else, and not the app's purpose.
3. It writes, before each press: what it thinks this is, what it would press and why, what it expects. Stop it after twenty presses.
4. Report: what it said the app was for after the first screen, and whether that is right; its first press; how many presses to the first useful result, or where it
   gave up; every word it had to guess at.
5. Fix the screen where it stopped before writing a hint for it: a plainer name, one clear thing to do, an example already filled in. Then a hint beside the control. A tour comes last. Link the full
   guide from Help.

One agent is one guess at a newcomer. Watching two or three real people is worth more; say so.

## play

People who use a thing find what a pass cannot: in one test, a pass found 23 of the 45 most serious problems, and 14 of the 32 it missed had
a rule that was not followed. **Only when asked for,** before a release or when a pass finds little: say first that each player costs about as much as a full pass.

1. Four agents, each with a browser, test data, **their own copy of the app** and a short brief, and nothing about the skill or what you found: **a newcomer** who follows only the
   screen; **a heavy user** with years of data and a long job; **a careless one** with two windows; **one by keyboard,** then at 200% zoom, then on a phone.
2. Give them trouble: the bad services of hardening.md 13d, changed every few minutes.
3. Each keeps a diary (tried, expected, got, where they were lost), then lists the problems.
4. **Check every claim yourself.** Some will be wrong, and many come from the test set-up. Text that a stand-in wrote looks like a fault of
   the app: list those apart.
5. **After the fixes, again with new agents who are told nothing about the first round.** The first list does not show what it missed: in one app the
   second round found 90 more points, and seven of them lost work.

**Read how far each one got before trusting a short list:** one was short because the app had been built again under it and was gone, not
because the app was good.

So that it does not mislead: compare the test data's settings and size with the owner's before calling anything slow or odd. Check in
each log that its pictures arrived. Measure speed alone, afterwards. Check a failed measure a second way.

## compare

websites.md section 2. Open two to four real alternatives in full. A table: what each covers, what this one
lacks, what only this one has. Then whether the first screen says the difference. Recommend what to add,
what to leave out and what to link to instead.

## readme

repo.md.

## fix

Takes finding numbers, or "all". Snapshot the wiring, make the smallest change that settles each, look at
everything added, then do `recheck`. Taste calls the owner has not answered stay open.

## recheck

1. Merge every list of findings so far, from every run, and test each on the current version: fixed, still
   there, or no longer applies, with evidence.
2. Run scan.mjs again, delta.mjs against the first version, and the project's own tests.
3. Look at every changed section again, and at its neighbours.
4. Give a fresh reader the captures and the rubric, never the findings, and report their grade beside yours.

## learn

For something the owner had to point out, or a finding that turned out wrong. Log it with the skill's version: the count of
faults the owner found and the skill did not is the measure that matters most.

1. Say why the pass missed it: no rule, a rule that was not followed, or something that cannot be measured. If the
   rule was there, another rule will not help: change where it sits or what must be written down.
2. Ask what wider question would have found it and the faults like it (method.md, section 12), before writing a narrow one.
3. Write the smallest general check that would have caught it, with this case as its example.
4. If it can be measured, add it to a script, plant the fault in `tests/fixtures`, and check that the clean
   page still reports nothing.
5. Propose it. The owner approves each change to the skill. Test it on a different page before trusting it,
   and remove a rule that has found nothing real in five runs.

## help

Show the table in SKILL.md and stop.
