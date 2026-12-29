# Design Tokens — Adrien Binet Portfolio

**File:** `docs/TOKENS.md`
**Purpose:** the single source of truth for every tunable spacing, size and colour value on the site.
**Rule:** the site's CSS defines each of these once, as a custom property at the top of `style.css`, and uses the custom property everywhere. No hardcoded copies of these numbers elsewhere in the CSS or JS.

**To change a value: edit it here, then ask the agent to sync `style.css` with this file.** This file is documentation; `style.css` is the implementation. If the two ever disagree, this file wins and the CSS is wrong.

These are current values, chosen to start with. They are not permanent — the owner may change any of them at any time without the layout logic changing.

## Spacing

| Token | Value | Used for |
|---|---|---|
| `--gutter` | `12px` | Horizontal distance between the spine and the nearest edge of any tile, on both sides. Also the length of the tick joining a tile to the spine (tick = `var(--gutter)`, `1px` thick). |
| `--tile-caption-gap` | `10px` | Vertical space between the bottom of a tile's thumbnail and the top of its text block (title line). |
| `--tile-caption-leading` | `4px` | Vertical space between the two lines of a tile's text block (between title line and year/label line). |
| `--entry-gap` | `72px` | Standard vertical spacing between one entry and the next on the timeline. May be multiplied per entry via the optional `spaceAfter` field in `data/timeline.json` (e.g. `spaceAfter: 2` → 144 px after that entry). Never changes ordering. |
| `--strip-gap` | `24px` | Horizontal space between consecutive images inside an open project strip, and between the last image and the strip's end padding. |

## Sizes

| Token | Value | Used for |
|---|---|---|
| `--thumb-width` | `200px` | Width of every timeline tile (image and text block share this width; text is justified to the tile's spine-facing edge). With `max-width: 100%` so it shrinks on narrow windows rather than overflowing. |
| `--full-height` | `400px` | Display height of **every** image in an open project strip — uniform for all of a project's images. Widths follow each image's aspect ratio. *(Placeholder pending owner testing — change freely.)* |
| `--strip-text-width` | `320px` | Width of the text column inside a strip (the project's text, placed after the first image). |
| `--full-export-height` | `800px` | Export guidance for strip images: consistent **file** height, twice `--full-height`, so display is sharp. Width free per aspect ratio. |

## Type

| Token | Value | Used for |
|---|---|---|
| `--font-timeline` | `12px` | All timeline text: tile titles, years, kind labels, captions. |
| `--font-scale` | system sans stack | `Helvetica Neue, Arial, system-ui`. Five sizes maximum overall; sizes other than the timeline size exist only inside an open strip. |

## Colour

| Token | Value | Used for |
|---|---|---|
| `--paper` | `#ffffff` | Every background. |
| `--ink` | `#111111` | All text, links and focus outlines until an accent is chosen. |
| `--spine` | `rgba(0,0,0,.18)` | The spine hairline, ticks, and the strip's hairline rules. |
| `--accent` | *(unset — falls back to `--ink`)* | Reserved. Set one value here when the owner chooses an accent colour. |

## Notes for the agent

- When the owner asks to "adjust spacing" or "change the gutter", the change is to the value in this file and its single definition in `style.css`. Nothing structural changes.
- The grid geometry in section 3.1 of `BRIEF.md` (the `calc(var(--gutter) * 2)` column gap) consumes `--gutter` — changing the token changes the layout automatically. Do not re-derive hardcoded numbers from it.
- If a new spacing need appears that isn't covered here, add a token here first, then use it.
