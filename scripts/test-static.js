#!/usr/bin/env node
// Build-level tests:
//  - two consecutive normal builds are byte-identical (determinism)
//  - the static audit passes on the default output
//  - mock IDs in an isolated config directory never activate a normal build
//  - a fully gated release build activates, while missing gates fail closed
//  - unverified WhatsApp stays hidden and blocks a release build
// Writes docs/test-static.json.
const fs = require("fs");
const os = require("os");
const path = require("path");
const crypto = require("crypto");
const { execFileSync } = require("child_process");

const ROOT = path.join(__dirname, "..");
const { build } = require("./build");

const results = [];
function test(name, fn) {
  try { fn(); results.push({ name, status: "pass" }); }
  catch (error) { results.push({ name, status: "fail", error: error.message }); }
}
const assert = (condition, message) => { if (!condition) throw new Error(message || "assertion failed"); };
const hash = (file) => crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");
const read = (file) => fs.readFileSync(file, "utf8");

function withTempDir(fn) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "dv-test-"));
  try { return fn(dir); } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}
function writeConfig(dir, integrations, business) {
  fs.mkdirSync(dir, { recursive: true });
  fs.copyFileSync(path.join(ROOT, "src", "config", "business.json"), path.join(dir, "business.json"));
  fs.writeFileSync(path.join(dir, "integrations.json"), JSON.stringify(integrations, null, 2));
  if (business) fs.writeFileSync(path.join(dir, "business.json"), JSON.stringify(business, null, 2));
}
const baseIntegrations = JSON.parse(read(path.join(ROOT, "src", "config", "integrations.json")));
const mockIntegrations = {
  ...baseIntegrations,
  trackingEnabled: true,
  privacyApproved: true,
  containerReviewed: true,
  gtmContainerId: "GTM-ABC1234",
  ga4MeasurementId: "G-ABC1234567",
};

/* 1. Determinism of the default build */
test("two normal builds are byte-identical", () => {
  build({ release: false });
  const manifest = JSON.parse(read(path.join(ROOT, ".build-manifest.json")));
  const first = Object.fromEntries(manifest.files.map((rel) => [rel, hash(path.join(ROOT, "site", rel))]));
  build({ release: false });
  const second = Object.fromEntries(manifest.files.map((rel) => [rel, hash(path.join(ROOT, "site", rel))]));
  assert(JSON.stringify(first) === JSON.stringify(second), "build output changed between runs");
});

/* 2. Static audit */
test("static audit passes on the generated site", () => {
  try { execFileSync(process.execPath, [path.join(ROOT, "scripts", "audit-static.js")], { cwd: ROOT, stdio: "pipe" }); }
  catch (error) { throw new Error(error.stdout?.toString() || error.stderr?.toString() || "audit failed"); }
});

/* 2b. SEO intent map: one keyword per URL, present in title and H1 */
test("SEO intent map has no cannibalisation and every keyword appears in its title and H1", () => {
  const { TARGETS } = require("../src/content/seo-targets");
  const paths = new Set();
  const keywords = new Set();
  for (const target of TARGETS) {
    if (paths.has(target.path)) throw new Error(`duplicate target path ${target.path}`);
    if (keywords.has(target.keyword)) throw new Error(`duplicate primary keyword "${target.keyword}" (cannibalisation)`);
    paths.add(target.path);
    keywords.add(target.keyword);
    const file = path.join(ROOT, "site", target.path === "/" ? "index.html" : `${target.path.slice(1)}index.html`);
    assert(fs.existsSync(file), `missing generated page ${target.path}`);
    const html = read(file);
    const title = (html.match(/<title>([^<]+)<\/title>/) || [])[1] || "";
    const h1 = ((html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1] || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    const description = (html.match(/<meta name="description" content="([^"]*)">/) || [])[1] || "";
    const canonical = (html.match(/<link rel="canonical" href="([^"]+)">/) || [])[1] || "";
    assert(title.toLowerCase().includes(target.keyword), `${target.path}: title "${title}" lacks "${target.keyword}"`);
    assert(h1.toLowerCase().includes(target.keyword), `${target.path}: H1 "${h1}" lacks "${target.keyword}"`);
    assert(description.length >= 80 && description.length <= 180, `${target.path}: description length ${description.length} outside 80-180`);
    assert(canonical === `https://www.digivoxel.in${target.path}`, `${target.path}: canonical ${canonical}`);
  }
});

/* 3. Isolated mock configuration */
test("normal build stays inactive with mock IDs", () => withTempDir((dir) => {
  writeConfig(path.join(dir, "config"), mockIntegrations);
  build({ release: false, configDir: path.join(dir, "config"), outDir: path.join(dir, "site") });
  const html = read(path.join(dir, "site", "index.html"));
  const config = JSON.parse(html.match(/<script type="application\/json" id="dv-page">([\s\S]*?)<\/script>/)[1]);
  assert(config.release === false, "normal build must report release=false");
  assert(config.gtm === "" && config.ga4 === "", "normal build must not expose IDs");
  assert(!html.includes("wa.me/"), "unverified WhatsApp must stay hidden");
}));

test("fully gated release build activates", () => withTempDir((dir) => {
  writeConfig(path.join(dir, "config"), mockIntegrations);
  build({ release: true, configDir: path.join(dir, "config"), outDir: path.join(dir, "site") });
  const html = read(path.join(dir, "site", "index.html"));
  const config = JSON.parse(html.match(/<script type="application\/json" id="dv-page">([\s\S]*?)<\/script>/)[1]);
  assert(config.release === true, "gated release should report release=true");
  assert(config.gtm === "GTM-ABC1234" && config.ga4 === "G-ABC1234567", "release should carry the configured IDs");
  assert(!/<script[^>]+src="https:\/\/www\.googletagmanager/.test(html), "GTM must be loaded by the runtime, not the HTML");
}));

test("release with a missing approval gate fails", () => withTempDir((dir) => {
  writeConfig(path.join(dir, "config"), { ...mockIntegrations, privacyApproved: false });
  let threw = false;
  try { build({ release: true, configDir: path.join(dir, "config"), outDir: path.join(dir, "site") }); } catch { threw = true; }
  assert(threw, "release without privacy approval must fail");
}));

test("release with unverified WhatsApp enabled fails", () => withTempDir((dir) => {
  const business = JSON.parse(read(path.join(ROOT, "src", "config", "business.json")));
  business.whatsapp.enabled = true;
  business.whatsapp.verified = false;
  writeConfig(path.join(dir, "config"), baseIntegrations, business);
  let threw = false;
  try { build({ release: true, configDir: path.join(dir, "config"), outDir: path.join(dir, "site") }); } catch { threw = true; }
  assert(threw, "release must refuse an unverified WhatsApp link");
}));

test("contact.php service enum matches the published services", () => {
  const php = read(path.join(ROOT, "src", "server", "lib", "Leads.php"));
  const block = php.match(/public const SERVICE_SLUGS = \[([\s\S]*?)\];/);
  assert(block, "SERVICE_SLUGS not found in LeadValidator");
  const phpSlugs = [...block[1].matchAll(/'([a-z0-9-]+)'/g)].map((m) => m[1]).sort();
  const contentSlugs = require("../src/content/services").map((s) => s.slug).sort();
  assert(JSON.stringify(phpSlugs) === JSON.stringify(contentSlugs), `PHP enum ${phpSlugs} != content ${contentSlugs}`);
});

const failed = results.filter((r) => r.status === "fail");
const report = { date: new Date().toISOString(), command: "node scripts/test-static.js", total: results.length, passed: results.length - failed.length, failed: failed.length, results };
fs.writeFileSync(path.join(ROOT, "docs", "test-static.json"), `${JSON.stringify(report, null, 2)}\n`);
for (const r of results) console.log(`${r.status === "pass" ? "PASS" : "FAIL"}  ${r.name}${r.error ? ` - ${r.error}` : ""}`);
console.log(`\n${report.passed}/${report.total} build tests passed`);
process.exitCode = failed.length ? 1 : 0;
