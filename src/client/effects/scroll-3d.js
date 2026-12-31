// Scroll-driven effects: services cylinder, stack fly-through, testimonials tunnel.
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;

// Progress (0..1) of scrolling through a tall section that has a sticky child.
export function sectionProgress(section) {
  const r = section.getBoundingClientRect();
  const total = r.height - innerHeight;
  return total > 0 ? clamp(-r.top / total) : 0;
}
const onScreen = (el) => { const r = el.getBoundingClientRect(); return r.bottom > -50 && r.top < innerHeight + 50; };

/* -------- Services: words wrapped around a horizontal cylinder -------- */
export function initCylinder(root) {
  const section = root.closest("section");
  const inner = root.querySelector(".cylinder-inner");
  const words = [...inner.children];
  const N = words.length;
  const BACK_OPACITY = 0.18;      // how visible words on the back of the drum are
  const INERTIA = 0.13;
  let cur = 0, sizes = [], R = 0, step = 0;

  const measure = () => {
    const fs = parseFloat(getComputedStyle(words[0]).fontSize);
    R = fs * 2.3;                          // drum radius
    step = (fs * 0.92) / R;                // angle between words (tight)
    sizes = words.map((w) => [w.offsetWidth, w.offsetHeight]);
  };
  measure();
  addEventListener("resize", measure);
  document.fonts?.ready.then(measure);

  const render = () => {
    const p = sectionProgress(section);
    // first word starts low on the drum, last word ends at the front
    const target = lerp(-Math.PI * 0.55, (N - 1) * step, p);
    cur += (target - cur) * INERTIA;
    words.forEach((w, i) => {
      let a = i * step - cur;                   // 0 = facing viewer
      const [ww, hh] = sizes[i];
      const facing = Math.cos(a);
      const op = facing > 0 ? lerp(BACK_OPACITY, 1, facing ** 0.6) : BACK_OPACITY * clamp(1 + facing * 1.4);
      w.style.opacity = op.toFixed(3);
      w.style.transform = `translate(${-ww / 2}px, ${-hh / 2}px) rotateX(${-a}rad) translateZ(${R}px)`;
      w.style.backfaceVisibility = "visible";
      w.style.pointerEvents = facing > 0.85 ? "auto" : "none";
    });
  };
  loop(section, render);
}

/* -------- Stack: huge words flying from the distance through the screen -------- */
export function initStack(section) {
  const words = [...section.querySelectorAll(".stack-words span")];
  const bg = section.querySelector(".bg");
  const N = words.length;
  let cur = 0, sizes = [], fits = [];
  // Measure the untransformed text and pre-compute a per-word fit factor so the
  // active phrase can never exceed the available viewport width.
  const measure = () => {
    const available = Math.max(240, innerWidth - 2 * Math.max(20, innerWidth * 0.035));
    sizes = words.map((w) => [w.offsetWidth || 1, w.offsetHeight || 1]);
    fits = sizes.map(([width]) => Math.min(1, available / width));
  };
  measure();
  addEventListener("resize", measure, { passive: true });
  document.fonts?.ready.then(measure);
  const render = () => {
    const p = sectionProgress(section);
    // p=0 focuses the first phrase, p=1 focuses the last - no blank lead-in.
    const target = Math.min(N - 1, p * (N - 1));
    cur += (target - cur) * 0.12;
    bg.style.opacity = clamp(1 - p / 0.38).toFixed(3);
    words.forEach((w, i) => {
      const t = cur - i;                         // <0 upcoming, 0 focus, >0 passed
      let scale, y, op;
      if (t <= 0) {
        scale = Math.pow(2.2, t) * fits[i];       // smaller in the distance
        y = -t * 9;                              // and lower (vh)
        op = clamp(1 + t * 1.15) ** 1.3;
      } else {
        // Keep a readable outgoing word inside the viewport; the artistic
        // overscale only starts once it has begun to fade.
        scale = Math.min(2.4, Math.pow(3.1, Math.max(0, t - 0.34))) * fits[i];
        y = -t * 2;
        op = clamp(1 - t * 1.35) ** 1.3;
      }
      if (i === N - 1 && t > 0) { scale = fits[i]; y = 0; op = 1; } // last word stays
      w.style.transform = `translate3d(0, ${y}vh, 0) scale(${scale.toFixed(4)})`;
      w.style.opacity = op.toFixed(3);
      w.style.color = t > 0.05 ? "rgba(255,255,255,.55)" : "#fff";
    });
  };
  loop(section, render);
}

/* -------- Testimonials: camera flies through a tunnel of client logos --------
   Deterministic layout (no random placement): logos sit on the left/right
   walls in fixed-depth rings. Each ring carries at most one card, rings are
   spaced further apart than any card can appear tall on screen (accounting
   for perspective scaling at the closest visible depth), and the walls sit
   outside a clear central corridor reserved for the statistics text
   (.testimonials .content). Card size and wall distance adapt to the
   viewport so plates never overlap at any width. */
export function initTunnel(root) {
  const section = root.closest("section");
  const world = root.querySelector(".tunnel-world");
  const imgs = [...world.querySelectorAll("img")];
  const srcs = imgs.map((i) => i.getAttribute("src") || i.src);
  imgs.forEach((i) => i.remove());
  if (!srcs.length) return;

  const PERSPECTIVE = 900;                 // matches .testimonials .tunnel CSS
  const planes = [];
  let layout = null;

  // Deterministic geometry from the viewport size. Card plates are 4:3.
  const computeLayout = () => {
    const vw = innerWidth;
    const mobile = vw < 810;
    const cardW = Math.round(Math.min(vw * (mobile ? 0.34 : 0.17), mobile ? 170 : 260));
    const cardH = Math.round(cardW * 0.75);
    // Walls clear of the centre: perspective magnifies a card's projected
    // x-offset by up to ~2.3x at the closest visible depth, so the wall
    // centre must start well outside the middle corridor for the inner edge
    // to stay clear even when a plate sweeps past the camera.
    const clearHalf = vw * (mobile ? 0.32 : 0.34);
    const wallX = Math.round(clearHalf + cardW * 0.58);
    // Ring spacing: a ring's screen height is cardH * PERSPECTIVE/(PERSPECTIVE
    // + d) while its screen spacing to the next ring is ringGap *
    // PERSPECTIVE/(PERSPECTIVE + d) — the ratio is depth-independent, so a
    // gap of ~2.7x cardH guarantees separation at every depth while keeping
    // the tunnel densely filled at all times.
    const ringGap = Math.round(cardH * 2.7);
    // Enough rings for every logo to appear during one pass (camera travels
    // at least srcs.length rings), plus margin for fade-in/out at both ends.
    const rings = Math.max(srcs.length + 3, Math.ceil(2600 / ringGap) + 1);
    layout = {
      cardW, cardH,
      wallX,
      ringGap,
      depth: rings * ringGap,
    };
    return layout;
  };

  const build = () => {
    const { cardW, cardH, wallX, ringGap, depth } = computeLayout();
    planes.forEach((pl) => pl.el.remove());
    planes.length = 0;
    let n = 0;
    for (let z = ringGap; z <= depth; z += ringGap) {
      // Alternate which wall carries the ring's card (deterministic), so the
      // tunnel zig-zags gently instead of stacking both walls at one depth.
      const ring = Math.round(z / ringGap);
      const side = ring % 2 === 0 ? -1 : 1;
      const img = new Image();
      img.src = srcs[n++ % srcs.length];
      img.alt = "";
      img.decoding = "async";
      img.style.width = `${cardW}px`;
      img.style.height = `${cardH}px`;
      world.appendChild(img);
      // Fixed period-4 pattern: side alternates every ring and the vertical
      // band alternates every two rings, so same-wall neighbours (always two
      // rings apart) sit in opposite bands ~1.9 card-heights apart and can
      // never overlap, at any depth.
      const band = Math.floor(ring / 2) % 2 === 0 ? -1 : 1;
      planes.push({ el: img, side, x: side * wallX, y: band * cardH * 0.95, z });
    }
  };

  build();
  let resizeTimer = 0;
  const onResize = () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(build, 160);
  };
  addEventListener("resize", onResize, { passive: true });

  let camZ = 0, mx = 0, my = 0, tmx = 0, tmy = 0;
  section.addEventListener("pointermove", (e) => { tmx = e.clientX / innerWidth * 2 - 1; tmy = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  const render = () => {
    if (!layout) return;
    const { cardW, cardH, depth } = layout;
    const p = sectionProgress(section);
    const target = p * (depth - 900);
    camZ += (target - camZ) * 0.11;
    mx += (tmx - mx) * 0.05; my += (tmy - my) * 0.05;
    world.style.transform = `translate3d(${-mx * 40}px, ${-my * 25}px, 0) rotateY(${mx * 4}deg) rotateX(${-my * 3}deg)`;
    for (const pl of planes) {
      const d = pl.z - camZ;                       // distance in front of camera
      if (d < -200 || d > 2600) { pl.el.style.visibility = "hidden"; continue; }
      pl.el.style.visibility = "visible";
      const fog = Math.exp(-((d * 0.00045) ** 2));  // exp² fog (softened: mid-depth plates stay readable)
      const near = clamp((d + 200) / 300);
      pl.el.style.opacity = (fog * near).toFixed(3);
      pl.el.style.transform = `translate3d(${pl.x - cardW / 2}px, ${pl.y - cardH / 2}px, ${-d}px) rotateY(${pl.side * -62}deg)`;
    }
  };
  loop(section, render);
}

function loop(el, fn) {
  let raf = 0;
  const tick = () => { raf = 0; if (onScreen(el)) { fn(); raf = requestAnimationFrame(tick); } };
  const start = () => { if (!raf) raf = requestAnimationFrame(tick); };
  addEventListener("scroll", start, { passive: true });
  addEventListener("resize", start);
  start();
}
