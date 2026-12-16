// Custom hover cursors for links, sliders and case cards.
// Add data-cursor="view" | "pricing" | "next" | "prev" | "eye" to any element.
const ARROW = `<svg viewBox="0 0 80 100" aria-hidden="true"><path d="M 35.036 0 L 0 0 L 0 100 L 35.036 100 L 80 50 Z"/></svg>`;
const EYE = `<svg viewBox="0 0 30 17" aria-hidden="true"><path d="M1 8.5C4.5 3.5 9.5 1 15 1s10.5 2.5 14 7.5C25.5 13.5 20.5 16 15 16S4.5 13.5 1 8.5Z"/><circle cx="15" cy="8.5" r="3.5"/></svg>`;
const VARIANTS = {
  view: `<span class="c-circle"><span>View<br>case</span></span>`,
  pricing: `<span class="c-circle"><span>Request<br>pricing</span></span>`,
  eye: `<span class="c-circle c-eye">${EYE}<span>View</span></span>`,
  next: `<span class="c-arrow">${ARROW}<span>Next<br>Case</span></span>`,
  prev: `<span class="c-arrow c-prev">${ARROW}<span>Prev<br>Case</span></span>`,
};

export function initCursor() {
  if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return; // touch devices keep the normal behaviour
  const el = document.createElement("div");
  el.className = "custom-cursor";
  el.setAttribute("aria-hidden", "true");
  document.body.appendChild(el);
  document.documentElement.classList.add("has-custom-cursor");

  let x = -200, y = -200, active = null;
  const place = () => { el.style.transform = `translate3d(${x}px, ${y}px, 0)`; };
  const update = (target) => {
    const t = target?.closest?.("[data-cursor]");
    const v = t?.dataset.cursor || null;
    if (v === active) return;
    active = v;
    if (v && VARIANTS[v]) {
      el.innerHTML = `<div class="c-inner">${VARIANTS[v]}</div>`;
      el.classList.remove("is-on");
      void el.offsetWidth;            // restart the pop-in animation
      el.classList.add("is-on");
    } else el.classList.remove("is-on");
  };
  addEventListener("pointermove", (e) => { x = e.clientX; y = e.clientY; place(); update(e.target); }, { passive: true });
  document.addEventListener("pointerleave", () => { active = null; el.classList.remove("is-on"); });
  // content scrolling under a still mouse
  addEventListener("scroll", () => update(document.elementFromPoint(x, y)), { passive: true });
}
