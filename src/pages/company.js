// About page V2 — owner-approved editorial direction (see DigiVoxel_About_V2 kit).
// Verified company information only: no invented founder, dates, staff counts,
// awards or performance claims. Conceptual artwork is decorative (empty alt).
// The client strip is one continuous horizontal ticker (owner override):
// no 3D, no carousel/paging — CSS-driven seamless loop with a Pause/Play
// control; homepage clients animation is untouched by this change.
const { escapeHtml: e } = require("../lib/html");
const { img } = require("../lib/media");
const clientsAll = require("../content/clients");

const V2 = "/assets/img/about/v2/";
const art = (name, extra = {}) =>
  img({
    src: `${V2}${name}-1536.webp`,
    alt: "",
    srcset: `${V2}${name}-768.webp 768w, ${V2}${name}-1536.webp 1536w`,
    sizes: extra.sizes || "(max-width: 809.98px) 100vw, 1200px",
    loading: "lazy",
    width: 1536,
    height: 1024,
  });

module.exports = function company(ctx) {
  const { layout, business, services, sameAs } = ctx;
  const ORIGIN = layout.ORIGIN;
  const path = "/about/";
  const bySlug = Object.fromEntries(services.map((s) => [s.slug, s]));
  const serviceLink = (slug) => {
    const s = bySlug[slug];
    return s ? `<a class="about2-service-link" href="/services/${e(s.slug)}/">${e(s.name)}<span aria-hidden="true"> ↗</span></a>` : "";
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

  const capabilityRows = [
    {
      title: "Find the voice.",
      copy: "Define what makes the brand relevant, distinctive and worth paying attention to.",
      links: ["brand-strategy", "media-planning"],
    },
    {
      title: "Give it form.",
      copy: "Turn a clear point of view into a visual identity people can recognize and remember.",
      links: ["branding", "visual-identity"],
    },
    {
      title: "Make it travel.",
      copy: "Carry that identity into the right channels, campaigns and conversations.",
      links: ["digital-marketing", "performance-marketing", "social-media-marketing", "seo"],
    },
  ];


  const html = `${layout.head({
    title: "About DigiVoxel | Creative & Digital Growth Agency, Hyderabad",
    description: "Meet DigiVoxel, a Hyderabad creative and digital growth agency connecting brand strategy, design, media and marketing. Explore our approach and work.",
    path,
    schema: [{ "@context": "https://schema.org", "@graph": [organization, crumbs] }],
  })}
<body class="about2-body">
${layout.sprite}
${layout.header({ current: path })}
<main id="main" class="about2">
  <nav class="breadcrumb about2-crumb" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li><span aria-current="page">About</span></li></ol></nav>

  <!-- HERO -->
  <section class="about2-hero" aria-labelledby="about2-hero-title">
    <div class="about2-wrap about2-hero-grid">
      <div class="about2-hero-copy">
        <p class="about2-label"><span aria-hidden="true">■</span> About DigiVoxel</p>
        <h1 id="about2-hero-title" class="about2-hero-title">The world<br>is loud.<br><span class="about2-accent">Be heard.</span></h1>
      </div>
      <div class="about2-hero-side">
        <p class="about2-hero-lede">DigiVoxel is a creative and digital growth agency in Hyderabad. We connect brand strategy, design, media and marketing to help businesses communicate with clarity.</p>
        <a class="about2-cta-btn" href="/cases/" data-track="cta" data-action="work" data-placement="content">Explore our work <span aria-hidden="true">↗</span></a>
      </div>
    </div>
    <div class="about2-wrap">
      <video class="about2-hero-video" width="1600" height="900" controls playsinline preload="none"
        poster="${V2}hero-video-poster.webp" aria-label="About DigiVoxel video">
        <source src="/assets/video/about-digivoxel.mp4" type="video/mp4">
        <a href="/assets/video/about-digivoxel.mp4">Download the DigiVoxel video</a>
      </video>
      <p class="about2-caption">Based in Hyderabad, India</p>
    </div>
  </section>

  <!-- WHO WE ARE -->
  <section class="about2-manifesto" aria-labelledby="about2-manifesto-title">
    <div class="about2-wrap about2-manifesto-grid">
      <div>
        <p class="about2-label about2-label--dark"><span aria-hidden="true">■</span> Who we are</p>
        <h2 id="about2-manifesto-title" class="about2-h2 about2-h2--dark">Noise is easy.<br>Meaning is<br><span class="about2-accent">earned.</span></h2>
        <p class="about2-bodycopy">A brand is not just how it looks. It is what people understand, remember and choose. We start with the right questions, then turn the answers into a connected brand experience.</p>
        <p class="about2-bodycopy">Our belief is simple: strategy sets the direction, creativity gives it character, and measurement keeps us honest.</p>
      </div>
      <div class="about2-manifesto-side">
        <figure class="about2-art">${art("brand-story", { sizes: "(max-width: 809.98px) 100vw, 560px" })}</figure>
        <div class="about2-guides">
          <h3 class="about2-guides-title">What guides us</h3>
          <ul class="about2-guides-list">
            <li><span aria-hidden="true">↳</span> Ask better questions.</li>
            <li><span aria-hidden="true">↳</span> Make intentional choices.</li>
            <li><span aria-hidden="true">↳</span> Learn from the result.</li>
          </ul>
        </div>
      </div>
    </div>
  </section>

  <!-- CAPABILITIES -->
  <section class="about2-capabilities" aria-labelledby="about2-capabilities-title">
    <div class="about2-wrap">
      <p class="about2-label"><span aria-hidden="true">■</span> What we do</p>
      <h2 id="about2-capabilities-title" class="about2-h2">One voice.<br><span class="about2-h2-light">Many ways to reach people.</span></h2>
      <div class="about2-cap-grid">
        <figure class="about2-art about2-cap-art">${art("creative-disciplines", { sizes: "(max-width: 809.98px) 100vw, 480px" })}</figure>
        <div class="about2-cap-rows">
          ${capabilityRows.map((r) => `<article class="about2-cap-row">
            <h3 class="about2-cap-title">${e(r.title)}</h3>
            <p class="about2-cap-copy">${e(r.copy)}</p>
            <div class="about2-cap-links">${r.links.map(serviceLink).join("")}</div>
          </article>`).join("\n          ")}
          <p class="about2-cap-all"><a class="about2-cap-all-link" href="/services/">See all our services <span aria-hidden="true">↗</span></a></p>
        </div>
      </div>
    </div>
  </section>

  <!-- SELECTED WORK -->
  <section class="about2-work" aria-labelledby="about2-work-title">
    <div class="about2-wrap">
      <div class="about2-work-head">
        <div>
          <p class="about2-label about2-label--dark"><span aria-hidden="true">■</span> Selected work</p>
          <h2 id="about2-work-title" class="about2-h2 about2-h2--dark">The idea, in the<br>world.</h2>
        </div>
        <a class="about2-work-link about2-work-link--dark" href="/cases/">Explore our portfolio <span aria-hidden="true">↗</span></a>
      </div>
      <div class="about2-work-grid">
        <a class="about2-work-card about2-work-card--main" href="/cases/the-good-pantry/">
          <figure><img src="/assets/img/about/v2/pantry-packaging-band.webp" alt="The Good Pantry mustard oil bottle in a flowering field" width="560" height="709" loading="lazy" decoding="async"></figure>
          <span class="about2-work-meta"><span class="about2-work-name">The Good Pantry</span><span class="about2-work-arrow" aria-hidden="true">↗</span></span>
          <span class="about2-work-sub">Visual identity / Packaging</span>
        </a>
        <div class="about2-work-side">
          <a class="about2-work-card" href="https://www.mywoah.com/" target="_blank" rel="noopener noreferrer" aria-label="Visit Woah! website (opens in a new tab)">
            <figure><img src="/assets/img/portfolio/woah/desktop.webp" alt="Woah! website homepage shown on desktop" width="1440" height="900" loading="lazy" decoding="async"></figure>
            <span class="about2-work-meta"><span class="about2-work-name">Woah!</span><span class="about2-work-arrow" aria-hidden="true">↗</span></span>
            <span class="about2-work-sub">Branding / FMCG</span>
          </a>
          <a class="about2-work-card" href="https://dealdirect.in/" target="_blank" rel="noopener noreferrer" aria-label="Visit DealDirect website (opens in a new tab)">
            <figure><img src="/assets/img/portfolio/dealdirect/desktop.webp" alt="DealDirect website homepage shown on desktop" width="1440" height="900" loading="lazy" decoding="async"></figure>
            <span class="about2-work-meta"><span class="about2-work-name">DealDirect</span><span class="about2-work-arrow" aria-hidden="true">↗</span></span>
            <span class="about2-work-sub">Website / Real estate</span>
          </a>
        </div>
      </div>
    </div>
  </section>

  <!-- FOUNDER -->
  <section class="about2-founder" aria-labelledby="about2-founder-title">
    <div class="about2-wrap about2-founder-grid">
      <div class="about2-founder-photo-col">
        <figure class="about2-founder-photo">
          <img src="/assets/img/about/v2/raj-veer-founder-1200.webp" srcset="/assets/img/about/v2/raj-veer-founder-768.webp 768w, /assets/img/about/v2/raj-veer-founder-1200.webp 1200w" sizes="(max-width: 809.98px) 100vw, 640px" width="1200" height="800" alt="Raj Veer, Founder of DigiVoxel, wearing headphones in a recording studio" loading="lazy" decoding="async">
        </figure>
        <div class="about2-founder-identity">
          <div class="about2-founder-idtext">
            <p class="about2-founder-name">Raj Veer</p>
            <p class="about2-founder-role">Founder, DigiVoxel</p>
            <p class="about2-founder-role-second">COO, Anaganaga Pictures Ltd.</p>
          </div>

        </div>
      </div>
      <div class="about2-founder-copy">
        <p class="about2-label"><span aria-hidden="true">■</span> Founder</p>
        <h2 id="about2-founder-title" class="about2-founder-title">Before we speak,<br><span class="about2-accent">we listen.</span></h2>
        <p class="about2-founder-lede">A clearer voice starts with better listening.</p>
        <p class="about2-founder-body">At DigiVoxel, we believe understanding the people behind a brand is the first step towards making it meaningful.</p>
        <p class="about2-founder-body">The ambition: connect great ideas with the people who need to hear them.</p>
        <a class="about2-linkedin" href="https://www.linkedin.com/in/raj-veer-332814252/" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false"><path fill="none" stroke="currentColor" stroke-width="1.8" d="M6.5 9v11M6.5 4.5v.01M11 20v-6c0-2.2 1.3-3.5 3-3.5 1.8 0 3 1.3 3 3.5v6"/></svg>Connect on LinkedIn</a>
      </div>
    </div>
  </section>

  <!-- FINAL CTA -->
  <section class="about2-cta" aria-labelledby="about2-cta-title">
    <div class="about2-wrap about2-cta-grid">
      <div>
        <p class="about2-label about2-label--dark"><span aria-hidden="true">■</span> Let’s talk</p>
        <h2 id="about2-cta-title" class="about2-cta-title">What should your<br>brand say next?</h2>
      </div>
      <div class="about2-cta-side">
        <p>Tell us where you want to go. We’ll start by understanding what matters to your business.</p>
        <a class="about2-cta-btn about2-cta-btn--red" href="/#contact" data-track="cta" data-action="enquiry" data-placement="content">Start a conversation <span aria-hidden="true">↗</span></a>
      </div>
    </div>
  </section>
</main>
${layout.footer()}
${layout.consent()}
${layout.scripts()}`;
  return [{ path, out: "about/index.html", indexable: true, title: "About", html }];
};
