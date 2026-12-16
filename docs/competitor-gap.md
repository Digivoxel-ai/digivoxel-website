# Competitor gap analysis - status and method

**Status:** preliminary vendor research supplied by the company on 14 December 2026; live SERP positions and competitor page content are still unverified locally.

## Supplied Ahrefs backlink snapshot (14 Dec 2026)

Source: Ahrefs Backlink Checker export supplied with the SEO research. DR and link counts are vendor estimates and change over time. Eight domains were checked; seven matched their Google listings.

| Domain | DR | Backlinks | Referring domains | Reading |
|---|---:|---:|---:|---|
| digivoxel.in | 0 | 0 | 0 | No links in Ahrefs' index - the site has no measured authority yet |
| ratnamsolutions.com | 48 | 2.6K | 858 | Highest DR in the set |
| tangence.in | 39 | 2.4K | 998 | Strong mid-size profile |
| emblixsolutions.com | 34 | 47K | 1.2K | Most referring domains |
| digitalmojo.in | 31 | 250K | 803 | Largest total backlink count |
| 8views.com | 29 | 47K | 846 | |
| marksandmethods.com | 18 | 3.2K | 1.1K | |
| webbingpro.com | 0 | 498 | 461 | Unverified as the agency's site |

Google surfaced two other Webbing Pro domains: `webbingprotechnologies.com` (DR 62, 4.3K backlinks, 862 referring domains) and `webbingprotechnologies.in` (DR 0, 219 backlinks, 213 referring domains). `webbingpro.com` remains unverified as the agency's website; do not merge these profiles without confirmation.

The supplied export contains 180 referring-page examples (source URL, anchor text, target). DigiVoxel's 0/0/0 means "nothing found in the index", not a permanent ceiling; relevant links and original content are the legitimate route.

## Supplied PageSpeed / Lighthouse snapshot (14 Dec 2026)

Production `https://www.digivoxel.in/` - mobile: Performance **83**, Accessibility **90**, SEO **100**, lab LCP **3.4 s**, CLS 0. Desktop: **88 / 91 / 100**, lab LCP **1.0 s**, CLS 0. Google showed **no field data** for DigiVoxel.

Context from the same run: 8 Views mobile also scored 83 but with LCP 1.4 s; Digital Mojo scored 44 mobile; Marks & Methods had an 8.8 s mobile lab LCP. These are lab scores for the **current production site**, not the local build in this repository. Mobile LCP 3.4 s is above Google's 2.5 s "good" target - the local asset work (hero 350 KB → 30 KB, WebP derivatives, `preload="none"` videos) targets that gap but has no local Lighthouse evidence.

## Supplied Google SERP evidence

Captured with Hyderabad, Telangana as the location (read-only research files):
- `01-performance-marketing.jpg`
- `02-social-media-marketing.jpg`
- `03-brand-strategy.jpg`
- `04-media-planning.jpg`

DigiVoxel was not visible on the captured first pages for digital marketing, branding or SEO in the audit snapshot. That is an observation, not a ranking guarantee either way.

## Earlier user-observed SERPs (still unverified)

Localized Hyderabad results were reported to include:

- **Digital marketing:** Galaxy Tech Solutions, Digital Mojo, Digital 360, Digital Shout, 3DM Agency, FruitBowl Digital, 8 Views, Web Rocz, Growlive
- **Branding:** Emblix Solutions, Outline Media, White Thoughts & Branding, DN Designs, Janrise, Marks & Methods, We Are Very, The Go-To Guy
- **Directories:** Clutch, DesignRush
- Digital Mojo was seen in more than one search surface.

These are observations at one point in time, not fixed rankings. They must be separated into organic, sponsored, Maps, social and directory results before any comparison.

## Candidate URLs to verify

| Candidate | URL | Status |
|---|---|---|
| Galaxy Tech Solutions | https://galaxytechsolutions.com/best-digital-marketing-company-in-hyderabad/ | not opened |
| Digital Mojo | https://digitalmojo.in/ | not opened |
| Emblix Solutions | https://www.emblixsolutions.com/ | not opened |
| Marks & Methods | https://www.marksandmethods.com/ | not opened |
| Janrise | https://janrise.in/ | not opened |
| DN Designs | https://dndesigns.co.in/ | not opened |

No external browsing/account access was available for this task, and the specification forbids copying competitor content or presenting paid results as organic.

## Manual research workflow (free, no restricted scraping)

1. Use a clean, India-located browser profile. Disable personalisation where possible; note the date, device and location.
2. For each priority keyword in `keyword-map.csv`, capture the top 10 organic results, any sponsored block, the Maps pack and video/social results separately (screenshot or save HTML).
3. Record the **ranking URL** (not just the domain), title, H1, meta description, page type and the date.
4. Visit each ranking page and note: services described, proof used (and whether it is verifiable), local relevance, internal links, FAQ, contact conversion path, mobile layout and approximate page weight.
5. Check architecture: does the ranking page target one intent, or is it a generic homepage? Are service pages distinct?
6. Where tools are available (Search Console, Ahrefs/SEMrush, PageSpeed), add impressions/clicks, referring domains, Core Web Vitals. Otherwise leave the fields **unknown** - never zero.
7. Compare DigiVoxel: what is genuinely different (creative production + brand strategy + media planning in one team)? Do not invent differentiators; list only what the company can support.
8. Record gaps as opportunities with an owner and evidence link. Do not create city doorway pages or unsupported "best/top" claims.

## What DigiVoxel can already differentiate on (source-supported)

- One integrated offer across brand strategy, visual identity, digital/performance/social marketing, SEO and media planning.
- A strong creative identity and portfolio presentation.
- Service-detail pages with distinct intents rather than one generic page.

These are positioning hypotheses until keyword volume, SERP intent and actual demand are verified.

## Next actions

- Obtain management approval for Hyderabad targeting and the service list before optimising for location terms.
- Run the workflow above for the branding cluster first (it showed lower difficulty than digital marketing in the preliminary data).
- Add verified rows to this file with dates and evidence, and keep unknown fields blank.
