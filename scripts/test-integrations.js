#!/usr/bin/env node
// Offline integration tests: consent-core logic, event contract, config
// validation and the measurement activation gates. No vendor is contacted.
// Writes docs/integration-tests.json.
const fs = require("fs");
const path = require("path");
const os = require("os");

const ROOT = path.join(__dirname, "..");
const core = require("../src/client/consent-core.js");
const { validateBusiness, validateIntegrations, resolveMeasurement, publicBusiness } = require("../src/lib/integrations");

const results = [];
function test(name, fn) {
  try { fn(); results.push({ name, status: "pass" }); }
  catch (error) { results.push({ name, status: "fail", error: error.message }); }
}
function assert(condition, message) { if (!condition) throw new Error(message || "assertion failed"); }
function assertThrows(fn, pattern) {
  try { fn(); } catch (error) { if (pattern && !pattern.test(error.message)) throw new Error(`wrong error: ${error.message}`); return; }
  throw new Error("expected an error, none thrown");
}
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);

const NOW = Date.UTC(2026, 11, 14);
const DAY = 86400000;
const EMPTY_INTEGRATIONS = {
  trackingEnabled: false, privacyApproved: false, containerReviewed: false, consentVersion: 1,
  gtmContainerId: "", ga4MeasurementId: "", clarityProjectId: "", clarityPrivacyReviewed: false,
  googleVerificationToken: "", bingVerificationToken: "", businessProfileUrl: "",
  crm: { enabled: false, provider: "", secretEnvironmentVariable: "DIGIVOXEL_CRM_SECRET" },
  socials: { linkedin: "", instagram: "", facebook: "", x: "", youtube: "" },
  lookerStudioReportUrl: "",
};
const MOCK_INTEGRATIONS = {
  ...EMPTY_INTEGRATIONS,
  trackingEnabled: true, privacyApproved: true, containerReviewed: true,
  gtmContainerId: "GTM-ABC1234", ga4MeasurementId: "G-ABC1234567",
};

/* ---------------- Preferences ---------------- */
test("invalid JSON fails closed", () => {
  const p = core.parsePreferences("{not json", { version: 1, now: NOW });
  assert(!p.valid && !p.analytics && !p.replay, "invalid record must not grant anything");
});
test("expired preference (>180 days) fails closed", () => {
  const raw = core.serializePreferences({ analytics: true, replay: true }, { version: 1, now: NOW - core.MAX_AGE_DAYS * DAY - 1 });
  const p = core.parsePreferences(raw, { version: 1, now: NOW });
  assert(!p.valid && !p.analytics, "expired record must not grant analytics");
});
test("future-dated preference fails closed", () => {
  const raw = core.serializePreferences({ analytics: true, replay: true }, { version: 1, now: NOW + 10 * 60 * 1000 });
  assert(!core.parsePreferences(raw, { version: 1, now: NOW }).valid, "future record must be rejected");
});
test("consent version mismatch fails closed", () => {
  const raw = core.serializePreferences({ analytics: true, replay: false }, { version: 1, now: NOW });
  assert(!core.parsePreferences(raw, { version: 2, now: NOW }).valid, "version change must re-prompt");
});
test("saved record contains no tracking identifier", () => {
  const raw = core.serializePreferences({ analytics: true, replay: true }, { version: 3, now: NOW });
  const data = JSON.parse(raw);
  assert(eq(Object.keys(data).sort(), ["analytics", "replay", "savedAt", "schema", "version"]), `unexpected keys: ${Object.keys(data)}`);
  assert(typeof data.analytics === "boolean" && typeof data.replay === "boolean", "only booleans");
});
test("valid record restores analytics and replay", () => {
  const raw = core.serializePreferences({ analytics: true, replay: true }, { version: 1, now: NOW });
  const p = core.parsePreferences(raw, { version: 1, now: NOW });
  assert(p.valid && p.analytics && p.replay, "valid record should restore both");
});
test("replay requires analytics", () => {
  const raw = core.serializePreferences({ analytics: false, replay: true }, { version: 1, now: NOW });
  const p = core.parsePreferences(raw, { version: 1, now: NOW });
  assert(p.valid && !p.replay, "replay without analytics must be dropped");
});

/* ---------------- Decisions ---------------- */
test("inactive tracking never shows a banner", () => {
  const d = core.decide({ preference: { valid: false }, trackingActive: false, replayConfigured: false });
  assert(!d.showBanner && !d.analytics && !d.replay, "inactive must stay off");
});
test("active tracking with no preference shows the banner and denies", () => {
  const d = core.decide({ preference: { valid: false }, trackingActive: true, replayConfigured: true });
  assert(d.showBanner && !d.analytics && !d.replay, "default must be denied");
});
test("saved analytics-only consent does not grant replay", () => {
  const d = core.decide({ preference: { valid: true, analytics: true, replay: false }, trackingActive: true, replayConfigured: true });
  assert(d.analytics && !d.replay && !d.showBanner, "replay must need its own opt-in");
});
test("replay is denied when Clarity is not configured", () => {
  const d = core.decide({ preference: { valid: true, analytics: true, replay: true }, trackingActive: true, replayConfigured: false });
  assert(d.analytics && !d.replay, "replay must not be granted without a configured replay tool");
});

/* ---------------- Consent signals ---------------- */
test("consent update denies ads and grants only analytics", () => {
  const u = core.consentUpdate({ analytics: true });
  assert(u.ad_storage === "denied" && u.ad_user_data === "denied" && u.ad_personalization === "denied", "ads must stay denied");
  assert(u.analytics_storage === "granted", "analytics should be granted");
  assert(u.security_storage === "granted" && u.functionality_storage === "denied" && u.personalization_storage === "denied", "storage fields wrong");
  assert(u.ads_data_redaction === true && u.url_passthrough === false, "redaction settings wrong");
});
test("denial update grants nothing optional", () => {
  const u = core.consentUpdate({ analytics: false });
  assert(u.analytics_storage === "denied" && u.ad_storage === "denied", "denial must deny everything optional");
});
test("Clarity consent never grants ads", () => {
  const c = core.clarityConsent({ analytics: true });
  assert(c.analytics_Storage === "granted" && c.ad_Storage === "denied", "Clarity ads must stay denied");
});

/* ---------------- Page eligibility ---------------- */
test("legal, error and query-bearing URLs are excluded", () => {
  assert(!core.isEligibleUrl({ path: "/privacy/", type: "legal" }), "privacy excluded");
  assert(!core.isEligibleUrl({ path: "/404.html", type: "error" }), "404 excluded");
  assert(!core.isEligibleUrl({ path: "/", search: "?utm_source=x" }), "query excluded");
  assert(!core.isEligibleUrl({ path: "/", hash: "#unknown" }), "unknown fragment excluded");
});
test("known section anchors remain eligible", () => {
  assert(core.isEligibleUrl({ path: "/", hash: "#process" }), "known anchor should be eligible");
});
test("page context is normalised and query-free", () => {
  const page = core.buildPage({ origin: "https://www.digivoxel.in", path: "/services/seo/?x=1#y", title: "SEO", type: "service", service: "seo" });
  assert(page.location === "https://www.digivoxel.in/services/seo/", `unexpected location ${page.location}`);
  assert(page.path === "/services/seo/", "path should be normalised");
});

/* ---------------- Event contract ---------------- */
test("allowlisted event carries only the contract fields", () => {
  const page = core.buildPage({ origin: "https://www.digivoxel.in", path: "/", title: "Home" });
  const payload = core.sanitizeEvent("cta_click", { placement: "hero", action: "enquiry", platform: "instagram", evil: "name@example.com" }, page);
  assert(payload && payload.dv_placement === "hero" && payload.dv_action === "enquiry", "valid enums lost");
  assert(payload.dv_platform === "", "platform must be blank for a CTA event");
  assert(!("evil" in payload), "unknown parameter leaked");
  assert(Object.values(payload).every((v) => typeof v === "string"), "payload must be flat strings");
});
test("unknown event names are rejected", () => {
  const page = core.buildPage({ origin: "https://www.digivoxel.in", path: "/", title: "Home" });
  assert(core.sanitizeEvent("purchase", {}, page) === null, "unknown event must be rejected");
});
test("generic emitter cannot fake page_view or generate_lead", () => {
  const page = core.buildPage({ origin: "https://www.digivoxel.in", path: "/", title: "Home" });
  assert(core.sanitizeEvent("page_view", {}, page) === null, "page_view is privileged");
  assert(core.sanitizeEvent("generate_lead", {}, page) === null, "generate_lead is privileged");
  assert(core.sanitizeEvent("book_consultation", {}, page) === null, "booking is reserved");
});
test("invalid enum values become blank, never raw text", () => {
  const page = core.buildPage({ origin: "https://www.digivoxel.in", path: "/", title: "Home" });
  const payload = core.sanitizeEvent("form_error", { reason: "user@example.com" }, page);
  assert(payload.dv_reason === "", "invalid reason must be blank");
});
test("event allowlist matches the documented contract", () => {
  assert(eq(core.ALL_EVENTS, ["page_view", "service_view", "portfolio_view", "whatsapp_click", "click_to_call", "email_click", "cta_click", "form_start", "form_error", "social_click", "generate_lead", "book_consultation"]), `unexpected allowlist: ${core.ALL_EVENTS}`);
});

/* ---------------- Configuration validation ---------------- */
test("empty integrations config is valid and inactive", () => {
  const i = validateIntegrations(EMPTY_INTEGRATIONS);
  const m = resolveMeasurement(i, { release: false });
  assert(!m.trackingActive, "empty config must be inactive");
});
test("normal build stays inactive even with mock IDs and approvals", () => {
  const i = validateIntegrations(MOCK_INTEGRATIONS);
  const m = resolveMeasurement(i, { release: false });
  assert(!m.trackingActive, "normal build must never activate tracking");
});
test("release build activates only with all gates", () => {
  const i = validateIntegrations(MOCK_INTEGRATIONS);
  const m = resolveMeasurement(i, { release: true });
  assert(m.trackingActive, "fully gated release should activate");
});
test("release with missing privacy approval fails", () => {
  const i = validateIntegrations({ ...MOCK_INTEGRATIONS, privacyApproved: false });
  assertThrows(() => resolveMeasurement(i, { release: true }), /privacyApproved/);
});
test("release with missing container review fails", () => {
  const i = validateIntegrations({ ...MOCK_INTEGRATIONS, containerReviewed: false });
  assertThrows(() => resolveMeasurement(i, { release: true }), /containerReviewed/);
});
test("malformed GTM ID is rejected", () => {
  assertThrows(() => validateIntegrations({ ...EMPTY_INTEGRATIONS, gtmContainerId: "GTM BAD" }), /gtmContainerId/);
});
test("placeholder IDs are rejected", () => {
  assertThrows(() => validateIntegrations({ ...EMPTY_INTEGRATIONS, gtmContainerId: "GTM-XXXXXXX" }));
});
test("social URL must be https and on the platform domain", () => {
  assertThrows(() => validateIntegrations({ ...EMPTY_INTEGRATIONS, socials: { ...EMPTY_INTEGRATIONS.socials, instagram: "http://instagram.com/x" } }), /https/);
  assertThrows(() => validateIntegrations({ ...EMPTY_INTEGRATIONS, socials: { ...EMPTY_INTEGRATIONS.socials, instagram: "https://example.com/x" } }), /instagram/);
  assertThrows(() => validateIntegrations({ ...EMPTY_INTEGRATIONS, socials: { ...EMPTY_INTEGRATIONS.socials, linkedin: "https://linkedin.com/" } }), /profile/);
});
test("CRM cannot be enabled without an adapter", () => {
  assertThrows(() => validateIntegrations({ ...EMPTY_INTEGRATIONS, crm: { ...EMPTY_INTEGRATIONS.crm, enabled: true } }), /crm\.enabled/);
});
test("business origin is normalised and must be HTTPS", () => {
  const b = validateBusiness({ ...JSON.parse(fs.readFileSync(path.join(ROOT, "src", "config", "business.json"), "utf8")) });
  assert(b.canonicalOrigin === "https://www.digivoxel.in", "origin should be normalised");
  assertThrows(() => validateBusiness({ ...b, canonicalOrigin: "http://www.digivoxel.in/" }), /https/);
  assertThrows(() => validateBusiness({ ...b, canonicalOrigin: "https://www.digivoxel.in/about/" }), /bare origin/);
});
test("server-only business settings are never published", () => {
  const b = validateBusiness(JSON.parse(fs.readFileSync(path.join(ROOT, "src", "config", "business.json"), "utf8")));
  const pub = publicBusiness(b);
  assert(!("server" in pub), "server block must be stripped");
  assert(!JSON.stringify(pub).includes("leadRecipient"), "lead recipient must not leak");
});

/* ---------------- Report ---------------- */
const failed = results.filter((r) => r.status === "fail");
const report = { date: new Date().toISOString(), command: "node scripts/test-integrations.js", total: results.length, passed: results.length - failed.length, failed: failed.length, results };
fs.writeFileSync(path.join(ROOT, "docs", "integration-tests.json"), `${JSON.stringify(report, null, 2)}\n`);
for (const r of results) console.log(`${r.status === "pass" ? "PASS" : "FAIL"}  ${r.name}${r.error ? ` - ${r.error}` : ""}`);
console.log(`\n${report.passed}/${report.total} offline integration tests passed`);
process.exitCode = failed.length ? 1 : 0;
