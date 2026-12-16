# QA report - DigiVoxel website

**Date:** 14 December 2026 (latest run: 15 December 2026 - hero/navigation refinement and approved footer)
**Repository:** `C:\Users\Mengarthi Udaycharan\Downloads\digivoxel-website\digivoxel-website`
**Nature of run:** local engineering verification only. No production deploy, no live vendor, no real email.

## Environment

| Component | Version / status |
|---|---|
| OS | Windows (win32), PowerShell |
| Node.js | v24.11.1 |
| npm | 11.6.2 |
| Python | 3.11.9 (Pillow 13 available; BeautifulSoup not installed) |
| PHP | **not installed** - endpoint tests blocked |
| Chrome | 159.0.8154.58 (headless, DevTools Protocol) |
| Git | no repository in the working tree; full backup made before edits |

## Results

| Area | Status | Evidence / reason |
|---|---|---|
| Normal build | **PASS** | 19 pages (18 indexable + 404), sitemap and robots regenerated; `docs/build-summary.json` |
| Build determinism | **PASS** | Two consecutive builds byte-identical; `docs/test-static.json` |
| Static SEO/link/security audit | **PASS** | 19 pages, 588 internal links, 405 local assets, 37 fragment links, 54 external links (all `rel="noopener"`), 0 errors; every image has alt + width/height; titles ≥30 chars; `docs/static-audit.json` |
| Sitemap/robots | **PASS** | 18 canonical URLs, no 404, matches canonical origin; audit |
| Config empty / mock isolation | **PASS** | Normal build inactive with mock IDs; fully gated release activates; missing gates fail; `docs/test-static.json` |
| Release guard | **PASS** | `npm run build:release` with current config: inactive; unverified WhatsApp blocks release |
| Consent / event logic | **PASS (offline)** | 33/33; `docs/integration-tests.json` |
| Consent UI / network (real Chrome) | **PASS (inactive build)** | Dialog accessible, choice stored as booleans, zero vendor scripts, zero external requests across 11 viewports; `docs/browser-audit.json` |
| Analytics dedup/PII | **PASS (contract) / PENDING (vendor)** | Allowlist, privileged events, no IDs in preference or payloads tested offline; real GA4 DebugView requires approved credentials |
| Responsive layout | **PASS (Chrome)** | 320×568 … 1920×1080: no horizontal overflow, one H1, no console errors, no broken images; full-page screenshots |
| Mobile menu / keyboard | **PASS (Chrome)** | Open, focus trap, Escape close, focus restoration verified |
| Footer (shared) | **PASS (Chrome)** | Standalone 360px white masked DIGIVOXEL mark, Hyderabad Google Maps link (`noopener noreferrer`), verified LinkedIn + Facebook, four 46px social slots with pure-white icons, IST clock on Asia/Kolkata, split legal bottom with animated underlines, service hub still links all seven service pages, no floating CTA, no overflow at 390px |
| Mobile responsive audit | **PASS (Chrome emulation)** | 19 routes × 320/390/768: no document overflow and no clipped text; hero labels no longer collide with copy; Our Clients heading/column adapted; FAQ artwork no longer clipped; 320px contact form no longer overflows; Our Clients tunnel verified across three scroll states |
| Mobile Videos gallery | **PASS (Chrome emulation)** | At 320/360/375/390/412/430 all eight existing capsule panels fit inside 22px margins with equal widths/heights and 4px gaps; no clipping; section height matches the static fallback exactly (no layout shift); heading aligned to the gallery edge |
| Our Process introduction (`#how-it-works`) | **PASS (Chrome emulation)** | Original backup markup restored between Welcome and Services; robot video plays (poster 504×504, pattern and four corner dots present); stacked at 320/375/430, two columns at 768/820/1032/1194 with no overlap, and the original 521px + 1fr desktop grid at 1366/1920; no horizontal overflow at any tested width |
| Desktop hero navigation type | **PASS (Chrome emulation)** | `clamp(20px, 2.4vw, 34px)` with 1.22 line height, weight 600, white, right-aligned and transparent: 30.72px at 1280, 32.78px at 1366, 34px at 1440/1536/1920; no overlap with the copy; single 8×8px 1px top-left stroke on hover/focus with no label movement |
| Services hub + 8 detail pages | **PASS (Chrome)** | Hub: 1 H1, 2 groups, 8 unique cards to existing URLs, no numbering / repeated labels / empty tile / duplicated process block. Every detail page at 360px: 1 H1, breadcrumb, 3-4 example items, who-it's-for, 5 deliverables, 4 process stages, 4-5 FAQ accordions, related services, both CTAs to `?service=<slug>#contact`, no overflow. Contact preselects the service; direct contact visits keep the default |
| Services overview V6 | **PASS (Chrome)** | At 360/390/768/1440: 9/9 approved WebP images load, 8 unique real service links, CTA `/#contact`, 1 H1, 0 horizontal overflow, no console errors; group counts 3 + 5 with 2 featured cards; reduced motion sets transitions to 0s |
| Reduced motion | **PASS (Chrome)** | Services/stack/testimonials/curved menu stay static |
| No-JS | **PASS (Chrome)** | Content visible, FAQ present, navigation usable |
| Mobile 375×667 static layout | **PASS** | Stack 529 px, words fully visible, no clipping; stack/cylinder static |
| Service/work/legal/404 pages | **PASS (Chrome)** | One H1, no console errors, canonical present |
| Flipbook keyboard | **PASS (Chrome)** | Arrow key turns a page |
| Contact form client UX | **PASS (Chrome)** | Associated field errors, `aria-invalid`, status announcement, no request on invalid submit |
| PHP endpoint / server validation / rate limit / mail | **BLOCKED** | PHP CLI absent. `docs/php-offline-tests.json` records the blocker and exact reproduce command. No server test is claimed as passed. |
| CRM adapter | **NOT IMPLEMENTED (by design)** | Disabled; build rejects `crm.enabled=true` |
| Real-device Safari/iOS/Firefox | **NOT RUN** | No device/browser available in this environment |
| Screen-reader audit | **NOT RUN** | Manual keyboard checks only; no full WCAG claim |
| Lighthouse / field Core Web Vitals | **NOT RUN** | Lighthouse not installed; no field data. Only measured asset-size changes below. |
| Redirects / Apache / HTTPS/www / real 404 status | **NOT RUN** | Local preview is a Node static server, not Apache. `.htaccess` staging tests required. |
| Live tracking (GTM/GA4/Clarity) | **NOT RUN** | No company-owned accounts/IDs. Nothing was activated. |

## Test totals (current run)

```text
Offline integration tests   33/33 passed
Build/static tests           8/8 passed
Browser checks (Chrome)     63/63 passed
PHP endpoint tests          blocked (PHP not installed)
Static audit                PASS - 0 errors
Sitemap                     18 URLs
Pages generated             19 (18 indexable + noindex 404)
```

## Commands

```sh
node scripts/build.js
npm test
npm run audit
npm run test:php
node scripts/browser-test.js
```

`npm run dev` serves `site/` at http://localhost:3000 for preview only (it does not execute PHP).

## Performance observations (measured, not field data)

- Hero LCP texture: `hero.jpg` 350,758 bytes → `hero.webp` 30,522 bytes (91% smaller) and `hero-sm.webp` 11,810 bytes for ≤809 px, generated with Pillow at quality 80/78; the original is retained as fallback.
- 51 additional WebP derivatives (cases, FAQ art, generations, process, welcome, blob texture) with capped dimensions: 5.87 MB of originals → 3.13 MB served candidates (47% smaller). Originals remain as `<picture>` fallbacks; 9 WebP files are still over 100 kB (high-detail artwork and the responsive brand logo).
- **Production PageSpeed baseline (external, 14 Dec 2026):** mobile Lighthouse 83 performance / 90 accessibility / 100 SEO, lab LCP 3.4 s, CLS 0; desktop 88 / 91 / 100, lab LCP 1.0 s, CLS 0. No field data was available. These are for the live production site, not this local build.
- Fonts are local WOFF2; only two faces are preloaded.
- Videos use `preload="none"`, posters and IntersectionObserver play/pause.
- Footer: no third-party social SDK, feed or Maps script; icons are inline SVG from the existing sprite and the IST clock updates once per minute instead of every 15 seconds. The footer wordmark reuses the already-loaded wordmark WebP as a mask. Header/hero/footer diagnostics (headless Chrome, software rendering, two runs): 30 requests before and after, CLS 0, no scroll frame over 25ms.
- CSS/JS URLs carry content-hash query versions.
- **No local Lighthouse score and no Core Web Vitals field values exist for this build.** The production lab baseline above is recorded separately. Targets remain LCP ≤2.5 s, INP ≤200 ms, CLS ≤0.1 at the 75th percentile.

## Screenshots

In `docs/screenshots/`:

- `home-new-375x667.png`, `home-new-1440x900.png` - viewport captures after reconciliation
- `home-375x667-full.png`, `home-768x1024-full.png`, `home-1440x900-full.png` - full-page captures from the Chrome test run
- `hero-320x568.png`, `hero-375x667.png`, `hero-390x844.png`, `hero-430x932.png`, `hero-768x1024.png`, `hero-1024x768.png`, `hero-1280x720.png`, `hero-1366x768.png`, `hero-1440x900.png`, `hero-1920x1080.png` - final landing screen at every required viewport
- `hero-before-after-1440.png` - gradient 90% wordmark vs white 74% wordmark
- `services-1440x900.png`, `service-detail-1440x900.png`, `service-detail-375x667.png`, `cases-1440x900.png`, `notfound-1440x900.png`

Emulation is not a substitute for a real device, and screenshots are not proof of interaction behaviour - the Chrome checks in `docs/browser-audit.json` cover interactions.

## How to reproduce the blocked work

```sh
# PHP endpoint (Linux/WSL recommended for the mail stub)
php -l src/server/contact.php
node scripts/test-php.js

# Real device / Safari, screen reader, Lighthouse and Apache staging remain
# manual or external and need the approvals listed in docs/HUMAN_INPUTS.md.
```

## Limitations

Automated browser checks cannot prove WCAG conformance, real-device iOS behaviour, vendor network payloads, consent compliance, mail delivery, search performance or production redirects. Those remain explicitly pending.
