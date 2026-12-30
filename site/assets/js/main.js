// DIGIVOXEL - site behaviour. Effects are loaded only on pages that use them.
import { initCursor } from "./cursor.js";
import { initMeasurement } from "./measurement.js";
import { initAboutTimeline } from "./about-timeline.js";

window.__dvMainLoaded = true;
initCursor();
const measurement = initMeasurement();
initAboutTimeline();

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const phone = matchMedia("(max-width: 809.98px)").matches;

/* ---------------- Header: fixed and always visible once the hero is passed.
   Inside the home hero it stays hidden on desktop, where the hero has its own
   vertical navigation. Below 1200px the hero has no vertical menu, so the fixed
   header remains the only navigation and must stay available. ---------------- */
const header = $("[data-header]");
const menu = $("[data-menu]");
const menuOpenButton = $("[data-menu-open]");
let menuOpen = false;

if (header) {
  const hero = header.hasAttribute("data-hide-on-hero") ? $("#hero") : null;
  let ticking = false;
  let headerHeight = header.offsetHeight;
  let heroBottom = 0;
  let themedSections = [];
  let lastScrollY = scrollY;
  let scrollDirection = 0;
  const themedElements = $$("main [data-nav-theme]");
  const themeObserver = new ResizeObserver(() => { measureSections(); updateTheme(); });
  themedElements.forEach((el) => themeObserver.observe(el));

  const measureSections = () => {
    themedSections = themedElements.map((el) => {
      const rect = el.getBoundingClientRect();
      return { top: rect.top + scrollY, bottom: rect.bottom + scrollY, theme: el.getAttribute("data-nav-theme") };
    });
  };

  // Layout is measured only on init, resize, load and section size changes - never inside the scroll frame.
  const measureHeader = () => {
    headerHeight = header.offsetHeight;
    heroBottom = hero ? hero.getBoundingClientRect().bottom + scrollY : 0;
    measureSections();
  };

  // Resolve the section under the header's centre line and update only on change.
  const updateTheme = () => {
    if (!themedSections.length) return;
    const y = scrollY + headerHeight / 2;
    let theme = "dark";
    for (const section of themedSections) {
      if (y >= section.top && y < section.bottom) { theme = section.theme; break; }
    }
    if (header.getAttribute("data-nav-theme") !== theme) header.setAttribute("data-nav-theme", theme);
  };

  const updateHeader = () => {
    ticking = false;
    const focused = header.contains(document.activeElement);
    if (menuOpen) {
      header.classList.remove("is-hidden");
      updateTheme();
      return;
    }
    let hidden;
    let solid = false;
    if (hero) {
      // Landing page: preserve the approved hero-boundary behaviour.
      const heroOwnsNav = innerWidth >= 1200;
      hidden = heroOwnsNav && heroBottom - scrollY > headerHeight;
    } else {
      // Internal pages: thresholded direction-aware header.
      const y = scrollY;
      const delta = y - lastScrollY;
      if (Math.abs(delta) > 8) {
        scrollDirection = delta > 0 ? 1 : -1;
        lastScrollY = y;
      }
      if (y <= 4) scrollDirection = 0;
      const jump = Math.abs(delta) > innerHeight * 2.5;
      hidden = !focused && !jump && y > 4 && scrollDirection === 1;
      solid = !hidden && y > 4 && (scrollDirection === -1 || focused);
    }
    header.classList.toggle("is-hidden", hidden);
    header.classList.toggle("is-solid", solid);
    header.toggleAttribute("inert", hidden);
    if (hidden) header.setAttribute("aria-hidden", "true");
    else header.removeAttribute("aria-hidden");
    updateTheme();
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(updateHeader); } }, { passive: true });
  addEventListener("resize", () => { measureHeader(); updateHeader(); });
  addEventListener("load", () => { measureHeader(); updateHeader(); });
  measureHeader();
  updateHeader();
}

/* ---------------- Mobile menu (focus-safe overlay) ---------------- */
if (menu && menuOpenButton) {
  const lastFocus = { el: null };
  const menuItems = () => $$('a[href], button:not([disabled])', menu).filter((el) => el.offsetParent !== null);
  const onMenuKeydown = (event) => {
    if (event.key === "Escape") { event.preventDefault(); setMenu(false); return; }
    if (event.key !== "Tab") return;
    const items = menuItems();
    if (!items.length) return;
    const first = items[0], last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  };
  const setMenu = (open) => {
    if (menuOpen === open) return;
    menuOpen = open;
    menu.classList.toggle("is-open", open);
    menu.setAttribute("aria-hidden", String(!open));
    menuOpenButton.setAttribute("aria-expanded", String(open));
    document.documentElement.classList.toggle("menu-open", open);
    if (open) {
      lastFocus.el = document.activeElement;
      menu.removeAttribute("inert");
      document.addEventListener("keydown", onMenuKeydown);
      menuItems()[0]?.focus();
    } else {
      menu.setAttribute("inert", "");
      document.removeEventListener("keydown", onMenuKeydown);
      if (lastFocus.el && typeof lastFocus.el.focus === "function") lastFocus.el.focus();
    }
  };
  $$("[data-menu-open]").forEach((b) => b.addEventListener("click", () => setMenu(true)));
  $$("[data-menu-close], [data-menu-link]", menu).forEach((b) => b.addEventListener("click", () => setMenu(false)));
  addEventListener("resize", () => { if (innerWidth > 1199 && menuOpen) setMenu(false); });
}

/* ---------------- Reveal on scroll (content stays visible without JS) ---------------- */
const revealEls = $$("[data-reveal], .split-line");
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) if (entry.isIntersecting) { entry.target.classList.add("is-in"); io.unobserve(entry.target); }
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
  revealEls.forEach((el) => io.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add("is-in"));
}
requestAnimationFrame(() => $$(".hero [data-reveal], .case-hero [data-reveal], .page-top > .container > [data-reveal]").forEach((el) => el.classList.add("is-in")));

/* ---------------- Scrambling digit labels (decorative) ---------------- */
function scramble(el) {
  const text = el.textContent.trim();
  const chars = "0123456789";
  const DURATION = 2000, FPS = 50, REPEAT_AFTER = 1000;
  let timer = 0;
  const run = () => {
    const start = performance.now();
    clearInterval(timer);
    timer = setInterval(() => {
      const t = Math.min(1, (performance.now() - start) / DURATION);
      const revealed = Math.floor((1 - (1 - t) ** 3) * text.length);
      el.textContent = text.split("").map((c, i) => (i < revealed || c === " " ? c : chars[(Math.random() * 10) | 0])).join("");
      if (t >= 1) { clearInterval(timer); el.textContent = text; setTimeout(() => visible && run(), REPEAT_AFTER + 4000 * Math.random()); }
    }, 1000 / FPS);
  };
  let visible = false;
  new IntersectionObserver(([entry]) => { const was = visible; visible = entry.isIntersecting; if (visible && !was) run(); }).observe(el);
}
if (!reduced) $$("[data-scramble]").forEach(scramble);

/* ---------------- Local clock (no network) ---------------- */
$$("[data-clock]").forEach((el) => {
  const fmt = new Intl.DateTimeFormat("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true, timeZone: el.dataset.tz || "Asia/Kolkata", timeZoneName: "short" });
  const tick = () => { el.textContent = fmt.format(new Date()).toUpperCase(); };
  // The clock only shows hours and minutes: update once, then at each minute boundary.
  const schedule = () => { tick(); setTimeout(schedule, 60000 - (Date.now() % 60000)); };
  schedule();
});


/* ---------------- Magnetic primary CTA (pointer devices only) ---------------- */
const magnetic = $("[data-magnetic]");
if (magnetic && matchMedia("(hover: hover) and (pointer: fine)").matches && !reduced) {
  const surface = magnetic.querySelector(".hero-cta-surface");
  const limitX = 6, limitY = 4;
  let targetX = 0, targetY = 0, currentX = 0, currentY = 0, raf = 0;
  const render = () => {
    raf = 0;
    currentX += (targetX - currentX) * 0.18;
    currentY += (targetY - currentY) * 0.18;
    surface.style.setProperty("--mx", `${currentX.toFixed(2)}px`);
    surface.style.setProperty("--my", `${currentY.toFixed(2)}px`);
    if (Math.abs(targetX - currentX) > 0.05 || Math.abs(targetY - currentY) > 0.05) raf = requestAnimationFrame(render);
  };
  const schedule = () => { if (!raf) raf = requestAnimationFrame(render); };
  magnetic.addEventListener("pointermove", (event) => {
    const rect = magnetic.getBoundingClientRect();
    const dx = (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const dy = (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
    targetX = Math.max(-limitX, Math.min(limitX, dx * limitX));
    targetY = Math.max(-limitY, Math.min(limitY, dy * limitY));
    schedule();
  }, { passive: true });
  magnetic.addEventListener("pointerleave", () => { targetX = 0; targetY = 0; schedule(); });
}

/* ---------------- Cases slider (home) ---------------- */
const slider = $("[data-cases-slider]");
if (slider) {
  const data = JSON.parse($("[data-cases-json]", slider).textContent);
  const slides = $$(".slide", slider);
  const content = $(".case-card .content", slider);
  let i = 0, timer = 0, inView = true;
  new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; }).observe(slider);
  const show = (n) => {
    i = (n + data.length) % data.length;
    slides.forEach((s, k) => { s.classList.toggle("is-active", k === i); s.setAttribute("aria-hidden", String(k !== i)); });
    content.classList.add("is-swapping");
    setTimeout(() => {
      const c = data[i];
      $("[data-case-type]", slider).textContent = c.type;
      $("[data-case-name]", slider).textContent = c.name;
      $("[data-case-short]", slider).textContent = c.short;
      const metrics = $("[data-case-metrics]", slider);
      metrics.replaceChildren(...c.metrics.map((m) => { const span = document.createElement("span"); span.textContent = m; return span; }));
      content.href = `/cases/${c.slug}/`;
      content.classList.remove("is-swapping");
    }, 350);
  };
  const restart = () => {
    clearInterval(timer);
    if (!reduced) timer = setInterval(() => { if (inView && !document.hidden && !paused) show(i + 1); }, 6000);
  };
  let paused = false;
  slider.addEventListener("mouseenter", () => { paused = true; });
  slider.addEventListener("mouseleave", () => { paused = false; });
  slider.addEventListener("focusin", () => { paused = true; });
  slider.addEventListener("focusout", () => { paused = false; });
  $("[data-case-prev]", slider).addEventListener("click", () => { show(i - 1); restart(); });
  $("[data-case-next]", slider).addEventListener("click", () => { show(i + 1); restart(); });
  restart();
}

/* ---------------- "goal" letters: playful bounce loop ---------------- */
const goal = $("[data-goal] .goal");
if (goal && !reduced) {
  const letters = $$("span", goal);
  const frames = [{ transform: "translateY(0) rotate(0)" }, { transform: "translateY(-0.35em) rotate(-8deg)", offset: 0.25 }, { transform: "translateY(0.04em) rotate(3deg)", offset: 0.5 }, { transform: "translateY(0) rotate(0)" }];
  const start = () => letters.forEach((l, k) => l.animate(frames, { duration: 1400, delay: k * 140, iterations: Infinity, easing: "cubic-bezier(.34,1.56,.64,1)" }));
  new IntersectionObserver(([entry], obs) => { if (entry.isIntersecting) { start(); obs.disconnect(); } }).observe(goal);
}

/* ---------------- Contact form ---------------- */
const form = $("[data-contact-form]");
if (form) {
  // Service CTAs link to /?service=<slug>#contact - preselect it when the option exists.
  const requestedService = new URLSearchParams(location.search).get("service");
  const serviceField = form.querySelector("#f-service");
  if (requestedService && serviceField && [...serviceField.options].some((o) => o.value === requestedService)) serviceField.value = requestedService;
  if (serviceField) {
    const wrap = serviceField.closest(".field--service");
    if (wrap) {
      serviceField.classList.add("dv-native-select-hidden");
      serviceField.tabIndex = -1;
      const custom = document.createElement("div");
      custom.className = "dv-select";
      const trigger = document.createElement("button");
      trigger.type = "button";
      trigger.className = "dv-select-trigger";
      trigger.setAttribute("aria-haspopup", "listbox");
      trigger.setAttribute("aria-expanded", "false");
      const labelSpan = document.createElement("span");
      labelSpan.className = "dv-select-label";
      const chevron = document.createElement("span");
      chevron.className = "dv-select-chevron";
      chevron.setAttribute("aria-hidden", "true");
      chevron.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>`;
      trigger.append(labelSpan, chevron);

      const menu = document.createElement("div");
      menu.className = "dv-select-menu";
      menu.setAttribute("role", "listbox");

      const syncSelected = () => {
        const current = serviceField.options[serviceField.selectedIndex] || serviceField.options[0];
        labelSpan.textContent = current ? current.textContent : "What can we help with?";
        trigger.classList.toggle("is-placeholder", !serviceField.value);
        menu.querySelectorAll(".dv-select-option").forEach((optEl) => {
          const active = optEl.dataset.value === serviceField.value;
          optEl.classList.toggle("is-selected", active);
          optEl.setAttribute("aria-selected", active ? "true" : "false");
        });
      };

      [...serviceField.options].forEach((opt) => {
        const item = document.createElement("button");
        item.type = "button";
        item.className = "dv-select-option";
        item.dataset.value = opt.value;
        item.setAttribute("role", "option");
        item.innerHTML = `<span>${opt.textContent}</span><span class="dv-select-check" aria-hidden="true">✓</span>`;
        item.addEventListener("click", () => {
          serviceField.value = opt.value;
          serviceField.dispatchEvent(new Event("change", { bubbles: true }));
          syncSelected();
          closeMenu();
          trigger.focus();
        });
        menu.appendChild(item);
      });

      const openMenu = () => {
        custom.classList.add("is-open");
        wrap.classList.add("is-dropdown-open");
        trigger.setAttribute("aria-expanded", "true");
      };
      const closeMenu = () => {
        custom.classList.remove("is-open");
        wrap.classList.remove("is-dropdown-open");
        trigger.setAttribute("aria-expanded", "false");
      };

      trigger.addEventListener("click", () => {
        if (custom.classList.contains("is-open")) closeMenu();
        else openMenu();
      });
      trigger.addEventListener("keydown", (e) => {
        if (e.key === "Escape") closeMenu();
        else if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openMenu();
          const firstOpt = menu.querySelector(".dv-select-option");
          if (firstOpt) firstOpt.focus();
        }
      });
      menu.addEventListener("keydown", (e) => {
        const opts = [...menu.querySelectorAll(".dv-select-option")];
        const idx = opts.indexOf(document.activeElement);
        if (e.key === "Escape") { closeMenu(); trigger.focus(); }
        else if (e.key === "ArrowDown") { e.preventDefault(); opts[(idx + 1) % opts.length]?.focus(); }
        else if (e.key === "ArrowUp") { e.preventDefault(); opts[(idx - 1 + opts.length) % opts.length]?.focus(); }
      });
      menu.addEventListener("wheel", (e) => {
        e.stopPropagation();
      }, { passive: true });
      document.addEventListener("click", (e) => {
        if (!custom.contains(e.target)) closeMenu();
      });
      form.addEventListener("reset", () => setTimeout(syncSelected, 0));

      custom.append(trigger, menu);
      serviceField.insertAdjacentElement("afterend", custom);
      syncSelected();
    }
  }
  form.noValidate = true; // JS provides richer errors; without JS the browser validates natively
  const status = $("[data-form-status]", form);
  const submit = form.querySelector('button[type="submit"]');
  const fields = ["name", "email", "phone", "link", "service", "message"];
  const setError = (name, message) => {
    const input = form.elements[name];
    const err = $(`[data-error-for="${name}"]`, form);
    if (err) err.textContent = message;
    if (input && input.setAttribute) input.setAttribute("aria-invalid", message ? "true" : "false");
  };
  const clearErrors = () => fields.forEach((name) => setError(name, ""));
  const nameField = form.elements.name;
  const phoneField = form.elements.phone;
  const msgField = form.elements.message;
  if (nameField) {
    nameField.addEventListener("input", () => {
      const cleaned = nameField.value.replace(/[^A-Za-z\s]/g, "");
      if (cleaned !== nameField.value) nameField.value = cleaned;
    });
  }
  if (phoneField) {
    phoneField.addEventListener("input", () => {
      const cleaned = phoneField.value.replace(/\D+/g, "");
      if (cleaned !== phoneField.value) phoneField.value = cleaned;
    });
  }
  if (msgField) {
    const autoSizeMsg = () => {
      msgField.style.height = "auto";
      msgField.style.height = `${Math.max(44, msgField.scrollHeight)}px`;
    };
    msgField.addEventListener("input", autoSizeMsg);
  }
  const validate = () => {
    const data = new FormData(form);
    const errors = {};
    const nameVal = String(data.get("name") || "").trim();
    if (!nameVal) errors.name = "Please enter your name.";
    else if (!/^[A-Za-z\s]+$/.test(nameVal)) errors.name = "Name must contain letters only.";
    const email = String(data.get("email") || "").trim();
    if (!email) errors.email = "Please enter your email address.";
    else if (!/^[^@\s<>]+@[^@\s<>]+\.[^@\s<>]+$/.test(email)) errors.email = "Please enter a valid email address.";
    const phone = String(data.get("phone") || "").trim();
    if (phone && !/^\d{7,15}$/.test(phone)) errors.phone = "Phone number must contain numbers only (7-15 digits).";
    const msgVal = String(data.get("message") || "").trim();
    if (!msgVal) errors.message = "Please tell us about your project.";
    else if (msgVal.length > 1000) errors.message = "Message must be 1000 characters or fewer.";
    const link = String(data.get("link") || "").trim();
    if (link && !/^https?:\/\/\S+$/i.test(link)) errors.link = "Use a full https:// link, or leave this empty.";
    return errors;
  };
  let started = false;
  form.addEventListener("input", () => { if (!started) { started = true; measurement.formStart(); } }, { once: false });
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (submit && submit.disabled) return;
    clearErrors();
    const errors = validate();
    if (Object.keys(errors).length) {
      Object.entries(errors).forEach(([name, message]) => setError(name, message));
      status.className = "status err";
      status.textContent = "Please check the highlighted fields.";
      const first = form.elements[Object.keys(errors)[0]];
      if (first && first.focus) first.focus();
      measurement.formError("validation");
      return;
    }
    if (submit) { submit.disabled = true; submit.setAttribute("aria-busy", "true"); }
    status.className = "status";
    status.textContent = "Sending…";
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    try {
      const response = await fetch(form.action, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" }, signal: controller.signal });
      const json = await response.json().catch(() => ({}));
      if (json && json.ignored) { status.className = "status err"; status.textContent = "This submission could not be accepted. Please email us directly."; return; }
      const accepted = response.ok && json && json.success === true && typeof json.lead_reference === "string" && json.lead_reference.trim() !== "";
      if (!accepted) {
        if (Array.isArray(json.fields)) {
          const messages = {
            name: "Please check your name.", email: "Please check your email address.", phone: "Please check your phone number.",
            link: "Please check the link.", service: "Please choose a listed service.", message: "Please check your message.",
          };
          json.fields.forEach((name) => { if (messages[name]) setError(name, messages[name]); });
        }
        const reason = response.status >= 500 || response.status === 429 ? "network_or_server" : "rejected";
        const message = typeof json.message === "string" ? json.message : "We could not send your message.";
        throw Object.assign(new Error(message), { reason, status: response.status });
      }
      // A duplicate (HTTP 200) is already persisted: show the original reference but never count it twice.
      if (json.duplicate !== true) {
        try { measurement.leadAccepted(json.lead_reference); } catch { /* analytics must not change the UI */ }
      }
      form.reset();
      started = false;
      status.className = "status ok";
      status.textContent = "";
      const card = document.createElement("div");
      card.className = "contact-success-card";
      card.innerHTML = '<span class="contact-success-icon" aria-hidden="true"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="24"/><path d="M15 27l7 7 15-16"/></svg></span>';
      const heading = document.createElement("strong");
      heading.textContent = "You’re all set.";
      const copy = document.createElement("p");
      copy.textContent = "Your enquiry has been received. Our team will get in touch with you shortly.";
      const reference = document.createElement("span");
      reference.className = "contact-success-ref";
      reference.textContent = `Reference: ${json.lead_reference}`;
      card.append(heading, copy, reference);
      status.append(card);
      setTimeout(() => {
        const rect = card.getBoundingClientRect();
        if (rect.top < 0 || rect.bottom > innerHeight) {
          card.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
        }
      }, 60);
    } catch (error) {
      const reason = error && error.reason ? error.reason : "network_or_server";
      const code = error && error.status;
      status.className = "status err";
      status.textContent = error && error.name === "AbortError"
        ? "We couldn’t confirm your submission. Please try again."
        : code === 429
          ? "Too many messages. Please try again later, or email us directly."
          : code >= 500
            ? "We couldn’t submit your enquiry. Your details have been preserved. Please try again."
            : code === 400 || code === 422
              ? "Please check the highlighted fields and try again."
              : "We couldn’t submit your enquiry. Your details have been preserved. Please try again.";
      try { measurement.formError(reason); } catch { /* analytics must not mask the result */ }
    } finally {
      clearTimeout(timer);
      if (submit) { submit.disabled = false; submit.removeAttribute("aria-busy"); }
    }
  });
}

/* ---------------- Effects (loaded lazily, with static fallbacks) ---------------- */
const lazy = (sel, loader) => {
  const els = $$(sel);
  if (!els.length) return;
  const obs = new IntersectionObserver((entries) => {
    for (const entry of entries) if (entry.isIntersecting) { obs.unobserve(entry.target); loader(entry.target); }
  }, { rootMargin: "600px 0px" });
  els.forEach((el) => obs.observe(el));
};

// Scroll-driven showpieces stay static in the markup and become animated only
// after their effect initialises. Reduced-motion users keep the readable static
// layout; animation is transform/opacity only and pauses off screen.
if (!reduced) {
  lazy("[data-cylinder]", (el) => { el.closest("section").classList.remove("is-static"); import("./effects/scroll-3d.js").then((m) => m.initCylinder(el)); });
  lazy("[data-stack]", (el) => { el.classList.remove("is-static"); import("./effects/scroll-3d.js").then((m) => m.initStack(el)); });
  lazy(".testimonials", (section) => { section.classList.remove("is-static"); import("./effects/scroll-3d.js").then((m) => m.initTunnel(section.querySelector("[data-tunnel]"))); });}

lazy("[data-hero-warp]", (el) => import("./effects/hero-warp.js").then((m) => m.initHeroWarp(el)));
lazy("[data-blob]", (el) => import("./effects/blob.js").then((m) => m.initBlob(el, { animate: !reduced })));
lazy("[data-flipbook]", (el) => { el.classList.remove("is-static"); import("./effects/drag-3d.js").then((m) => m.initFlipbook(el)); });
lazy("[data-vgal]", (el) => { el.closest("section").classList.remove("is-static"); import("./effects/drag-3d.js").then((m) => m.initVideoGallery(el)); });

if (!reduced) {
  lazy("[data-curved-menu]", (el) => { el.classList.remove("is-static"); import("./effects/drag-3d.js").then((m) => m.initCurvedMenu(el)); });
}

/* Play videos only while they are on screen. Ambient artwork stays paused
   when the visitor asks for reduced motion. */
const vio = new IntersectionObserver((entries) => entries.forEach((entry) => {
  const video = entry.target;
  const ambient = video.hasAttribute("data-ambient-video");
  if (entry.isIntersecting && !(reduced && ambient)) video.play().catch(() => {});
  else video.pause();
}));
$$("video").forEach((video) => vio.observe(video));
if (reduced) $$("[data-ambient-video]").forEach((video) => { video.autoplay = false; video.pause(); });

/* ---------------- Hash anchor scroll stabilizer ----------------
   Tall sticky sections (.services-band, [data-stack], .testimonials) start with
   .is-static and expand when IntersectionObserver removes .is-static. Jumping
   directly to #contact (e.g. from "Book a Discovery Call" or "/#contact") can
   land mid-page on "Our Clients" if those sections expand after the jump.
   Removing .is-static before scrolling and re-aligning after load fixes this. */
function prepareScrollSections() {
  if (reduced) return;
  $$(".services.is-static, [data-stack].is-static, .flipbook.is-static, .gen-videos.is-static, .testimonials.is-static").forEach((el) => {
    el.classList.remove("is-static");
  });
}

function scrollToHash(hash, behavior = "smooth") {
  if (!hash || hash === "#") return;
  let target = null;
  try { target = document.getElementById(hash.slice(1)); } catch { return; }
  if (!target) return;
  prepareScrollSections();
  void document.body.offsetHeight;
  const top = target.getBoundingClientRect().top + scrollY;
  window.scrollTo({ top, behavior });
  if (behavior === "auto") {
    requestAnimationFrame(() => {
      const nextTop = target.getBoundingClientRect().top + scrollY;
      if (Math.abs(nextTop - scrollY) > 4) window.scrollTo({ top: nextTop, behavior: "auto" });
    });
  }
}

document.addEventListener("click", (event) => {
  const link = event.target.closest("a[href]");
  if (!link) return;
  const raw = link.getAttribute("href") || "";
  let hash = "";
  if (raw.startsWith("#") && raw.length > 1) hash = raw;
  else if (raw.startsWith("/#") && location.pathname === "/") hash = raw.slice(1);
  if (!hash) return;
  const target = document.getElementById(hash.slice(1));
  if (!target) return;
  event.preventDefault();
  history.replaceState(null, "", hash);
  scrollToHash(hash, reduced ? "auto" : "smooth");
});

if (location.hash && location.hash.length > 1) {
  scrollToHash(location.hash, "auto");
  addEventListener("load", () => scrollToHash(location.hash, "auto"), { once: true });
}
addEventListener("hashchange", () => {
  if (location.hash && location.hash.length > 1) scrollToHash(location.hash, reduced ? "auto" : "smooth");
});
