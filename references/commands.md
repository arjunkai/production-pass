# What each command does

Read the row for the job asked for. Every job keeps the ground rules in SKILL.md: look at the real
thing, at the owner's size first, with evidence for each finding. Report-only jobs change nothing.
Each ends with numbered findings, most serious first, and a line on what was not checked and why.

How bad: **A** loses work or gives a wrong answer; **B** stops a job; **C** annoys; **D** taste.

## The check (no command word, or `check`)

SKILL.md, steps 0 and 1. Before starting, say in one line what will be covered (pages, sizes, themes). For more than about five pages, start with the ones people use most and
list the rest.

## new-user

Can someone who has never seen the app work it out with no guide, no tour and no hints? A guide in the repository does not count: most people never open it.

1. Do the main job yourself first, on the same copy, so that testers do not spend their time on a broken test set-up.
2. Start from a new, empty account or a fresh browser, at the page people really arrive at. Once more with each outside service taken away: nothing installed, no key, no network.
3. Give it to a fresh agent with a browser and one line: "You have just opened this. Find out what it is for and get something useful out of it." Tell it
   nothing else, and not the app's purpose.
4. It writes, before each press: what it thinks this is, what it would press and why, what it expects. Stop it after twenty presses.
5. Report: what it said the app was for after the first screen, and whether that is right; its first press; how many presses to the first useful result, or where it
   gave up; every word it had to guess at. Make a finding of each thing two of them say.
6. Fix the screen where it stopped before writing a hint for it: a plainer name, one clear thing to do, an example already filled in. Then a hint beside the control. A tour comes last. Link the full
   guide from Help. Then ask someone new, who is told nothing about the first ones.

Two to four agents. For a release, give each a part: a newcomer; a heavy user with years of data and a long job; a careless one with two windows; one by keyboard, then at 200% zoom, then on a
phone. Each has **its own copy of the app** and keeps a diary: tried, expected, got.

**Check every claim yourself.** Some will be wrong, and many come from the test set-up: text a stand-in wrote looks like a fault of the app. Read how far each one got before trusting a short
list, and check in its log that its pictures arrived.

An agent is one guess at a newcomer. Watching two or three real people is worth more; say so.

## stress

hardening.md, by hand and in this order: things done twice and in two windows (7 to 7f), unsaved work and undo (1 to 5g), outside services (13 to 13i), odd input and forms (10 to 20), and for
anything used on a phone or where the signal drops, 21 to 28. In the one
app tried in full, unsaved work and undo had the highest share of the worst faults. It needs test data, and a stand-in for each outside service. No script does this: earlier versions had three that pressed, typed and
saved, and on that app they tested nothing. On a site that is not the owner's, look, and do not press or submit.

## words

wording.md. Every string, including the ones that appear only in a state, and the words inside pictures of the app. Give each change as "now" and
"proposed", keeping every number and limit.

## facts

data-display.md, websites.md section 4 and method.md, section 12. List every price, date, size, quote, name and claim. Open its
source in full. For each: matches, differs (both values), out of date, or source not reached. Check that
every link works, and does what its words say. Work each figure out again, and say what it is out of. Ask the owner for anything that could not be opened.

## accessibility

app-standards.md section 5 and 6, and method.md, section 11. Keyboard only, axe-core for contrast, names and roles (scan.mjs runs it if it is
installed, and says "not run" if not; in forced colours leave out its colour rule: axe-scan.mjs, `forced`), 200% zoom, 320 px wide, forced colours, reduced motion. Focus rings, hover and
selected states are looked at by hand. Name the WCAG rule behind each failure. Say that this is not a conformance audit.

## look

method.md, sections 0, 1, 3 and 9 and ai-tells.md, with the pictures from scan.mjs. Section by section, one written line each, every size, both
themes. Look for crowding as hard as for gaps: what could go, or have more room? End with the three changes that would improve the look most, and say that for a new
design a plain request, without this skill, won every page of the last two blind rounds.

## fix

Takes finding numbers, or "all". Run wiring-snapshot.js on the page before and after, make the smallest change that settles each, look at
everything added, then try each again by the same steps, everywhere the thing appears. Give each a verdict: verified, not verified, or changed and not tried. Taste calls the owner has not
answered stay open.

## recheck

For a later day: every list of findings so far, from every run, merged and tried again on the current version by the same steps: fixed, still there, or no longer applies, with evidence. Then
the project's own tests. (Case: headings marked as lined up still were not: the new style never applied.)

## readme

repo.md. Not part of the newest test.

## learn

For something the owner had to point out, or a finding that turned out wrong. Log it with the skill's version: the count of
faults the owner found and the skill did not is the measure that matters most.

1. Say why the pass missed it: no rule, a rule that was not followed, or something that cannot be measured. If the
   rule was there, another rule will not help: change where it sits or what must be written down.
2. Ask what wider question would have found it and the faults like it, before writing a narrow one.
3. Write the smallest general check that would have caught it, with this case as its example.
4. A script only if it finds real faults in real use: a page with a planted fault proves that it runs, not that it is worth reading.
5. Propose it. The owner approves each change to the skill. Test it on a different page before trusting it,
   and remove a rule that has found nothing real in five runs.
