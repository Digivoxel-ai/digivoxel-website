# Reporting framework and 30/60/90 plan

No baseline data exists yet for this project (no Search Console, GA4, GBP or CRM access). Every baseline below is **unknown**, not zero. Upcoming 30/60/90 windows are planning horizons, not delivery promises.

## Principles

- Report from actual connected sources only; never infer revenue from clicks.
- Consent and ad blockers cause missing data: **missing is not zero**.
- Separate organic, paid, Maps and social results.
- No customer names, emails, phones or lead text in GA4, Looker Studio or any public report.
- `generate_lead` means the mail transport accepted a message - not a qualified lead or revenue.
- Rankings are contextual (location, device, personalisation); no rank guarantees.

## KPI definitions

| KPI | Definition | Source | Owner | Cadence | Filters | Baseline |
|---|---|---|---|---|---|---|
| Indexable pages | Canonical public URLs intended for indexing | Build manifest + GSC | SEO | Monthly | Page | 17 intended; indexed unknown |
| Indexed pages | Pages actually indexed | Search Console | SEO | Monthly | Page | Unknown |
| Nonbranded impressions | Impressions for queries excluding "digivoxel" variants | GSC | SEO | Monthly | Query, page, device, country | Unknown |
| Nonbranded clicks / CTR | Clicks ÷ impressions for nonbranded queries | GSC | SEO | Monthly | Query, page, device | Unknown |
| Average position | GSC average position (contextual, not a rank) | GSC | SEO | Monthly | Query/page | Unknown |
| Consented organic sessions | Sessions from organic search after consent | GA4 | Marketing | Monthly | Session source/medium | Unknown |
| Service views | `service_view` per service page | GA4 | Marketing | Monthly | service_slug | Unknown |
| Contact-intent clicks | `cta_click` + `click_to_call` + `whatsapp_click` + `email_click` (documented, no double count) | GA4 | Marketing | Monthly | placement/action | Unknown |
| Accepted enquiries | `generate_lead` (server accepted, key event) | GA4 | Marketing | Monthly | Page | Unknown |
| Organic enquiry rate | Accepted enquiries ÷ consented organic sessions (same denominator, stated) | GA4 | Marketing | Monthly | Organic only | Unknown |
| Qualified leads | Leads accepted by sales after qualification | CRM | Sales | Monthly | Source | Unknown / no CRM |
| First response time | Time from enquiry receipt to first human response | CRM / inbox | Sales | Monthly | - | Unknown |
| Pipeline / revenue | Opportunity value from CRM | CRM | Sales | Monthly | Source | Unknown / not connected |
| GBP views / calls / directions | Profile interactions where available | Google Business Profile | Local | Monthly | - | Unknown / no profile |
| Broken links / crawl errors | Errors from audit and GSC | Audit + GSC | Engineering | Monthly | - | 0 in local audit |
| Core Web Vitals | LCP, INP, CLS at p75 | CrUX/GSC when live | Engineering | Monthly | Mobile/desktop | Unknown (no field data) |
| Referring domains | Relevant referring domains where a tool is available | Backlink tool | SEO | Quarterly | - | Unknown |

## 30/60/90 plan

| Window | Work | Evidence of progress (not a ranking guarantee) |
|---|---|---|
| 0-30 days | Get management approvals; verify origin/hosting; deploy approved content; Search Console/Bing ownership; real-device and mail verification; baseline capture | Verified property, submitted sitemap, documented baseline, working enquiry inbox |
| 31-60 days | Analytics activation after privacy approval; GBP verification if eligible; improve priority service/branding content; internal linking; first monthly report | Consent-clean GA4 data, GBP profile (if eligible), published content list |
| 61-90 days | Use actual query/page data to improve content and conversion; refine the enquiry flow; review competitor gaps; update keyword priorities | Before/after query and enquiry metrics with documented limitations |

## Looker Studio setup (external)

1. Create a private report with a company-owned Google account.
2. Add GA4 as a data source (consented data only) and Search Console (site impressions/clicks).
3. Pages: Overview (organic sessions, clicks, impressions, accepted enquiries), Search performance (queries/pages/devices/countries), Services, Conversion (intent clicks → enquiries, with the accepted-not-qualified caveat), Technical (indexing, CWV when available).
4. Keep sharing restricted to authorised staff. Never expose lead-level data or personal information.
5. Record the private report URL in `lookerStudioReportUrl`; the website never renders or loads it.

## Monthly report template

```text
Month / source availability:
What changed on the site:
Search (GSC): impressions, clicks, CTR, avg position - branded vs nonbranded
Traffic (GA4): consented organic sessions; service views
Conversion: intent clicks, accepted enquiries, organic enquiry rate (denominator stated)
Qualification (CRM): qualified leads, response time, pipeline - or "not connected"
Local (GBP): views, calls, directions - or "not available"
Technical: crawl errors, broken links, CWV status
What we learned / what we will do next / decisions needed
Data limitations (consent loss, no UTM attribution, no field CWV, etc.)
```
