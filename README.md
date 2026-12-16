# DigiVoxel - The Voice of Digital

Marketing website for Anaganaga DigiVoxel, built as a static HTML generator plus a small PHP enquiry endpoint. No framework, no npm runtime dependencies.

| Area | Technology |
|---|---|
| Pages | Node.js generator (`scripts/build.js`) writing to `site/` |
| Styling | Hand-written CSS (`src/styles/style.css`, `src/client/consent.css`) |
| Interaction | Vanilla ES modules (`src/client/`) |
| Enquiry form | PHP endpoint (`src/server/contact.php`) with `mail()` transport |
| Hosting assumptions | Apache-compatible shared hosting (`site/.htaccess`) |

## Requirements

- Node.js 18 or newer (tested on Node 24.11.1).
- PHP 8.0+ only if you want to run or test the enquiry endpoint. Static preview works without PHP.
- Python + Pillow only for optional image optimisation (not required to build).

## Commands

```sh
npm run build             # normal build: optional measurement is always inactive
npm run dev               # static preview at http://localhost:3000 (no PHP execution)
npm test                  # offline integration + build/static tests
npm run test:integrations # consent/event/config logic only
npm run test:static       # determinism, isolated mock builds, static audit
npm run test:php          # PHP endpoint tests (reports "blocked" when PHP is absent)
npm run audit             # static link/SEO/security audit of site/
npm run build:release     # release candidate; still fails closed and stays inactive without gates
```

`npm run build` never activates analytics even when IDs are present locally. Only the release build may activate measurement, and only after the approval gates in `src/config/integrations.json` are satisfied.

## Structure

```text
src/
  config/        business.json, integrations.json (public values, single source of truth)
  content/       services.js, cases.json
  components/    layout, consent UI, contact form/dock, decorative helpers
  pages/         home, services, company, work, legal, error
  client/        browser runtime (main, measurement, consent core/UI, effects, CSS)
  server/        contact.php and .htaccess
  styles/        style.css
scripts/         build.js, serve.js, audit-static.js, test-*.js, browser-test.js
site/            deployable output + approved media assets
docs/            audit, architecture, QA, privacy draft, research and handover documents
```

`site/` is a hybrid by design: it is the deployable root **and** holds the approved original media (images, video, fonts). The build only regenerates HTML, CSS, JS, PHP, sitemap, robots and `.htaccess`; it never deletes media.

## Configuration

- `src/config/business.json` - public contact details, canonical origin, WhatsApp state. The `server` block is stripped from published HTML.
- `src/config/integrations.json` - verification tokens, optional GTM/GA4/Clarity IDs, social/GBP/Looker URLs, approval flags and CRM readiness.

Nothing real is configured yet: every optional integration is empty and disabled. See `INTEGRATION_SETUP.md` and `docs/HUMAN_INPUTS.md`.

## Status

Local engineering and automated verification only. No production deployment, DNS change, live tracking, real test email or external account action has been performed. Search rankings, Core Web Vitals field data, mail delivery and real-vendor behaviour remain unverified. See `docs/QA_REPORT.md`.
