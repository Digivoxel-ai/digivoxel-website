#!/usr/bin/env node
// IndexNow submission. Dry-run by default; production submit requires
// --submit --approve. The key is read from the preserved root key file and is
// never printed. Usage:
//   node scripts/indexnow.js                          (dry run, sitemap URLs)
//   node scripts/indexnow.js --changed=changed.json   (dry run, manifest)
//   node scripts/indexnow.js --changed=changed.json --submit --approve
// Manifest: ["https://www.digivoxel.in/services/branding/", ...] or { "urls": [...] }
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const SITE = path.join(ROOT, "site");
const LOG = path.join(ROOT, "docs", "indexnow-submissions.json");
const args = process.argv.slice(2);
const has = (flag) => args.includes(flag);
const value = (name) => {
  const hit = args.find((a) => a.startsWith(`--${name}=`));
  return hit ? hit.slice(name.length + 3) : null;
};

function findKey() {
  const explicit = process.env.INDEXNOW_KEY_FILE || value("key-file");
  const files = explicit ? [explicit] : fs.readdirSync(SITE).filter((f) => /^[a-f0-9]{32}\.txt$/i.test(f)).map((f) => path.join(SITE, f));
  const valid = [];
  for (const file of files) {
    if (!fs.existsSync(file)) continue;
    const stem = path.basename(file, ".txt");
    const text = fs.readFileSync(file, "utf8").trim();
    if (/^[a-f0-9]{32}$/i.test(stem) && text === stem) valid.push({ file, key: stem });
  }
  if (valid.length !== 1) throw new Error(`Expected exactly one valid IndexNow key file, found ${valid.length}.`);
  return valid[0];
}

function sitemapUrls() {
  const xml = fs.readFileSync(path.join(SITE, "sitemap.xml"), "utf8");
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
}

function changedUrls() {
  const file = value("changed");
  if (!file) return null;
  const raw = JSON.parse(fs.readFileSync(path.resolve(file), "utf8"));
  return Array.isArray(raw) ? raw : Array.isArray(raw.urls) ? raw.urls : [];
}

function filter(urls, origin, keyFile) {
  const seen = new Set();
  const out = [];
  for (const raw of urls) {
    let url;
    try { url = new URL(raw); } catch { continue; }
    if (url.protocol !== "https:" || url.host !== origin.host) continue;
    if (url.search) continue;
    if (/^\/(admin|contact\.php|404\.html)/.test(url.pathname)) continue;
    if (url.pathname === `/${keyFile}`) continue;
    const clean = url.origin + url.pathname;
    if (seen.has(clean)) continue;
    seen.add(clean);
    out.push(clean);
  }
  return out;
}

async function main() {
  const origin = new URL(process.env.INDEXNOW_BASE_URL || "https://www.digivoxel.in");
  const { key, file } = findKey();
  const keyName = path.basename(file);
  const manifest = changedUrls();
  const urls = filter(manifest || sitemapUrls(), origin, keyName);

  if (has("--self-test")) {
    const sample = ["https://www.digivoxel.in/", "http://www.digivoxel.in/", "https://localhost:3000/", "https://www.digivoxel.in/?utm_source=x", "https://www.digivoxel.in/contact.php", `https://www.digivoxel.in/${keyName}`, "https://www.digivoxel.in/", "https://evil.example/"];
    const kept = filter(sample, origin, keyName);
    if (kept.length !== 1 || kept[0] !== "https://www.digivoxel.in/") throw new Error("self-test failed: " + JSON.stringify(kept));
    console.log("self-test PASS - key valid, production host enforced, duplicates/params/private paths/key file excluded");
    return;
  }

  console.log(`IndexNow ${has("--submit") ? "SUBMIT" : "DRY RUN"} - ${urls.length} eligible URL(s) for ${origin.host}`);
  urls.forEach((u) => console.log("  " + u));
  if (!has("--submit")) {
    console.log("Dry run only. Add --submit --approve for the first authorized production submission.");
    return;
  }
  if (!has("--approve")) throw new Error("Refusing to submit without --approve.");
  if (!manifest && !has("--all")) throw new Error("Refusing to submit the whole sitemap; pass --changed=<manifest> or --all explicitly.");
  if (!urls.length) { console.log("Nothing to submit."); return; }

  const response = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host: origin.host, key, keyLocation: `${origin.origin}/${keyName}`, urlList: urls }),
  });
  const meanings = { 200: "accepted", 202: "received, key validation pending", 400: "invalid request", 403: "key verification failure", 422: "invalid URL or host mismatch", 429: "request limit reached" };
  const summary = { ts: new Date().toISOString(), status: response.status, result: meanings[response.status] || "unexpected response", submitted: urls.length, urls };
  const history = fs.existsSync(LOG) ? JSON.parse(fs.readFileSync(LOG, "utf8")) : [];
  history.push(summary);
  fs.writeFileSync(LOG, JSON.stringify(history, null, 2) + "\n");
  console.log(`IndexNow response: ${response.status} (${summary.result}); ${urls.length} URL(s) submitted.`);
  if (![200, 202].includes(response.status)) process.exitCode = 1;
}

main().catch((error) => { console.error("IndexNow:", error.message); process.exit(1); });
