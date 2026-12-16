// Public integration configuration: validation, normalisation and the single
// decision about whether optional measurement may run.
//
// Nothing here contacts a vendor. Format validation proves only that a value
// looks like an ID -- never that the account belongs to DigiVoxel.

const HTTPS = /^https:\/\//i;
const GTM_ID = /^GTM-[A-Z0-9]{4,}$/;
const GA4_ID = /^G-[A-Z0-9]{6,}$/;
const CLARITY_ID = /^[a-z0-9]{6,}$/i;
const VERIFICATION_TOKEN = /^[A-Za-z0-9_-]{8,200}$/;
const PLACEHOLDER = /(?:your[-_ ]|placeholder|example\.com|changeme|todo|xxx{2,}|0{6,})/i;

const SOCIAL_HOSTS = {
  linkedin: ["linkedin.com"],
  instagram: ["instagram.com"],
  facebook: ["facebook.com"],
  x: ["x.com", "twitter.com"],
  youtube: ["youtube.com", "youtu.be"],
};

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function parseHttpsUrl(value, label) {
  assert(typeof value === "string" && value.trim() === value && value.length > 0, `${label} must be a non-empty https URL`);
  assert(!PLACEHOLDER.test(value), `${label} looks like a placeholder: ${value}`);
  let url;
  try { url = new URL(value); } catch { throw new Error(`${label} is not a valid URL: ${value}`); }
  assert(url.protocol === "https:", `${label} must use https`);
  assert(!url.username && !url.password, `${label} must not contain userinfo`);
  assert(!url.port || url.port === "443", `${label} must not use an unexpected port`);
  return url;
}

function hostMatches(url, allowed) {
  return allowed.some((domain) => url.hostname === domain || url.hostname.endsWith(`.${domain}`));
}

function validateOrigin(value) {
  const url = parseHttpsUrl(value, "canonicalOrigin");
  assert(url.pathname === "/" && !url.search && !url.hash, "canonicalOrigin must be a bare origin without path, query or hash");
  return url.origin;
}

function validateBusiness(business) {
  const b = JSON.parse(JSON.stringify(business));
  b.canonicalOrigin = validateOrigin(b.canonicalOrigin);
  assert(typeof b.email === "string" && /^[^@\s<>]+@[^@\s<>]+\.[^@\s<>]+$/.test(b.email), "business.email is not a valid email address");
  assert(typeof b.phoneE164 === "string" && /^\+[1-9]\d{7,14}$/.test(b.phoneE164), "business.phoneE164 must be E.164");
  assert(typeof b.phone === "string" && b.phone.trim(), "business.phone is required");
  assert(b.location && typeof b.location.timeZone === "string", "business.location.timeZone is required");
  b.whatsapp = b.whatsapp || { enabled: false, verified: false };
  if (b.whatsapp.e164) assert(/^\d{8,15}$/.test(b.whatsapp.e164), "whatsapp.e164 must contain digits only");
  return b;
}

function validateIntegrations(integrations) {
  const i = JSON.parse(JSON.stringify(integrations));
  for (const key of ["trackingEnabled", "privacyApproved", "containerReviewed", "clarityPrivacyReviewed"]) {
    assert(typeof i[key] === "boolean", `integrations.${key} must be a boolean`);
  }
  assert(Number.isInteger(i.consentVersion) && i.consentVersion > 0, "integrations.consentVersion must be a positive integer");
  i.gtmContainerId = String(i.gtmContainerId || "").trim();
  i.ga4MeasurementId = String(i.ga4MeasurementId || "").trim();
  i.clarityProjectId = String(i.clarityProjectId || "").trim();
  if (i.gtmContainerId) assert(GTM_ID.test(i.gtmContainerId) && !PLACEHOLDER.test(i.gtmContainerId), "gtmContainerId must look like GTM-XXXXXXX, not a placeholder");
  if (i.ga4MeasurementId) assert(GA4_ID.test(i.ga4MeasurementId) && !PLACEHOLDER.test(i.ga4MeasurementId), "ga4MeasurementId must look like G-XXXXXXXXXX, not a placeholder");
  if (i.clarityProjectId) assert(CLARITY_ID.test(i.clarityProjectId) && !PLACEHOLDER.test(i.clarityProjectId), "clarityProjectId has an invalid format");
  for (const key of ["googleVerificationToken", "bingVerificationToken"]) {
    i[key] = String(i[key] || "").trim();
    if (i[key]) assert(VERIFICATION_TOKEN.test(i[key]), `${key} contains characters that are unsafe in a meta tag`);
  }
  i.socials = i.socials || {};
  for (const [platform, hosts] of Object.entries(SOCIAL_HOSTS)) {
    const value = String(i.socials[platform] || "").trim();
    i.socials[platform] = value;
    if (!value) continue;
    const url = parseHttpsUrl(value, `socials.${platform}`);
    assert(hostMatches(url, hosts), `socials.${platform} must point to ${hosts.join(" or ")}`);
    assert(url.pathname.length > 1, `socials.${platform} must point to a profile, not the platform homepage`);
  }
  i.businessProfileUrl = String(i.businessProfileUrl || "").trim();
  if (i.businessProfileUrl) {
    const url = parseHttpsUrl(i.businessProfileUrl, "businessProfileUrl");
    assert(hostMatches(url, ["google.com", "maps.app.goo.gl", "g.page"]), "businessProfileUrl must be a Google Business Profile or Maps link");
  }
  i.lookerStudioReportUrl = String(i.lookerStudioReportUrl || "").trim();
  if (i.lookerStudioReportUrl) {
    const url = parseHttpsUrl(i.lookerStudioReportUrl, "lookerStudioReportUrl");
    assert(hostMatches(url, ["lookerstudio.google.com"]), "lookerStudioReportUrl must be a lookerstudio.google.com link");
  }
  i.crm = i.crm || { enabled: false, provider: "", secretEnvironmentVariable: "DIGIVOXEL_CRM_SECRET" };
  assert(typeof i.crm.enabled === "boolean", "crm.enabled must be a boolean");
  assert(!i.crm.enabled, "crm.enabled must stay false until a provider-specific server adapter has been implemented, tested and privacy approved");
  return i;
}

// Normal builds are always inactive. A release build may activate measurement
// only when every approval gate, ID and the origin guard hold.
function resolveMeasurement(integrations, { release = false, origin = "" } = {}) {
  const i = integrations;
  const hasGoogle = Boolean(i.gtmContainerId || i.ga4MeasurementId);
  const googleComplete = Boolean(i.gtmContainerId && i.ga4MeasurementId);
  const clarityConfigured = Boolean(i.clarityProjectId);
  const gatesOk = i.privacyApproved && i.containerReviewed && googleComplete && (!clarityConfigured || i.clarityPrivacyReviewed);
  const originOk = origin === "" || origin === undefined; // origin is enforced at runtime; build records the approved origin
  const trackingActive = Boolean(release && i.trackingEnabled && gatesOk && originOk);
  if (release && i.trackingEnabled) {
    assert(i.privacyApproved, "release: trackingEnabled requires privacyApproved=true");
    assert(i.containerReviewed, "release: trackingEnabled requires containerReviewed=true");
    assert(googleComplete, "release: trackingEnabled requires both gtmContainerId and ga4MeasurementId");
    assert(!clarityConfigured || i.clarityPrivacyReviewed, "release: Clarity requires clarityPrivacyReviewed=true");
  }
  if (!hasGoogle && (i.trackingEnabled || i.privacyApproved || i.containerReviewed)) {
    throw new Error("Tracking flags are set but no GTM/GA4 IDs are configured");
  }
  return { trackingActive, clarityConfigured, replayConfigured: clarityConfigured && trackingActive };
}

// Values that are safe to publish in HTML. Server-only settings never leave
// the build process.
function publicBusiness(business) {
  const { server, ...rest } = business;
  return rest;
}

module.exports = {
  validateBusiness,
  validateIntegrations,
  resolveMeasurement,
  publicBusiness,
  parseHttpsUrl,
  hostMatches,
  GTM_ID,
  GA4_ID,
  CLARITY_ID,
};
