# Websites: guides, courses, docs and product pages

Load this when the thing under review is a website and not an app. The rest of the skill was written
from apps, so this file says what changes. It rests on one full test (a course and a buying guide,
2026-12-22) and eight professional pages opened at full size. Treat its numbers as starting points.

## 1. Which files to load

| Page | Load | Skip unless it applies |
|---|---|---|
| Guide, article, docs | wording, data-display (if it has figures), ai-tells | hardening sections 1 to 3 and 5, scene lessons |
| Course or lessons | the same, plus app-standards section 5 (progress, place and history) | scene lessons |
| Product or pricing page | wording, data-display, ai-tells | scene lessons |
| Shop, sign-up, checkout | all of hardening | scene lessons |
| Local business, club, charity | wording, and section 4b below | scene lessons, most of ai-tells |
| Repository page | repo.md | most of the rest |

## 2. Before judging, answer four questions

1. **What is this page for, and who reads it?** Write one sentence. Judge everything against it.
2. **What would change the reader's decision?** A better default, a cheaper route, a warning, a missing
   cost. Each should be among the easiest things to find on the page.
3. **What do the main alternatives cover?** Open two to four in full. List what they have that this page
   does not, and what this one has that they do not. The first screen should say the second.
4. **Is anything basic missing?** Something the page relies on and never explains.

## 3. Layout

- **One top bar on every page of the site, and only one**: the site's name on the left, its pages beside
  it or on the right, 44 to 64 px tall. A long page's own sections go in a list at the side (web.dev, most
  docs), folded into one line on phones. An owner found a second bar under the first confusing, and a
  section menu halfway down the page worse.
- **One left edge.** The bars, the headline and every section start on the same line at every width.
- **Check the widest screen first.** Decide what a wide window does: a centred column (Claude Academy
  uses about 960 px at 2560) or a layout that spreads (Apple's shop). Either is fine; half of each is not.
- **Dividers are thin and grey**; section headings and space do most of the separating.
- **Option cards:** about 16 px of padding, three lines at most, the same kind of information in the same
  place in each, prices level, the chosen one marked by a stronger outline (Apple's shop). **Press each option and list the figures
  that change.** The two or three that decide the choice stand on every option before anything is pressed.
- **Links in text** use a quiet underline in the text colour. The accent colour has one job.

## 4. Content

- **Facts are checked against the sources the page cites.** Prices, sizes, dates, quotes, availability.
- **Every price or figure that matters has a date and a source beside it**, and says if it is an estimate.
- **The default is the one the page itself recommends.** People rarely change it.
- **Headings and captions agree with the figures under them.** A value past the end of a chart is
  visibly cut, with its number.
- **Advice for before a purchase comes before the shopping list.**
- **Text written to one person is cut**, such as notes about the author's own account.
- **Videos and other recommendations** are compared with others before they are kept (method.md, section 12).
- **Teaching text shows its sources,** one to four with each lesson or section (lessons.md, 82).
- **Read every date against today.** A schedule shows the next event. "Coming soon" is still true.
- **Follow every outside link to where it ends.** If the domain changed, read the title: is it still who the page
  says? A club's link had been taken over by a gambling site and still answered "200". site-scan.mjs, `moved`.
- **The facts are in the page itself.** Load it once with scripts off: prices, sources and headings still make
  sense, and nothing is left as an empty box.
- **What the page says loads from other sites is true** (fonts, thumbnails, players).

## 4b. A local business, a club, a small shop

Write the three things its visitors come for: a restaurant's menu, hours and directions; a club's next meeting, how to
join and who to call; a shop's total cost, stock and returns. From the home page on a phone, reach each in one press and
check the answer is really there. Run site-scan.mjs over the main pages: on real sites it found an empty menu page, a
map that never drew and a page whose own content began below a full screen of photo. Not yet tested on a finished pass.

## 5. Drawings and pictures

- Does each shape read as the thing it stands for? Ask someone to name the parts.
- Names go in one list beside the picture at normal text size, lit together with the part. Nothing is stamped on
  the picture and no lines run across it (lessons.md, 79).
- Parts are evenly spaced, and a pointer ends on its part in every state of the drawing.
- Anything that can be pressed says so before it is pointed at, by a mark nothing else in the picture has
  (scenes.md). Movement stops within five seconds.
- Product names in plain text are fine. Do not copy a company's logo into artwork without checking its
  brand rules.
- Photos and thumbnails have enough pixels for the size they are drawn at.

**The logo** (icon-scan.mjs, or `scan.mjs --site`, does what can be measured; not part of the newest test).
- The name or logo is at the top left and leads home. In a test with 128 people on four sites, logos there were remembered far more often (NN/g).
- Tab icon: square, larger than 48 px, clear at 16 px on a light and a dark tab, with a PNG or ICO beside an SVG. Home screen: 180 px. A shared link has a picture.
- **No logo, or a weak one, is a finding, never a silent new logo.** Until the owner decides, use the name in the site's own font.

## 6. Courses

- Each level says what is needed first and what the reader can do at the end.
- "Mark as done" can be undone and is separate from "Next".
- Leaving for another page and coming back returns to the same lesson.
- Numbers in a try-it tool never contradict its own verdict: round up when comparing with a limit.
- The last lesson ends with a next step, not a dead button.

## 7. Pages opened for this file

At 2560 x 1300 on 2026-12-22: Apple's Mac Studio shop page, Claude Academy, web.dev and Framework
Desktop. At 1366 x 700: web.dev, Hugging Face's LLM course, The Odin Project and Stripe Payments. Still
needed: news, a small business, a nonprofit, a portfolio and a shop.
