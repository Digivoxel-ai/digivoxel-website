# Technical SEO remediation - before/after report

**Date:** 14 December 2026
**Production baseline:** `DigiVoxel-technical-SEO-audit.docx` - live production site crawled with Screaming Frog SEO Spider 25.2 (free) plus an independent direct crawl, 14 December 2026.
**Local after-state:** this repository, rebuilt and crawled with the project's own static audit and a real Chrome run.
**Keyword research:** `DigiVoxel_SEO_Keyword_Master.xlsx` was received on 14 December 2026 and merged into `docs/keyword-map.csv`. Its page map matches the six implemented commercial clusters; volume/KD bands are recorded in the page report.

> The production crawl and the local build are different revisions. Counts are compared as evidence of direction, not as a like-for-like production measurement.

## 1. Headline before/after

| Signal | Production audit (before) | Local build (after) | Status |
|---|---|---|---|
| Reachable HTML pages | 9 | 19 (18 indexable + noindex 404) | Improved locally |
| Homepage URL variants serving identical HTML | 5 (http/https × www/non-www + /index.html) | Redirect rules written for Apache; Node preview has no host variants | Production-dependent |
| Pages with canonical | 0 / 9 | 19 / 19 absolute, self-referencing | Fixed |
| robots.txt | 404 | 200, references sitemap | Fixed |
| sitemap.xml | 404 | Valid, 18 canonical URLs | Fixed |
| Structured data types | 0 | Organization, WebSite, Service, BreadcrumbList, ItemList | Fixed |
| Titles under 30 chars | 7 | 0 (audit now enforces ≥30) | Fixed |
| Images missing alt attribute | 56 URLs | 0 (audit now enforces `alt`, empty allowed for decorative) | Fixed |
| Images missing size attributes | 60 URLs | 0 (every `<img>` has width/height; CSS aspect-ratio also reserves space) | Fixed |
| Relative `og:image` | 9 pages | 0 (absolute HTTPS) | Fixed |
| Commercial service detail pages | 0 | 8 + `/services/` hub | Fixed |
| Images over 100 kB (served source) | 28 | WebP derivatives for 51 assets; 9 WebP files remain >100 kB | Improved |
| Case descriptions naming the wrong project | 4 | 0 (client names removed, neutral copy) | Fixed |
| Case links without anchor text | Some | 0 (audit enforces accessible names) | Fixed |

## 2. Finding-by-finding remediation

| Production finding | What was already resolved before this round | Fixed this round | Evidence / remaining dependency |
|---|---|---|---|
| Nine reachable HTML pages | Site expanded to 19 pages with service pages | - | `docs/ROUTE_MANIFEST.csv` |
| Five homepage variants | - | `.htaccess` 301 rules: HTTP/alternate host → HTTPS www, and `*/index.html` → directory, one hop, query preserved | Rules in `src/server/.htaccess`; **must be verified on Apache staging** (Node preview cannot test host/protocol) |
| All nine missing canonicals | Every page has an absolute self-canonical | - | `docs/static-audit.json` |
| robots.txt 404 | Generated with sitemap reference | - | `site/robots.txt` |
| sitemap.xml 404 | Generated from the route manifest | - | `site/sitemap.xml`, 18 URLs |
| No structured data | Organization + WebSite on home/about; Service + Breadcrumb on 8 service pages; ItemList on the hub | - | JSON-LD parsed by the audit; external Rich Results Test still pending |
| Four case descriptions with inconsistent names | Client names and dates removed; neutral "Portfolio piece" copy | - | `docs/CASE_STUDY_MIGRATION_PLAN.md` |
| Seven titles under 30 characters | - | Titles lengthened for Work, case pages, Privacy, Terms and 404; audit enforces 30-70 | `docs/ROUTE_MANIFEST.csv` |
| 28 images over 100 kB | Hero had been reduced from 350,758 B to 30,522 B (11,810 B mobile) | 51 WebP derivatives generated with capped dimensions: 5.87 MB → 3.13 MB (47% smaller); `<picture>` WebP with original fallback | Originals preserved; 9 WebP files remain >100 kB (high-detail art and the responsive brand logo). No visual quality reduction claimed without review |
| 56 image URLs missing alt text | - | Audit now fails any `<img>` without an `alt` attribute; informative images have names, decorative ones keep `alt=""` | `docs/static-audit.json` |
| 60 image URLs missing size attributes | - | Build-time `imageSize()` reads real dimensions; every `<img>` now emits width/height; gallery containers keep aspect-ratio | `src/lib/media.js` |
| Relative Open Graph image | Absolute HTTPS OG/Twitter image on every page | - | Generated HTML |
| Case links lacking meaningful anchor text | Work index links contain project names; prev/next have `aria-label` | Audit now fails anchors with no text and no `aria-label`/`title` | `docs/static-audit.json` |
| No dedicated commercial service pages | 8 service pages + hub already exist | - | `/services/`, branding, brand strategy, visual identity, digital marketing, performance, social, SEO, media planning |
| Internal linking / navigation | Service hub, footer service list, related services, breadcrumbs | - | Crawlable anchors only; no JS-only navigation |
| Favicon configuration | Branded 64×64 PNG + 180×180 Apple icon referenced on every page | - | Old orange "G" in Google results is a production cache/recrawl issue, not a local asset issue |
| GrowthLab / outdated template metadata | No GrowthLab/Framer/Creators Hub/Anaganaga Pictures strings in generated HTML; legitimate "Anaganaga DigiVoxel" legal/parent reference retained | - | Audit scans all deployed text files |

## 3. Commercial keyword mapping

One page per distinct intent, enforced by `src/content/seo-targets.js` and the build test:

| URL | Primary intent |
|---|---|
| `/` | digital marketing agency in hyderabad |
| `/services/seo/` | seo services in hyderabad (page also covers SEO company/agency) |
| `/services/branding/` | branding agency in hyderabad |
| `/services/social-media-marketing/` | social media marketing agency in hyderabad |
| `/services/performance-marketing/` | performance marketing agency in hyderabad |
| `/services/media-planning/` | media planning agency in hyderabad |
| `/services/brand-strategy/`, `/services/visual-identity/`, `/services/digital-marketing/` | Their own distinct service intents |

No keyword-variation pages were created. No unverified AI, web-design or industry pages exist.

## 4. Deliberately not changed

- **Case pages were not expanded** as the audit recommends, because management's removal request is unresolved. See `docs/CASE_STUDY_MIGRATION_PLAN.md`. Existing URLs are preserved with neutral labels.
- **No client names, results, prices, reviews or testimonials** were added.
- **No office address or LocalBusiness schema** - the company address/GBP eligibility is unverified. `areaServed` (Hyderabad, Telangana, India) is used instead.
- **No ranking or indexing claims.**

## 5. Production-dependent tasks (cannot be verified locally)

1. Deploy `.htaccess` and confirm each alternate host/protocol redirects in **one hop** to the matching HTTPS www URL; confirm `/index.html` → `/`.
2. Verify in Search Console/Bing: ownership, sitemap submission, Google-selected canonicals, index coverage, old title/favicon refresh.
3. Confirm the favicon and old Anaganaga/GrowthLab snippets have been recrawled.
4. Activate GTM/GA4/Clarity only with company-owned IDs and privacy approval (placeholders remain inactive).
5. Re-run PageSpeed/Lighthouse after deployment (the production baseline was mobile 83 with lab LCP 3.4 s; no field data) and validate live SERPs against the keyword master.
6. Re-test on real Safari/iOS, a screen reader and Apache staging; run Lighthouse/CrUX.

## 6. Test evidence (this run)

```text
npm test                 33/33 offline integration + 8/8 build/static tests
npm run audit            PASS - 19 pages, 814 internal links, 785 local assets,
                         26 fragment links, 0 external links, 0 errors
node scripts/browser-test.js   43/43 real Chrome checks (11 viewports,
                         no overflow, no console errors, no broken images,
                         no external requests, menu/consent/form/no-JS/reduced-motion)
npm run test:php         BLOCKED - PHP is not installed in this environment
```

Machine-readable evidence: `docs/static-audit.json`, `docs/test-static.json`, `docs/integration-tests.json`, `docs/browser-audit.json`, `docs/php-offline-tests.json`, `docs/build-summary.json`.

## 7. Files changed in this remediation

- `src/lib/media.js` (new) - intrinsic dimensions + WebP selection.
- `src/pages/home.js`, `work.js`, `legal.js`, `error.js` - image helper, descriptive titles/descriptions.
- `src/content/cases.json` - longer neutral descriptions.
- `src/styles/style.css` - `media-picture` layout utility.
- `src/server/.htaccess` - host/protocol/index redirects (prepared, untested on Apache).
- `scripts/audit-static.js` - title/description length, image alt/size and anchor-name checks.
- `site/assets/img/**/*.webp` - 51 optimisation derivatives (originals kept).
- `docs/CASE_STUDY_MIGRATION_PLAN.md`, this report, `docs/REDIRECT_MAP.csv`, `docs/QA_REPORT.md`, `docs/CHANGELOG.md`.
