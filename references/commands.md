# What each command does

Read the row for the job asked for. Every job keeps the ground rules in SKILL.md: look at the real
thing, at the owner's size first, with evidence for each finding. Report-only jobs change nothing.
Each ends with numbered findings, most serious first, and a line on what was not checked and why.

## The full pass (no command word)

All of SKILL.md, starting with section 0. Before starting, say in one line what will be covered (pages, sizes, themes). For more
than about five pages, start with the ones people use most and list the rest.

## quick

1. Run `node scripts/scan.mjs <url>`; on a website, site-scan.mjs over its main pages.
2. Look at the first screen of each page at those sizes.
3. Report the five things most worth fixing. Say plainly that this was not a full pass.

## look

SKILL.md sections 0, 1, 3 and 9 and ai-tells.md, with scan.mjs. Section by section, one written line each, every size, both
themes. End with the three changes that would improve the look most, each modelled on a named page
opened for this.

## grade

rubric.md. Score each surface from what is on screen, with the evidence and the count of open findings by
severity beside each score. To compare two versions, give a fresh reader the captures without saying
which is newer. Fixes are not proposed unless asked for.

## facts

data-display.md, websites.md section 4 and SKILL.md section 12. List every price, date, size, quote, name and claim. Open its
source in full. For each: matches, differs (both values), out of date, or source not reached. Check that
every link works. Ask the owner for anything that could not be opened.

## words

wording.md. Every string, including the ones that appear only in a state. Give each change as "now" and
"proposed", keeping every number and limit.

## accessibility

app-standards.md section 5 and 6, and SKILL.md section 11. Keyboard only, the contrast scan, an automated scan
(axe-core), names and roles, 200% zoom, 320 px wide, forced colours, reduced motion. Name the WCAG rule
behind each failure. Add smooth-scan.mjs for focus rings and touch-scan.mjs for touch and 200% text. Say that this is not a conformance audit.

## stress

hardening.md. Try each state for real, with test data only. On a site that is not the owner's, look and
do not submit.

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
2. Ask what wider question would have found it and the faults like it (SKILL.md, section 12), before writing a narrow one.
3. Write the smallest general check that would have caught it, with this case as its example.
4. If it can be measured, add it to a script, plant the fault in `tests/fixtures`, and check that the clean
   page still reports nothing.
5. Propose it. The owner approves each change to the skill. Test it on a different page before trusting it,
   and remove a rule that has found nothing real in five runs.

## help

Show the table in SKILL.md and stop.
