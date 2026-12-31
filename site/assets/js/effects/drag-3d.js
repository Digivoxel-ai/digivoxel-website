// Drag / auto-rotate 3D effects: flipbook, video ring, footer curved menu + video fan.
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const onScreen = (el) => { const r = el.getBoundingClientRect(); return r.bottom > -50 && r.top < innerHeight + 50; };

function runWhileVisible(el, frame) {
  let raf = 0, last = 0, vis = false;
  const tick = (now) => {
    raf = 0;
    if (!vis || document.hidden) { last = 0; return; }
    const dt = last ? Math.min((now - last) / 1000, 0.1) : 0; last = now;
    frame(dt);
    raf = requestAnimationFrame(tick);
  };
  new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis && !raf) raf = requestAnimationFrame(tick); }).observe(el);
  document.addEventListener("visibilitychange", () => { if (vis && !raf) raf = requestAnimationFrame(tick); });
}

// Generic horizontal drag tracker → onMove(dx), onEnd(velocity).
// The pointer is only captured once the user actually drags (> 5px), so plain
// clicks on links inside still work.
function dragX(el, { onStart, onMove, onEnd }) {
  let x0 = null, lastX = 0, lastT = 0, vel = 0, captured = false, id = 0;
  el.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    x0 = lastX = e.clientX; lastT = performance.now(); vel = 0; captured = false; id = e.pointerId;
    onStart?.();
  });
  el.addEventListener("pointermove", (e) => {
    if (x0 === null) return;
    if (!captured && Math.abs(e.clientX - x0) > 5) {
      captured = true;
      try { el.setPointerCapture(id); } catch {}
      el.classList.add("is-drag");
    }
    const now = performance.now();
    vel = (e.clientX - lastX) / Math.max(1, now - lastT);
    lastX = e.clientX; lastT = now;
    onMove(e.clientX - x0);
  });
  const up = () => { if (x0 === null) return; x0 = null; captured = false; el.classList.remove("is-drag"); onEnd?.(vel); };
  el.addEventListener("pointerup", up);
  el.addEventListener("pointercancel", up);
  el.addEventListener("dragstart", (e) => e.preventDefault());
}

/* ---------------- Flipbook: drag to turn pages ----------------
   Images are paired (front/back) into pages hinged on a centre spine. Dragging moves a
   target page position; the rendered position follows it with easing, then snaps. */
const BOOK_SIZES = [ // [minWidth, pageW, pageH, perspective]
  [1600, 400, 650, 1300], [1200, 350, 570, 1300], [810, 315, 512, 1300], [0, 170, 280, 786],
];
const BOOK = { follow: 0.25, snapBias: 0.5, pxPerPage: 300, initialPeek: 0.4 };

export function initFlipbook(root) {
  const srcs = [...root.querySelectorAll("img")].map((i) => i.getAttribute("src"));
  const pairs = [];
  for (let i = 0; i < srcs.length; i += 2) pairs.push([srcs[i], srcs[i + 1] ?? srcs[i]]);
  root.innerHTML = `<div class="fb-stage"><div class="fb-book">${pairs.map(([f, b]) =>
    `<figure class="fb-panel"><div class="fb-face"><img src="${f}" alt="" draggable="false"></div><div class="fb-face fb-back"><img src="${b}" alt="" draggable="false"></div></figure>`).join("")}</div></div>`;
  const stage = root.querySelector(".fb-stage");
  const panels = [...root.querySelectorAll(".fb-panel")];
  const count = panels.length;
  let pageH = 650;
  const applySize = () => {
    const [, w, h, persp] = BOOK_SIZES.find(([min]) => innerWidth >= min);
    pageH = h;
    root.style.setProperty("--w", w + "px");
    root.style.setProperty("--h", h + "px");
    root.style.setProperty("--persp", persp + "px");
  };
  applySize(); addEventListener("resize", applySize);

  let cur = 0, target = BOOK.initialPeek, dragging = false, lastX = 0, lastT = 0, vel = 0;
  let autoTimer = 0, pauseAutoUntil = 0;
  const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);
  stage.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    dragging = true; stage.classList.add("dragging");
    pauseAutoUntil = performance.now() + 4500;
    lastX = e.clientX; lastT = performance.now(); vel = 0;
    stage.setPointerCapture(e.pointerId); e.preventDefault();
  });
  stage.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const now = performance.now(), dx = e.clientX - lastX;
    lastX = e.clientX; vel = dx / (now - lastT || 16); lastT = now;
    target = clamp(target - dx / BOOK.pxPerPage, 0, count);
    e.preventDefault();
  });
  const end = () => {
    if (!dragging) return;
    dragging = false; stage.classList.remove("dragging");
    let snap = Math.round(target);
    if (Math.abs(vel) > 9) snap = Math.round(target) + (vel < 0 ? 1 : -1);   // very fast flick
    else { const f = target - Math.floor(target); if (f > 1 - BOOK.snapBias) snap = Math.ceil(target); else if (f < BOOK.snapBias) snap = Math.floor(target); }
    target = clamp(snap, 0, count);
  };
  stage.addEventListener("pointerup", end);
  stage.addEventListener("pointercancel", end);
  stage.addEventListener("lostpointercapture", end);
  // Keyboard turning, as advertised in the flipbook's aria-label. Arrow keys
  // move one whole page from the current target and pause auto-turning.
  root.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    pauseAutoUntil = performance.now() + 4500;
    target = clamp(e.key === "ArrowRight" ? Math.floor(target) + 1 : Math.ceil(target) - 1, 0, count);
  });

  let s = 0;
  runWhileVisible(root, (dt) => {
    if (!dragging && performance.now() > pauseAutoUntil) {
      autoTimer += dt;
      if (autoTimer >= 2.2) {
        autoTimer = 0;
        target = target >= count ? 0 : Math.min(count, Math.floor(target) + 1);
      }
    }
    cur += (target - cur) * BOOK.follow;
    const last = count - 1;
    const top = Math.min(Math.floor(cur + 1e-6), last);
    const done = cur >= count - 1e-4;
    panels.forEach((p, i) => {
      const l = clamp(cur - i, 0, 1);
      const rot = -ease(l) * 180;
      const turned = i < top || (i === last && done);
      let z = -0.1 * i;
      if (turned) z -= 2 * (i === last && done ? 0 : Math.max(1, top - i));
      p.style.transform = `translate3d(-0.75px, ${-pageH / 2}px, ${z}px) rotateY(${rot}deg)`;
      const showBack = l >= 0.5;
      p.firstElementChild.style.opacity = showBack ? "0" : "1";
      p.lastElementChild.style.opacity = showBack ? "1" : "0";
      p.style.zIndex = done && i === last ? 40000 : i === top && !done ? 30000 : turned ? 20000 + i : 10000 - i;
    });
    // shrink + fade as the book scrolls away
    const r = root.getBoundingClientRect(), vh = innerHeight;
    const pr = clamp((0.6 * vh - r.bottom) / (0.6 * vh), 0, 1);
    s += (pr - s) * 0.15;
    stage.style.transform = `scale(${(1 - 0.25 * s).toFixed(4)})`;
    stage.style.opacity = (1 - 0.8 * s).toFixed(3);
  });
}

/* ---------------- Video gallery: hover fans cards in 3D, click opens one ---------------- */
export function initVideoGallery(root) {
  // Posters are applied only when the gallery initialises (near the viewport),
  // instead of competing with critical hero resources during first load.
  root.querySelectorAll("video[data-poster]").forEach((v) => { v.poster = v.dataset.poster; });
  const wrap = root.querySelector(".vgal-items");
  const items = [...wrap.children];
  const N = items.length;
  let hover = -1, open = -1, step = 0, firstCenter = 0, lastX = null;
  const measure = () => {
    const first = items[0];
    step = first.offsetWidth + (parseFloat(getComputedStyle(wrap).columnGap) || 0);
    firstCenter = first.offsetLeft + first.offsetWidth / 2;
  };
  measure(); addEventListener("resize", () => open === -1 && measure());

  const classFor = (i) => {
    if (i === open) return "vgal-item is-open";
    if (open !== -1 || hover < 0) return "vgal-item";
    const d = i - hover;
    if (d === 0) return "vgal-item is-hover-main";
    if (Math.abs(d) > 4) return "vgal-item";
    return `vgal-item is-${d > 0 ? "right" : "left"}-${Math.abs(d)}`;
  };
  const render = () => {
    wrap.classList.toggle("hovering", hover >= 0 && open === -1);
    wrap.classList.toggle("is-open", open !== -1);
    items.forEach((el, i) => (el.className = classFor(i)));
    if (open < 0) { wrap.style.setProperty("--shift", "0px"); return; }
    setTimeout(() => { // centre the opened card once it has widened
      const r = wrap.getBoundingClientRect(), ir = items[open].getBoundingClientRect();
      const prev = parseFloat(wrap.style.getPropertyValue("--shift")) || 0;
      const lim = r.width * 0.35;
      wrap.style.setProperty("--shift", clamp(prev + (r.left + r.width / 2 - (ir.left + ir.width / 2)), -lim, lim).toFixed(1) + "px");
    }, 620);
  };
  wrap.addEventListener("pointermove", (e) => {
    if (open !== -1 || e.pointerType === "touch") return;
    if (step <= 0) measure();
    const x = e.clientX - wrap.getBoundingClientRect().left;
    let idx = clamp(Math.round((x - firstCenter) / step), 0, N - 1);
    if (hover >= 0 && idx !== hover) { // hysteresis so the hovered card doesn't flicker
      const c = firstCenter + hover * step, slack = Math.max(10, step * 0.08);
      const right = lastX == null || x > lastX;
      if (right && x < c + step / 2 + slack) idx = hover;
      if (!right && x > c - step / 2 - slack) idx = hover;
    }
    lastX = x;
    if (idx !== hover) { hover = idx; render(); }
  });
  wrap.addEventListener("pointerleave", () => { if (open === -1) { hover = -1; lastX = null; render(); } });
  wrap.addEventListener("click", (e) => {
    const item = e.target.closest(".vgal-item");
    const idx = item ? Number(item.dataset.idx) : hover;
    if (idx < 0) return;
    open = open === idx ? -1 : idx;
    if (open === -1) hover = -1;
    render();
  });
  document.addEventListener("pointerdown", (e) => { if (open !== -1 && !wrap.contains(e.target)) { open = -1; hover = -1; render(); } }, true);
  wrap.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && open !== -1) { open = -1; render(); }
    if ((e.key === "Enter" || e.key === " ") && e.target.classList?.contains("vgal-item")) { e.preventDefault(); e.target.click(); }
  });
}

/* ---------------- Footer: curved menu ring + video fan ---------------- */
// Words are laid out letter-by-letter around a ring seen from slightly below:
// the front word is big and high, words on the far side show through behind
// it (kept readable), and a small ring of video cards turns in the middle.
export function initCurvedMenu(root) {
  const inner = root.querySelector(".curved-menu-inner");
  const links = [...inner.querySelectorAll("a")];
  const fan = root.querySelector("[data-footer-fan]");
  const vids = fan ? [...fan.querySelectorAll("video")] : [];
  const AUTO = 7.9;            // deg / second
  const MIN_BACK = 0.21;       // opacity of words on the far side
  const GAP = 0.55;            // gap between words, in em

  // split every link into letters
  const words = links.map((a) => {
    const text = a.textContent;
    a.textContent = "";
    a.setAttribute("aria-label", text);
    const letters = [...text].map((ch) => { const s = document.createElement("span"); s.textContent = ch; s.setAttribute("aria-hidden", "true"); a.appendChild(s); return s; });
    return { a, letters, widths: [], width: 0 };
  });

  let R = 500, totalDeg = 360, fs = 96;
  const ringWidth = () => {
    let total = 0;
    for (const w of words) {
      w.widths = w.letters.map((s) => s.offsetWidth || fs * 0.5);   // untransformed widths
      w.width = w.widths.reduce((a, b) => a + b, 0);
      total += w.width + GAP * fs;
    }
    return total / (2 * Math.PI);
  };
  const measure = () => {
    inner.style.fontSize = "";
    fs = parseFloat(getComputedStyle(links[0]).fontSize);
    R = ringWidth();
    // shrink the whole ring so it always fits the screen width on phones
    const maxR = root.clientWidth * 0.46;
    if (R > maxR) {
      fs = Math.max(24, fs * (maxR / R));
      inner.style.fontSize = fs + "px";
      R = ringWidth();
    }
    // centre angle of each word along the ring
    let acc = 0;
    for (const w of words) {
      w.span = (w.width / R) * (180 / Math.PI);
      w.start = acc;
      acc += ((w.width + GAP * fs) / R) * (180 / Math.PI);
    }
    totalDeg = acc;
  };
  words.forEach((w) => w.letters.forEach((s) => (s.style.position = "absolute")));
  measure(); addEventListener("resize", measure); document.fonts?.ready.then(measure);

  let rot = 0, vel = AUTO, dragging = false, base = 0, moved = false;
  dragX(root, {
    onStart: () => { dragging = true; base = rot; moved = false; },
    onMove: (dx) => { if (Math.abs(dx) > 4) moved = true; rot = base - dx * 0.12; },
    onEnd: (v) => { dragging = false; vel = clamp(-v * 100, -120, 120) || AUTO; },
  });
  links.forEach((a) => a.addEventListener("click", (e) => { if (moved) e.preventDefault(); }));
  // hold the ring still while a word is hovered so it is easy to click
  let hoverHold = false;
  links.forEach((a) => { a.addEventListener("pointerenter", () => (hoverHold = true)); a.addEventListener("pointerleave", () => (hoverHold = false)); });

  const deg = Math.PI / 180;
  runWhileVisible(root, (dt) => {
    if (!dragging && !hoverHold) { vel += (AUTO - vel) * 0.02; rot += vel * dt; }
    inner.style.transform = `translateZ(${-R}px)`;
    for (const w of words) {
      const center = w.start + w.span / 2 - rot;               // word centre angle (0 = front)
      const front = Math.cos(center * deg);
      const back = front < 0;
      // (opacity goes on the letters: opacity on a 3D parent would flatten it)
      const op = (back ? MIN_BACK : MIN_BACK + (1 - MIN_BACK) * front ** 1.5).toFixed(3);
      w.a.style.pointerEvents = "auto";   // every word (front or far side) is clickable
      let x = 0;
      w.letters.forEach((s, i) => {
        const lw = w.widths[i];
        // on the far side lay letters out in the opposite direction so the word still reads left→right
        const off = ((x + lw / 2 - w.width / 2) / R) / deg * (back ? -1 : 1);
        const a = center + off;
        s.style.opacity = op;
        s.style.transform = `translate(${-lw / 2}px, ${-fs / 2}px) rotateY(${a}deg) translateZ(${R}px)${back ? " rotateY(180deg)" : ""}`;
        x += lw;
      });
    }
    vids.forEach((v, i) => {
      const a = i * (360 / vids.length) - rot * 2.2;
      const c = Math.cos(a * deg);
      v.style.opacity = c > -0.2 ? 1 : 0;
      v.style.zIndex = Math.round(c * 10) + 10;
      v.style.transform = `translate(-50%, -50%) rotateY(${a}deg) translateZ(${innerWidth < 810 ? 70 : 120}px)`;
    });
  });
}
