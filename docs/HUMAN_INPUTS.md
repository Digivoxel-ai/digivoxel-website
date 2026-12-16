# Human inputs and approval gates

One practical checklist for management and the account owner. Nothing here can be completed by code alone. Do **not** send passwords, OTPs, card numbers or private keys; access should be delegated (invite/role) and server secrets delivered directly to the hosting administrator.

Status values: `OPEN` (needs a decision/action), `PARTIAL` (some evidence exists), `DONE` only when verified.

| Priority | Human input | Why / local fallback | Blocked task | Required? | Status | Next action / owner |
|---|---|---|---|---|---|---|
| P0 | Senior approves the latest design, current service list and Hyderabad targeting | Neutral, truthful copy is used until confirmed; no invented offerings or city claims | Location-led titles/H1, local SEO, GBP | Required | PARTIAL | Hyderabad targeting was instructed on 14 Dec 2026 and is implemented in titles/H1/content. Design and final service list still need sign-off; no office address is claimed (senior owner) |
| P0 | Verify the homepage client statistics restored from the original design | The original "Our Clients" cards say 50+ brands, 220+ projects, 500M+ impressions and "10+ years" while another line says "since 2019". They are restored locally at management's request but are unverified and internally contradictory | Production release | Required | OPEN | Management must confirm each figure with evidence, correct it, or remove it before deployment |
| P0 | Case-study removal scope and portfolio rights/claims | Only the hero teaser was removed; legacy URLs are preserved and labelled "Portfolio piece" | Naming clients, restoring dates/metrics, removing pages | Required | OPEN | Decide: keep, rename, or remove/migrate each `/cases/` URL (senior) |
| P0 | Legal entity, privacy controller/contact, official business details | Existing legal pages kept and made accurate for the inactive build; draft only | Tracking activation, policy publication | Required | OPEN | Provide exact legal name, address (if to be published), privacy contact |
| P0 | Verify business phone, WhatsApp account and lead recipient | Phone shown as source-observed; WhatsApp hidden (`enabled=false, verified=false`) | WhatsApp links, release build | Required | OPEN | Confirm ownership of +91 89196 23252 and the WhatsApp number |
| P0 | Hosting/cPanel and DNS delegated access; staging/backup approval | No deployment attempted; `.htaccess` prepared | Deploy, redirects, HTTPS/www tests | Required | OPEN | Grant delegated access; confirm production origin `https://www.digivoxel.in` |
| P0 | Real browser review on laptop and mobile + server mail verification | Chrome headless automated checks passed; no real devices/Apple Safari/PHP | Production-readiness sign-off | Required | OPEN | Test on real devices; verify mail on staging |
| P1 | Company-owned Google account + existing Search Console property | Verification meta support is built; token empty | Ownership verification, sitemap submission, stale-index investigation | Required | OPEN | Provide property access + verification token (HTML or DNS) |
| P1 | Approved GTM Web container and GA4 property | Full inactive architecture and tests exist; IDs empty | Real analytics, Tag Assistant, DebugView | Required | OPEN | Provide company-owned `GTM-…` and `G-…`, container review |
| P1 | Privacy/consent approval including retention and vendor usage | Consent system implemented and tested offline; `privacyApproved=false` | Enabling any analytics/replay | Required | OPEN | Legal/privacy owner reviews `docs/PRIVACY_APPROVAL_DRAFT.md` |
| P1 | GBP ownership/eligibility, address and public profile URL | No fake address or local schema; link hidden | LocalBusiness schema/profile link | Required | OPEN | Confirm eligibility and verified profile URL |
| P2 | Official LinkedIn, Instagram, Facebook, X and YouTube URLs | Empty socials are hidden; icons and validation ready | `sameAs` schema, social links/events | Optional | OPEN | Supply company-managed HTTPS profile URLs |
| P2 | Clarity project + separate replay approval/masking | ID empty, replay disabled, consent switch disabled | Session replay | Optional | OPEN | Decide whether replay is allowed at all |
| P2 | Bing Webmaster Tools ownership/token | Verification meta supported; token empty | Bing submission | Optional | OPEN | Provide `msvalidate.01` content or import from GSC |
| P2 | Keyword/competitor research and actual business priorities | Preliminary user-supplied ranges recorded; unknowns stay blank | Content roadmap, priority pages | Required for SEO | PARTIAL | Keyword master received 14 Dec 2026 and merged into `docs/keyword-map.csv` (82 rows). Ahrefs backlink, PageSpeed and SERP evidence recorded in `docs/competitor-gap.md`; live SERP validation remains manual |
| P3 | Authorized Looker Studio report and data-source permission | URL field exists but is never rendered | Reporting dashboard | Optional | OPEN | Share the private report with authorized staff |
| P3 | CRM provider, routing, retention and secure credential provisioning | Adapter contract documented; disabled; build rejects enablement | Server idempotency, CRM delivery | Optional | OPEN | Choose provider; deliver secret via hosting environment only |

## Exact open questions (copy/paste for management)

1. Which legal entity and privacy contact should appear on the Privacy Policy and Terms?
2. Is Hyderabad the approved market positioning, and may it appear in titles/H1 without claiming an office address?
3. Which of the four `/cases/` entries are real client work, which are concepts, and may client names/outcomes be published?
4. Is the phone number `+91 89196 23252` owned by the company, and is the WhatsApp account `918919623252` active and company-managed?
5. Which mailbox receives enquiries, and who is authorised to send mail as `digivoxel.in`?
6. Are analytics and session replay approved? If replay is approved, what retention and masking rules apply?
7. Does the company have a verified Google Business Profile, and what address/category/hours are approved?
8. Which CRM (if any) will receive leads, and what retention applies?
9. Who owns the hosting/DNS and can provide delegated access for staging and deployment?

## Agent-side status

- Everything not requiring external credentials has been implemented and tested locally (see `docs/QA_REPORT.md`).
- External integrations remain inactive; no accounts were created and no messages were sent.
- Production deployment is a separate gate after the P0 items are resolved.
