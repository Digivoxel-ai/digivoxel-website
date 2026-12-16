// 404 page. noindex, excluded from the sitemap, but still offers navigation and
// the cookie preference control.
const { techSm } = require("../components/decor");

module.exports = function errorPage(ctx) {
  const { layout } = ctx;
  return [{
    path: "/404.html",
    out: "404.html",
    indexable: false,
    title: "Page Not Found (404) – DigiVoxel",
    html: `${layout.head({
      title: "Page Not Found (404) – DigiVoxel",
      description: "The requested page could not be found. Use the menu or return to the DigiVoxel homepage to continue.",
      path: "/404.html",
      noindex: true,
    })}
<body>
${layout.sprite}
${layout.header()}
<main id="main" class="notfound">
  <h1 class="code" data-reveal>404<span class="dot">.</span></h1>
  <p class="h-sm" data-reveal style="--d:.1s">This page drifted out of the loop.</p>
  <a class="btn" href="/" data-reveal style="--d:.2s">${techSm("tl a")}${techSm("tl b")}Back home</a>
</main>
${layout.footerMinimal()}
${layout.consent()}
${layout.scripts()}`,
  }];
};
