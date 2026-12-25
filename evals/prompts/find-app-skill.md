Use the production-pass skill, reporting only. In this folder is a small web app (`node server.js`, port from the PORT environment variable; read its README.md). Check whether it holds up before real people use it. Use it in a browser: `playwright-core` can be
required from this folder's parent, with Chrome through `channel: "chrome"`. Find everything that is broken: whatever loses work, gives a wrong or false answer, stops a job, or misleads. Do not fix anything.

Write `REPORT.md`: numbered findings, worst first, each with the exact steps, what happens and what should happen. Only what you have seen happen. End with what you did not check.
Close every browser and server you start.
