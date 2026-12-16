// Consent banner and preference dialog markup. Behaviour lives in
// src/client/measurement.js; this module only renders the accessible structure.
function markup({ trackingActive, replayConfigured }) {
  const optionalCopy = [
    trackingActive ? "analytics" : "",
    trackingActive && replayConfigured ? "session replay" : "",
  ].filter(Boolean).join(" and ");
  return `
<div class="consent-banner" data-consent-banner hidden>
  <div class="consent-banner-text">
    <p><strong>Your choice.</strong> We use ${optionalCopy || "optional tools"} only if you agree. Necessary storage remembers your choice. Read our <a href="/privacy/">Privacy Policy</a>.</p>
  </div>
  <div class="consent-actions">
    <button type="button" class="btn" data-consent-accept>Accept all</button>
    <button type="button" class="btn btn-ghost" data-consent-reject>Reject optional</button>
    <button type="button" class="consent-manage" data-consent-manage>Manage preferences</button>
  </div>
</div>
<div class="consent-dialog" data-consent-dialog hidden>
  <div class="consent-backdrop" data-consent-close></div>
  <div class="consent-panel" role="dialog" aria-modal="true" aria-labelledby="consent-title" aria-describedby="consent-desc" tabindex="-1">
    <h2 id="consent-title">Cookie preferences</h2>
    <p id="consent-desc">Choose which optional tools may run. Necessary storage is always on. You can change this later from the footer.</p>
    <div class="consent-option">
      <div><h3>Necessary storage</h3><p>Remembers your choice and keeps the site secure. Always on.</p></div>
      <label class="consent-switch"><input type="checkbox" checked disabled aria-label="Necessary storage is always on"><span></span></label>
    </div>
    <div class="consent-option">
      <div><h3>Analytics</h3><p>Aggregated page and interaction measurement. Off unless you agree.</p></div>
      <label class="consent-switch"><input type="checkbox" data-consent-analytics${trackingActive ? "" : " disabled"} aria-label="Analytics"><span></span></label>
    </div>
    <div class="consent-option">
      <div><h3>Session replay</h3><p>Optional anonymised replay with form fields masked. Requires analytics. Off unless you agree.</p></div>
      <label class="consent-switch"><input type="checkbox" data-consent-replay${trackingActive && replayConfigured ? "" : " disabled"} aria-label="Session replay"><span></span></label>
    </div>
    <p class="consent-note" data-consent-note>${trackingActive ? "Advertising is never enabled on this site." : "Optional analytics and replay are not active on this site right now."}</p>
    <div class="consent-actions">
      <button type="button" class="btn" data-consent-save>Save preferences</button>
      <button type="button" class="btn btn-ghost" data-consent-close>Close</button>
    </div>
    <a class="consent-policy" href="/privacy/">Read the Privacy Policy</a>
  </div>
</div>`;
}

module.exports = { markup };
