# Technical audit - DigiVoxel website

**Date:** 14 December 2026
**Scope:** `C:\Users\Mengarthi Udaycharan\Downloads\digivoxel-website\digivoxel-website`
**Evidence:** actual build, automated tests and Chrome runs recorded in `docs/QA_REPORT.md` and the machine-readable logs in this directory.

## Baseline note

The supplied working tree was an **earlier DigiVoxel revision** (a static generator in `tools/` plus a generated `site/`), not the "Revision 3 Integrations" tree described in §2 of the master specification. The Revision 3 source/ZIP was not present in the repository; only `DigiVoxel_Revision3_Validation_Report.md` exists elsewhere in Downloads, and a report is evidence of prior work, not the code. Every finding below was therefore re-checked against the supplied tree. Where a defect came from the superseded generator, the old path is quoted for traceability and the replacement source is named.

There is no Git repository in the working tree. A full local backup was made before any edits at
`C:\Users\Mengarthi Udaycharan\AppData\Local\Temp\opencode\digivoxel-backup-20261214-160224`.

## Summary

| Severity | Found | Fixed locally | Needs management/company input |
|---|---|---|---|
| P0 | 11 | 11 | 4 partial dependencies |
| P1 | 9 | 9 | 3 partial dependencies |
| P2 | 6 | 5 | 2 |

"Fixed locally" means the source was changed and re-tested. It does not mean production-ready: real hosting, mail delivery, vendor accounts and legal approval are separate gates.

## P0 - broken, unsafe or blocking

### A01 - Hero case teaser still occupied the first screen

- **Evidence:** original generator `tools/build-pages.js:57-64` rendered `a.recent-case` in the hero; CSS `.recent-case` at original `style.css:144-150`.
- **Root cause:** the senior's removal request had not been applied to this revision.
- **Impact:** wrong first-screen priority, unapproved work claim, conversion noise.
- **Fix:** removed from `src/pages/home.js`; the original vertical hero navigation and logo composition are preserved. Hero space now holds the H1, a short service line and one primary CTA.
- **Status:** fixed. Acceptance: home renders with no `recent-case`; Chrome matrix passes.

### A02 - Two competing Process sections

- **Evidence:** original `tools/build-pages.js:108-123` ("Our Process", video) and `:175-195` ("Process", four steps).
- **Root cause:** iterative additions without consolidation.
- **Impact:** duplicated content, confusing navigation, wasted scroll.
- **Fix:** the video Process block was removed. One Process section remains at `#process` with Discover → Strategize → Execute → Optimize and a CTA (`src/pages/home.js`).
- **Status:** fixed.

### A03 - Unverified statistics and contradictory experience claims published as fact

- **Evidence:** original `tools/build-pages.js:31-36` (`50+ Brands`, `220+ Successful Projects`, `500M+ Impressions Delivered`, `10+ Years of Experience` while the same line said "since 2019"); about page `:379`; FAQ `:40-41`.
- **Root cause:** marketing copy was treated as verified data.
- **Impact:** reputational and legal risk; violates the no-fabrication requirement.
- **Fix:** first removed from home and about, then - on 15 Dec 2026 - management explicitly requested the original "Our Clients" component back, including its statistic cards. The cards and figures are restored locally, but every number (`50+`, `220+`, `500M+`, `10+ years` alongside "since 2019") remains unverified and must be approved or removed before production. FAQ and footer copy stay neutral ("India", no "since 2019"). The photo tunnel is preserved.
- **Status:** fixed locally. If the company can substantiate any figure, it can be restored after approval (see `HUMAN_INPUTS.md`).

### A04 - Client names and outcomes in case studies were unverified

- **Evidence:** original `tools/cases.json:6,18,30,42` (`Client: Lumina Legal`, `FitFuel Nutrition`, `Verge Consulting`, `Harbor Financial Group`) and matching prose.
- **Root cause:** placeholder/unknown provenance presented as paid client work.
- **Fix:** client names and dates were removed; copy now describes the work neutrally; every detail page says "Portfolio piece" and notes that client names and outcomes are published only after approval. Existing URLs are preserved for the pending removal/migration decision.
- **Status:** fixed locally; approval to name clients is pending.

### A05 - Main content invisible when JavaScript fails

- **Evidence:** original `style.css:99-106` applied `opacity:0` to every `[data-reveal]` and hid `.split-line` unconditionally.
- **Root cause:** animation state was the default instead of a progressive enhancement.
- **Impact:** blank headings and cards with JS disabled or a failed module.
- **Fix:** reveal styles are scoped to `html.js`, a 3-second `reveal-fallback` class restores content, and `.no-js` keeps static layouts. Chrome no-JS test passes (`scripts/browser-test.js`).

### A06 - Mobile menu was visually closed but still focusable

- **Evidence:** original `main.js:27-30` only toggled a class and `aria-hidden`; links stayed in the tab order, focus was not moved, trapped or restored, and Escape did nothing.
- **Root cause:** no dialog/popover state model.
- **Fix in `src/client/main.js`:** `inert` when closed, `aria-expanded`/`aria-controls`, focus move + trap, Escape, focus restoration, body scroll lock, dock suppression, close on resize. Real Chrome test passes.

### A06b - Header could hide while keyboard focus was inside it

- **Evidence:** original `main.js:8-25` hid the fixed header on scroll direction with no focus check.
- **Fix:** rAF-throttled update that stays visible while focus is inside and on scroll-up; respects reduced motion in CSS.

### A07 - Failure fallback put form contents into a `mailto:` URL

- **Evidence:** original `main.js:136-138` built `mailto:...?body=` from name, email, link and message.
- **Impact:** personal data in URL, history, referrers and mail client.
- **Fix:** the failing form now keeps the entered text, shows a safe status message and offers the plain public email address; no field values enter any URL.

### A08 - Enquiry endpoint lacked server-side hardening

- **Evidence:** original `site/contact.php:10-22`: `strip_tags` as the only validation, `$FROM` built from `HTTP_HOST` (host-header influence on the `From` header), no origin/content-type/body-size checks, no rate limit, no honeypot cache/version semantics, no lead ID, no cache-control, no idempotency, and only a generic `{"ok":false}`.
- **Fix in `src/server/contact.php`:**
  - POST only, same-origin check, content-type allowlist, 20 KB body limit;
  - scalar-only fields, UTF-8 check, CR/LF stripping, length limits, email/phone/URL/service validation, header-injection rejection;
  - honeypot returns a neutral response **without** a lead ID;
  - file-locked, hashed-IP rate limit (5/hour) with trusted-proxy-only forwarding;
  - opaque `lead_id`, UTF-8 subject encoding, validated Reply-To, fixed sender from server config;
  - JSON or minimal HTML response, `Cache-Control: no-store`, generic errors, no stack traces or POST logging.
- **Remaining dependency:** durable server-side idempotency (no tested shared store), real mail receipt, SMTP/SPF/DKIM/DMARC, and line-level PHP execution are pending. PHP is not installed in this environment, so the endpoint is **blocked**, not passed (`docs/php-offline-tests.json`).

### A09 - Oversized scroll regions and unconstrained mobile transforms

- **Evidence:** original `style.css:206` `.services { height:470vh }`, `:222` `.stack { height:640vh }`, `:528/:530` mobile 380vh/500vh; `scroll-3d.js` stack scale `Math.pow(3.1, t)` unbounded.
- **Impact:** long blank scroll, mobile clipping/black screens, wasted battery.
- **Fix:** 260vh/300vh desktop, readable static lists on phones and reduced motion, scale clamped to 4, tunnel static on phones. Chrome at 375×667 reports a 529 px stack with fully visible words and no horizontal overflow.

### A10 - No consent layer despite planned analytics

- **Evidence:** the supplied tree had no consent code, and `site/privacy/index.html` stated analytics would never be used.
- **Fix:** `src/client/consent-core.js`, `consent-ui.js`, `measurement.js`, `src/components/consent.js`, `src/client/consent.css`, plus `src/config/integrations.json` and 33 offline tests. Basic Consent Mode, ads always denied, 180-day preference, separate replay permission, withdrawal cleanup and reload, cross-tab/bfcache re-check, no pre-consent loader. Normal build stays inactive.

## P1 - SEO, UX, performance, architecture

### A11 - SEO foundation missing

- **Evidence:** `tools/partials.js:36-52` head had no canonical, `og:url`, `og:site_name`, Twitter title/description/image, JSON-LD, verification hooks; there was no sitemap, robots file or service-detail architecture.
- **Fix:** `src/components/layout.js` generates self-referencing absolute canonicals, OG/Twitter metadata, optional verification tags and JSON-LD. `scripts/build.js` generates `sitemap.xml` and `robots.txt`. Eight service detail pages plus a hub were added from `src/content/services.js`, with Service and Breadcrumb schema. The 404 is `noindex` and excluded.
- **Status:** fixed locally. Search Console ownership and production origin confirmation remain external.

### A12 - Contrast failure on orange surfaces

- **Evidence:** original `style.css` `.btn`, `.badge`, `.case-item .img::after` used `#fff` on `#fb4930` = **3.44:1**, below WCAG AA for small text.
- **Fix:** black text on the brand orange = **6.10:1**; the orange-on-black accent remains 6.10:1.

### A13 - No shared contact dock

- **Fix:** `src/components/contact.js` renders a compact dock (Discuss project / Call) with safe-area spacing. WhatsApp is hidden while unverified. It hides while the menu or consent dialog is open and the footer reserves space. Chrome checks confirm it is inside the viewport at 320-1920 px.

### A14 - Continuous motion and no reduced-motion fallbacks for scroll showpieces

- **Fix:** static services/stack/tunnel/curved-menu fallbacks, a one-frame blob render, no slider autoplay, scoped CSS transition removal. Chrome emulation verifies all four showpieces stay static.

### A15 - Hero LCP asset was a 350 KB JPEG

- **Measured fix:** `hero.jpg` 350,758 bytes → `hero.webp` 30,522 bytes and `hero-sm.webp` 11,810 bytes (Pillow, quality 80/78), with the original kept as fallback. No Lighthouse or field data was available, so no score claim is made.

### A16 - Repeated hardcoded values across templates

- **Fix:** `src/config/business.json` and `integrations.json` are the single source; `src/lib/integrations.js` validates and normalises them and rejects placeholders, bad IDs, unsafe URLs and incomplete release gates.

### A17 - No package scripts, tests or handover docs

- **Fix:** `package.json` scripts, five test/audit scripts, this documentation set, `README.md` and `INTEGRATION_SETUP.md`.

### A18 - Off-screen videos preloaded/autoplayed

- **Fix:** `preload="none"`, posters, and IntersectionObserver play/pause.

### A19 - Flipbook only operable by pointer drag

- **Fix:** Arrow/Home/End keyboard support in `src/client/effects/drag-3d.js`; verified in Chrome.

### A20 - Footer ring kept moving while a link had keyboard focus

- **Fix:** rotation holds on focus as well as hover.

## P2 - polish, research and future work

| ID | Finding | Status |
|---|---|---|
| A21 | Decorative vertical micro-labels were announced by screen readers | Fixed with `aria-hidden` on decorative groups and labels |
| A22 | No skip link or explicit main landmark | Fixed (`Skip to content`, `<main id="main">`) |
| A23 | Social profiles are unknown | Preserved as empty/hidden; official URLs required |
| A24 | Keyword/competitor research is preliminary only | Backlog in `keyword-map.csv` / `competitor-gap.md`; external data not verified |
| A25 | No real-device Safari/iOS, screen reader or Lighthouse run | Pending; see `QA_REPORT.md` |
| A26 | CRM, WhatsApp, GBP, tracking accounts not available | Adapter and UI prepared/disabled; see `HUMAN_INPUTS.md` |

## Not claimed

- No WCAG 2.2 AA conformance claim: automated Chrome checks and manual keyboard checks were run, but no screen-reader or expert audit.
- No Core Web Vitals field result: only asset-size changes and local rendering.
- No mail delivery: PHP could not be executed here, and `mail()` acceptance would still not prove inbox receipt.
- No ranking, rich-result, analytics or privacy-compliance guarantee.
