# Individual service page design progress

**Rule:** one page at a time; a page is only implemented after its direction is approved.

| # | Service | URL | Status |
|---|---|---|---|
| 1 | Branding | `/services/branding/` | **Direction presented - awaiting approval** (previews: `docs/previews/branding-direction.html`, `docs/screenshots/branding-direction-1440.png`, `-768.png`, `-390.png`) |
| 2 | Brand Strategy | `/services/brand-strategy/` | Not started |
| 3 | Visual Identity | `/services/visual-identity/` | Not started |
| 4 | Digital Marketing | `/services/digital-marketing/` | Not started |
| 5 | Performance Marketing | `/services/performance-marketing/` | Not started |
| 6 | Social Media Marketing | `/services/social-media-marketing/` | Not started |
| 7 | SEO & Growth | `/services/seo/` | Not started |
| 8 | Media Planning | `/services/media-planning/` | Not started |

## Branding - existing design audit

- Shared detail template: breadcrumb, group eyebrow, H1, intro, CTA, "who it's for", one split example, five deliverables, four process stages, Hyderabad note, mid CTA, four FAQs, related services and a final CTA.
- Strengths: clear reading order, one H1, real content, semantic HTML, matching brand type/colour.
- Limitations: the example is a small three-column text block; there is no visual demonstration of the idea-to-identity transformation; the page reads as a well-structured template rather than an art-directed branding experience; no construction, type, colour or application specimens.

## Branding - direction

**Concept: "From Idea to Identity" as one continuous specimen sheet.**

The page behaves like an annotated identity bench. A single thin orange registration line connects four stages - Idea, Language, Mark, System - and the specimen beside the narrative changes as each stage enters view. Instead of eight unrelated cards, each section keeps what the previous one decided.

**Visual storytelling**

1. **Hero:** existing H1 and intro preserved; right side is a construction board (grid, optical circles, a mark being built, clear-space annotation).
2. **The transformation rail:** four editorial stages with one specimen each (idea mark, message line, mark lockup, palette/type).
3. **The mark:** a construction diagram with 8pt grid, optical cap, clear space and one-colour/reversed behaviour.
4. **The system:** type specimen in the project's real fonts, colour roles and a pattern strip.
5. **The world:** clearly labelled illustrative applications (launch campaign, print system, digital kit) - never presented as client work.
6. **Existing content below:** deliverables, process, Hyderabad note, FAQs, related services and enquiry CTA restyled editorially, with every sentence preserved.

**Responsive composition**

- Desktop: asymmetric editorial grid (copy 52%, specimen 48%), 12-column registration line, generous 96-140px section rhythm.
- Tablet: two columns retained down to 768px; specimen drops beneath the copy between 768-1024px when the text column would fall below 300px.
- Mobile: single reading order - eyebrow, H1, intro, CTA, specimen, stages, mark, system, applications; reduced specimen heights, no pinned scroll, 20px insets.

**Motion**

- Existing reveal system for entrances.
- Stage specimen changes driven by one IntersectionObserver on the four stage blocks (no per-frame work), transitioning opacity/transform only.
- Registration line draws with CSS `animation-timeline: scroll()` where supported, static otherwise.
- Mark construction uses a one-shot `stroke-dashoffset` transition when revealed.
- Full `prefers-reduced-motion` fallback: all specimens visible, no drawing or transitions.

**Performance**

- No new dependency; no GSAP/Three.js added (GSAP is not present in this project).
- One observer, CSS transitions on transform/opacity, no new images - the specimens are inline SVG/CSS using existing fonts and palette.
- Existing wordmark and media assets reused.

**SEO preservation**

- URL, H1, intro, FAQs, CTA wording, canonical, structured data and indexability unchanged. New visual sections use decorative `aria-hidden` specimens and keep all meaningful copy in HTML.

## Proposed files after approval

- `src/pages/services.js` - Branding-only composition branch.
- `src/styles/style.css` - scoped `.service-branding` block.
- `src/content/service-experience.js` - Branding specimen labels only if needed.
- This progress document.

No service page source was modified for this direction.
