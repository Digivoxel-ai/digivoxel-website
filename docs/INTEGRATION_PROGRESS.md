# Selective integration progress

**Updated:** 17 December 2026
**Workspace:** `C:\Users\Mengarthi Udaycharan\Downloads\digivoxel-website\digivoxel-release`
**Branch:** `integration/website-finalization`
**Baseline:** `c67b8b5` (latest reviewed origin/main)
**Common base:** `f97fd33`
**Working tree at start of this session:** clean (0 entries)

## Workspaces

| Workspace | Role | State |
|---|---|---|
| `digivoxel-website` | Original local implementation | 63 uncommitted entries - **read only** |
| `digivoxel-integration` | Backup copy of the above | Preserved |
| `digivoxel-release` | This workspace, clean remote baseline | Only workspace to modify |

## Progress

| Phase | Status |
|---|---|
| 0. Repository audit | COMPLETE |
| 1. About page integration | COMPLETE - approved About page, About CSS (12,080 bytes filtered), timeline module, portfolio config/assets and internal-page navbar fix integrated into `digivoxel-release` |
| 2. Services and portfolio integration | NOT STARTED |
| 3. Shared CSS and JavaScript reconciliation | PARTIAL - About-specific CSS and the internal-page header hunk merged into the colleague's files without wholesale replacement |
| 4. Analytics and SEO integration | NOT STARTED |
| 5. PHP backend integration | NOT STARTED |
| 6. Build and regression testing | PARTIAL - release build PASS; `npm test` 33/33 + 8/8; static audit PASS; browser screenshots captured at 1440/390 for About and Home; full browser suite not yet run |

No source file in this workspace has been modified yet. This document is the only addition.

## Must preserve from c67b8b5 (colleague)

Landing page and hero, background media, panda mascot and voice, audio assets, homepage wordmark, hero CTA, scroll-down indicator, automatic flipbook, homepage animations, navigation appearance/behaviour, contact anchor scrolling, non-About responsive work, motion accessibility.

**Only the About page redesign may be replaced.**

## Source files to bring from `digivoxel-website` (mine)

- `src/pages/company.js` (approved About)
- `src/client/about-timeline.js`
- `src/pages/services.js`, `src/pages/work.js`
- `src/content/portfolio.js`, `src/content/service-experience.js`
- `src/components/contact.js`
- `src/client/portfolio-slider.js`
- `src/config/integrations.json` (analytics IDs)
- `src/server/**` (backend, migrations, worker, Composer manifest) plus `vendor/` if needed
- `src/styles/style.css` - **extract only my scoped blocks**, never copy wholesale
- `src/client/main.js` - **merge hunk by hunk**, never copy wholesale

## Reconciliation rules

1. `git diff f97fd33 c67b8b5 -- <file>` shows the colleague's changes.
2. `git diff f97fd33 -- <file>` in the original workspace shows mine.
3. Keep his landing/panda/navigation hunks; add my About/portfolio/contact/analytics hunks.
4. Run `node scripts/build.js` after each phase.
5. Run `npm test`, `npm run audit` and `node scripts/browser-test.js`.

## Known environment facts

- No GSAP/React in the project; my About timeline uses one rAF scroll pass.
- PHP, MySQL, Composer and the PHP server are available on this machine but not on the shell PATH; the running PHP server listens on `127.0.0.1:3000`.
- Search Console verification file: `google791a42a05d4e92a9.html`.
- Analytics IDs (public): GTM-5GTCV4WH, G-S0H3TR8VTN, Clarity zuc23id862 (Clarity via GTM).
- `.env` files, keys, dumps, logs and QA screenshots are git-ignored.

## Resume instructions

Re-open this workspace in a session with full context, complete Phases 1-6 in order, update this table after each phase, and stop before any commit, push or deployment.
