# Desktop hero navigation typography

**Date:** 15 December 2026
**Scope:** the vertical hero navigation only (`Home / About / Services / Process / Work / Contact`, desktop ≥1200px). Hero content, CTA, background animation, decorative grid, bottom wordmark, Scroll Down indicator and the fixed horizontal navigation were not changed.

## Before

`.hero-links a` rendered at `clamp(15px, 1.25vw, 18px)` (18px at 1440), weight 600, line-height 1.35, with a hover nudge of -4px and opacity .82. At 1440 the six-item column was about 180px tall and read as a caption next to the headline.

## Implemented

- `font-size: clamp(20px, 2.4vw, 34px)` - 30.7px at 1280, 32.8px at 1366 and 34px from 1440 upward.
- `line-height: 1.22` (within the requested 1.2-1.25).
- Font family (Mozilla Text), weight 600, white colour, right alignment, top/right positioning, item order and transparent background unchanged.
- Hover: restored the single 8×8px, 1px orange-red top-left registration mark with a 200ms fade/translate. The previous -4px text nudge and 0.82 dim were removed so the label stays stationary and only one effect is shown. `:focus-visible` shows the same mark plus an orange outline; reduced motion removes the transition.
- No JavaScript or dependency was added.

Note on the brief's two size instructions: the measured previous size was 18px at 1440, so 34px is +89%, not +40-50%. The explicit 30-34px target for large desktops was followed; 30.7px at 1280 and 32.8px at 1366 also sit in that range.

## Measured verification

| Width | Font | Line height | Ratio | Weight | Nav right gap | Nav top | Copy overlap | Hover |
|---|---:|---:|---:|---:|---:|---:|---|---|
| 1280 | 30.72px | 37.48px | 1.22 | 600 | 96px | 72px | no | stroke 8×8, 1px, no movement |
| 1366 | 32.78px | 40.00px | 1.22 | 600 | 102px | 69px | no | same |
| 1440 | 34px | 41.48px | 1.22 | 600 | 108px | 81px | no | same |
| 1536 | 34px | 41.48px | 1.22 | 600 | 115px | 78px | no | same |
| 1920 | 34px | 41.48px | 1.22 | 600 | 173px | 97px | no | same |

The right gap equals the existing container padding at each width (`7.5vw`, `9vw` at ≥1600), confirming the original right positioning. The navigation background computes to `rgba(0,0,0,0)` at every width.

## Files modified

- `src/styles/style.css` - hero-link type scale/line height and the desktop-only hover stroke.
- `docs/HERO_NAV_TYPOGRAPHY.md`, `docs/CHANGELOG.md` - documentation.

## Screenshots

`docs/screenshots/hero-nav-type-1440.png`, `hero-nav-type-1920.png`.

## Test results

- Build: 19 pages (18 indexable), tracking inactive.
- `npm test`: 33/33 offline integration + 8/8 build tests.
- `npm run audit`: PASS - 19 pages, 626 internal links, 396 local assets, 0 errors.
- `node scripts/browser-test.js`: **63/63 Chrome checks passed**, including the 1440 hero composition (no overlap, single CTA, left-aligned wordmark).

## Remaining limitations

- No approved reference image of the navigation was supplied; balance was judged from measured composition.
- Real-device rendering was not tested. Mobile keeps the existing Menu overlay because the vertical hero navigation is hidden below 1200px.
- No deployment was made.

## Rollback

`%TEMP%\opencode\digivoxel-backup-20261215-155517-pre-hero-nav-type`
