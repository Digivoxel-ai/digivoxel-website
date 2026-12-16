// Home page. Preserves the original hero, effects and editorial sections while
// removing the hero case teaser, the duplicate Process block and unverified
// statistics.
const { escapeHtml: e } = require("../lib/html");
const { img } = require("../lib/media");
const { tech, techSm, vlines, smallHeading, splitLines } = require("../components/decor");
const contact = require("../components/contact");

const STACK = ["Clarity in Positioning", "Performance Marketing", "Media Planning", "Growth Systems", "Content Marketing", "Analytics & Reporting"];
const SERVICES = ["Brand Strategy", "Visual Identity", "Digital Marketing", "Performance Ads", "Social Media", "SEO & Growth", "Media Planning"];
const STATS = [
  ["50+", "Brands", "Worked with 50+ brands across multiple industries: Brand • Ecommerce • Service • Local Businesses."],
  ["220+", "Successful Projects", "Brand strategy, visual identity, digital campaigns, and media planning — crafted to grow your market share."],
  ["500M+", "Impressions Delivered", "Every campaign is built from scratch, obsessed with data, and executed with precision until the numbers actually move."],
  ["10+", "Years of Experience", "Building brands across India since 2019."],
];

const STEPS = [
  ["Discover", "01", "We go deep into your brand, market, audience and competitors to find what actually matters."],
  ["Strategize", "02", "We build a roadmap - channels, budget, messaging and milestones - before money is spent."],
  ["Execute", "03", "Designers, strategists and media specialists launch the work with close attention to detail."],
  ["Optimize", "04", "We track the metrics, stop what does not work, improve what does, and report transparently."],
];
const STEP_IMG = { "01": 1, "02": 2, "03": 3, "04": 4 };

module.exports = function home(ctx) {
  const { layout, business, services, cases, sameAs, abs } = ctx;
  const ORIGIN = layout.ORIGIN;
  const faq = [
    ["a", "What services do you offer?", `We work across ${services.map((s) => s.name).join(", ")}. The right mix depends on your goal - we agree it in a written proposal.`, 1, ["01", "BRAND"]],
    ["b", "How do you work?", "A four-step process: Discover, Strategize, Execute, Optimize. Each stage has a clear output so you know what is happening and why.", 2, ["02", "PROCESS"]],
    ["c", "Who do you work with?", "We work with businesses that want a clearer brand and more effective digital marketing, from local companies to growing brands.", 1, []],
    ["d", "Where are you based?", "Our team works in India (IST). Hyderabad is our primary market, and we work with clients across India.", 3, ["IN", "HYD"]],
    ["e", "How do you report results?", "We agree the metrics that matter before work starts, then report what the data shows - including what did not work.", 4, []],
  ];

  const organization = {
    "@type": "Organization",
    "@id": `${ORIGIN}/#organization`,
    name: business.legalName,
    alternateName: business.tradeName,
    url: `${ORIGIN}/`,
    logo: { "@type": "ImageObject", url: abs("/assets/img/brand/digivoxel-logo.png") },
    email: business.email,
    telephone: business.phoneE164,
    areaServed: [
      { "@type": "City", name: "Hyderabad", containedInPlace: { "@type": "AdministrativeArea", name: "Telangana" } },
      { "@type": "Country", name: "India" },
    ],
    ...(sameAs.length ? { sameAs } : {}),
  };
  const website = {
    "@type": "WebSite",
    "@id": `${ORIGIN}/#website`,
    url: `${ORIGIN}/`,
    name: business.tradeName,
    publisher: { "@id": `${ORIGIN}/#organization` },
    inLanguage: "en",
  };

  const html = `${layout.head({
    title: "Digital Marketing Agency in Hyderabad | DigiVoxel",
    description: "DigiVoxel is a digital marketing agency in Hyderabad offering brand strategy, SEO, performance marketing, social media and media planning. Talk to our team.",
    path: "/",
    schema: [{ "@context": "https://schema.org", "@graph": [organization, website] }],
  })}
<body class="home">
${layout.sprite}
${layout.header({ hiddenOnHero: true, current: "/" })}
<main id="main">

<!-- ============ HERO ============ -->
<section class="hero" id="hero">
  <div class="hero-canvas" data-hero-warp data-src="/assets/img/hero.webp" data-src-small="/assets/img/hero-sm.webp" data-fallback="/assets/img/hero.jpg"></div>
  ${vlines([["02145", "IUWEW652"], ["984654564", "WUIY12381273"], ["MBDS945654"], ["NMNSD651654564689"]])}
  <div class="container">
    <div class="hero-top">
      <div class="hero-copy">
        <h1 class="hero-kicker">CREATIVE &amp; DIGITAL MARKETING AGENCY IN HYDERABAD</h1>
        <p class="hero-display">
          <span class="hero-line"><span>Make your</span></span>
          <span class="hero-line"><span>brand grow.</span></span>
        </p>
        <p class="hero-support">Brand strategy, digital marketing, design and media planning for businesses ready to scale.</p>
        <a class="hero-cta" href="#contact" data-track="cta" data-action="enquiry" data-placement="hero" style="background:linear-gradient(135deg, #ff2e63 0%, #e11d74 100%); border:1.5px solid rgba(255,140,185,0.75); box-shadow:0 0 24px rgba(255,46,126,0.72), 0 0 42px rgba(236,72,153,0.38);">
          <span class="hero-cta-surface">
            <span class="hero-cta-label">Book a Discovery Call</span>
            <span class="hero-cta-arrow" aria-hidden="true"><svg viewBox="0 0 18 12"><path d="M1 6h15M11 1l5 5-5 5"/></svg></span>
          </span>
        </a>
      </div>
      <nav class="hero-links" aria-label="Sections">
        ${layout.HERO_NAV.map(([label, href]) => `<a href="${e(href)}">${e(label)}</a>`).join("\n        ")}
      </nav>
    </div>
    <div class="hero-bottom">
      <div class="hero-wordmark">
        <picture aria-label="DIGIVOXEL">
          <source type="image/webp" srcset="/assets/img/brand/digivoxel-wordmark.webp">
          <img src="/assets/img/brand/digivoxel-wordmark.png" width="1400" height="255" alt="DIGIVOXEL" loading="eager" decoding="async">
        </picture>
      </div>
    </div>
    <a class="scroll-down" href="#welcome" aria-label="Scroll down to the next section">
      <span class="label">Scroll Down</span>
      <span class="ring" aria-hidden="true"><svg viewBox="0 0 34 34"><use href="#i-down"/></svg></span>
    </a>
  </div>
</section>

<!-- ============ WELCOME ============ -->
<section class="welcome" id="welcome">
  ${vlines([["848WE4ER", "OI23U54"], [], ["21321531AWEEWR"], []])}
  <div class="container">
    <div class="content">
      <h2 class="h-xl" data-reveal>${splitLines(["We don’t do", 'generic<span class="dot">.</span>'])}</h2>
      <div class="lead" data-reveal style="--d:.1s">${techSm("tech-lines sm flash")}<p class="h-sm">Brand strategy, visual identity, digital campaigns &amp; media planning - built around your business, not a template.</p></div>
      <div class="bottom" data-reveal style="--d:.2s">
        <div class="thumb">
          <span class="micro a" data-scramble aria-hidden="true">89456</span>
          ${img({ src: "/assets/img/welcome-head.png", alt: "", loading: "lazy" })}
          <span class="micro b" data-scramble aria-hidden="true">21334</span>
        </div>
        <p class="text-soft">Every brand we work with in Hyderabad and beyond gets a strategy built from the business reality, measured against agreed goals, and adjusted until it does its job.</p>
      </div>
    </div>
    <div class="blob-wrap" data-reveal="scale">
      <div class="square-dots" aria-hidden="true"><b></b><b></b><b></b><b></b></div>
      <canvas data-blob data-texture="/assets/img/blob-texture.jpg" aria-label="Interactive 3D DigiVoxel shape" role="img"></canvas>
    </div>
  </div>
</section>

<!-- ============ HOW IT WORKS (Our Process introduction) ============ -->
<section class="how" id="how-it-works">
  <div class="container">
    <div class="media" data-reveal="scale">
      <img src="/assets/img/how-it-works.jpg" width="504" height="504" alt="">
      <video src="/assets/video/how-it-works.mp4" poster="/assets/img/how-it-works.jpg" muted loop playsinline autoplay preload="metadata" data-ambient-video></video>
      <div class="pattern"></div>
      <div class="square-dots"><b></b><b></b><b></b><b></b></div>
    </div>
    <div class="copy">
      <h2 class="h-xl" data-reveal>Our Process<span class="dot-black" style="color:#fff">.</span></h2>
      <div class="flow" data-reveal style="--d:.1s">Discover <span class="arr">→</span> Strategize <span class="arr">→</span> Execute <span class="arr">→</span> <span class="ship">Optimize</span>.</div>
      <p data-reveal style="--d:.15s">A disciplined four-step framework.</p>
      <p data-reveal style="--d:.2s">It eliminates guesswork and delivers predictable growth.</p>
    </div>
  </div>
</section>

<!-- ============ SERVICES (original component) ============ -->
<section class="services is-static" id="services" data-nav-theme="light">
  <a class="sticky" href="#contact" data-cursor="pricing" aria-label="Services — request pricing">
    <h2 class="h-xl" data-reveal>Services<span class="dot-black">.</span></h2>
    <div class="cylinder" data-cylinder>
      <div class="cylinder-inner">
        ${SERVICES.map((s) => `<span>${e(s)}</span>`).join("\n        ")}
      </div>
    </div>
  </a>
</section>

<!-- ============ STACK ============ -->
<section class="stack is-static" id="stack" data-stack>
  <div class="sticky">
    <div class="bg" aria-hidden="true"></div>
    ${smallHeading("What Drives Growth")}
    <div class="stack-words">
      ${STACK.map((s) => `<span>${e(s)}</span>`).join("\n      ")}
    </div>
  </div>
</section>

<!-- ============ GENERATIONS: IMAGES ============ -->
<section class="gen-images" id="gen-images">
  <div class="container">
    <div class="gen-head">
      <h2 class="h-xl" data-reveal>${splitLines(["Creative that", 'moves people<span class="dot">.</span>'])}</h2>
      ${smallHeading("Images")}
    </div>
  </div>
  <div class="flipbook is-static" data-flipbook tabindex="0" role="group" aria-label="Creative image gallery. Use the left and right arrow keys to turn pages.">
    <div class="flipbook-book">
      ${Array.from({ length: 12 }, (_, i) => img({ src: `/assets/img/gen/${String(i + 1).padStart(2, "0")}.jpg`, alt: "" })).join("\n      ")}
    </div>
  </div>
  <div class="flip-tip" data-reveal><svg viewBox="0 0 25 22" aria-hidden="true"><use href="#i-drag"/></svg><span>Drag or use arrow keys for flip pages</span></div>
</section>

<!-- ============ GENERATIONS: VIDEOS ============ -->
<section class="gen-videos is-static" id="gen-videos">
  ${smallHeading("Videos")}
  <div class="vgal" data-vgal>
    <div class="vgal-items" tabindex="0" role="group" aria-label="Creative video gallery">
      ${Array.from({ length: 8 }, (_, i) => `<div class="vgal-item" data-idx="${i}" tabindex="0" role="button" aria-label="Play video ${i + 1}"><video src="/assets/video/gen-${i + 1}.mp4" poster="/assets/img/gen/${String(i + 1).padStart(2, "0")}.jpg" muted loop playsinline preload="none" aria-hidden="true" tabindex="-1"></video></div>`).join("\n      ")}
    </div>
  </div>
</section>

<!-- ============ PROCESS ============ -->
<section class="process" id="process">
  <img class="bg-lines" src="/assets/img/process/lines.svg" alt="" aria-hidden="true" loading="lazy" width="1402" height="1538">
  <div class="container">
    <div class="process-head">
      <h2 class="h-xl" data-reveal>Process<span class="dot">.</span></h2>
      <p class="h-sm" data-reveal style="--d:.1s">${tech("tech-lines flash")}No guesswork.<br>A clear path from brief to launch.</p>
    </div>
    <div class="steps">
      ${STEPS.map(([name, n, d]) => `<article class="step" data-reveal>
        <div class="img">${img({ src: `/assets/img/process/step-${STEP_IMG[n]}.png`, alt: "" })}</div>
        <h3>${e(name)}<sup>[${n}]</sup></h3>
        <p>${e(d)}</p>
      </article>`).join("\n      ")}
      <div class="step-cta" data-reveal>
        <div class="media">${img({ src: "/assets/img/process/cta.jpg", alt: "" })}<video src="/assets/video/cta.mp4" poster="/assets/img/process/cta.jpg" muted loop playsinline preload="none" aria-hidden="true" tabindex="-1"></video></div>
        <h4><span>Start your</span><span>project<span class="dot">.</span></span></h4>
        <a class="btn" href="#contact" data-track="cta" data-action="enquiry" data-placement="content">${techSm("tl a")}${techSm("tl b")}Contact now</a>
      </div>
    </div>
  </div>
</section>

<!-- ============ CASES ============ -->
<section class="cases-slider" id="cases" data-cases-slider>
  ${cases.map((c, i) => `<div class="slide${i === 0 ? " is-active" : ""}" aria-hidden="${i === 0 ? "false" : "true"}">${img({ src: `/assets/img/cases/${c.slug}/${c.cover}`, alt: c.name, loading: i === 0 ? "eager" : "lazy" })}</div>`).join("\n  ")}
  ${vlines([["02145"], [], [], []])}
  <div class="container">
    ${smallHeading("Cases")}
    <div class="case-card" data-reveal>
      <div class="row">
        <span class="badge" data-case-type>${e(cases[0].type)}</span>
        <div class="arrows">
          <button data-case-prev aria-label="Previous case"><svg viewBox="0 0 12 12" aria-hidden="true"><use href="#i-left"/></svg></button>
          <button data-case-next aria-label="Next case"><svg viewBox="0 0 12 12" aria-hidden="true"><use href="#i-right"/></svg></button>
        </div>
      </div>
      <a class="content" href="/cases/${cases[0].slug}/" data-case-link data-track="cta" data-action="work" data-placement="content">
        <h3 class="h-lg" data-case-name>${e(cases[0].name)}</h3>
        <p data-case-short>${e(cases[0].short)}</p>
        <div class="metrics" data-case-metrics>${cases[0].metrics.map((m) => `<span>${e(m)}</span>`).join("")}</div>
      </a>
    </div>
  </div>
  <script type="application/json" data-cases-json>${JSON.stringify(cases.map(({ slug, name, type, short, metrics }) => ({ slug, name, type, short, metrics }))).replace(/</g, "\\u003c")}</script>
</section>

<!-- ============ OUR CLIENTS (original component) ============ -->
<section class="testimonials is-static" id="testimonials">
  <div class="tunnel" data-tunnel>
    <div class="tunnel-world">
      ${Array.from({ length: 12 }, (_, i) => img({ src: `/assets/img/tunnel/${String(i + 1).padStart(2, "0")}.jpg`, alt: "" })).join("\n      ")}
    </div>
  </div>
  <div class="content">
    <h2 data-reveal>Our Clients<span class="dot">.</span></h2>
    <div class="t-list">
      ${STATS.map(([n, label, q]) => `<article class="t-card" data-reveal>
        <div class="who"><div><div class="name" style="font-size:32px;line-height:34px">${e(n)}</div><div class="role"><span>${e(label)}</span></div></div></div>
        <p>${e(q)}</p>
      </article>`).join("\n      ")}
    </div>
  </div>
</section>

<!-- ============ FAQ ============ -->
<section class="faq" id="faq">
  <div class="container">
    <h2 class="h-xl" data-reveal>FAQ<span class="dot">.</span></h2>
    <div class="bento">
      ${faq.map(([area, q, a, art, labels]) => `<article class="card ${area}" data-reveal>
        <div class="txt"><h3>${e(q)}</h3><p>${a}</p></div>
        ${art ? `<div class="art" aria-hidden="true">${labels[0] ? `<span class="micro" style="left:-10px;top:10px" data-scramble>${e(labels[0])}</span>` : ""}${img({ src: `/assets/img/faq/${art}.png`, alt: "" })}${labels[1] ? `<span class="micro" style="right:-10px;bottom:10px" data-scramble>${e(labels[1])}</span>` : ""}</div>` : ""}
      </article>`).join("\n      ")}
    </div>
  </div>
</section>

<!-- ============ CONTACT ============ -->
<section class="contact" id="contact">
  <div class="container">
    <div class="heading">
      <h2 class="big" data-goal>Tell us the <span class="goal"><span>g</span><span>o</span><span>a</span><span class="l">l</span></span><span class="dot">.</span></h2>
      <p class="sub" data-reveal>Let’s build something that actually works<span class="dot">.</span></p>
    </div>
    ${contact.form({ business, services })}
  </div>
</section>

</main>
${layout.footer()}
${layout.consent()}
${layout.scripts()}`;

  return [{ path: "/", out: "index.html", indexable: true, title: "Home", html }];
};
