# The repository's front page

Load this when the app's repository is public or about to be: its README and its GitHub page are
the first surface most people see, and they get the same pass as any page of the app. The model
here is a real repository that reads well (wormscore, by this skill's author, as of
2026-12-22). When the repository under review is that one, or any you would cite, compare it with
two or three other well-kept repositories of the same kind instead (lesson 62); check the current
version of any repo you cite before copying it.

## 1. The README, top to bottom

GitHub's own first screen is the repository's description and its list of files; the README starts below them, often
more than a screen down. So write the one-line description first, and keep few entries at the root. Then, in the README,
order matters more than length.

1. **Who it is.** The logo, small and centred, with alt text that says what it shows. The name.
2. **The one thing to do next**, as large buttons only if there is a download or a live site
   ("Download for Windows", "Download for macOS", "Open the app"). No more than two or three.
3. **Status that a user would check**, as small badges on one line: version or package, license,
   tests, a DOI or citation if it has one. No badge that is always green or says nothing (stars,
   "made with", "PRs welcome").
4. **What it does, in a paragraph**, in the user's words, then three to five bold-led points
   ("**Local:** it runs on your computer. Nothing is uploaded."). Say what it is not, if people
   will assume it is.
5. **A picture of the real thing** under it: a screenshot or a short recording of the app in use,
   at the width GitHub shows (about 820 px), with a caption saying what is on screen and where
   any data came from. Real data or a demo that looks real; never a mock-up.
6. **Install**, then **Try it in two minutes**: the fewest steps that get a newcomer to the
   moment the app is useful, each step one line, commands in code blocks that run as written.
7. **How it goes**: the main flow in a few steps, with one more picture.
8. **Documentation**: a list of links, each with one line on what is behind it (guide, methods,
   sources, changelog, roadmap). The README is not the manual.
9. **The fine print, last**: updates, privacy (what leaves the computer, if anything),
   acknowledgements, license and how to cite, development (how to run the tests).

## 2. Finding your way in a long README

- GitHub draws an outline menu from the headings by itself: make the headings short, sentence
  case, one level of `##` for the sections above, so that outline reads as a table of contents.
- Past about three screens, add a short "Contents" list of links under the pitch. Not before:
  on a short README it is bulk.
- One idea per section, in the order above, so the same heading means the same thing in every
  repository one person or team keeps.

## 3. The repository's own settings

- **Description**: one line, the same words as the README's first sentence, with no emoji.
- **Website**: the live site or the docs, if there is one.
- **Topics**: five to ten, the words people search for (the field, the file types, the language).
- **Releases**: tagged, with notes in plain words (what changed, who is affected) and the built
  downloads attached, so the README's buttons can point at `releases/latest/download/...`.
- **Social preview image**: the app's picture at 1280 by 640, so a shared link shows the app.
- **Tabs**: turn off Wiki, Projects and Discussions when they are empty; an empty tab reads as
  an abandoned project.
- **Files at the root**: README, LICENSE, CHANGELOG; ROADMAP and CONTRIBUTING if they say
  something. Build output, local data and secrets are ignored, never committed.

## 4. Checks, as for any page

- The README is often also the package's page (PyPI, npm): open those too, and give images
  absolute addresses, since a relative path breaks there (lesson 63).
- Every link and every image works from a logged-out browser (images by absolute raw URLs or
  paths that GitHub serves); every image has alt text that says what it shows.
- Read it in GitHub's light and dark themes: a logo or diagram with a transparent background can
  vanish in one of them.
- The wording pass of `wording.md`: plain, short, sentence case, no AI-sounding phrases, numbers
  over adjectives. The README is interface text.
- What it claims is true today: supported file types, platforms, prices, privacy.
- Add the front page to the ledger as a surface, scored like any other.
