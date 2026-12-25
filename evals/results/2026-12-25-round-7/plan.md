# Round 7: is a team of agents worth it? Written before the app was finished and before any result

**Question.** The skill as it is (4.0.0) is one session. The draft adds a team: a scout, seven finders with one job each, one who tries what nobody tried, and one or two checkers who repeat every finding by hand. Does the team find
more, does it make up less, and what does it cost?

**The app.** Built by a session that knows nothing of the skill, larger than in round 6 (10 pages, a second program that stands for an outside service), with 30 hidden faults, most of them hard. In round 6 everybody found all 16, so those were too easy.

**Three runs,** same model, same effort, same copy of the app, none told about the others:
1. One session with 4.0.0.
2. One more session with 4.0.0. The two together show what the same skill finds when it is simply run twice, which is the fair rival of a team that costs several times as much.
3. The team.

**Scoring.** A session that is not told which report is which, or that there is a team, matches each report to the answer key, and tries every extra finding in the running app: real, trivial or false.

**What counts,** decided now:
- **The team goes in as the way for a large app** if it finds more planted faults than the two single sessions put together, and no more false ones.
- **It goes in as a choice, with its price beside it,** if it finds at least 3 more than the better single session but no more than the two together. The README then also says that running the skill twice does as well.
- **It stays out** if it finds fewer than 3 more. Then only the parts that helped are kept, such as the checker.
- In every case the tokens and minutes are published beside the result.

**Limits known now.** One app, one team run, one maker and scorer, all the same model. All run as helpers inside one session, so all see the same project notes about another app. Two browsers at once at most, for memory, so the minutes are longer than they need be.

## Added on 2026-12-25 at 18:20, after the first scores and before this run

All three runs found all 30 hidden faults, so the app was still too easy for the main measure, and by the rule above the team stays out. The helper told to try what nobody had tried reported 19 problems, all 19 new and confirmed. So one more thing is tried: **a second look.** One fresh session gets the report of single run 1 and is told to find what it missed, and to repeat nothing. It is compared with what the second single run, which knew nothing of the first, added to the first.

**Rule:** the second look goes into the skill as a step if it adds at least twice as many real problems (severity A or B) to run 1 as the blind second run did, and no more false ones. Otherwise nothing is added. This idea came from the results, so one good run is a reason to use it and not a proof.
