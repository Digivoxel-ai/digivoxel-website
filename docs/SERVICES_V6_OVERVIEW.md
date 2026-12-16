# Services overview V6 implementation

**Date:** 15 December 2026
**Scope:** the standalone Services overview page (`/services/`) only. The homepage `#services` cylinder, shared header/footer, all eight detail pages and the backend were not changed.

## Inputs and route distinction

- Reference: `DigiVoxel_Services_Overview_V6.html` (self-contained preview with embedded base64 artwork and anchor-only navigation).
- Assets: `DigiVoxel_Service_Deliverable_Assets.zip` - approved hero plus eight WebP card illustrations and `Art_Direction.md`.
- `/services/` is the standalone directory route; the homepage `#services` section is the separate rotating cylinder and was left untouched.
- Detail URLs verified: `/services/branding/`, `/brand-strategy/`, `/visual-identity/`, `/digital-marketing/`, `/performance-marketing/`, `/social-media-marketing/`, `/seo/`, `/media-planning/`. Contact destination: `/#contact`.

## Reused from the existing project

- `layout.head/header/footer/consent/scripts`, breadcrumb, `.page-top`, `.btn`, `.dot`, reveal attributes, the existing type families and the black/charcoal/orange-red tokens.
- The existing reveal system (`data-reveal`) rather than a new scroll library. No GSAP exists in this project; none was added.
- Existing metadata, canonical, breadcrumbs and ItemList structured data.

## Implemented

- **Assets:** nine approved WebPs extracted from the bundle into `site/assets/img/services/` (hero 1280×853; eight cards 768×512) and referenced individually. No base64 in the page.
- **Hero:** V6 composition - eyebrow, large H1, summary, two group-jump links and the approved hero artwork with `mix-blend-mode: screen` so its black background merges into the page.
- **Groups:** Brand & Identity (3 cards) and Marketing & Media (5 cards), with V6 headings and group copy.
- **Cards:** whole-card keyboard-accessible links to the real detail URLs, V6 descriptions, approved artwork with meaningful alt text, charcoal surface, thin border, restrained hover (border warm-up, artwork scale, one soft light sweep). Branding is the tall featured card in group one; Digital Marketing is the full-width featured card in group two. No empty tile.
- **CTA:** one V6-style "Tell us the goal." panel linking to the real contact section.
- **Motion:** CSS transitions only for card/artwork hover; existing reveals for entrance; reduced motion disables the transitions. No new JavaScript, listener or animation loop was added for this page.
- **Responsive:** V6's two-column hero and directory collapse at 809.98px; card copy/artwork remain side by side down to 320px, with the featured card adapting as in V6.

## Verification (Chrome, DevTools Protocol)

| Width | Images | Cards | Links | CTA | H1 | Overflow | Console errors |
|---|---:|---:|---|---|---:|---:|---|
| 360 | 9/9 | 8 | 8 unique real URLs | `/#contact` | 1 | 0 | none |
| 390 | 9/9 | 8 | 8 unique real URLs | `/#contact` | 1 | 0 | none |
| 768 | 9/9 | 8 | 8 unique real URLs | `/#contact` | 1 | 0 | none |
| 1440 | 9/9 | 8 | 8 unique real URLs | `/#contact` | 1 | 0 | none |

- Group counts: Brand & Identity 3, Marketing & Media 5; two featured cards.
- Reduced motion: card and artwork `transition-duration` computes to `0s`.
- Keyboard: the first Tab reaches the visible skip link; cards use `:focus-visible` with a 2px orange outline and the same artwork light sweep.
- No images are broken; no horizontal overflow at any tested width.

## Checks

- Build: 19 pages (18 indexable), tracking inactive.
- `npm test`: 33/33 offline integration + 8/8 build tests.
- `npm run audit`: PASS - 19 pages, 588 internal links, 405 local assets, 37 fragment links, 54 external links, 0 errors.
- `node scripts/browser-test.js`: **63/63 Chrome checks passed** on the final build.

## Screenshots (`docs/screenshots/`)

`services-v6-360.png`, `services-v6-390.png`, `services-v6-768.png`, `services-v6-1440.png`.

## Differences from V6 and the homepage reference

- The project's real header, footer, breadcrumb and consent UI replace V6's preview chrome and design-notes dialog.
- Cards link to the eight production service pages instead of V6's in-page anchors; group jumps use the real section ids.
- The existing intro paragraph is preserved instead of V6's shorter summary; the H1 uses V6's "Build your brand. Grow demand." while the SEO title, description and canonical are unchanged.
- V6's embedded artwork is replaced by the approved standalone WebP files.
- No approved homepage screenshot was supplied in this session; the existing homepage type/colour tokens were reused.

## Files modified

- `src/pages/services.js` - Services overview hero, groups, cards and CTA.
- `src/styles/style.css` - scoped `.services-v6` / `.svc-v6-*` / `.svc-dir-*` styles.
- `site/assets/img/services/*.webp` - nine approved assets (new).
- `docs/SERVICES_V6_OVERVIEW.md`, `docs/CHANGELOG.md`, `docs/QA_REPORT.md` - documentation.

## Remaining limitations

- The V6 HTML is a design preview; no pixel-diff tool or reference screenshot was available in-session.
- Real iOS Safari / Android Chrome were not tested.
- The illustrations are approved AI-generated deliverable artwork, not client projects.
- No deployment was made.

## Rollback

`%TEMP%\opencode\digivoxel-backup-20261215-165956-pre-services-v6`
