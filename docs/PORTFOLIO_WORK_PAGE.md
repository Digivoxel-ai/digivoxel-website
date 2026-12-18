# Our Work page - portfolio implementation status

**Date:** 16 December 2026

## Implemented

- Rebuilt `/cases/` as an editorial portfolio page: existing breadcrumb and `Our Work.` heading, concise introduction, Creative Explorations section and an enquiry CTA linking to the existing contact section. The old long card list was removed; all four case-study routes and their artwork remain.
- `src/content/portfolio.js` is the reusable configuration: featured projects, publication flags, contribution notes, live URLs and exploration slides. Adding art + an entry + a rebuild is enough for a future project.
- Vanilla Creative Explorations carousel (`src/client/portfolio-slider.js`) over the four authentic existing covers:
  - independent state per carousel instance;
  - direct dot selection to the selected index;
  - previous/next arrows and ArrowLeft/ArrowRight when focused;
  - horizontal drag/swipe without blocking vertical scrolling, with click suppression after a drag;
  - preloads the target image before transitioning (2.5s fallback keeps the HTML image);
  - updates title, category, counter, active dot and View case link together;
  - reduced-motion crossfade removal;
  - single-image projects hide the controls automatically.
- All project metadata is normal HTML outside the artwork. External featured links are prepared with `rel="noopener noreferrer"`.

## Blocked

- **Morph Slider / Melt shader:** the supplied `MorphSlider` JavaScript, CSS and screenshots are not present in this session, and no OGL/GLSL engine exists in the project. The carousel therefore uses a restrained opacity transition, not the requested GPU melt. No shader was invented or claimed.
- **Woah! and DealDirect featured showcases:** authentic artwork is not in the repository or Downloads, and both projects are unapproved for publication (`publicationApproved: false`). Per the specification, unapproved projects are excluded from the generated page. The data entries are ready (correct titles, categories, descriptions, live URLs and contribution caveats) so they can be enabled when the senior designer supplies approved Figma/PDF exports and management confirms attribution.
- **Multiple WebGL instances, context-loss fallback, GPU disposal and melt performance comparison:** not applicable until a shader engine is approved and integrated.

## Deferred

- Figma/PDF ingestion workflow: documented in the configuration structure; actual files were not supplied.
- Melt transition recording/GIF.

## Verification

- Build: 19 pages (18 indexable).
- `npm test`: 33/33 integration + 8/8 build tests.
- `npm run audit`: PASS, 0 errors.
- Browser regression: see final report.
- Screenshots: `docs/screenshots/work-after-1440.png`, `work-after-390.png`.

## Missing assets / approvals

- Woah!: approved brand photography, packaging and identity exports; exact DigiVoxel contribution; publication permission.
- DealDirect: approved desktop/mobile UI screens; confirmed contribution labels; publication permission.
- MorphSlider source, CSS, license notice and reference screenshots.

## Update - featured showcases in local preview

Both Woah! and DealDirect now render as independent two-slide showcases using authentic captures of their public websites (desktop 1440×900 and mobile 390×844). Original PNG captures are retained privately in `docs/portfolio-sources/`; optimized WebP derivatives are in `site/assets/img/portfolio/`. Publication approval is still pending and is flagged internally on the page. The Melt shader remains blocked (no supplied source); the transition is a crossfade.
