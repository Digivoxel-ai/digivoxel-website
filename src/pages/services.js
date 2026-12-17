// Services hub and service detail pages, generated from src/content/services.js
// and the experience layer in src/content/service-experience.js.
// Each detail page owns exactly one primary intent (see seo-targets.js).
const { escapeHtml: e } = require("../lib/html");
const { techSm, smallHeading } = require("../components/decor");
const EXPERIENCE = require("../content/service-experience");

const HYDERABAD = { "@type": "City", name: "Hyderabad", containedInPlace: { "@type": "AdministrativeArea", name: "Telangana" } };
const INDIA = { "@type": "Country", name: "India" };

function cta(ctx, label = "Start a conversation", href = "/#contact") {
  return `<section class="page-cta">
  <div class="container">
    <h2 class="h-xl">Have a goal in mind<span class="dot">?</span></h2>
    <p>Tell us what you are trying to achieve and we will suggest the right starting point.</p>
    <a class="btn" href="${e(href)}" data-track="cta" data-action="enquiry" data-placement="content">${techSm("tl a")}${techSm("tl b")}${e(label)}</a>
  </div>
</section>`;
}

function breadcrumb(ctx, items) {
  return `<nav class="breadcrumb" aria-label="Breadcrumb"><ol>${items
    .map(([label, href], i) => i === items.length - 1
      ? `<li><span aria-current="page">${e(label)}</span></li>`
      : `<li><a href="${e(href)}">${e(label)}</a></li>`)
    .join("")}</ol></nav>`;
}

function breadcrumbSchema(ORIGIN, path, items) {
  return {
    "@type": "BreadcrumbList",
    "@id": `${ORIGIN}${path}#breadcrumb`,
    itemListElement: items.map(([name, href], i) => ({ "@type": "ListItem", position: i + 1, name, item: `${ORIGIN}${href}` })),
  };
}

const enquiryHref = (slug) => `/?service=${encodeURIComponent(slug)}#contact`;

// One shared example block whose composition changes with the service while
// the content stays specific: split, steps, formats, audit, metrics or schedule.
function exampleBlock(s) {
  const ex = s.experience.example;
  if (!ex) return "";
  const items = ex.items.map(([label, text, href]) => `<div class="svc-example-item">
        ${href ? `<a class="svc-example-label" href="${e(href)}">${e(label)} <span aria-hidden="true">→</span></a>` : `<span class="svc-example-label">${e(label)}</span>`}
        <p>${e(text)}</p>
      </div>`).join("");
  return `<section class="svc-example svc-example--${e(ex.layout || "split")}" aria-labelledby="svc-example-title" data-reveal>
    <div class="svc-example-head">
      <span class="svc-example-tag">${e(ex.label || "Illustrative example")}</span>
      <h2 id="svc-example-title">${e(ex.title)}</h2>
      <p>${e(ex.note)}</p>
    </div>
    ${ex.swatches ? `<div class="svc-swatches" aria-hidden="true">${ex.swatches.map((c) => `<span style="background:${e(c)}"></span>`).join("")}</div>` : ""}
    ${ex.type ? `<div class="svc-type" aria-hidden="true"><span class="svc-type-aa">${e(ex.type[0])}</span><span>${e(ex.type[1])}</span><strong>${e(ex.type[2])}</strong></div>` : ""}
    <div class="svc-example-body">${items}</div>
    ${ex.footer ? `<p class="svc-example-foot">${e(ex.footer)}</p>` : ""}
  </section>`;
}

function heroArt() {
  return `<div class="svc-hero-art" aria-hidden="true">
      <div class="svc-hero-aa">Aa</div>
      <div class="svc-hero-meta">Mozilla Text · Inter Display</div>
      <div class="svc-swatches"><span style="background:#0A0A0A"></span><span style="background:#FB4930"></span><span style="background:#F2F2F2"></span></div>
      <div class="svc-hero-scale"><span>Logo</span><span>Type</span><span>Colour</span></div>
    </div>`;
}

module.exports = function servicesPages(ctx) {
  const { layout, services } = ctx;
  const ORIGIN = layout.ORIGIN;
  const routes = [];
  const items = services.map((s) => ({ ...s, experience: EXPERIENCE[s.slug] || {} }));
  const groups = [
    { key: "brand", title: "Brand & Identity", intro: "Decide what you stand for, then make it visible.", list: items.filter((s) => s.experience.group === "brand") },
    { key: "marketing", title: "Marketing & Media", intro: "Reach the right people and measure what happens.", list: items.filter((s) => s.experience.group === "marketing") },
  ];
  // V6 directory copy and featured order. Card art is the approved WebP set in
  // site/assets/img/services; ids follow the existing service slugs.
  const directoryCopy = {
    branding: "Positioning, messaging and identity brought together for a launch or rebrand.",
    "brand-strategy": "Define who you serve, why they should choose you and how to explain your value.",
    "visual-identity": "Get a logo, type, colour and practical guidelines your team can use.",
    "digital-marketing": "Build one plan for search, social, paid media and follow-up around a clear goal.",
    "performance-marketing": "Test ads and landing pages against a clear conversion goal.",
    "social-media-marketing": "Plan and produce posts, carousels and video around clear content themes.",
    seo: "Fix technical SEO issues and improve the pages customers search for.",
    "media-planning": "Decide which channels to use, how much to allocate and when to run each campaign.",
  };
  const artAlt = {
    branding: "A brand guideline book, stationery and packaging",
    "brand-strategy": "A strategy folio showing audience insights and a highlighted positioning statement",
    "visual-identity": "A typography specimen beside red, ivory and blue colour swatches",
    "digital-marketing": "A landing page on a laptop, a social feed on a phone and an email tile",
    "performance-marketing": "Two ad variations linked to a conversion result",
    "social-media-marketing": "A vertical product reel and two carousel posts",
    seo: "A browser search window with one result highlighted",
    "media-planning": "Staggered campaign placements on a schedule",
  };
  const artFile = (slug) => (slug === "seo" ? "seo-growth" : slug);
  const directoryGroups = [
    { id: "brand-services", title: "Brand & Identity", copy: "Give people a clear reason to choose you and a brand they’ll recognise.", feature: "branding", rest: ["brand-strategy", "visual-identity"] },
    { id: "marketing-services", title: "Marketing & Media", copy: "Find the right channels, reach the right people and see what’s working.", feature: "digital-marketing", rest: ["performance-marketing", "social-media-marketing", "seo", "media-planning"] },
  ];
  const byId = Object.fromEntries(items.map((s) => [s.slug, s]));
  const directoryCard = (slug, featured = false) => {
    const s = byId[slug];
    return `<a class="svc-dir-card${featured ? " svc-dir-card--featured" : ""}" href="/services/${e(s.slug)}/" aria-labelledby="svc-title-${e(s.slug)}" aria-describedby="svc-scope-${e(s.slug)}">
          <div class="svc-dir-copy">
            <h3 id="svc-title-${e(s.slug)}">${e(s.name)}</h3>
            <p id="svc-scope-${e(s.slug)}">${e(directoryCopy[s.slug])}</p>
            <span class="svc-dir-arrow" aria-hidden="true">↗</span>
          </div>
          <span class="svc-dir-art"><img src="/assets/img/services/${e(artFile(s.slug))}.webp" alt="${e(artAlt[s.slug])}" width="768" height="512" loading="lazy" decoding="async"></span>
        </a>`;
  };

  /* ------------------------------------------------------------------ HUB */
  const hubPath = "/services/";
  const hubCrumbs = breadcrumbSchema(ORIGIN, hubPath, [["Home", "/"], ["Services", hubPath]]);
  const hubList = {
    "@type": "ItemList",
    "@id": `${ORIGIN}${hubPath}#services`,
    name: "DigiVoxel services",
    itemListElement: items.map((s, i) => ({ "@type": "ListItem", position: i + 1, name: s.name, url: `${ORIGIN}/services/${s.slug}/` })),
  };
  routes.push({
    path: hubPath,
    out: "services/index.html",
    indexable: true,
    title: "Services in Hyderabad",
    html: `${layout.head({
      title: "Brand, Marketing & Media Services in Hyderabad | DigiVoxel",
      description: "Brand, marketing and media services in Hyderabad. Choose the service that fits a launch, a clearer position, more qualified enquiries or a better media mix.",
      path: hubPath,
      schema: [{ "@context": "https://schema.org", "@graph": [hubCrumbs, hubList] }],
    })}
<body>
${layout.sprite}
${layout.header({ current: hubPath })}
<main id="main" class="page-top services-hub services-v6">
  <div class="container">
    ${breadcrumb(ctx, [["Home", "/"], ["Services", hubPath]])}
    <header class="svc-v6-hero">
      <div class="svc-v6-intro">
        <p class="svc-eyebrow">DigiVoxel services · Hyderabad</p>
        <h1 class="svc-v6-title" data-reveal>Build your brand.<br>Grow demand<span class="dot">.</span></h1>
        <p class="svc-v6-summary" data-reveal>We connect brand, design, marketing and media around one plan. Choose the area you need, or tell us the goal and we will suggest the mix.</p>
        <nav class="svc-v6-jumps" aria-label="Jump to service group">
          <a href="#brand-services">Brand &amp; Identity</a>
          <a href="#marketing-services">Marketing &amp; Media</a>
        </nav>
      </div>
      <figure class="svc-v6-hero-art" data-reveal="scale">
        <img src="/assets/img/services/services-hero.webp" width="1280" height="853" alt="" fetchpriority="high" decoding="async">
      </figure>
    </header>
    ${directoryGroups.map((g) => `<section class="svc-v6-group" id="${g.id}" aria-labelledby="${g.id}-title">
      <header>
        <h2 id="${g.id}-title">${e(g.title)}<span class="dot">.</span></h2>
        <p>${e(g.copy)}</p>
      </header>
      <div class="svc-v6-grid">
        ${directoryCard(g.feature, true)}
        ${g.rest.map((slug) => directoryCard(slug)).join("\n        ")}
      </div>
    </section>`).join("\n    ")}
    <section class="svc-v6-cta" aria-labelledby="svc-v6-cta-title" data-reveal>
      <div>
        <h2 id="svc-v6-cta-title">Tell us the goal<span class="dot">.</span></h2>
        <p>Share what you’re working on and where you want to go.</p>
      </div>
      <a class="btn" href="/#contact" data-track="cta" data-action="enquiry" data-placement="content">${techSm("tl a")}${techSm("tl b")}Discuss your project</a>
    </section>
  </div>
</main>
${layout.footer()}
${layout.consent()}
${layout.scripts()}`,
  });

  /* ----------------------------------------------------------- DETAIL PAGES */
  for (const s of items) {
    const path = `/services/${s.slug}/`;
    const crumbs = [["Home", "/"], ["Services", hubPath], [s.name, path]];
    const group = groups.find((g) => g.key === s.experience.group);
    const organization = {
      "@type": "Organization",
      "@id": `${ORIGIN}/#organization`,
      name: ctx.business.legalName,
      alternateName: ctx.business.tradeName,
      url: `${ORIGIN}/`,
      logo: { "@type": "ImageObject", url: `${ORIGIN}/assets/img/brand/digivoxel-logo.png` },
      areaServed: [HYDERABAD, INDIA],
    };
    const serviceSchema = {
      "@type": "Service",
      "@id": `${ORIGIN}${path}#service`,
      name: s.name,
      serviceType: s.name,
      description: s.description,
      provider: { "@id": `${ORIGIN}/#organization` },
      areaServed: [HYDERABAD, INDIA],
      url: `${ORIGIN}${path}`,
    };
    const related = (s.related || []).map((slug) => items.find((o) => o.slug === slug)).filter(Boolean);
    const faqs = [...s.faq, ...(s.experience.extraFaq ? [s.experience.extraFaq] : [])];
    const visual = s.slug === "visual-identity";
    routes.push({
      path,
      out: `services/${s.slug}/index.html`,
      indexable: true,
      title: s.name,
      html: `${layout.head({
        title: s.title,
        description: s.description,
        path,
        pageType: "service",
        service: s.slug,
        schema: [{ "@context": "https://schema.org", "@graph": [organization, serviceSchema, breadcrumbSchema(ORIGIN, path, crumbs)] }],
      })}
<body>
${layout.sprite}
${layout.header({ current: path })}
<main id="main" class="page-top service-page">
  <div class="container">
    ${breadcrumb(ctx, crumbs)}
    <header class="svc-hero${visual ? " svc-hero--visual" : ""}" data-reveal>
      <div class="svc-hero-copy">
        ${group ? `<p class="svc-eyebrow">${e(group.title)}</p>` : ""}
        <h1 class="cases-title page-title page-title--service">${e(s.h1)}<span class="dot">.</span></h1>
        <p class="page-intro">${e(s.intro)}</p>
        <div class="svc-actions">
          <a class="btn" href="${enquiryHref(s.slug)}" data-track="cta" data-action="enquiry" data-placement="service">${techSm("tl a")}${techSm("tl b")}Discuss ${e(s.name)}</a>
          <a class="svc-text-link" href="#what-you-receive">What you receive <span aria-hidden="true">→</span></a>
        </div>
        ${s.experience.forWho ? `<p class="svc-for"><strong>Who it’s for:</strong> ${e(s.experience.forWho)}</p>` : ""}
      </div>
      ${visual ? heroArt() : ""}
    </header>
    ${exampleBlock(s)}
    <div class="svc-body">
      <section class="page-section" id="what-you-receive">
        ${smallHeading("What you receive", "", 2)}
        <ul class="check-list">${s.covers.map((c) => `<li>${e(c)}</li>`).join("")}</ul>
        <p class="scope-note">This is a typical engagement. Final scope, deliverables and fees are agreed in your written proposal.</p>
      </section>
      <section class="page-section">
        ${smallHeading("How the work runs", "", 2)}
        <ol class="approach-list">${s.approach.map(([name, text]) => `<li><strong>${e(name)}.</strong> ${e(text)}</li>`).join("")}</ol>
      </section>
    </div>
    <section class="page-section service-local">
      ${smallHeading("Working with businesses in Hyderabad", "", 2)}
      <p>${e(s.local)}</p>
    </section>
    <aside class="service-inline-cta" data-reveal>
      <p>Planning ${e(s.name.toLowerCase())} in Hyderabad?</p>
      <a class="btn" href="${enquiryHref(s.slug)}" data-track="cta" data-action="enquiry" data-placement="service">${techSm("tl a")}${techSm("tl b")}Send the brief</a>
    </aside>
    <section class="page-section" id="service-faqs">
      ${smallHeading("Questions", "", 2)}
      <div class="faq-list">
        ${faqs.map(([q, a]) => `<details><summary>${e(q)}</summary><p>${e(a)}</p></details>`).join("\n        ")}
      </div>
    </section>
    ${related.length ? `<nav class="related-services" aria-label="Related services" data-reveal>
      <span class="label">Related services</span>
      ${related.map((o) => `<a href="/services/${e(o.slug)}/"><strong>${e(o.name)}</strong><span>${e(o.short)}</span></a>`).join("")}
    </nav>` : ""}
    <nav class="related-services related-services--all" aria-label="All services" data-reveal>
      <span class="label">All services</span>
      <a href="/services/"><strong>Services overview</strong><span>Compare all eight services in Hyderabad</span></a>
    </nav>
  </div>
  ${cta(ctx, `Talk to us about ${s.name}`, enquiryHref(s.slug))}
</main>
${layout.footer()}
${layout.consent()}
${layout.scripts()}`,
    });
  }
  return routes;
};
