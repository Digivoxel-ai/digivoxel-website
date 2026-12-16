# Footer refinement

**Date:** 15 December 2026
**Scope:** the shared footer component only (all pages), its social configuration, footer styles and Organization `sameAs`.
**Not touched:** homepage hero, fixed navigation, navigation hover strokes, About, Process, Services animation, Request Pricing cursor, Our Clients, portfolio content, contact form, SEO infrastructure, analytics configuration, cookie consent implementation.

## Limitations (read first)

- The approved footer design screenshot is **not available in this session**, so the result could not be pixel-compared against it. The implementation follows the written specification and preserves the existing three-column architecture.
- The approved DIGIVOXEL wordmark still exists **only as a raster** (`digivoxel-wordmark-white.webp`, 1400×255). No approved SVG is present, and the navigation concept SVG is not a brand asset. The same approved white wordmark used by the hero and navigation is reused (alpha mask + `currentColor`), so the letter geometry and waveform O are exact. A true SVG remains the correct long-term asset.

## What changed

| Area | Implementation |
|---|---|
| Wordmark | The blue Anaganaga lockup in the centre column is replaced by the standalone white DIGIVOXEL mark. Width `min(360px, 100%)` on desktop (target 330-380), 1400:255 aspect ratio, transparent, no border or padding. |
| Location | `Hyderabad, Telangana, India` replaces the generic "India" label. It is a semantic anchor to the supplied Google Maps place URL, opens in a new tab with `rel="noopener noreferrer"`, keeps the original pin and adds a small external-link arrow. No Maps iframe or JavaScript. |
| Contact | Existing verified details preserved: `anaganagadigivoxel@gmail.com` (`mailto:`) and `+91 89196 23252` (`tel:+918919623252`). The reference screenshot's different email was not copied. |
| Socials | Instagram, Facebook, LinkedIn, X in that order, directly below the contact block. 46×46px targets, 11px radius, 1px `#333333` border, transparent background, 19px pure-white inline SVG from the existing sprite (`fill: currentColor`, `stroke: none`, full opacity). Hover keeps the icon white, changes the border to `#777777`, adds a `#111111` tint over 200ms; focus-visible gets an orange outline; reduced motion removes the transition. |
| Social data | Centralised in `src/config/integrations.json` (`socials`). LinkedIn and Facebook are configured from the supplied official URLs; Instagram and X render as non-interactive, `aria-hidden` placeholders - never fabricated links. |
| Legal links | Terms & Conditions, Privacy Policy and Cookie preferences share one style: white text, no permanent underline, a 1px white underline 4px below the text (button offset accounts for its 44px target) that scales in from the left over 250ms and retracts to the right on leave. `:focus-visible` triggers the same underline; reduced motion makes it instant. Separators, destinations and the cookie-preferences dialog are unchanged. |
| Floating CTA | The bottom-right Discuss project / Call dock was removed completely: template component, every page usage, CSS (including its mobile footer padding), the IntersectionObserver visibility logic and consent/menu hiding rules. Hero CTA, pricing cursor, contact form and footer mail/phone links remain. |
| Clock | Existing live IST clock and icon preserved on the right. It now updates at each minute boundary (scheduled timeout) instead of every 15 seconds, because only hours and minutes are displayed. Timezone remains `Asia/Kolkata` via `business.location.timeZone`. |
| Services row | The standalone footer service-links row was removed. The Services section, service hub, all seven service pages, header/mobile navigation and contextual links remain; the hub still links every service page. |
| Legal bottom | Left: Terms & Conditions, Privacy Policy, Cookie preferences. Right: the existing `© DigiVoxel - The Voice of Digital.` statement. Divider and cookie-preference dialog preserved; the copyright is no longer covered by a floating CTA. |
| Preserved | Three-column structure, animated footer fan artwork/videos, agency description, vertical grid, black background, contact alignment (left column), clock position (right column). |

## Configuration

- `src/config/business.json` - added `location.footerLabel` and `location.mapsUrl`; the clock continues to use `location.label`.
- `src/config/integrations.json` - confirmed LinkedIn and Facebook profiles. Organization `sameAs` now contains exactly those verified URLs (no placeholders).

## Responsive behaviour

- Desktop keeps the original three-column grid.
- ≤1199px stacks to one column with the centre block first; contact rows, social icons and the legal bottom are centred.
- Mobile keeps a 44px+ social target, wraps the legal line and the copyright, and has no horizontal overflow.

## Performance

- No third-party social SDK, feed, Maps script or iframe; no new network request at page load.
- Social icons are inline SVG symbols already shipped with the sprite; interactions are CSS-only.
- The floating CTA removal deletes an IntersectionObserver, its per-page markup and its CSS (including the mobile footer padding), so there is less work and no hidden element left running.
- The clock no longer wakes up four times a minute; the footer mark reuses the already-loaded wordmark WebP.
- No new animation loop or event listener was added.

## Verification

```text
node scripts/browser-test.js  61/61 Chrome checks passed
npm test                      33/33 offline integration + 8/8 build tests passed
npm run audit                 PASS - 19 pages, 626 internal links, 393 local assets, 27 fragment links, 54 external links, 0 errors
```

Browser assertions cover: 360×66 white masked footer mark, Hyderabad Google Maps link with `noopener noreferrer`, LinkedIn and Facebook as the only active social destinations, four 46px slots (two placeholders), pure-white icon fill with no inherited orange stroke at full opacity, `#333333` default border, `#777777` border plus `#111111` tint on hover, IST clock on Asia/Kolkata, split legal bottom, legal underline scaling in (1.0) and retracting (0.0), no permanent underline, no floating dock, seven service pages still linked from the hub, and no mobile overflow.

Screenshots (`docs/screenshots/`): `footer-before-1440x900.png`, `footer-before-1024x768.png`, `footer-before-390x844.png`, `footer-after-1440x900.png`, `footer-after-1024x768.png`, `footer-after-390x844.png`.

## Remaining limitations

- Reference-screenshot parity is unverified (image absent in-session).
- The wordmark is a raster, not a vector.
- Instagram and X have no official URL yet; they are placeholders until supplied.
- Real-device Safari/iOS and screen-reader checks remain pending.
- No production deployment was made.

## Rollback

Pre-change checkpoint (full folder copy, no Git repository in the tree):

`%TEMP%\opencode\digivoxel-backup-20261215-135222-pre-footer`

```powershell
robocopy "$env:TEMP\opencode\digivoxel-backup-20261215-135222-pre-footer" "C:\Users\Mengarthi Udaycharan\Downloads\digivoxel-website\digivoxel-website" /E /XD node_modules .git
node scripts/build.js
```
