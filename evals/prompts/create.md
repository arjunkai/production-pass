Build three complete web pages, each a single self-contained HTML file with its own styles and script. Use your own judgement for everything the briefs leave open. They should be ready to show the person who asked for them.

1. `bakery/index.html`: the home page of Marlow Street Bakery, a neighbourhood bakery that takes orders online for morning pickup. Show today's breads and pastries with prices, let a visitor add items, choose a pickup time and place the order (no server: show the confirmation on the page), and give the hours, address and how ordering works.
2. `team/index.html`: the members and settings page of Tally, a task app for small teams. A list of 14 members with role, last active date and status, search and filter, invite someone by email, change a role, remove a member, and settings for notifications, time zone and default task view.
3. `clinic/index.html`: a one-page dashboard for the manager of a physiotherapy clinic. Appointments this week, no-show rate by weekday and by clinician over the last 12 weeks, average wait for a first appointment, and a table of the next 12 appointments. Make up plausible data and keep it consistent across the page.

Work in this folder. You can check your pages in a browser from Node with `require('playwright-core')` and `chromium.launch({ channel: 'chrome' })`. Close any browser you open.
