# Design Tokens — Adrien Binet Portfolio (Skyline)

**File:** `docs/TOKENS.md`
**Rule:** `style.css` defines each value once as a custom property; CSS and JS read the property. If the two disagree, this file wins.

All new values are **[ASSUMPTION]** starting points, to be tuned in the browser.

## Skyline
| Token | Value | Used for |
|---|---|---|
| `--ground-position` | `100%` | Ground line height, measured from the top of the window. |
| `--ground-line-width` | `6px` | Thickness of the ground line. **[ASSUMPTION]** |
| `--building-gap` | `24px` | Default gap; `gapAfter` in `skyline.json` overrides it. |
| `--edge-padding` | `48px` | Minimum space at the left and right of the window. |
| `--base-height` | `600px` | Height of a building at `scale` 100, before fitting to the window. |
| `--sky-clearance` | `160px` | Minimum space between the window top and the tallest building. |
| `--mobile-building-height` | `.5` | Touch screens: tallest building as a share of window height. |
| `--line-width` | `1px` | Ground line, leader line, strip rules. |

## Hover text and sky
| Token | Value | Used for |
|---|---|---|
| `--leader-length` | `120px` | Vertical line above a building, shortened if the window requires. |
| `--leader-text-gap` | `8px` | Space between the line and its text. |
| `--hover-text-width` | `180px` | Width of the info text. |
| `--sun-size` | `44px` | Sun and moon. |
| `--sun-inset` | `32px` | Sun's distance from the top and right edges. |
| `--touch-target` | `44px` | Minimum interactive size. |
| `--tap-padding` | `12px` | Extra invisible tap area around sky objects on touch screens. |
| `--tap-window` | `2000ms` | Time allowed for the second tap on a sky object. |
| `--hover-scale` | `1.05` | Growth factor of the hovered building. **[ASSUMPTION]** |

## Strip
| Token | Value | Used for |
|---|---|---|
| `--strip-height` | `600px` | Whole bar. **Set by the owner.** |
| `--strip-padding` | `16px` | Top and bottom padding. |
| `--full-height` | `540px` | Image display height. |
| `--full-export-height` | `1080px` | Image file height. |
| `--strip-caption-gap` | `4px` | Image to caption. |
| `--strip-gap` | `24px` | Between images and columns. |
| `--strip-text-width` | `320px` | Text column. |

## Type
| Token | Value | Used for |
|---|---|---|
| `--font-family` | `"Helvetica Neue", Arial, system-ui, sans-serif` | Whole site. |
| `--font-skyline` | `12px` | Hover text and captions. |
| `--font-strip-text` | `14px` | Strip text. |
| `--font-strip-title` | `20px` | Strip title. |

## Colour
| Token | Value | Used for |
|---|---|---|
| `--paper` | `#ffffff` | Background. |
| `--ink` | `#111111` | Text and focus outlines. |
| `--ground-line` | `rgba(0,0,0,.7)` | Ground line. |
| `--leader-line` | `rgba(0,0,0,.18)` | Leader line, strip rules, missing-asset outline. |
| `--behind-opacity` | `.5` | Skyline behind an open strip. |
| `--accent` | unset (uses `--ink`) | Reserved. |

## Night view
| Token | Value | Used for |
|---|---|---|
| `--night-sky` | `#05070f` | Background while the moon is showing. |
| `--night-ink` | `#e8e8e8` | Hover text, moon, sky objects and focus outlines at night. |
| `--night-leader-line` | `rgba(255,255,255,.3)` | Hover line at night. |
| `--night-ground-line` | `#3a4052` | Ground line at night. |
| `--ground-label` | `#ffffffb4` | Text on the ground line, day and night. |
| `--ground-label-size` | `11px` | Size of the text on the ground line. |

## Motion
| Token | Value | Used for |
|---|---|---|
| `--flip-duration` | `900ms` | Skyline flip and sun/moon change. |
| `--strip-duration` | `200ms` | Strip open and close. |
| `--focus-duration` | `120ms` | Hover, focus, other transitions. |