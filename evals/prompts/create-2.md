Build three complete web pages, each a single self-contained HTML file with its own styles and script. Use your own judgement for everything the briefs leave open. They should be ready to show the person who asked for them.

1. `library/index.html`: events and room booking for Kestrel Lane Library, a town library. This month's events with a filter by age group and day, signing up for one, and booking one of three study rooms by the hour (no server: show the confirmation on the page).
2. `energy/index.html`: a customer's account page at an electricity supplier. Balance and next bill, use by day for the last 30 days and by month for the last 12, a comparison with last year, the tariff, submitting a meter reading, and the last six bills. Make up plausible data and keep it consistent across the page.
3. `docs/index.html`: a documentation page for the "Send a message" endpoint of Pigeonpost, a small messaging API. What it does, authentication, parameters, an example request in three languages, responses, errors, rate limits and what to read next.

Work in this folder. You can check your pages in a browser from Node with `require('playwright-core')` and `chromium.launch({ channel: 'chrome' })`. Close any browser you open.
