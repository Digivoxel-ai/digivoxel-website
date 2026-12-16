# Deployment and rollback plan

**No deployment has been performed.** This document prepares the authorized future release. Production hosting, DNS and TLS must be confirmed first.

## 1. Preflight

1. Confirm the production origin is exactly `https://www.digivoxel.in` (or update `business.json` **and** the redirect rules in `src/server/.htaccess`, then rebuild).
2. The shipped `.htaccess` now contains active 301 rules: HTTP/alternate host → HTTPS www, and `*/index.html` → directory URL, one hop, query preserved. **Test them on Apache staging** (including a TLS-terminating proxy scenario) before touching production.
2. Obtain delegated hosting/cPanel and DNS access; never handle the owner's password.
3. Back up the live web root (including hidden files), `.htaccess`, verification files, mail settings and any redirects. Verify the backup restores.
4. Record the live URL inventory and Search Console baseline before changing anything: indexed URLs, sitemaps, old Framer/GrowthLab snippets, favicon, canonical selections.
5. Confirm PHP 8.0+, `mail()`/SMTP configuration, sender authorization (SPF/DKIM/DMARC), a monitored enquiry inbox and a writable private rate-limit directory.
6. Complete the P0 items in `HUMAN_INPUTS.md`: approved content, legal/privacy review, WhatsApp/phone verification, case-study decision.
7. Run all local checks (`npm test`, `npm run audit`, `node scripts/browser-test.js`) and fix regressions.

## 2. Build and staging

```sh
npm run build          # inactive build for SEO/content staging
npm run build:release  # only after approval gates; still fails closed
```

- Upload **only the contents of `site/`** (including `.htaccess`) to the document root. Never upload `src/`, `scripts/`, `docs/`, tests, manifests, backups or `.env`.
- Stage under access control (HTTP auth) or a separate hostname. Do not rely on robots.txt as staging protection.
- Test on staging: HTTPS and www/non-www behavior, `/index.html`, trailing slashes, a real 404 status, contact form mail receipt, security headers, MIME types, cache headers, mobile rendering, schema, sitemap and legal pages.
- Keep tracking disabled during content staging.

## 3. Production release (after written authorization)

1. Freeze changes and re-run the build from the approved commit/tree.
2. Back up the current production files and database (if any).
3. Upload atomically if the host supports it; otherwise use a maintenance window. Preserve existing verification files and required legacy routes.
4. Verify immediately:
   - `https://www.digivoxel.in/` returns 200 with the new canonical and title
   - old URLs return the intended 200/301/404 (no loops or blanket redirects)
   - `sitemap.xml` and `robots.txt` are correct
   - CSS/JS/images/fonts load with correct MIME types
   - contact form sends an approved synthetic enquiry to the real inbox (only when authorized)
   - no `GrowthLab`/`Framer` remnants in response HTML or redirects
5. Verify in Search Console/Bing, submit the sitemap, request indexing where appropriate. Recrawl and rankings are not guaranteed.

## 4. Tracking activation (separate gate)

Only after privacy approval, container review and company-owned IDs:

- Set the approved IDs/flags in `integrations.json`, raise `consentVersion`, run `npm run build:release`.
- Deploy the approved bundle during a controlled window.
- Use GTM Preview/Tag Assistant, GA4 DebugView and a clean browser to verify: no request before consent, exactly one intended event per action, ads denied, no PII in network payloads, Clarity absent unless separately granted, withdrawal stops future collection.
- If anything fails: set `trackingEnabled=false`, rebuild/redeploy and disable the offending container tags. Do not leave partial tracking.

## 5. Rollback

**Site rollback**

1. Restore the backed-up web-root files and `.htaccess`.
2. Re-check the homepage, a service page, the contact form and the 404 status.
3. If a redirect was changed, restore the previous rules and test.

**Tracking rollback**

1. Set `trackingEnabled=false` in configuration, rebuild and redeploy; or unpublish/disable the GTM tags.
2. Publish the previous GTM container version if the container was changed.
3. Verify that no vendor requests occur in a clean browser.
4. Document the incident, container version and who approved the rollback.

## 6. Server dependencies to verify (not yet tested)

- Apache `mod_headers`, `mod_expires`, `mod_deflate`, `mod_rewrite` availability
- `DirectorySlash` and `ErrorDocument` behavior
- `Require all denied` (Apache 2.4) on the FilesMatch block
- PHP version, `mail()`/SMTP, `sendmail_path` or Windows mail behavior, file locking and temp-directory permissions
- Reverse proxy / `X-Forwarded-For` handling (only set `DV_TRUSTED_PROXIES` if genuinely behind a trusted proxy)
- TLS certificate, HSTS decision and subdomain scope

## 7. Post-release monitoring

Watch server error logs, contact failures, Search Console crawl/indexing, Core Web Vitals and consent/vendor traffic. The human owner decides patch vs rollback. No rankings, traffic or scores are promised.
