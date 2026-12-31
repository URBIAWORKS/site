Mission Brief — Adrien Binet Portfolio (Skyline)

File: docs/BRIEF.md
Owner: the site's author
For: any AI coding agent working in this repository

Read this file completely before making changes. If a request from the owner conflicts with this brief, follow the owner and say so in your reply.

Companion file: docs/TOKENS.md. Read it before writing any CSS. It is the single source of truth for every spacing, size, colour and timing value.

Lines marked [ASSUMPTION] have not been confirmed by the owner. Raise them when the work reaches them.

This brief replaces the previous vertical design entirely.

1. What we are building

A single-page portfolio for an architect/developer, drawn as a skyline. Every building in it is a building the owner worked on, shown as an elevation cutout standing on one horizontal ground line. Older is left, newer is right.

A second, hidden negative skyline holds the unbuilt projects. Clicking the sun turns it into a moon and visibly flips the skyline to show only the unbuilt work. Personal projects appear in the sky as clickable objects (bird, airplane and so on).

The static site is HTML, CSS and vanilla JavaScript, hosted free on GitHub Pages.

2. Non-negotiables
No build step, frameworks, bundlers, npm dependencies or CDN scripts.
No server-side code.
One page, index.html. All content comes from JSON in data/.
JavaScript lives in assets/js/skyline.js unless there is a clear reason to split it.
Background is --paper everywhere, [ASSUMPTION] including the night view.
Every spacing, size, colour and timing value is a token, defined once in style.css.
One design at every width. [ASSUMPTION] Phone tuning stays deferred; build for laptop and desktop first.
Everything works with the keyboard alone.
The repository is public. Add nothing the owner would not publish.
3. The skyline
3.1 Canvas, zoom and pan
The whole skyline is visible at once in one window. No page scrolling. Buildings and gaps scale together by one factor so the widest, tallest layout fits.
One thin ground line (--ground-line) spans the window at --ground-position.
No header, footer, fills or decoration beyond what this brief names.
The visitor can zoom in with wheel or pinch and drag to pan. [ASSUMPTION] Keyboard: +, -, 0 to reset, arrows to pan. Focusing an off-screen building pans to it.
Minimum zoom is the fitted view. Panning stops at the skyline's edges.
Zoom never goes past sharp: stop when one image file pixel covers one device pixel, or at --max-zoom, whichever comes first. Base this on the current devicePixelRatio.
Browser zoom from the menu cannot be limited by the page.
A drag is not a click. The sun and the strip stay put and do not zoom.
3.2 Buildings
Ordered by sortDate, left to right.
Spacing is set by hand with gapAfter in data/skyline.json, in pixels at base size. Without it, --building-gap applies. Order stays by sortDate.
Each building's bottom edge sits exactly on the ground line.
Size is set per entry with scale, a percentage in data/skyline.json (default 100). Base height = --base-height × scale, and width follows, so the whole image scales evenly. There is no real height data, and heights are never shown.
Never upscale at the fitted view.
Each view packs its own entries and applies their gaps, so hidden projects leave no holes.
A building is a button. [ASSUMPTION] Its clickable area is the image's rectangle.
3.3 Hover and focus
Hovering or keyboard-focusing a building shows a faint vertical line (--leader-line) rising from its top, with informational text above it.
Text: title, year and any hoverText lines.
Only one is visible at a time, and it must stay within the window.
[ASSUMPTION] On touch, the first tap shows it and the second opens the strip.
3.4 Sun, moon and the flip
[ASSUMPTION] The sun is a fixed button at the top right. The concept sketch does not show one.
Clicking the sun turns it into a moon and flips the skyline. Clicking the moon reverses it.
The flip must be visible: [ASSUMPTION] a CSS 3D rotation of the whole skyline about the ground line.
Built buildings sit above the line. Unbuilt ones are placed mirrored below it, so they stand upright after the rotation.
The two skylines are only ever seen together during the flip. At rest the other one is hidden, unclickable and out of the Tab order.
Text is never shown mirrored. Hover text is hidden during the flip.
With prefers-reduced-motion, swap instantly.
[ASSUMPTION] The flip first resets zoom to the fitted view.
3.5 Sky objects (personal projects)
Entries with type: "sky" appear in the sky, using their own asset.
They will move and appear only from time to time. For now they are static and always visible; movement is designed later.
[ASSUMPTION] Their static horizontal position follows sortDate.
[ASSUMPTION] They show in both day and night views, and stay upright during the flip.
They are buttons with hover and focus text, at least --touch-target across, and open a strip.
4. The strip
Clicking a building or sky object opens a horizontal bar --strip-height high, spanning the window.
[ASSUMPTION] It is vertically centred in the window, and shrinks to fit windows shorter than the token.
[ASSUMPTION] The first image is centred horizontally over the clicked item; content flows rightward.
Order: first image, text column, remaining images, then quotes and links.
Images are --full-height tall, ordered naturally by file name (_2 before _10), captions beneath, separated by --strip-gap.
Native horizontal scroll. A vertical wheel over the strip scrolls it and never zooms the skyline, including at either end.
The skyline behind fades to --behind-opacity. Opening moves nothing in it.
One strip at a time. It closes with its ✕, Escape, Back, clicking the same item, or clicking empty space. [ASSUMPTION] The ✕ sits at the strip's top right, clear of the sun.
Focus moves into the strip on open and returns to the item on close. Focus is not trapped.
4.1 Deep links
#/entry/<slug> is the single source of truth for the open strip. Back closes, Forward reopens.
A link to an unbuilt project loads the night view directly, without the flip.
An unknown slug shows the skyline, with no errors.
5. Content model
data/skyline.json
json
[
  {
    "slug": "parkline",
    "title": "Parkline Chicago",
    "year": "2019",
    "sortDate": "2019-06-01",
    "type": "building",
    "built": true,
    "asset": "assets/img/thumbs/parkline.webp",
    "hoverText": [],
    "scale": 100,
    "gapAfter": 24
  }
]

(Values are illustrative. Use the owner's real data.)

type: "building" or "sky". built: required for buildings.
asset: relative path. If it is missing or fails to load, show a labelled outline, never a broken image, and report it.
hoverText, scale, gapAfter: optional.
side, startDate, endDate and thumb are no longer used for layout.
Only buildings and sky objects exist. Remove all other entries from skyline.json; some may return as sky objects when the owner says.
data/entries/<slug>.json

`slug`, `title`, `address`, `fields[{label, text}]`, `images[{src, caption}]`, `links[{label, url}]`. Each field shows a bold label followed by regular text; either part may be omitted. Older `details`, `description`, `body` and `credits` still display when there are no `fields`. Text order: title, year, address, fields, links. Links stay at the bottom of the strip; long fields scroll above them. [ASSUMPTION] Text and captions are left-aligned.

6. Assets
Buildings: straight-on elevations, transparent WebP, cropped tight with ground level on the bottom edge. No perspective, foundations or ground shadows. Consistent light and colour.
Create every elevation 600 px tall, including unbuilt ones, in assets/img/thumbs/. Size differences are set with scale, not in the file.
Unbuilt elevations are exported upright.
[ASSUMPTION] Target under 150 KB per building.
Strip images: file height --full-export-height, [ASSUMPTION] target under 200 KB.
Sky objects, sun, moon: transparent WebP or SVG.
Every <img> has width, height and meaningful alt. No file above 2 MB.
Masters stay in D:\Website\raw, never in the repository.
7. Visual direction, accessibility, performance
White, ink and hairlines. No cards, shadows, gradients or rounded corners.
One system sans-serif; no more than five type sizes.
Semantic HTML, visible focus outlines, WCAG AA text contrast, no console errors.
The strip is a labelled region. The sun/moon button's label states what it will do.
If the JSON fails to load, show a short message.
Lazy-load hidden-view images, but have them ready before the flip starts.
No requests to other domains.
8. Folder structure

Repository root is D:\Website\site.

index.html  404.html  .nojekyll  .gitignore  README.md
docs/       BRIEF.md  TOKENS.md
data/       skyline.json  entries/<slug>.json
assets/     css/style.css  js/skyline.js
            img/thumbs/  img/sky/  img/full/  img/og/

All paths are relative and never start with /. [ASSUMPTION] img/sky/ is new. Old thumbnails in img/thumbs/ are removed only when the owner says.

9. Out of scope

Filters, search, wordmark and about/contact, phone layout, CMS, forms, analytics, custom domain, general dark mode, languages, animation libraries, WebGL, automated deployment.

10. Build order and definition of done

Build in this order, stopping for the owner's review after each:

Ground line and built buildings from real data. Done when bottoms sit on the line, order follows sortDate, and the whole skyline fits any desktop window, gapAfter changes spacing, and zoom stops before pixelation.
Hover and focus text.
Strip and deep links.
Sun, moon, flip and unbuilt projects. Done when the other skyline is never visible or reachable at rest.
Sky objects.
11. How to work in this repository
Small, reviewable changes. Show the diff.
Ask when something is ambiguous. Do not invent projects, dates or text.
To change a value, edit TOKENS.md and the single definition in style.css.
After two failed attempts at a fix, stop and explain.
Test in a browser before reporting done, and say what you checked.