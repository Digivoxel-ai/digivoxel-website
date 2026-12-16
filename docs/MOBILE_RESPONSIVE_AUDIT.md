# Mobile responsive audit and refinement

**Date:** 15 December 2026
**Scope:** responsive presentation only - sizing, spacing, alignment and mobile layout. No copy, content, artwork, brand colour, font family, desktop layout or SEO structure was changed.

## Limitations

- No reference mobile screenshots were supplied in this session, so "correct" was judged against the existing creative direction, measured geometry and the written requirements.
- Testing used Chrome DevTools emulation (mobile flag, DPR 1). Real iOS Safari, Android Chrome, address-bar resize and soft-keyboard behaviour could not be executed here.
- Heavy 3D sections were inspected at multiple scroll states through computed transforms/opacities and screenshots, not on a physical device.

## Audit method

- Started the local site (`http://localhost:3000`) and drove it through real headless Chrome over the DevTools Protocol.
- Inspected the homepage top-to-bottom at 320×568, 360×640, 375×667, 390×844, 393×852, 412×915, 430×932, 768×1024 and 844×390 landscape.
- Swept **all 19 routes** (18 sitemap pages + 404) at 320, 390 and 768, checking document overflow and clipped text in `h1-h4, p, li, summary, label, input, textarea, select, button, a`.
- Captured full-page before/after screenshots at 390 and 768 and section-level screenshots for the problem areas.
- Recorded a text-only content manifest of every page before and after (all tags/attributes stripped) and compared the sitemap.

## Identified issues and root causes

| Area | Issue | Root cause |
|---|---|---|
| Hero | Decorative vertical labels sat directly on top of the copy at the 20px mobile inset; the hero's scroll width exceeded the viewport by 5-6px | Grid lines reuse the same 3% outer margin as desktop, and their labels are placed 8px inside the line - exactly where the content starts on mobile |
| Hero | Eyebrow only 11px | Desktop clamp minimum reused on mobile |
| Our Clients | Heading 51px at 320 but 123px at 768 (16vw with no cap); statistic cards ran edge-to-edge | Desktop `16vw` heading and a full-width `.t-list` with no mobile inset |
| Our Clients | 160px card gaps dominated small screens | One fixed gap for every viewport |
| FAQ (home bento) | 260px artwork inside a 212px content box at 320 - clipped by `overflow:hidden`; cards very tall | Desktop padding (34px) and artwork sizes (180-260px) not reduced |
| FAQ (service pages) | Long questions and the +/− icon shared one line via absolute positioning and a 30px right padding | `summary::after` absolutely positioned over the text |
| Contact | Submit button, status, privacy text and email block were 336px wide inside a 280px column at 320, clipped by the section | `grid-template-columns: 1fr` has an automatic min-content floor; the 20px email address forced a 335.6px track |
| Footer | Approved layout is already responsive | Re-audited; no change required in this task |

## Corrections implemented

All in one scoped `@media (max-width: 809.98px)` block in `src/styles/style.css`:

- **Hero:** decorative vertical labels hidden on phones (the lines remain); eyebrow 12px with 0.08em tracking; headline `clamp(36px, 10.8vw, 46px)`; support text capped at 32ch.
- **Our Clients:** heading `clamp(38px, 14vw, 96px)` with 20px side padding; card column inset 20px; gap `clamp(100px, 34vw, 160px)`; stat names 13px; descriptions 15px/22px.
- **FAQ bento:** section padding 90px; heading margin 40px; card padding 24px; headings 21px/24px; body 15px/22px; artwork 140px (190px for the large card, 120px for the small one).
- **Contact:** `minmax(0, 1fr)` action track, `min-width: 0` on children, `overflow-wrap: anywhere` for the email address, button capped at 100%.
- **Service FAQ accordions:** `summary` becomes a two-column grid (`minmax(0,1fr) 24px`) with the +/− icon as a static, non-shrinking second column.

## What was deliberately not changed

- The Our Clients photo-tunnel animation: verified at p=0/50/100 with 12-18 visible planes, opacity 0.11-0.96 and changing transforms; it runs behind the content (`tunnel z-index 0`, content `z-index 1`), so text is never occluded. No parameter was altered without a verified defect.
- Services rotation, Process robot artwork, portfolio slider, stack, flipbook and all desktop composition.
- Any copy, statistic, FAQ text, legal text, heading or link.

## Final alignment pass (footer, contact, FAQ, header)

A second measured pass at 375×667 corrected the remaining visual inconsistencies:

| Issue | Root cause | Fix |
|---|---|---|
| Social icons sat at the left edge of their buttons | A later `.footer-contact a { justify-content: flex-start }` rule overrode the grid track alignment even though `place-items: center` was set | Re-assert `display: grid; place-items: center; justify-content: center` for `.socials .social`; buttons normalised to 44×44 |
| Footer contact rows had different widths | Rows were independently centred with no shared column | One `min(280px, 100%)` centred group; each row is a `18px + 1fr` grid, so every icon is 16×18 and every text edge is shared (measured x=76) |
| Legal links wrapped with a trailing separator | Flex wrap with three links and three separators | Explicit mobile grid: Terms + separator + Privacy on row 1, Cookie preferences on row 2, final separator `display:none`; 44px targets; underline offset adjusted |
| Email wrapped to two lines with a lone final letter | 20px type with `overflow-wrap: anywhere` | `clamp(15px, 4.4vw, 17px)`, restrained spacing, `break-word`; measured 16.5px on one line at 375 |
| Contact block had large vertical gaps | Desktop action gap and 18px privacy margin | 28px action gap and 12px privacy/closing spacing |
| FAQ artwork sizes ranged from 120×218 to 190×198 | Each card set its own image width with no shared region | One 170×160 centred artwork region per card; images `max-width/max-height: 100%` with `object-fit: contain`; all five cards measure 170×160 |
| Content showed through the fixed mobile header | Fully transparent header | Mobile-only theme-aware 16px contrast fade (`::before`), no blur, no bar, `pointer-events:none` |

Measured after the pass: footer logo 270px centred, description centred, contact rows aligned, social icon boxes exactly 44px with their SVG centres at the button centres (0px deviation), clock group centred, legal rows centred with one separator, copyright centred, email one line, and every FAQ art region 170×160.

Additional screenshots: `polish-before-{footer,contact,faq}-375x667.png` and `polish-after-{footer,contact,faq}-375x667.png`.

## Verification

- Route sweep: **0 overflow / 0 clipped text** across 19 routes × 3 widths (320, 390, 768). Remaining wide elements are intentional 3D/horizontal galleries inside `overflow:hidden` containers (flipbook, case slider) and the off-screen honeypot input.
- Our Clients: `CLIENTS p=0` 16 visible planes, `p=0.5` 18, `p=1` 12; content above the tunnel at every state; cards visible.
- FAQ: collapsed 84px → expanded 168px, answer right edge 355px inside a 375px viewport; no clipping.
- Content preservation: all 19 built HTML pages have identical text after stripping tags; `sitemap.xml` is byte-identical to the pre-change build.
- Desktop regression: every rule added for this task is inside the phone media query, so the 1440/1920 desktop composition is untouched. A computed-style snapshot of 16 key desktop elements (header, hero type/CTA/nav/wordmark, Our Clients heading and list, FAQ card, contact form/actions, footer mark and bottom) is identical between the pre-change build and the final build at 1440×900 (`16 compared, 0 diffs`); the Chrome suite's desktop checks also pass. Screenshot: `desktop-after-mobile-audit-1440x900.png`.
- Build: 19 pages (18 indexable), tracking inactive.
- Browser suite (Chrome): **61/61 passed**.
- `npm test`: 33/33 offline integration + 8/8 build tests.
- `npm run audit`: PASS - 19 pages, 626 internal links, 393 local assets, 27 fragment links, 54 external links, 0 errors.
- CSS: 83,567 → 89,134 bytes (+5,567, +6.7%) across both mobile passes. JavaScript unchanged.
- Homepage height after the first mobile pass (before the final alignment block): 320px -800px, 390px -760px.

## Screenshots (`docs/screenshots/`)

- Full page: `mobile-before-390x844-full.png`, `mobile-after-390x844-full.png`, `mobile-before-768x1024-full.png`, `mobile-after-768x1024-full.png`.
- Our Clients animation: `clients-after-390-p0.png`, `clients-after-390-p50.png`, `clients-after-390-p100.png`.
- FAQ: `faq-collapsed-375.png`, `faq-expanded-375.png`.

## Remaining limitations

- Real-device Safari/iOS, soft-keyboard, safe-area and orientation changes are unverified.
- The longer task brief's "before" reference screenshots of each defect were not supplied; evidence is the measured audit output saved at `%TEMP%\opencode\dv-mobile-audit-before.json` and `%TEMP%\opencode\dv-mobile-audit-after.json`.
- No production Core Web Vitals claim: emulation cannot represent field INP.
- No deployment was made.

## Rollback

Pre-change checkpoint (no Git repository):

`%TEMP%\opencode\digivoxel-backup-20261215-141847-pre-mobile-audit`

```powershell
robocopy "$env:TEMP\opencode\digivoxel-backup-20261215-141847-pre-mobile-audit" "C:\Users\Mengarthi Udaycharan\Downloads\digivoxel-website\digivoxel-website" /E /XD node_modules .git
node scripts/build.js
```
