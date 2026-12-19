// Services hub and service detail pages, generated from src/content/services.js
// and the experience layer in src/content/service-experience.js.
// Each detail page owns exactly one primary intent (see seo-targets.js).
const { escapeHtml: e } = require("../lib/html");
const { techSm } = require("../components/decor");
const EXPERIENCE = require("../content/service-experience");
const DETAIL = require("../content/service-detail-content");
const PORTFOLIO = require("../content/portfolio");
const { img } = require("../lib/media");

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

// Examples are illustrative deliverables, never campaign results.
const arrow = '<svg class="svc-detail-arrow" width="28" height="28" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M7 25 25 7M10 7h15v15" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const sectionTitle = (id, title) => `<h2 class="svc-detail-title" id="${e(id)}">${e(title)}<span class="dot">.</span></h2>`;

function exampleBlock(s) {
  const ex = s.experience.example;
  if (!ex) return "";
  const layout = ex.layout || "split";
  const steps = ["steps", "metrics", "schedule"].includes(layout);
  const label = (title, href) => href
    ? `<a class="svc-example-label" href="${e(href)}">${e(title)} <span aria-hidden="true">↗</span></a>`
    : `<h3 class="svc-example-label">${e(title)}</h3>`;
  const items = ex.items.map(([title, text, href]) => `<div class="svc-story-item">${label(title, href)}<p>${e(text)}</p></div>`).join("");
  const audit = layout === "audit" ? `<div class="svc-audit-table" role="table" aria-label="Illustrative SEO audit">
    <div class="svc-audit-row svc-audit-head" role="row"><span role="columnheader">Finding</span><span role="columnheader">Recommended action</span></div>
    ${ex.items.map(([finding, action]) => `<div class="svc-audit-row" role="row"><span role="cell">${e(finding)}</span><span role="cell">${e(action)}</span></div>`).join("")}
  </div>` : "";
  const type = ex.type ? `<div class="svc-identity-board">
    <div class="svc-specimen"><span class="svc-specimen-aa" aria-hidden="true">${e(ex.type[0])}</span><p>${e(ex.type[1])}</p></div>
    <div class="svc-palette" role="group" aria-label="Illustrative colour palette">${ex.swatches.map((c, i) => `<div class="svc-palette-colour" style="--swatch:${e(c)};--swatch-ink:${i === 0 ? "#fff" : "#141414"}"><span>${e(c)}</span></div>`).join("")}</div>
  </div>` : "";
  const mix = s.detail.budgetMix ? `<div class="svc-budget-visual">
    <p>Illustrative budget allocation</p>
    <div class="svc-budget-bar" aria-hidden="true">${s.detail.budgetMix.map((item, i) => `<span class="svc-budget-segment svc-budget-segment--${i}" style="flex:${item.share}"></span>`).join("")}</div>
    <div class="svc-budget-labels">${s.detail.budgetMix.map(item => `<span><strong>${item.share}%</strong> ${e(item.label)}</span>`).join("")}</div>
  </div>` : "";
  return `<section class="svc-detail-section svc-story svc-story--${e(layout)}" id="service-example" aria-labelledby="svc-example-title">
    <div class="svc-detail-section-head">
      <div>${sectionTitle("svc-example-title", "What the work looks like")}<p class="svc-story-kind">Illustrative example</p></div>
      <div><h3 class="svc-story-heading">${e(ex.title)}</h3><p class="svc-detail-text">${e(ex.note)}</p></div>
    </div>
    <div class="svc-story-board">
      ${type}${mix}
      ${audit || `<div class="svc-story-items${steps ? " svc-story-items--flow" : ""}" style="--columns:${ex.items.length}">${items}</div>`}
      ${ex.footer ? `<p class="svc-story-note">${e(ex.footer)}</p>` : ""}
    </div>
  </section>`;
}

function deliverablesBlock(s) {
  return `<section class="svc-detail-section" id="what-you-receive" aria-labelledby="svc-deliverables-title">
    <div class="svc-detail-section-head">
      ${sectionTitle("svc-deliverables-title", "What you receive")}
      <p class="svc-detail-text">The practical outputs your team can use after the engagement.</p>
    </div>
    <ul class="svc-deliverables">${s.covers.map((title, i) => `<li><h3>${e(title)}</h3><p>${e(s.detail.deliverables[i])}</p></li>`).join("")}</ul>
    <p class="svc-detail-note">This is a typical engagement. Final scope, deliverables and fees are agreed in your written proposal.</p>
  </section>`;
}

function processBlock(s) {
  return `<section class="svc-detail-section" id="service-process" aria-labelledby="svc-process-title">
    <div class="svc-detail-section-head">${sectionTitle("svc-process-title", "How the work runs")}</div>
    <ol class="svc-detail-process">${s.approach.map(([name, description], i) => `<li><span class="svc-step-number">${String(i+1).padStart(2,"0")}</span><h3>${e(name)}</h3><p>${e(description)}</p></li>`).join("")}</ol>
  </section>`;
}

function relatedWork(s) {
  const projects = (s.detail.relatedWork || []).map(slug => PORTFOLIO.featured.find(project => project.slug === slug)).filter(project => project && project.slides && project.slides.length && (project.href || project.liveWebsite));
  if (!projects.length) return "";
  return `<section class="svc-detail-section" id="related-work" aria-labelledby="svc-work-title">
    <div class="svc-detail-section-head">${sectionTitle("svc-work-title", "Related work")}<a class="svc-detail-inline-link" href="/cases/">View all work ${arrow}</a></div>
    <div class="svc-work-grid${projects.length === 1 ? " svc-work-grid--single" : ""}">
      ${projects.map(project => `<article class="svc-work-card"><a href="${e(project.href || project.liveWebsite)}"${!project.href ? ' target="_blank" rel="noopener noreferrer"' : ""}>
        <figure class="svc-work-cover${project.slug === "the-good-pantry" ? " svc-work-cover--pantry" : ""}">${img({src: project.slides[0].image, alt: project.slides[0].alt})}</figure>
        <div class="svc-work-meta"><div><h3>${e(project.title)}</h3><p>${e(project.meta)}</p></div>${arrow}</div>
      </a></article>`).join("")}
    </div>
  </section>`;
}

module.exports = function servicesPages(ctx) {
  const { layout, services } = ctx;
  const ORIGIN = layout.ORIGIN;
  const routes = [];
  const items = services.map((s) => ({ ...s, experience: EXPERIENCE[s.slug] || {}, detail: DETAIL[s.slug] || {} }));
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
    if (!s.detail.deliverables || s.detail.deliverables.length !== s.covers.length) throw new Error("Missing service deliverable descriptions: " + s.slug);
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
<main id="main" class="page-top service-page service-detail-v2">
  <div class="container">
    ${breadcrumb(ctx, crumbs)}
    <header class="svc-hero svc-detail-hero">
      <div class="svc-hero-copy">
        ${group ? `<p class="svc-eyebrow">${e(group.title)}</p>` : ""}
        <h1 class="cases-title page-title page-title--service">${e(s.h1)}<span class="dot">.</span></h1>
        <p class="page-intro">${e(s.intro)}</p>
        <div class="svc-actions">
          <a class="btn" href="${enquiryHref(s.slug)}" data-track="cta" data-action="enquiry" data-placement="service">${techSm("tl a")}${techSm("tl b")}Discuss ${e(s.name)}</a>
          <a class="svc-text-link" href="#what-you-receive">What you receive <span aria-hidden="true">↓</span></a>
        </div>
        ${s.experience.forWho ? `<p class="svc-for"><strong>Who it’s for:</strong> ${e(s.experience.forWho)}</p>` : ""}
      </div>
      <figure class="svc-detail-hero-art">${img({src:`/assets/img/services/${artFile(s.slug)}.webp`,alt:artAlt[s.slug],loading:"eager",fetchpriority:"high"})}</figure>
    </header>

    ${deliverablesBlock(s)}
    ${exampleBlock(s)}
    ${relatedWork(s)}
    ${processBlock(s)}

    <section class="svc-detail-section svc-fit" aria-labelledby="svc-fit-heading">
      <div>${sectionTitle("svc-fit-heading", "Is this right for you")}<p>${e(s.experience.when)}</p></div>
      <div><h3>Working with businesses in Hyderabad</h3><p>${e(s.local)}</p></div>
    </section>

    <section class="svc-detail-section svc-detail-faq" id="service-faqs" aria-labelledby="svc-faq-title">
      ${sectionTitle("svc-faq-title", "Questions, answered")}
      <div class="faq-list">
        ${faqs.map(([q, a]) => `<details><summary>${e(q)}</summary><p>${e(a)}</p></details>`).join("\n        ")}
      </div>
    </section>

    ${related.length ? `<section class="svc-detail-section" aria-labelledby="svc-related-title">
      <div class="svc-detail-section-head">${sectionTitle("svc-related-title", "Related services")}<a class="svc-detail-inline-link" href="/services/">All services ${arrow}</a></div>
      <div class="svc-related-grid">${related.map(o => `<a class="svc-related-card" href="/services/${e(o.slug)}/"><div><h3>${e(o.name)}</h3><p>${e(o.short)}</p></div>${arrow}</a>`).join("")}</div>
    </section>` : `<a class="svc-detail-inline-link" href="/services/">All services ${arrow}</a>`}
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
