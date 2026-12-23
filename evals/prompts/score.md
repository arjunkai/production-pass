`key.json` lists 24 faults planted in a web page. `report-1.md`, `report-2.md` and `report-3.md` are three separate reviews of that page. Score each report against the key.

For every fault and every report decide `hit` (it names the same problem in the same place; the fix and the wording do not have to match), `partial` (a closely related problem, or only a minor part of it) or `miss`. Be equally strict with all three. Go back over every `miss` with a text search before you settle it. Do not try to work out who wrote the reports.

Write `scores.json`: `{"F1": {"1": ["hit", "finding 4: a few of its words"], "2": ["miss", ""], "3": [...]}, ...}`.
