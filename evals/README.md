# Does it help? Tests of the skill

Every result is here, including the ones that went against the skill. Pages, verdicts, reports, prompts and
what each session cost are in [results/](results/).

## In short (22 December 2026)

| Question | 1.4.0 (round 1) | 1.5.0 (round 2) | 1.5.0 (round 3) | 1.6.0 (round 3) |
|---|---|---|---|---|
| Is a page better after a pass than before it? | 6 of 6 judgements | 6 of 6 | 6 of 6 | 6 of 6 |
| Is it better than the same model asked plainly to "make it look, read and work like a finished professional product"? | **2 of 6** | 6 of 6 | 6 of 6 | 6 of 6 |
| Is 1.6.0 better than 1.5.0? | | | | 6 of 6, by a small gap each time |
| **What did the owner prefer,** not knowing which was which? | not asked | not asked | above plain on 2 pages of 3 | above plain on 2 of 3, **above 1.5.0 on 1 of 3** |
| Does it find more planted faults than the plain request? | No: 24 of 24 each | No: 22 of 24, against 23 | not tested | not tested |
| What it cost, against the plain request | 1.6 times the price | 1.6 times | 1.7 times (1.8 times the tokens) | **2.6 times (3.2 times the tokens)** |

The AI judges prefer 1.6.0 every time. The one person who has compared the pages does not: they put it first on one page
of three. So 1.6.0 is better by the rule set before the test, and the only human evidence does not back it up. It also
uses 1.7 times the tokens of 1.5.0. For only **finding** faults, a plain request to a strong model did as well.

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

**Version 1.7.0 was run in round 4** ([plan](results/2026-12-23-round-4/plan.md)); its results are not written up yet. One thing is known already: in one of
its three passes the scan stopped for the unfilled tables, the pass went round it with `--anyway`, left all 26 boxes empty and did not say so.

**Version 1.8.0 has not been tested this way.** `--anyway` now needs a reason, which every later scan repeats. Its record is longer, with the app's features and
whole jobs: whether that gets filled in, and what it costs, is the first thing to test.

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
python evals/check.py <work folder> --denied                                         was each session a fair test?
python evals/pick.py <work folder> <folder>                                          a page to pick favourites on, names hidden
python evals/collect.py <work folder> <name>                                         tables and files
```

Which version is which, and the full logs, go in `<work folder>-key`, outside the folders the judges work in.

Finished steps are skipped if a round is started again. `node tests/run.mjs` tests the scripts by themselves.
