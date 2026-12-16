// Consent and event-contract core. No DOM, no network: this file is shared by
// the browser runtime and the offline tests.
//
// Preference record: schema marker, consent version, timestamp and booleans
// only. It never contains a tracking identifier.
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.DVConsentCore = factory();
})(typeof self !== "undefined" ? self : this, function () {
  const STORAGE_KEY = "dv-cookie-preferences";
  const SCHEMA = "dv1";
  const MAX_AGE_DAYS = 180;
  const DAY_MS = 86400000;

  const PLACEMENTS = ["hero", "contact", "dock", "footer", "content", "navigation"];
  const ACTIONS = ["enquiry", "work", "services"];
  const REASONS = ["validation", "network_or_server", "rejected"];
  const PLATFORMS = ["instagram", "linkedin", "x", "facebook", "youtube"];
  // Events a generic caller may emit. page_view and generate_lead are
  // privileged lifecycle events inside measurement.js only.
  const GENERIC_EVENTS = [
    "service_view", "portfolio_view", "whatsapp_click", "click_to_call", "email_click",
    "cta_click", "form_start", "form_error", "social_click",
  ];
  const ALL_EVENTS = ["page_view", ...GENERIC_EVENTS, "generate_lead", "book_consultation"];

  const pick = (value, allowed) => (allowed.includes(value) ? value : "");

  // Which categorical parameter is meaningful for each event. Everything else
  // is explicitly blank so stale dataLayer values can never leak into an event.
  const EVENT_FIELDS = {
    service_view: [],
    portfolio_view: [],
    whatsapp_click: ["placement"],
    click_to_call: ["placement"],
    email_click: ["placement"],
    cta_click: ["placement", "action"],
    form_start: [],
    form_error: ["reason"],
    social_click: ["platform"],
  };

  function parsePreferences(raw, { version, now = Date.now() } = {}) {
    const fallback = { valid: false, analytics: false, replay: false, savedAt: 0 };
    if (typeof raw !== "string" || raw.length === 0) return fallback;
    let data;
    try { data = JSON.parse(raw); } catch { return fallback; }
    if (!data || typeof data !== "object" || data.schema !== SCHEMA) return fallback;
    if (!Number.isInteger(data.version) || data.version !== version) return fallback;
    if (!Number.isFinite(data.savedAt) || data.savedAt <= 0) return fallback;
    if (data.savedAt > now + 5 * 60 * 1000) return fallback; // clock skew / forged future record
    if (now - data.savedAt > MAX_AGE_DAYS * DAY_MS) return fallback;
    if (typeof data.analytics !== "boolean" || typeof data.replay !== "boolean") return fallback;
    return { valid: true, analytics: data.analytics, replay: data.analytics && data.replay, savedAt: data.savedAt };
  }

  function serializePreferences({ analytics = false, replay = false } = {}, { version, now = Date.now() } = {}) {
    return JSON.stringify({
      schema: SCHEMA,
      version,
      savedAt: now,
      analytics: Boolean(analytics),
      replay: Boolean(analytics && replay),
    });
  }

  // What should the runtime do right now?
  function decide({ preference, trackingActive, replayConfigured }) {
    if (!trackingActive) return { analytics: false, replay: false, showBanner: false, source: "inactive" };
    if (preference && preference.valid) {
      const analytics = Boolean(preference.analytics);
      const replay = Boolean(analytics && replayConfigured && preference.replay);
      return { analytics, replay, showBanner: false, source: "saved" };
    }
    return { analytics: false, replay: false, showBanner: true, source: "default" };
  }

  // Google Consent Mode v2 update. Advertising stays denied in every case.
  function consentUpdate({ analytics = false } = {}) {
    return {
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
      analytics_storage: analytics ? "granted" : "denied",
      functionality_storage: "denied",
      personalization_storage: "denied",
      security_storage: "granted",
      ads_data_redaction: true,
      url_passthrough: false,
    };
  }

  // Clarity's own Consent API values; the site never grants replay through it.
  function clarityConsent({ analytics = false } = {}) {
    return { analytics_Storage: analytics ? "granted" : "denied", ad_Storage: "denied" };
  }

  function normalizePath(value) {
    let p = String(value || "/").split("?")[0].split("#")[0];
    if (!p.startsWith("/")) p = `/${p}`;
    if (p !== "/" && !p.endsWith("/") && !/\.[a-z0-9]+$/i.test(p)) p += "/";
    return p.replace(/\/{2,}/g, "/");
  }

  const KNOWN_HASHES = ["#hero", "#welcome", "#services", "#stack", "#gen-images", "#gen-videos", "#process", "#cases", "#capabilities", "#faq", "#contact"];

  // Legal, error and query-bearing URLs are deliberately not measured.
  function isEligibleUrl({ path, search = "", hash = "", type = "page" }) {
    if (type === "legal" || type === "error") return false;
    const p = normalizePath(path);
    if (p === "/privacy/" || p === "/terms/" || p === "/404.html") return false;
    if (search && search !== "?") return false;
    if (hash && !KNOWN_HASHES.includes(hash)) return false;
    return true;
  }

  function buildPage({ origin, path, title, type = "page", service = "", portfolio = "" }) {
    const clean = normalizePath(path);
    return {
      location: `${String(origin || "").replace(/\/$/, "")}${clean}`,
      path: clean,
      title: String(title || ""),
      type: String(type || "page"),
      service: String(service || ""),
      portfolio: String(portfolio || ""),
    };
  }

  function sanitizeEvent(name, params = {}, page = {}) {
    if (!GENERIC_EVENTS.includes(name)) return null;
    const fields = EVENT_FIELDS[name] || [];
    return {
      dv_event_name: name,
      dv_page_location: String(page.location || ""),
      dv_page_title: String(page.title || ""),
      dv_page_referrer: "",
      dv_page_type: String(page.type || "page"),
      dv_service: String(page.service || ""),
      dv_portfolio: String(page.portfolio || ""),
      dv_placement: fields.includes("placement") ? pick(params.placement, PLACEMENTS) : "",
      dv_action: fields.includes("action") ? pick(params.action, ACTIONS) : "",
      dv_reason: fields.includes("reason") ? pick(params.reason, REASONS) : "",
      dv_platform: fields.includes("platform") ? pick(params.platform, PLATFORMS) : "",
    };
  }

  return {
    STORAGE_KEY,
    MAX_AGE_DAYS,
    PLACEMENTS,
    ACTIONS,
    REASONS,
    PLATFORMS,
    GENERIC_EVENTS,
    ALL_EVENTS,
    parsePreferences,
    serializePreferences,
    decide,
    consentUpdate,
    clarityConsent,
    normalizePath,
    isEligibleUrl,
    buildPage,
    sanitizeEvent,
  };
});
