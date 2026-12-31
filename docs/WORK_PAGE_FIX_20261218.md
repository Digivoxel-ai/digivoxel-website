# DigiVoxel Work page fix — 18 December 2026

## Implemented
- Work index: desktop one-line title, real Good Pantry three-panel mosaic, Woah! and DealDirect, category filter controls, and orange 32px diagonal card arrows. Mobile stacks the mosaic and cards.
- Good Pantry detail route at /cases/the-good-pantry/, breadcrumb schema, sitemap, and original artwork with original case-study credit.
- Removed the entire homepage CASES section and its slider JavaScript. Removed Creative Explorations from the Work index. Existing indexed legacy detail URLs stay intact (no unapproved SEO redirects).
- Instagram and X URLs and the homepage client data were verified in generated markup. Existing branding, panda, nav, footer, other homepage sections, contact backend and tracking settings are not intentionally changed.
- Figma projects deferred. Add real artwork and a new entry in src/content/portfolio.js when authorized.
- About page's two existing project cards stay unchanged; new internal project link support prevents empty href. Static audit permits the exact existing parent-group affiliation sentence on the homepage, while retaining other legacy branding checks.

## Verified in the provided project snapshot
- npm run build: PASS, 20 HTML pages (19 indexable).
- npm test: PASS, 33/33 integration and 8/8 static build checks.
- npm run audit: PASS, no errors or warnings.
- node scripts/test-portfolio.js: PASS, tests the actual filter initialization logic and each category's project visibility in a mocked DOM, plus generated site content, links, stats and hover CSS.
- Browser test script updated and syntax checked. Real browser rendering NOT verified: this environment has a Chromium launcher but no executable, and the browser download endpoint returned HTTP 403. No screenshots are represented as real verification.
- PHP/mail delivery and live production deployment not performed. Artwork usage/contribution approval remains required (Good Pantry source case study credits Sahil Mathur, 2023).

## Apply on Windows
This is a focused overlay on the ZIP uploaded on 18 December, not a replacement repository. Back up your current working directory or use the included Apply-WorkFix.ps1 script from the extracted overlay; it preserves the exact overwritten files to a timestamped sibling backup before copying. Do not deploy automatically. 
After applying, run npm run build, npm test, node scripts/test-portfolio.js, then npm run dev. Open http://127.0.0.1:3000/cases/ and use Ctrl+F5. The focused browser audit can be run in a second terminal with node scripts/browser-test.js --portfolio-only (Chrome/Edge and Node 22+ required); it writes screenshots in docs/screenshots/. 
