# Responsive design system and visual refinement

**Date:** 15 December 2026
**Scope:** responsive presentation only. No copy, content, artwork, media, brand colour, font family, desktop styling, SEO or analytics was changed.

## Limitations

- No approved responsive reference images were supplied in this session; compositions were judged from measured rendering and the existing creative direction.
- Testing used Chrome DevTools emulation. Real iOS Safari, Android Chrome, address-bar collapse and soft-keyboard behaviour were not available.
- Lighthouse is not installed; performance statements are limited to measured page heights, asset sizes and the existing Chrome diagnostics.

## Audit findings and root causes

| Finding | Root cause |
|---|---|
| Excessive vertical whitespace on phones | Desktop section paddings (110-140px) remained active below 810px; only a few sections had mobile overrides |
| Services section dominated the page | `.services` keeps `470vh` (desktop) and `380vh` (phone) while a 100vh sticky child is pinned - 2,500-3,900px of scroll for one section |
| Tablet looked like a large phone | The phone breakpoint is 809.98px, so 768px lost the two-column bento, process and contact layouts that exist at 810-1199px |
| Footer stacked at every size below 1200 | One `1fr` grid rule applied from 1199px down |
| Hero copy hugged the top on phones | A column flex row with `justify-content: space-between`; increasing padding was the only previous lever |
| Typography hierarchy flattened | `.h-xl` was a single 46px value across all phone widths |

## Responsive system

| Viewport band | Horizontal padding | Section rhythm | Type | Layout |
|---|---|---|---|---|
| ≤640px (phone) | 20px | `clamp(48px, 10vw, 64px)` | `.h-xl` `clamp(40px, 11.5vw, 52px)` | Single column, hero copy vertically centred |
| 641-809px (large phone / small tablet) | 20px | same mobile rhythm | same | Two-column Process, FAQ and contact form |
| 810-1199px (tablet) | 40px | `clamp(64px, 8vw, 96px)` | 64px `.h-xl` | Two-column footer base; dedicated hero scale; Services 300vh |
| ≥1200px (desktop) | 7.5vw (9vw ≥1600) | unchanged | unchanged | Approved desktop layout |

Breakpoints follow existing architecture: 810px is where `--pad` changes and the header becomes 72px; 1200px is where the desktop navigation and hero vertical menu appear. No new breakpoint was invented.

### Section-specific decisions

- **Hero:** the phone copy group is vertically distributed between header and wordmark with `justify-content: center` instead of extra top padding; 375px places it at y=180 with the wordmark at y=587. Tablet (641-1199) gets its own type scale (`clamp(52px, 6.6vw, 78px)` heading), 60vw copy width and 70% wordmark.
- **Services:** scroll travel reduced from 380vh to 240vh on phones and from 470vh to 300vh on tablets. The cylinder still maps section progress 0-1 and was verified at p=0/0.5/1 (5 visible labels at mid-scroll, rotating transforms intact). Request Pricing and the background gradient are untouched.
- **Images/Videos/Work:** existing galleries preserved; the Videos capsule row from the previous round remains fluid at every width.
- **Process/FAQ/Contact:** two-column layouts are used from 641px; single column below. FAQ artwork keeps its 170×160 optical regions.
- **Footer:** two-column base from 641px (centre wordmark spanning both columns, contact left, clock right), and the approved single-column centred composition on phones.
- **Navigation:** existing 1200px transition retained; the mobile menu remains the only navigation below it.

## Measured results (Chrome emulation)

| Viewport | Page height | Horizontal overflow | Services height (live) | Grid state |
|---|---:|---:|---:|---|
| 375×667 | 12,198px | 0 | 1,601px (was 2,533px) | 1 column |
| 768×1024 | 11,367px | 0 | 2,457px (was 3,891px) | 2 columns (Process, FAQ, form, footer) |
| 1024×768 | - | 0 | 2,304px (was 3,609px) | 2 columns + tablet hero |
| 1440×900 | - | 0 | 4,230px (unchanged) | approved desktop |

Full-page height including the footer (same build, captured at matching widths): 390px 12,902 → 12,400 (-502); 768px 13,134 → 11,329 (-1,805); 1024px 13,910 → 13,473 (-437).

Hero at 375: copy 20..348px, y=180-459, wordmark 20..315 at y=587 - no overlap. Tablet 768: copy 20..480 at y=350, wordmark 20..530 at y=895 - no overlap.

## Preserved

- All page text, headings, FAQ content, statistics, service names, legal copy and links (text diff of all 19 built pages: none; sitemap byte-identical).
- Original animations, media, illustrations, colours and fonts.
- Desktop composition: 16 key elements compared at 1440×900 against the pre-change build - 0 differences.
- SEO metadata, structured data, analytics placeholders and consent.

## Files modified

- `src/styles/style.css` - responsive system block (mobile rhythm, tablet hero, two-column tablet layouts, footer tablet base, reduced Services travel).
- `docs/RESPONSIVE_SYSTEM.md`, `docs/CHANGELOG.md`, `docs/QA_REPORT.md` - documentation.

## Screenshots (`docs/screenshots/`)

- Mobile full page: `responsive-before-390x844-full.png`, `responsive-after-390x844-full.png`.
- Tablet portrait: `responsive-before-768x1024-full.png`, `responsive-after-768x1024-full.png`.
- Tablet/desktop landscape: `responsive-before-1024x768-full.png`, `responsive-after-1024x768-full.png`.

## Remaining limitations

- Reference-composition parity is unverified without the approved responsive mockups.
- Real-device Safari/iOS and Android Chrome, orientation changes and soft keyboard remain untested.
- The Instagram/X social links remain placeholders without official URLs.
- No deployment was made.

## Rollback

`%TEMP%\opencode\digivoxel-backup-20261215-151702-pre-responsive-system`
