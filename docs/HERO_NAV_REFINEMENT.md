# Hero, adaptive navigation and performance refinement

**Date:** 15 December 2026
**Scope:** homepage hero, hero decorations/typography/CTA/wordmark/vertical nav/Scroll Down, fixed horizontal navigation and its branding/theme/hover, plus performance work directly tied to those components.
**Not touched:** About, Process (and robot artwork), Services content/rotation/background, Request Pricing cursor, Our Clients, Work/portfolio, footer, service-page content, contact, privacy, terms, SEO infrastructure, analytics/consent.

## Limitations (read first)

- The brief's **Screenshot 1, Screenshot 2, the production navigation screenshot and the navigation concept SVG are not present in this session**. Exact visual matching against them could not be performed. Changes were driven by the written requirements, the current production-referenced source and measured proportions.
- The **approved DIGIVOXEL wordmark exists only as a raster in this repository** (`digivoxel-wordmark-white.png/.webp`, 1400×255, alpha-trimmed). No approved vector was available, and the concept SVG must not be used as the logo. The best approved raster is retained: the hero uses the white WebP directly, and the navigation reuses the same WebP as an alpha mask so both colours share one asset and the exact letterforms/waveform O are preserved.

## Root causes addressed

1. **Grid too far inward** - the hero decorative lines reused the primary content padding (`var(--pad)`), so decoration and text shared one inset. The reference needs a much wider decorative field.
2. **Oversized, crowded hero copy** - the Round 6 type scale was tuned for a full-screen statement (up to 88px headline, 20px support, 54px CTA), which crowded the upper-left composition.
3. **Wordmark detached from the copy** - it was centred at 74% while the copy sits left at 7.5vw, so the two compositions did not align.
4. **Full blue Anaganaga logo in the navigation** - the header reused the footer's full brand lockup (blue gradient, "Anaganaga", tagline) instead of the standalone DIGIVOXEL mark.
5. **Heavy navigation treatment** - a black-to-transparent gradient plus a brand underline and an active corner accent competed with the page and could not adapt to light sections.
6. **Unnecessary CTA work** - a magnetic pointer effect kept a permanent `will-change` and per-move transforms on the CTA.
7. **Per-pointer-move layout read** in the hero WebGL engine (`getBoundingClientRect()` on every pointer event).

## Implementation

### Hero (home only)

| Item | Result |
|---|---|
| Decorative grid | `.hero .vlines { padding: 0 3%; }` - four lines at 3%, ~34.3%, ~65.7%, 97% of the viewport, independent of the content container. Rotated alphanumeric labels untouched. |
| Content inset | Primary copy keeps `var(--pad)` (7.5vw desktop, 9vw ≤1199px, 40px ≤809px). |
| Top spacing | Container top padding `clamp(64px, 9vh, 112px)` (was 26-54px). |
| Eyebrow | Exact text `CREATIVE & DIGITAL MARKETING AGENCY IN HYDERABAD`; 11-13px, semibold, `.12em` tracking. |
| Headline | Two-line "Make your / brand grow.", `clamp(36px, 3.9vw, 64px)`, line-height 1.04 (was up to 88px). |
| Support | `clamp(14px, 1.05vw, 16px)`, max 420px, line-height 1.55. |
| CTA | 44px tall (48px mobile), 22px side padding, 13px label, pill, existing orange-red; hover darkens and adds a static 18px soft glow; arrow eases 4px. No magnetic movement, no pulsing, focus-visible ring preserved, analytics attributes unchanged. |
| Vertical nav | 15-18px, weight 600, tighter gaps, right aligned, no containers; all six destinations unchanged. |
| Wordmark | Pure white, 74% of the content width, left edge aligned with the copy at every breakpoint (88% mobile). Aspect ratio preserved by width-only sizing. |
| Scroll Down | Restored bottom-right: uppercase label, minimal spinning ring + bobbing arrow, links to `#welcome`, keyboard focusable with an offset focus outline, hidden below 1200px so it can never overlap the wordmark or mobile controls. |

### Fixed navigation

| Item | Result |
|---|---|
| Branding | Standalone DIGIVOXEL mark only. No Anaganaga text, tagline, blue gradient, baked background, border or padding. The full logo remains in the footer (protected). |
| Technique | `<span class="logo-mark">` filled with `currentColor` and masked by the approved white wordmark WebP. One 52KB asset serves both colours; no duplicated images, no filters. |
| Size | 184px desktop (target 170-190), 156px tablet, 132px mobile; `aspect-ratio: 1400 / 255` reserves space so the header cannot shift while the mask loads. |
| Height | 76px desktop / 72px tablet / 64px mobile. |
| Background | Fully transparent. The previous gradient pseudo-element is removed (`content: none`), no blur, border or shadow. |
| Theme | Sections may declare `data-nav-theme="light"`. The header resolves the section under its centre line: white mark/links on dark, near-black (`#0a0a0a`) on light. Services is declared light. Colour changes use a 250ms transition. |
| Hover | Exactly one 8×8px, 1px orange-red top-left L-stroke, offset outside the first letter, fading/translating in over 200ms. No underline, box, bottom-right corner or label movement. `:focus-visible` shows the same stroke plus an outline; hover is gated behind `(hover: hover) and (pointer: fine)`; reduced motion removes the transition. |
| Behaviour | Unchanged controller: hidden and inert only while the desktop hero (with its own vertical nav) owns the screen; fixed and visible after it in both scroll directions; correct at anchor loads. |

### Adaptive theme architecture

- The existing rAF-throttled scroll handler is reused - no second scroll system.
- Section offsets are cached on init, resize, window load and via one `ResizeObserver` (Services changes height when its protected animation initialises).
- Each frame only compares `scrollY + headerHeight / 2` against the cached ranges and writes the attribute when the value actually changes.
- No per-frame `getBoundingClientRect()`, no pixel sampling, no `mix-blend-mode` dependency.
- Reverse scroll, anchors, refresh, and resizing all use the same cached geometry; resize and observer callbacks re-measure.

### Performance

- Magnetic CTA effect removed from the hero CTA (also no permanent `will-change`).
- Hero WebGL keeps its 1.5 device-pixel-ratio cap, single render loop, IntersectionObserver suspension and `visibilitychange` handling; pointer coordinates now come from a cached document-space box instead of a layout read per pointer move.
- No new libraries, no new rAF loops or scroll listeners.

## Files modified

- `src/pages/home.js`
- `src/components/layout.js`
- `src/styles/style.css`
- `src/client/main.js`
- `src/client/effects/hero-warp.js`
- `scripts/browser-test.js`
- `docs/HERO_NAV_REFINEMENT.md`, `docs/HEADER_REFINEMENT.md`, `docs/CHANGELOG.md`, `docs/QA_REPORT.md`

## Performance comparison

Diagnostic runs in headless Chrome (software rendering, 1440×900, two runs each, medians shown). Local numbers are diagnostic only - they are not field Core Web Vitals.

| Metric | Before | After |
|---|---|---|
| Requests | 30 | 30 |
| Transfer | 1416 KB | 1432 KB |
| LCP (local) | 200 / 176 ms | 184 / 152 ms |
| CLS | 0 | 0 |
| Long task | 87 / 86 ms | 83 / 75 ms |
| Scroll frames avg | 16.7 ms | 16.7 ms |
| Scroll p95 | 18.0 / 17.7 ms | 18.0 / 18.4 ms |
| Frames > 25 ms | 0 | 0 |

Asset deltas (bytes, gzip not applied): CSS 82,762 → 83,381 (+619, +0.75%); JavaScript total 72,326 → 74,020 (+1,694, +2.3%, of which `main.js` +1,421). No request was added because the mask reuses the existing white wordmark WebP.

Targets: LCP ≤2.5s, INP ≤200ms, CLS ≤0.1. Local LCP and CLS are well inside; INP cannot be claimed from a local headless run and requires field data.

## Verification

```text
node scripts/browser-test.js  61/61 Chrome checks passed
npm test                      33/33 offline integration + 8/8 build tests passed
npm run audit                 PASS - 19 pages, 805 internal links, 519 local assets, 28 fragment links, 0 external links
```

The local-asset reference count dropped from 785 to 519 because the header and mobile menu no longer reference the six responsive full-logo files on each of the 19 pages; the files remain for the footer. The mask URL is a single shared WebP.

Browser assertions added/updated:

- Hero: eyebrow exact wording, left-aligned 74% pure-white wordmark with preserved aspect ratio and alpha, two-line headline, single CTA to `#contact`, Scroll Down link target/alignment/no overlap, no floating dock, header hidden over the desktop hero.
- Mobile: no overflow, desktop vertical nav hidden, wordmark left aligned, Scroll Down not displayed.
- CTA: no magnetic displacement, arrow eases 4px on hover and returns.
- Header: transparent (no bar/gradient/blur/border/shadow), 184px masked standalone mark at 1400:255, six unchanged labels, white on dark and near-black on light, light theme over Services, dark above it, correct after further scrolling, resizing and direct anchor navigation; 8px/1px single stroke appears on hover and retracts, label stationary, no `::after` underline.

Screenshots (`docs/screenshots/`):

- Hero before: `hero-before-1440.png`, `hero-before-390.png`
- Hero after: `hero-after-1440x900.png`, `hero-after-1024x768.png`, `hero-after-768x1024.png`, `hero-after-390x844.png`
- Navigation: `nav-hover-about-1440.png` (single top-left stroke), `nav-light-services-1440.png` (black mark/links over the light Services section), `nav-about-1440.png` (white mark on dark).

## Remaining limitations

- Exact matching to the approved screenshots is unverified because the references are not available in-session.
- The wordmark is the approved raster, not a vector; sharpness is good at the rendered 184px header size and full hero width but a true SVG remains the correct long-term asset.
- Only the Services section is explicitly light; other pages are dark by design. Any future light section must add `data-nav-theme="light"`.
- Headless software rendering cannot prove real-device smoothness; no Safari/iOS, screen-reader or field INP data was collected.
- Lighthouse was not run (not installed in this environment); equivalent diagnostic measurements above were collected over CDP.

## Rollback

No Git repository exists. The pre-change checkpoint is a full folder copy:

`%TEMP%\opencode\digivoxel-backup-20261215-131943-pre-hero-nav`

To roll back, stop the dev server and copy that folder's contents over the project root (or restore the six source files and rebuild):

```powershell
robocopy "$env:TEMP\opencode\digivoxel-backup-20261215-131943-pre-hero-nav" "C:\Users\Mengarthi Udaycharan\Downloads\digivoxel-website\digivoxel-website" /E /XD node_modules .git
node scripts/build.js
```

Nothing was deployed to production.
