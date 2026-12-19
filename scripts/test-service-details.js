#!/usr/bin/env node
// Offline verification for the redesigned service detail pages.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { escapeHtml: e } = require("../src/lib/html");
const services = require("../src/content/services");
const detail = require("../src/content/service-detail-content");
const root = path.join(__dirname, "..");
const read = file => fs.readFileSync(path.join(root, file), "utf8");
const directory = read("site/services/index.html");
const css = read("site/assets/css/style.css");
const sitemap = read("site/sitemap.xml");
const artPaths = new Set();
for (const s of services) {
  const url = `/services/${s.slug}/`;
  const html = read(`site/services/${s.slug}/index.html`);
  assert.equal((html.match(/<h1(?: |>)/g) || []).length, 1);
  assert(html.includes(e(s.h1)), `Keep SEO heading: ${s.slug}`);
  assert(html.includes(e(s.title)), `Keep SEO title: ${s.slug}`);
  assert(html.includes('class="page-top service-page service-detail-v2"'));
  assert.equal((html.match(/<figure class="svc-detail-hero-art">/g)||[]).length, 1);
  const src = html.match(/<figure class="svc-detail-hero-art"><img src="([^"]+)"/)[1];
  assert(fs.existsSync(path.join(root,"site",src)), `Missing artwork: ${src}`);
  artPaths.add(src);
  assert(html.includes('id="what-you-receive"'));
  assert(html.includes('id="service-example"') && html.includes("Illustrative example"));
  assert(html.includes('id="service-process"') && html.includes('id="service-faqs"'));
  assert(!html.includes('class="svc-hero-art"') && !html.includes('class="service-inline-cta"'));
  const output = html.split('<ul class="svc-deliverables">')[1].split("</ul>")[0];
  assert.equal((output.match(/<li>/g)||[]).length, s.covers.length);
  for (const [i, title] of s.covers.entries()) {
    assert(output.includes(e(title)));
    assert(output.includes(e(detail[s.slug].deliverables[i])));
  }
  assert.equal((html.split('<ol class="svc-detail-process">')[1].split("</ol>")[0].match(/<li>/g)||[]).length, s.approach.length);
  assert(html.includes(`/?service=${s.slug}#contact`));
  assert(html.includes('data-track="cta"'));
  assert(sitemap.includes(url));
  assert(directory.includes(`href="${url}"`));
  assert.equal(html.includes('id="related-work"'), Boolean(detail[s.slug].relatedWork));
  if (detail[s.slug].relatedWork) {
    assert(html.includes('href="/cases/the-good-pantry/"'));
    assert(html.includes('href="/cases/"'));
  }
  for (const rel of s.related || []) assert(html.includes(`href="/services/${rel}/"`));
  console.log("PASS: " + s.slug + " — hero, deliverables, example, process, FAQ, CTA and SEO");
}
assert.equal(artPaths.size, services.length);
assert(!directory.includes('class="page-top service-page service-detail-v2"'), "Directory scope unchanged");
assert(css.includes(".service-detail-v2 .svc-detail-hero") && css.includes(".service-detail-v2 .svc-deliverables"));
assert.equal((read("site/services/seo/index.html").match(/class="svc-audit-row"/g)||[]).length,3);
assert(read("site/services/media-planning/index.html").includes("Illustrative budget allocation"));
assert(read("site/services/visual-identity/index.html").includes("svc-identity-board"));
console.log(`PASS: all ${services.length} service details, unique artwork, real portfolio linking, scoped CSS, existing service directory`);
