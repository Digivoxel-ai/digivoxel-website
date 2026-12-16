# Services overview and detail-page redesign

**Date:** 15 December 2026
**Scope:** the Services hub and all eight existing service detail pages, plus their shared styles and the contact form's service preselection. No other page, animation, navigation, footer, SEO route or analytics integration was changed.

## Limitations

- No design preview or handoff file was supplied in this session, so the visual direction follows the brief and the existing DigiVoxel brand system rather than a pixel reference.
- No **approved** case study, client name, result or testimonial was available for the "one relevant work example" on the hub, so it was deliberately omitted instead of inventing one. Management can supply an approved example and it can be added as a single block.
- The new buyer-guidance copy and the example blocks are proposed copy built from the existing service catalogue. They should be reviewed by DigiVoxel before being treated as final marketing claims.
- Real-device Safari/iOS and screen-reader testing were not available.

## What was wrong

- The hub spent most of its first screen on the oversized "Services in Hyderabad" title.
- All eight services were one flat, numbered grid with identical cards, a repeated "View service" label and an incomplete final row that read as an empty tile.
- The generic Discover/Strategize/Execute/Optimize block duplicated the dedicated Process page.
- Detail pages were two generic columns (covers + approach) plus a local paragraph; they did not explain who the service is for, what an engagement looks like, or how to make a relevant enquiry.

## Hub redesign

- Compact hero with one H1: **"Brand, marketing and media services in Hyderabad."** plus one orientation sentence.
- Two visible groups:
  - **Brand & Identity** - Branding, Brand Strategy, Visual Identity.
  - **Marketing & Media** - Digital Marketing, Performance Marketing, Social Media Marketing, SEO & Growth, Media Planning.
- Eight individually bordered cards, each a single keyboard-accessible link. No numbering, no "View service", no shared 1px grid that leaves an empty cell. Titles use the existing service names; each card explains when to choose the service and closes with three short tags.
- Branding and Digital Marketing carry the longer "broad engagement" explanations; the specialists stay independently discoverable.
- One enquiry CTA. The generic process block is removed from the hub (the Process page and each detail page carry the specifics).

## Detail-page system

Every service keeps its existing URL and now follows one structure:

1. Breadcrumb.
2. Group eyebrow, one H1, short explanation.
3. Service-specific CTA (`Discuss <service>`) and a "What you receive" jump link.
4. "Who it's for".
5. A clearly labelled **illustrative example** whose composition varies by service.
6. What you receive (from the existing catalogue) with the scope note.
7. How the work runs (existing four-stage approach).
8. Hyderabad note.
9. Mid-page service CTA.
10. FAQs (existing plus one new decision-level question) as native `<details>` accordions.
11. Related services and an all-services link.
12. Final enquiry CTA.

| Service | Example composition |
|---|---|
| Branding | Split: guideline, launch asset, handover |
| Brand Strategy | Four-step chain: audience → barrier → position → sample message |
| Visual Identity | Split with logo suite/application/guidelines, palette swatches and a type specimen; hero is visual-led with a palette/type specimen, and mobile orders the copy first |
| Digital Marketing | Discover → compare → enquire, linking to the SEO and Performance pages |
| Performance Marketing | Ad click → enquiry → qualified lead, with the CRM/sales-feedback caveat |
| Social Media Marketing | Short video, carousel and discussion post, each with a purpose |
| SEO & Growth | Finding → recommended action, plus a keyword-to-page example |
| Media Planning | Build-up / launch / follow-up schedule with budget roles and review points |

## Contact flow

Service CTAs link to `/?service=<slug>#contact`. The existing contact form script reads `service` from the query string and preselects the matching option in `#f-service`; a direct visit to `/#contact` keeps the empty default. The form's submission, validation and tracking are unchanged.

## SEO and technical preservation

- All eight service URLs, canonicals, indexability, Organization/Service/BreadcrumbList structured data and sitemap entries are unchanged.
- Every page has exactly one H1 and a semantic heading order.
- The hub title/description were updated to match the new H1 and grouping.
- No new external dependency, script or request was added.

## Files modified

- `src/pages/services.js` - hub and detail templates rebuilt; shared example renderer; service-specific CTAs.
- `src/content/service-experience.js` - new grouping, buyer guidance, tags, examples, palette/type data and one decision FAQ per service.
- `src/styles/style.css` - scoped `SERVICES HUB + DETAIL EXPERIENCE` block.
- `src/client/main.js` - service preselection from the query string.
- `docs/SERVICES_REDESIGN.md`, `docs/CHANGELOG.md`, `docs/QA_REPORT.md` - documentation.

## Verification

| Check | Result |
|---|---|
| Hub at 1440 | 1 H1, 2 groups, 8 unique cards linking to the 8 existing URLs, 0 numbering labels, 0 "View service", 0 empty tiles, no process block, no overflow |
| All 8 detail pages at 360 | 1 H1 each, 3 breadcrumb levels, 3-4 example items, "Who it's for", 5 deliverables, 4 process stages, 4-5 openable FAQs, related services, both CTAs pointing to the correct `?service=<slug>#contact`, no horizontal overflow |
| Contact preselection | `/?service=visual-identity#contact` → "Visual Identity"; direct `/#contact` → empty default |
| Build | 19 pages (18 indexable), tracking inactive |
| `npm test` | 33/33 offline integration + 8/8 build tests |
| `npm run audit` | PASS - 19 pages, 588 internal links, 396 local assets, 35 fragment links, 54 external links, 0 errors |
| `node scripts/browser-test.js` | **63/63 Chrome checks passed**, including the hub and SEO detail page (one H1, no console errors), mobile SEO detail (no overflow), and the regenerated hub/detail screenshots |

Screenshots (`docs/screenshots/`): `services-hub-after-1440.png`, `services-hub-after-390.png`, `service-branding-after-1440.png`, `service-branding-after-390.png`, `service-visual-identity-after-390.png`, `service-seo-example-after-390.png`, `service-media-example-after-390.png`.

## Needs DigiVoxel approval

- The revised hub and buyer-guidance copy.
- The illustrative examples (they are intentionally labelled as illustrations, not results).
- An approved work example for the hub, if management wants one.
- Whether the new decision FAQs reflect policy (retainer terms, CRM access, file formats, media buying).

## Rollback

No dedicated pre-change folder copy was taken for this task. The nearest checkpoint is `%TEMP%\opencode\digivoxel-backup-20261215-155517-pre-hero-nav-type` (it predates only the hero-nav typography tweak). Targeted rollback:

1. Restore `src/pages/services.js` and `src/client/main.js` from that checkpoint.
2. Delete `src/content/service-experience.js`.
3. Remove the `SERVICES HUB + DETAIL EXPERIENCE` block from `src/styles/style.css`.
4. Run `node scripts/build.js`.
