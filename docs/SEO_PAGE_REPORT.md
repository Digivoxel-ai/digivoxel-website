# Page-wise SEO report - Hyderabad service clusters

**Date:** 14 December 2026
**Scope:** DigiVoxel website (`site/`), generated from `src/`.
**Primary-source note:** the brief named `DigiVoxel_SEO_Keyword_Master.xlsx`. The workbook was received on 14 December 2026 and merged into `docs/keyword-map.csv` (82 rows: 47 seed keywords, selected variations, and earlier supplied terms). Its page map matches the routes below. Volume bands and KD are Ahrefs estimates, not exact traffic promises; `KD N/A` means unknown, never zero.

## 0. Priority clusters (from the keyword master)

| Priority | URL | Primary keyword | Volume band | KD |
|---|---|---|---|---|
| P0 | `/` | digital marketing agency in hyderabad | >1000 | Hard |
| P1 | `/services/seo/` | seo services in hyderabad | >100 | Easy |
| P1 | `/services/branding/` | branding agency in hyderabad | >100 | Easy |
| P1 | `/services/social-media-marketing/` | social media marketing agency in hyderabad | >100 | Easy |
| P2 | `/services/performance-marketing/` | performance marketing agency in hyderabad | >100 | N/A |
| P2 | `/services/media-planning/` | media planning agency in hyderabad | <100 | N/A |

Supporting terms in the same workbook include `seo company in hyderabad`, `seo agency in hyderabad` and `local seo services in hyderabad` (>100, Easy), plus `ppc agency in hyderabad`, `media buying agency in hyderabad` and social-management variants. `best`/`top` variants exist with large volumes but are handled on the same pages - no separate pages, and no unverifiable "best" claims.

Web design, AI marketing and industry pages are **conditional**: the workbook also marks them as offering-dependent, and no such pages were created.

## 1. Targeting decisions and cannibalisation control

| URL | Primary intent (one per URL) | Supporting intents | Why this URL owns it |
|---|---|---|---|
| `/` | digital marketing agency in hyderabad | creative agency, full-service agency | Brand home and broad commercial intent |
| `/services/seo/` | seo services in hyderabad | seo company in hyderabad, seo agency in hyderabad, local SEO | The actual SEO service page, not the hub |
| `/services/branding/` | branding agency in hyderabad | brand identity, brand guidelines | Umbrella commercial intent (strategy + identity) |
| `/services/social-media-marketing/` | social media marketing agency in hyderabad | SMM agency, content management | The dedicated social service |
| `/services/performance-marketing/` | performance marketing agency in hyderabad | paid media, PPC, ads | The dedicated paid-media service |
| `/services/media-planning/` | media planning agency in hyderabad | media buying, channel planning | The dedicated media service |

Rules enforced by `src/content/seo-targets.js` and `scripts/test-static.js`:
- One primary keyword per URL and one URL per keyword - no two pages may target the same intent.
- Every primary keyword must appear in that page's `<title>` and `<h1>`.
- Minor variants ("best", "top", plural/singular, "company"/"agency") are handled on the owning page via natural copy and FAQ, **not** as separate pages.
- Web design, AI marketing and industry-specific pages stay conditional until the company confirms those offerings.

## 2. Page-wise register

Common unresolved-dependency codes: **S** = final service scope/deliverables approval · **K** = keyword volume/SERP validation (volumes now merged from the keyword master; live SERPs still manual) · **G** = Search Console/Bing/GBP ownership · **T** = company-owned GTM/GA4/Clarity + privacy approval (tracking inactive) · **C** = case-study claims/client-name approval · **L** = legal entity/privacy review · **H** = hosting/DNS/mail · **W** = WhatsApp verification.

### 2.1 Home - `/`

- **Target keywords:** primary `digital marketing agency in hyderabad`; supporting "creative agency hyderabad", "branding agency hyderabad", "full-service digital marketing".
- **Title:** `Digital Marketing Agency in Hyderabad | DigiVoxel`
- **Meta description:** `DigiVoxel is a digital marketing agency in Hyderabad offering brand strategy, SEO, performance marketing, social media and media planning. Talk to our team.`
- **H1:** `Creative & Digital Marketing Agency in Hyderabad`
- **Key H2/H3:** We don't do generic · Services · What Drives Growth · Creative that moves people · Process · Our Clients · FAQ · Tell us the goal
- **Canonical:** `https://www.digivoxel.in/`
- **Schema:** `Organization` (name Anaganaga DigiVoxel, alternateName DigiVoxel, areaServed Hyderabad/Telangana/India, no address or ratings) + `WebSite`.
- **Internal links:** all eight services (footer services list and the `/services/` hub), work index, about, contact anchors, legal pages. The Services cylinder links to the enquiry form, matching the original design.
- **CTA:** "Start a project" (hero), "Contact now" (process), enquiry form.
- **Dependencies:** T, G, S, K, H. No office address or LocalBusiness schema until verified.

### 2.2 Services hub - `/services/`

- **Role:** navigation/overview, not a primary commercial target (service pages own specific intents).
- **Title:** `Marketing, Branding & SEO Services in Hyderabad | DigiVoxel`
- **Meta description:** `Explore DigiVoxel services in Hyderabad: branding, SEO, digital marketing, performance marketing, social media and media planning.`
- **H1:** `Services in Hyderabad.`
- **Key H2:** service cards (eight) · How we work
- **Canonical:** `https://www.digivoxel.in/services/`
- **Schema:** `BreadcrumbList` + `ItemList` of services.
- **Internal links:** every service detail page.
- **CTA:** "Start a conversation".
- **Dependencies:** S, K.

### 2.3 Branding - `/services/branding/` (priority)

- **Target keywords:** primary `branding agency in hyderabad`; supporting "brand identity hyderabad", "brand guidelines", "logo and branding".
- **Title:** `Branding Agency in Hyderabad | DigiVoxel`
- **Meta description:** `Branding agency in Hyderabad: brand strategy, visual identity, messaging and guidelines that make your business recognisable and consistent.`
- **H1:** `Branding Agency in Hyderabad`
- **Key H2:** What we cover · Our approach · Working with businesses in Hyderabad · Questions · Related services · All services
- **Canonical:** `https://www.digivoxel.in/services/branding/`
- **Schema:** `Service` (areaServed Hyderabad/Telangana/India, provider Organization `@id`) + `BreadcrumbList`.
- **Internal links:** brand strategy, visual identity (contextual "Related"); all services; contact.
- **CTA:** "Tell us the goal" (mid-page) + "Talk to us about Branding".
- **Dependencies:** S, K, T, G. The "branding" umbrella combines two existing approved services - confirm the label.

### 2.4 SEO - `/services/seo/` (priority)

- **Target keywords:** primary `seo services in hyderabad`; supporting `seo company in hyderabad`, `seo agency in hyderabad`, "local SEO Hyderabad", "technical SEO".
- **Title:** `SEO Services in Hyderabad | SEO Company – DigiVoxel`
- **Meta description:** `SEO services in Hyderabad from an SEO company that fixes technical issues first, improves content and reports measured results. No ranking guarantees.`
- **H1:** `SEO Services in Hyderabad`
- **Key H2:** What we cover · Our approach · Working with businesses in Hyderabad · Questions · Related services · All services
- **Canonical:** `https://www.digivoxel.in/services/seo/`
- **Schema:** `Service` + `BreadcrumbList`.
- **FAQ covers:** ranking guarantees (none), SEO company vs agency, timeline, local SEO/GBP.
- **Internal links:** digital marketing, performance marketing, media planning; all services.
- **Dependencies:** S, K, G (GBP for local), H (site speed/hosting).

### 2.5 Social media - `/services/social-media-marketing/` (priority)

- **Target keywords:** primary `social media marketing agency in hyderabad`; supporting "social media management", "Instagram marketing Hyderabad", "content calendar".
- **Title:** `Social Media Marketing Agency in Hyderabad | DigiVoxel`
- **Meta description:** `Social media marketing agency in Hyderabad: platform strategy, content, community management and monthly reporting.`
- **H1:** `Social Media Marketing Agency in Hyderabad`
- **Canonical:** `https://www.digivoxel.in/services/social-media-marketing/`
- **Schema:** `Service` + `BreadcrumbList`.
- **Internal links:** digital marketing, performance marketing, branding.
- **Dependencies:** S, K, T (social platforms not configured), W.

### 2.6 Performance marketing - `/services/performance-marketing/` (priority)

- **Target keywords:** primary `performance marketing agency in hyderabad`; supporting "PPC agency Hyderabad", "Google Ads", "Meta Ads" (platforms conditional).
- **Title:** `Performance Marketing Agency in Hyderabad | DigiVoxel`
- **Meta description:** `Performance marketing agency in Hyderabad: paid campaigns, creative testing, landing-page review and conversion measurement.`
- **H1:** `Performance Marketing Agency in Hyderabad`
- **Canonical**: `https://www.digivoxel.in/services/performance-marketing/`
- **Schema:** `Service` + `BreadcrumbList`.
- **Internal links:** digital marketing, media planning, SEO.
- **Dependencies:** S, K. No cost-per-lead guarantee is made.

### 2.7 Media planning - `/services/media-planning/` (priority)

- **Target keywords:** primary `media planning agency in hyderabad`; supporting "media buying agency Hyderabad", "channel planning", "budget allocation".
- **Title:** `Media Planning Agency in Hyderabad | DigiVoxel`
- **Meta description:** `Media planning agency in Hyderabad: channel mix, budget allocation, timing and campaign measurement for your goals.`
- **H1:** `Media Planning Agency in Hyderabad`
- **Canonical:** `https://www.digivoxel.in/services/media-planning/`
- **Schema:** `Service` + `BreadcrumbList`.
- **Internal links:** performance marketing, digital marketing.
- **Dependencies:** S, K.

### 2.8 Brand strategy - `/services/brand-strategy/`

- **Primary intent:** `brand strategy services in hyderabad` (distinct from the branding umbrella).
- **Title:** `Brand Strategy Services in Hyderabad | DigiVoxel`
- **H1:** `Brand Strategy Services in Hyderabad`
- **Canonical:** `https://www.digivoxel.in/services/brand-strategy/`
- **Schema:** `Service` + `BreadcrumbList`.
- **Dependencies:** S, K.

### 2.9 Visual identity - `/services/visual-identity/`

- **Primary intent:** `visual identity design in hyderabad`.
- **Title:** `Logo & Visual Identity Design in Hyderabad | DigiVoxel`
- **H1:** `Visual Identity Design in Hyderabad`
- **Canonical:** `https://www.digivoxel.in/services/visual-identity/`
- **Schema:** `Service` + `BreadcrumbList`.
- **Dependencies:** S, K.

### 2.10 Digital marketing - `/services/digital-marketing/`

- **Primary intent:** `digital marketing services in hyderabad` (homepage owns the shorter "agency" term).
- **Title:** `Digital Marketing Services in Hyderabad | DigiVoxel`
- **H1:** `Digital Marketing Services in Hyderabad`
- **Canonical:** `https://www.digivoxel.in/services/digital-marketing/`
- **Schema:** `Service` + `BreadcrumbList`.
- **Dependencies:** S, K, T.

### 2.11 About - `/about/`

- **Primary intent:** brand/navigational ("about DigiVoxel"); supports the Hyderabad agency cluster.
- **Title:** `About DigiVoxel – Digital Marketing Agency in Hyderabad`
- **H1:** `About Us.`
- **Canonical:** `https://www.digivoxel.in/about/`
- **Schema:** `Organization` (areaServed, no address) + `BreadcrumbList`.
- **Notes:** keeps the legitimate parent reference "Anaganaga DIGIVOXEL"; states IST/Hyderabad market without claiming an office address.
- **Dependencies:** L (legal name), G.

### 2.12 Work index and four case pages - `/cases/`, `/cases/{slug}/`

- **Primary intent:** brand/portfolio, deliberately not optimised for commercial terms.
- **Titles:** `Work – DigiVoxel`; `{Project} – Work – DigiVoxel`.
- **H1:** `Our Work.`; project name.
- **Canonical:** each URL self-references.
- **Schema:** `BreadcrumbList` on detail pages.
- **Notes:** copy is neutral; "Portfolio piece" is shown; client names/outcomes are not published. Existing URLs preserved.
- **Dependencies:** C.

### 2.13 Privacy, Terms, 404

- `/privacy/`, `/terms/`: brand/navigational only, self-canonical, excluded from measurement.
- `/404.html`: `noindex, follow`, excluded from the sitemap, has a minimal footer with cookie preferences.

## 3. Outdated search identity (Anaganaga / GrowthLab)

**What is fixed locally**
- Every generated page has a DigiVoxel title, canonical, OG site name and Organization `alternateName: DigiVoxel`.
- No `GrowthLab`, `Framer`, `Creators Hub` or `Anaganaga Pictures` strings exist in generated HTML (static audit scans for them).
- The local favicon is the branded 64×64 DigiVoxel mark, not a Google "G".
- Legitimate parent/legal reference "Anaganaga DigiVoxel" is retained in the Organization name and About page - it is not hidden or renamed.

**Unresolved (requires company-owned access)**
- Google may keep showing an old "Anaganaga Pictures" title, a GrowthLab snippet for `/services`, or an old favicon until it recrawls. Correct by verifying the property in Search Console, inspecting the live URL vs indexed URL, requesting removal/recrawl, resubmitting the sitemap, and confirming DNS/history. This cannot be forced locally, and recrawl timing is not guaranteed.
- If an old site still exists on another host or subdomain, that host must be identified and redirected/retired by the DNS/hosting owner.

## 4. Analytics/integration compatibility

New pages use the same `layout.head()` and consent runtime, so they inherit:
- the centralized GTM/GA4/Clarity configuration (`src/config/integrations.json`),
- Search Console and Bing verification meta hooks,
- canonical/OG metadata and `dv-page` context (service slug included),
- Basic Consent Mode defaults and event allowlist.

All optional integrations remain **empty and inactive**. No tracking was activated.

## 5. Validation

```sh
node scripts/build.js   # 19 pages: 18 indexable + noindex 404
npm test                # includes the SEO intent-map test (no duplicate keyword/URL,
                        # keyword present in title + H1, description length, canonical)
npm run audit           # link/asset/SEO/security scan
node scripts/browser-test.js
```

Current results are recorded in `docs/QA_REPORT.md` and the machine-readable logs.

## 6. Open dependencies (short list)

1. ~~Supply `DigiVoxel_SEO_Keyword_Master.xlsx`~~ - received 14 Dec 2026 and merged into `docs/keyword-map.csv`; live SERP validation is still manual.
2. Confirm the service list and the "Branding" umbrella label (S).
3. Search Console + Bing ownership to fix live search identity and submit the sitemap (G).
4. Company-owned GTM/GA4/Clarity and privacy approval for any measurement (T).
5. Verified GBP/office details if local listings are wanted - none are claimed now (G).
6. Approve case-study client names and outcomes (C).
7. Confirm legal entity/controller for the privacy page (L).
8. Hosting/DNS access for redirects, HTTPS/www and mail (H).
