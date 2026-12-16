# DigiVoxel - Integration setup and activation

**Current state:** no account has been created, no production deployment has occurred, and no tracking is active. All shipped IDs and URLs are empty. Mock IDs exist only inside isolated automated tests, never in the shipped configuration.

A successful build proves only that the source is coherent. It does not prove vendor ownership, privacy compliance, mail delivery, Core Web Vitals or rankings.

## 1. Run locally

```sh
npm run build
npm run dev        # http://localhost:3000 - static preview, does not execute PHP
```

The normal build disables optional measurement regardless of configured IDs. The browser runtime also requires an approved release build, the exact HTTPS production origin, an eligible page and explicit visitor consent.

To exercise the PHP endpoint you need PHP 8+ and a test mail transport. Never send real test leads. On Unix the automated suite can stub the transport:

```sh
php -l src/server/contact.php
node scripts/test-php.js
```

## 2. Public configuration

Edit `src/config/integrations.json` and `src/config/business.json`, never generated HTML. Do not put account passwords, OAuth tokens, service-account keys or CRM/mail credentials in either file. Public IDs are not secrets, but account access is still an ownership decision.

| Key | Where to obtain it | Rule |
|---|---|---|
| `googleVerificationToken` | Search Console → Add property → URL prefix `https://www.digivoxel.in/` → HTML tag | Copy only the `content` value of `google-site-verification`. A Domain property uses DNS TXT instead - do not paste a DNS token here. |
| `gtmContainerId` | tagmanager.google.com → company Web container | `GTM-…`; leave empty until the container is approved. |
| `ga4MeasurementId` | analytics.google.com → Admin → Data streams → Web stream | `G-…`, not the numeric property ID. |
| `clarityProjectId` | clarity.microsoft.com → company project → Setup | Alphanumeric project ID. Leave empty to disable replay. |
| `bingVerificationToken` | bing.com/webmasters → Add site → HTML meta tag | `msvalidate.01` content value, or import the verified Search Console property. |
| `businessProfileUrl` | Google Business Profile (verified listing) | Public HTTPS Maps/profile link. No embedded map or script. |
| `socials.*` | Official company pages | Full HTTPS profile URLs only; platform homepages are rejected. Empty hides the icon. |
| `lookerStudioReportUrl` | Approved private Looker report | Recorded for administrators; never rendered publicly. |
| `crm.provider` | Management decision | Keep `crm.enabled=false` until a provider adapter exists and is tested. |
| `trackingEnabled`, `privacyApproved`, `containerReviewed`, `clarityPrivacyReviewed` | Management/engineering approval | All must be true before a release build can activate measurement. |
| `consentVersion` | Internal policy version | Increase when vendors, categories, purposes or cookie duration materially change; visitors are re-prompted. |

`business.json` holds the public trade name, origin, email, phone, WhatsApp state and server-only mail settings. The `server` block (recipient, sender, rate-limit directory, trusted proxies) is stripped from published HTML.

## 3. Release gates

Normal build (`npm run build`): optional measurement is forced off. Verification meta tags and approved social/profile links are still emitted because they are not tracking scripts.

Release candidate (`npm run build:release`): may activate measurement only when **all** of these hold:

1. `trackingEnabled=true`
2. `privacyApproved=true`
3. `containerReviewed=true`
4. Valid `gtmContainerId` **and** `ga4MeasurementId`
5. `clarityPrivacyReviewed=true` if a Clarity project ID is configured
6. The runtime origin equals `business.canonicalOrigin`
7. The visitor has explicitly granted analytics (and separately replay)
8. The page is eligible (legal, error and query-bearing URLs are excluded)

Any missing gate fails the build with an actionable error. CRM stays disabled until a provider adapter exists; the build rejects `crm.enabled=true`.

## 4. Consent behaviour (Basic Consent Mode v2)

- Consent defaults are queued inline in `<head>` before any optional vendor: `analytics_storage`, `ad_storage`, `ad_user_data`, `ad_personalization`, `functionality_storage` and `personalization_storage` denied; `security_storage` granted; `ads_data_redaction=true`; `url_passthrough=false`.
- Advertising consent stays denied in every path, including "Accept all".
- The choice is stored under `dv-cookie-preferences` as a schema marker, consent version, timestamp and two booleans only - no identifier - and expires after 180 days or when the version changes.
- Without consent no GTM, Clarity, analytics cookie or `dv_event` is created. Nothing is replayed from before consent.
- On withdrawal the runtime sends a denial update, calls Clarity's denial API if Clarity is loaded, clears known accessible first-party analytics cookies and reloads to unload vendor scripts. JavaScript cannot recall already-sent data or all vendor-controlled cookies; use provider deletion tools for that.
- Clarity requires a second, separate replay opt-in. Replay is never granted by analytics consent alone.

## 5. GTM and GA4 setup (external - do not publish from this task)

1. Use the company-owned Google account, an approved Web container and GA4 web stream. Obtain real `GTM-…` and `G-…` IDs. Do not add a second default snippet.
2. Create GTM Data Layer variables (version 2) for every key below.
3. Triggers: Custom Event `dv_measurement_ready` and Custom Event `dv_event`. Do not add All Pages, DOM Ready, History Change, Click or Form triggers for the same events.
4. Google tag: ID `{{DLV - dv_ga4_id}}`, trigger `dv_measurement_ready`, require `analytics_storage`; set `send_page_view=false`, `allow_google_signals=false`, `allow_ad_personalization_signals=false`, `page_location`, `page_title` and `page_referrer` from the fixed DLVs.
5. GA4 event tag: Measurement ID `{{DLV - dv_ga4_id}}`, Event Name `{{DLV - dv_event_name}}`, trigger `dv_event`, require analytics consent, allowlist `^(page_view|service_view|portfolio_view|whatsapp_click|click_to_call|email_click|cta_click|form_start|form_error|generate_lead|social_click)$`. Map the parameters below. Do not use built-in Click URL, Form Text, Page URL, Referrer or user-provided data variables.
6. In GA4 disable Enhanced Measurement (including automatic page views, form and click events), Google signals, user-provided data and advertising features. Create event-scoped custom dimensions for `page_type`, `service_slug`, `portfolio_slug`, `placement`, `cta_action`, `error_reason`, `social_platform`. Mark `generate_lead` as a key event. Never mark clicks or errors as leads.
7. Preview with synthetic data, inspect consent state, tag order and network requests, then let the owner publish the reviewed container.

| DLV key | Meaning |
|---|---|
| `dv_ga4_id`, `dv_clarity_id`, `dv_replay_allowed` | Ready-event values |
| `dv_event_name` | GA4 event name |
| `dv_page_location`, `dv_page_title`, `dv_page_referrer` | Fixed canonical context (referrer always empty) |
| `dv_page_type`, `dv_service`, `dv_portfolio` | Page category and slugs |
| `dv_placement`, `dv_action`, `dv_reason`, `dv_platform` | Categorical interaction values, blank if not applicable |

## 6. Event contract

| Event | Emitted when | Deduplication |
|---|---|---|
| `page_view` | After consent, once per eligible document | Once/document |
| `service_view` | Service detail page, after page_view | Once/document |
| `portfolio_view` | Work detail page, after page_view | Once/document |
| `whatsapp_click` | Verified WhatsApp link clicked | Per click |
| `click_to_call` | `tel:` link clicked | Per click |
| `email_click` | `mailto:` link clicked | Per click |
| `cta_click` | Enquiry/work/services CTA clicked | Per click |
| `form_start` | First interaction with the enquiry form | Once/form lifecycle |
| `form_error` | Validation, rejection, timeout or server/network failure | Per failed attempt |
| `generate_lead` | PHP accepted the message and returned an opaque `lead_id` | Once per `lead_id` in the document |
| `social_click` | Configured official social link clicked | Per click |
| `book_consultation` | Reserved - not emitted | No booking system exists |

`generate_lead` means "the mail transport accepted the enquiry", not inbox delivery, qualification or revenue. The `lead_id` itself is never sent to analytics. No form value, URL query, referrer, raw error text or user identifier enters the data layer.

Attribution limitation: query-bearing URLs (including UTM-tagged visits) are deliberately excluded. Safe campaign attribution needs an allowlisted design and privacy review before it is added.

## 7. Clarity (replay) - external, disabled

Use Clarity only through GTM after separate replay approval. Create a GTM trigger on `dv_measurement_ready` with `dv_replay_allowed=true` and a non-empty validated `dv_clarity_id`; require analytics consent in the tag settings. Install exactly one official Clarity template (or one reviewed custom template), never a direct script in the site. Configure strict masking, keep form fields masked, do not enable user identification or unmasking. Reject or analytics-only consent must produce no Clarity script or request. Withdraw replay must stop future recording after reload. Inspect actual recordings and network payloads before enabling.

## 8. Search Console, Bing, Business Profile, Looker Studio

- **Search Console:** reuse an existing property if possible. URL-prefix verification uses `googleVerificationToken`; Domain verification uses DNS TXT (outside this config). After an authorised deploy, verify, submit `https://www.digivoxel.in/sitemap.xml`, inspect the homepage and service pages, and compare indexed vs live titles/canonicals. Old Framer/GrowthLab search snippets must be investigated, not assumed.
- **Bing Webmaster Tools:** verify with `bingVerificationToken` or import Search Console, then submit the same sitemap.
- **Google Business Profile:** confirm eligibility, real name/address/phone/hours and ownership before adding `businessProfileUrl`. No fake address, hours, reviews or local schema.
- **Looker Studio:** create a private report from approved GA4/Search Console data sources. Record its URL in `lookerStudioReportUrl`; it is never rendered on the website.

## 9. CRM readiness (disabled)

`src/server/contact.php` contains the documented `deliverLead(array $lead, string $idempotencyKey)` boundary returning an explicit `accepted | retryable | rejected` outcome. It is intentionally not wired and always rejects with `crm_not_configured`. To activate later: management selects a provider, privacy/retention are approved, the adapter uses a company secret from the environment (`DIGIVOXEL_CRM_SECRET`), TLS, an allowlisted endpoint, timeouts, retries and deduplication. Build validation refuses `crm.enabled=true` until that adapter exists and is tested. No CRM data may enter analytics.

Server-side idempotency for repeated mail submissions is **not implemented**: there is no tested durable store on the current host. The client disables the button in flight and deduplicates the response by `lead_id`; duplicate server requests remain a release decision.

## 10. WhatsApp, phone and mail

- Phone/WhatsApp values are source-observed, not verified: `+91 89196 23252`, WhatsApp candidate `918919623252`.
- `whatsapp.enabled=false` and `verified=false` until the company confirms ownership. Release builds refuse an enabled but unverified WhatsApp link.
- The dock shows "Discuss project" and "Call"; WhatsApp is hidden while unverified.
- Enquiry mail uses `DV_LEAD_RECIPIENT` / `DV_SENDER` when set, otherwise the values in the server block. Sender authorisation, SPF/DKIM/DMARC and inbox routing are hosting/company tasks.

## 11. Tests and rollback

```sh
npm test                  # 33 integration + 6 build/static checks
npm run audit             # static link/SEO/security audit
npm run test:php          # endpoint matrix when PHP is available
node scripts/browser-test.js   # real Chrome checks + screenshots (requires Chrome)
```

Before any deploy, back up the current web root, `.htaccess`, verification files and mail settings. To roll back: restore the previous `site/` contents (including hidden files), keep tracking disabled, and revert the GTM container to its previous version if a container change was involved. A tracking incident requires `trackingEnabled=false`, rebuild, redeploy and disabling the offending container tags - do not leave partial active tracking.
