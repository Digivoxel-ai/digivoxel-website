# Visual regression report - Services, Growth & Videos

**Date:** 14 December 2026
**Nature:** visual regression correction, not a redesign. The original source backup (`%TEMP%\opencode\digivoxel-backup-20261214-160224`) and the production site are the reference; the current local build was the subject.
**Testing:** real Chrome via `scripts/browser-test.js` (53 checks), plus before/after section captures in `docs/screenshots/`.

> The reference screenshots mentioned in the brief were not actually attached in this session. The fixes were checked against the original CSS/JS in the backup and the explicit numeric requirements, not against a pixel image.

## 1. Root-cause analysis

| Regression | Root cause | Evidence |
|---|---|---|
| "What Drives Growth" / "Videos" look larger and are not uppercase | The SEO work changed `smallHeading()` from `h4` to `h3` (`src/components/decor.js`), but the original rules in `src/styles/style.css` targeted `.small-heading h4` only. The `h-md` class then won: 40px, weight 500, no `text-transform`. | Computed before: `H3 40px/500/none/-0.5px`. Original CSS: `22px/600/uppercase/24px/-0.3px`. |
| Growth section starts with no readable word | `initStack()` normalised progress as `p / 0.92 * N - 1`, which begins at `-1`, so word 0 started already faded out. | Measured at section start: word 0 opacity **0.13** (later 0.21). |
| Growth words clipped / overlapping | Two defects: (a) the scale was unbounded (`3.1^t`, clamped only at 4), producing 5,709-6,552px-wide outgoing words; (b) the implicit grid track of `.stack-words` was **1,637.91px** in a **1,425px** viewport and `justify-content` defaulted to `start`, shifting every word right. | Active word at p=0.35 was **2,255px wide** (`-309..1946`); word 0 `offsetLeft` was 105 before the fix, -1 after. |
| Services lost its original composition | The SEO round replaced the original pricing anchor with a `div`, `aria-hidden` spans and a new "Explore all services" button. The cylinder geometry was still tied to the old span markup. | `src/pages/home.js`, `.services-link` in `style.css`. |
| Videos section has a large empty area | Fixed `height: 1100px` around a ~360px media ring, plus the heading regression. | Measured section height 1,100px at 1440x900. |
| Contact dock floats over creative sections | Suppression observed only `#hero`. | `src/client/main.js`. |

## 2. Typography: original vs current

| Element | Original (source backup) | Before this fix | After |
|---|---|---|---|
| WHAT DRIVES GROWTH | Mozilla Text, 22px/24px, 600, -0.3px, uppercase | H3, 40px/40px, 500, -0.5px, none | H3, **22px/24px, 600, -0.3px, uppercase** |
| VIDEOS | same label role | H3, 40px/40px, 500, none | H3, **22px/24px, 600, uppercase** |
| IMAGES / CASES labels | same label role | 40px, 500, none | 22px, 600, uppercase |
| SERVICES heading | H2, 86px/80px, 500, -3px, `--orange`, centered | unchanged | unchanged (verified) |
| Flipbook / FAQ / contact / footer headings | their own roles | unchanged | unchanged |

The semantic level stays `h2`/`h3`/`h4` as appropriate; the visual role is now applied by `.small-heading > :is(h2,h3,h4)` instead of by tag name.

## 3. Modified files and reasons

| File | Reason |
|---|---|
| `src/styles/style.css` | Restored the label typography selector; centred the oversized growth grid track; reduced the Videos height; replaced the Explore button style with the Request Pricing action; removed duplicated cylinder-span rules; added tablet scroll heights. |
| `src/client/effects/scroll-3d.js` | Growth: focus-based progress, readable opacity curve, measured per-word fit, delayed artistic overscale, resize/font re-measure. Services: hold the drum while a link has keyboard focus. |
| `src/pages/home.js` | Services markup: semantic `nav` with eight crawlable service anchors, separate `Request pricing` link, no "Explore all services" button, no `aria-hidden` on service names. |
| `src/client/main.js` | Contact dock is suppressed across immersive animated sections (hero, services, stack, videos, capabilities), not just the hero. |
| `scripts/browser-test.js` | Added section-label, growth-readability, services and videos assertions plus ten viewport hero captures. |

## 4. Implemented fixes

- **Typography:** one rule for every small section label; no new fonts or decorative styling.
- **Growth:** `target = p * (N - 1)` (first phrase at p=0, last at p=1); opacity `(1 + t·1.15)^1.3` upcoming / `(1 − t·1.35)^1.3` passed; per-word `fit = availableWidth / measuredWidth`; zoom starts only after `t > 0.34`; scale capped at 2.4; grid track centred; measurements cached and refreshed on resize and `fonts.ready`; rAF loop pauses offscreen.
- **Services:** original centered orange H2, gradient background, 3D cylinder and pricing cursor retained; eight anchors to the dedicated service pages; a separate `Request pricing` → `#contact` action; static wrapped list on mobile and reduced motion (same links, no duplicate navigation). The desktop custom cursor stays disabled on touch.
- **Videos:** orange full-bleed section, white uppercase label, media ring visible in the first viewport; height `clamp(620px, 78vh, 820px)` desktop, `clamp(520px, 72vh, 640px)` mobile; videos still `preload="none"` and played only in view.
- **Dock:** hidden while any immersive animated section is in view, shown elsewhere and on service pages.

## 5. Screenshots

Before/after pairs in `docs/screenshots/` (1440x900 and 375x667, several progress points per section):
`before-services-*`, `final-services-*` · `before-stack-*`, `final-stack-*` · `before-videos-*`, `final-videos-*` · `final375-*`.
The hero captures at every required viewport are `hero-{320x568,375x667,390x844,430x932,768x1024,1024x768,1280x720,1366x768,1440x900,1920x1080}.png`.

## 6. Animation verification (actual browser)

| Check | Result |
|---|---|
| Growth p=0 | `Clarity in Positioning` at opacity **1.00**, width 1,340px, inside 0..1,425 |
| Growth p=0.25 / 0.5 / 0.75 / 1 | `Performance Marketing` 0.59 · `Growth Systems` 0.33 · `Content Marketing` 0.64 · `Analytics & Reporting` **1.00** |
| More than one phrase above 0.8 opacity | Never (asserted over five samples) |
| Readable phrase clipped | Never; outgoing decorative words may exceed the viewport only after opacity falls below 0.5 |
| Horizontal page overflow | 0 at every sample and viewport |
| Services cylinder | initialised, **8 anchors**, 8 transformed, links to `/services/…`, pricing cursor on the separate action |
| Videos | height **702px** at 1440x900, media **203..691**, 8 previews, heading 22px uppercase |
| Dock | `display:none` over services/videos/growth; visible on service pages |
| Reduced motion | static services/growth, no magnetic CTA, no 3D init |
| Mobile 320-768 | static growth list (all phrases readable, max width 308px at 375), services wrapped list, no overflow |

## 7. Technical SEO regression results

```text
npm test                 33/33 integration + 8/8 build/static
npm run audit            PASS - 19 pages, 821 internal links, 785 local assets,
                         27 fragment links, 0 external links, 0 errors
```

Service URLs are unchanged and still in the sitemap; canonicals, structured data, metadata, consent and analytics architecture were not modified. The eight service anchors are real HTML links, so crawlability improved (814 → 821 internal links).

## 8. Performance findings

- Only `transform` and `opacity` are animated; text/viewport measurements are cached and refreshed on resize or font load.
- The animation loops pause when the section is off screen; no new dependency or framework was added.
- Production PageSpeed baseline (external, 14 Dec 2026): mobile 83/90/100 with lab LCP 3.4 s, desktop 88/91/100 with 1.0 s; **no field data**. This is the live site, not a measurement of this local build - local Lighthouse has not been run.

## 9. Remaining blockers

- Real Safari/iOS, screen-reader and local Lighthouse runs are still pending.
- The reference screenshots were not supplied in-session; the numeric requirements were matched.
- `.htaccess` host redirects still need Apache staging verification.
- The case-study removal scope is still a management decision (`docs/CASE_STUDY_MIGRATION_PLAN.md`).
- Search Console/indexing and real analytics remain external.

---

# Round 2 - Capabilities ("What we do" / original "Our Clients"), Growth and Videos

**Reference:** the untouched backup served on `localhost:3001` and the production audit; current build on `localhost:3000`. Section captures at matching progress: `docs/screenshots/orig-clients-*`, `cur-clients-*`, `fixed-clients-*`, `compare-clients-*.png`.

## Root causes

| Regression | Cause | Evidence |
|---|---|---|
| Section labels "What Drives Growth", "Videos", "Images", "Cases" rendered 40px/500/no uppercase | The SEO round changed the semantic element from `h4` to `h3`; the original rules targeted `.small-heading h4` only, so `.h-md` won | Computed: `H3 40px/500/none`. Original CSS: `22px/600/uppercase/24px/-0.3px` |
| Growth: no readable phrase at the start, then 2,255px-wide active text | Progress began at `-1`; scale was unbounded; the oversized grid track (1,637px) was left-anchored in a 1,425px viewport | Before: first word 0.13 opacity; "Performance Marketing" 2,255px (`-309..1946`) |
| Services lost its original composition | The SEO round replaced the pricing anchor with a `div` of `aria-hidden` spans plus an "Explore all services" button | `src/pages/home.js` before this round |
| Videos left a large empty area | Fixed 1,100px section around a ~360px media ring | Measured 1,100px at 1440x900 |
| Dock floated over immersive sections | Suppression observed only `#hero` | `src/client/main.js` |
| Mobile animations disabled | `main.js` skipped cylinder/stack/tunnel on phones | Static lists at 375px |
| Restored card rules only worked under reduced motion | An earlier CSS de-duplication left the final `@media (prefers-reduced-motion)` block unclosed, swallowing everything appended after it | Card background stayed `rgba(0,0,0,.55)` at normal motion |

## Typography: original vs before vs after

| Element | Original | Before | After |
|---|---|---|---|
| WHAT DRIVES GROWTH | Mozilla Text, 22px/24px, 600, -0.3px, uppercase | H3, 40px/40px, 500, -0.5px, none | H3, **22px/24px, 600, -0.3px, uppercase** |
| VIDEOS | same label role | H3, 40px, 500, none | H3, **22px/24px, 600, uppercase** |
| SERVICES | H2, 86px/80px, 500, orange, centered | unchanged | unchanged (verified) |
| Capability name | 32px/34px display | 22px with dark panel | **32px/34px, 700, transparent card** |

## Modified files

| File | Reason |
|---|---|
| `src/styles/style.css` | Label selector restored; growth track centred; video heights; services pricing styles; tablet heights; capability card restoration; closed the stray media block |
| `src/client/effects/scroll-3d.js` | Growth progress/opacity/fit/overscale and re-measurement; cylinder focus hold |
| `src/client/main.js` | Animations enabled on phones (reduced motion excluded); tunnel observed via the visible section; dock suppressed across immersive sections |
| `src/pages/home.js` | Services nav with eight real service links and a separate Request Pricing action; Explore button removed |

## Verification

```text
npm test                     33/33 integration + 8/8 build/static
npm run audit                PASS - 19 pages, 821 internal links, 785 local assets, 0 errors
node scripts/browser-test.js 60/60 Chrome checks
```

- Growth desktop: `p=0 Clarity in Positioning @1.00 · p=.25 Performance Marketing @.59 · p=.5 Growth Systems @.33 · p=.75 Content Marketing @.64 · p=1 Analytics & Reporting @1.00`; never more than one phrase above 0.8; the readable phrase always fits.
- Growth mobile (375): four progress samples readable and inside 375px.
- Services: 8 crawlable links, 8 transformed, pricing → `#contact`, dock suppressed; tablet/mobile initialise with no overflow and every service name ≤ viewport.
- Videos: 702px at 1440x900, media 203..691 in view, 8 previews, dock suppressed.
- Capabilities: transparent card, 32px/700 name, 22 tunnel images; the tunnel initialises on mobile.
- Reduced motion: all three sections stay static.

## Remaining blockers

- Real Safari/iOS, screen reader and local Lighthouse runs remain pending.
- The tunnel is heavier on phones now that it is re-enabled; it pauses off screen but has not been profiled on a low-end device.
- The original stat cards were not restored because the numbers were unverified; the heading is "What we do." not "Our Clients." _Superseded by Round 3 below: management explicitly requested the original component and its statistics._
- Production deployment, Search Console verification and PageSpeed re-run remain external.

---

# Round 3 - Exact restoration of Our Clients, Services and the Request Pricing cursor

**Date:** 15 December 2026
**Reference:** the untouched backup served on `localhost:3001` and the current build on `localhost:3000`, captured at identical viewports and scroll progress. The comparison screenshots mentioned in the brief were not present in-session; the original source/backup was used instead, which is the stronger reference.
**Backup taken before this work:** `%TEMP%\opencode\digivoxel-backup-20261215-111602-pre-restore` (379 files).

## Root causes

The SEO remediation replaced two original components with reinterpretations, and the earlier Round 2 fix only partly recovered them:

1. **Our Clients** - the original `#testimonials` section (huge "Our Clients." heading, photo tunnel, four statistic cards) had been rewritten as a "What we do" service list with new card panels. The heading and statistics were never restored, and the card styling was a new interpretation rather than the original.
2. **Services** - the original whole-section `<a class="sticky" href="#contact" data-cursor="pricing">` around seven short service labels had been replaced by a `div` with `aria-hidden` spans plus an "Explore all services" button and, later, a static "Request pricing" text link. Section height was reduced from 470vh to 260vh.
3. **Request Pricing cursor** - because the pricing anchor was removed, the original 100px orange circle with white REQUEST PRICING text no longer appeared. Its text colour had also been changed for contrast.

## Original files identified

| File | Role |
|---|---|
| `tools/build-pages.js` (backup) | Original Services markup, seven service labels, `STATS` and testimonials markup |
| `site/assets/css/style.css` (backup) | Original `.services`, `.cylinder-inner`, `.testimonials`, `.t-card`, `.c-circle` rules and media queries |
| `site/assets/js/effects/scroll-3d.js` (backup) | `initCylinder()` and `initTunnel()` - the animation logic itself had not changed |
| `site/assets/js/cursor.js` (backup) | Custom cursor creation and `data-cursor` variant mapping - unchanged |

## Exact files restored / modified

| File | Change |
|---|---|
| `src/pages/home.js` | Original Services block restored: one `<a class="sticky" href="#contact" data-cursor="pricing" aria-label="Services — request pricing">`, `h2`, `div.cylinder[data-cylinder]`, `cylinder-inner` with the seven original labels (`Brand Strategy, Visual Identity, Digital Marketing, Performance Ads, Social Media, SEO & Growth, Media Planning`). Original `#testimonials` block restored with `Our Clients.` heading, four `t-card` statistics (inline 32px names), original descriptions and tunnel images. |
| `src/styles/style.css` | Services height back to 470vh desktop / 380vh mobile; `.services a.sticky`, `.cylinder-inner span` plus its media rules restored; `.t-list` gap 260px and original `.t-card` rules restored (no panel, no padding, no new name size); `.c-circle` white text and `.c-eye` white stroke restored; static fallback rules retained for reduced motion. |
| `src/client/effects/scroll-3d.js` | The keyboard "hold" addition was removed so `initCylinder()` matches the original; the independently verified growth-animation fixes remain. |
| `scripts/browser-test.js` | Assertions rewritten for the original components: "Our Clients." heading, four stats, transparent cards, 22 tunnel images; seven original labels, 470vh cylinder, pricing cursor text/colour and disappearance on exit. |
| Docs | `VISUAL_REGRESSION_REPORT.md`, `CHANGELOG.md`, `TECHNICAL_AUDIT.md`, `SEO_PAGE_REPORT.md`, `HUMAN_INPUTS.md`. |

## Animation dependencies recovered

`data-cylinder` on the original spans, `data-tunnel` on `.tunnel`, `data-cursor="pricing"` on the sticky pricing anchor, `.cylinder-inner span` styling, `.tunnel-world img`, and the unchanged `initCylinder`/`initTunnel` functions. No replacement animation was written.

## Cursor verification (real Chrome)

- Hovering the Services section creates `.custom-cursor.is-on` containing `REQUEST PRICING`, with `.c-circle` background `rgb(250, 73, 48)` and white text.
- Moving away removes `is-on` (no leakage into other sections).
- The cursor element has `pointer-events: none`, so it cannot block the pricing click or the cylinder.
- Clicking the section navigates to `#contact` (the original pricing destination).
- On touch devices `cursor.js` exits on coarse pointers and the CSS hides the cursor; the section still taps through to the enquiry form.
- Keyboard users focus the sticky anchor and press Enter - no cursor required.

## Screenshots and measurements

- Our Clients: `origsvc-clients-*` (original) vs `restored-clients-*` (now) at 5%, 40% and 80% progress; composite `compare-clients-orig-restored.png`.
- Services: `origsvc-services-*` vs `restored-services-*`; composite `compare-services-orig-restored.png`.
- Section height parity at 1440x900: **1,922.48px original and 1,922.48px restored** for Our Clients.
- Mobile captures at 375x667 for both components.

## Test results

```text
npm test                     33/33 integration + 8/8 build/static
npm run audit                PASS - 19 pages, 805 internal links, 785 local assets, 0 errors
node scripts/browser-test.js 60/60 Chrome checks
```

- Responsive matrix 320-1920 with no horizontal overflow and no console errors.
- Mobile animations initialise (cylinder, growth, tunnel) with no overflow; reduced motion keeps the static presentation.
- All eight service pages remain reachable through the footer services list and the `/services/` hub, and all return valid internal links.

## Remaining differences and blockers

- **Statistics are unverified.** `50+ Brands`, `220+ Successful Projects`, `500M+ Impressions Delivered` and `10+ Years of Experience` (contradicted by "since 2019") are restored from the original at management's request. They must be verified or removed before production - recorded in `HUMAN_INPUTS.md`.
- Tunnel images now carry intrinsic dimensions and lazy loading (accessibility/performance improvement) rather than byte-identical attributes.
- The `is-static` fallback remains for reduced-motion and no-JS users, which the original did not have.
- The backup is the source reference; the live production site may have drifted.
- Real Safari/iOS, screen-reader and local Lighthouse verification remain pending.
- No production deployment was made.
