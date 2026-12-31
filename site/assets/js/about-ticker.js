// About V2 client ticker control (owner override: one continuous banner).
// Movement itself is pure CSS: the track holds 3 identical logo groups and
// animates translateX by exactly one group (-33.333%), which is seamless by
// construction at any viewport. This module only handles the discreet
// Pause/Play control (persistent manual pause) and disables itself under
// prefers-reduced-motion, where CSS already renders a stationary strip.
export function initAboutTicker() {
  const root = document.querySelector("[data-about2-ticker]");
  const track = root && root.querySelector("[data-about2-track]");
  const button = document.querySelector("[data-about2-pause]");
  if (!root || !track || !button) return;
  if (root.dataset.tickerReady === "1") return;
  root.dataset.tickerReady = "1";

  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) {
    button.hidden = true;
    return;
  }

  button.addEventListener("click", () => {
    const paused = track.classList.toggle("is-paused");
    button.setAttribute("aria-pressed", String(paused));
    button.textContent = paused ? "Play motion" : "Pause motion";
  });
}
