// Work index and case detail pages. Existing URLs are preserved. Client names,
// dates and outcomes are not published without approval, so each case is
// labelled as a portfolio piece until management supplies verified details.
const { escapeHtml: e } = require("../lib/html");
const { techSm } = require("../components/decor");
const { img } = require("../lib/media");
const portfolio = require("../content/portfolio");

function breadcrumb(items) {
  return `<nav class="breadcrumb" aria-label="Breadcrumb"><ol>${items
    .map(([label, href], i) => i === items.length - 1
      ? `<li><span aria-current="page">${e(label)}</span></li>`
      : `<li><a href="${e(href)}">${e(label)}</a></li>`)
    .join("")}</ol></nav>`;
}

module.exports = function work(ctx) {
  const { layout, cases } = ctx;
  const ORIGIN = layout.ORIGIN;
  const routes = [];

  routes.push({
    path: "/cases/",
    out: "cases/index.html",
    indexable: true,
    title: "Work",
    html: `${layout.head({
      title: "Work – Creative Portfolio and Projects | DigiVoxel",
      description: "Selected creative work and concepts by DigiVoxel across brand, design, digital marketing and media planning.",
      path: "/cases/",
    })}
<body>
${layout.sprite}
${layout.header({ current: "/cases/" })}
<main id="main" class="page-top work-page">
  <div class="container">
    ${breadcrumb([["Home", "/"], ["Work", "/cases/"]])}
    <header class="work-intro" data-reveal>
      <h1 class="cases-title">Our Work<span class="dot">.</span></h1>
      <p class="page-intro">A selection of creative work, brand identities and digital experiences.</p>
    </header>
    ${portfolio.featured.filter((p) => p.slides.length).length ? `<section class="selected-work" aria-labelledby="selected-work-title">
      <div class="selected-work-head" data-reveal>
        <h2 id="selected-work-title">Selected Work<span class="dot">.</span></h2>
        <span>${String(portfolio.featured.filter((p) => p.slides.length).length).padStart(2, "0")} Projects</span>
      </div>
      <div class="featured-grid">
        ${portfolio.featured.filter((p) => p.slides.length).map((p) => `<article class="featured-project" id="${e(p.slug)}">
          <a class="featured-card" href="${e(p.liveWebsite)}" target="_blank" rel="noopener noreferrer" aria-label="Visit ${e(p.title)} website: ${e(p.meta || p.category)} (opens in a new tab)">
            <figure class="featured-art-link">
              <img src="${e(p.slides[0].image)}" alt="${e(p.slides[0].alt)}" width="${p.slides[0].width}" height="${p.slides[0].height}" loading="lazy" decoding="async">
            </figure>
            <div class="featured-meta">
              <div class="featured-meta-row"><h3>${e(p.title)}</h3><span class="featured-ext" aria-hidden="true">↗</span></div>
              <p>${e(p.meta || p.category)}</p>
            </div>
          </a>
        </article>`).join("\n        ")}
      </div>
    </section>` : ""}
    <section class="explorations" aria-labelledby="explorations-title">
      <div class="explorations-head" data-reveal>
        <h2 id="explorations-title" class="h-xl">Creative Explorations<span class="dot">.</span></h2>
        <p>A collection of creative concepts, visual experiments and design explorations.</p>
      </div>
      ${portfolio.explorations.length ? `<div class="explore-slider" data-portfolio-carousel aria-roledescription="carousel" aria-label="Creative Explorations">
        <div class="explore-stage">
          ${portfolio.explorations.map((p, i) => `<a class="explore-slide${i === 0 ? " is-active" : ""}" href="${e(p.href)}" data-explore-slide data-index="${i}" data-title="${e(p.title)}" data-category="${e(p.category)}" data-href="${e(p.href)}" aria-hidden="${i === 0 ? "false" : "true"}" tabindex="${i === 0 ? 0 : -1}">
            ${img({ src: p.image, alt: p.alt, className: "explore-image" })}
            <span class="explore-slide-tag">${e(p.category)}</span>
            <span class="explore-hover" aria-hidden="true">Explore project <span>↗</span></span>
          </a>`).join("\n          ")}
        </div>
        <div class="explore-panel">
          <div class="explore-meta" aria-live="polite">
            <span class="explore-count" data-explore-count>01 / ${String(portfolio.explorations.length).padStart(2, "0")}</span>
            <h3 class="explore-title" data-explore-title>${e(portfolio.explorations[0].title)}</h3>
            <p class="explore-category" data-explore-category>${e(portfolio.explorations[0].category)}</p>
            <a class="explore-link" data-explore-link href="${e(portfolio.explorations[0].href)}">Explore project <span aria-hidden="true">↗</span></a>
          </div>
          <div class="explore-controls">
            <button type="button" class="explore-arrow" data-explore-prev aria-label="Previous project">←</button>
            <div class="explore-dots" role="group" aria-label="Choose project">
              ${portfolio.explorations.map((p, i) => `<button type="button" class="explore-dot${i === 0 ? " is-active" : ""}" data-explore-dot="${i}" aria-label="Show ${e(p.title)}" aria-pressed="${i === 0}"></button>`).join("")}
            </div>
            <button type="button" class="explore-arrow" data-explore-next aria-label="Next project">→</button>
          </div>
        </div>
      </div>` : ""}
    </section>
    <section class="work-cta" data-reveal>
      <h2 class="h-xl">Let’s create what’s next<span class="dot">.</span></h2>
      <p>Have a project in mind? Let’s talk about how we can bring it to life.</p>
      <a class="btn" href="/#contact" data-track="cta" data-action="enquiry" data-placement="content">${techSm("tl a")}${techSm("tl b")}Start a project</a>
    </section>
  </div>
</main>
${layout.footer()}
${layout.consent()}
${layout.scripts()}`,
  });

  cases.forEach((c, i) => {
    const next = cases[(i + 1) % cases.length];
    const prev = cases[(i - 1 + cases.length) % cases.length];
    const dir = `/assets/img/cases/${c.slug}/`;
    const path = `/cases/${c.slug}/`;
    const gallery = c.gallery.map(([kind, file, poster]) => {
      if (kind === "video") return `<video class="tall" src="/assets/video/${e(file)}" poster="${dir}${e(poster)}" muted loop playsinline preload="none" data-lazy-video aria-hidden="true" tabindex="-1"></video>`;
      return img({ src: `${dir}${file}`, alt: "", className: kind });
    }).join("\n    ");
    const crumbs = {
      "@type": "BreadcrumbList",
      "@id": `${ORIGIN}${path}#breadcrumb`,
      itemListElement: [
        ["Home", "/"], ["Work", "/cases/"], [c.name, path],
      ].map(([name, href], n) => ({ "@type": "ListItem", position: n + 1, name, item: `${ORIGIN}${href}` })),
    };
    routes.push({
      path,
      out: `cases/${c.slug}/index.html`,
      indexable: true,
      title: c.name,
      html: `${layout.head({
        title: `${c.name} – Creative Portfolio Piece – DigiVoxel`,
        description: c.short,
        path,
        pageType: "portfolio",
        portfolio: c.slug,
        schema: [{ "@context": "https://schema.org", "@graph": [crumbs] }],
      })}
<body>
${layout.sprite}
${layout.header({ current: "/cases/" })}
<main id="main">
  <section class="case-hero">
    ${img({ src: `${dir}${c.cover}`, alt: c.name, loading: "eager", fetchpriority: "high" })}
    <h1 data-reveal>${e(c.name)}</h1>
  </section>
  <div class="case-body">
    <div class="container">
      ${breadcrumb([["Home", "/"], ["Work", "/cases/"], [c.name, path]])}
    </div>
  </div>
  <a class="case-prev" href="/cases/${e(prev.slug)}/" aria-label="Previous case: ${e(prev.name)}"><svg viewBox="0 0 12 12" aria-hidden="true"><use href="#i-left"/></svg></a>
  <a class="case-next" href="/cases/${e(next.slug)}/" aria-label="Next case: ${e(next.name)}"><svg viewBox="0 0 12 12" aria-hidden="true"><use href="#i-right"/></svg></a>
  <section class="case-info">
    <div class="container">
      <div data-reveal><span class="badge">${e(c.type)}</span><p class="year" style="margin-top:16px">Portfolio piece</p></div>
      <div data-reveal style="--d:.1s">
        <p>${e(c.description)}</p>
        <div class="metrics">${c.metrics.map((m) => `<span>${e(m)}</span>`).join("")}</div>
        <p class="case-note">Client names and outcomes are published only after approval.</p>
      </div>
    </div>
  </section>
  <section class="case-gallery">
    ${gallery}
  </section>
</main>
${layout.footer()}
${layout.consent()}
${layout.scripts()}`,
    });
  });
  return routes;
};
