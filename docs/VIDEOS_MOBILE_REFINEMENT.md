# Mobile Videos section refinement

**Date:** 15 December 2026
**Scope:** mobile-only presentation of the existing `#gen-videos` gallery. No content, asset, video, desktop rule, navigation, hero, Images section, Process, Our Clients, FAQ, footer or SEO configuration was changed.

## Limitations and content note

- The approved design reference was **not available in this session**, so the result was verified by measured composition rather than pixel comparison.
- The brief refers to **six** artwork panels, but the existing source renders **eight** approved panels (`gen-1..8.mp4`, `Array.from({ length: 8 })` in `src/pages/home.js`). Content protection forbids deleting any, so all eight are preserved and fitted. Nothing was removed or replaced.

## Before (live gallery, measured)

| Width | Gallery width | Panel size | Panels clipped |
|---|---|---|---|
| 320 | 551px | 77.7 × 259.6 | 4 |
| 360 | 553px | 79.9 × 291.5 | 4 |
| 375 | 554px | 80.8 × 303.5 | 4 |
| 390 | 555px | 81.6 × 315.4 | 4 |
| 412 | 556px | 82.8 × 333.0 | 2 |
| 430 | 557px | 83.9 × 347.3 | 2 |

The section was forced to 520-640px; the first and last capsules were clipped by the viewport on both sides. The static fallback was a one-column grid 2,028px tall at 320, so initialising the gallery collapsed the page by ~1,500px (layout shift).

**Root causes:** desktop-driven fixed panel sizing (`clamp(60px, var(--index) * 3, 25vw)` width and index-multiplied heights), the `scale(1.2) rotate(-4deg)` stage transform, absolute full-section positioning, and a fallback layout unrelated to the live row.

## Implemented (scoped to `@media (max-width: 809.98px)`)

- Gallery becomes a fluid flex row: each panel `flex: 1 1 0; min-width: 0`, 4px gaps, 22px outer insets. All eight share one width and one height at every viewport.
- Height `clamp(128px, 42vw, 180px)` replaces the 260-347px index-based heights; capsule radius stays 100px.
- Stage tilt/scale removed on mobile only; 3D perspective and the existing transform classes remain for interaction.
- Section height is content-based with 64px top / 72px bottom padding; the heading is in flow, aligned to the gallery's 22px left edge with a 26px gap.
- The static/no-JS fallback uses the same row, so initialisation causes **zero height shift**.
- Tap-to-open keeps the original widened card (`min(62vw, 220px)`), centered in the viewport.

## After (measured)

| Width | Section height | Static height | Panel size | Panels clipped |
|---|---|---|---|---|
| 320 | 326 | 326 | 31.0 × 134.4 | 0 |
| 360 | 343 | 343 | 36.0 × 151.2 | 0 |
| 375 | 350 | 350 | 37.9 × 157.5 | 0 |
| 390 | 356 | 356 | 39.8 × 163.8 | 0 |
| 412 | 365 | 365 | 42.5 × 173.0 | 0 |
| 430 | 372 | 372 | 44.8 × 180.0 | 0 |

First panel left = 22px and last panel right = viewport − 22px at every width; equal 4px gaps; heading x = 22px. Opening panel 4 at 375 gives a projected 258px card spanning x=58..317 (centered), with no edge clipping.

## Preserved

- Original capsule design, all artwork/videos and `object-fit: cover`.
- Existing pointer hover/3D transforms (not used by touch), click/Escape/keyboard behaviour, video IntersectionObserver play/pause and reduced-motion fallback.
- Desktop composition: every new rule is inside the phone media query; the desktop gallery check passes unchanged.

## Files modified

- `src/styles/style.css` - scoped mobile Videos block.
- `scripts/browser-test.js` - `videos 375` regression check (panel count, clipping, equal sizes, margins, gap, heading alignment, static/live height, radius).
- `docs/VIDEOS_MOBILE_REFINEMENT.md`, `docs/CHANGELOG.md` - documentation.

## Screenshots (`docs/screenshots/`)

- `videos-before-375x667.png`
- `videos-after-375x667.png`
- `videos-after-375x667-open.png`

## Verification

- Build: 19 pages (18 indexable), tracking inactive.
- `npm test`: 33/33 offline integration + 8/8 build tests.
- `npm run audit`: PASS - 19 pages, 626 internal links, 393 local assets, 27 fragment links, 54 external links, 0 errors.
- `node scripts/browser-test.js`: **63/63 passed**, including `videos 375` (8 panels 37.9×157.5px, 22px margins, 4px gap, section 350px with static height 350px).

## Remaining limitations

- Reference-screenshot parity is unverified (image absent in-session).
- Real iOS Safari / Android Chrome touch behaviour is unverified; testing used Chrome emulation.
- The eight-panel source differs from the brief's six-panel description; all eight were kept.
- No deployment was made.

## Rollback

`%TEMP%\opencode\digivoxel-backup-20261215-145528-pre-videos-mobile`

```powershell
robocopy "$env:TEMP\opencode\digivoxel-backup-20261215-145528-pre-videos-mobile" "C:\Users\Mengarthi Udaycharan\Downloads\digivoxel-website\digivoxel-website" /E /XD node_modules .git
node scripts/build.js
```
