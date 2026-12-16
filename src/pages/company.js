const { escapeHtml: e } = require("../lib/html");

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

  const serviceCards = services.map((s, idx) => {
    const icons = [
      '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/>',
      '<path d="M12 19l7-7 3 3-7 7-3-3z"/><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/>',
      '<path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>',
      '<path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/>',
      '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.59 13.51 6.83 3.98M15.41 6.51l-6.82 3.98"/>',
      '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
      '<path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/>',
    ];
    return `<a class="ab-service-card" href="/services/${e(s.slug)}/">
      <div class="ab-service-icon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">${icons[idx % icons.length]}</svg></div>
      <h3>${e(s.name)}</h3>
      <p>${e(s.short || s.summary || "Tailored digital growth solutions.")}</p>
    </a>`;
  }).join("\n        ");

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
  :root { --ab-bg: #04060e; --ab-cyan: #22d3ee; --ab-blue: #00b4ff; --ab-purple: #a855f7; --ab-pink: #ec4899; }
  body.about-page { background: var(--ab-bg); color: #ffffff; overflow-x: hidden; }
  .about-wrap { position: relative; padding-top: 118px; padding-bottom: 84px; background: var(--ab-bg); overflow: hidden; }
  .about-wrap::before {
    content: ""; position: absolute; inset: -10%; pointer-events: none;
    background: radial-gradient(45% 32% at 78% 12%, rgba(0,180,255,0.22), transparent 70%), radial-gradient(40% 28% at 86% 20%, rgba(236,72,153,0.2), transparent 70%), radial-gradient(48% 32% at 22% 52%, rgba(168,85,247,0.14), transparent 70%), radial-gradient(45% 28% at 72% 88%, rgba(34,211,238,0.14), transparent 70%);
  }
  .about-container { position: relative; z-index: 1; width: min(1240px, 90vw); margin: 0 auto; }
  .about-eyebrow { display: inline-flex; align-items: center; gap: 10px; font-family: var(--f-head); font-size: 11px; font-weight: 700; letter-spacing: 0.15em; text-transform: uppercase; color: rgba(255,255,255,0.82); margin-bottom: 14px; }
  .about-eyebrow::before { content: ""; width: 20px; height: 2px; background: linear-gradient(90deg, var(--ab-pink), var(--ab-cyan)); border-radius: 2px; }
  .about-btn { display: inline-flex; align-items: center; gap: 10px; padding: 13px 28px; border-radius: 999px; background: linear-gradient(135deg, #ff2e7e 0%, #db2777 100%); color: #ffffff; font-family: var(--f-head); font-size: 12px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; text-decoration: none; box-shadow: 0 8px 28px rgba(255,46,126,0.5), 0 0 20px rgba(236,72,153,0.4); transition: transform 0.22s ease, box-shadow 0.22s ease; }
  .about-btn:hover { transform: translateY(-2px); box-shadow: 0 12px 34px rgba(236,72,153,0.65), 0 0 24px rgba(34,211,238,0.35); }
  .ab-hero { display: grid; grid-template-columns: 1fr 1.05fr; gap: 44px; align-items: center; padding: 14px 0 46px; }
  .ab-hero h1 { margin: 0 0 18px; font-family: var(--f-head); font-size: clamp(44px, 5.5vw, 72px); font-weight: 700; line-height: 1.02; letter-spacing: -0.03em; color: #ffffff; }
  .ab-hero h1 .dot { color: #ff2e7e; }
  .ab-hero p.lead { margin: 0 0 28px; font-family: var(--f-body); font-size: 16px; line-height: 1.65; color: rgba(232,240,255,0.82); max-width: 520px; }
  .ab-hero-visual { position: relative; aspect-ratio: 16 / 10; display: flex; align-items: center; justify-content: center; }
  .ab-hero-visual img { width: 92%; height: 92%; object-fit: cover; display: block; filter: brightness(1.12) saturate(1.38) contrast(1.08); -webkit-mask-image: radial-gradient(ellipse 64% 70% at 54% 48%, #000 42%, transparent 92%); mask-image: radial-gradient(ellipse 64% 70% at 54% 48%, #000 42%, transparent 92%); }
  .ab-hero-waves { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 1; }
  .ab-holo-card { position: absolute; z-index: 2; display: flex; align-items: center; justify-content: center; width: 72px; height: 54px; border-radius: 14px; background: linear-gradient(135deg, rgba(14,34,72,0.72), rgba(46,16,66,0.65)); border: 1.5px solid rgba(34,211,238,0.75); backdrop-filter: blur(12px); color: #ffffff; font-family: var(--f-head); font-size: 18px; font-weight: 800; box-shadow: 0 10px 28px rgba(0,0,0,0.5), 0 0 24px rgba(34,211,238,0.4); animation: ab-float 4.5s ease-in-out infinite; }
  .ab-holo-card.c1 { top: 14%; left: 16%; transform: perspective(500px) rotateY(14deg) rotate(-6deg); }
  .ab-holo-card.c2 { bottom: 20%; left: 6%; border-color: rgba(0,180,255,0.85); transform: perspective(500px) rotateY(16deg) rotate(-4deg); animation-delay: -1.6s; }
  .ab-holo-card.c3 { top: 12%; right: 5%; border-color: rgba(168,85,247,0.85); transform: perspective(500px) rotateY(-14deg) rotate(6deg); animation-delay: -2.8s; }
  .ab-holo-card.c4 { bottom: 18%; right: 4%; border-color: rgba(236,72,153,0.85); transform: perspective(500px) rotateY(-16deg) rotate(4deg); animation-delay: -0.9s; }
  @keyframes ab-float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-7px); } }
  .ab-story { display: grid; grid-template-columns: 0.92fr 1.08fr; gap: 48px; align-items: center; margin: 28px 0 84px; }
  .ab-story-media { position: relative; border-radius: 20px; overflow: hidden; aspect-ratio: 4 / 3; border: 1px solid rgba(168,85,247,0.45); box-shadow: 0 22px 54px rgba(0,0,0,0.55), 0 0 34px rgba(168,85,247,0.2); }
  .ab-story-media picture, .ab-story-media img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .ab-story-tag { position: absolute; left: 16px; bottom: 16px; padding: 8px 14px; border-radius: 10px; background: rgba(6,10,22,0.8); border: 1px solid rgba(34,211,238,0.45); backdrop-filter: blur(8px); font-family: var(--f-head); font-size: 12px; font-weight: 700; letter-spacing: 0.1em; color: #ffffff; }
  .ab-section-title { margin: 0 0 18px; font-family: var(--f-head); font-size: clamp(28px, 3.2vw, 40px); font-weight: 700; line-height: 1.15; letter-spacing: -0.02em; color: #ffffff; }
  .ab-section-title .accent { background: linear-gradient(90deg, var(--ab-pink), var(--ab-purple)); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
  .ab-story-copy p { margin: 0 0 16px; font-size: 15px; line-height: 1.65; color: rgba(226,236,255,0.8); }
  .ab-services { margin-bottom: 84px; }
  .ab-services-grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 14px; margin-top: 26px; }
  .ab-service-card { display: block; text-decoration: none; padding: 22px 14px; border-radius: 16px; background: linear-gradient(180deg, rgba(12,22,46,0.72) 0%, rgba(16,12,32,0.82) 100%); border: 1px solid rgba(34,211,238,0.22); backdrop-filter: blur(12px); text-align: center; transition: transform 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease; }
  .ab-service-card:hover { transform: translateY(-6px); border-color: rgba(236,72,153,0.65); box-shadow: 0 14px 32px rgba(236,72,153,0.2), 0 0 22px rgba(34,211,238,0.2); }
  .ab-service-icon { width: 44px; height: 44px; margin: 0 auto 14px; display: grid; place-items: center; border-radius: 50%; background: radial-gradient(circle, rgba(34,211,238,0.22), rgba(168,85,247,0.14)); border: 1px solid rgba(34,211,238,0.5); color: var(--ab-cyan); }
  .ab-service-card:nth-child(even) .ab-service-icon { border-color: rgba(236,72,153,0.5); color: var(--ab-pink); }
  .ab-service-card h3 { margin: 0 0 8px; font-family: var(--f-head); font-size: 14px; font-weight: 700; line-height: 1.25; color: #ffffff; }
  .ab-service-card p { margin: 0; font-size: 12px; line-height: 1.45; color: rgba(226,236,255,0.7); }
  .ab-process { display: grid; grid-template-columns: 0.32fr 0.68fr; gap: 40px; align-items: start; margin-bottom: 84px; }
  .ab-process-steps { display: grid; grid-template-columns: repeat(4, 1fr); gap: 18px; }
  .ab-step { position: relative; padding: 10px 8px; text-align: center; }
  .ab-step-circle-wrap { position: relative; width: 66px; height: 66px; margin: 0 auto 16px; }
  .ab-step-circle { width: 66px; height: 66px; border-radius: 50%; display: grid; place-items: center; background: radial-gradient(circle, rgba(16,28,62,0.9), rgba(8,12,26,0.95)); border: 1.5px solid rgba(34,211,238,0.65); color: #ffffff; box-shadow: 0 0 24px rgba(34,211,238,0.35); }
  .ab-step:nth-child(even) .ab-step-circle { border-color: rgba(236,72,153,0.65); box-shadow: 0 0 24px rgba(236,72,153,0.35); }
  .ab-step-num { position: absolute; top: -4px; left: -6px; width: 24px; height: 24px; border-radius: 50%; display: grid; place-items: center; background: linear-gradient(135deg, var(--ab-pink), var(--ab-purple)); color: #ffffff; font-family: var(--f-head); font-size: 10px; font-weight: 700; }
  .ab-step:not(:last-child) .ab-step-circle-wrap::after { content: ""; position: absolute; top: 50%; left: calc(100% + 6px); width: calc(100% + 18px); height: 2px; background: linear-gradient(90deg, var(--ab-cyan), var(--ab-pink)); }
  .ab-step h3 { margin: 0 0 8px; font-family: var(--f-head); font-size: 17px; font-weight: 700; color: #ffffff; }
  .ab-step p { margin: 0; font-size: 13px; line-height: 1.5; color: rgba(226,236,255,0.72); }
  .ab-values { margin-bottom: 84px; }
  .ab-values-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; margin-top: 24px; }
  .ab-value-card { display: flex; align-items: flex-start; gap: 16px; padding: 26px 24px; border-radius: 18px; background: linear-gradient(135deg, rgba(12,22,46,0.72), rgba(28,12,42,0.72)); border: 1px solid rgba(34,211,238,0.28); backdrop-filter: blur(12px); }
  .ab-value-icon { width: 46px; height: 46px; flex-shrink: 0; display: grid; place-items: center; border-radius: 12px; background: rgba(168,85,247,0.16); border: 1px solid rgba(168,85,247,0.5); color: var(--ab-cyan); }
  .ab-value-card h3 { margin: 0 0 8px; font-family: var(--f-head); font-size: 19px; font-weight: 700; color: #ffffff; }
  .ab-value-card p { margin: 0; font-size: 14px; line-height: 1.55; color: rgba(226,236,255,0.76); }
  .ab-cta { display: flex; align-items: center; justify-content: space-between; gap: 24px; padding: 38px 42px; border-radius: 22px; background: radial-gradient(55% 130% at 80% 50%, rgba(236,72,153,0.28), transparent 70%), radial-gradient(50% 130% at 20% 50%, rgba(0,180,255,0.24), transparent 70%), rgba(10,16,36,0.85); border: 1px solid rgba(34,211,238,0.4); }
  .ab-cta h2 { margin: 0 0 6px; font-family: var(--f-head); font-size: clamp(24px, 3vw, 34px); font-weight: 700; color: #ffffff; }
  .ab-cta p { margin: 0; font-size: 15px; color: rgba(226,236,255,0.8); }
  @media (max-width: 1100px) { .ab-services-grid { grid-template-columns: repeat(4, 1fr); } .ab-process { grid-template-columns: 1fr; } }
  @media (max-width: 820px) { .ab-hero, .ab-story { grid-template-columns: 1fr; } .ab-services-grid, .ab-process-steps { grid-template-columns: repeat(2, 1fr); } .ab-step:not(:last-child) .ab-step-circle-wrap::after { display: none; } .ab-values-grid { grid-template-columns: 1fr; } .ab-cta { flex-direction: column; align-items: flex-start; } }
  @media (max-width: 520px) { .ab-services-grid, .ab-process-steps { grid-template-columns: 1fr; } }
</style>
<main id="main" class="about-wrap">
  <div class="about-container">
    <nav class="breadcrumb" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li><span aria-current="page">About</span></li></ol></nav>
    <section class="ab-hero" data-reveal>
      <div>
        <span class="about-eyebrow">About Digivoxel</span>
        <h1>The Voice of Digital<span class="dot">.</span></h1>
        <p class="lead">Anaganaga DIGIVOXEL - <em>The Voice of Digital</em> - is a creative and digital growth agency. We connect brand strategy, design, marketing and media planning so the work points in one direction.</p>
        <a class="about-btn" href="/#contact">Start Your Project &rarr;</a>
      </div>
      <div class="ab-hero-visual">
        <img src="/assets/img/hero.jpg" alt="DIGIVOXEL Futuristic AI &amp; Digital Growth" width="1200" height="750" loading="eager" decoding="async">
        <svg class="ab-hero-waves" viewBox="0 0 600 375" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <defs><linearGradient id="hw-cyan" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#00b4ff" stop-opacity="0"/><stop offset="40%" stop-color="#22d3ee" stop-opacity="0.85"/><stop offset="80%" stop-color="#ec4899" stop-opacity="0.85"/><stop offset="100%" stop-color="#ec4899" stop-opacity="0"/></linearGradient></defs>
          <path d="M 10 315 Q 240 245 590 295" stroke="url(#hw-cyan)" stroke-width="3"/>
          <path d="M 40 340 Q 300 265 570 225" stroke="url(#hw-cyan)" stroke-width="2" opacity="0.7"/>
        </svg>
        <div class="ab-holo-card c1" aria-hidden="true"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/></svg></div>
        <div class="ab-holo-card c2" aria-hidden="true">AI</div>
        <div class="ab-holo-card c3" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="6 4 20 12 6 20 6 4"/></svg></div>
        <div class="ab-holo-card c4" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/></svg></div>
      </div>
    </section>

    <section class="ab-story" data-reveal>
      <div class="ab-story-media">
        <picture>
          <source type="image/webp" srcset="/assets/img/about-story.webp">
          <img src="/assets/img/about-story.jpg" alt="DIGIVOXEL Modern Creative &amp; Digital Agency" width="1024" height="768" loading="lazy" decoding="async">
        </picture>
        <span class="ab-story-tag">DIGIVOXEL &bull; HYDERABAD</span>
      </div>
      <div class="ab-story-copy">
        <span class="about-eyebrow">Our Story</span>
        <h2 class="ab-section-title">From an Idea to a Digital Growth Partner<span class="accent">.</span></h2>
        <p>We do not start with a template. We start with your business, your audience and the problem you are trying to solve. Then we agree the plan and how success will be measured.</p>
        <p>Our team works from India (IST), with Hyderabad as the primary market and clients across India. Email <a href="mailto:${e(business.email)}" style="color:#22d3ee;">${e(business.email)}</a> or call <a href="tel:${e(business.phoneE164)}" style="color:#22d3ee;">${e(business.phone)}</a>.</p>
      </div>
    </section>

    <section class="ab-services" data-reveal>
      <span class="about-eyebrow">What We Do</span>
      <h2 class="ab-section-title">Digital Solutions That Drive <span class="accent">Real Growth.</span></h2>
      <div class="ab-services-grid">
        ${serviceCards}
      </div>
    </section>

    <section class="ab-process" data-reveal>
      <div>
        <span class="about-eyebrow">How We Work</span>
        <h2 class="ab-section-title">A Simple, Focused Process That <span class="accent">Delivers.</span></h2>
      </div>
      <div class="ab-process-steps">
        <div class="ab-step"><div class="ab-step-circle-wrap"><span class="ab-step-num">01</span><div class="ab-step-circle"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg></div></div><h3>Discover</h3><p>We understand the brand, market, audience and competitors.</p></div>
        <div class="ab-step"><div class="ab-step-circle-wrap"><span class="ab-step-num">02</span><div class="ab-step-circle"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/></svg></div></div><h3>Strategize</h3><p>We agree the channels, budget, messaging and milestones.</p></div>
        <div class="ab-step"><div class="ab-step-circle-wrap"><span class="ab-step-num">03</span><div class="ab-step-circle"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/></svg></div></div><h3>Execute</h3><p>Designers, strategists and media specialists launch the work.</p></div>
        <div class="ab-step"><div class="ab-step-circle-wrap"><span class="ab-step-num">04</span><div class="ab-step-circle"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/></svg></div></div><h3>Optimize</h3><p>We report what the data shows and improve what needs it.</p></div>
      </div>
    </section>

    <section class="ab-values" data-reveal>
      <span class="about-eyebrow">What We Stand For</span>
      <div class="ab-values-grid">
        <div class="ab-value-card"><div class="ab-value-icon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M9 18h6"/><path d="M10 22h4"/><path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14"/></svg></div><div><h3>Clarity</h3><p>We explain what we are doing and why, in plain language.</p></div></div>
        <div class="ab-value-card"><div class="ab-value-icon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 19l7-7 3 3-7 7-3-3z"/><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/></svg></div><div><h3>Craft</h3><p>We care about the detail in the design, the copy and the implementation.</p></div></div>
        <div class="ab-value-card"><div class="ab-value-icon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg></div><div><h3>Honesty</h3><p>We report what worked and what did not. We do not publish numbers we cannot support.</p></div></div>
      </div>
    </section>

    <section class="ab-cta" data-reveal>
      <div><h2>Ready to grow your brand?</h2><p>Let's build something remarkable together.</p></div>
      <a class="about-btn" href="/#contact">Start Your Project &rarr;</a>
    </section>
  </div>
</main>
${layout.footer()}
${layout.consent()}
${layout.scripts()}`;
  return [{ path, out: "about/index.html", indexable: true, title: "About", html }];
};
