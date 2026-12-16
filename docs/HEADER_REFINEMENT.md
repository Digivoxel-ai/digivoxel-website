# Navigation header refinement

**Date:** 15 December 2026
**Scope:** navigation header only. Hero, wordmark, Our Clients, Services cylinder, cursor, Process, footer, service pages, metadata, consent and analytics were not changed.

## Root cause

The header still carried the round-4 sizing (220px logo, 90px desktop height), and the visibility logic in `src/client/main.js` was scroll-direction based: it hid the header on downward scroll and only returned it on upward scroll, with a separate `offsetHeight * 0.85` hero override. That produced the oversized logo and the hide/reveal behaviour that no longer matches the approved navigation.

## Implemented

| Change | Detail |
|---|---|
| Logo size | 220px → **184px** on desktop (the explicit 180-190px target was prioritised over the approximate percentage), 190px → **156px** tablet, 160px → **132px** mobile. Aspect ratio is preserved by width-only sizing. |
| Header height | 90px → **76px** desktop (72-80 target), 72px tablet, 64px mobile. |
| Appearance | Fully transparent header container: no bar, gradient, blur, border or shadow. 300ms transform/opacity transition plus a 250ms colour transition for theme changes. |
| Branding | Standalone DIGIVOXEL wordmark only (no Anaganaga, tagline or blue gradient). The approved wordmark is a raster in this project, so its alpha channel is used as a CSS mask and the colour comes from `currentColor`: white on dark sections, near-black on light sections. |
| Theme adaptation | Sections can declare `data-nav-theme="light"`. The existing header scroll controller resolves the section under the header's centre line from cached offsets and flips one attribute only when the theme changes. No per-frame layout reads or pixel analysis. |
| Hover | One 8×8px, 1px orange-red L-stroke at the top-left of the label, 200ms fade/translate. No underline, box, bottom-right corner or text movement. The active-page stroke was removed so only one mark can ever show. |
| Behaviour | The direction logic was **removed**, not layered over. The single rule uses the real hero boundary: while the hero's bottom is below the header, the header is hidden (`inert` + `aria-hidden` so its links are not focusable); once the hero has passed, the header stays fixed and visible in both scroll directions. Returning to the hero hides it again. Anchor loads are handled by the same boundary test. |
| Focus/accessibility | Hidden header becomes `inert`; the hero's own vertical navigation is the only menu on desktop while it is hidden. `scroll-margin-top: 96px` keeps anchor targets clear of the 76px header. Reduced motion removes the transition. |
| Mobile | Below 1200px the approved landing design hides the hero's vertical links, so the fixed header is the only navigation and intentionally remains available inside the hero. Hiding it there would remove mobile navigation; restoring the hero's own mobile menu would be a separate design decision. |

## Files modified

- `src/styles/style.css` - header block: transparent container, theme-aware colours, masked standalone wordmark, single top-left hover stroke, 76/72/64px heights and 184/156/132px logo widths.
- `src/components/layout.js` - header and mobile-menu branding switched to the standalone DIGIVOXEL mark; `data-nav-theme` hook added.
- `src/client/main.js` - cached section-offset theme resolution integrated into the existing header scroll controller (plus a ResizeObserver for sections whose height changes).
- `scripts/browser-test.js` - replaced the gradient/underline test with the monochrome, theme-adaptation and top-left-stroke contract.
- `docs/HEADER_REFINEMENT.md`, `docs/CHANGELOG.md` - documentation.

## Verification

```text
node scripts/browser-test.js 61/61 Chrome checks
npm test                     33/33 integration + 8/8 build/static
npm run audit                PASS - 19 pages, 805 internal links, 519 local assets, 0 errors
```

Browser assertions: 76px desktop header; hidden + inert over the desktop hero; visible after the hero; stays visible on further downward and upward scroll; hides again when returning to the hero; visible when loading `/#contact`; visible over the hero on mobile; header fully transparent with no gradient, blur, shadow or border; standalone 184px masked DIGIVOXEL mark with a 1400:255 aspect ratio; six unchanged labels; white mark/links on dark and near-black on light; light theme over Services, dark above it, correct after further scrolling, resizing and direct anchor navigation; exactly one 8×8px 1px top-left stroke appears on hover and retracts, the label does not move, and no `::after` underline exists.

Screenshots in `docs/screenshots/`: `header-before-about-1440.png` / `header-after-about-1440.png`, `header-before-home-content-1440.png` / `header-after-home-content-1440.png`, `header-before-home-375.png` / `header-after-home-375.png`, `nav-hover-about-1440.png` (single top-left stroke), `nav-light-services-1440.png` (black mark/links over Services), `nav-about-1440.png` (white mark on dark).

## Remaining notes

- The comparison screenshots mentioned in the brief were not attached in-session; the change was verified against the existing implementation and requirements.
- Real Safari/iOS and a screen-reader pass remain pending.
- No production deployment was made.
