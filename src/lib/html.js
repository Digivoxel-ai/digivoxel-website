// HTML/JSON escaping helpers. Everything that reaches a template goes through
// these functions so user- or config-supplied values can never break markup.

const ESCAPES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (c) => ESCAPES[c]);

// JSON embedded in a <script> element: escape "<" so a value can never close the
// tag, and escape the two JavaScript line separators for older parsers.
const safeJson = (value) =>
  JSON.stringify(value)
    .replace(/</g, "\\u003c")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");

const jsonScript = (value, id = "") =>
  `<script type="application/json"${id ? ` id="${escapeHtml(id)}"` : ""}>${safeJson(value)}</script>`;

const jsonLd = (value) => `<script type="application/ld+json">${safeJson(value)}</script>`;

module.exports = { escapeHtml, safeJson, jsonScript, jsonLd };
