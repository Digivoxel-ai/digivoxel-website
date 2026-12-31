// Consent-gated measurement runtime (Basic Consent Mode v2).
//
// - Consent defaults are queued inline in <head> before anything optional.
// - GTM is the only external loader, and only after explicit analytics consent,
//   an active release build, the exact approved origin and an eligible page.
// - No event or click is replayed from before consent.
// - Advertising consent is denied in every path.
// The site never loads Clarity directly; GTM does, gated by dv_replay_allowed.
import { initConsentUi } from "./consent-ui.js?v=a09e15e0f4";

const readConfig = () => {
  const el = document.getElementById("dv-page");
  if (!el) return {};
  try { return JSON.parse(el.textContent) || {}; } catch { return {}; }
};

let api = null;

export function initMeasurement() {
  const core = window.DVConsentCore;
  const config = readConfig();
  if (!core) return { formStart() {}, formError() {}, leadAccepted() {} };

  const origin = String(config.origin || location.origin).replace(/\/$/, "");
  const sameOrigin = location.origin === origin;
  const eligible = core.isEligibleUrl({ path: location.pathname, search: location.search, hash: location.hash, type: config.type });
  const page = core.buildPage({
    origin,
    path: location.pathname,
    title: config.title || document.title,
    type: config.type,
    service: config.service,
    portfolio: config.portfolio,
  });
  const trackingAvailable = Boolean(config.release) && sameOrigin;
  const trackingActive = trackingAvailable && eligible;
  const replayConfigured = Boolean(config.replay) && trackingAvailable;
  const consentVersion = Number(config.consentVersion) || 1;

  let preference = { valid: false, analytics: false, replay: false, savedAt: 0 };
  let analyticsGranted = false;
  let replayGranted = false;
  let gtmLoaded = false;
  let pageViewSent = false;
  let serviceViewSent = false;
  let portfolioViewSent = false;
  let formStarted = false;
  const acceptedLeads = new Set();

  const storage = {
    get() { try { return window.localStorage.getItem(core.STORAGE_KEY); } catch { return null; } },
    set(value) { try { window.localStorage.setItem(core.STORAGE_KEY, value); return true; } catch { return false; } },
  };
  const readPreference = () => core.parsePreferences(storage.get(), { version: consentVersion });
  preference = readPreference();

  const dataLayer = (window.dataLayer = window.dataLayer || []);
  const gtag = function () { dataLayer.push(arguments); };

  const pushEvent = (payload) => { if (analyticsGranted) dataLayer.push(payload); };

  function lifecycleEvent(name) {
    return {
      event: "dv_event",
      dv_event_name: name,
      dv_page_location: page.location,
      dv_page_title: page.title,
      dv_page_referrer: "",
      dv_page_type: page.type,
      dv_service: page.service,
      dv_portfolio: page.portfolio,
      dv_placement: "",
      dv_action: "",
      dv_reason: "",
      dv_platform: "",
    };
  }

  function emitGeneric(name, params = {}) {
    const payload = core.sanitizeEvent(name, params, page);
    if (payload) pushEvent({ event: "dv_event", ...payload });
  }

  function emitPageViews() {
    if (!analyticsGranted) return;
    if (!pageViewSent) { pageViewSent = true; pushEvent(lifecycleEvent("page_view")); }
    if (page.type === "service" && page.service && !serviceViewSent) { serviceViewSent = true; pushEvent(lifecycleEvent("service_view")); }
    if (page.type === "portfolio" && page.portfolio && !portfolioViewSent) { portfolioViewSent = true; pushEvent(lifecycleEvent("portfolio_view")); }
  }

  function loadGtm() {
    if (gtmLoaded || !trackingActive || !analyticsGranted || !config.gtm) return;
    gtmLoaded = true;
    dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
    dataLayer.push({
      event: "dv_measurement_ready",
      dv_ga4_id: config.ga4 || "",
      dv_clarity_id: replayGranted ? config.clarity || "" : "",
      dv_replay_allowed: replayGranted,
      dv_page_location: page.location,
      dv_page_title: page.title,
      dv_page_referrer: "",
    });
    const script = document.createElement("script");
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(config.gtm)}`;
    document.head.appendChild(script);
    emitPageViews();
  }

  function clearAnalyticsCookies() {
    const names = document.cookie.split(";").map((c) => c.split("=")[0].trim()).filter((n) => /^(_ga|_gid|_gat|_gcl|_clck|_clsk)/.test(n));
    for (const name of names) {
      for (const domain of ["", location.hostname, `.${location.hostname}`]) {
        document.cookie = `${name}=; Max-Age=0; path=/;${domain ? ` domain=${domain};` : ""} SameSite=Lax`;
      }
    }
  }

  function applyConsent({ analytics, replay, persist = true }) {
    const analyticsChoice = Boolean(analytics);
    const replayChoice = Boolean(analyticsChoice && replay);
    analyticsGranted = analyticsChoice && trackingActive;
    replayGranted = Boolean(replay && analyticsGranted && replayConfigured);
    if (persist) {
      const saved = storage.set(core.serializePreferences({ analytics: analyticsChoice, replay: replayChoice }, { version: consentVersion }));
      if (!saved) ui.note("Your browser could not save this choice. It applies to this visit only.");
    }
    gtag("consent", "update", core.consentUpdate({ analytics: analyticsGranted }));
    if (typeof window.clarity === "function") window.clarity("consentv2", core.clarityConsent({ analytics: analyticsGranted }));
    if (analyticsGranted) loadGtm();
    ui.sync({ analytics: analyticsChoice, replay: replayChoice });
  }

  function withdrawIfNeeded(nextAnalytics) {
    if (!analyticsGranted || nextAnalytics) return false;
    gtag("consent", "update", core.consentUpdate({ analytics: false }));
    if (typeof window.clarity === "function") window.clarity("consentv2", core.clarityConsent({ analytics: false }));
    clearAnalyticsCookies();
    if (gtmLoaded) { location.reload(); return true; }
    return false;
  }

  // Persist the new choice synchronously BEFORE any reload. The previous
  // withdrawal path reloaded first (to stop GTM/Clarity) and returned early,
  // so turning analytics OFF while GTM was loaded never reached storage and
  // the reload restored the stale ON preference.
  const saveConsent = ({ analytics, replay }) => {
    const wasAnalytics = analyticsGranted;
    const wasReplay = replayGranted;
    const wasLoaded = gtmLoaded;
    applyConsent({ analytics, replay });
    // Only reload into the new state if the write actually landed; if storage
    // failed, keep the in-memory (possibly denied) state for this visit
    // rather than reloading back into a stale grant.
    const persisted = readPreference();
    const persistedOk = persisted.valid && persisted.analytics === Boolean(analytics) && persisted.replay === Boolean(analytics && replay);
    if (wasAnalytics && !analyticsGranted) clearAnalyticsCookies();
    if (persistedOk && wasLoaded && (analyticsGranted !== wasAnalytics || replayGranted !== wasReplay)) location.reload();
  };

  const ui = initConsentUi({
    core,
    trackingActive: trackingAvailable,
    replayConfigured,
    decision: core.decide({ preference, trackingActive, replayConfigured }),
    onAccept: () => saveConsent({ analytics: true, replay: replayConfigured }),
    onReject: () => saveConsent({ analytics: false, replay: false }),
    onSave: (prefs) => saveConsent(prefs),
  });

  if (preference.valid) applyConsent({ analytics: preference.analytics, replay: preference.replay, persist: false });

  // Cross-tab and bfcache re-checks: never keep a stale opt-in or replay grant.
  const syncConsent = () => {
    const next = readPreference();
    const nextAnalytics = Boolean(next.valid && next.analytics && trackingActive);
    const nextReplay = Boolean(nextAnalytics && next.replay && replayConfigured);
    if (nextAnalytics === analyticsGranted && nextReplay === replayGranted) {
      ui.sync({ analytics: next.valid && next.analytics, replay: next.valid && next.replay });
      return;
    }
    
    if (!nextAnalytics && withdrawIfNeeded(false)) return;
    // Reload so GTM and Clarity start or stop with the new consent state.
    location.reload();
  };
  window.addEventListener("storage", (event) => {
    if (event.key !== core.STORAGE_KEY) return;
    syncConsent();
  });
  window.addEventListener("pageshow", (event) => {
    if (!event.persisted) return;
    syncConsent();
  });

  // Categorical click events only. No URL, form value or personal data.
  document.addEventListener("click", (event) => {
    const el = event.target.closest("[data-track]");
    if (!el) return;
    const placement = el.dataset.placement || "content";
    switch (el.dataset.track) {
      case "call": emitGeneric("click_to_call", { placement }); break;
      case "email": emitGeneric("email_click", { placement }); break;
      case "whatsapp": emitGeneric("whatsapp_click", { placement }); break;
      case "social": emitGeneric("social_click", { platform: el.dataset.platform }); break;
      case "cta": emitGeneric("cta_click", { placement, action: el.dataset.action }); break;
      default: break;
    }
  });

  api = {
    formStart() { if (formStarted) return; formStarted = true; emitGeneric("form_start", { placement: "contact" }); },
    formError(reason) { emitGeneric("form_error", { placement: "contact", reason }); },
    leadAccepted(leadId) {
      if (!analyticsGranted || !leadId || acceptedLeads.has(leadId)) return;
      acceptedLeads.add(leadId);
      pushEvent(lifecycleEvent("generate_lead"));
    },
  };
  return api;
}

export function getMeasurementApi() { return api; }
