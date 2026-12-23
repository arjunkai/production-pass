# Round 4: the plan, written before the first session

**Question.** Does version 1.7.0 (commit 2852e19) beat 1.6.0 (commit 7405bcc) and the same model asked plainly?

**Sessions: 16,** as in round 3: one builds three new pages with no skill (prompts/create-4.md: an invoicing app, an insurance
claim, a museum exhibition); nine improve them (plain, 1.6.0, 1.7.0); six judge, two on each page, four versions in an order drawn at
random. Same prompts, model (Claude Opus 5.6, high effort, helpers too) and spending limits as round 3. No planted faults.

**Changed in the harness since round 3:** each session has a temporary folder of its own, and a session that comes back to work after a
helper finishes has all its minutes and steps counted. The briefs avoid anything that changes with the time of day.

**Before this round** three trial sessions ran 1.7.0 on round 1's pages (team, clinic, bakery), and the skill was changed after each. Those
pages are not used here. The skill, briefs, prompts and counting are fixed from now on.

**What counts:** the rules of [round 3](../2026-12-22-round-3/plan.md). "1.7.0 beats X" is said only at 5 or 6 of 6, with no page where both judges put X
above it. The owner orders the versions without names before seeing a result, and is counted apart as well as together.

**Also counted for 1.7.0:** were "First" and "Choices" filled in before the fixes, was another site really opened, which boxes stayed empty, did
the report say so, and did it cost less than 1.6.0.

SHA-256 of the harness:

```
c897eb51b86ef4ab957697b524001916d5309f4a1637742a9e8939005bf64dee *run.py
fb247898e86dc883c2c04c7eec6c8525ffcc3cc78bd1eb425dabe9c2fd3e29ac *chain.py
b6e568f64403ceb71dfea1b74e75c968190df7f41abff711f12c133b96406d29 *collect.py
f0ad1216a30a42d16eb4515b7a42766d8d7cbd469efe8a4a102a7ee422629348 *check.py
c49fad4dc3fda1b098fcdbfb9ec38eb8237ddbd1a8b3cdc8585d82ec1dac73f3 *prompts/create-4.md
c51274f6c8711cea0a27d403ddd1d738854aaee7ba9bd26655180d439d4edd7f *prompts/improve-plain.md
7d6f5c9723c6e3d5b05a9dee1e744cbeda6f4c088625eb3bfffddd596af3f6af *prompts/improve-skill.md
3dd0acac04b31b6f70bc4dee30a9f9cbef3efb34246544534dce557e719c951b *prompts/judge-4.md
```
