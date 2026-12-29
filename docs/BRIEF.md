# Mission Brief — Adrien Binet Portfolio

**File:** `docs/BRIEF.md`
**Owner:** the site's author
**For:** any AI coding agent working in this repository

Read this file completely before making changes. If a request from the owner conflicts with this brief, follow the owner and say so in your reply.

---

## 1. What we are building

A personal portfolio and life-timeline website for an architect/developer: a single page with a vertical spine down its centre — the owner's life line — with projects, milestones and events sitting on that spine as thumbnail tiles, oldest at the top and newest at the bottom. Clicking a tile opens that project's content in place, over the same page, with its own scroll. Nothing ever navigates away.

The reference for behaviour is `big.dk`: one canvas, work browsed visually, a click opens the project without a page load, closing returns you exactly where you were. Take the **behaviour**, not the code or the artwork.

**The site is static.** HTML, CSS, and vanilla JavaScript only. It is hosted free on GitHub Pages.

---

## 2. Non-negotiables

- **No build step.** No frameworks, no bundlers, no npm dependencies, no CDN script tags. Files are served exactly as written.
- **No server-side code.** GitHub Pages cannot run anything. Everything happens in the browser.
- **One HTML page:** `index.html`. There are no other pages; project content appears within that page.
- **All content comes from JSON files** in `data/`. Do not hard-code project content into HTML.
- **Vanilla JavaScript only**, in one file (`assets/js/timeline.js`) unless a clear reason appears to split it.
- **Background is pure white (`#ffffff`) everywhere.** The project view, the timeline, the tiles' gutters, the 404 page — all white. No panels, cards or shading with tinted backgrounds. Structure comes from space and hairline rules, not fills.
- **Everything must work by opening the site on a phone**, on a laptop, and with the keyboard alone.
- **The repository is public.** Do not add anything the owner would not want public.

---

## 3. The interaction model — read this twice

This section is the part most likely to be got wrong. It is one page, one scrollable timeline, and a project view that opens over it.

### 3.1 The canvas

- On load: the timeline, fully rendered from `data/timeline.json`.
- The page is **pure white**, edge to edge, all the way down. No header bar, no footer bar, no coloured bands, no background image, no grain or gradient. At most a small fixed wordmark and a fixed "about/contact" text link in a corner.
- A **single thin hairline runs vertically down the exact centre of the page**, from the top edge of the document to the bottom edge. It is the spine — the owner's life line. It is `1px`, a light ink tone (e.g. `rgba(0,0,0,.18)`), and it is the only continuous rule on the page.
- **Entries sit on the spine at their date**, alternating left and right of it: the first entry left, the next right, and so on. Each tile is joined to the spine by a short horizontal tick (about 24 px) at the tile's top edge. The spine stays visible between and beyond the tiles.
- **Time runs downward.** Entries are ordered by `sortDate` **ascending: oldest at the top, newest at the bottom**. The document is exactly as tall as the entries need; no fixed-height viewport tricks.
- All tiles are the **same width** (around 46% of the page width, capped near 520 px, with a clear gutter from the spine, never overlapping it). Heights vary with the image's aspect ratio. The first tile starts one tile-height below the top of the page so the spine reads above it; the last tile ends above the bottom of the page for the same reason.
- A tile is: the thumbnail image, then the title and year beneath it in small type. **A tile without an image is still a tile** — same width, same position on the spine, holding just the year and title (plus optional one-line description). It must not collapse or look broken.
- Breakpoints:
  - **≥ 900 px:** spine centred, tiles alternating either side.
  - **< 900 px:** the spine moves to a left rail about 24 px in from the left edge; every tile sits to the right of it, full remaining width, in a single vertical column, oldest at the top. Ticks are horizontal, short, from rail to tile.
- No hover behaviour exists anywhere on the site. Not for tiles, not for images, not for links.

### 3.2 Scrolling — how it must feel

- **Native browser scrolling only.** The page is a long vertical document; the user scrolls it with wheel, trackpad, touch, keyboard or scrollbar. Do not intercept, smooth, hijack, snap, parallax, or translate the page on scroll. No scroll-driven animation. No "reveal on scroll" that hides content until it enters the viewport.
- The scrollbar stays visible. The scroll position is real and belongs to the document.
- Scrolling is free in both directions at all speeds. Nothing is pinned or stuck.
- The only concession to motion is the project view opening and closing, described below — under 250 ms, ease-out, nothing else moves.

### 3.3 Opening a project

- **A click or tap on a tile** opens the project view. Tiles are real `button` (or `a`) elements, focusable and activatable by Enter/Space.
- Opening sets the URL hash to `index.html#/entry/<slug>`. Loading that URL directly opens the timeline with that project view already open, the timeline scrolled to that tile behind it.
- **The project view is a full-viewport layer** (fixed, fills the window, pure white background, above the timeline, z-index above everything). It is opaque: while it is open the timeline is not visible behind it and cannot be interacted with.
- **The timeline does not move when the view opens.** Its scroll position is left exactly as it was, and is exactly restored when the view closes. This is the BIG behaviour: you return to the same place on the canvas.
- **The project view has its own scroll.** It scrolls top to bottom like a normal document: title block, then the content blocks in order, then credits and links. Page scroll inside it is also native — no snapping, no hijack. This is the one screen-level decision: one project open at a time, one scroll at a time.
- The view always opens scrolled to its top.
- **While the view is open the document behind it must not scroll.** Lock the root scroll without changing its stored position, and release it on close with the position unchanged. (`position: fixed` body hacks that lose position are a failure.)

### 3.4 Inside the project view

- A **close control is always visible** — fixed to the top-right corner of the view, a clear "Close" text or × control, reachable by keyboard, above the view's own scrolling content.
- Content, in order: title, year, subtitle; then the body blocks; then external links; then credits.
- **Body blocks:** `text` (paragraphs), `image` (with optional caption), `imagePair` (two images side by side on wide screens, stacked on mobile), `quote` (with optional attribution). Unknown block types are skipped silently, not treated as errors.
- **External links** open in a new tab with `rel="noopener"`. They are the only ways off the site.
- Images in the view are `loading="lazy"` except the first.

### 3.5 Closing and navigation

The view closes by any of:
- the close control;
- the Escape key;
- the browser Back button (and Forward must reopen it);
- clicking the browser's own history navigation.

On close: the timeline is exactly where it was, the closed tile receives keyboard focus, the hash returns to `#/` (or is cleared), and the root scroll is unlocked.

**Only one project can be open at a time.** Opening another replaces the content of the view; the previous entry does not linger.

**Keyboard:** focus moves to the project view (its heading or the close control) on open, cycles within the view while it is open, and returns to the triggering tile on close.

### 3.6 Deep-link rules

- The hash is the single source of truth for which view is open: read it on load, write it on open, read it on `hashchange`.
- An unknown slug fails quietly: show the timeline, no broken view, no console errors.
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
    "kind": "project",
    "thumb": "assets/img/thumbs/kitchen-extension.webp",
    "tags": ["residential", "built"]
  }
]
```

- `slug`: lowercase, hyphenated, unique, matches the file name in `data/entries/`.
- `kind`: one of `project`, `milestone`, `award`, `event`. Use it only to style a small label on the tile. It must not change the tile's size, position, or whether it has an image.
- `thumb`: relative path. **Optional.** If absent, or if the file fails to load, the tile renders as the text tile described in 3.1 — never as a broken image.

### `data/entries/<slug>.json`
Everything shown inside the project view.

```json
{
  "slug": "kitchen-extension",
  "title": "Kitchen Extension",
  "subtitle": "One line, sixty characters at most",
  "year": "2019",
  "role": "Design and drawings",
  "body": [
    { "type": "text", "value": "A paragraph of description." },
    { "type": "image", "src": "assets/img/full/kitchen-extension-01.webp", "caption": "Rear elevation" },
    { "type": "imagePair", "images": [
      { "src": "assets/img/full/kitchen-extension-02.webp", "caption": "Plan" },
      { "src": "assets/img/full/kitchen-extension-03.webp", "caption": "Section" }
    ]},
    { "type": "quote", "value": "…", "attribution": "…" }
  ],
  "links": [
    { "label": "Project website", "url": "https://example.com" }
  ],
  "credits": "Optional line of collaborators"
}
```

- Block types to support: `text`, `image`, `imagePair`, `quote`. Ignore unknown block types without breaking.
- `links` are always external and always open in a new tab.
- Every field except `slug` and `title` is optional; a missing field must not break the view.

---

## 5. Visual direction

- **White canvas.** Background `#ffffff` throughout. Ink text near-black (`#111111`). One accent colour, applied sparingly if at all — not chosen yet; leave the accent as a single CSS custom property at the top of `style.css` so the owner can set it in one place. Until then, use the ink colour for links and focus states.
- Type: one geometric or grotesque sans-serif, self-hosted or a system stack (`Helvetica Neue`, `Arial`, `system-ui`). No web-font CDN. Five sizes at most, defined as custom properties at the top of the stylesheet, and stick to them.
- Grid: a consistent module. Tiles share one width; captions align to the tile's left edge. Consistent vertical rhythm between entries.
- Timeline: the spine is the only structural line. Ticks are hairlines. No boxes, borders around tiles, cards, shadows or rounded corners. An image may bleed to its container edge; nothing is framed.
- Motion: minimal. The project view opens with a short fade (opacity only, or opacity plus a few pixels of rise) under 250 ms, ease-out; the same on close. Everything else, including tile focus, is either instant or under 150 ms. All of it disabled under `prefers-reduced-motion: reduce`.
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
│   └── BRIEF.md                 this file
├── data/
│   ├── timeline.json            the ordered index of entries
│   └── entries/<slug>.json      one file per entry
└── assets/
    ├── css/style.css
    ├── js/timeline.js
    ├── fonts/                   only if self-hosted
    └── img/
        ├── thumbs/              tiles, 600 px longest edge
        ├── full/                project images, 2000 px longest edge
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
- Thumbnails: 600 px longest edge, target under 80 KB.
- Project images: 2000 px longest edge, target under 400 KB.
- Every `<img>` needs `width` and `height` attributes so nothing reflows on load, meaningful `alt`, and `loading="lazy"` where it is not on the first screen.
- No image is committed above 2 MB. The whole published site must stay well under GitHub Pages' 1 GB ceiling.
- If an image path is missing or fails to load, fail gracefully: the text tile for a thumbnail, an empty caption-only gap for a body image. Never a broken-image icon, never a console error that stops rendering.
- Preserve aspect ratio. Do not crop a tile to a fixed ratio; the tile's height follows the image.

---

## 8. Accessibility and performance

- Semantic HTML: `nav`, `main`, `article`, headings in order, lists for link lists. Tiles as `button` or `a`; never a clickable `div`.
- The project view behaves like a modal dialog: `role="dialog"`, `aria-modal="true"`, labelled by its title; focus moves into it on open, is contained while open, and returns to the triggering tile on close. The timeline behind it is inert while open.
- Visible focus outlines everywhere, dark on white. Never `outline: none` without a replacement.
- Contrast at least WCAG AA: body text `#111` on white; the spine and ticks are decorative and exempt, but captions and years must pass.
- Colour is never the only indicator of anything.
- No JavaScript errors in any state. No console noise.
- If the JSON fetches fail, show a clear short message on the page rather than an empty canvas.
- `prefers-reduced-motion` respected.
- Performance: first paint should not depend on any image. Total transferred weight for the timeline's first screen under ~500 KB.

---

## 9. Out of scope for the first build

Do not implement any of these unless the owner asks in the same request:

- Filters, search, tag navigation, sorting controls
- Multicolumn or horizontal timeline layouts
- CMS, database, login, comments
- Contact forms or analytics
- Custom domain setup
- Dark mode
- Multiple languages
- Animation libraries, 3D, WebGL
- Automated deployment workflows (the owner pushes by hand)

---

## 10. Definition of done for the first build

The first build is finished when, on `http://localhost:8000` **and** on the live GitHub Pages URL:

1. `index.html` is pure white, with a hairline spine down the page, and renders three sample entries on it — two `project` and one `milestone`, one of the three text-only — all driven by JSON, with real image files in the folder.
2. Entries alternate left and right of the spine on a wide window; below 900 px the spine is a left rail and entries are full-width in one column.
3. Clicking any tile opens the project view: white, full viewport, its own scroll from top to bottom.
4. The URL becomes `#/entry/<slug>`, and pasting that URL in a new tab opens the same project.
5. Closing by the close control, Escape, or Back returns to the timeline at **the exact scroll position it had before opening**, with the tile focused, and the page scrolls again immediately.
6. Scrolling while the project is open moves only the project's content — never the timeline behind it.
7. Keyboard-only: Tab reaches every tile, Enter opens, Escape closes, focus returns.
8. Wheel, trackpad and touch scrolling are native throughout — nothing snaps, smooths or pins.
9. No hover-only behaviour exists anywhere; every piece of information is reachable by click, tap or keyboard.
10. No console errors, no network requests to any domain other than the site itself.

---

## 11. How to work in this repository

- Keep each change small and reviewable. One feature, one diff.
- Never restructure files or rewrite files wholesale without being asked. Show the diff.
- When given a new entry to add: create `data/entries/<slug>.json`, add the entry to `data/timeline.json`, and confirm the image files exist before referencing them. Do not edit the code unless a new content type is required.
- If a requirement in this brief is ambiguous, ask a specific question rather than guessing.
- If a fix has not worked after two attempts, stop and explain what you tried and what you think is wrong. Do not loop.
- Do not invent content: no placeholder text, project names, dates, or statistics beyond the samples the owner has authorised.
- Test in a browser tab before reporting done, and say exactly what you checked.
