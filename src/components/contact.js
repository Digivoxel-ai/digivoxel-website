// Contact conversion component: the enquiry form.
// The form posts to the first-party PHP endpoint; no field values are ever put
// into a URL, analytics payload or WhatsApp message.
const { escapeHtml: e } = require("../lib/html");

function form({ business, services }) {
  const field = ({ id, name, label, type = "text", required = false, autocomplete = "", placeholder = "", maxlength = 100, extra = "", mod = "" }) => `
        <div class="field ${mod}" data-reveal>
          <label for="${id}">${e(label)}${required ? ' <span class="req" aria-hidden="true">*</span>' : ' <span class="opt">(optional)</span>'}</label>
          <input id="${id}" name="${name}" type="${type}"${required ? " required" : ""}${autocomplete ? ` autocomplete="${autocomplete}"` : ""} placeholder="${e(placeholder)}" maxlength="${maxlength}" aria-describedby="err-${name}"${extra}>
          <p class="field-error" id="err-${name}" data-error-for="${name}"></p>
        </div>`;
  return `<form class="contact-form two-col" data-contact-form action="/contact.php" method="post">
      <div class="contact-grid">
        ${field({ id: "f-name", name: "name", label: "Name", required: true, autocomplete: "name", placeholder: "Your name", maxlength: 100, extra: ' pattern="[A-Za-z ]+" title="Letters only"', mod: "field--name" })}
        ${field({ id: "f-email", name: "email", label: "Email", type: "email", required: true, autocomplete: "email", placeholder: "you@company.com", maxlength: 254, mod: "field--email" })}
        ${field({ id: "f-phone", name: "phone", label: "Phone", type: "tel", autocomplete: "tel", placeholder: "Your phone number", maxlength: 15, extra: ' inputmode="numeric" pattern="[0-9]+" title="Numbers only"', mod: "field--phone" })}
        ${field({ id: "f-link", name: "link", label: "Website or social link", type: "url", autocomplete: "url", placeholder: "https://", maxlength: 300, mod: "field--website" })}
        <div class="field field--service" data-reveal>
          <label for="f-service">Service <span class="opt">(optional)</span></label>
          <select id="f-service" name="service" aria-describedby="err-service">
            <option value="">What can we help with?</option>
            ${services.map((s) => `<option value="${e(s.slug)}">${e(s.name)}</option>`).join("")}
          </select>
          <p class="field-error" id="err-service" data-error-for="service"></p>
        </div>
        <div class="field field--message" data-reveal>
          <label for="f-msg">Message <span class="req" aria-hidden="true">*</span></label>
          <textarea id="f-msg" name="message" rows="1" placeholder="Tell us about your project" required maxlength="1000" aria-describedby="err-message"></textarea>
          <p class="field-error" id="err-message" data-error-for="message"></p>
        </div>
      </div>
      <input class="hp" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
      <input type="hidden" name="idempotency_key" value="" data-idempotency>
      <div class="contact-actions">
        <div class="contact-submit" data-reveal>
          <button class="btn" type="submit">Contact now</button>
          <p class="status" data-form-status role="status" aria-live="polite"></p>
          <p class="form-privacy">Your details are used only to respond to this enquiry. See our <a href="/privacy/">Privacy Policy</a>.</p>
        </div>
        <div class="email-block" data-reveal>
          <h3>Prefer email or a call?</h3>
          <a href="mailto:${e(business.email)}" data-track="email" data-placement="contact">${e(business.email)}</a>
          <a href="tel:${e(business.phoneE164)}" data-track="call" data-placement="contact">${e(business.phone)}</a>
          <p>Ready to grow your brand?<br>Tell us where you want to go.</p>
        </div>
      </div>
    </form>`;
}

module.exports = { form };
