# Round 5: the plan, written before the first session

**Question.** Does the owner prefer pages finished with version 1.9.0, the lighter one, to pages finished by the same model asked plainly?

**Sessions: 7.** One builds three new pages with no skill (prompts/create-5.md: a café's rota, a guesthouse's website, a reading log); six improve them, three plain and
three with 1.9.0. Prompts, model (Claude Opus 5.6, high effort, helpers too) and spending limits as in round 4. **No AI judges:** in rounds 3 and 4 they agreed with
each other and not with the owner, and it is the owner's view that is in doubt.

**The owner's order.** Three versions a page (untouched, plain, 1.9.0), numbered at random, pictures and real pages. They are asked for a few words on why, and may say "too close to call".
The session that runs the test shows no result, cost or opinion about the pages before the picks are in.

**What will be done with the answer,** decided now:

| 1.9.0 above plain on | Then |
|---|---|
| 3 pages of 3 | Good news, not proof: by chance alone it happens 1 time in 8. The full pass stays as it is |
| 2 of 3 | No answer: chance gives 2 or more half the time. Said so, and the owner decides |
| 1 or 0 of 3 | The skill becomes a checker that finds and fixes what is broken, and leaves the look to a plain request |

"Too close to call" counts as neither.

**Also counted:** tokens against plain; whether the record's 17 boxes were filled in; whether `delta.mjs` called the page fuller, and what the pass did about it; whether `--anyway` was used.

**What it cannot show:** one person, three pages, all made by the same model and good to begin with. The owner has read what 1.9.0 is meant to do, and may recognise it.

The skill, briefs, prompts and counting are fixed from now on. SHA-256:

```
c897eb51b86ef4ab957697b524001916d5309f4a1637742a9e8939005bf64dee *run.py
fb01d54b57958b0b6039bfc1b981de55a9616cfcd7ab87f7766546bbae90c654 *chain.py
24976e3c6f3e752b40d5c69e37932fe26cc30850a60bc52dd8c40c9d97b83e04 *collect.py
f0ad1216a30a42d16eb4515b7a42766d8d7cbd469efe8a4a102a7ee422629348 *check.py
fd9f8fb9dfc4db8d2b46bad02d6053331e93befa95edeffa4cb6e058a2a3753d *pick.py
1ac048350dc94976bcba0d720282810920324ff8d6c0ccc20ab0afabe06ebf50 *prompts/create-5.md
c51274f6c8711cea0a27d403ddd1d738854aaee7ba9bd26655180d439d4edd7f *prompts/improve-plain.md
7d6f5c9723c6e3d5b05a9dee1e744cbeda6f4c088625eb3bfffddd596af3f6af *prompts/improve-skill.md
```
