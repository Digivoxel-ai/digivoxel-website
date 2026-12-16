// About page. Unverified statistics and dates from the earlier revision were
// removed; only claims supported by the existing approved content remain.
const { escapeHtml: e } = require("../lib/html");
const { techSm, smallHeading } = require("../components/decor");

module.exports = function company(ctx) {
  const { layout, business, services, sameAs } = ctx;
  const ORIGIN = layout.ORIGIN;
  const path = "/about/";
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
  const html = `${layout.head({
    title: "About DigiVoxel – Digital Marketing Agency in Hyderabad",
    description: "About Anaganaga DigiVoxel: a creative and digital marketing agency in Hyderabad working on brand strategy, design, marketing and media planning.",
    path,
    schema: [{ "@context": "https://schema.org", "@graph": [organization, crumbs] }],
  })}
<body>
${layout.sprite}
${layout.header({ current: path })}
<main id="main" class="page-top">
  <div class="container">
    <nav class="breadcrumb" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li><span aria-current="page">About</span></li></ol></nav>
    <h1 class="cases-title page-title" data-reveal>About Us<span class="dot">.</span></h1>
    <div class="prose" data-reveal>
      <p class="lead">Anaganaga DIGIVOXEL - <em>The Voice of Digital</em> - is a creative and digital growth agency. We connect brand strategy, design, marketing and media planning so the work points in one direction.</p>
      <p>We do not start with a template. We start with your business, your audience and the problem you are trying to solve. Then we agree the plan and how success will be measured.</p>
      <p>Our team works from India (IST), with Hyderabad as the primary market and clients across India. We publish an office address only when it has been verified.</p>
      <h2>What we do</h2>
      <ul>${services.map((s) => `<li><a href="/services/${e(s.slug)}/">${e(s.name)}</a></li>`).join("")}</ul>
      <h2>How we work</h2>
      <ol>
        <li><strong>Discover.</strong> We understand the brand, market, audience and competitors.</li>
        <li><strong>Strategize.</strong> We agree the channels, budget, messaging and milestones.</li>
        <li><strong>Execute.</strong> Designers, strategists and media specialists launch the work.</li>
        <li><strong>Optimize.</strong> We report what the data shows and improve what needs it.</li>
      </ol>
      <h2>What we stand for</h2>
      <p><strong>Clarity.</strong> We explain what we are doing and why, in plain language.</p>
      <p><strong>Craft.</strong> We care about the detail in the design, the copy and the implementation.</p>
      <p><strong>Honesty.</strong> We report what worked and what did not. We do not publish numbers we cannot support.</p>
      <h2>Contact</h2>
      <p>Email <a href="mailto:${e(business.email)}">${e(business.email)}</a> or call <a href="tel:${e(business.phoneE164)}">${e(business.phone)}</a>.</p>
      <p class="cta"><a class="btn" href="/#contact">${techSm("tl a")}${techSm("tl b")}Start your project</a></p>
    </div>
  </div>
</main>
${layout.footer()}
${layout.consent()}
${layout.scripts()}`;
  return [{ path, out: "about/index.html", indexable: true, title: "About", html }];
};
