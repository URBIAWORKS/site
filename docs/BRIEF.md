# Mission Brief — Adrien Binet Portfolio

**File:** `docs/BRIEF.md`
**Owner:** the site's author
**For:** any AI coding agent working in this repository

Read this file completely before making changes. If a request from the owner conflicts with this brief, follow the owner and say so in your reply.

**Companion file: `docs/TOKENS.md` — read it too, before writing any CSS.** It is the single source of truth for every spacing, size and colour value (the gutter, caption gaps, entry spacing, strip dimensions, tile width, type sizes, colours). This brief describes *structure and behaviour*; `TOKENS.md` supplies *the numbers*. Wherever this brief would state a tunable measurement, it names the token instead. Never hardcode a token's value anywhere other than its single custom-property definition at the top of `style.css`.

---

## 1. What we are building

A personal portfolio and life-timeline website for an architect/developer: a single page with a vertical spine down its centre — the owner's life line — with projects, milestones and events sitting on that spine as small thumbnail tiles, oldest at the top and newest at the bottom. Work projects sit on one side of the spine, personal projects on the other. Clicking a tile expands that project in place: its full-size images and text run in a horizontal strip **away from the spine, on the tile's own side**, over the timeline. Nothing ever navigates away; the timeline stays where it is.

**There is one design for all screen sizes.** Phone, tablet, laptop, desktop: the same centred spine, the same work-left/personal-right placement, the same expansion behaviour. The site does not reorganise itself by breakpoint; it only scales.

**Phone layout and tuning are deferred.** Build and test for laptop and desktop first, and do not add a separate mobile layout in the meantime.

The reference for behaviour is `big.dk`: one canvas, work browsed visually, a click opens more without a page load. Take the **behaviour**, not the code or the artwork.

**The site is static.** HTML, CSS, and vanilla JavaScript only. It is hosted free on GitHub Pages.

---

## 2. Non-negotiables

- **No build step.** No frameworks, no bundlers, no npm dependencies, no CDN script tags. Files are served exactly as written.
- **No server-side code.** GitHub Pages cannot run anything. Everything happens in the browser.
- **One HTML page:** `index.html`. There are no other pages; project content appears within that page.
- **All content comes from JSON files** in `data/`. Do not hard-code project content into HTML.
- **Vanilla JavaScript only**, in one file (`assets/js/timeline.js`) unless a clear reason appears to split it.
- **Background is pure white (`--paper`) everywhere.** The strip, the timeline, the tiles' gutters, the 404 page — all white. No tinted fills. Structure comes from space and hairline rules, not fills.
- **One design, every width.** No mobile layout, no breakpoint reorganisation. Media queries may adjust *sizes only* (tile and strip widths), never structure or placement logic.
- **All measurements come from `docs/TOKENS.md`.** No magic numbers in the CSS or JS; every spacing, size and colour is a custom property defined once and consumed by reference. Changing a token changes the layout; nothing else may need to change with it.
- **Everything must work** on a laptop or desktop, and with the keyboard alone.
- **The repository is public.** Do not add anything the owner would not want public.

---

## 3. The interaction model — read this twice

This section is the part most likely to be got wrong. It is one page, one scrollable timeline, and a horizontal strip of project assets that expands out of a clicked tile, over the timeline.

### 3.1 The canvas

- On load: the timeline, fully rendered from `data/timeline.json`.
- The page is **pure white**, edge to edge, all the way down. No header bar, no footer bar, no coloured bands, no background image, no grain or gradient. A wordmark and about/contact link are deferred (section 9).
- A **single thin hairline runs vertically down the exact centre of the page**, from the top edge of the document to the bottom edge, at every screen width. It is the spine — the owner's life line. Its colour is `--spine` and its thickness `--line-width`.
- **Duration lines** run parallel to the spine, on the entry's own side. Only entries with both `startDate` and `endDate` get one. Each takes the free position nearest the spine, `var(--layer-offset)` apart (currently up to four per side).
- **Hierarchy:** lines for `kind: "employment"` take the positions nearest the spine. All other lines on that side sit outside them, so projects read as falling within a job. This replaces any wording about which line takes the nearest position.
- Jobs or projects that follow one another (one ends the day the next starts) share a position, separated by `var(--line-end-gap)`.
- **Each tile sits at the bottom end of its line** (its `startDate`), with a `var(--line-width)` horizontal rule running under it from the line to the far end of the thumbnail, `var(--tile-caption-leading)` below the caption. Entries with one date sit at that date, with the rule starting at the spine. Tiles on the same side stay at least `--entry-gap` apart; dates are stretched to make room.
- A third line, the "third layer" of project duration can be positioned another 6px away from the second layer. The line length shall correspond to the duration of the project taken from the 'timeline.json' file.

#### Tile placement

- **Entries sit on the spine at their date. Which side is decided by the entry's `side` field, never by alternation and never by screen width:**
  - `side: "work"` → the tile sits **left of the spine**, its **spine-facing edge** (the right edge) at a distance of `var(--gutter)` from the spine.
  - `side: "personal"` → the tile sits **right of the spine**, its **spine-facing edge** (the left edge) at a distance of `var(--gutter)` from the spine.
- The gutter distance is a **position** constraint measured from the spine inward — never achieved by computing tile widths from percentages. See the implementation note below.

**Implementation note (use this technique):** build each timeline entry as a full-width row laid out with CSS grid: `grid-template-columns: 1fr 1fr;` and `column-gap: calc(var(--gutter) * 2)` — i.e. a gap of twice the gutter whose midpoint is the spine. Place the tile in the entry's column (`side: "work"` → left column with `justify-self: end`; `side: "personal"` → right column with `justify-self: start`), and draw the spine itself as an absolutely positioned `var(--line-width)` element at `left: 50%` of the timeline container. With this structure the gutter distance is produced *by the grid geometry* (half the column gap on each side of the centre line) rather than calculated anywhere — it cannot drift with viewport width, and no per-side maths exists to get wrong. The tile's width is `var(--thumb-width)` with `max-width: 100%` (shrinking only when its column is narrower than that).
- The **tick** — the short horizontal hairline joining a tile to the spine — is exactly `var(--gutter)` long, `var(--line-width)` thick, drawn from the spine to the tile's top edge region. Because the gap equals the tick, the tick meets the tile exactly and never crosses it. Ticks cross any duration lines.

#### Caption — the text beneath each thumbnail

- **Each tile's text block sits directly beneath its thumbnail**, separated from the image by `var(--tile-caption-gap)`.
- The text block spans the **same width as the thumbnail above it**, and is **justified to the tile's spine-facing edge** — the same edge that faces the spine:
  - `side: "work"` (tile left of the spine, spine-facing edge = right edge): text is **right-aligned**, flush with the thumbnail's right edge.
  - `side: "personal"` (tile right of the spine, spine-facing edge = left edge): text is **left-aligned**, flush with the thumbnail's left edge.
- This alignment holds at **every** screen width. The text block shares the tile's gutter inset from the spine.
- The text block contains, in order: title line, then year line (with the small kind label). The space **between the two lines** is `var(--tile-caption-leading)`.
- The image and its text block move as one unit; the caption never separates from, overlaps, or offsets from its thumbnail.

#### Vertical rhythm between entries

- **No fixed time scale.** Heights between dates stretch as needed (3.1). This overrides any wording below about one entry per row, uniform spacing or order by `sortDate` alone.

- Entries are separated vertically by `var(--entry-gap)` — the standard, uniform spacing between one entry and the next.
- **Stretch spacing, selectively:** an entry may optionally declare `"spaceAfter": <number>` in `data/timeline.json` — a multiplier applied to `--entry-gap` after that entry (e.g. `spaceAfter: 2` → double the standard gap; `0.5` → half). Use it when the owner wants extra breathing room around a particular entry (a gap in the life story, a chapter break). Ordering never changes; entries remain strictly chronological by `sortDate` ascending — spacing adjusts, sequence does not.
- **Time runs downward: oldest at the top, newest at the bottom.** The document is exactly as tall as the entries need; no fixed-height viewport tricks.
- All thumbnails are `var(--thumb-width)` wide. Heights vary with the image's aspect ratio; nothing is stretched.
- A tile without an image is still a tile — same width, same side of the spine, same gutter inset, holding just the year and title (plus optional one-line description), aligned as above. Its caption gap applies identically. It must not collapse or look broken.
- No hover behaviour exists anywhere on the site. Not for tiles, not for images, not for links.

### 3.2 Scrolling — how it must feel

- **Native browser scrolling only.** The page is a long vertical document; the user scrolls it with wheel, trackpad, touch, keyboard or scrollbar. Do not intercept, smooth, hijack, snap, parallax, or translate the page on scroll. No scroll-driven animation. No "reveal on scroll" that hides content until it enters the viewport.
- The scrollbar stays visible. The scroll position is real and belongs to the document.
- Scrolling is free in both directions at all speeds. Nothing is pinned or stuck.
- **The timeline stays scrollable at all times,** including while a strip is open. There is no scroll locking anywhere in this site.
- The only concession to motion is the strip opening and closing, described below — `--strip-duration`, ease-out, nothing else moves.

### 3.3 Opening a project — the horizontal strip

- **A click or tap on a tile** opens the project's strip. Tiles are real `button` (or `a`) elements, focusable and activatable by Enter/Space.
- Opening sets the URL hash to `index.html#/entry/<slug>`. Loading that URL directly opens the timeline with that strip already open.
- **The strip is the expanded version of the tile, opening in the tile's own row and flowing away from the spine on the tile's own side:**
  - It starts with the first full image, **directly over the thumbnail**: centred on it horizontally, and vertically centred on the tile's centreline. Content flows **outward** from there, leftward for `work`, rightward for `personal`.
  - While the strip is open, the first image replaces the thumbnail visually, at `var(--full-height)` tall. The tile and its caption do not move; the strip lies on top of whatever is beneath it, including that caption and later entries.
  - Every image in the strip is displayed at exactly `var(--full-height)` tall; widths follow each image's aspect ratio. The strip is therefore a uniform-height row of images at varying widths.
  - Strip images are ordered **numerologically by their file name** — natural numeric order, so `_2` sorts before `_10`, `_01` before `_1`, treating digit runs as numbers rather than characters. The first image is the one whose number is lowest; make it deterministic and document the rule in the code.
  - Consecutive images are separated by `var(--strip-gap)`.
  - **After the first image comes the project's text** — its body text blocks from `data/entries/<slug>.json`, rendered as a text column of width `var(--strip-text-width)`, in the same flow as the images. Further images continue after the text. Captions sit beneath their images in timeline type.
  - Quotes and link lists render in the strip's text flow after the text column.
- **Horizontal scrolling:** the strip is a native horizontal scroll region (`overflow-x: auto`, thin unobtrusive scrollbar) spanning the full window width. Scrolling can carry its content **over and beyond the spine** onto the other half of the page. Its initial position puts the first image over the thumbnail. Trackpad swipe, shift+wheel, touch drag and scrollbar all pan it. A vertical mouse wheel over the strip scrolls it horizontally and never passes to the page, including at either end. No snapping. The empty, transparent parts of the region must not block clicks on the timeline beneath.
- **Opening a strip moves nothing in the timeline.** The strip is an overlay with a `--paper` background behind its content. No entry, tick or line shifts, and the page's scroll position never jumps.
- **The timeline keeps scrolling and working while a strip is open.** Other tiles stay clickable: clicking another tile closes this strip and opens that one. The strip is **non-modal** — nothing is blocked. While it is open, everything behind it fades to `var(--behind-opacity)`.

#### One strip at a time, and closing

- **Only one strip can be open at a time.** Opening another replaces it; the previous one does not linger.
- The strip closes by any of:
  - the **close control**: an ✕ sits at the **top right of the page** (fixed, visible whenever a strip is open, comfortably tappable);
  - **clicking empty timeline space** — a click anywhere on the page that is not a tile, not inside the open strip, and not the close control closes the strip;
  - clicking the currently open tile again;
  - the Escape key;
  - the browser Back button (and Forward must reopen it).
- On close: the strip disappears, the closed tile receives keyboard focus, and the hash returns to `#/` (or is cleared). Nothing in the timeline moves.
- **Keyboard:** focus moves to the strip (its first image or its text) on open and returns to the triggering tile on close. Focus is not trapped: Tab may move between the strip and the rest of the timeline, since all of it is live.

### 3.4 Deep-link rules

- The hash is the single source of truth for which strip is open: read it on load, write it on open, read it on `hashchange`.
- An unknown slug fails quietly: show the timeline, no broken strip, no console errors.
- Deep links must work on the live GitHub Pages URL as a project site — see section 6.

---

## 4. Content model

### `data/timeline.json`
An array of entries, ordered by `sortDate` ascending when rendered. Only the fields needed to render the timeline belong here.

```json
[
  {
    "slug": "kitchen-extension",
    "title": "Kitchen Extension",
    "year": "2019",
    "sortDate": "2019-06-01",
    "startDate": "2019-06-01",
    "endDate": "2019-11-30",
    "kind": "project",
    "side": "work",
    "spaceAfter": 1,
    "thumb": "assets/img/thumbs/kitchen-extension.webp",
    "tags": ["residential", "built"]
  }
]
```

- `slug`: lowercase, hyphenated, unique, matches the file name in `data/entries/`.
- `kind`: one of `project`, `milestone`, `award`, `event`. Use it only to style a small label on the tile. It must not change the tile's size, position, or whether it has an image.
- `startDate`, `endDate`: **optional**, `YYYY-MM-DD`. Both present draws a duration line (3.1); otherwise no line. `sortDate` stays required and alone decides order and position.
- `side`: **required**, either `"work"` (tile left of the spine, caption right-aligned, strip runs leftward) or `"personal"` (tile right of the spine, caption left-aligned, strip runs rightward). This field decides placement and caption justification; `tags` is for everything else and must not affect layout.
- `spaceAfter`: **optional**, default `1`. Multiplier applied to `--entry-gap` *after* this entry (2 = double, 0.5 = half). It changes only vertical spacing, never order.
- `thumb`: relative path. **Optional.** If absent, or if the file fails to load, the tile renders as the text tile described in 3.1 — never as a broken image.

### `data/entries/<slug>.json`
Everything shown inside the open strip. The date is **not** entered here: the strip shows the entry's `year` from `data/timeline.json`.

```json
{
  "slug": "parkline",
  "title": "Parkline Chicago",
  "address": "50-60 E Randolph St., Chicago, IL",
  "description": "One paragraph, or a list of paragraphs.",
  "details": ["One line per item", "Collaborators and other info"],
  "images": [{ "src": "assets/img/full/parkline_01.webp", "caption": "" }],
  "links": [{ "label": "Project website", "url": "https://example.com" }]
}
```

- Text column order: title, date, address, details, description, links.
- Strip captions and the text column are right-aligned for `side: "work"` entries and left-aligned for `"personal"`.
- `images`: sorted by file name as in 3.3; each has `src` and optional `caption`.
- `links` are external and open in a new tab.
- Every field except `slug` and `title` is optional. Older `body` and `credits` fields still display.

---

## 5. Visual direction

- **White canvas.** Background `--paper` throughout; ink text `--ink`; spine, duration lines, ticks and strip rules `--spine`. One accent colour, applied sparingly if at all — not chosen yet; `--accent` is reserved in `TOKENS.md` and currently falls back to `--ink`. When the owner chooses a colour, it is set in that one place.
- Type: one geometric or grotesque sans-serif, self-hosted or a system stack. No web-font CDN. **All timeline text is `var(--font-timeline)` at every screen width.** Larger sizes exist only inside an open strip (its title and text column). Define the full scale as custom properties; keep it to five sizes, and stick to them.
- Grid: a consistent module. All tiles are `var(--thumb-width)` wide; captions align per 3.1 (justified to the spine-facing edge). Consistent vertical rhythm from `--entry-gap`, adjustable per entry by `spaceAfter`. Strip images share one height, `var(--full-height)`, and vary in width by aspect ratio.
- Timeline: the spine and its duration lines are the only structural lines. Ticks are hairlines. No boxes, borders around tiles, cards, shadows or rounded corners. An image may bleed to its container edge; nothing is framed. The open strip may carry hairline rules at its top and bottom edges — the only permitted rules besides the spine, ticks and duration lines.
- Motion: minimal. The strip opens with a short slide-and-fade (`--strip-duration`, ease-out); the same on close. Everything else, including tile focus, is either instant or within `--focus-duration`. All of it disabled under `prefers-reduced-motion: reduce`.
- No parallax, no scroll-jacking, no scroll-triggered reveals, no loading spinners, no gradient fashions, no icon libraries, no stock decorative imagery.
- Do not copy markup, CSS or assets from `big.dk`. The behaviour is the reference; the code is the owner's.

---

## 6. Folder structure

Repository root is `D:\Website\site` (the GitHub repo). Raw assets live outside it at `D:\Website\raw`.

```
site/                          ← repository root
├── index.html                   the only page
├── 404.html                     styled, links back to index.html
├── .nojekyll                    empty file; stops GitHub Pages running Jekyll
├── .gitignore
├── README.md
├── docs/
│   ├── BRIEF.md                 this file
│   └── TOKENS.md                all spacing, size and colour values
├── data/
│   ├── timeline.json            the ordered index of entries
│   └── entries/<slug>.json      one file per entry
└── assets/
    ├── css/style.css
    ├── js/timeline.js
    ├── fonts/                   only if self-hosted
    └── img/
        ├── thumbs/              tiles
        ├── full/                strip images
        └── og/                  1200 × 630 link preview
```

Rules:
- **Every path is relative and never starts with `/`.** The site is published as a GitHub Pages *project site* at `https://<username>.github.io/<repo>/`, so `/assets/...` will 404. Use `assets/...`, `data/...`, `./...`.
- Fetch paths are built relative to the document, not to the script file.
- Do not add directories the owner has not asked for. Do not move or rename existing directories.
- New image folders only when a category genuinely needs one.
- Raw assets, PSDs and unedited exports live **outside** this repository. Never commit them.

---

## 7. Images

- Every image is `.webp` where possible, with a sensible fallback. Reference files by relative path.
- **Thumbnails: width `var(--thumb-width)`** (currently 200 px — see `TOKENS.md`), height free (aspect ratio preserved), target under 40 KB.
- **Strip images: consistent file height `var(--full-export-height)`** (currently 800 px — see `TOKENS.md`), width free per aspect ratio, target under 120 KB. Uniform file height is what makes the strip's uniform display height sharp; do not ship mixed-height fulls.
- Every `<img>` needs `width` and `height` attributes so nothing reflows on load, meaningful `alt`, and `loading="lazy"` where it is not on the first screen.
- No image is committed above 2 MB. The whole published site must stay well under GitHub Pages' 1 GB ceiling.
- If an image path is missing or fails to load, fail gracefully: the text tile for a thumbnail, an empty caption-only gap for a strip image. Never a broken-image icon, never a console error that stops rendering.
- Never upscale: a smaller source file is displayed at its natural size, aligned to the tile's spine-facing edge (per 3.1), not stretched and not centred.

---

## 8. Accessibility and performance

- Semantic HTML: `nav`, `main`, `article`, headings in order, lists for link lists. Tiles as `button` or `a`; never a clickable `div`.
- The strip is a labelled region (`role="region"` with `aria-label` of the project title). Focus moves into it on open and returns to the triggering tile on close; Tab order flows naturally between the strip and the rest of the timeline.
- The horizontal strip is keyboard-scrollable (arrow keys while focus is inside it) and its content is reachable without a pointer.
- Visible focus outlines everywhere, dark on white. Never `outline: none` without a replacement.
- Contrast at least WCAG AA: body text `--ink` on `--paper`; the spine, ticks and strip rules are decorative and exempt, but captions and years must pass.
- Colour is never the only indicator of anything — including the work/personal sides, which are spatial (left/right of the spine) as well as labelled by text.
- No JavaScript errors in any state. No console noise.
- If the JSON fetches fail, show a clear short message on the page rather than an empty canvas.
- `prefers-reduced-motion` respected.
- Performance: first paint should not depend on any image. Total transferred weight for the timeline's first screen under ~300 KB.
- Touch targets: tiles and the close control must be comfortably tappable (at least `--touch-target` in their interactive extent, even though the thumbnail is smaller — the tile's button area, not its image, is what counts).

---

## 9. Out of scope for the first build

Do not implement any of these unless the owner asks in the same request:

- Filters, search, tag navigation, sorting controls
- Horizontal or multicolumn timeline layouts
- Phone layout and tuning
- Wordmark and about/contact link
- Separate mobile layouts or breakpoint-driven reorganisation
- CMS, database, login, comments
- Contact forms or analytics
- Custom domain setup
- Dark mode
- Multiple languages
- Animation libraries, 3D, WebGL
- Automated deployment workflows (the owner pushes by hand)

---

## 10. Definition of done for the first build

The first build is finished when, on `http://localhost:8000` (or the VS Code Live Server URL) **and** on the live GitHub Pages URL:

1. `index.html` is pure white, with a hairline spine down the page, and renders the owner's real entries from `data/`, including text-only ones, with their image files. No placeholder content.
2. The work tile sits left of the spine with its caption right-aligned beneath it; the personal tile sits right of the spine with its caption left-aligned beneath it. All thumbnails `var(--thumb-width)` wide on a desktop window, heights varying with aspect ratio.
3. **Measure it: the distance from the spine to each tile's spine-facing edge equals `var(--gutter)` exactly, for both sides, and the tick spans exactly that distance. Verify at a wide window and a narrow one — the distance must not change with viewport width.**
4. Each caption sits directly beneath its thumbnail, spanning the thumbnail's width, justified to the spine-facing edge, with vertical gaps equal to `--tile-caption-gap` (image→title) and `--tile-caption-leading` (title→year line). A `spaceAfter` multiplier on any entry visibly widens only the gap below that entry, without reordering anything.
5. Clicking a tile opens its strip with the first full image centred over the thumbnail at uniform height, the project's text column after it, further images continuing outward at `--strip-gap` spacing. The strip pans horizontally with native scrolling, including over and beyond the spine.
6. Strip images are in numerological file-name order (`_2` before `_10`), uniform in display height, captions beneath.
7. Opening or closing a strip moves nothing in the timeline, and the page's scroll position never jumps.
8. The ✕ at the top right of the page closes the strip; so do clicking empty timeline space, clicking the open tile again, Escape, and Back. Exactly one strip is ever open.
9. The URL becomes `#/entry/<slug>`, and pasting that URL in a new tab opens the same project with its strip open.
10. Keyboard-only: Tab reaches every tile and the strip, Enter opens, Escape closes, focus returns; the strip's contents are reachable and scrollable by keyboard.
11. Wheel, trackpad and touch scrolling are native, except the vertical wheel over an open strip (3.3) — nothing snaps, smooths, pins or locks.
12. No hover-only behaviour exists anywhere; every piece of information is reachable by click, tap or keyboard.
13. No console errors, no network requests to any domain other than the site itself.
14. Duration lines appear only for entries with both `startDate` and `endDate`, on the entry's own side, with overlaps on the third layer.
15. **Grep check: no spacing, size or colour value is hardcoded outside its custom-property definition.** Every measurement traces to a token in `docs/TOKENS.md`.

---

## 11. How to work in this repository

- Keep each change small and reviewable. One feature, one diff.
- Never restructure files or rewrite files wholesale without being asked. Show the diff.
- Read `docs/TOKENS.md` alongside this brief at the start of every session; implement its values as custom properties and consume them by reference.
- When the owner asks to change a spacing, size or colour: change the token's value here and in `style.css`'s single definition. Do not touch structure.
- When given a new entry to add: create `data/entries/<slug>.json`, add the entry to `data/timeline.json` (with `startDate` and `endDate` if it has a duration), and confirm the image files exist before referencing them. Do not edit the code unless a new content type is required.
- If a requirement in this brief is ambiguous, ask a specific question rather than guessing.
- If a fix has not worked after two attempts, stop and explain what you tried and what you think is wrong. Do not loop.
- Do not invent content: no placeholder text, project names, dates, or statistics. Use the owner's entries; if a date or image is missing, ask.
- Test in a browser tab before reporting done, and say exactly what you checked.