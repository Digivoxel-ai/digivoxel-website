// Work index and case detail pages. Existing URLs are preserved. Client names,
// dates and outcomes are not published without approval, so each case is
// labelled as a portfolio piece until management supplies verified details.
const { escapeHtml: e } = require("../lib/html");
const { techSm } = require("../components/decor");
const { img, imageSize } = require("../lib/media");
const portfolio = require("../content/portfolio");

// Display individual portions of the supplied design boards, without
// changing, regenerating or stretching the original artwork.
function cropArt(slide, bounds, alt, options = {}) {
  const [x, y, w, h] = bounds;
  const size = imageSize(slide.image);
  if (!size || x < 0 || y < 0 || w <= 0 || h <= 0 || x + w > size.width || y + h > size.height) {
    throw new Error("Invalid portfolio artwork crop: " + slide.image);
  }
  const style = `--art-ratio:${w}/${h};--art-width:${(size.width / w * 100).toFixed(4)}%;--art-left:${(-x / w * 100).toFixed(4)}%;--art-top:${(-y / h * 100).toFixed(4)}%`;
  return `<div class="pantry-art-crop" style="${style}">${img({src:slide.image,alt, ...options})}</div>`;
}

function projectCard(p) {
  const mosaic = p.layout === "mosaic";
  const eventica = p.layout === "eventica";
  const artwork = mosaic ? `<div class="portfolio-mosaic">
    <div class="pantry-packaging" role="img" aria-label="Three mustard oil packaging designs in a flowering mustard field">
      ${[1, 2, 3].map((n) => `<div class="pantry-panel pantry-panel--${n}">${img({src: p.slides[0].image, alt: "", loading: "eager"})}</div>`).join("")}
    </div>
    <div class="pantry-details">
      <div class="pantry-bottle">${img({ src: p.slides[1].image, alt: "The Good Pantry oil bottle", loading: "eager" })}</div>
      <div class="pantry-brand"><div class="pantry-equation">${img({src: p.slides[2].image, alt: "Logo construction", loading: "eager"})}</div>
        <div class="pantry-type"><div class="pantry-colors">${img({src: p.slides[2].image, alt: "Brand colour palette"})}</div><div class="pantry-font">${img({src: p.slides[2].image, alt: "Viola typography"})}</div></div>
      </div>
    </div>
  </div>` : eventica ? `<div class="eventica-preview">
    <figure class="eventica-preview-main">${img({ src: p.slides[0].image, alt: p.slides[0].alt, loading: "eager" })}</figure>
    <div class="eventica-preview-side">
      <figure>${img({ src: p.slides[2].image, alt: p.slides[2].alt })}</figure>
      <figure>${img({ src: p.slides[3].image, alt: p.slides[3].alt })}</figure>
    </div>
  </div>` : p.liveWebsite && p.slides[1] ? `<figure class="portfolio-cover portfolio-cover--website">
      <div class="portfolio-site-desktop">${img({src:p.slides[0].image,alt:p.slides[0].alt})}</div>
      <div class="portfolio-site-mobile">${img({src:p.slides[1].image,alt:p.slides[1].alt})}</div>
    </figure>` : `<figure class="portfolio-cover">${img({ src: p.slides[0].image, alt: p.slides[0].alt })}</figure>`;
  const external = Boolean(!p.href && (p.liveWebsite || p.prototypeUrl));
  const href = p.href || p.liveWebsite || p.prototypeUrl;
  if (eventica) {
    return `<article class="portfolio-project portfolio-project--featured" id="${e(p.slug)}" data-project-categories="${e(p.categories.join(" "))}">
      <a class="portfolio-card portfolio-card--eventica" href="${e(href)}" aria-label="View ${e(p.title)} project">
        <div class="eventica-card-head">
          <span class="eventica-card-service">UI/UX Design</span>
          <div class="eventica-card-title"><h3>${e(p.title)}</h3><p>Event Booking Platform</p></div>
        </div>
        ${artwork}
        <div class="eventica-card-foot">
          <span class="portfolio-view-label">View project</span>
          <svg class="portfolio-arrow" width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M7 25 25 7M10 7h15v15" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </div>
      </a>
    </article>`;
  }
  return `<article class="portfolio-project${mosaic || eventica ? " portfolio-project--featured" : ""}" id="${e(p.slug)}" data-project-categories="${e(p.categories.join(" "))}">
    <a class="portfolio-card" href="${e(href)}"${external ? ' target="_blank" rel="noopener noreferrer"' : ""} aria-label="${e(external ? "View " + p.title + " (opens in a new tab)" : "View " + p.title + " project")}">
      ${artwork}
      <div class="portfolio-meta">
        <div><h3>${e(p.title)}</h3><p>${e(p.meta)}</p></div>
        <span class="portfolio-link">${mosaic || eventica ? '<span class="portfolio-view-label">View project</span>' : ""}<svg class="portfolio-arrow" width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M7 25 25 7M10 7h15v15" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
      </div>
    </a>
  </article>`;
}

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
  const projects = portfolio.featured.filter(p => p.slides && p.slides.length && (p.href || p.liveWebsite || p.prototypeUrl)).sort((a,b) => a.displayOrder-b.displayOrder);
  const groups = [
    { title: "Websites", projects: projects.filter(p => p.liveWebsite) },
    { title: "UI/UX Design", projects: projects.filter(p => !p.liveWebsite && p.categories.includes("ui-ux")) },
    { title: "Branding", projects: projects.filter(p => !p.liveWebsite && !p.categories.includes("ui-ux")) },
  ].filter(group => group.projects.length);
  const categories = [["websites", "Websites"], ["ui-ux", "UI/UX"], ["branding", "Branding"]]
    .filter(([key]) => projects.some(p => p.categories.includes(key)));

  routes.push({
    path: "/cases/",
    out: "cases/index.html",
    indexable: true,
    title: "Work",
    html: `${layout.head({
      title: "Work – Creative Portfolio and Projects | DigiVoxel",
      description: "Explore selected brand identities, packaging design and digital experiences in the DigiVoxel portfolio.",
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
      <p class="page-intro">Selected brand identities and digital experiences.</p>
    </header>
    <section class="portfolio-section" aria-label="Selected work">
      <div class="portfolio-filters" data-portfolio-filters role="group" aria-label="Filter projects" hidden>
        ${categories.map(([key,label]) => `<button type="button" data-portfolio-filter="${key}" aria-pressed="false">${label}</button>`).join('<span aria-hidden="true">/</span>')}
      </div>
      <div class="portfolio-groups" id="portfolio-grid">
        ${groups.map(group => `<section class="portfolio-group" data-portfolio-group>
          <h2 class="portfolio-group-heading">${e(group.title)}</h2>
          <div class="portfolio-grid">${group.projects.map(projectCard).join("\n")}</div>
        </section>`).join("\n")}
      </div>
      <p class="portfolio-status" data-portfolio-status role="status" aria-live="polite"></p>
    </section>
    <section class="work-cta" data-reveal>
      <h2 class="h-xl">Let’s create what’s next<span class="dot">.</span></h2>
      <a class="btn" href="/#contact" data-track="cta" data-action="enquiry" data-placement="content">${techSm("tl a")}${techSm("tl b")}Start a project</a>
    </section>
  </div>
</main>
${layout.footer()}
${layout.consent()}
${layout.scripts()}`,
  });

  const pantry = portfolio.featured.find(p => p.slug === "the-good-pantry");
  if (pantry) {
    const path = pantry.href;
    const crumbs = { "@type": "BreadcrumbList", "@id": ORIGIN + path + "#breadcrumb",
      itemListElement: [["Home", "/"], ["Work", "/cases/"], [pantry.title, path]].map(([name, href], n) => ({ "@type": "ListItem", position: n + 1, name, item: ORIGIN + href })) };
    routes.push({
      path, out: "cases/the-good-pantry/index.html", indexable: true, title: pantry.title,
      html: `${layout.head({ title: "The Good Pantry – Visual Identity & Packaging | DigiVoxel", description: pantry.description, path, pageType: "portfolio", portfolio: pantry.slug, image: pantry.slides[0].image, schema: [{ "@context": "https://schema.org", "@graph": [crumbs] }] })}
<body>
${layout.sprite}
${layout.header({ current: "/cases/" })}
<main id="main" class="page-top pantry-page">
  <div class="container">
    ${breadcrumb([["Home", "/"], ["Work", "/cases/"], [pantry.title, path]])}
    <header class="pantry-intro">
      <p class="pantry-kicker">${e(pantry.meta)}</p>
      <h1>The Good Pantry<span class="dot">.</span></h1>
      <div class="pantry-intro-row">
        <p>A visual identity for everyday nourishment, balancing the purity of natural ingredients with a refined, approachable look.</p>
        <dl class="pantry-facts"><div><dt>Industry</dt><dd>Food &amp; beverage</dd></div><div><dt>Scope</dt><dd>Identity &amp; packaging</dd></div></dl>
      </div>
    </header>
    <figure class="pantry-hero-art">
      ${cropArt(pantry.slides[0], [0,0,1600,776], "Three mustard oil packaging concepts photographed in a flowering field", {loading:"eager",fetchpriority:"high"})}
      <figcaption>Cold-pressed mustard oil — three packaging directions.</figcaption>
    </figure>
    <section class="pantry-overview pantry-section">
      <div><p class="pantry-kicker">The design brief</p><h2>Nature, made contemporary<span class="dot">.</span></h2></div>
      <div><p>The Good Pantry needed an identity that felt premium without losing the warmth and familiarity of everyday food. The design explores cold-pressed oils and organic snacks with a restrained palette, botanical details and approachable typography.</p><p>The monogram combines the initials TGP with leaves and the silhouette of an oil droplet. The visual language carries through the packaging, stationery and outdoor artwork.</p></div>
    </section>
    <section class="pantry-section pantry-identity" aria-labelledby="pantry-identity-title">
      <div class="pantry-section-title"><h2 id="pantry-identity-title">A visual language for the range<span class="dot">.</span></h2><p>Logo, colour and typography</p></div>
      <div class="pantry-identity-grid">
        <div class="pantry-system">
          <figure class="pantry-logo-panel">
            <figcaption>The monogram</figcaption>
            ${cropArt(pantry.slides[2], [24,364,386,106], "TGP initials plus elements of nature form the leaf and droplet monogram")}
          </figure>
          <div class="pantry-colour-panel">
            <h3>Earthy, balanced colours</h3>
            <div class="pantry-swatches">
              <div class="pantry-swatch pantry-swatch--olive"><span>Olive</span><strong>#A3A915</strong></div>
              <div class="pantry-swatch pantry-swatch--earth"><span>Earth</span><strong>#3F3929</strong></div>
              <div class="pantry-swatch pantry-swatch--black"><span>Black</span><strong>#000000</strong></div>
              <div class="pantry-swatch pantry-swatch--white"><span>White</span><strong>#FFFFFF</strong></div>
            </div>
          </div>
          <figure class="pantry-type-panel">
            <figcaption>Typography — Viola &amp; Plus Jakarta Sans</figcaption>
            ${cropArt(pantry.slides[2], [22,1166,389,137], "Original typography specimens of Viola and Plus Jakarta Sans")}
          </figure>
        </div>
        <figure class="pantry-bottle-panel">
          ${cropArt(pantry.slides[1], [1084,249,469,603], "The Good Pantry glass oil bottle with gold cap and minimal cream label")}
          <figcaption>Primary packaging concept</figcaption>
        </figure>
      </div>
    </section>
    <section class="pantry-section pantry-applications" aria-labelledby="pantry-applications-title">
      <div class="pantry-section-title"><h2 id="pantry-applications-title">Beyond the label<span class="dot">.</span></h2><p>Brand applications</p></div>
      <div class="pantry-applications-grid">
        <figure>
          ${cropArt(pantry.slides[4], [790,386,810,590], "Outdoor billboard with the original Good Pantry message and monogram")}
          <figcaption>Outdoor branding</figcaption>
        </figure>
        <figure>
          ${cropArt(pantry.slides[2], [236,800,197,266], "White and olive branded polo shirt")}
          <figcaption>Branded apparel</figcaption>
        </figure>
      </div>
      <p class="pantry-credit">Original design case study artwork: Sahil Mathur, 2023.</p>
    </section>
    <section class="work-cta pantry-back">
      <a href="/cases/" class="portfolio-back">← Back to all work</a>
      <h2 class="h-xl">Let’s create what’s next<span class="dot">.</span></h2>
      <a class="btn" href="/#contact" data-track="cta" data-action="enquiry" data-placement="content">${techSm("tl a")}${techSm("tl b")}Start a project</a>
    </section>
  </div>
</main>
${layout.footer()}
${layout.consent()}
${layout.scripts()}`,
    });
  }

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

  const eventica = portfolio.featured.find((p) => p.slug === "eventica");
  if (eventica) {
    const path = eventica.href;
    const crumbs = { "@type": "BreadcrumbList", "@id": ORIGIN + path + "#breadcrumb",
      itemListElement: [["Home", "/"], ["Work", "/cases/"], [eventica.title, path]].map(([name, href], n) => ({ "@type": "ListItem", position: n + 1, name, item: ORIGIN + href })) };
    const creativeWork = { "@type": "CreativeWork", name: "Eventica", description: eventica.description, url: ORIGIN + path, about: "Event discovery and ticket booking platform" };
    const journey = [
      ["Event discovery", "Homepage and event browsing.", eventica.slides[1]],
      ["Event exploration", "Event details and information.", eventica.slides[2]],
      ["Ticket selection", "Ticket categories and booking options.", eventica.slides[4]],
      ["Seat selection", "The interactive seating layout represented in the design.", eventica.slides[3]],
      ["Checkout", "The payment interface.", eventica.slides[5]],
      ["Confirmation", "The completed booking experience.", eventica.slides[6]],
    ];
    routes.push({
      path, out: "cases/eventica/index.html", indexable: true, title: eventica.title,
      html: `${layout.head({ title: "Eventica – UI/UX Event Booking Design | DigiVoxel", description: eventica.description, path, pageType: "portfolio", portfolio: eventica.slug, image: eventica.slides[0].image, schema: [{ "@context": "https://schema.org", "@graph": [crumbs, creativeWork] }] })}
<body>
${layout.sprite}
${layout.header({ current: "/cases/" })}
<main id="main" class="page-top eventica-page">
  <div class="container">
    ${breadcrumb([["Home", "/"], ["Work", "/cases/"], [eventica.title, path]])}
    <header class="eventica-intro">
      <p class="eventica-kicker">UI/UX Design · Website Design</p>
      <h1>Eventica<span class="dot">.</span></h1>
      <p class="eventica-lede">An event discovery and ticket booking experience designed to simplify how users explore events, select seats and complete their bookings.</p>
    </header>
    <figure class="eventica-hero">${img({ src: eventica.slides[0].image, alt: eventica.slides[0].alt, loading: "eager" })}<figcaption>Event discovery and booking interface</figcaption></figure>
    <section class="eventica-overview">
      <div><p class="eventica-kicker">Project overview</p><h2>A clearer way from discovery to booking<span class="dot">.</span></h2></div>
      <div>
        <p>The platform brings event discovery, event information, ticket selection, seat selection, checkout and confirmation into one coherent journey.</p>
        <ul><li>Discover events across categories and locations.</li><li>Explore event information before deciding.</li><li>Select tickets and preferred seats.</li><li>Navigate checkout and booking confirmation.</li></ul>
      </div>
    </section>
    <section class="eventica-journey">
      <div class="eventica-section-title"><h2>The experience<span class="dot">.</span></h2><p>From first impression to confirmed booking</p></div>
      ${journey.map(([title, copy, slide], i) => `<article class="eventica-stage${i % 2 ? " eventica-stage--reverse" : ""}">
        <figure>${img({ src: slide.image, alt: slide.alt })}</figure>
        <div><span class="eventica-stage-n">${String(i + 1).padStart(2, "0")}</span><h3>${e(title)}</h3><p>${e(copy)}</p></div>
      </article>`).join("\n      ")}
    </section>
    <section class="eventica-approach">
      <div><p class="eventica-kicker">Design approach</p><h2>Built around the user’s next decision<span class="dot">.</span></h2></div>
      <ul>
        <li><strong>Clear information hierarchy.</strong> Event details and actions stay readable at each step.</li>
        <li><strong>Consistent components.</strong> Navigation, cards and controls share one visual language.</li>
        <li><strong>Visual seat selection.</strong> The seating layout is presented as part of the interface.</li>
        <li><strong>Structured checkout.</strong> Payment and confirmation follow a predictable sequence.</li>
      </ul>
    </section>
    <nav class="eventica-services" aria-label="Related services">
      <span class="label">Related services</span>
      <a href="/services/visual-identity/">Visual Identity</a>
      <a href="/services/digital-marketing/">Digital Marketing</a>
      <a href="/services/social-media-marketing/">Social Media Marketing</a>
      <a href="/services/brand-strategy/">Brand Strategy</a>
    </nav>
    <nav class="eventica-related" aria-label="Related projects">
      <span class="label">More work</span>
      <a href="/cases/the-good-pantry/">The Good Pantry</a>
      <a href="https://dealdirect.in/" target="_blank" rel="noopener noreferrer">DealDirect ↗</a>
    </nav>
    <section class="work-cta eventica-back">
      <a class="portfolio-back" href="/cases/">← Back to all work</a>
      <h2 class="h-xl">Let’s create what’s next<span class="dot">.</span></h2>
      <a class="btn" href="/#contact" data-track="cta" data-action="enquiry" data-placement="content">${techSm("tl a")}${techSm("tl b")}Start a project</a>
    </section>
  </div>
</main>
${layout.footer()}
${layout.consent()}
${layout.scripts()}`,
    });
  }

  return routes;
};
