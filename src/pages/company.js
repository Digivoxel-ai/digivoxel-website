// About page. Verified company information only: no invented founder, dates,
// staff counts, awards or performance claims. Founder data is supplied later.
const { escapeHtml: e } = require("../lib/html");
const { img } = require("../lib/media");
const { techSm } = require("../components/decor");
const portfolio = require("../content/portfolio");

// Replace these fields with approved information, set publicationApproved to
// true, and the founder card becomes the verified editorial profile.
const founder = {
  name: "",
  designation: "",
  portrait: "",
  portraitAlt: "",
  biography: "",
  statement: "",
  linkedinUrl: "",
  publicationApproved: false,
};

module.exports = function company(ctx) {
  const { layout, business, services, sameAs } = ctx;
  const ORIGIN = layout.ORIGIN;
  const path = "/about/";
  const bySlug = Object.fromEntries(services.map((s) => [s.slug, s]));
  const serviceLink = (slug) => {
    const s = bySlug[slug];
    return s ? `<a class="about-service-link" href="/services/${e(s.slug)}/">${e(s.name)}<span aria-hidden="true">↗</span></a>` : "";
  };
  const organization = {
    "@type": "Organization",
    "@id": `${ORIGIN}/#organization`,
    name: business.legalName,
    alternateName: business.tradeName,
    url: `${ORIGIN}/`,
    logo: { "@type": "ImageObject", url: `${ORIGIN}/assets/img/brand/digivoxel-logo.png` },
    email: business.email,
    telephone: business.phoneE164,
    areaServed: [
      { "@type": "City", name: "Hyderabad", containedInPlace: { "@type": "AdministrativeArea", name: "Telangana" } },
      { "@type": "Country", name: "India" },
    ],
    ...(sameAs.length ? { sameAs } : {}),
  };
  const crumbs = {
    "@type": "BreadcrumbList",
    "@id": `${ORIGIN}${path}#breadcrumb`,
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${ORIGIN}/` },
      { "@type": "ListItem", position: 2, name: "About", item: `${ORIGIN}${path}` },
    ],
  };
  const capabilities = [
    { n: "01", title: "Strategy", copy: "We start with the business, the market and the audience so every creative and media decision has a reason behind it.", links: ["brand-strategy", "media-planning"] },
    { n: "02", title: "Design", copy: "We build recognition, character and consistency across the moments where your brand is seen and used.", links: ["branding", "visual-identity"] },
    { n: "03", title: "Growth", copy: "We connect channels, content and measurement so the work reaches relevant people and gets better over time.", links: ["digital-marketing", "seo", "performance-marketing", "social-media-marketing"] },
  ];
  const process = [
    ["Discover", "Understand the business, audience, challenges and objectives."],
    ["Strategize", "Define the direction, priorities, messaging and channels."],
    ["Execute", "Bring strategy to life through design, content and implementation."],
    ["Optimize", "Review performance, learn from the results and improve where needed."],
  ];
  const values = [
    ["Clarity", "We explain what we are doing and why, in plain language."],
    ["Craft", "We care about the details in design, content and implementation."],
    ["Honesty", "We communicate what worked, what did not and what can be improved."],
  ];
  const founderCard = founder.publicationApproved
    ? `<div class="about-founder-card">
        <figure class="about-founder-portrait">${founder.portrait ? img({ src: founder.portrait, alt: founder.portraitAlt }) : ""}</figure>
        <div class="about-founder-copy">
          <h3>${e(founder.name)}</h3>
          <p class="about-founder-role">${e(founder.designation)}</p>
          <p>${e(founder.biography)}</p>
          ${founder.statement ? `<blockquote>${e(founder.statement)}</blockquote>` : ""}
          ${founder.linkedinUrl ? `<a class="about-service-link" href="${e(founder.linkedinUrl)}" target="_blank" rel="noopener noreferrer">LinkedIn<span aria-hidden="true">↗</span></a>` : ""}
        </div>
      </div>`
    : "";

  const html = `${layout.head({
    title: "About DigiVoxel – Digital Marketing Agency in Hyderabad",
    description: "About DigiVoxel: a creative and digital growth agency in Hyderabad working across brand strategy, design, marketing and media planning.",
    path,
    schema: [{ "@context": "https://schema.org", "@graph": [organization, crumbs] }],
  })}
<body>
${layout.sprite}
${layout.header({ current: path })}
<main id="main" class="page-top about-page">
  <div class="container">
    <nav class="breadcrumb" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li><span aria-current="page">About</span></li></ol></nav>

    <header class="about-hero">
      <div class="about-hero-copy" data-reveal>
        <p class="about-label">About DigiVoxel</p>
        <h1 class="about-title">We think differently.<br>We create with purpose<span class="dot">.</span></h1>
        <p class="about-lede">DigiVoxel is a creative and digital growth agency bringing strategy, design, marketing and media together to help businesses build meaningful brands and stronger digital experiences.</p>
      </div>
      <div class="about-hero-art" aria-hidden="true" data-reveal="scale">
        <figure class="about-art about-art--main">${img({ src: "/assets/img/gen/01.jpg", alt: "", loading: "eager" })}<figcaption>Creative direction</figcaption></figure>
        <figure class="about-art about-art--small">${img({ src: "/assets/img/gen/05.jpg", alt: "" })}<figcaption>Design · Growth</figcaption></figure>
      </div>
    </header>

    <section class="about-philosophy" aria-labelledby="about-philosophy-title">
      <p class="about-label">Our philosophy</p>
      <div class="about-philosophy-grid">
        <h2 id="about-philosophy-title" data-reveal>Good work starts with better questions<span class="dot">.</span></h2>
        <p data-reveal>We start with your business, your audience and the problem you are trying to solve. By connecting strategy, creative thinking and technology, we build experiences that have a clear purpose.</p>
      </div>
    </section>

    ${founderCard ? `<section class="about-founder" aria-labelledby="about-founder-title">
      <p class="about-label">The people behind the work</p>
      <h2 id="about-founder-title" data-reveal>Meet our founder<span class="dot">.</span></h2>
      ${founderCard}
    </section>` : ""}

    <section class="about-capabilities" aria-labelledby="about-capabilities-title">
      <p class="about-label">Connected capabilities</p>
      <h2 id="about-capabilities-title" data-reveal>Different disciplines.<br>One direction<span class="dot">.</span></h2>
      <p class="about-section-lede">Strategy, design and growth work better when they work together.</p>
      <div class="about-capability-list">
        ${capabilities.map((c) => `<article class="about-capability" data-reveal>
          <span class="about-capability-n">${c.n}</span>
          <h3>${e(c.title)}</h3>
          <p>${e(c.copy)}</p>
          <div class="about-service-links">${c.links.map(serviceLink).join("")}</div>
        </article>`).join("\n        ")}
      </div>
    </section>

    <section class="about-work" aria-labelledby="about-work-title">
      <div class="about-section-head">
        <div><p class="about-label">Selected work</p><h2 id="about-work-title" data-reveal>Ideas made real<span class="dot">.</span></h2></div>
        <a class="about-text-link" href="/cases/">View all work <span aria-hidden="true">→</span></a>
      </div>
      <p class="about-section-lede">A selection of branding and digital experiences.</p>
      <div class="about-work-grid">
        ${portfolio.featured.filter((p) => p.slides.length && p.showOnAbout !== false).map((p) => `<a class="about-work-card" href="${e(p.href || p.liveWebsite)}"${p.liveWebsite ? ' target="_blank" rel="noopener noreferrer"' : ""} aria-label="${e(p.liveWebsite ? "Visit " + p.title + " website (opens in a new tab)" : "View " + p.title + " project")}">
          <figure>${img({ src: p.slides[0].image, alt: p.slides[0].alt })}</figure>
          <div class="about-work-meta"><h3>${e(p.title)}</h3><span aria-hidden="true">↗</span></div>
          <p>${e(p.meta || p.category)}</p>
        </a>`).join("\n        ")}
      </div>
    </section>

    <section class="about-journey" aria-labelledby="about-journey-title" data-about-journey>
      <div class="about-journey-intro">
        <p class="about-label">How we work</p>
        <h2 id="about-journey-title">Good work starts with a good question<span class="dot">.</span></h2>
        <p>We bring clarity to the challenge before bringing ideas to life.</p>
      </div>
      <div class="about-steps" data-about-steps>
        <div class="about-track" aria-hidden="true"><span class="about-track-fill" data-about-track></span></div>
        <article class="about-step" data-about-step>
          <span class="about-step-marker" aria-hidden="true"></span>
          <span class="about-step-n">01</span>
          <div><h3>Discover</h3><p>Understand the business, people and problem.</p></div>
        </article>
        <article class="about-step" data-about-step>
          <span class="about-step-marker" aria-hidden="true"></span>
          <span class="about-step-n">02</span>
          <div><h3>Strategize</h3><p>Set a clear direction for the brand and its audience.</p></div>
        </article>
        <article class="about-step" data-about-step>
          <span class="about-step-marker" aria-hidden="true"></span>
          <span class="about-step-n">03</span>
          <div><h3>Execute</h3><p>Turn the strategy into thoughtful design and campaigns.</p></div>
        </article>
        <article class="about-step" data-about-step>
          <span class="about-step-marker" aria-hidden="true"></span>
          <span class="about-step-n">04</span>
          <div><h3>Optimize</h3><p>Learn from results and improve what matters.</p></div>
        </article>
      </div>
      <div class="about-principles" aria-label="Agency principles">
        <article><h3>Clarity<span class="dot">.</span></h3><p>Know what matters.</p></article>
        <article><h3>Craft<span class="dot">.</span></h3><p>Make every detail count.</p></article>
        <article><h3>Honesty<span class="dot">.</span></h3><p>Speak plainly, measure honestly.</p></article>
      </div>
    </section>

    <section class="about-cta" aria-labelledby="about-cta-title" data-reveal>
      <h2 id="about-cta-title">Good things start with a conversation<span class="dot">.</span></h2>
      <p>Tell us what you’re building. Let’s find the right direction together.</p>
      <div class="about-cta-actions">
        <a class="btn" href="/#contact" data-track="cta" data-action="enquiry" data-placement="content">${techSm("tl a")}${techSm("tl b")}Start a project</a>
        <a class="about-text-link" href="mailto:${e(business.email)}">${e(business.email)}</a>
      </div>
    </section>
  </div>
</main>
${layout.footer()}
${layout.consent()}
${layout.scripts()}`;
  return [{ path, out: "about/index.html", indexable: true, title: "About", html }];
};
