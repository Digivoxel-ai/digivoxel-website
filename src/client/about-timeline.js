// About process timeline: one passive, rAF-throttled scroll pass.
// Progress is derived from cached marker geometry, not hardcoded pixels.
export function initAboutTimeline() {
  const section = document.querySelector("[data-about-journey]");
  const stepsHost = section && section.querySelector("[data-about-steps]");
  const fill = section && section.querySelector("[data-about-track]");
  const steps = stepsHost ? [...stepsHost.querySelectorAll("[data-about-step]")] : [];
  const markers = steps.map((step) => step.querySelector(".about-step-marker"));
  if (!section || !stepsHost || !fill || !steps.length || markers.some((m) => !m)) return;
  if (section.dataset.timelineReady === "1") return;
  section.dataset.timelineReady = "1";

  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let trackTop = 0;
  let trackBottom = 0;
  let markerY = [];
  let ticking = false;

  const update = () => {
    ticking = false;
    if (reduced) return;
    const scan = scrollY + innerHeight * 0.6;
    const progress = Math.min(1, Math.max(0, (scan - trackTop) / Math.max(1, trackBottom - trackTop)));
    section.style.setProperty("--about-progress", progress.toFixed(4));
    steps.forEach((step, i) => step.classList.toggle("is-active", markerY[i] <= scan + 0.5));
  };

  const measure = () => {
    const first = markers[0].getBoundingClientRect();
    const last = markers[markers.length - 1].getBoundingClientRect();
    trackTop = first.top + scrollY + first.height / 2;
    trackBottom = last.top + scrollY + last.height / 2;
    markerY = markers.map((marker) => {
      const rect = marker.getBoundingClientRect();
      return rect.top + scrollY + rect.height / 2;
    });
    update();
  };

  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  };

  if (reduced) {
    section.style.setProperty("--about-progress", "1");
    steps.forEach((step) => step.classList.add("is-active"));
    return;
  }
  section.style.setProperty("--about-progress", "0");
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", measure);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  measure();
}
