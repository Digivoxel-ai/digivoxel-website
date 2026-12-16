// Work index and case detail pages. Existing URLs are preserved. Client names,
// dates and outcomes are not published without approval, so each case is
// labelled as a portfolio piece until management supplies verified details.
const { escapeHtml: e } = require("../lib/html");
const { techSm } = require("../components/decor");
const { img } = require("../lib/media");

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
<main id="main" class="page-top">
  <div class="container">
    ${breadcrumb([["Home", "/"], ["Work", "/cases/"]])}
    <h1 class="cases-title" data-reveal>Our Work<span class="dot">.</span></h1>
    <p class="page-intro" data-reveal>Selected creative work and concept pieces. Client names, dates and outcomes are shown only where they have been approved for publication.</p>
    <div class="case-list">
      ${cases.map((c) => `<a class="case-item" href="/cases/${e(c.slug)}/" data-reveal>
        <div class="bar">${techSm()}<h2>${e(c.name)}</h2><span class="label">${e(c.type)}</span></div>
        <div class="img">${img({ src: `/assets/img/cases/${c.slug}/${c.cover}`, alt: c.name })}</div>
      </a>`).join("\n      ")}
    </div>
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
