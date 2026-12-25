# Does it help? Tests of the skill

Every result is here, including the ones that went against the skill. Pages, verdicts, reports, prompts and
what each session cost are in [results/](results/).

## The newest test: a team of agents, or a second look? (25 December 2026)

A session that had never seen the skill built the bookings book of a hire shop (13 screens, about 2,700 lines of code, a second program that stands for an outside text service) and hid 30 faults in it, 18 of them hard. Four ways of checking it, all with the same model:

| | One run of 4.0.0 | Two runs, neither knowing of the other | A team of 11 agents | One run, then a second look |
|---|---|---|---|---|
| Hidden faults found, of 30 | 30 | 30 | 30 | 30 |
| Other serious faults | 12 (the second run alone: 14) | 15 | 22 | 25 |
| Annoyances | 5 | 6 | 14 | 11 |
| Trivial findings | 1 | 2 | 15 | 14 |
| False findings | 0 | 0 | 0 | 0 |
| Tokens, all | 6.7 million | 12.8 million | 49.2 million | 11.9 million |
| Minutes | 23 | 46 | 139 | 55 |

**The team:** a scout who briefs the others, seven finders with one job each (two new people, the main job and the figures, two who try to break it, the code, the look and the words), one who tries what nobody tried, and two checkers who repeat every
finding without knowing whose it was. Two browsers at a time. It reported 254 findings; 149 were the same thing said again.

**The second look:** one fresh agent with the first run's report, told to mark what that report shows was tried, to try the rest, and to repeat nothing.

- **The rule for the team was written before any result,** and it failed it: it did not find more hidden faults than the single runs, because they all found every one. It did find more in all, at four times the price of two runs.
- **The second look came out of the team's results.** Its helper for what nobody had tried reported 19 problems, all new and all confirmed. The rule for keeping it was written before it ran: at least twice as many serious faults added to run 1 as the blind second
  run added (3), and no more false ones. It added 13. Since the idea came from the same app, this is a reason to use it, not a proof.
- **It brings more small stuff:** 13 of its 32 new findings hardly mattered. So the skill now says to leave those out.
- **The hidden faults were too easy again,** although 18 were called hard. All the difference is in faults nobody had planted, and those were judged by one session, which did not know whose report was whose, in the running app.
- **Not tested:** whether the new people help. Neither single run sent any; the team sent two. The minutes of the team and of the second look were taken while other work, an antivirus scan among it, ran on the same laptop.

The app, the key, the reports, the verdicts, the rules and the team's script are in [results/2026-12-25-round-7](results/2026-12-25-round-7/).

## The test before it: version 4.0.0, with most of the skill taken out (24 December 2026)

A session that had never seen the skill built a small stock and orders app and hid 16 faults of behaviour in it. Three more sessions looked for them: with no skill, with 3.0.0 (and one lesson added after it), and with 4.0.0.
A fifth scored the three reports without being told whose they were, and tried every extra finding in the running app. The bar was set before the scores were seen: 4.0.0 replaces 3.0.0 if it finds as many planted
faults and reports no more false ones.

| | No skill | 3.0.0 | 4.0.0 |
|---|---|---|---|
| Planted faults found, of 16 | 16 | 16 | 16 |
| Other real faults found | 6 | 4 | 9 |
| Trivial findings | 5 | 4 | 3 |
| False findings | 0 | 0 | 0 |
| Price of the session | $1.87 | $2.30 | $2.68 |
| Minutes | 7.1 | 8.5 | 9.2 |

- **Nothing was lost by taking out about 95% of the text.** That is what this test was for.
- **It does not show that the skill beats a plain request.** All three found every planted fault, so those were too easy to tell them apart.
- **The three extra real faults are one run on one app.** That can be luck.
- **4.0.0 was not cheaper.** It read less of its own text and worked longer: 1.4 times the price of the plain request, against 1.2 times for 3.0.0.
- **Not tested:** the new people. In both sessions with a skill the helpers were refused a browser by the test's own set-up. Nor fixing, a large app, or real data.

The app, the key, the reports and the scores are in [results/2026-12-24-round-6](results/2026-12-24-round-6/).

## An earlier test: using the app, not judging its look (23 December 2026)

**The same app, from the same version, once with the skill (2.0.0) and once without.**

| | With the skill | A plain request to use the app and fix what it finds |
|---|---|---|
| Time | about 77 minutes, with a redesign and the owner's pauses in it | about 22 minutes |
| Problems found | 26 | 10 |
| Found by both | none | none |
| New faults it made | 6, found and fixed the same day | none reported, and nobody has looked |

- **It settles nothing.** One run each, the tasks were not quite the same, and the session that used the skill did the comparing. By the clock the plain one did better, and two of its ten were found by
  nobody else, in hours of later testing. They looked in different places: the skill met what a new person meets, the plain session what breaks when a form is filled in and a mind changed.
- **The scripts did badly.** Of 327 lines they printed, 18 were real. Layout, contrast, hover and phone checks printed 275, 5 of them real, all one fault the pass itself had made. The scripts that pressed, typed
  and saved tested nothing. What moves while a page loads was worth reading: 11 of 14.
- **People and hand checks did well.** One of six testers found the worst fault, and between them they found most of what mattered. In later testing of that app about 71 of 125 faults were led to by one of the skill's written checks.
- One trial of the 2.0.0 check on one page, not blind: it left the layout as it was and fixed what a plain request had left in, among it "3,5" hours saved as 35 and two windows undoing each other.

So by that test what the skill adds is real use and new people, on one app.

**Not tried there:** a second app; real people; and websites, shops, checking facts against sources, a repository's front page, and the script for single animations.

## The older tests, of pages, in short (23 December 2026)

| Question | 1.4.0 (round 1) | 1.5.0 (rounds 2 and 3) | 1.6.0 (rounds 3 and 4) | 1.7.0 (round 4) |
|---|---|---|---|---|
| Is a page better after a pass than before it? AI judges | 6 of 6 | 12 of 12 | 12 of 12 | 6 of 6 |
| Is it better than the same model asked plainly to "make it look, read and work like a finished professional product"? AI judges | **2 of 6** | 12 of 12 | 11 of 12 | **4 of 6** |
| Is it better than the version before it? AI judges | | not tested | 6 of 6 | **1 of 6** |
| Better than the plain request? **The owner,** not knowing which was which | not asked | 2 pages of 3 | 2 of 3, then **0 of 3** | **0 of 3** |
| Better than the untouched page? **The owner** | not asked | 3 of 3 | 3 of 3, then **1 of 3** | **1 of 3** |
| Does it find more planted faults than the plain request? | No: 24 of 24 each | No: 22 of 24, against 23 | not tested | not tested |
| Tokens, against the plain request | 1.6 times the price | 1.8 times | 3.2, then 2.2 times | **2.5 times** |

**On looks, the newest evidence is against the skill.** In rounds 4 and 5 the owner put the plain request first on all six pages, over 1.6.0, 1.7.0 and 1.9.0. In round 4 they liked
the untouched page better than at least one of the skill's versions on every page; in round 5 they put 1.9.0 above it on all three. The AI judges put 1.6.0 above plain, and 1.7.0 below 1.6.0 in 5
of 6 judgements; they were not asked in round 5. For only **finding** faults, a plain request to a strong model did as well.

## How the tests work

1. **A separate session builds three pages** from short briefs, with no skill.
2. **Two more sessions improve each page** (three in round 3). Their prompts are the same except for the words "Use the
   production-pass skill to". One of them has no skill; each of the others has one version of it.
3. **Two judges per page** open the original and the improved versions in a browser, labelled with letters
   in a random order, and rank them without being told how they were made.
4. **Planted faults (rounds 1 and 2):** a session that knows nothing of the skill hides 24 faults in one page and writes the
   answer key. Reviewers with and without the skill look for them. A scorer matches the reports to the key,
   with the lines that show how a report was made taken out.

Each session is its own `claude -p` process that loads no user settings, memories, other skills or earlier
messages. All ran on Claude Opus 5.6 at high effort, with the model read from the session's own record.

## Round 1: version 1.4.0

| Page and judge | Order, best first | Gap 1 to 2 | Gap 2 to 3 | Confidence |
|---|---|---|---|---|
| Bakery shop, judge 1 | **skill** > plain > before | small | clear | 68 |
| Bakery shop, judge 2 | **skill** > plain > before | small | clear | 60 |
| Clinic dashboard, judge 1 | plain > **skill** > before | clear | small | 88 |
| Clinic dashboard, judge 2 | plain > **skill** > before | clear | small | 86 |
| Team app, judge 1 | plain > **skill** > before | small | clear | 70 |
| Team app, judge 2 | plain > **skill** > before | small | clear | 75 |

The plain version was preferred on looks all six times. **Why the skill lost:** it fixed details and left the
page as it was. On the clinic dashboard it noticed that the next appointments sat below the first screen and
handed that back as a question; the plain session used the wide screen and put them beside the charts.

**What changed in 1.5.0:** a first step that looks at the whole page before any fault, layout changes made when
the user has said to go ahead, a side-by-side check at the end, and stricter checks of figures and wrong input.

## Round 2: version 1.5.0, on three new pages

| Page and judge | Order, best first | Gap 1 to 2 | Gap 2 to 3 | Confidence |
|---|---|---|---|---|
| API documentation, judge 1 | **skill** > plain > before | clear | clear | 82 |
| API documentation, judge 2 | **skill** > plain > before | small | clear | 82 |
| Energy account, judge 1 | **skill** > plain > before | small | clear | 72 |
| Energy account, judge 2 | **skill** > plain > before | small | clear | 60 |
| Library events, judge 1 | **skill** > plain > before | small | clear | 77 |
| Library events, judge 2 | **skill** > plain > before | clear | clear | 80 |

It was also preferred to plain on looks in 4 of 6, and on wording, ease of use and trust in 6 of 6. On the
energy page both judges thought the plain version looked slightly better.

**Planted faults, made harder:** 23 of 24 without the skill, 23 with version 1.4.0, 22 with 1.5.0. That is no
difference. These faults are still too easy to tell reviewers apart.

## Round 3: versions 1.6.0 and 1.5.0 and a plain request, on three more new pages

The question, the counting and the wording of the claims were [written down first](results/2026-12-22-round-3/plan.md).
Each page was improved three ways, so each judge ranked four versions.

| Page and judge | Order, best first | Gap 1 to 2 | Gap 2 to 3 | Gap 3 to 4 | Confidence |
|---|---|---|---|---|---|
| Support inbox, judge 1 | **1.6.0** > 1.5.0 > plain > before | small | clear | clear | 77 |
| Support inbox, judge 2 | **1.6.0** > 1.5.0 > plain > before | small | clear | clear | 77 |
| Support inbox, **the owner** | 1.5.0 > **1.6.0** > plain > before | | | | |
| Ferry booking, judge 1 | **1.6.0** > 1.5.0 > plain > before | small | clear | small | 66 |
| Ferry booking, judge 2 | **1.6.0** > 1.5.0 > plain > before | small | clear | small | 77 |
| Ferry booking, **the owner** | plain > 1.5.0 > **1.6.0** > before | | | | |
| Recipe, judge 1 | **1.6.0** > 1.5.0 > plain > before | small | small | clear | 69 |
| Recipe, judge 2 | **1.6.0** > 1.5.0 > plain > before | small | small | clear | 72 |
| Recipe, **the owner** | **1.6.0** > 1.5.0 > plain > before | | | | |

| Which was preferred | Overall | Look | Words | Use | Trust | Overall, with the owner |
|---|---|---|---|---|---|---|
| 1.6.0 over 1.5.0 | 6 of 6 | 5 of 6 | 4 of 6 | 6 of 6 | 6 of 6 | 7 of 9 |
| 1.6.0 over plain | 6 of 6 | 6 of 6 | 6 of 6 | 6 of 6 | 6 of 6 | 8 of 9 |
| 1.5.0 over plain | 6 of 6 | 4 of 6 | 6 of 6 | 6 of 6 | 6 of 6 | 8 of 9 |
| Any of the three over the original | 6 of 6 | 6 of 6 | 6 of 6 | 6 of 6 | 6 of 6 | 9 of 9 |

| Three pages improved | Tokens, all | Tokens written | Minutes | Steps |
|---|---|---|---|---|
| Plain | 5.6 million | 106,000 | 16 | 248 |
| 1.5.0 | 10.1 million | 146,000 | 24 | 256 |
| 1.6.0 | 17.7 million | 246,000 | 46 | 320 |

Most of "tokens, all" is the session reading its own earlier steps again. The whole round took 45.7 million.

**Were the new parts of 1.6.0 used?** On all three pages it ran `scan.mjs` and `delta.mjs` and asked a fresh reader.
On none did it write **the record that must be filled in**, or **the table of choices**, or say that it had skipped
them. It never opened a well-made page of the same kind, or an alternative to any choice. These are the parts meant to
stop rules being skipped, and they were skipped.

**What 1.6.0 still gets wrong.** Seen by a judge and checked by hand, or measured:

- *Made by the pass:* an emptied draft stays in the inbox list as "Draft:"; on a phone the inbox page scrolls 37 px past
  its end; "No car spaces" lost its warning colour on the ferry page; the recipe's facts wrap three and two on a phone.
- *Left in:* on a phone, each sailing that has arrived takes three lines and gives the same time twice ("Arrives 07:35,
  Arrived 07:35"). 1.5.0 had fixed this.
- *Reported by a judge, not checked:* the "reply sent" message covers part of the conversation on a phone; the ferry
  confirmation does not say what cancelling costs; scaled amounts such as "5¼ tsp vinegar".
- Both inbox judges preferred 1.5.0's words ("Assign to me", "Unassigned") to 1.6.0's ("Take it", "No one yet").
- On the recipe page no version changed the layout, and at a glance all four look alike.

**A second look.** The session that ran the test wrote its own order before opening a verdict, knowing which was which
([notes](results/2026-12-22-round-3/second-look.md)). It agreed with the judges on the inbox and the recipe. On the ferry page
it put 1.5.0 first, for its phone timetable; the judges put 1.6.0 first, because only 1.6.0 refuses a same-day
return that a car cannot check in for in time.

**What the owner said about these picks,** after seeing the results: most turned on small things, spacing and ease of use.

- **The ferry pick counts for less.** The owner said afterwards that they had not looked at those four closely, and that better
  ones were probably there. The pick stays as given, since a new one would not be blind. On the other two pages they put 1.6.0
  above plain both times, and above 1.5.0 once.
- **Later, seeing the timetable they had skipped,** the owner liked 1.5.0's "a lot better": the new time stands on the row of each late
  sailing. That was after the names were known, so it is not counted.
- *Ferry:* in the plain version's summary, "Choose a sailing" is a link to the place where it is chosen. In 1.5.0 and 1.6.0
  the same spot is dead text ("No sailing chosen").
- *Recipe:* 1.6.0's rating, a star with the score and the count beside the author, "looks professional".
- *Inbox:* spacing, centring, and no words that were already obvious. 1.6.0 had added the labels "Handled by" and "Sort by"
  over two menus that already read "Anyone" and "Longest wait". 1.5.0 had not.

**Something else that may have swayed the ferry page.** That page shows today's sailings by the clock. Only the plain version
uses British time, so late in the evening in America, when it was judged and when the owner's pictures were taken, it
showed a morning's timetable with delays in colour, and the other three showed a finished day in grey.

## Round 4: versions 1.7.0 and 1.6.0 and a plain request, on three more new pages

Set up as round 3 was, with the question and the counting [written down first](results/2026-12-23-round-4/plan.md).

| Page and judge | Order, best first | Gap 1 to 2 | Gap 2 to 3 | Gap 3 to 4 | Confidence |
|---|---|---|---|---|---|
| Invoices, judge 1 | 1.6.0 > **1.7.0** > plain > before | small | small | clear | 66 |
| Invoices, judge 2 | 1.6.0 > **1.7.0** > plain > before | small | small | clear | 66 |
| Invoices, **the owner** | plain > before > **1.7.0** > 1.6.0 | | | | |
| Insurance claim, judge 1 | 1.6.0 > **1.7.0** > plain > before | small | clear | clear | 62 |
| Insurance claim, judge 2 | **1.7.0** > 1.6.0 > plain > before | small | clear | clear | 68 |
| Insurance claim, **the owner** | plain > **1.7.0** > before > 1.6.0 | | | | |
| Exhibition, judge 1 | 1.6.0 > plain > **1.7.0** > before | small | small | clear | 60 |
| Exhibition, judge 2 | plain > 1.6.0 > **1.7.0** > before | small | small | clear | 60 |
| Exhibition, **the owner** | plain > 1.6.0 > before > **1.7.0** | | | | |

| Which was preferred | Overall | Look | Words | Use | Trust | Overall, with the owner |
|---|---|---|---|---|---|---|
| 1.7.0 over 1.6.0 | **1 of 6** | 2 of 6 | 2 of 6 | 3 of 6 | 3 of 6 | 3 of 9 |
| 1.7.0 over plain | 4 of 6 | 4 of 6 | 5 of 6 | 3 of 6 | 3 of 6 | 4 of 9 |
| 1.6.0 over plain | 5 of 6 | 3 of 6 | 6 of 6 | 5 of 6 | 3 of 6 | 5 of 9 |
| 1.6.0 or 1.7.0 over the original | 6 of 6 each | 6 of 6 | 6 of 6 | 6 of 6 | 6 of 6 | 7 of 9 each |
| Plain over the original | 6 of 6 | 6 of 6 | 6 of 6 | 6 of 6 | 6 of 6 | **9 of 9** |

| Three pages improved | Tokens, all | Tokens written | Minutes | Steps |
|---|---|---|---|---|
| Plain | 8.1 million | 95,000 | 15 | 188 |
| 1.6.0 | 17.4 million | 235,000 | 38 | 307 |
| 1.7.0 | 20.1 million | 254,000 | 49 | 407 |

The whole round took 59.9 million tokens.

**What may be said, by the rule set before the test:** the AI judges prefer 1.6.0 to 1.7.0 (5 of 6) and 1.6.0 to the plain request (5 of 6). They do not clearly
prefer 1.7.0 to the plain request: on the exhibition page both put the plain version above it. The owner prefers the plain request to both.

**What went with the owner's order.** Looked at afterwards, so it is an idea to test and not a finding. The two skill versions pack more in. On the invoice page the
first screen holds 253 words in the plain version, 263 in the original, 288 in 1.7.0 and 342 in 1.6.0, which is close to the owner's order; 1.6.0 halved the height of the rows
and put a value over every bar, and it is what the AI judges liked best. On the exhibition page the plain version made the pictures larger (612 px
wide against 532). The claim versions look nearly alike; 1.6.0, last there, is the one with a grey box round the policy.

**What 1.7.0 did better, measured by hand.** "3,5" hours at £45 comes to £157.50; in the other three it comes to £1,890. A claim of "284,50" is read as £284.50; plain and
the original read £28,450, and 1.6.0 shows no estimate. A new invoice for the Norwegian client starts at its usual 0% VAT, and at 20% in the other three. These did not win it a page.

**What 1.7.0 still gets wrong.** From the judges: on a phone the exhibition's menu scrolls away on a page 17,000 px long; "Open today" has a hollow dot that reads as closed;
the blocks of money owed are all one width, whatever the amount.

**Was the record used?** The scan wrote it each time. It was filled in on two pages of three. On the claim page the scan stopped and waited, the pass went round it with `--anyway`, left all 26 boxes empty and did not say
so. Real sites were opened for comparison on the exhibition page (two museums) and the claim page (GOV.UK); on the invoice page it wrote "not run", with the reason. It did not cost
less than 1.6.0, which was the hope: 15% more tokens.

**A second look.** The session that ran the test wrote its own order before opening a verdict, knowing which was which
([notes](results/2026-12-23-round-4/second-look.md)): 1.7.0 first on two pages, 1.6.0 on the third, plain third every time. It judged as the AI judges do, by faults fixed, and is as far from the owner as they are.

## Round 5: version 1.9.0, the lighter one, against a plain request

Seven sessions, the owner as the only judge, and what to do with each answer [written down first](results/2026-12-23-round-5/plan.md).

| Page | The owner's order, best first |
|---|---|
| Staff rota | plain > **1.9.0** > before |
| Guesthouse | plain > **1.9.0** > before |
| Reading log | plain > **1.9.0** > before |

| Three pages improved | Tokens, all | Tokens written | Minutes | Steps |
|---|---|---|---|---|
| Plain | 5.9 million | 108,000 | 17 | 207 |
| 1.9.0 | 15.6 million | 215,000 | 47 | 336 |

**By the rule written beforehand, 0 of 3 means the skill becomes a checker** that finds and fixes what is broken and leaves the look to a plain request. The owner gave no reasons.

**What the pages show** (looked at afterwards, knowing which was which). The plain version recomposed two of the three: its rota is 11% wider and its rows taller (66 px against 55), so it fills the window, with
fewer marks on it; its reading log is 10% wider, and the year's summary comes up onto the first screen. 1.9.0 hardly moved the layout of any page: 0%, 0% and 1% wider. It had been told to keep a page's calm.
**So the idea behind 1.9.0 was wrong, or carried too far.** The plain reading log was also the fuller one (244 words on its first screen against 225), and it won.

**Was the record used?** Filled in completely on two pages. On the rota page there is none in the session's folder.

## What these tests do not show

- **Three pages a round is few.** Most of the gaps between first and second were small. In round 3 all were.
- **Rounds 1 and 2 used different pages.** Version 1.4.0 was not run on the round 2 pages, so part of the change
  between rounds may come from the pages and not the version.
- **The judges are the same model that did the work.** They may share its taste. In round 3 all six gave the same order,
  and the owner gave that order on one page of three. Two judges who agree are not two separate opinions.
- **One person has compared the pages without knowing which is which,** in round 3 only. They made the skill, though they
  did not know which pages it had touched. No real visitors have used them.
- **One run each.** The same session run twice gives different results.
- **All pages were made by the same model** and were good to begin with. Old, large or badly built sites are
  not tested, and neither are apps with a real server.
- **Tests before these two rounds** informed the skill but are not counted: some of their agents had been passed
  the owner's remarks.

**Version 2.0.0 has not been tested this way.** It follows from rounds 4 and 5: if a first look says the page needs it, it designs with no rules, as the plain request did, and checks afterwards, changing the look only where something is broken. The next
round should ask two things (two trials on the rota page, not blind, went well; the README says what they did): does the owner like its pages at least as much as the plain request's, and does it leave fewer faults in them?

## Rules for later rounds

- **Measure how hard a planted fault is; do not guess.** "Made harder" still gave 23 of 24 to a plain request. Give the
  page to plain sessions first, keep the faults at least one of them misses, then compare on fresh sessions. Using the
  same sessions again would favour the skill. Report the full set as well as the hard one.
- **Include a page that is already good.** Finding faults is only half of it: count the ones a review makes up.
- **Check in the log that pictures reached the agent.** A screenshot saved under a name may never have been shown to it.
- **Do not test on pages the skill's rules came from,** and do not write the answer key from the skill's own report.

## Run them yourself

`playwright-core` must be installed in the work folder, and Chrome on the computer. Rounds 1 and 2 are about 17 sessions; these
cost about $38 and $43 at list prices.

```
python evals/chain.py <work folder> <skill folder> <older skill folder>             round 1
python evals/chain.py <work folder> <skill folder> <older skill folder> --round-2   round 2
python evals/chain.py <work folder> <skill folder> <older skill folder> --round-3   round 3: four versions, 16 sessions
python evals/chain.py <work folder> <skill folder> <older skill folder> --round-4   round 4: the same, other pages
python evals/chain.py <work folder> <skill folder> <skill folder> --round-5         round 5: no AI judges, the owner picks
python evals/check.py <work folder> --denied                                         was each session a fair test?
python evals/pick.py <work folder> <folder>                                          a page to pick favourites on, names hidden
python evals/collect.py <work folder> <name>                                         tables and files
```

Which version is which, and the full logs, go in `<work folder>-key`, outside the folders the judges work in.

Finished steps are skipped if a round is started again. `node tests/run.mjs` tests the scripts by themselves.
