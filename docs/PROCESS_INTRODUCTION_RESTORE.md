# Our Process introduction (`#how-it-works`) restored

**Date:** 15 December 2026
**Scope:** recovery of the missing Our Process introduction only. No other section, content, animation, SEO or analytics was reverted or changed.

## Why it was missing

The section was absent from `src/pages/home.js` while its complete `.how` stylesheet block, its robot video/image assets and its decorative pattern remained in the project. That is the signature of the section being dropped during an earlier homepage template rework, not of a deliberate retirement - there is no instruction or configuration in the project that removes it. It was restored from the pre-remediation backup rather than recreated.

## Recovery source

- Original rendered markup: `%TEMP%\opencode\digivoxel-backup-20261214-160224\site\index.html` (lines 122-138), identified by `section.how#how-it-works` positioned between Welcome and Services.
- Original styles: the existing `.how` block in `src/styles/style.css` (grid `521px 1fr`, 110px gap, media 521×549, pattern overlay, typography).
- Original media, already present in the project: `/assets/img/how-it-works.jpg` (504×504, 29,683 B), `/assets/video/how-it-works.mp4` (2,889,147 B) and `/assets/img/pattern.png`.
- Behaviour: the existing reveal system (`data-reveal`) and the existing video IntersectionObserver play/pause. The exact heading, flow line and two paragraphs are unchanged.

The markup was inserted verbatim after `#welcome` and before `#services`, with only `width="504" height="504"` added to the image for layout stability (required by the project's image audit).

## Responsive refinement

- **Desktop (≥1200px):** original image-left / content-right composition, 521px artwork, 110px gap, original typography.
- **Tablet (768-1199px):** balanced two-column grid (`minmax(0,1.05fr) minmax(0,1fr)`, 32-64px gap), fluid artwork with a preserved 521:549 aspect ratio, heading `clamp(42px, 6vw, 64px)` so "Our Process." does not wrap awkwardly at 820px, copy 17-20px.
- **Mobile (≤767px):** clean stacked layout, artwork centred at full column width with a natural aspect ratio (no fixed 380px crop), heading 40-52px, flow 20px/28px, paragraphs 17px/25px.
- **Reduced motion:** the ambient robot video stays paused when `prefers-reduced-motion: reduce` is set; normal motion keeps the original playing artwork.

## Verification (Chrome emulation, local build)

Section order in every run: `hero → welcome → how-it-works → services → stack → gen-images`.

| Viewport | Layout | Artwork | Copy | Overlap / overflow | Robot video |
|---|---|---|---|---|---|
| 320×568 | stacked | 280×295 | 280 wide | none / 0 | playing, +1.25s observed |
| 375×667 | stacked | 335×353 | 335 wide | none / 0 | playing, +1.18s |
| 430×932 | stacked | 390×411 | 390 wide | none / 0 | playing, +1.23s |
| 768×1024 | 2 columns (353 / 336) | 353×372 | 336 wide | none / 0 | playing, +1.22s |
| 820×1180 | 2 columns (358 / 341) | 358×377 | 341 wide | none / 0 | playing, +1.22s |
| 1032×768 | 2 columns (461 / 439) | 461×486 | 439 wide | none / 0 | playing, +1.18s |
| 1194×834 | 2 columns (540 / 514) | 540×569 | 514 wide | none / 0 | playing, +1.19s |
| 1366×768 | original desktop | 521×549 | 530 wide | none / 0 | playing, +1.22s |
| 1920×1080 | original desktop | 521×549 | 769 wide | none / 0 | playing, +1.23s |

The poster image loads at its natural 504×504, the pattern overlay renders, and all four orange corner dots are present.

## Screenshots (`docs/screenshots/`)

- Before (section absent): `how-before-375x667.png`, `how-before-768x1024.png`, `how-before-1366x768.png`.
- After: `how-after-375x667.png`, `how-after-768x1024.png`, `how-after-1366x768.png`.

## Files modified

- `src/pages/home.js` - restored the original `#how-it-works` markup between Welcome and Services.
- `src/styles/style.css` - scoped responsive refinement for `.how` (tablet two-column, mobile stacked rhythm).
- `src/client/main.js` - ambient robot video respects reduced motion.
- `docs/PROCESS_INTRODUCTION_RESTORE.md`, `docs/CHANGELOG.md`, `docs/QA_REPORT.md` - documentation.

## Test results

- Build: 19 pages (18 indexable), tracking inactive.
- `npm test`: 33/33 offline integration + 8/8 build tests.
- `npm run audit`: PASS - 19 pages, 626 internal links, 396 local assets, 27 fragment links, 54 external links, 0 errors.
- `node scripts/browser-test.js`: **63/63 Chrome checks passed** on the final build.

## Remaining limitations

- The approved section reference image is not available in this session; parity is verified by restored markup and measured layout, not pixel comparison.
- Real-device Safari/iOS and Android Chrome autoplay policies may differ; the video is muted and `playsinline`, and the poster remains visible if autoplay is refused.
- No deployment was made.

## Rollback

`%TEMP%\opencode\digivoxel-backup-20261215-151702-pre-responsive-system` (before this restore) or the task checkpoint in `%TEMP%\opencode\digivoxel-backup-*-pre-how-restore`.
