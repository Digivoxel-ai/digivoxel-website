// Contact conversion component: the enquiry form.
const { escapeHtml: e } = require("../lib/html");

function form({ business, services }) {
  const field = ({ id, name, label, type = "text", required = false, autocomplete = "", placeholder = "", maxlength = 100, extra = "", mod = "" }) => `
        <div class="field ${mod}" data-reveal>
          <label for="${id}">${e(label)}${required ? ' <span class="req" aria-hidden="true">*</span>' : ' <span class="opt">(optional)</span>'}</label>
          <input id="${id}" name="${name}" type="${type}"${required ? " required" : ""}${autocomplete ? ` autocomplete="${autocomplete}"` : ""} placeholder="${e(placeholder)}" maxlength="${maxlength}" aria-describedby="err-${name}"${extra}>
          <p class="field-error" id="err-${name}" data-error-for="${name}"></p>
        </div>`;
  return `<div class="contact-form-shell" data-contact-shell>
    <form class="contact-form" data-contact-form action="/contact.php" method="post">
      <div class="contact-grid">
        ${field({ id: "f-name", name: "name", label: "Name", required: true, autocomplete: "name", placeholder: "Your name", maxlength: 100, extra: ' pattern="[A-Za-z ]+" title="Letters only"', mod: "field--name" })}
        ${field({ id: "f-phone", name: "phone", label: "Phone number", type: "tel", required: true, autocomplete: "tel", placeholder: "Your phone number", maxlength: 15, extra: ' inputmode="numeric" pattern="[0-9]+" title="Numbers only"', mod: "field--phone" })}
        ${field({ id: "f-email", name: "email", label: "Email", type: "email", autocomplete: "email", placeholder: "you@company.com", maxlength: 254, mod: "field--email" })}
        <div class="field field--service" data-reveal>
          <label for="f-service">Service <span class="opt">(optional)</span></label>
          <select id="f-service" name="service" aria-describedby="err-service">
            <option value="">Choose a service</option>
            ${services.map((s) => `<option value="${e(s.slug)}">${e(s.name)}</option>`).join("")}
          </select>
          <p class="field-error" id="err-service" data-error-for="service"></p>
        </div>
        <div class="field field--message" data-reveal>
          <label for="f-msg">Message <span class="opt">(optional)</span></label>
          <textarea id="f-msg" name="message" rows="1" placeholder="Tell us about your project" maxlength="1000" aria-describedby="err-message"></textarea>
          <p class="field-error" id="err-message" data-error-for="message"></p>
        </div>
        <div class="contact-submit-actions" data-reveal>
          <button class="btn" type="submit">Contact now</button>
          <p class="status" data-form-status role="status" aria-live="polite"></p>
        </div>
        <div class="contact-details" data-reveal>
          <h3>Prefer email or a call?</h3>
          <a href="mailto:${e(business.email)}" data-track="email" data-placement="contact">${e(business.email)}</a>
          <a href="tel:${e(business.phoneE164)}" data-track="call" data-placement="contact">${e(business.phone)}</a>
        </div>
        <p class="form-privacy contact-privacy">Your details are used only to respond to this enquiry. See our <a href="/privacy/">Privacy Policy</a>.</p>
      </div>
      <input class="hp" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
      <input type="hidden" name="idempotency_key" value="" data-idempotency>
    </form>
    <section class="contact-confirmation" data-contact-confirmation hidden aria-labelledby="confirmation-title">
      <span class="contact-success-icon" aria-hidden="true"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="24"/><path d="M15 27l7 7 15-16"/></svg></span>
      <p class="confirmation-label">Enquiry received</p>
      <h2 id="confirmation-title" tabindex="-1" data-confirmation-title>You’re all set.</h2>
      <p class="confirmation-copy">Your enquiry has been received. Our team will get in touch with you shortly.</p>
      <p class="confirmation-reference">Reference: <span data-lead-reference>—</span></p>
      <button type="button" class="confirmation-again" data-submit-another>Submit another enquiry</button>
      <div class="confirmation-contact">
        <a href="mailto:${e(business.email)}">${e(business.email)}</a>
        <span aria-hidden="true">·</span>
        <a href="tel:${e(business.phoneE164)}">${e(business.phone)}</a>
      </div>
    </section>
  </div>`;
}

module.exports = { form };
