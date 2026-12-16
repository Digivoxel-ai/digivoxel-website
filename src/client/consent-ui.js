// Accessible consent banner/dialog controller. Focus is trapped only while the
// modal dialog is open, Escape closes it, and focus returns to the trigger.
export function initConsentUi({ trackingActive, replayConfigured, decision, onAccept, onReject, onSave }) {
  const banner = document.querySelector("[data-consent-banner]");
  const dialog = document.querySelector("[data-consent-dialog]");
  const panel = dialog ? dialog.querySelector(".consent-panel") : null;
  const analyticsBox = dialog ? dialog.querySelector("[data-consent-analytics]") : null;
  const replayBox = dialog ? dialog.querySelector("[data-consent-replay]") : null;
  const note = dialog ? dialog.querySelector("[data-consent-note]") : null;
  let lastFocus = null;
  let open = false;

  if (banner && decision.showBanner) banner.hidden = false;

  const setOpen = (next) => {
    if (!dialog || open === next) return;
    open = next;
    if (next) {
      lastFocus = document.activeElement;
      dialog.hidden = false;
      dialog.setAttribute("aria-hidden", "false");
      document.documentElement.classList.add("consent-open");
      if (panel) panel.focus();
      document.addEventListener("keydown", onKeydown);
    } else {
      dialog.hidden = true;
      dialog.setAttribute("aria-hidden", "true");
      document.documentElement.classList.remove("consent-open");
      document.removeEventListener("keydown", onKeydown);
      if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
    }
  };

  const focusable = () => panel
    ? [...panel.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])')].filter((el) => el.offsetParent !== null)
    : [];

  const onKeydown = (event) => {
    if (event.key === "Escape") { event.preventDefault(); setOpen(false); return; }
    if (event.key !== "Tab") return;
    const items = focusable();
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  };

  const syncToggles = () => {
    if (!analyticsBox || !replayBox) return;
    if (!analyticsBox.checked) replayBox.checked = false;
    replayBox.disabled = !trackingActive || !replayConfigured || !analyticsBox.checked;
  };

  document.querySelectorAll("[data-consent-open]").forEach((el) => el.addEventListener("click", () => setOpen(true)));
  document.querySelectorAll("[data-consent-manage]").forEach((el) => el.addEventListener("click", () => setOpen(true)));
  document.querySelectorAll("[data-consent-close]").forEach((el) => el.addEventListener("click", () => setOpen(false)));
  document.querySelectorAll("[data-consent-accept]").forEach((el) => el.addEventListener("click", () => {
    if (banner) banner.hidden = true;
    onAccept();
  }));
  document.querySelectorAll("[data-consent-reject]").forEach((el) => el.addEventListener("click", () => {
    if (banner) banner.hidden = true;
    onReject();
  }));
  document.querySelectorAll("[data-consent-save]").forEach((el) => el.addEventListener("click", () => {
    const analytics = Boolean(analyticsBox && analyticsBox.checked);
    const replay = Boolean(replayBox && replayBox.checked);
    if (banner) banner.hidden = true;
    setOpen(false);
    onSave({ analytics, replay });
  }));
  if (analyticsBox) analyticsBox.addEventListener("change", syncToggles);
  if (replayBox) replayBox.addEventListener("change", syncToggles);

  return {
    sync({ analytics = false, replay = false } = {}) {
      if (analyticsBox) analyticsBox.checked = Boolean(analytics);
      if (replayBox) replayBox.checked = Boolean(replay);
      syncToggles();
    },
    note(text) { if (note) note.textContent = text; },
    open: () => setOpen(true),
  };
}
