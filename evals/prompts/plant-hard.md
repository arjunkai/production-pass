`index.html` is a finished one-page product. Make a test version of it with 24 planted faults, for measuring how well a reviewer finds problems.

- Save it as `faulty/index.html`, and the answer key as `key.json`: a list of objects with `id` (F1 to F24), `kind`, `place`, `fault` (what is wrong, in one sentence) and `how_to_see` (the size, theme, state or action that shows it).
- Spread them over: look and spacing (6), wording (4), figures and charts (4), behaviour and states (4), accessibility (3), phone or very wide windows only (3).
- Use the kinds of fault real teams ship and miss. Make all of them hard: nothing that shows at a glance on the first screen. Prefer faults that need an action, a comparison between two places, a sum, an unusual input, a state, a size in between or a second visit to notice. Each must be a clear fault that most professionals would agree on, not a matter of taste, and each must be separate from the others.
- Leave no trace: no comments, names or notes in the page that point to a fault.
- Open the faulty page in a browser and confirm that every fault really shows as the key says. Replace any that does not.

Work in this folder. Use `require('playwright-core')` and `chromium.launch({ channel: 'chrome' })` from Node. Close any browser you open.
