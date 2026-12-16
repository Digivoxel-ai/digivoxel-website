// Small presentational helpers shared by pages. Decorative technical labels are
// hidden from assistive technology because they carry no meaning.
const { escapeHtml: e } = require("../lib/html");

const tech = (cls = "tech-lines") => `<svg class="${cls}" aria-hidden="true" focusable="false"><use href="#i-tech"/></svg>`;
const techSm = (cls = "tech-lines sm") => `<svg class="${cls}" aria-hidden="true" focusable="false"><use href="#i-tech-sm"/></svg>`;

const vlines = (groups = [], cls = "") => `<div class="vlines ${cls}" aria-hidden="true">${groups
  .map((group) => `<span>${group.map((text) => `<i class="micro" data-scramble>${e(text)}</i>`).join("")}</span>`)
  .join("")}</div>`;

const smallHeading = (text, extra = "", level = 3) => {
  const tag = [2, 3, 4].includes(level) ? `h${level}` : "h3";
  return `<div class="small-heading" data-reveal>${tech()}<${tag} class="h-md">${text}</${tag}>${extra}</div>`;
};

const splitLines = (lines) =>
  lines.map((line, i) => `<span class="split-line" style="--d:${(i * 0.08).toFixed(2)}s"><span>${line}</span></span>`).join("");

module.exports = { tech, techSm, vlines, smallHeading, splitLines };
