#!/usr/bin/env node
// Build the deployable site/ directory from src/.
//
//   node scripts/build.js                        normal build - measurement always off
//   node scripts/build.js --release              release candidate - honour approval gates
//   node scripts/build.js --out <dir>            isolated output (used by tests)
//   node scripts/build.js --config <dir>         isolated config (used by tests)
//
// No npm dependencies. No external network calls.
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const ROOT = path.join(__dirname, "..");
const DEFAULT_OUT = path.join(ROOT, "site");
const RELEASE = process.argv.includes("--release");
const argValue = (name) => {
  const index = process.argv.indexOf(name);
  return index > -1 ? process.argv[index + 1] : "";
};

const { validateBusiness, validateIntegrations, resolveMeasurement, publicBusiness } = require("../src/lib/integrations");
const { createLayout } = require("../src/components/layout");
const { tech, techSm, vlines, smallHeading, splitLines } = require("../src/components/decor");

const readJson = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const ensureDir = (dir) => fs.mkdirSync(dir, { recursive: true });
const hash = (file) => crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex").slice(0, 10);

function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}

function copy(from, to) {
  ensureDir(path.dirname(to));
  fs.copyFileSync(from, to);
}

// Conservative CSS minification for output copies only (source stays readable).
// Strings and url(...) bodies are copied verbatim; comments are stripped;
// whitespace is collapsed, and removed only where it cannot change meaning
// (never before ':' or '(', never around '+'/'-' used by calc()).
function minifyCss(css) {
  let out = "";
  let pendingSpace = false;
  const dropSet = "{};,>~)";
  const emitSpaceBefore = (ch) => {
    if (!pendingSpace || !out) return;
    const prev = out[out.length - 1];
    const dropAfterPrev = "{}:;,>~(".includes(prev);
    const dropBeforeCh = dropSet.includes(ch) || (ch === "(" && "{}:;,>~(".includes(prev));
    if (!dropAfterPrev && !dropBeforeCh) out += " ";
  };
  let i = 0;
  const n = css.length;
  while (i < n) {
    const ch = css[i];
    if (ch === "/" && css[i + 1] === "*") {
      const end = css.indexOf("*/", i + 2);
      i = end === -1 ? n : end + 2;
      pendingSpace = true;
      continue;
    }
    if (ch === '"' || ch === "'") {
      emitSpaceBefore(ch);
      let j = i + 1;
      while (j < n) {
        if (css[j] === "\\") { j += 2; continue; }
        if (css[j] === ch) { j += 1; break; }
        j += 1;
      }
      out += css.slice(i, j);
      pendingSpace = false;
      i = j;
      continue;
    }
    if ((ch === "u" || ch === "U") && css.slice(i, i + 4).toLowerCase() === "url(") {
      emitSpaceBefore(ch);
      let j = i + 4;
      let quote = "";
      while (j < n) {
        const c = css[j];
        if (quote) {
          if (c === "\\") { j += 2; continue; }
          if (c === quote) quote = "";
        } else if (c === '"' || c === "'") quote = c;
        else if (c === ")") { j += 1; break; }
        j += 1;
      }
      out += css.slice(i, j);
      pendingSpace = false;
      i = j;
      continue;
    }
    if (/\s/.test(ch)) { pendingSpace = true; i += 1; continue; }
    if (ch === "}" && out.endsWith(";")) out = out.slice(0, -1);
    emitSpaceBefore(ch);
    out += ch;
    pendingSpace = false;
    i += 1;
  }
  return `${out}\n`;
}

function copyMinCss(from, to) {
  ensureDir(path.dirname(to));
  fs.writeFileSync(to, minifyCss(fs.readFileSync(from, "utf8")));
}

function build({ release = RELEASE, configDir = path.join(ROOT, "src", "config"), outDir = DEFAULT_OUT } = {}) {
  const OUT = outDir;
  const MANIFEST = path.join(path.dirname(OUT), ".build-manifest.json");
  const isDefaultOut = path.resolve(OUT) === path.resolve(DEFAULT_OUT);
  console.log(`DigiVoxel build (${release ? "release candidate" : "normal"})${isDefaultOut ? "" : ` -> ${OUT}`}`);

  // 1. Configuration -------------------------------------------------------
  const rawBusiness = readJson(path.join(configDir, "business.json"));
  const rawIntegrations = readJson(path.join(configDir, "integrations.json"));
  const business = validateBusiness(rawBusiness);
  const integrations = validateIntegrations(rawIntegrations);

  if (release && business.whatsapp.enabled && !business.whatsapp.verified) {
    throw new Error("Release blocked: WhatsApp is enabled but not verified. Confirm the number or set whatsapp.enabled=false.");
  }
  const measurement = resolveMeasurement(integrations, { release });
  if (!release && (integrations.trackingEnabled || integrations.gtmContainerId || integrations.ga4MeasurementId)) {
    console.log("Note: tracking configuration present, but a normal build always keeps optional measurement inactive.");
  }

  // 2. Runtime and authored assets -----------------------------------------
  ensureDir(OUT);
  const clientDir = path.join(ROOT, "src", "client");
  for (const file of walk(clientDir)) {
    if (!file.endsWith(".js")) continue;
    copy(file, path.join(OUT, "assets", "js", path.relative(clientDir, file)));
  }
  // Version every relative module specifier with the target source file's
  // content hash. Dynamically imported effect modules were previously
  // unversioned; with this, the long cache lifetime in .htaccess can never
  // pin a stale module after a deployment.
  for (const file of walk(clientDir)) {
    if (!file.endsWith(".js")) continue;
    const outFile = path.join(OUT, "assets", "js", path.relative(clientDir, file));
    const code = fs.readFileSync(outFile, "utf8");
    const versioned = code.replace(/(\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)(["'])(\.\.?\/[^"']+)\2/g, (match, prefix, quote, spec) => {
      const sourceTarget = path.join(path.dirname(file), spec);
      if (!fs.existsSync(sourceTarget)) return match;
      return `${prefix}${quote}${spec}?v=${hash(sourceTarget)}${quote}`;
    });
    if (versioned !== code) fs.writeFileSync(outFile, versioned);
  }
  copyMinCss(path.join(ROOT, "src", "client", "consent.css"), path.join(OUT, "assets", "css", "consent.css"));
  copyMinCss(path.join(ROOT, "src", "styles", "style.css"), path.join(OUT, "assets", "css", "style.css"));
  copy(path.join(ROOT, "src", "client", "ai-assistant.css"), path.join(OUT, "assets", "css", "ai-assistant.css"));
  if (fs.existsSync(path.join(ROOT, "src", "client", "ai-assistant-logo.png"))) {
    copy(path.join(ROOT, "src", "client", "ai-assistant-logo.png"), path.join(OUT, "assets", "img", "brand", "ai-assistant-logo.png"));
  }
  copy(path.join(ROOT, "src", "server", "contact.php"), path.join(OUT, "contact.php"));
  if (fs.existsSync(path.join(ROOT, "src", "server", "chat-log.php"))) {
    copy(path.join(ROOT, "src", "server", "chat-log.php"), path.join(OUT, "chat-log.php"));
  }
  if (fs.existsSync(path.join(ROOT, "src", "server", ".htaccess"))) {
    copy(path.join(ROOT, "src", "server", ".htaccess"), path.join(OUT, ".htaccess"));
  }

  const asset = (urlPath) => {
    const file = path.join(OUT, urlPath.replace(/^\//, ""));
    if (!fs.existsSync(file)) throw new Error(`asset() called for a missing file: ${urlPath}`);
    return `${urlPath}?v=${hash(file)}`;
  };

  // 3. Content -------------------------------------------------------------
  const services = require("../src/content/services");
  const cases = readJson(path.join(ROOT, "src", "content", "cases.json"));
  const sameAs = [...Object.values(integrations.socials).filter(Boolean), integrations.businessProfileUrl].filter(Boolean);

  const layout = createLayout({ business, integrations, measurement, services, asset });
  const abs = (p) => new URL(p, `${business.canonicalOrigin}/`).href;

  // 4. Routes --------------------------------------------------------------
  const ctx = {
    layout,
    business: publicBusiness(business),
    integrations,
    measurement,
    services,
    cases,
    sameAs,
    abs,
    tech,
    techSm,
    vlines,
    smallHeading,
    splitLines,
    release,
  };
  const pageModules = ["home", "services", "company", "work", "legal", "error"].map((name) => require(`../src/pages/${name}`));
  const routes = pageModules.flatMap((render) => render(ctx));
  const seen = new Set();
  for (const route of routes) {
    if (seen.has(route.path)) throw new Error(`Duplicate route: ${route.path}`);
    seen.add(route.path);
    if (!route.indexable && route.path !== "/404.html") throw new Error(`Only the 404 may be non-indexable: ${route.path}`);
    if (route.indexable && route.path.endsWith(".html")) throw new Error(`Indexable route must be a directory URL: ${route.path}`);
  }
  routes.sort((a, b) => a.path.localeCompare(b.path));

  // 5. Write pages ---------------------------------------------------------
  for (const route of routes) {
    const file = path.join(OUT, route.out);
    ensureDir(path.dirname(file));
    fs.writeFileSync(file, route.html.replace(/\n\s*\n/g, "\n"));
  }

  // 6. Knowledge index (AI assistant) + sitemap + robots ------------------
  const { buildKnowledgeIndex } = require("./build-kb");
  const kbIndex = buildKnowledgeIndex({ rootDir: ROOT, business, services, cases });
  const kbOut = path.join(OUT, "assets", "data", "knowledge-index.json");
  ensureDir(path.dirname(kbOut));
  fs.writeFileSync(kbOut, JSON.stringify(kbIndex), "utf8");
  const indexable = routes.filter((route) => route.indexable);
  fs.writeFileSync(path.join(OUT, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${indexable.map((route) => `  <url><loc>${business.canonicalOrigin}${route.path}</loc></url>`).join("\n")}
</urlset>
`);
  fs.writeFileSync(path.join(OUT, "robots.txt"), `User-agent: *
Allow: /
Disallow: /contact.php

Sitemap: ${business.canonicalOrigin}/sitemap.xml
`);

  // 7. Stale generated file cleanup (manifest-driven, never touches assets) --
  const generated = [
    ...routes.map((route) => route.out),
    "sitemap.xml",
    "robots.txt",
    "contact.php",
    ".htaccess",
    ...walk(path.join(OUT, "assets", "js")).map((file) => path.relative(OUT, file).replace(/\\/g, "/")),
    "assets/css/style.css",
    "assets/css/consent.css",
  ].sort();
  const SAFE_EXT = /\.(html|xml|txt|js|css|php)$|\.htaccess$/;
  if (fs.existsSync(MANIFEST)) {
    const previous = readJson(MANIFEST);
    for (const rel of previous.files || []) {
      if (generated.includes(rel) || !SAFE_EXT.test(rel)) continue;
      const file = path.join(OUT, rel);
      if (!fs.existsSync(file)) continue;
      fs.unlinkSync(file);
      console.log("removed stale", rel);
      let dir = path.dirname(file);
      while (dir.startsWith(OUT) && dir !== OUT && fs.existsSync(dir) && fs.readdirSync(dir).length === 0) {
        fs.rmdirSync(dir);
        dir = path.dirname(dir);
      }
    }
  }
  fs.writeFileSync(MANIFEST, JSON.stringify({ release, trackingActive: measurement.trackingActive, files: generated }, null, 2));

  // 8. Evidence summary (default build only) -------------------------------
  const summary = {
    release,
    trackingActive: measurement.trackingActive,
    gtmConfigured: Boolean(integrations.gtmContainerId),
    ga4Configured: Boolean(integrations.ga4MeasurementId),
    clarityConfigured: Boolean(integrations.clarityProjectId),
    whatsappShown: Boolean(business.whatsapp.enabled && business.whatsapp.verified),
    routes: routes.length,
    indexableRoutes: indexable.length,
    files: generated.length,
    assetVersions: Object.fromEntries(
      ["assets/css/style.css", "assets/css/consent.css", "assets/js/main.js", "assets/js/measurement.js"]
        .filter((rel) => fs.existsSync(path.join(OUT, rel)))
        .map((rel) => [rel, hash(path.join(OUT, rel))]),
    ),
  };
  if (isDefaultOut) {
    ensureDir(path.join(ROOT, "docs"));
    fs.writeFileSync(path.join(ROOT, "docs", "build-summary.json"), `${JSON.stringify(summary, null, 2)}\n`);
    const csv = (value) => `"${String(value).replace(/"/g, '""')}"`;
    const manifestCsv = [
      "path,indexable,title,description",
      ...routes.map((route) => {
        const title = (route.html.match(/<title>([^<]*)<\/title>/) || [])[1] || "";
        const description = (route.html.match(/<meta name="description" content="([^"]*)">/) || [])[1] || "";
        return [csv(route.path), route.indexable, csv(title), csv(description)].join(",");
      }),
    ].join("\n");
    fs.writeFileSync(path.join(ROOT, "docs", "ROUTE_MANIFEST.csv"), `${manifestCsv}\n`);
  }
  console.log(`Wrote ${routes.length} pages (${indexable.length} indexable), sitemap and robots. Tracking active: ${measurement.trackingActive}`);
  return summary;
}

if (require.main === module) {
  try {
    build({ release: RELEASE, configDir: argValue("--config") || undefined, outDir: argValue("--out") || undefined });
  } catch (error) {
    console.error(`BUILD FAILED: ${error.message}`);
    process.exitCode = 1;
  }
}

module.exports = { build, DEFAULT_OUT };
