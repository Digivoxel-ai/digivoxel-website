#!/usr/bin/env node
// Zero-dependency static audit of the generated site.
// Checks local links/assets/fragments, metadata, canonical/OG consistency,
// heading structure, JSON-LD syntax, sitemap/robots coherence and a short
// security/placeholder scan. Writes docs/static-audit.json.
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const OUT = process.argv.includes("--out") ? process.argv[process.argv.indexOf("--out") + 1] : path.join(ROOT, "site");
const ORIGIN = "https://www.digivoxel.in";

const errors = [];
const warnings = [];
const counts = { htmlPages: 0, internalLinks: 0, externalLinks: 0, localAssets: 0, fragmentLinks: 0, images: 0 };

function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}
const decode = (s) => s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'");
const stripQuery = (s) => s.split("?")[0].split("#")[0];
const htmlFiles = walk(OUT).filter((f) => f.endsWith(".html") && !/^google[a-z0-9]+\.html$/.test(path.basename(f)));
const textFiles = walk(OUT).filter((f) => /\.(html|css|js|php|xml|txt|htaccess)$/.test(f) || f.endsWith(".htaccess"));

const toFile = (urlPath) => {
  let rel = decodeURIComponent(urlPath).replace(/^\/+/, "");
  if (rel === "" || rel.endsWith("/")) rel += "index.html";
  const full = path.join(OUT, rel);
  if (fs.existsSync(full) && fs.statSync(full).isFile()) return full;
  if (!path.extname(full) && fs.existsSync(`${full}.html`)) return `${full}.html`;
  if (fs.existsSync(path.join(full, "index.html"))) return path.join(full, "index.html");
  return null;
};
const relUrl = (file) => {
  const rel = path.relative(OUT, file).replace(/\\/g, "/");
  return rel === "index.html" ? "/" : `/${rel.replace(/index\.html$/, "")}`;
};

const docs = new Map();
for (const file of htmlFiles) {
  const html = fs.readFileSync(file, "utf8");
  docs.set(relUrl(file), { file, html, ids: new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1])) });
  counts.htmlPages += 1;
}

const titles = new Map();
const descs = new Map();

for (const [url, doc] of docs) {
  const { html } = doc;
  const inSitemapDir = !url.endsWith(".html");
  const one = (regex, label) => {
    const matches = [...html.matchAll(regex)];
    if (matches.length !== 1) errors.push(`${url}: expected exactly one ${label}, found ${matches.length}`);
    return matches[0] ? matches[1] ?? matches[0][1] : "";
  };

  if (!/<html[^>]*\blang="en"/.test(html)) errors.push(`${url}: missing lang="en"`);
  if (!/<meta name="viewport"/.test(html)) errors.push(`${url}: missing viewport meta`);
  const title = one(/<title>([^<]+)<\/title>/g, "title");
  const desc = one(/<meta name="description" content="([^"]*)">/g, "meta description");
  const canonical = one(/<link rel="canonical" href="([^"]+)">/g, "canonical");
  const ogUrl = one(/<meta property="og:url" content="([^"]+)">/g, "og:url");
  const ogImage = one(/<meta property="og:image" content="([^"]+)">/g, "og:image");
  const h1Count = [...html.matchAll(/<h1\b/g)].length;
  if (h1Count !== 1) errors.push(`${url}: expected exactly one h1, found ${h1Count}`);
  if (title) {
    if (titles.has(title)) errors.push(`${url}: duplicate title also used by ${titles.get(title)}`);
    titles.set(title, url);
  }
  if (desc) {
    if (descs.has(desc)) errors.push(`${url}: duplicate meta description also used by ${descs.get(desc)}`);
    descs.set(desc, url);
  }
  const titleLength = decode(title).length;
  if (titleLength < 30) errors.push(`${url}: title is only ${titleLength} characters (minimum 30)`);
  if (titleLength > 70) warnings.push(`${url}: title is ${titleLength} characters (guideline maximum 70)`);
  if (url !== "/404.html") {
    const descLength = decode(desc).length;
    if (descLength < 80) errors.push(`${url}: meta description is only ${descLength} characters (minimum 80)`);
    if (descLength > 180) warnings.push(`${url}: meta description is ${descLength} characters (guideline maximum 180)`);
  }
  const expectedCanonical = `${ORIGIN}${url}`;
  if (canonical !== expectedCanonical) errors.push(`${url}: canonical ${canonical} != ${expectedCanonical}`);
  if (ogUrl !== canonical) errors.push(`${url}: og:url does not match canonical`);
  if (!ogImage.startsWith("https://")) errors.push(`${url}: og:image must be absolute https`);
  if (!/<meta name="twitter:card"/.test(html)) errors.push(`${url}: missing twitter:card`);
  const noindex = /<meta name="robots" content="noindex/.test(html);
  if (url === "/404.html" && !noindex) errors.push(`${url}: 404 must be noindex`);
  if (url !== "/404.html" && noindex) errors.push(`${url}: public page must not be noindex`);
  if (!/<a class="skip-link" href="#main">/.test(html)) errors.push(`${url}: missing skip link`);
  if (!/<main id="main"/.test(html)) errors.push(`${url}: missing main landmark`);
  if (!/data-consent-dialog/.test(html)) errors.push(`${url}: missing consent dialog`);
  if (!/data-consent-open/.test(html)) errors.push(`${url}: missing cookie preferences trigger`);
  if (!/data-footer|site-footer/.test(html)) errors.push(`${url}: missing footer`);
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try { JSON.parse(m[1]); } catch (error) { errors.push(`${url}: invalid JSON-LD (${error.message})`); }
  }
  for (const m of html.matchAll(/<script type="application\/json"[^>]*>([\s\S]*?)<\/script>/g)) {
    try { JSON.parse(m[1]); } catch (error) { errors.push(`${url}: invalid inline JSON (${error.message})`); }
  }
  const dvPage = html.match(/<script type="application\/json" id="dv-page">([\s\S]*?)<\/script>/);
  if (dvPage) {
    const config = JSON.parse(dvPage[1]);
    if (config.release !== false) errors.push(`${url}: normal build must not set release=true`);
    if (config.gtm || config.ga4 || config.clarity) errors.push(`${url}: normal build must not expose measurement IDs`);
  }

  // Anchors
  for (const m of html.matchAll(/<a\b[^>]*href="([^"]*)"[^>]*>/g)) {
    const href = decode(m[1]);
    if (!href || href === "#") { errors.push(`${url}: placeholder or empty href`); continue; }
    if (href.startsWith("#")) {
      counts.fragmentLinks += 1;
      if (!doc.ids.has(href.slice(1))) errors.push(`${url}: fragment ${href} has no target in this page`);
      continue;
    }
    if (href.startsWith("mailto:") || href.startsWith("tel:")) continue;
    if (/^https?:\/\//i.test(href)) {
      counts.externalLinks += 1;
      if (!href.startsWith("https://")) warnings.push(`${url}: non-HTTPS external link ${href}`);
      const tag = m[0];
      if (/target="_blank"/.test(tag) && !/rel="[^"]*noopener/.test(tag)) errors.push(`${url}: target=_blank without rel=noopener (${href})`);
      continue;
    }
    counts.internalLinks += 1;
    const [pathPart, hashPart] = href.split("#");
    const linkPath = stripQuery(pathPart);
    const target = linkPath.startsWith("/") ? toFile(linkPath) : toFile(path.posix.join(path.posix.dirname(url), linkPath));
    if (!target) { errors.push(`${url}: broken internal link ${href}`); continue; }
    if (hashPart) {
      const targetUrl = relUrl(target);
      const targetDoc = docs.get(targetUrl);
      if (!targetDoc) errors.push(`${url}: fragment link ${href} points at a non-HTML target`);
      else if (!targetDoc.ids.has(hashPart)) errors.push(`${url}: fragment ${href} has no target in ${targetUrl}`);
    }
  }

  // Local assets: src, poster, stylesheet/preload/icon links and srcset
  const assetRefs = [];
  for (const m of html.matchAll(/<(?:img|video|source|script)\b[^>]*\bsrc="([^"]+)"/g)) assetRefs.push(m[1]);
  for (const m of html.matchAll(/<video\b[^>]*\bposter="([^"]+)"/g)) assetRefs.push(m[1]);
  for (const m of html.matchAll(/<link\b[^>]*\b(?:href)="([^"]+)"/g)) assetRefs.push(m[1]);
  for (const m of html.matchAll(/\bsrcset="([^"]+)"/g)) {
    for (const candidate of m[1].split(",")) {
      const ref = candidate.trim().split(/\s+/)[0];
      if (ref) assetRefs.push(ref);
    }
  }
  for (const raw of assetRefs) {
    const ref = decode(raw);
    if (/^(https?:|data:|mailto:|tel:)/i.test(ref)) continue;
    counts.localAssets += 1;
    const cleanRef = stripQuery(ref);
    if (!toFile(cleanRef.startsWith("/") ? cleanRef : path.posix.join(path.posix.dirname(url), cleanRef))) errors.push(`${url}: missing local asset ${ref}`);
  }

  // Links must expose an accessible name (text or aria-label/title).
  for (const m of html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)) {
    const attrs = m[1];
    const innerText = m[2].replace(/<[^>]+>/g, " ").replace(/&[a-z#0-9]+;/gi, " ").replace(/\s+/g, " ").trim();
    const hasLabel = /\baria-label="/.test(attrs) || /\btitle="/.test(attrs);
    if (!innerText && !hasLabel) errors.push(`${url}: link without accessible text: <a${attrs.slice(0, 80)}>`);
  }

  // Accessible alternatives and reserved layout space for every content image.
  for (const m of html.matchAll(/<img\b[^>]*>/g)) {
    const tag = m[0];
    counts.images += 1;
    if (!/\balt="/.test(tag)) errors.push(`${url}: image without an alt attribute: ${tag.slice(0, 90)}`);
    if (!/\bwidth="/.test(tag) || !/\bheight="/.test(tag)) errors.push(`${url}: image without width/height: ${tag.slice(0, 90)}`);
  }
}

// Sitemap + robots
const sitemapFile = path.join(OUT, "sitemap.xml");
if (!fs.existsSync(sitemapFile)) errors.push("sitemap.xml missing");
else {
  const xml = fs.readFileSync(sitemapFile, "utf8");
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  const unique = new Set(locs);
  if (unique.size !== locs.length) errors.push("sitemap contains duplicate URLs");
  for (const loc of locs) {
    if (!loc.startsWith(`${ORIGIN}/`)) errors.push(`sitemap URL outside canonical origin: ${loc}`);
    const urlPath = loc.slice(ORIGIN.length) || "/";
    const target = toFile(urlPath);
    if (!target) { errors.push(`sitemap URL has no generated page: ${loc}`); continue; }
    const doc = docs.get(relUrl(target));
    if (!doc) errors.push(`sitemap URL is not an HTML page: ${loc}`);
    else if (/<meta name="robots" content="noindex/.test(doc.html)) errors.push(`sitemap includes noindex page: ${loc}`);
  }
  if (locs.some((l) => l.endsWith("/404.html"))) errors.push("sitemap must not include the 404 page");
  const expected = [...docs.keys()].filter((u) => u !== "/404.html");
  if (locs.length !== expected.length) errors.push(`sitemap has ${locs.length} URLs, expected ${expected.length}`);
}
const robotsFile = path.join(OUT, "robots.txt");
if (!fs.existsSync(robotsFile)) errors.push("robots.txt missing");
else {
  const robots = fs.readFileSync(robotsFile, "utf8");
  if (!robots.includes(`Sitemap: ${ORIGIN}/sitemap.xml`)) errors.push("robots.txt does not reference the canonical sitemap");
}

// Security / leftovers scan
const FORBIDDEN = [
  [/GrowthLab/i, "legacy GrowthLab identity"],
  [/Anaganaga Pictures/i, "legacy Anaganaga Pictures identity"],
  [/Creators Hub/i, "legacy Creators Hub identity"],
  [/\bFramer\b/i, "legacy Framer identity"],
  [/UA-\d{4,}/, "Universal Analytics ID"],
  [/G-[A-Z0-9]{10}\b/, "GA4 ID leaked into the normal build"],
  [/GTM-[A-Z0-9]{6,}/, "GTM ID leaked into the normal build"],
  [/clarity\.ms\/tag/, "Clarity script in the normal build"],
  [/AIza[0-9A-Za-z_-]{35}/, "Google API key"],
  [/sk-[A-Za-z0-9]{20,}/, "API secret"],
  [/BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY/, "private key"],
  [/YOUR_[A-Z_]+/, "placeholder token"],
  [/\bTODO\b/, "unfinished TODO"],
];
for (const file of textFiles) {
  const text = fs.readFileSync(file, "utf8");
  const rel = path.relative(ROOT, file).replace(/\\/g, "/");
  for (const [regex, label] of FORBIDDEN) {
    // Owner-approved exception: "Anaganaga Pictures" is a current affiliated
    // brand/client (homepage stats copy + client logo alt text on the
    // homepage and About ticker). The forbidden-string rule still guards
    // against resurrecting it as the site identity elsewhere.
    const scanText = label === "legacy Anaganaga Pictures identity"
      ? text
          .replace("Part of Anaganaga Pictures, bringing creativity, technology and strategy together to build brands.", "")
          .replace(/alt="Anaganaga Pictures"/g, "")
          .replace("COO, Anaganaga Pictures Ltd.", "")
      : text;
    if (regex.test(scanText)) errors.push(`${rel}: ${label} (${regex})`);
  }
}
for (const [url, doc] of docs) {
  for (const m of doc.html.matchAll(/<script\b[^>]*\bsrc="(https?:[^"]+)"/g)) errors.push(`${url}: external script in normal build: ${m[1]}`);
}

const report = {
  date: new Date().toISOString(),
  command: "node scripts/audit-static.js",
  outDir: path.relative(ROOT, OUT).replace(/\\/g, "/") || ".",
  counts,
  errors,
  warnings,
  status: errors.length ? "FAIL" : "PASS",
};
fs.writeFileSync(path.join(ROOT, "docs", "static-audit.json"), `${JSON.stringify(report, null, 2)}\n`);
console.log(`Static audit: ${report.status} - ${counts.htmlPages} pages, ${counts.internalLinks} internal links, ${counts.localAssets} local assets, ${counts.fragmentLinks} fragment links, ${counts.externalLinks} external links`);
if (warnings.length) console.log(`${warnings.length} warning(s)`);
for (const error of errors) console.error("ERROR:", error);
process.exitCode = errors.length ? 1 : 0;
