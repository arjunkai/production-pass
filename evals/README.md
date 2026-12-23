# Does it help? Tests of the skill

Every result is here, including the ones that went against the skill. Pages, verdicts, reports, prompts and
what each session cost are in [results/](results/).

## In short (22 December 2026)

| Question | Version 1.4.0 | Version 1.5.0 |
|---|---|---|
| Is a page better after a pass than before it? | Yes, 6 of 6 judgements | Yes, 6 of 6 |
| Is it better than the same model asked plainly to "make it look, read and work like a finished professional product"? | **No, 2 of 6** (won 1 page of 3) | **Yes, 6 of 6** (won 3 pages of 3) |
| Does it find more planted faults than the same model asked plainly? | No: 24 of 24 each | No: 22 of 24, against 23 |
| What it cost, against the plain request | 1.6 times | 1.6 times |

So far the skill earns its cost when it **improves** a page. For only **finding** faults, a plain request to
a strong model did as well.

**Version 1.6.0 has not been tested this way yet.** It came from nine reviews of what 1.5.0 misses: 74 past misses sorted by cause,
three real websites, three real apps, phones, smoothness, visual quality, speed, faults in the scripts, and what other
checklists cover. Two findings shaped it. Of 17 things 1.5.0 missed, 11 were rules it already had and did not follow. And
five of the 15 faults judges saw in its pages had been made by the pass itself. It is not a claim that 1.6.0 is better.

## How the tests work

1. **A separate session builds three pages** from short briefs, with no skill.
2. **Two more sessions improve each page.** Their prompts are the same except for the words "Use the
   production-pass skill to". Only one of them has the skill.
3. **Two judges per page** open the original and both improved versions in a browser, labelled A, B and C
   in a random order, and rank them without being told how they were made.
4. **Planted faults:** a session that knows nothing of the skill hides 24 faults in one page and writes the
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

## What these tests do not show

- **Three pages a round is few.** Most of the gaps between first and second were small.
- **The two rounds used different pages.** Version 1.4.0 was not run on the round 2 pages, so part of the change
  between rounds may come from the pages and not the version.
- **The judges are the same model that did the work.** They may share its taste. Nobody has yet compared the
  pages by eye without knowing which is which, and no real visitors have used them.
- **One run each.** The same session run twice gives different results.
- **All pages were made by the same model** and were good to begin with. Old, large or badly built sites are
  not tested, and neither are apps with a real server.
- **Tests before these two rounds** informed the skill but are not counted: some of their agents had been passed
  the owner's remarks.

## Run them yourself

`playwright-core` must be installed in the work folder, and Chrome on the computer. A round is 17 sessions; these
cost about $38 and $43 at list prices.

```
python evals/chain.py <work folder> <skill folder> <older skill folder>             round 1
python evals/chain.py <work folder> <skill folder> <older skill folder> --round-2   round 2
python evals/collect.py <work folder> <name>                                         tables and files
```

Finished steps are skipped if a round is started again. `node tests/run.mjs` tests the scripts by themselves.
