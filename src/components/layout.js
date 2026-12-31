// Shared page shell: head, header, mobile menu, footer, contact dock, consent UI
// and script includes. All public values come from src/config.
const { escapeHtml: e, jsonScript, jsonLd } = require("../lib/html");
const consentComponent = require("./consent");

const HERO_NAV = [
  ["Home", "#hero"],
  ["About", "/about/"],
  ["Services", "#services"],
  ["Process", "#process"],
  ["Work", "/cases/"],
  ["Contact", "#contact"],
];

const HEADER_NAV = [
  ["Home", "/"],
  ["About", "/about/"],
  ["Services", "/services/"],
  ["Process", "/#process"],
  ["Work", "/cases/"],
  ["Contact", "/#contact"],
];

const SOCIAL_META = {
  instagram: ["Instagram", "i-instagram"],
  x: ["X", "i-x"],
  linkedin: ["LinkedIn", "i-linkedin"],
  facebook: ["Facebook", "i-facebook"],
  youtube: ["YouTube", "i-youtube"],
};

const SPRITE_PATHS = require("./sprite-paths");

function createLayout({ business, integrations, measurement, services, asset }) {
  const ORIGIN = business.canonicalOrigin;
  const abs = (p) => new URL(p, `${ORIGIN}/`).href;
  const logo = (sizes = "220px", loading = "eager") =>
    `<picture><source type="image/webp" srcset="/assets/img/brand/digivoxel-logo-sm.webp 480w, /assets/img/brand/digivoxel-logo-md.webp 720w, /assets/img/brand/digivoxel-logo.webp 1400w" sizes="${sizes}"><img src="/assets/img/brand/digivoxel-logo-sm.png" srcset="/assets/img/brand/digivoxel-logo-sm.png 480w, /assets/img/brand/digivoxel-logo-md.png 720w, /assets/img/brand/digivoxel-logo.png 1400w" sizes="${sizes}" width="480" height="151" alt="Anaganaga Digivoxel – The Voice of Digital" loading="${loading}" decoding="async"></picture>`;

  // Standalone DIGIVOXEL mark for the navigation. The approved wordmark exists
  // only as a raster in this project, so its alpha channel is used as a mask and
  // the visible colour comes from currentColor (white on dark, black on light).
  const navLogo = () =>
    `<span class="logo-mark" aria-hidden="true"></span>`;

  // Footer social order is fixed by the approved design. Only configured
  // profiles become links; the rest stay as non-interactive placeholders until
  // an official URL is supplied in src/config/integrations.json.
  const FOOTER_SOCIALS = ["instagram", "facebook", "linkedin", "x"];
  const socials = FOOTER_SOCIALS.map((key) => {
    const [label, icon] = SOCIAL_META[key];
    return { key, label, icon, url: integrations.socials[key] || "" };
  });
  const socialMarkup = () => socials.map((s) => (s.url
    ? `<a class="social" href="${e(s.url)}" target="_blank" rel="noopener noreferrer" aria-label="DigiVoxel on ${e(s.label)}" data-track="social" data-platform="${e(s.key)}"><svg viewBox="0 0 24 24" aria-hidden="true"><use href="#${s.icon}"/></svg></a>`
    : `<span class="social is-pending" data-platform="${e(s.key)}" aria-hidden="true"><svg viewBox="0 0 24 24"><use href="#${s.icon}"/></svg></span>`)).join("\n          ");

  const whatsapp = business.whatsapp;
  const whatsappUrl = whatsapp.enabled && whatsapp.verified
    ? `https://wa.me/${whatsapp.e164}?text=${encodeURIComponent(whatsapp.message || "Hi DigiVoxel, I'd like to discuss a project.")}`
    : "";

  const sprite = `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">${SPRITE_PATHS}</svg>`;

  const head = ({ title, description, path, image = "/assets/img/og-image.jpg", type = "website", noindex = false, schema = [], pageType = "page", service = "", portfolio = "", preloadImages = [] }) => {
    const canonical = abs(path);
    const ogImage = abs(image);
    const verification = [
      integrations.googleVerificationToken ? `<meta name="google-site-verification" content="${e(integrations.googleVerificationToken)}">` : "",
      integrations.bingVerificationToken ? `<meta name="msvalidate.01" content="${e(integrations.bingVerificationToken)}">` : "",
    ].filter(Boolean).join("\n");
    const pageConfig = {
      path,
      title,
      type: pageType,
      service,
      portfolio,
      release: Boolean(measurement.trackingActive),
      origin: ORIGIN,
      gtm: measurement.trackingActive ? integrations.gtmContainerId : "",
      ga4: measurement.trackingActive ? integrations.ga4MeasurementId : "",
      clarity: measurement.trackingActive ? integrations.clarityProjectId : "",
      replay: Boolean(measurement.trackingActive && measurement.replayConfigured),
      consentVersion: integrations.consentVersion,
    };
    return `<!doctype html>
<html lang="en" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e(title)}</title>
<meta name="description" content="${e(description)}">
${noindex ? '<meta name="robots" content="noindex, follow">' : '<meta name="robots" content="index, follow">'}
<link rel="canonical" href="${e(canonical)}">
<meta property="og:type" content="${e(type)}">
<meta property="og:site_name" content="${e(business.tradeName)}">
<meta property="og:title" content="${e(title)}">
<meta property="og:description" content="${e(description)}">
<meta property="og:url" content="${e(canonical)}">
<meta property="og:image" content="${e(ogImage)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${e(title)}">
<meta name="twitter:description" content="${e(description)}">
<meta name="twitter:image" content="${e(ogImage)}">
${verification}
<link rel="icon" type="image/png" href="/assets/img/favicon.png">
<link rel="apple-touch-icon" href="/assets/img/apple-touch-icon.png">
<meta name="theme-color" content="#000000">
<link rel="preload" href="/assets/fonts/mozilla-text.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/inter-display-300.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/img/panda-christmas.webp" as="image" type="image/webp" fetchpriority="high">
${preloadImages.map((p) => `<link rel="preload" href="${e(p.href)}" as="image" type="image/webp"${p.media ? ` media="${e(p.media)}"` : ""}${p.fetchpriority ? ` fetchpriority="${e(p.fetchpriority)}"` : ""}>`).join("\n")}
<link rel="stylesheet" href="${e(asset("/assets/css/style.css"))}">
<link rel="stylesheet" href="${e(asset("/assets/css/consent.css"))}">
<link rel="stylesheet" href="${e(asset("/assets/css/ai-assistant.css"))}">
<script>document.documentElement.classList.remove("no-js");document.documentElement.classList.add("js");setTimeout(function(){if(!window.__dvMainLoaded)document.documentElement.classList.add("reveal-fallback");},3000);</script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag("consent","default",{ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied",analytics_storage:"denied",functionality_storage:"denied",personalization_storage:"denied",security_storage:"granted",ads_data_redaction:true,url_passthrough:false});</script>
${jsonScript(pageConfig, "dv-page")}
${schema.map((s) => jsonLd(s)).join("\n")}
</head>`;
  };

  const header = ({ hiddenOnHero = false, current = "" } = {}) => {
    const isActive = (href) => (href === "/" ? current === "/" : current.startsWith(href.replace(/#.*$/, "")));
    return `<a class="skip-link" href="#main">Skip to content</a>
<header class="site-header${hiddenOnHero ? " is-hidden" : ""}" data-header data-nav-theme="dark"${hiddenOnHero ? " data-hide-on-hero" : ""}>
  <div class="container">
    <a class="logo" href="/" aria-label="DigiVoxel home">${navLogo()}</a>
    <nav class="nav" aria-label="Main">
      ${HEADER_NAV.map(([label, href]) => `<a href="${e(href)}"${isActive(href) && !href.includes("#") ? ' aria-current="page"' : ""}>${e(label)}</a>`).join("\n      ")}
    </nav>
    <button class="menu-toggle" data-menu-open aria-expanded="false" aria-controls="mobile-menu">Menu</button>
  </div>
</header>
<div class="mobile-menu" id="mobile-menu" data-menu aria-hidden="true" inert>
  <div class="top">
    <a class="logo" href="/" aria-label="DigiVoxel home">${navLogo()}</a>
    <button class="menu-toggle" data-menu-close aria-label="Close menu">Close</button>
  </div>
  <nav aria-label="Mobile">
    ${HEADER_NAV.map(([label, href]) => `<a href="${e(href)}" data-menu-link>${e(label)}</a>`).join("\n    ")}
  </nav>
</div>`;
  };

  const footer = () => `<footer class="site-footer">
  <div class="vlines" aria-hidden="true"><span></span><span></span><span></span><span></span></div>
  <div class="curved-menu is-static" data-curved-menu>
    <div class="curved-menu-inner">
      ${HEADER_NAV.map(([label, href]) => `<a href="${e(href)}">${e(label)}</a>`).join("\n      ")}
    </div>
    <div class="footer-fan" data-footer-fan aria-hidden="true">
      ${[1, 2, 3, 4, 5].map((n) => `<video src="/assets/video/footer-clip-${n}.mp4" muted loop playsinline preload="none" data-lazy-video></video>`).join("\n      ")}
    </div>
  </div>
  <div class="container">
    <div class="footer-main">
      <div class="footer-contact" data-reveal>
        <a class="location" href="${e(business.location.mapsUrl)}" target="_blank" rel="noopener noreferrer" aria-label="DigiVoxel location on Google Maps: ${e(business.location.footerLabel)} (opens in a new tab)"><svg aria-hidden="true"><use href="#i-pin"/></svg><span class="loc-text">${e(business.location.footerLabel)} <svg class="ext" viewBox="0 0 12 12" aria-hidden="true"><path d="M3.2 8.8 8.8 3.2M4.4 3.2h4.4v4.4"/></svg></span></a>
        <a href="mailto:${e(business.email)}" data-track="email" data-placement="footer"><svg viewBox="0 0 16 16" aria-hidden="true"><use href="#i-mail"/></svg><span>${e(business.email)}</span></a>
        <a href="tel:${e(business.phoneE164)}" data-track="call" data-placement="footer"><svg viewBox="0 0 16 16" aria-hidden="true"><use href="#i-phone"/></svg><span>${e(business.phone)}</span></a>
        ${whatsappUrl ? `<a href="${e(whatsappUrl)}" target="_blank" rel="noopener noreferrer" data-track="whatsapp" data-placement="footer"><svg aria-hidden="true"><use href="#i-whatsapp"/></svg><span>WhatsApp</span></a>` : ""}
        <div class="socials">
          ${socialMarkup()}
        </div>
      </div>
      <div class="center" data-reveal>
        <a class="logo" href="/" aria-label="DigiVoxel home">${navLogo()}</a>
        <p>${e("DigiVoxel is a creative and digital growth agency building brands through strategy, design, marketing and media planning.")}</p>
      </div>
      <div class="footer-right" data-reveal>
        <div class="clock"><svg viewBox="0 0 16 16" aria-hidden="true"><use href="#i-clock"/></svg><span data-clock data-tz="${e(business.location.timeZone)}">--:--</span><span class="city">${e(business.location.label)}</span></div>
      </div>
    </div>
    <div class="footer-bottom">
      <div class="legal">
        <a href="/terms/">Terms &amp; Conditions</a><i aria-hidden="true"></i><a href="/privacy/">Privacy Policy</a><i aria-hidden="true"></i><button type="button" class="cookie-prefs" data-consent-open>Cookie preferences</button>
      </div>
      <div class="copy">© DigiVoxel - The Voice of Digital.</div>
    </div>
  </div>
</footer>`;

  const footerMinimal = () => `<footer class="site-footer site-footer--minimal">
  <div class="container">
    <div class="footer-bottom">
      <div class="legal">
        <a href="/terms/">Terms &amp; Conditions</a><i aria-hidden="true"></i><a href="/privacy/">Privacy Policy</a><i aria-hidden="true"></i><button type="button" class="cookie-prefs" data-consent-open>Cookie preferences</button>
      </div>
      <div class="copy">© DigiVoxel - The Voice of Digital.</div>
    </div>
  </div>
</footer>`;

  const consent = () => consentComponent.markup({
    trackingActive: measurement.trackingActive,
    replayConfigured: measurement.replayConfigured,
  });

  const scripts = () => `<script src="${e(asset("/assets/js/consent-core.js"))}"></script>
<script type="module" src="${e(asset("/assets/js/main.js"))}"></script>
<script src="${e(asset("/assets/js/panda-guide.js"))}" defer fetchpriority="high"></script>
<script src="${e(asset("/assets/js/ai-assistant.js"))}" defer></script>
</body>
</html>`;

  return { head, header, footer, footerMinimal, consent, scripts, sprite, logo, abs, ORIGIN, HERO_NAV };
}

module.exports = { createLayout, HERO_NAV, HEADER_NAV };
