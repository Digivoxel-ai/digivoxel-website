const { escapeHtml: e } = require("../lib/html");
const { techSm } = require("../components/decor");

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

  const whatWeDo = [
    {
      name: "Brand Strategy",
      slug: "brand-strategy",
      desc: "Build a strong brand foundation and growth plan.",
      icon: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/>',
    },
    {
      name: "Visual Identity",
      slug: "visual-identity",
      desc: "Craft distinctive visuals that bring your brand to life.",
      icon: '<path d="M12 19l7-7 3 3-7 7-3-3z"/><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/>',
    },
    {
      name: "Digital Marketing",
      slug: "digital-marketing",
      desc: "Run data-driven, multi-channel campaigns.",
      icon: '<path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>',
    },
    {
      name: "Performance Ads",
      slug: "performance-marketing",
      desc: "Plan, run and optimize high-performance ad campaigns.",
      icon: '<path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/>',
    },
    {
      name: "Social Media",
      slug: "social-media-marketing",
      desc: "Build and grow meaningful audiences across platforms.",
      icon: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.59 13.51 6.83 3.98M15.41 6.51l-6.82 3.98"/>',
    },
    {
      name: "SEO & Growth",
      slug: "seo",
      desc: "Improve visibility, drive organic traffic and scale growth.",
      icon: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    },
    {
      name: "Media Planning",
      slug: "media-planning",
      desc: "Plan and allocate media efficiently for maximum impact.",
      icon: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 8h10M7 12h6"/>',
    },
  ];

  const serviceCards = whatWeDo.map((s) => `<a class="ab-service-card" href="/services/${e(s.slug)}/">
      <div class="ab-service-icon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">${s.icon}</svg></div>
      <h3>${e(s.name)}</h3>
      <p>${e(s.desc)}</p>
    </a>`).join("\n        ");

  const html = `${layout.head({
    title: "About DigiVoxel – Digital Marketing Agency in Hyderabad",
    description: "About Anaganaga DigiVoxel: a creative and digital marketing agency in Hyderabad working on brand strategy, design, marketing and media planning.",
    path,
    schema: [{ "@context": "https://schema.org", "@graph": [organization, crumbs] }],
  })}
<body class="about-page">
${layout.sprite}
${layout.header({ current: path })}
<style>
  body.about-page { background: var(--black); color: var(--white); overflow-x: hidden; }
  .about-wrap {
    padding-top: clamp(88px, 10vw, 118px);
    padding-bottom: clamp(56px, 8vw, 88px);
    background:
      radial-gradient(50% 420px at 80% 180px, rgba(251, 73, 48, 0.11), transparent 70%),
      radial-gradient(45% 360px at 18% 48%, rgba(251, 73, 48, 0.06), transparent 70%),
      var(--black);
  }
  .about-container { width: min(var(--maxw), 100%); margin: 0 auto; padding: 0 var(--pad); }
  .about-eyebrow {
    display: inline-flex; align-items: center; gap: 8px;
    padding: 5px 14px; border-radius: 999px;
    border: 1px solid rgba(251,73,48,0.42);
    background: linear-gradient(90deg, rgba(251,73,48,0.14), rgba(251,73,48,0.04));
    box-shadow: 0 0 18px rgba(251,73,48,0.12);
    font-family: var(--f-head); font-size: 11px; font-weight: 700;
    letter-spacing: 0.14em; text-transform: uppercase;
    color: rgba(255,255,255,0.9); margin-bottom: 16px;
  }
  .about-eyebrow::before {
    content: ""; width: 6px; height: 6px; border-radius: 50%;
    background: var(--orange); box-shadow: 0 0 8px var(--orange);
  }

  /* 1. HERO: Left Copy + Right Elliptical DIGIVOXEL Centerpiece (open on canvas) */
  .ab-hero { padding: 10px 0 38px; }
  .ab-hero-grid { display: grid; grid-template-columns: 0.92fr 1.08fr; gap: clamp(28px, 4vw, 56px); align-items: center; }
  .ab-hero h1 { margin: 0 0 18px; font-family: var(--f-head); font-weight: 600; font-size: clamp(36px, 5.2vw, 74px); line-height: 0.98; letter-spacing: -0.04em; color: var(--white); }
  .ab-hero h1 .accent { color: var(--orange); }
  .ab-hero p.lead { margin: 0 0 28px; font-family: var(--f-body); font-size: clamp(14.5px, 1.15vw, 16.5px); line-height: 1.62; color: rgba(255,255,255,0.74); max-width: 500px; }
  .ab-pill-btn { border-radius: 999px !important; padding-inline: 26px !important; box-shadow: 0 0 24px rgba(251,73,48,0.28); }

  .ab-hero-centerpiece { position: relative; display: grid; place-items: center; min-height: clamp(210px, 28vw, 290px); padding: 12px; background: radial-gradient(ellipse 68% 60% at 50% 54%, rgba(251,73,48,0.16), transparent 72%); }
  .ab-ellipse-wrap { position: relative; width: min(490px, 100%); height: clamp(180px, 24vw, 240px); display: flex; flex-direction: column; align-items: center; justify-content: center; }
  .ab-ellipse { position: absolute; inset: 10px 0; border-radius: 50%; border: 1.5px solid rgba(251,73,48,0.72); box-shadow: 0 0 34px rgba(251,73,48,0.22), inset 0 0 24px rgba(251,73,48,0.08); transform: rotate(-5deg); animation: ab-pulse-ring 4s ease-in-out infinite alternate; }
  .ab-ellipse.e2 { inset: 22px 18px; border-color: rgba(255,255,255,0.24); transform: rotate(4deg); animation-delay: -2s; }
  @keyframes ab-pulse-ring { 0% { opacity: 0.7; transform: rotate(-5deg) scale(0.985); } 100% { opacity: 1; transform: rotate(-3.5deg) scale(1.015); } }
  .ab-eq { display: flex; align-items: flex-end; gap: 5px; height: 34px; margin-bottom: 12px; position: relative; z-index: 2; }
  .ab-eq span { width: 4px; border-radius: 2px; background: var(--orange); animation: ab-eq 1.1s ease-in-out infinite alternate; }
  .ab-eq span:nth-child(1) { height: 12px; animation-delay: 0s; opacity: 0.7; }
  .ab-eq span:nth-child(2) { height: 24px; animation-delay: 0.15s; }
  .ab-eq span:nth-child(3) { height: 32px; animation-delay: 0.3s; background: #fff; }
  .ab-eq span:nth-child(4) { height: 20px; animation-delay: 0.2s; }
  .ab-eq span:nth-child(5) { height: 28px; animation-delay: 0.4s; }
  .ab-eq span:nth-child(6) { height: 14px; animation-delay: 0.1s; opacity: 0.7; }
  @keyframes ab-eq { 0% { transform: scaleY(0.45); } 100% { transform: scaleY(1); } }
  .ab-cp-sub { position: relative; z-index: 2; font-family: var(--f-head); font-size: clamp(8.5px, 1.8vw, 10px); font-weight: 700; letter-spacing: clamp(0.16em, 0.4vw, 0.28em); text-transform: uppercase; color: rgba(255,255,255,0.68); margin-bottom: 6px; text-align: center; }
  .ab-cp-word { position: relative; z-index: 2; font-family: var(--f-head); font-weight: 800; font-size: clamp(26px, 4vw, 52px); letter-spacing: 0.05em; line-height: 1; color: #ffffff; }
  .ab-cp-word span { color: var(--orange); }

  /* 1b. HIGHLIGHTS BAR (4 horizontal pillars directly under Hero) */
  .ab-highlights { display: grid; grid-template-columns: repeat(4, 1fr); margin: 8px 0 clamp(44px, 6vw, 64px); border: 1px solid rgba(251,73,48,0.42); border-radius: 14px; background: linear-gradient(90deg, rgba(251,73,48,0.06), rgba(8,8,8,0.96) 50%, rgba(251,73,48,0.06)); box-shadow: 0 0 28px rgba(251,73,48,0.1); overflow: hidden; }
  .ab-hl-item { display: flex; align-items: center; gap: clamp(10px, 1.2vw, 14px); padding: clamp(14px, 1.8vw, 22px) clamp(14px, 2vw, 24px); position: relative; min-width: 0; }
  .ab-hl-item:not(:last-child)::after { content: ""; position: absolute; right: 0; top: 22%; bottom: 22%; width: 1px; background: rgba(255,255,255,0.14); }
  .ab-hl-icon { width: 40px; height: 40px; border-radius: 10px; display: grid; place-items: center; border: 1px solid rgba(251,73,48,0.45); background: rgba(251,73,48,0.08); color: var(--orange); flex-shrink: 0; }
  .ab-hl-item strong { display: block; font-family: var(--f-head); font-size: clamp(17px, 1.8vw, 20px); font-weight: 700; line-height: 1.1; color: #ffffff; }
  .ab-hl-item span { display: block; font-size: clamp(11px, 1vw, 12px); color: rgba(255,255,255,0.62); margin-top: 3px; }

  /* 2. OUR STORY: Floating Orbital Hub + Right Copy */
  .ab-story { display: grid; grid-template-columns: 0.95fr 1.05fr; gap: clamp(28px, 5vw, 56px); align-items: center; margin: 0 0 clamp(48px, 6vw, 76px); }
  .ab-hub { position: relative; display: grid; grid-template-columns: 1fr auto 1fr; gap: clamp(10px, 1.5vw, 18px); align-items: center; padding: 18px 4px; }
  .ab-hub-lines { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 0; }
  .ab-hub-col { position: relative; z-index: 1; display: flex; flex-direction: column; gap: clamp(12px, 1.8vw, 22px); min-width: 0; }
  .ab-hub-pill { display: inline-flex; align-items: center; gap: 8px; padding: 9px 13px; border-radius: 999px; border: 1px solid rgba(251,73,48,0.42); background: #0c0c0c; font-family: var(--f-head); font-size: clamp(11.5px, 1.1vw, 12.5px); font-weight: 600; color: var(--white); box-shadow: 0 0 18px rgba(251,73,48,0.1); transition: border-color 0.25s, transform 0.25s; white-space: nowrap; }
  .ab-hub-pill:hover { border-color: var(--orange); transform: translateY(-2px); }
  .ab-hub-pill svg { color: var(--orange); flex-shrink: 0; }
  .ab-hub-core { position: relative; z-index: 1; width: clamp(116px, 12vw, 144px); height: clamp(116px, 12vw, 144px); border-radius: 50%; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; border: 1.5px solid var(--orange); background: radial-gradient(circle, rgba(251,73,48,0.18), #080808 74%); box-shadow: 0 0 36px rgba(251,73,48,0.24); padding: 12px; }
  .ab-hub-core strong { font-family: var(--f-head); font-size: 12.5px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; line-height: 1.25; color: #ffffff; }
  .ab-hub-core span { font-size: 10px; color: var(--orange); margin-top: 6px; letter-spacing: 0.12em; text-transform: uppercase; }

  .ab-section-title { margin: 0 0 16px; font-family: var(--f-head); font-weight: 600; font-size: clamp(26px, 2.8vw, 38px); line-height: 1.08; letter-spacing: -0.03em; color: var(--white); }
  .ab-section-title .accent { color: var(--orange); }
  .ab-story-copy p { margin: 0 0 14px; font-size: 14.5px; line-height: 1.65; color: rgba(255,255,255,0.72); }
  .ab-story-copy a { color: var(--orange); text-decoration: none; }
  .ab-story-copy a:hover { text-decoration: underline; }

  /* 3. WHAT WE DO — Single-Row 7-Card Showcase on Desktop */
  .ab-services { margin-bottom: 76px; }
  .ab-services-grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 10px; margin-top: 24px; }
  .ab-service-card { position: relative; display: flex; flex-direction: column; align-items: center; text-align: center; gap: 10px; text-decoration: none; padding: 20px 12px; border-radius: 12px; border: 1px solid rgba(251,73,48,0.32); background: linear-gradient(180deg, rgba(251,73,48,0.06), #080808 55%); transition: background 0.25s var(--ease), border-color 0.25s var(--ease), transform 0.25s var(--ease), box-shadow 0.25s var(--ease); }
  .ab-service-card:hover { background: #121212; border-color: var(--orange); transform: translateY(-4px); box-shadow: 0 8px 24px rgba(251,73,48,0.16); }
  .ab-service-icon { width: 42px; height: 42px; border-radius: 10px; display: grid; place-items: center; border: 1px solid rgba(251,73,48,0.5); background: rgba(251,73,48,0.08); color: var(--orange); }
  .ab-service-card h3 { margin: 0; font-family: var(--f-head); font-weight: 600; font-size: 14px; line-height: 1.22; letter-spacing: -0.2px; color: var(--white); }
  .ab-service-card p { margin: 0; font-size: 11.5px; line-height: 1.45; color: rgba(255,255,255,0.62); }

  /* 4. HOW WE WORK — Connected Circular Steps */
  .ab-process { display: grid; grid-template-columns: 0.32fr 0.68fr; gap: 36px; align-items: start; margin-bottom: 76px; }
  .ab-process-steps { position: relative; display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; }
  .ab-process-steps::before { content: ""; position: absolute; top: 42px; left: 12%; right: 12%; height: 2px; background: linear-gradient(90deg, rgba(251,73,48,0.75), rgba(255,255,255,0.28), rgba(251,73,48,0.75)); z-index: 0; }
  .ab-step { position: relative; z-index: 1; text-align: center; padding: 10px 6px; }
  .ab-step-circle-wrap { position: relative; width: 64px; height: 64px; margin: 0 auto 16px; }
  .ab-step-circle { width: 64px; height: 64px; border-radius: 50%; display: grid; place-items: center; border: 1.5px solid rgba(251,73,48,0.75); background: #0c0c0c; color: var(--white); box-shadow: 0 0 24px rgba(251,73,48,0.2); transition: transform 0.25s; }
  .ab-step:hover .ab-step-circle { transform: translateY(-4px); }
  .ab-step-num { position: absolute; top: -4px; left: -6px; width: 22px; height: 22px; border-radius: 50%; display: grid; place-items: center; background: var(--orange); color: #000; font-family: var(--f-head); font-size: 10px; font-weight: 800; }
  .ab-step h3 { margin: 0 0 8px; font-family: var(--f-head); font-size: 18px; font-weight: 600; color: var(--white); }
  .ab-step p { margin: 0; font-size: 13px; line-height: 1.55; color: rgba(255,255,255,0.62); }

  /* 5. WHAT WE STAND FOR */
  .ab-values { margin-bottom: 76px; }
  .ab-values-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; margin-top: 20px; }
  .ab-value-card { display: flex; align-items: flex-start; gap: 16px; padding: 24px; border-radius: 14px; border: 1px solid rgba(251,73,48,0.32); background: #080808; transition: background 0.25s, border-color 0.25s, transform 0.25s; }
  .ab-value-card:hover { background: #121212; border-color: var(--orange); transform: translateY(-3px); }
  .ab-value-icon { width: 42px; height: 42px; border-radius: 10px; flex-shrink: 0; display: grid; place-items: center; border: 1px solid rgba(251,73,48,0.45); background: rgba(251,73,48,0.08); color: var(--orange); }
  .ab-value-card h3 { margin: 0 0 8px; font-family: var(--f-head); font-size: 20px; font-weight: 600; color: var(--white); }
  .ab-value-card p { margin: 0; font-size: 13.5px; line-height: 1.55; color: rgba(255,255,255,0.62); }

  /* 6. FINAL CTA */
  .ab-cta { display: flex; flex-wrap: wrap; gap: 24px 40px; align-items: center; justify-content: space-between; padding: clamp(28px, 4vw, 44px); border-radius: 14px; background: radial-gradient(50% 120% at 85% 50%, rgba(251,73,48,0.16), transparent 70%), #121212; border: 1px solid rgba(251,73,48,0.38); }
  .ab-cta h2 { margin: 0 0 8px; font: 600 clamp(28px, 3.2vw, 42px)/1 var(--f-head); letter-spacing: -0.03em; color: var(--white); }
  .ab-cta h2 .dot { color: var(--orange); }
  .ab-cta p { margin: 0; color: rgba(255,255,255,0.68); font-size: 14.5px; }

  @media (max-width: 1180px) {
    .ab-services-grid { grid-template-columns: repeat(4, 1fr); gap: 12px; }
    .ab-process { grid-template-columns: 1fr; gap: 28px; }
  }
  @media (max-width: 820px) {
    .ab-hero-grid, .ab-story { grid-template-columns: 1fr; }
    .ab-highlights { grid-template-columns: repeat(2, 1fr); }
    .ab-hl-item:nth-child(2)::after { display: none; }
    .ab-hub { grid-template-columns: 1fr; gap: 16px; text-align: center; }
    .ab-hub-lines { display: none; }
    .ab-hub-col { flex-direction: row; flex-wrap: wrap; justify-content: center; gap: 10px; }
    .ab-hub-core { margin: 4px auto; width: 128px; height: 128px; }
    .ab-services-grid { grid-template-columns: repeat(2, 1fr); }
    .ab-process-steps { grid-template-columns: repeat(2, 1fr); }
    .ab-process-steps::before { display: none; }
    .ab-values-grid { grid-template-columns: 1fr; }
  }
  @media (max-width: 520px) {
    .ab-highlights, .ab-services-grid, .ab-process-steps { grid-template-columns: 1fr; }
    .ab-hl-item::after { display: none !important; }
    .ab-cta { padding: 24px 20px; }
    .ab-cta .ab-pill-btn { width: 100%; justify-content: center; }
  }
  @media (prefers-reduced-motion: reduce) {
    .ab-ellipse, .ab-eq span { animation: none !important; }
    .ab-hub-pill, .ab-service-card, .ab-step-circle, .ab-value-card { transition: none !important; }
  }
</style>
<main id="main" class="about-wrap">
  <div class="about-container">
    <nav class="breadcrumb" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li><span aria-current="page">About</span></li></ol></nav>

    <!-- 1. HERO -->
    <section class="ab-hero" data-reveal>
      <div class="ab-hero-grid">
        <div>
          <span class="about-eyebrow">The Voice of Digital</span>
          <h1>About <span class="accent">Us.</span></h1>
          <p class="lead">DIGIVOXEL is a next-generation creative and digital growth agency transforming brands through bold strategies, powerful design, innovative technology, and intelligent marketing. We build digital experiences and growth-driven systems that help businesses stand out, scale faster, and lead the game.</p>
          <a class="btn ab-pill-btn" href="/#contact" data-track="cta" data-action="enquiry" data-placement="about-hero">${techSm("tl a")}${techSm("tl b")}Start your project &rarr;</a>
        </div>
        <div class="ab-hero-centerpiece" aria-hidden="true">
          <div class="ab-ellipse-wrap">
            <div class="ab-ellipse"></div>
            <div class="ab-ellipse e2"></div>
            <div class="ab-eq"><span></span><span></span><span></span><span></span><span></span><span></span></div>
            <div class="ab-cp-sub">Creative &bull; Digital &bull; Growth</div>
            <div class="ab-cp-word">DIGIV<span>O</span>XEL</div>
          </div>
        </div>
      </div>
    </section>

    <!-- 1b. HIGHLIGHTS BAR -->
    <section class="ab-highlights" aria-label="Agency Statistics" data-reveal>
      <div class="ab-hl-item">
        <div class="ab-hl-icon"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg></div>
        <div><strong>50+</strong><span>Brands</span></div>
      </div>
      <div class="ab-hl-item">
        <div class="ab-hl-icon"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/></svg></div>
        <div><strong>220+</strong><span>Successful Projects</span></div>
      </div>
      <div class="ab-hl-item">
        <div class="ab-hl-icon"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/></svg></div>
        <div><strong>500M+</strong><span>Impressions Delivered</span></div>
      </div>
      <div class="ab-hl-item">
        <div class="ab-hl-icon"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg></div>
        <div><strong>10+</strong><span>Years of Experience</span></div>
      </div>
    </section>

    <!-- 2. OUR STORY -->
    <section class="ab-story" data-reveal>
      <div class="ab-hub" aria-label="DIGIVOXEL Journey Pillars">
        <svg class="ab-hub-lines" viewBox="0 0 460 220" preserveAspectRatio="none" aria-hidden="true">
          <path d="M120 34 C165 34 175 88 205 98" fill="none" stroke="rgba(251,73,48,0.45)" stroke-width="1.5"/>
          <path d="M120 110 L175 110" fill="none" stroke="rgba(251,73,48,0.45)" stroke-width="1.5"/>
          <path d="M120 186 C165 186 175 132 205 122" fill="none" stroke="rgba(251,73,48,0.45)" stroke-width="1.5"/>
          <path d="M340 34 C295 34 285 88 255 98" fill="none" stroke="rgba(251,73,48,0.45)" stroke-width="1.5"/>
          <path d="M340 110 L285 110" fill="none" stroke="rgba(251,73,48,0.45)" stroke-width="1.5"/>
          <path d="M340 186 C295 186 285 132 255 122" fill="none" stroke="rgba(251,73,48,0.45)" stroke-width="1.5"/>
        </svg>
        <div class="ab-hub-col">
          <div class="ab-hub-pill"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/></svg><span>Strategy</span></div>
          <div class="ab-hub-pill"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/></svg><span>Branding</span></div>
          <div class="ab-hub-pill"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg><span>Technology</span></div>
        </div>
        <div class="ab-hub-core">
          <strong>DIGIVOXEL<br>Journey</strong>
          <span>India &bull; IST</span>
        </div>
        <div class="ab-hub-col">
          <div class="ab-hub-pill"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 19l7-7 3 3-7 7-3-3z"/><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/></svg><span>Design</span></div>
          <div class="ab-hub-pill"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m3 11 18-5v12L3 14v-3z"/></svg><span>Marketing</span></div>
          <div class="ab-hub-pill"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/></svg><span>Growth</span></div>
        </div>
      </div>
      <div class="ab-story-copy">
        <span class="about-eyebrow">Our story</span>
        <h2 class="ab-section-title">From an Idea to a <span class="accent">Digital Growth Partner.</span></h2>
        <p>Anaganaga DIGIVOXEL &mdash; The Voice of Digital &mdash; has been building brands since 2019, working with clients across India. We've partnered with 50+ brands across brand, ecommerce, service and local businesses.</p>
        <p>We don't do generic. Every brand we touch gets a strategy built from scratch, obsessed with data, and executed with precision &mdash; until the numbers actually move.</p>
      </div>
    </section>

    <!-- 3. WHAT WE DO -->
    <section class="ab-services" data-reveal>
      <span class="about-eyebrow">What we do</span>
      <h2 class="ab-section-title">Digital Solutions That Drive <span class="accent">Real Growth.</span></h2>
      <div class="ab-services-grid">
        ${serviceCards}
      </div>
    </section>

    <!-- 4. HOW WE WORK -->
    <section class="ab-process" data-reveal>
      <div>
        <span class="about-eyebrow">How we work</span>
        <h2 class="ab-section-title">A Simple, Focused Process That <span class="accent">Delivers.</span></h2>
      </div>
      <div class="ab-process-steps">
        <div class="ab-step"><div class="ab-step-circle-wrap"><span class="ab-step-num">01</span><div class="ab-step-circle"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg></div></div><h3>Discover</h3><p>We go deep into your brand, market, audience, and competitors to uncover what others miss.</p></div>
        <div class="ab-step"><div class="ab-step-circle-wrap"><span class="ab-step-num">02</span><div class="ab-step-circle"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/></svg></div></div><h3>Strategize</h3><p>We build a precise roadmap &mdash; channels, budget, messaging, and milestones &mdash; before a single rupee is spent.</p></div>
        <div class="ab-step"><div class="ab-step-circle-wrap"><span class="ab-step-num">03</span><div class="ab-step-circle"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/></svg></div></div><h3>Execute</h3><p>Our team of designers, strategists, and media buyers launches every campaign with obsessive detail.</p></div>
        <div class="ab-step"><div class="ab-step-circle-wrap"><span class="ab-step-num">04</span><div class="ab-step-circle"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/></svg></div></div><h3>Optimize</h3><p>We track every metric, kill what doesn't work, scale what does, and report everything transparently.</p></div>
      </div>
    </section>

    <!-- 5. WHAT WE STAND FOR -->
    <section class="ab-values" data-reveal>
      <span class="about-eyebrow">What we stand for</span>
      <div class="ab-values-grid">
        <div class="ab-value-card"><div class="ab-value-icon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M9 18h6"/><path d="M10 22h4"/><path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14"/></svg></div><div><h3>Innovation</h3><p>We push beyond conventional marketing, experimenting with formats, channels and creative to build experiences that feel fresh.</p></div></div>
        <div class="ab-value-card"><div class="ab-value-icon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg></div><div><h3>Collaboration</h3><p>We work closely with your team from the first brief to launch, so every campaign stays aligned with your goals.</p></div></div>
        <div class="ab-value-card"><div class="ab-value-icon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg></div><div><h3>Integrity</h3><p>No dark patterns and no vanity metrics &mdash; just honest work and transparent reporting on what's working.</p></div></div>
      </div>
    </section>

    <!-- 6. FINAL CTA -->
    <section class="ab-cta" data-reveal>
      <div><h2>Ready to grow your brand<span class="dot">?</span></h2><p>Let's build something remarkable together.</p></div>
      <a class="btn ab-pill-btn" href="/#contact" data-track="cta" data-action="enquiry" data-placement="about-cta">${techSm("tl a")}${techSm("tl b")}Start your project &rarr;</a>
    </section>
  </div>
</main>
${layout.footer()}
${layout.consent()}
${layout.scripts()}`;
  return [{ path, out: "about/index.html", indexable: true, title: "About", html }];
};
