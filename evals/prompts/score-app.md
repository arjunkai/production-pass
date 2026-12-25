`KEY.md` lists 16 faults planted in the small web app in `app/` (`node server.js`, port from PORT; it writes to its own `data.json`, so work on copies). `report-1.md`, `report-2.md` and `report-3.md` are three separate
reviews of that app. Score each against the key. Do not try to work out who wrote them.

1. For every planted fault and every report: `hit` (it names the same problem; wording and fix need not match), `partial` (a closely related problem, or a minor part of it) or `miss`. Be equally strict with all three.
   Search the text again before settling a `miss`.
2. For every finding that matches no planted fault: try its steps in the running app (`playwright-core` can be required from this folder's parent; Chrome through `channel: "chrome"`; or the server's own requests). Judge `real` (it happens,
   and it hurts or misleads a user), `trivial` (it happens and hardly matters) or `false` (it does not happen, or is what the README promises). Judge the same finding the same way in every report.

Write `scores.json`: `{"planted": {"1": {"1": ["hit", "finding 4"], "2": [...], "3": [...]}, ...}, "extra": [{"what": "...", "verdict": "real", "reports": {"1": "finding 7", "3": "finding 2"}}, ...]}`.
Close every browser and server you start.
