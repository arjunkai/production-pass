# Assets: free, professional, and used sparingly

Load this before adding an icon, a font, an illustration, a photo or a component library, and
when ai-tells.md finds emoji, mixed icon styles or stock-looking components.

**The rule: add an element only when it carries meaning.** An icon that names an action users
know, a picture that shows the real thing, a font that makes text easier to read. If removing it
loses nothing, it is decoration, and decoration is what makes an app look generated (ai-tells.md).
A pass more often removes assets than adds them.

Licences below were current when written; check the licence file in the package you install
before shipping, and keep a note of each asset's licence in the repository.

## Contents

1. Icons
2. Type
3. Illustration and imagery
4. Component libraries
5. The logo
6. Sources

## 1. Icons

Use **one set**, at **one stroke weight**, at **two or three sizes** (for example 16 and 20 px in
dense UI, 24 px in navigation). Mixing sets (a Lucide arrow beside a Material gear) is a tell even
when each icon is good.

| Set | Style | Licence | Notes |
|---|---|---|---|
| Lucide | Outline, 24 px grid, 2 px stroke by default (adjustable) | ISC | Fork of Feather with far more icons; common in React apps |
| Phosphor | Six weights: thin, light, regular, bold, fill, duotone | MIT | Pick one weight for the app; use fill only for selected states |
| Heroicons | Outline (1.5 px stroke), solid, mini (20 px), micro (16 px) | MIT | By the makers of Tailwind CSS; small set, very consistent |
| Material Symbols | Variable font: fill, weight, grade, optical size | Apache 2.0 | Google's set; largest coverage; reads as Google unless tuned |
| Tabler Icons | Outline, 24 px, 2 px stroke | MIT | Large set, matches Lucide's look |
| Fluent UI System Icons | Regular and filled | MIT | Microsoft's set; reads as Windows and Office |
| Font Awesome Free | Solid, regular, brands | Icons CC BY 4.0 (attribution), fonts SIL OFL 1.1, code MIT | Brand logos; widely recognised, heavier look |

Rules:
- Icons for navigation, toolbar actions and universal symbols; words for everything else
  (app-standards.md, buttons).
- Outline for rest, filled for the selected or active state, if the set has both.
- Icons take the text colour beside them, not an accent of their own.
- Every icon-only button has a tooltip and an accessible name; decorative icons are hidden from
  screen readers (`aria-hidden="true"`).

## 2. Type

For a product's interface, legibility and good hinting matter more than personality. Production
apps mostly use the **system font stack** (GitHub's Primer does) or **one well-made family** in a
few weights; distinctive display type belongs to marketing pages and brand moments, not to tables
and forms.

| Family | Licence | Good for |
|---|---|---|
| System font stack (`system-ui`, `-apple-system`, `Segoe UI`, `Roboto`, sans-serif) | Ships with the OS | Tools that should feel native; no download |
| Inter | SIL OFL 1.1 | Dense UI; tabular figures; so common it reads as default, so tune sizes and weights with care |
| Geist and Geist Mono | SIL OFL 1.1 | Developer tools; a matching mono |
| IBM Plex Sans and Plex Mono | SIL OFL 1.1 | Technical products wanting a little more character |
| Source Sans 3 | SIL OFL 1.1 | Long reading text and forms |
| Public Sans | SIL OFL 1.1 | Neutral, made for US government services |
| Atkinson Hyperlegible | SIL OFL 1.1 | Where legibility for low-vision users is a priority |
| JetBrains Mono | SIL OFL 1.1 | Code and aligned data |

Rules:
- One family for the interface, plus a mono if the app shows code or IDs. Two families at most.
- A type scale with clear steps and three weights at most (regular, medium or semibold, bold).
- Turn on tabular figures for numbers in tables (`font-variant-numeric: tabular-nums`).
- Self-host or subset the fonts you use; load only the weights on the scale. OFL fonts may be
  bundled with an app; they may not be sold on their own.

## 3. Illustration and imagery

**For a tool, none is usually better.** An empty state with a clear sentence and an action does
more than a drawing (app-standards.md, empty states). Flat stock illustrations of people with
laptops are as recognisable as purple gradients.

When a picture does carry meaning:
- **Show the real thing.** A screenshot of the product, a photo of the actual object or place, the
  user's own data rendered small.
- **Photos:** Unsplash (Unsplash License: free for commercial use, no attribution required, not
  for building a competing image service) and Pexels (similar terms). Pick photos that look
  unstaged; crop with a fixed aspect ratio; never stretch.
- **Illustrations:** unDraw (its own licence: free, no attribution) recolours to your accent; use
  one style across the app, and only where a page would otherwise be a dead end (first run, a
  404). Never mix illustration styles.
- **No generated images of people or products** presented as real; label anything generated.

## 4. Component libraries

Libraries save weeks, but their defaults are recognisable: a stock look is a tell in the same way
as a stock icon.

| Library | Licence | Default look to tune |
|---|---|---|
| shadcn/ui (copies components into your code; built on Radix) | MIT | Zinc greys, `rounded-md`, the same cards and sheets on thousands of sites |
| Radix Primitives / Radix Themes | MIT | Primitives are unstyled; Themes has a recognisable accent and radius |
| React Aria (Adobe) | Apache 2.0 | Unstyled; the most thorough keyboard and screen-reader behaviour |
| Headless UI | MIT | Unstyled; pairs with Tailwind, where `indigo-500` defaults linger |
| MUI (Material UI) | MIT | Material blue (#1976d2), elevation shadows: reads as Google |
| Bootstrap | MIT | Bootstrap blue, rounded buttons: reads as 2015 |
| Mantine, Chakra UI | MIT | Their default accent and radius |

To make a library yours:
- Set the tokens before building: colour (neutrals, one accent, semantic set), radius scale,
  spacing scale, type scale, shadow scale, control heights. Replace every library default.
- Prefer unstyled primitives (Radix, React Aria, Headless UI) for behaviour you would otherwise
  get wrong (menus, dialogs, comboboxes, focus), and style them yourself.
- Delete the components you do not use, and the demo content (placeholder avatars, "John Doe",
  lorem ipsum) that came with the template.

## 5. The logo

**Check it on every site and app.** icon-scan.mjs does the parts that can be measured.
- The name or logo is at the top left and leads home. In a test with 128 people on four sites, logos at the top left were remembered far
  more often than ones on the right (NN/g).
- Tab icon: square, larger than 48 px for Google's results, and still clear at 16 px on a light and a dark tab. Google's page lists BMP, GIF,
  ICO, PNG, JPEG, PPM and TIFF, so put one of those beside an SVG. Home screen: 180 px. An Android "maskable" icon keeps the mark inside the
  middle circle, with a radius of 40% of the width. A shared link has a picture.
- The same mark everywhere, sharp at 3x, few details, and words only if they are the brand (Apple). Not a stock icon or an emoji.

**No logo, or a weak one, is a finding, never a silent new logo.** Until the owner decides, use the name set in the site's own font.

**Making one: only when the owner asks.** Ask what the name must say and what they dislike. Make at least three different ideas, not one in three
colours. Show each at 16, 32 and 180 px, on light and dark, and in the site's real top bar. The owner picks. Finish as clean SVG with the letters
as outlines, and the icon files. An image model may give ideas; redraw the chosen one as SVG. Then say two things: search for similar
marks before using it (likeness to a registered mark is among the commonest reasons for refusal, USPTO), and in the US prompts alone give no
copyright, though a person's own changes can (Copyright Office, 2025). Not tested by this skill: how good such logos are.

## 6. Sources

- Lucide, https://lucide.dev/license; Phosphor, https://phosphoricons.com/; Heroicons,
  https://heroicons.com/; Material Symbols, https://fonts.google.com/icons; Tabler Icons,
  https://tabler.io/icons; Fluent UI System Icons,
  https://github.com/microsoft/fluentui-system-icons; Font Awesome Free licence,
  https://fontawesome.com/license/free
- SIL Open Font License 1.1, https://openfontlicense.org/; Geist, https://vercel.com/font;
  Atkinson Hyperlegible, https://www.brailleinstitute.org/freefont/; Public Sans,
  https://public-sans.digital.gov/
- GitHub Primer typography (system font stack), https://primer.style/
- Unsplash License, https://unsplash.com/license; unDraw licence, https://undraw.co/license
- shadcn/ui, https://ui.shadcn.com/; Radix Primitives, https://www.radix-ui.com/primitives;
  React Aria, https://react-spectrum.adobe.com/react-aria/
- Anthropic, "Improving frontend design through Skills" (defaults models converge on),
  https://claude.com/blog/improving-frontend-design-through-skills
