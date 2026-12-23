# Round 3: the plan, written before the first session

**Question.** Does version 1.6.0 (commit 7405bcc) beat 1.5.0 (commit 724b57b) and the same model asked plainly?

**Sessions: 16.** One builds three pages with no skill (prompts/create-3.md: a support inbox, a ferry booking page, a
recipe). Nine improve them: plain, 1.5.0 and 1.6.0 on each (improve-plain.md, improve-skill.md; the same words but for the
skill's name). Six judge: two on each page, four versions as A to D in an order drawn at random for each judge (judge-4.md).
All on Claude Opus 5.6 at high effort, helper agents included. Each session may spend up to the same limit ($16 at list price
for improving, $8 for judging, $12 for building).

**Before a page is judged**, its logs are checked: the skill was loaded and was the right version, scan.mjs ran for 1.6.0,
nothing important was denied, nothing outside the session's folder was opened. A session that broke is run again and the
report says so. A session is never run again because of how its page looks.

**What counts**

- Main result: in how many of the six judgements 1.6.0 is placed above 1.5.0, and above plain.
- "1.6.0 beats X" is said only at 5 or 6 of 6, with no page where both judges put X above it. 4 of 6 is "leaning", 3 of 6
  is "no difference", and less is a loss. With six judgements even 6 of 6 is weak evidence.
- The owner orders the versions of each page without names before seeing any result, as a third judge. Totals are given with
  and without the owner's.
- The same counts for look, words, use and trust. Average place. Tokens, minutes and steps for each version.
- For 1.6.0: whether the filled-in record and the choices table are in its report, and which steps say "not run".
- The session that ran the test looks at every version itself, and writes its own order before opening a verdict.

**No planted faults this time.** They did not tell reviewers apart in rounds 1 and 2.

Briefs, prompts, scripts and both versions of the skill are fixed from here on. Their SHA-256 sums:

```
09cbe513e4f437aba2baf34126355cd1cfd58ab223a1dc7a6fad14934ae3c7c8 *run.py
23a13f03a96a88a9bdfefad09f5e3bc8112e8ca71836af7e8b518f668244cae2 *chain.py
01828f8859e81c1a0a7fccad5c66805860bb78db1fe540cf74b765aa4a533382 *collect.py
f0ad1216a30a42d16eb4515b7a42766d8d7cbd469efe8a4a102a7ee422629348 *check.py
b907fb74e5366011edb24a7c315b5f8c49ada2d9f1df646374981ffbbf6e2edd *prompts/create-3.md
c51274f6c8711cea0a27d403ddd1d738854aaee7ba9bd26655180d439d4edd7f *prompts/improve-plain.md
7d6f5c9723c6e3d5b05a9dee1e744cbeda6f4c088625eb3bfffddd596af3f6af *prompts/improve-skill.md
3dd0acac04b31b6f70bc4dee30a9f9cbef3efb34246544534dce557e719c951b *prompts/judge-4.md
```

After the round: two words in the help text of collect.py were changed, so its sum no longer matches. It prints the same tables.
pick.py, which only shows the pages to the owner, was written during the round.
