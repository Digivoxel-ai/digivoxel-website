# Changelog - specification reconciliation

All changes are local. No production deployment, account, DNS, tracking or paid integration was activated. Based on the supplied early DigiVoxel revision (no Git history).

## Added

- `package.json` - build/dev/audit/test/release scripts, zero dependencies.
- `.gitignore` - env files, logs, local manifest.
- `src/config/business.json`, `src/config/integrations.json` - single source of public values with server-only mail block.
- `src/lib/html.js` - HTML/JSON/JSON-LD escaping.
- `src/lib/integrations.js` - ID/URL/approval validation, activation gates, public config projection.
- `src/components/layout.js`, `consent.js`, `contact.js`, `decor.js`, `sprite-paths.js` - shared shell, consent UI, form/dock, decorations, icons.
- `src/pages/home.js`, `services.js`, `company.js`, `work.js`, `legal.js`, `error.js` - route modules.
- `src/content/services.js` - seven service definitions; `src/content/cases.json` - moved and neutralised.
- `src/client/consent-core.js` - pure consent/event logic.
- `src/client/measurement.js` - Basic Consent Mode, guarded GTM loader, event contract, withdrawal.
- `src/client/consent-ui.js` - accessible banner/dialog controller.
- `src/client/consent.css` - consent UI styles.
- `src/server/contact.php` - hardened endpoint; `src/server/.htaccess` - security/MIME/cache config.
- `scripts/build.js`, `serve.js`, `audit-static.js`, `test-integrations.js`, `test-static.js`, `test-php.js`, `browser-test.js`.
- `site/assets/img/hero.webp`, `hero-sm.webp` - measured 30,522/11,810 byte derivatives.
- `README.md`, `INTEGRATION_SETUP.md`.
- `docs/`: `TECHNICAL_AUDIT.md`, `ARCHITECTURE.md`, `keyword-map.csv`, `competitor-gap.md`, `PRIVACY_APPROVAL_DRAFT.md`, `QA_REPORT.md`, `REDIRECT_MAP.csv`, `DEPLOYMENT_ROLLBACK.md`, `HUMAN_INPUTS.md`, `reporting-framework.md`, `CHANGELOG.md`, generated evidence JSON and screenshots.

## Changed

- `src/styles/style.css` (from `site/assets/css/style.css`)
  - Reveal styles scoped to `html.js` with a fallback; no-JS content stays visible.
  - Services/stack scroll heights reduced from 470vh/640vh to 260vh/300vh; mobile static lists replace 380vh/500vh.
  - Static, readable fallbacks for cylinder, stack, tunnel, curved menu, flipbook and video gallery.
  - Contrast: black text on brand orange (6.10:1 vs 3.44:1).
  - Contact dock, form error/status states, service-page components, breadcrumbs, footer service links, skip link, focus-visible, safe-area spacing.
  - Reduced-motion refinements; `100svh` fallbacks.
- `src/client/main.js` (from `site/assets/js/main.js`)
  - Focus-aware, rAF-throttled header; inert/trapped/restorable mobile menu; Escape and scroll lock.
  - Safe reveal fallback; slider pause on hover/focus and no autoplay under reduced motion.
  - Hardened form UX: pending state, timeout, field-associated errors, no user data in fallback URLs, reset only on accepted success, server field mapping.
  - Lazy effects with static fallbacks; video play/pause on visibility.
- `src/client/effects/scroll-3d.js` - stack scale clamped to 4.
- `src/client/effects/drag-3d.js` - flipbook keyboard support; ring holds on keyboard focus.
- `src/client/effects/hero-warp.js` - responsive WebP source, JPEG fallback.
- `src/client/effects/blob.js` - optional single static frame for reduced motion.
- `site/.htaccess` (now generated from `src/server/.htaccess`) - `Options -Indexes`, security headers, MIME/cache additions, sensitive-file denial, commented-out redirect/HSTS templates.
- `site/contact.php`, `site/assets/js/*`, `site/assets/css/style.css` - regenerated from `src/`.
- `site/*.html` - regenerated: canonical/OG/Twitter metadata, JSON-LD, skip links, landmarks, consent UI, dock, service pages, 404 noindex, sitemap/robots.

## Removed

- `tools/` (`build-pages.js`, `partials.js`, `cases.json`, `serve.js`) - superseded by `src/` and `scripts/`; full backup exists.
- Hero case teaser, duplicate Process block, unverified statistics ("50+ brands", "220+ projects", "500M+ impressions", "10+ years", "since 2019"), unverified client-name labels, form-fields-in-mailto fallback.

## Preserved

- Hero art direction, wordmark, vertical hero navigation, fonts, colours, technical grid labels, all creative effects (warp, blob, cylinder, stack, tunnel, flipbook, video gallery, curved footer ring), approved media, case URLs, legal pages, phone/email, empty social links.

## SEO cluster round (14 December 2026)

Targeted the six client-prioritised Hyderabad clusters with one intent per URL:

- `src/content/services.js` - added Hyderabad-focused meta titles, descriptions, H1s, local sections, FAQs and contextual related links for every service; added the `/services/branding/` umbrella page (combines the existing brand strategy + visual identity offers).
- `src/content/seo-targets.js` - new intent map enforcing one primary keyword per URL.
- `src/pages/home.js` - homepage now targets "digital marketing agency in hyderabad" in title and H1; Organization schema gained `areaServed` (Hyderabad/Telangana/India); FAQ/location copy updated; no street address claimed.
- `src/pages/services.js` - priority-cluster titles/H1s, Hyderabad context sections, mid-page CTA, related-service links, `areaServed` in Service schema, breadcrumb schema on the hub, `ItemList` on the hub, corrected H2 heading hierarchy.
- `src/pages/company.js` - about page title/content aligned with Hyderabad positioning; Organization `areaServed`.
- `src/components/decor.js` - `smallHeading()` supports an explicit heading level.
- `src/styles/style.css` - service page title scale, local section, inline CTA, related-service cards.
- `src/server/contact.php` - service enum includes `branding`.
- `scripts/test-static.js` - regression test for keyword/URL uniqueness and keyword presence in title/H1, description length and canonical.
- `docs/SEO_PAGE_REPORT.md` - page-wise register and unresolved dependencies; `docs/keyword-map.csv` retargeted branding rows and recorded the priority clusters (volumes pending the missing XLSX).

No tracking was activated. No office address, LocalBusiness schema, testimonials or ranking claims were added.

## Landing screen round (approved hero)

- `src/pages/home.js` - hero recomposed to the approved four-element composition: animated background, upper-left H1 + "Make your / brand grow." + supporting text + one "Book a Discovery Call" CTA, upper-right vertical nav, bottom wordmark. Removed the scroll-down control, the old hero CTA and the full-lockup hero logo.
- `site/assets/img/brand/digivoxel-wordmark.png` / `.webp` - new hero-only wordmark extracted losslessly from the approved logo's central alpha band (DIGIVOXEL + waveform O, original gradient). The original full logo asset is untouched and still used in the header/footer.
- `src/styles/style.css` - consolidated landing-screen layer (fluid `clamp()` type, stable grid, 90% wordmark, safe-area mobile layout, one-time line/blur/logo entrance, CTA hover states, reduced-motion overrides). Removed a duplicated hero block.
- `src/client/main.js` - magnetic CTA (pointer-fine + motion-safe only, 6×4 px, rAF eased, hit area stable), header no longer hides over the hero below 1200 px (hero nav is desktop-only), contact dock suppressed while the hero is in view.
- `scripts/browser-test.js` - hero composition, typography, wordmark ratio/source/alt, overlap, dock suppression, magnetic/arrow, CTA-to-enquiry (no lead event while inactive), header direction/focus, reduced-motion and mobile checks.

No new dependency, no framework migration, no background or brand-asset redesign. CTA text is white on the brand orange at 19 px bold, which meets WCAG AA for large text (3.44:1 ≥ 3:1).

## Technical SEO remediation round

- `src/lib/media.js` (new) - reads real image dimensions (PNG/JPEG/WebP) and emits `<picture>` WebP with the original fallback only when a derivative exists.
- `src/pages/home.js`, `work.js`, `legal.js`, `error.js` - images through the helper; descriptive titles/descriptions for Work, cases, Privacy, Terms and 404; longer neutral case summaries.
- `src/content/cases.json` - neutral, ≥80-character summaries.
- `src/styles/style.css` - `.media-picture { display: contents }` so WebP wrappers do not change layout.
- `src/server/.htaccess` - active 301 rules for HTTP/alternate host → HTTPS www and `*/index.html` → directory (one hop, query preserved). Untested on Apache locally.
- `scripts/audit-static.js` - enforces title/description lengths, `alt` on every image, width/height on every image and accessible names on every link.
- `site/assets/img/**/*.webp` - 51 derivatives, capped dimensions, 5.87 MB → 3.13 MB.
- `docs/SEO_REMEDIATION_REPORT.md`, `docs/CASE_STUDY_MIGRATION_PLAN.md` - before/after evidence and the case-URL decision record.

## Hero alignment & wordmark refinement

- Root cause of the oversized wordmark: the hero bottom band spans the viewport via negative inline margins, and the wordmark was `90%` of that band - not transparent image padding (the asset was already alpha-trimmed to `bbox = (0,0,1400,255)`) and not a transform.
- `site/assets/img/brand/digivoxel-wordmark-white.png` / `.webp` (new) - hero-only pure-white variant created by keeping the original alpha channel and setting visible pixels to `#FFFFFF`. The gradient wordmark and the full header/footer logo are untouched.
- `src/pages/home.js` - hero wordmark now uses the white variant (1400×255, alt "DigiVoxel", eager).
- `src/styles/style.css` - wordmark `74%` of the desktop viewport, centered with equal margins, bottom band padding `clamp(40px, 7vh, 90px)`; tablet `92%` of the content column; mobile `88%` of the content column with safe-area bottom padding. No distortion, no clipping.
- `scripts/browser-test.js` - canvas pixel check (all opaque pixels `#FFFFFF`, alpha still present), centering via `clientWidth`, rendered vs intrinsic aspect ratio, 7-10% bottom breathing space, CTA/wordmark separation, plus viewport screenshots at 320, 375, 390, 430, 768, 1024, 1280, 1366, 1440 and 1920.

## Keyword research reconciliation (14 Dec 2026)

- `docs/keyword-map.csv` - merged the supplied `DigiVoxel_SEO_Keyword_Master.xlsx` (47 seed keywords, selected variations, page map) with the earlier keyword rows: 82 rows, 15 columns. Volume bands and KD are now populated where the workbook has them; unknown stays blank/`Unavailable`.
- `docs/SEO_PAGE_REPORT.md` - priority-cluster table with real volume/KD bands; the "XLSX missing" caveat removed.
- `docs/competitor-gap.md` - Ahrefs DR/backlink snapshot (DigiVoxel DR 0/0/0), Webbing Pro domain ambiguity, production PageSpeed snapshot, SERP screenshot references.
- `docs/QA_REPORT.md` - production Lighthouse baseline (mobile 83/90/100, LCP 3.4 s; desktop 88/91/100, LCP 1.0 s; no field data).
- No website code changed in this reconciliation; the implemented six clusters already match the workbook's page map.

## Services / Growth / Videos visual regression correction

- `src/styles/style.css` - restored `.small-heading > :is(h2,h3,h4)` to the original 22px/600/uppercase label role (the SEO work had changed the element from h4 to h3); centred the oversized `.stack-words` grid track; reduced `.gen-videos` to `clamp(620px, 78vh, 820px)` (mobile `clamp(520px, 72vh, 640px)`); replaced the Explore All Services button with `.services-pricing`; removed duplicate cylinder-span rules; tablet scroll heights.
- `src/client/effects/scroll-3d.js` - growth progress now spans first→last phrase, with a readable opacity curve, measured per-word viewport fit and delayed artistic overscale; measurements refresh on resize/font load; the services drum holds while a link is keyboard-focused.
- `src/pages/home.js` - Services is a semantic `nav` of eight real service links plus a separate Request Pricing action; no `aria-hidden` service names, no nested anchors, no Explore button.
- `src/client/main.js` - the contact dock is suppressed across all immersive animated sections instead of only the hero.
- `scripts/browser-test.js` - section typography, growth readability, services link/pricing and videos composition checks.
- `docs/VISUAL_REGRESSION_REPORT.md` - root causes, before/after computed styles, screenshots and verification.

## Capabilities / Growth / Videos design restoration

- `src/styles/style.css` - restored `.small-heading > :is(h2,h3,h4)` label typography (the h4→h3 semantic change had lost it); centred the growth grid track; reduced the Videos height to `clamp(620px, 78vh, 820px)` (mobile `clamp(520px, 72vh, 640px)`); restored the transparent tunnel-card treatment with 32px names; added `.services-pricing`; fixed an unclosed reduced-motion media block from an earlier de-duplication.
- `src/client/effects/scroll-3d.js` - growth progress now runs first→last phrase with a readable opacity curve, measured per-word viewport fit and delayed artistic overscale; the services drum holds on keyboard focus.
- `src/client/main.js` - cylinder, growth and tunnel animations run on phones again (reduced motion keeps static lists); the tunnel is observed through its visible section; the dock is suppressed across immersive sections.
- `src/pages/home.js` - Services section restored as a 3D cylinder of eight crawlable service links plus a separate Request Pricing action; "Explore all services" removed.
- `docs/VISUAL_REGRESSION_REPORT.md` - Round 2 root causes, computed typography comparison and verification.

## Exact restoration of Our Clients, Services and the pricing cursor

- `src/pages/home.js` - original `#testimonials` markup (Our Clients heading, four statistic cards, tunnel) and original Services markup (single pricing anchor with seven short labels) restored from the source backup.
- `src/styles/style.css` - original Services heights (470vh/380vh), `.services a.sticky`, `.cylinder-inner span` rules, 260px `t-list` gap, borderless `t-card`, white cursor text; reduced-motion static fallbacks kept.
- `src/client/effects/scroll-3d.js` - removed the non-original keyboard hold from `initCylinder`; the verified growth fixes remain.
- `scripts/browser-test.js` - original-component assertions, including the REQUEST PRICING cursor text/colour and its disappearance on exit.
- `docs/VISUAL_REGRESSION_REPORT.md` - Round 3 root causes, parity measurement and verification.

## Services overview V6

- `src/pages/services.js` - Services overview now follows V6: hero with approved artwork and group jumps, Brand & Identity (3 cards) and Marketing & Media (5 cards) with featured Branding and Digital Marketing cards, whole-card links to the real detail URLs, and one "Tell us the goal." CTA to the contact section.
- `src/styles/style.css` - scoped V6 directory styles with charcoal cards, screen-blended artwork, restrained hover/light sweep and mobile collapse; reduced-motion support.
- `site/assets/img/services/*.webp` - nine approved hero and card illustrations extracted from the supplied bundle.
- `docs/SERVICES_V6_OVERVIEW.md` - implementation record, verification and V6 differences.

## Services overview and detail-page redesign

- `src/pages/services.js` - compact grouped hub (Brand & Identity / Marketing & Media) with eight whole-card links, no numbering, repeated labels, empty tile or duplicated process block; shared detail structure with a service-specific example, who-it's-for, deliverables, process, FAQs, related services and service-aware CTAs.
- `src/content/service-experience.js` - grouping, buyer guidance, tags, illustrative examples and a decision FAQ for each service.
- `src/styles/style.css` - scoped hub, detail hero and example-system styles, including a visual-led Visual Identity hero that reorders copy first on mobile.
- `src/client/main.js` - preselects the service in the contact form from `?service=<slug>` while direct contact visits keep the default.
- `docs/SERVICES_REDESIGN.md` - structure, verification, approval points and rollback.

## Desktop hero navigation typography

- `src/styles/style.css` - hero vertical navigation increased from 15-18px to `clamp(20px, 2.4vw, 34px)` with 1.22 line height (weight, family, white colour, right alignment and positioning unchanged); the hover treatment is now the single 8×8px top-left orange-red stroke with no text movement, plus focus-visible and reduced-motion support.
- `docs/HERO_NAV_TYPOGRAPHY.md` - measurements and verification.

## Our Process introduction restored

- `src/pages/home.js` - recovered the original `section.how#how-it-works` markup (robot video/image, pattern, corner dots, heading, flow line and two paragraphs) from the pre-remediation backup and placed it between Welcome and Services.
- `src/styles/style.css` - scoped responsive composition: stacked phone layout with natural artwork aspect ratio, two-column tablet layout at 768-1199px, original desktop grid preserved.
- `src/client/main.js` - the ambient robot video stays paused under reduced motion.
- `docs/PROCESS_INTRODUCTION_RESTORE.md` - recovery source, viewport verification and rollback.

## Responsive design system

- `src/styles/style.css` - mobile section rhythm token (`clamp(48px, 10vw, 64px)`), phone `.h-xl` hierarchy (`clamp(40px, 11.5vw, 52px)`), hero copy vertically distributed between header and wordmark, dedicated 641-1199px tablet hero scale, two-column Process/FAQ/contact form at 641-809px, two-column footer base from 641px, tablet section spacing at 810-1199px, and Services scroll travel reduced to 240vh (phone) / 300vh (tablet) while keeping the original scroll-mapped cylinder animation.
- `docs/RESPONSIVE_SYSTEM.md` - audit findings, breakpoint rationale, measurements and limitations.

## Premium mobile Videos section

- `src/styles/style.css` - mobile-only fluid video row: all eight existing capsules share one fluid width, 4px gaps and 22px outer margins; height `clamp(128px, 42vw, 180px)`; stage tilt removed on phones; natural section height with aligned heading; static fallback matches the live row to prevent layout shift; tap-to-open card centred at `min(62vw, 220px)`.
- `scripts/browser-test.js` - `videos 375` check for panel count, clipping, equal sizes, margins, gap, heading alignment, radius and static/live height parity.
- `docs/VIDEOS_MOBILE_REFINEMENT.md` - measurements, limitations and rollback.

## Final mobile alignment and visual consistency

- `src/styles/style.css` - mobile-only pass: footer contact rows share a 280px centred grid with equal icon slots, social buttons re-assert true grid centring at 44×44, legal links use an explicit two-row grid without a trailing separator, copyright centred, email/phone drop to 16.5px and stay on one line, contact spacing tightened, all FAQ artwork sits in one 170×160 optical region, and the fixed header gains a minimal theme-aware contrast fade.
- `src/components/layout.js` - pending social placeholders expose `data-platform` for consistent styling.
- `scripts/browser-test.js` - new mobile-polish assertions for row alignment, icon centring, legal rows, email line count, FAQ art equality and header contrast.
- `docs/MOBILE_RESPONSIVE_AUDIT.md` - final alignment measurements and before/after screenshot list.

## Mobile responsive audit and refinement

- `src/styles/style.css` - one scoped phone media block: hero decorative labels hidden (they overlapped the copy), 12px eyebrow, capped headline; Our Clients heading capped at 96px, card column inset 20px and gap clamped; FAQ bento padding/type/artwork reduced so nothing clips at 320px; contact action track fixed with `minmax(0,1fr)`; service FAQ summaries use a stable two-column grid for the +/− icon.
- `scripts/browser-test.js` - footer hover evidence now re-centres until the target is under the pointer (lazy sections above can still resize).
- `docs/MOBILE_RESPONSIVE_AUDIT.md` - audit method, root causes, verification and rollback.

## Footer polish and floating CTA removal

- `src/styles/style.css` - social buttons now show pure-white icons at full opacity with `#333333` borders (hover `#777777` on a `#111111` tint) after removing the inherited orange stroke; legal links share a 250ms left-to-right white underline with no permanent underline on Cookie preferences; all contact-dock styles and the mobile footer padding it required were deleted.
- `src/components/contact.js`, `src/components/layout.js`, `src/pages/*.js` - removed the floating Discuss project/Call dock component, its layout wrapper and every page usage.
- `src/client/main.js` - removed the dock IntersectionObserver/visibility logic and switched the clock to a minute-boundary update with an explicit IST label.
- `src/config/integrations.json` - added the supplied Facebook profile URL alongside LinkedIn.
- `scripts/browser-test.js` - dock expectations removed; footer assertions now cover white icon styling, both verified destinations, legal underline defaults/hover and `sameAs`.
- `docs/FOOTER_REFINEMENT.md` - updated implementation record.

## Approved footer implementation

- `src/components/layout.js` - footer centre now shows the standalone DIGIVOXEL mark; Hyderabad Maps location with external arrow; contact details preserved; four ordered social slots (verified profiles as links, the rest non-interactive); the footer services row was removed; legal bottom restored to left/right.
- `src/styles/style.css` - white 360px footer wordmark, premium 46px monochrome social buttons with restrained hover/focus, Maps external-arrow sizing, split legal bottom and mobile centring. The unused footer-services styles were deleted.
- `src/config/integrations.json` - confirmed LinkedIn URL centralised in the socials config (now emitted in Organization `sameAs`).
- `src/config/business.json` - footer location label and Google Maps URL.
- `src/client/main.js` - the IST clock updates on minute boundaries instead of every 15 seconds.
- `scripts/browser-test.js` - footer assertions for branding, location, socials, clock, legal links, removed row, service-page reachability and mobile overflow.
- `docs/FOOTER_REFINEMENT.md` - implementation, performance notes, limitations and rollback.

## Hero, adaptive navigation and performance refinement

- `src/pages/home.js` - hero eyebrow now carries the exact uppercase SEO wording; Services declared as a light navigation section; bottom-right Scroll Down indicator restored (anchor to `#welcome`, `aria-label`, focus ring); the CTA no longer opts into the magnetic effect.
- `src/components/layout.js` - header and mobile-menu branding switched from the full Anaganaga blue logo to a standalone DIGIVOXEL mark; header exposes `data-nav-theme` for the adaptive colour state. The footer logo is unchanged.
- `src/styles/style.css` - hero decorative grid widened to 3% outer margins (content stays at 7.5vw); more top spacing; smaller eyebrow, headline, support text, CTA and vertical nav; wordmark left-aligned with the copy at 74% width; Scroll Down styling; header fully transparent (no gradient/bar/blur/border/shadow); monochrome mask-based wordmark with light/dark theme colours; single 8px top-left hover stroke with no underline or active corner; reduced-motion handling.
- `src/client/main.js` - navigation theme resolution folded into the existing rAF-throttled header controller using cached section offsets and a ResizeObserver; one attribute update per actual theme change, no new scroll system.
- `src/client/effects/hero-warp.js` - pointer position now uses a cached document-space box instead of reading layout on every pointer move; DPR cap and IntersectionObserver suspension were already in place.
- `scripts/browser-test.js` - updated hero/wordmark expectations (left alignment) and replaced the magnetic/gradient/underline checks with restrained-CTA, transparent-header, monochrome-theme and top-left-stroke assertions.
- `docs/HERO_NAV_REFINEMENT.md`, `docs/HEADER_REFINEMENT.md` - measurements, limitations and rollback.

## Navigation header refinement (earlier round)

- `src/styles/style.css` - header height 76px desktop / 72 tablet / 64 mobile, logo 184 / 156 / 132px, transparent header container with a 110px black-to-transparent gradient pseudo-element (no bar, blur, border or shadow), brand underline on nav hover, 300ms transition.
- `src/client/main.js` - removed the scroll-direction hide/reveal logic; one hero-boundary rule keeps the header fixed and visible after the hero in both directions, hides it (with `inert`) only while the desktop hero with its own vertical menu is in view, and re-evaluates on resize and anchor loads.
- `scripts/browser-test.js` - new fixed-header assertions.
- `docs/HEADER_REFINEMENT.md` - root cause and verification.

## Risks and remaining limitations

- PHP endpoint not executed here (no PHP), real mail delivery unverified, no durable server idempotency.
- No real-device Safari/iOS, screen reader, Lighthouse or field Core Web Vitals run.
- Apache redirects/headers and `.htaccess` behavior untested until staging.
- GTM/GA4/Clarity accounts, Search Console, GBP, CRM, WhatsApp verification and social URLs are external and still missing.
- Hyderabad positioning, legal entity, case-study claims and service scope need management approval.
