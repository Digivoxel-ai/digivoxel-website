(() => {
  if (window.__pandaGuideLoaded) return;
  window.__pandaGuideLoaded = true;

  const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const style = document.createElement("style");
  style.textContent = `
    #panda-guide {
      position: fixed;
      top: 0;
      left: 0;
      width: 76px;
      height: 76px;
      pointer-events: auto;
      cursor: pointer;
      z-index: 99999;
      will-change: transform;
      transform: translate3d(0, 0, 0);
      filter: drop-shadow(0 8px 18px rgba(0, 0, 0, 0.38)) drop-shadow(0 0 14px rgba(255, 215, 110, 0.32));
      user-select: none;
      -webkit-tap-highlight-color: transparent;
    }
    #panda-guide .panda-star {
      position: absolute;
      pointer-events: none;
      font-size: 12px;
      line-height: 1;
      color: #ffd54f;
      text-shadow: 0 0 8px rgba(255, 213, 79, 0.9);
      animation: panda-twinkle 1.8s ease-in-out infinite alternate;
    }
    #panda-guide .panda-star.s1 { top: -6px; left: 4px; animation-delay: 0s; }
    #panda-guide .panda-star.s2 { top: 6px; right: -8px; font-size: 10px; color: #7dd3fc; text-shadow: 0 0 8px rgba(125, 211, 252, 0.9); animation-delay: 0.45s; }
    #panda-guide .panda-star.s3 { bottom: 20px; left: -10px; font-size: 11px; color: #e0f2fe; text-shadow: 0 0 8px rgba(224, 242, 254, 0.9); animation-delay: 0.9s; }
    #panda-guide .panda-star.s4 { bottom: 8px; right: -6px; font-size: 11px; animation-delay: 1.35s; }
    @keyframes panda-twinkle {
      0% { opacity: 0.35; transform: scale(0.75) rotate(0deg); }
      100% { opacity: 1; transform: scale(1.2) rotate(20deg); }
    }
    @media (max-width: 600px) {
      #panda-guide { width: 56px; height: 56px; }
    }
    #panda-guide::after {
      content: "";
      position: absolute;
      left: 22%;
      right: 22%;
      bottom: 2px;
      height: 10px;
      border-radius: 50%;
      background: radial-gradient(ellipse at center, rgba(0, 0, 0, 0.55) 0%, rgba(0, 0, 0, 0) 75%);
      pointer-events: none;
      transition: transform 0.2s ease, opacity 0.2s ease;
    }
    #panda-guide.is-jumping::after,
    #panda-guide.is-somersault::after {
      transform: scaleX(0.5);
      opacity: 0.3;
    }
    #panda-guide.is-peeking::after,
    #panda-guide.is-hanging::after {
      opacity: 0;
    }
    #panda-guide .panda-tilt {
      position: relative;
      width: 100%;
      height: 100%;
      transition: transform 0.18s ease-out;
      transform-origin: 50% 60%;
    }
    #panda-guide .panda-layer {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: contain;
      display: block;
      pointer-events: none;
    }
    #panda-guide .panda-upper {
      clip-path: inset(0 0 21% 0);
      transform-origin: 50% 75%;
      animation: panda-breathe 3s ease-in-out infinite;
    }
    #panda-guide .panda-leg-l {
      clip-path: inset(76% 50% 0 0);
      transform-origin: 38% 76%;
    }
    #panda-guide .panda-leg-r {
      clip-path: inset(76% 0 0 50%);
      transform-origin: 62% 76%;
    }
    #panda-guide .panda-prop-bamboo {
      position: absolute;
      right: 9px;
      top: 22%;
      width: 22px;
      height: 36px;
      opacity: 0;
      pointer-events: none;
      transform-origin: 60% 85%;
      transform: rotate(-28deg);
      transition: opacity 0.2s ease;
      filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.35));
    }
    #panda-guide.is-eating .panda-prop-bamboo {
      opacity: 1;
      animation: panda-munch 0.48s ease-in-out infinite alternate;
    }
    #panda-guide.is-tapping .panda-prop-bamboo {
      opacity: 1;
      animation: panda-stick-tap 0.42s ease-out 1;
    }
    @keyframes panda-stick-tap {
      0% { transform: rotate(-20deg) translate(0, 0); }
      45% { transform: rotate(28deg) translate(6px, 4px); }
      100% { transform: rotate(-20deg) translate(0, 0); }
    }
    #panda-guide.is-eating .panda-upper {
      animation: panda-chew-body 0.48s ease-in-out infinite alternate;
    }

    /* State animations */
    #panda-guide.is-entering .panda-tilt { animation: panda-enter 0.85s cubic-bezier(0.34, 1.56, 0.64, 1) 1; }
    #panda-guide.is-moving .panda-upper { animation: panda-body-walk 0.62s ease-in-out infinite; }
    #panda-guide.is-moving .panda-leg-l { animation: panda-leg-left 0.62s ease-in-out infinite; }
    #panda-guide.is-moving .panda-leg-r { animation: panda-leg-right 0.62s ease-in-out infinite; }
    #panda-guide.is-running .panda-upper { animation: panda-body-walk 0.34s ease-in-out infinite; }
    #panda-guide.is-running .panda-leg-l { animation: panda-leg-left 0.34s ease-in-out infinite; }
    #panda-guide.is-running .panda-leg-r { animation: panda-leg-right 0.34s ease-in-out infinite; }
    #panda-guide.is-jumping .panda-upper { animation: panda-jump-upper 0.65s ease-in-out infinite; }
    #panda-guide.is-jumping .panda-leg-l { animation: panda-jump-leg-l 0.65s ease-in-out infinite; }
    #panda-guide.is-jumping .panda-leg-r { animation: panda-jump-leg-r 0.65s ease-in-out infinite; }
    #panda-guide.is-waving .panda-upper { animation: panda-wave 0.52s ease-in-out infinite alternate; }
    #panda-guide.is-dancing .panda-upper { animation: panda-dance 0.45s ease-in-out infinite alternate; }
    #panda-guide.is-dancing .panda-leg-l { animation: panda-leg-left 0.45s ease-in-out infinite; }
    #panda-guide.is-dancing .panda-leg-r { animation: panda-leg-right 0.45s ease-in-out infinite; }
    #panda-guide.is-laughing .panda-upper { animation: panda-laugh 0.24s ease-in-out infinite alternate; }
    #panda-guide.is-sleeping .panda-upper { animation: panda-sleep 2.4s ease-in-out infinite; }
    #panda-guide.is-surprised .panda-upper { animation: panda-surprised 0.45s cubic-bezier(0.22, 1, 0.36, 1) 1; }
    #panda-guide.is-rolling .panda-tilt { animation: panda-roll 0.9s linear infinite; }
    #panda-guide.is-somersault .panda-tilt { animation: panda-double-flip 0.78s cubic-bezier(0.22, 1, 0.36, 1) 1; }
    #panda-guide.is-sitting .panda-upper { transform: translateY(7px) scaleY(0.96); }
    #panda-guide.is-sitting .panda-leg-l { animation: panda-swing-l 0.9s ease-in-out infinite alternate; }
    #panda-guide.is-sitting .panda-leg-r { animation: panda-swing-r 0.9s ease-in-out infinite alternate; }
    #panda-guide.is-hanging .panda-tilt { transform-origin: 50% 10%; animation: panda-hang 1.5s ease-in-out infinite alternate; }
    #panda-guide.is-sliding .panda-upper { transform: rotate(-12deg) translateY(2px); }
    #panda-guide.is-peeking .panda-upper { animation: panda-look 1.4s ease-in-out infinite alternate; }
    #panda-guide.is-looking .panda-upper { animation: panda-look 1.8s ease-in-out infinite alternate; }
    #panda-guide.is-tapping .panda-upper { animation: panda-tap 0.42s cubic-bezier(0.22, 1, 0.36, 1) 1; }

    @keyframes panda-enter {
      0% { transform: scale(0.2) translateY(40px); opacity: 0; }
      65% { transform: scale(1.12) translateY(-10px); opacity: 1; }
      100% { transform: scale(1) translateY(0); opacity: 1; }
    }
    @keyframes panda-breathe {
      0%, 100% { transform: translateY(0) scaleY(1); }
      50% { transform: translateY(-2px) scaleY(1.02); }
    }
    @keyframes panda-wave {
      0% { transform: rotate(-7deg) translateY(0); }
      100% { transform: rotate(9deg) translateY(-4px); }
    }
    @keyframes panda-dance {
      0% { transform: rotate(-9deg) translateY(0) scaleY(0.95); }
      50% { transform: rotate(0deg) translateY(-7px) scaleY(1.05); }
      100% { transform: rotate(9deg) translateY(0) scaleY(0.95); }
    }
    @keyframes panda-laugh {
      0% { transform: translateY(0) scale(1); }
      100% { transform: translateY(-5px) scale(1.04) rotate(3deg); }
    }
    @keyframes panda-sleep {
      0%, 100% { transform: rotate(-6deg) translateY(4px) scaleY(0.95); }
      50% { transform: rotate(-8deg) translateY(7px) scaleY(0.92); }
    }
    @keyframes panda-surprised {
      0% { transform: scale(1); }
      40% { transform: scale(1.14) translateY(-10px); }
      100% { transform: scale(1) translateY(0); }
    }
    @keyframes panda-roll {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }
    @keyframes panda-double-flip {
      0% { transform: rotate(0deg) scale(1); }
      50% { transform: rotate(360deg) scale(1.12); }
      100% { transform: rotate(720deg) scale(1); }
    }
    @keyframes panda-swing-l {
      0% { transform: translateY(-4px) rotate(8deg); }
      100% { transform: translateY(-4px) rotate(24deg); }
    }
    @keyframes panda-swing-r {
      0% { transform: translateY(-4px) rotate(-24deg); }
      100% { transform: translateY(-4px) rotate(-8deg); }
    }
    @keyframes panda-hang {
      0% { transform: rotate(-8deg); }
      100% { transform: rotate(8deg); }
    }
    @keyframes panda-look {
      0% { transform: rotate(-7deg); }
      100% { transform: rotate(7deg); }
    }
    @keyframes panda-munch {
      0% { transform: rotate(-24deg) translate(2px, 2px); }
      100% { transform: rotate(-42deg) translate(-4px, -3px); }
    }
    @keyframes panda-chew-body {
      0% { transform: translateY(6px) scaleY(0.96) rotate(0deg); }
      100% { transform: translateY(4px) scaleY(0.99) rotate(-3deg); }
    }
    @keyframes panda-body-walk {
      0%, 100% { transform: translateY(0) scaleY(0.97) rotate(-2.5deg); }
      25% { transform: translateY(-5px) scaleY(1.03) rotate(0deg); }
      50% { transform: translateY(0) scaleY(0.97) rotate(2.5deg); }
      75% { transform: translateY(-5px) scaleY(1.03) rotate(0deg); }
    }
    @keyframes panda-leg-left {
      0%, 100% { transform: rotate(-16deg) translateY(-3px); }
      50% { transform: rotate(14deg) translateY(0); }
    }
    @keyframes panda-leg-right {
      0%, 100% { transform: rotate(14deg) translateY(0); }
      50% { transform: rotate(-16deg) translateY(-3px); }
    }
    @keyframes panda-jump-upper {
      0%, 100% { transform: translateY(3px) scaleY(0.92); }
      35%, 65% { transform: translateY(-4px) scaleY(1.06); }
    }
    @keyframes panda-jump-leg-l {
      0%, 100% { transform: rotate(10deg) translateY(0); }
      50% { transform: rotate(-28deg) translateY(-5px); }
    }
    @keyframes panda-jump-leg-r {
      0%, 100% { transform: rotate(-10deg) translateY(0); }
      50% { transform: rotate(28deg) translateY(-5px); }
    }
    @keyframes panda-tap {
      0% { transform: rotate(0deg) scale(1); }
      45% { transform: rotate(-18deg) scale(1.08) translateY(-6px); }
      100% { transform: rotate(0deg) scale(1); }
    }

    #panda-guide-bubble {
      position: fixed;
      top: 0;
      left: 0;
      pointer-events: none;
      z-index: 99998;
      padding: 7px 14px;
      border-radius: 999px;
      background: rgba(12, 16, 28, 0.92);
      color: #f4f7f5;
      font-family: system-ui, -apple-system, sans-serif;
      font-size: 12px;
      font-weight: 600;
      letter-spacing: 0.02em;
      border: 1px solid rgba(34, 211, 238, 0.55);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35), 0 0 16px rgba(34, 211, 238, 0.22);
      backdrop-filter: blur(10px);
      white-space: nowrap;
      opacity: 0;
      will-change: transform, opacity;
      transition: opacity 0.25s ease;
    }
    #panda-guide-bubble.is-visible { opacity: 1; }

    .panda-fx-particle {
      position: fixed;
      top: 0;
      left: 0;
      pointer-events: none;
      z-index: 99998;
      font-size: 15px;
      will-change: transform, opacity;
      animation: panda-fx-rise 1.2s ease-out forwards;
    }
    @keyframes panda-fx-rise {
      0% { opacity: 0.95; transform: translate3d(0, 0, 0) scale(0.7); }
      100% { opacity: 0; transform: translate3d(10px, -42px, 0) scale(1.25); }
    }

    .panda-trail-dot {
      position: fixed;
      top: 0;
      left: 0;
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: radial-gradient(circle, #38bdf8 0%, rgba(56, 189, 248, 0) 75%);
      pointer-events: none;
      z-index: 99997;
      will-change: transform, opacity;
      animation: panda-trail-fade 0.55s ease-out forwards;
    }
    @keyframes panda-trail-fade {
      0% { opacity: 0.75; transform: scale(1); }
      100% { opacity: 0; transform: scale(0.2); }
    }

    #panda-voice-toggle {
      position: fixed;
      bottom: 20px;
      left: 20px;
      z-index: 99999;
      padding: 7px 13px;
      border-radius: 999px;
      border: 1px solid rgba(34, 211, 238, 0.45);
      background: rgba(12, 16, 28, 0.88);
      color: #f4f7f5;
      font-family: system-ui, -apple-system, sans-serif;
      font-size: 12px;
      font-weight: 500;
      cursor: pointer;
      backdrop-filter: blur(8px);
      box-shadow: 0 6px 18px rgba(0, 0, 0, 0.28);
      transition: transform 0.15s ease, border-color 0.2s ease;
    }
    #panda-voice-toggle:hover {
      transform: translateY(-1px);
      border-color: #22d3ee;
    }
    .panda-link-highlight {
      outline: 2px solid #22d3ee !important;
      outline-offset: 4px !important;
      box-shadow: 0 0 22px rgba(34, 211, 238, 0.8) !important;
      border-radius: 6px;
      transition: box-shadow 0.2s ease, outline-color 0.2s ease !important;
    }

    @media (prefers-reduced-motion: reduce) {
      #panda-guide * { animation: none !important; transition: none !important; }
      .panda-trail-dot, .panda-fx-particle { display: none !important; }
    }
    #panda-guide .panda-ai-tag {
      position: absolute;
      left: 50%;
      bottom: -14px;
      transform: translateX(-50%);
      padding: 2px 8px;
      border-radius: 999px;
      background: rgba(15, 16, 22, 0.94);
      border: 1px solid rgba(251, 73, 48, 0.8);
      color: #ffffff;
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 0.02em;
      white-space: nowrap;
      pointer-events: none;
      box-shadow: 0 4px 10px rgba(0, 0, 0, 0.45);
    }
  `;
  document.head.appendChild(style);

  const el = document.createElement("div");
  el.id = "panda-guide";
  el.setAttribute("role", "button");
  el.setAttribute("aria-label", "Open DIGIVOXEL AI Assistant");
  el.setAttribute("title", "Click to open DIGIVOXEL AI Assistant");
  el.classList.add("is-entering", "is-waving");
  el.innerHTML = `
    <span class="panda-star s1" aria-hidden="true">✦</span>
    <span class="panda-star s2" aria-hidden="true">❄</span>
    <span class="panda-star s3" aria-hidden="true">❄</span>
    <span class="panda-star s4" aria-hidden="true">✦</span>
    <div class="panda-tilt">
      <img class="panda-layer panda-leg-l" src="/assets/img/panda-christmas.webp" width="320" height="393" alt="" fetchpriority="low" decoding="async" />
      <img class="panda-layer panda-leg-r" src="/assets/img/panda-christmas.webp" width="320" height="393" alt="" fetchpriority="low" decoding="async" />
      <img class="panda-layer panda-upper" src="/assets/img/panda-christmas.webp" width="320" height="393" alt="DIGIVOXEL AI Assistant Panda" fetchpriority="low" decoding="async" />
      <svg class="panda-prop-bamboo" viewBox="0 0 24 44" aria-hidden="true">
        <rect x="9" y="4" width="6" height="36" rx="3" fill="#4caf50" stroke="#1b5e20" stroke-width="1.4"/>
        <line x1="9" y1="15" x2="15" y2="15" stroke="#1b5e20" stroke-width="1.4"/>
        <line x1="9" y1="27" x2="15" y2="27" stroke="#1b5e20" stroke-width="1.4"/>
        <path d="M15 8 Q23 4 21 12 Q16 14 15 8 Z" fill="#66bb6a" stroke="#1b5e20" stroke-width="1"/>
      </svg>
    </div>
    <span class="panda-ai-tag">AI Assistant</span>
  `;
  document.body.appendChild(el);

  const tiltEl = el.querySelector(".panda-tilt");

  const bubble = document.createElement("div");
  bubble.id = "panda-guide-bubble";
  document.body.appendChild(bubble);

  const voiceBtn = document.createElement("button");
  voiceBtn.id = "panda-voice-toggle";
  voiceBtn.type = "button";
  voiceBtn.textContent = "🔊 Panda Voice: ON";
  document.body.appendChild(voiceBtn);

  let voiceEnabled = true;
  try {
    if (sessionStorage.getItem("dv_voice_enabled") === "false") voiceEnabled = false;
  } catch {}
  voiceBtn.textContent = voiceEnabled ? "🔊 Panda Voice: ON" : "🔇 Panda Voice: OFF";
  let welcomed = false;
  let preferredVoice = null;
  let currentAudio = null;

  const AUDIO_CLIPS = {
    "welcome": "/assets/audio/welcome.mp3",
    "voice-on": "/assets/audio/voice-on.mp3",
    "home": "/assets/audio/home.mp3",
    "about": "/assets/audio/about.mp3",
    "services": "/assets/audio/services.mp3",
    "process": "/assets/audio/process.mp3",
    "work": "/assets/audio/work.mp3",
    "contact": "/assets/audio/contact.mp3",
    "book a discovery call": "/assets/audio/book-a-discovery-call.mp3",
    "start your project": "/assets/audio/start-your-project.mp3",
  };

  function pickNaturalVoice() {
    if (!("speechSynthesis" in window)) return null;
    const voices = window.speechSynthesis.getVoices() || [];
    if (!voices.length) return null;
    const enVoices = voices.filter((v) => /^en/i.test(v.lang));
    const pool = enVoices.length ? enVoices : voices;
    return (
      pool.find((v) => /natural|aria|jenny|samantha|google us english/i.test(v.name)) ||
      pool.find((v) => /google|microsoft/i.test(v.name)) ||
      pool[0]
    );
  }

  if ("speechSynthesis" in window) {
    preferredVoice = pickNaturalVoice();
    window.speechSynthesis.onvoiceschanged = () => {
      preferredVoice = pickNaturalVoice();
    };
  }

  // Audio clips are created on first use instead of preloading all of them on
  // page load; voice playback itself is unchanged.
  const PRELOADED_AUDIO = {};
  const getClip = (k) => {
    if (PRELOADED_AUDIO[k]) return PRELOADED_AUDIO[k];
    try {
      const a = new Audio(AUDIO_CLIPS[k]);
      a.preload = "auto";
      a.volume = 0.95;
      PRELOADED_AUDIO[k] = a;
      return a;
    } catch { return null; }
  };

  try {
    const pendingClip = sessionStorage.getItem("pandaPlayClip");
    if (pendingClip) {
      sessionStorage.removeItem("pandaPlayClip");
      setTimeout(() => {
        const key = pendingClip.toLowerCase().trim();
        const pre = getClip(key);
        if (pre && voiceEnabled) {
          currentAudio = pre;
          currentAudio.currentTime = 0;
          currentAudio.play().catch(() => {});
        }
      }, 120);
    }
  } catch {}

  function stopAudio() {
    if (currentAudio) {
      try { currentAudio.pause(); currentAudio.currentTime = 0; } catch {}
      currentAudio = null;
    }
    if ("speechSynthesis" in window) {
      try { window.speechSynthesis.cancel(); } catch {}
    }
  }

  function speak(text, clipKey) {
    if (!voiceEnabled || !text) return;
    stopAudio();
    const key = (clipKey || "").toLowerCase().trim();
    const pre = AUDIO_CLIPS[key] ? getClip(key) : null;
    if (pre) {
      try {
        currentAudio = pre;
        currentAudio.currentTime = 0;
        currentAudio.volume = 0.95;
        currentAudio.play().catch(() => {});
        return;
      } catch {}
    }
    if (!("speechSynthesis" in window)) return;
    try {
      const utter = new SpeechSynthesisUtterance(text);
      if (!preferredVoice) preferredVoice = pickNaturalVoice();
      if (preferredVoice) utter.voice = preferredVoice;
      utter.rate = 1.02;
      utter.pitch = 1.12;
      utter.volume = 0.95;
      window.speechSynthesis.speak(utter);
    } catch {}
  }

  voiceBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    voiceEnabled = !voiceEnabled;
    try { sessionStorage.setItem("dv_voice_enabled", voiceEnabled ? "true" : "false"); } catch {}
    voiceBtn.textContent = voiceEnabled ? "🔊 Panda Voice: ON" : "🔇 Panda Voice: OFF";
    if (!voiceEnabled) stopAudio();
    else speak("Panda voice guide is now on!", "voice-on");
  });

  window.__dvVoice = {
    isEnabled: () => voiceEnabled,
    stop: stopAudio,
    pickVoice: pickNaturalVoice,
  };

  const getSize = () => (window.innerWidth <= 600 ? 56 : 76);
  const MARGIN = 22;
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

  // Wordmark geometry is measured on init/resize/load/fonts (never inside the
  // animation frame) and converted to viewport coordinates with scrollY, so
  // the per-frame tick performs no layout reads.
  const wordEl = document.querySelector(".hero-wordmark picture");
  const heroCopyEl = document.querySelector(".hero-copy");
  let wordDoc = null;
  let heroCopyDocBottom = null;
  function measureWordRect() {
    wordDoc = null;
    heroCopyDocBottom = null;
    if (wordEl) {
      const r = wordEl.getBoundingClientRect();
      if (r.width > 0) wordDoc = { left: r.left + scrollX, top: r.top + scrollY, width: r.width, height: r.height };
    }
    if (heroCopyEl) {
      const cr = heroCopyEl.getBoundingClientRect();
      if (cr.height > 0) heroCopyDocBottom = cr.bottom + scrollY;
    }
  }
  measureWordRect();
  addEventListener("resize", measureWordRect, { passive: true });
  addEventListener("load", measureWordRect, { once: true });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measureWordRect).catch(() => {});
  function getWordRect() {
    if (!wordDoc) return null;
    const top = wordDoc.top - scrollY;
    const bottom = top + wordDoc.height;
    if (wordDoc.width <= 0 || bottom <= 40 || top >= window.innerHeight) return null;
    const left = wordDoc.left - scrollX;
    return { left, right: left + wordDoc.width, top, bottom, width: wordDoc.width, height: wordDoc.height };
  }

  function getLetterPos(ratio, yOffsetFactor = -0.92) {
    const SIZE = getSize();
    const r = getWordRect();
    if (!r) {
      return {
        x: window.innerWidth - SIZE - MARGIN,
        y: window.innerHeight - SIZE - MARGIN,
      };
    }
    return {
      x: clamp(r.left + r.width * ratio - SIZE * 0.5, 4, window.innerWidth - SIZE - 4),
      y: clamp(r.top + SIZE * yOffsetFactor, 4, window.innerHeight - SIZE - 4),
    };
  }

  const initPos = getLetterPos(0.61);
  let curX = initPos.x;
  let curY = initPos.y;
  let targetX = curX;
  let targetY = curY;
  let mouseX = curX;
  let mouseY = curY;
  let hasMouse = false;
  let isTapping = false;
  let tapTimeout = null;
  let lastTrailTime = 0;
  let facing = 1;
  let lerpSpeed = 0.14;

  // Parabolic jump state
  let jumpStart = null;
  let jumpFromX = curX;
  let jumpFromY = curY;
  let jumpToX = curX;
  let jumpToY = curY;
  let jumpDuration = 650;
  let jumpHeight = 52;

  let bubbleTimeout = null;
  function showBubble(text, duration = 2600) {
    if (!text) return;
    bubble.textContent = text;
    bubble.classList.add("is-visible");
    clearTimeout(bubbleTimeout);
    bubbleTimeout = setTimeout(() => bubble.classList.remove("is-visible"), duration);
  }

  function spawnParticle(emoji, count = 1) {
    if (reducedMotion) return;
    const SIZE = getSize();
    for (let i = 0; i < count; i++) {
      setTimeout(() => {
        const p = document.createElement("div");
        p.className = "panda-fx-particle";
        p.textContent = emoji;
        p.style.transform = `translate3d(${(curX + SIZE * 0.35 + (Math.random() * 24 - 12)).toFixed(1)}px, ${(curY + 6).toFixed(1)}px, 0)`;
        document.body.appendChild(p);
        setTimeout(() => p.remove(), 1200);
      }, i * 220);
    }
  }

  function clearPoseClasses() {
    el.classList.remove(
      "is-moving", "is-running", "is-waving", "is-dancing", "is-laughing",
      "is-sleeping", "is-surprised", "is-rolling", "is-somersault",
      "is-sitting", "is-hanging", "is-sliding", "is-peeking",
      "is-looking", "is-eating", "is-jumping"
    );
  }

  function startJump(toX, toY, height = 52, duration = 650, somersault = false) {
    if (reducedMotion) {
      curX = targetX = toX;
      curY = targetY = toY;
      return;
    }
    jumpFromX = curX;
    jumpFromY = curY;
    jumpToX = toX;
    jumpToY = toY;
    jumpHeight = height;
    jumpDuration = duration;
    jumpStart = performance.now();
    clearPoseClasses();
    el.classList.add(somersault ? "is-somersault" : "is-jumping");
  }

  function spawnTrail(x, y) {
    if (reducedMotion) return;
    const now = performance.now();
    if (now - lastTrailTime < 105) return;
    lastTrailTime = now;
    const SIZE = getSize();
    const dot = document.createElement("div");
    dot.className = "panda-fx-particle";
    const icons = ["✦", "❄", "✨"];
    dot.textContent = icons[Math.floor(Math.random() * icons.length)];
    dot.style.fontSize = "11px";
    dot.style.color = Math.random() > 0.5 ? "#ffd54f" : "#7dd3fc";
    dot.style.textShadow = "0 0 8px rgba(255, 213, 79, 0.7)";
    dot.style.transform = `translate3d(${(x + SIZE * 0.42).toFixed(1)}px, ${(y + SIZE * 0.65).toFixed(1)}px, 0)`;
    document.body.appendChild(dot);
    setTimeout(() => dot.remove(), 900);
  }

  // Initial greeting
  showBubble("Welcome to DIGIVOXEL — The Voice of Digital.", 3800);
  setTimeout(() => el.classList.remove("is-entering"), 900);

  // Non-repeating Random Antics Scheduler
  const ANTICS = [
    {
      id: "sitI",
      run() {
        const pos = getLetterPos(0.15, -0.92);
        startJump(pos.x, pos.y, 58, 680);
        setTimeout(() => {
          if (!isTapping && getWordRect()) {
            clearPoseClasses();
            el.classList.add("is-sitting", "is-waving");
            showBubble("10+ Brands Partnered", 2600);
          }
        }, 700);
      },
    },
    {
      id: "peekO",
      run() {
        const pos = getLetterPos(0.61, -0.88);
        targetX = pos.x; targetY = pos.y; lerpSpeed = 0.14;
        clearPoseClasses();
        el.classList.add("is-peeking", "is-looking");
        showBubble("Brand Strategy & Visual Identity ✨", 2200);
      },
    },
    {
      id: "hangX",
      run() {
        const pos = getLetterPos(0.74, -0.82);
        startJump(pos.x, pos.y, 78, 660, true);
        setTimeout(() => {
          if (!isTapping && getWordRect()) {
            clearPoseClasses();
            el.classList.add("is-hanging");
            showBubble("30+ Successful Projects Delivered", 2200);
          }
        }, 680);
      },
    },
    {
      id: "slideL",
      run() {
        const start = getLetterPos(0.92, -0.92);
        const end = getLetterPos(0.92, -0.35);
        startJump(start.x, start.y, 72, 560, true);
        setTimeout(() => {
          if (!isTapping && getWordRect()) {
            clearPoseClasses();
            el.classList.add("is-sliding");
            lerpSpeed = 0.09;
            targetX = end.x; targetY = end.y;
            showBubble("Discover → Strategize → Execute → Optimize", 2200);
          }
        }, 580);
      },
    },
    {
      id: "slideOSides",
      run() {
        const r = getWordRect();
        if (!r) return;
        const SIZE = getSize();
        const side = Math.random() > 0.5 ? 1 : -1;
        const topPos = getLetterPos(0.565, -0.92);
        startJump(topPos.x, topPos.y, 44, 500);
        setTimeout(() => {
          if (isTapping || !getWordRect()) return;
          clearPoseClasses();
          el.classList.add("is-sliding");
          lerpSpeed = 0.1;
          const midX = clamp(r.left + r.width * (side > 0 ? 0.64 : 0.49) - SIZE * 0.5, 4, window.innerWidth - SIZE - 4);
          const midY = clamp(r.top + r.height * 0.48 - SIZE * 0.5, 4, window.innerHeight - SIZE - 4);
          targetX = midX; targetY = midY;
          showBubble("100K+ Impressions Delivered 🚀", 2200);
        }, 520);
        setTimeout(() => {
          const r2 = getWordRect();
          if (isTapping || !r2) return;
          targetX = clamp(r2.left + r2.width * (side > 0 ? 0.6 : 0.53) - SIZE * 0.5, 4, window.innerWidth - SIZE - 4);
          targetY = clamp(r2.bottom - SIZE * 0.72, 4, window.innerHeight - SIZE - 4);
        }, 1020);
      },
    },
    {
      id: "dance",
      run() {
        const pos = getLetterPos(0.49, -0.92);
        targetX = pos.x; targetY = pos.y; lerpSpeed = 0.14;
        clearPoseClasses();
        el.classList.add("is-dancing");
        spawnParticle("🎵", 3);
        showBubble("Let's scale your brand together! ✨", 2600);
      },
    },
    {
      id: "roll",
      run() {
        const pos = getLetterPos(0.84, -0.92);
        clearPoseClasses();
        el.classList.add("is-rolling");
        lerpSpeed = 0.06;
        targetX = pos.x; targetY = pos.y;
      },
    },
    {
      id: "somersault",
      run() {
        const pos = getLetterPos(0.27, -0.92);
        startJump(pos.x, pos.y, 96, 780, true);
        spawnParticle("✨", 5);
        showBubble("Creative & Digital Growth Agency", 2200);
      },
    },
    {
      id: "eatBamboo",
      run() {
        const pos = getLetterPos(0.61, -0.9);
        targetX = pos.x; targetY = pos.y; lerpSpeed = 0.14;
        clearPoseClasses();
        el.classList.add("is-sitting", "is-eating");
        showBubble("Explore our SEO & Media Planning", 2200);
      },
    },
    {
      id: "blowKiss",
      run() {
        clearPoseClasses();
        el.classList.add("is-waving");
        spawnParticle("❤️", 3);
        showBubble("Explore our Work & Case Studies", 2800);
      },
    },
    {
      id: "laugh",
      run() {
        clearPoseClasses();
        el.classList.add("is-laughing");
        spawnParticle("😄", 2);
      },
    },
    {
      id: "sleep",
      run() {
        const pos = getLetterPos(0.15, -0.9);
        targetX = pos.x; targetY = pos.y; lerpSpeed = 0.1;
        clearPoseClasses();
        el.classList.add("is-sitting", "is-sleeping");
        spawnParticle("💤", 3);
      },
    },
    {
      id: "runLetters",
      run() {
        const pos = getLetterPos(Math.random() > 0.5 ? 0.92 : 0.17, -0.92);
        clearPoseClasses();
        el.classList.add("is-running");
        lerpSpeed = 0.11;
        targetX = pos.x; targetY = pos.y;
      },
    },
    {
      id: "celebrate",
      run() {
        startJump(curX, curY, 72, 480, true);
        setTimeout(() => !isTapping && startJump(curX, curY, 72, 480, false), 500);
        setTimeout(() => !isTapping && startJump(curX, curY, 82, 520, true), 1000);
        spawnParticle("🎉", 5);
        showBubble("Book a Discovery Call to get started!", 2400);
      },
    },
  ];

  let anticIndex = -1;
  let cursorActive = false;
  let cursorIdleTimer = null;

  function triggerNextAntic() {
    if (isTapping || cursorActive || reducedMotion || !getWordRect()) return;
    anticIndex = (anticIndex + 1) % ANTICS.length;
    ANTICS[anticIndex].run();
  }

  setTimeout(() => {
    el.classList.remove("is-waving");
    triggerNextAntic();
    setInterval(triggerNextAntic, 3600);
  }, 2400);

  let isHoveringPanda = false;
  let pauseUntil = 0;

  // Smoothly follow mouse while moving; pause 1.5s when cursor approaches so user can click easily; return to bottom-right when idle
  window.addEventListener(
    "pointermove",
    (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      hasMouse = true;
      if (!welcomed && voiceEnabled) welcomed = true;
      if (isTapping) return;

      const SIZE = getSize();
      const cx = curX + SIZE / 2;
      const cy = curY + SIZE / 2;
      const dist = Math.hypot(e.clientX - cx, e.clientY - cy);
      const now = performance.now();

      if (isHoveringPanda || dist < 95) {
        pauseUntil = now + 1500;
        cursorActive = false;
        targetX = curX;
        targetY = curY;
        clearPoseClasses();
        el.classList.add("is-waving");
        return;
      }

      if (now < pauseUntil) {
        cursorActive = false;
        targetX = curX;
        targetY = curY;
        return;
      }

      cursorActive = true;
      jumpStart = null;
      lerpSpeed = 0.1;
      clearPoseClasses();
      el.classList.add("is-moving");
      targetX = clamp(e.clientX + 24, 4, window.innerWidth - SIZE - 4);
      targetY = clamp(e.clientY + 24, 4, window.innerHeight - SIZE - 4);

      clearTimeout(cursorIdleTimer);
      cursorIdleTimer = setTimeout(() => {
        cursorActive = false;
        el.classList.remove("is-moving");
      }, 1200);
    },
    { passive: true }
  );

  el.addEventListener("pointerenter", () => {
    isHoveringPanda = true;
    pauseUntil = performance.now() + 1500;
    cursorActive = false;
    targetX = curX;
    targetY = curY;
    clearPoseClasses();
    el.classList.add("is-waving");
    showBubble("Hi! I'm DIGIVOXEL AI Assistant — Click to chat!", 2200);
  });

  el.addEventListener("pointerleave", () => {
    isHoveringPanda = false;
    pauseUntil = performance.now() + 600;
  });

  const GREETINGS = [
    "Welcome to DIGIVOXEL — The Voice of Digital.",
    "10+ Brands & 30+ Projects Delivered.",
    "Explore our Services, Process & Work!",
    "Book a Discovery Call to scale your brand!",
  ];
  let greetIdx = 0;

  el.addEventListener("click", (e) => {
    e.stopPropagation();
    window.dispatchEvent(new CustomEvent("dv-open-assistant"));
    if (!welcomed) {
      welcomed = true;
      speak("Hi! Welcome to DIGIVOXEL. Let me guide you!", "welcome");
    }
  });

  // Nav / Link click interaction
  document.addEventListener(
    "click",
    (e) => {
      if (
        e.target.closest("#panda-guide") ||
        e.target.closest("#panda-voice-toggle") ||
        e.target.closest("#dv-ai-panel") ||
        e.target.closest(".dv-select") ||
        e.target.closest("[data-contact-form]")
      ) return;
      const clickable = e.target.closest("header nav a, nav a, a[href]");
      if (!clickable) return;

      const SIZE = getSize();
      const rect = clickable.getBoundingClientRect();
      isTapping = true;
      jumpStart = null;
      lerpSpeed = 0.16;
      clearPoseClasses();
      el.classList.add("is-running");

      targetX = clamp(rect.left + rect.width / 2 - SIZE * 0.65, 4, window.innerWidth - SIZE - 4);
      targetY = clamp(rect.top + rect.height / 2 - SIZE * 0.4, 4, window.innerHeight - SIZE - 4);

      const rawLabel = (clickable.textContent || "").replace(/[→←↑↓]/g, "").replace(/\s+/g, " ").trim().slice(0, 60);
      const label = rawLabel ? rawLabel.charAt(0).toUpperCase() + rawLabel.slice(1).toLowerCase() : "";
      if (label) {
        showBubble(`Opening ${label} 🎋`, 1600);
        speak(`Opening ${label}`, rawLabel);
      } else if (!welcomed) {
        welcomed = true;
        speak("Hi! Welcome to DIGIVOXEL. Let me guide you!", "welcome");
      }

      const anchor = clickable.closest("a[href]");
      if (anchor && voiceEnabled && !e.metaKey && !e.ctrlKey && !e.shiftKey && anchor.target !== "_blank") {
        const href = anchor.getAttribute("href") || "";
        const isCrossPage = href && !href.startsWith("#") && !href.startsWith("/#") && !href.startsWith("mailto:") && !href.startsWith("tel:");
        if (isCrossPage && anchor.pathname !== window.location.pathname && rawLabel) {
          try { sessionStorage.setItem("pandaPlayClip", rawLabel); } catch {}
        }
      }

      clearTimeout(tapTimeout);
      setTimeout(() => {
        el.classList.remove("is-running");
        el.classList.add("is-tapping");
      }, 150);

      tapTimeout = setTimeout(() => {
        el.classList.remove("is-tapping");
        isTapping = false;
      }, 900);
    },
    { capture: true }
  );

  let lastTiltTransform = "";
  let lastPandaTransform = "";
  let lastBubbleTransform = "";
  function tick(now) {
    const SIZE = getSize();
    const r = getWordRect();

    if ((!r || hasMouse) && !isTapping && !cursorActive && !jumpStart && !isHoveringPanda && now >= pauseUntil) {
      targetX = window.innerWidth - SIZE - MARGIN;
      targetY = window.innerHeight - SIZE - MARGIN - 10;
      lerpSpeed = 0.12;
      if (Math.hypot(targetX - curX, targetY - curY) > 6) {
        el.classList.add("is-moving");
      } else {
        el.classList.remove("is-moving");
      }
    }

    if (jumpStart !== null) {
      const p = Math.min(1, (now - jumpStart) / jumpDuration);
      const easeP = 1 - Math.pow(1 - p, 2);
      curX = jumpFromX + (jumpToX - jumpFromX) * easeP;
      curY = jumpFromY + (jumpToY - jumpFromY) * easeP - Math.sin(p * Math.PI) * jumpHeight;
      targetX = jumpToX;
      targetY = jumpToY;
      if (p >= 1) {
        jumpStart = null;
        el.classList.remove("is-jumping", "is-somersault");
      }
    } else {
      const dx = targetX - curX;
      const dy = targetY - curY;
      curX += dx * lerpSpeed;
      curY += dy * lerpSpeed;
    }

    const dx = targetX - curX;
    if (
      el.classList.contains("is-moving") ||
      el.classList.contains("is-running") ||
      el.classList.contains("is-sliding") ||
      el.classList.contains("is-rolling") ||
      jumpStart !== null
    ) {
      if (dx > 12) facing = 1;
      else if (dx < -12) facing = -1;
    } else {
      facing = 1;
    }

    const tiltTransform = `scaleX(${facing})`;
    if (tiltTransform !== lastTiltTransform) { tiltEl.style.transform = tiltTransform; lastTiltTransform = tiltTransform; }
    const pandaTransform = `translate3d(${curX.toFixed(1)}px, ${curY.toFixed(1)}px, 0)`;
    if (pandaTransform !== lastPandaTransform) { el.style.transform = pandaTransform; lastPandaTransform = pandaTransform; }

    const minBubbleY = r && heroCopyDocBottom !== null ? Math.max(8, heroCopyDocBottom - scrollY + 8) : 8;
    const bx = clamp(curX - 24, 8, window.innerWidth - 260);
    const by = clamp(curY - 36, minBubbleY, window.innerHeight - 44);
    const bubbleTransform = `translate3d(${bx.toFixed(1)}px, ${by.toFixed(1)}px, 0)`;
    if (bubbleTransform !== lastBubbleTransform) { bubble.style.transform = bubbleTransform; lastBubbleTransform = bubbleTransform; }

    if (
      el.classList.contains("is-moving") ||
      el.classList.contains("is-running") ||
      el.classList.contains("is-sliding") ||
      el.classList.contains("is-rolling") ||
      jumpStart !== null
    ) {
      spawnTrail(curX, curY);
    }

    requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
})();
