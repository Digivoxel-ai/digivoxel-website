// DIGIVOXEL Interactive AI Website Assistant (Zero-server, Zero-paid-key RAG + Guided Tour + Voice + Lead Capture)
(function () {
  "use strict";

  const STORAGE_KEY = "dv_ai_assistant_state_v1";
  const WELCOME_TEXT =
    "Hi! Welcome to DIGIVOXEL. I'm your AI assistant. I can help you explore our company, understand our services, discover our work and answer any questions. Would you like me to take you on a quick website tour?";

  const SUGGESTED_ACTIONS = [
    "Explore DIGIVOXEL",
    "Tell me about the company",
    "Explore your services",
    "Show me your projects",
    "Explain your working process",
    "Contact your team",
  ];

  // Whitelisted navigation targets only (no arbitrary DOM/JS execution)
  const NAV_WHITELIST = {
    home: { path: "/", selector: "#hero", label: "Home" },
    about: { path: "/about/", selector: ".ab-hero", label: "About DIGIVOXEL" },
    "about-story": { path: "/about/", selector: ".ab-story", label: "Our Story" },
    "about-values": { path: "/about/", selector: ".ab-values", label: "What We Stand For" },
    services: { path: "/", selector: "#services", label: "Services" },
    "services-hub": { path: "/services/", selector: "main", label: "Services Directory" },
    process: { path: "/", selector: "#process", label: "How We Work" },
    cases: { path: "/", selector: "#cases", label: "Selected Work" },
    "cases-hub": { path: "/cases/", selector: "main", label: "Portfolio" },
    contact: { path: "/", selector: "#contact", label: "Contact" },
  };

  const TOUR_STEPS = [
    {
      target: "home",
      title: "Home & Brand Vision",
      text: "Welcome to DIGIVOXEL — The Voice of Digital. Here on our homepage, we introduce how we unite strategy, design, technology, and marketing to help brands grow.",
    },
    {
      target: "about",
      title: "About DIGIVOXEL",
      text: "This is our About page. Operating in India since 2019, DIGIVOXEL has partnered with 50+ brands across 220+ successful projects and 500M+ impressions — guided by Clarity, Craft, Honesty, and zero generic templates.",
    },
    {
      target: "services",
      title: "Our Core Services",
      text: "Here are our services: Branding, Brand Strategy, Visual Identity, Digital Marketing, Performance Marketing, Social Media Marketing, SEO & Growth, and Media Planning.",
    },
    {
      target: "process",
      title: "Our 4-Step Process",
      text: "We work in four clear stages: Discover your brand and audience, Strategize the channel and budget roadmap, Execute with craft, and Optimize using real data.",
    },
    {
      target: "cases",
      title: "Featured Portfolio Work",
      text: "Here is our selected work — including Alongside (Visual Identity), Hypertech (Digital Marketing), Redefine Flow (Brand Strategy), and Recap (Media Planning).",
    },
    {
      target: "contact",
      title: "Start Your Project",
      text: "Ready to collaborate? Right here in 'Tell us the goal', you can send us your brief, email anaganagadigivoxel@gmail.com, or call +91 89196 23252.",
    },
  ];

  const STOPWORDS = new Set([
    "a", "an", "and", "are", "as", "at", "be", "by", "for", "from", "has", "have",
    "how", "in", "is", "it", "of", "on", "or", "that", "the", "this", "to", "was",
    "we", "what", "when", "where", "which", "who", "why", "with", "you", "your",
    "me", "tell", "can", "about", "explain", "show", "do", "does", "please",
  ]);

  let kbIndex = null;
  let state = loadState();
  let recognition = null;
  let isListening = false;

  function loadState() {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          open: Boolean(parsed.open),
          minimized: Boolean(parsed.minimized),
          maximized: Boolean(parsed.maximized),
          muted: Boolean(parsed.muted),
          sessionId: parsed.sessionId || `dv_${Math.random().toString(36).slice(2, 10)}`,
          messages: Array.isArray(parsed.messages) && parsed.messages.length ? parsed.messages : [{ role: "bot", text: WELCOME_TEXT }],
          tourActive: Boolean(parsed.tourActive),
          tourPaused: Boolean(parsed.tourPaused),
          tourStep: Number.isInteger(parsed.tourStep) ? parsed.tourStep : 0,
          pendingNav: parsed.pendingNav || null,
        };
      }
    } catch {}
    return {
      open: false,
      minimized: false,
      maximized: false,
      muted: false,
      sessionId: `dv_${Math.random().toString(36).slice(2, 10)}`,
      messages: [{ role: "bot", text: WELCOME_TEXT }],
      tourActive: false,
      tourPaused: false,
      tourStep: 0,
      pendingNav: null,
    };
  }

  function saveState() {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
  }

  function tokenize(text) {
    return String(text || "")
      .toLowerCase()
      .replace(/[^a-z0-9\s]+/g, " ")
      .split(/\s+/)
      .filter((w) => w.length > 1 && !STOPWORDS.has(w));
  }

  async function ensureKB() {
    if (kbIndex) return kbIndex;
    try {
      const res = await fetch("/assets/data/knowledge-index.json");
      if (res.ok) kbIndex = await res.json();
    } catch {}
    return kbIndex;
  }

  function conciseText(text, maxSentences = 2) {
    const clean = String(text || "").replace(/\s+/g, " ").trim();
    const parts = clean.match(/[^.!?]+[.!?]+/g);
    if (!parts || parts.length <= maxSentences) return clean;
    return parts.slice(0, maxSentences).join(" ").trim();
  }

  function retrieveChunks(query, topK = 3) {
    if (!kbIndex || !Array.isArray(kbIndex.docs)) return [];
    const tokens = tokenize(query);
    if (!tokens.length) return [];
    const k1 = 1.4;
    const b = 0.75;
    const avgLen = kbIndex.avgLen || 40;
    const idf = kbIndex.idf || {};

    const scored = kbIndex.docs.map((doc) => {
      let score = 0;
      let matched = 0;
      const tf = doc.tf || {};
      const dl = doc.len || 20;
      for (const q of tokens) {
        const freq = tf[q] || 0;
        if (!freq) continue;
        matched += 1;
        const termIdf = idf[q] || 0.5;
        score += termIdf * ((freq * (k1 + 1)) / (freq + k1 * (1 - b + (b * dl) / avgLen)));
      }
      const lowerQ = query.toLowerCase();
      if (doc.title && lowerQ.includes(doc.title.toLowerCase())) {
        score += 2.8;
        matched += 1;
      }
      return { doc, score, matched };
    });

    return scored
      .filter((s) => s.matched >= 1 && s.score >= 1.85)
      .sort((a, b2) => b2.score - a.score)
      .slice(0, topK);
  }

  function stopSpeaking() {
    try {
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    } catch {}
  }

  function speakText(text) {
    if (state.muted || !("speechSynthesis" in window)) return;
    stopSpeaking();
    try {
      const utt = new SpeechSynthesisUtterance(text);
      utt.rate = 1.02;
      utt.pitch = 1.0;
      window.speechSynthesis.speak(utt);
    } catch {}
  }

  function clearSpotlight() {
    document.querySelectorAll(".dv-spotlight-active").forEach((el) => el.classList.remove("dv-spotlight-active"));
  }

  function executeControlledNav(navKey, customSelector) {
    const spec = NAV_WHITELIST[navKey];
    if (!spec) return;
    const targetPath = spec.path;
    const selector = customSelector || spec.selector;
    const currentPath = location.pathname.endsWith("/") ? location.pathname : `${location.pathname}/`;

    if (currentPath !== targetPath && !(targetPath === "/" && location.pathname === "/")) {
      state.pendingNav = { selector, navKey };
      saveState();
      location.href = targetPath + (selector.startsWith("#") ? selector : "");
      return;
    }

    const el = document.querySelector(selector);
    if (!el) return;
    clearSpotlight();
    // Expand static scroll sections on homepage before measuring
    document.querySelectorAll(".services.is-static, [data-stack].is-static, .flipbook.is-static, .gen-videos.is-static, .testimonials.is-static").forEach((s) => s.classList.remove("is-static"));
    requestAnimationFrame(() => {
      const top = el.getBoundingClientRect().top + window.scrollY - 76;
      window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
      el.classList.add("dv-spotlight-active");
      setTimeout(() => el.classList.remove("dv-spotlight-active"), 5500);
    });
  }

  function logQA(question, answer, confidence, unanswered) {
    try {
      fetch("/chat-log.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          session_id: state.sessionId,
          question,
          answer,
          route: location.pathname,
          confidence,
          unanswered,
        }),
      }).catch(() => {});
    } catch {}
  }

  function detectIntentAndRespond(rawText) {
    const q = rawText.trim();
    const low = q.toLowerCase();

    // 1. Tour trigger
    if (
      low.includes("explain everything") ||
      low.includes("website tour") ||
      low.includes("quick tour") ||
      low === "explore digivoxel" ||
      low === "tour"
    ) {
      startTour(0);
      return null;
    }

    if (state.tourActive && (low === "resume tour" || low === "continue tour" || low === "resume")) {
      state.tourPaused = false;
      goToTourStep(state.tourStep);
      return null;
    }

    // 2. Lead generation / project inquiry intent
    if (
      low.includes("grow my business") ||
      low.includes("start a project") ||
      low.includes("start your project") ||
      low.includes("hire") ||
      low.includes("quote") ||
      low.includes("enquiry") ||
      low.includes("inquiry") ||
      low === "contact your team"
    ) {
      executeControlledNav("contact");
      return {
        text: "Great! I'd be happy to help you connect with our team. You can share your project details right here below (or use our Contact form on the page):",
        navKey: "contact",
        showLeadForm: true,
        confidence: 1,
      };
    }

    // 3. Process intent
    if (low.includes("process") || low.includes("how do you work") || low.includes("workflow")) {
      executeControlledNav("process");
      return {
        text: "We work in 4 steps: 01 Discover, 02 Strategize, 03 Execute, and 04 Optimize.",
        navKey: "process",
        confidence: 0.95,
      };
    }

    // 4. Portfolio / Projects exploration
    if (low.includes("project") || low.includes("portfolio") || low.includes("case stud") || low.includes("previous work") || low === "show me your projects") {
      const hits = retrieveChunks(q, 2).filter((h) => h.doc.category === "portfolio");
      if (hits.length) {
        const c = hits[0].doc;
        NAV_WHITELIST[`case-${c.slug}`] = { path: c.route, selector: "main", label: c.title };
        executeControlledNav(`case-${c.slug}`);
        return {
          text: `${c.title}: ${conciseText(c.text, 2)}`,
          navKey: `case-${c.slug}`,
          confidence: 0.9,
        };
      }
      executeControlledNav("cases");
      return {
        text: "Our featured work includes Alongside, Hypertech, Redefine Flow, Recap, and Lumina Legal.",
        navKey: "cases",
        confidence: 0.9,
      };
    }

    // 5. About / Company
    if (low === "tell me about the company" || low.includes("about digivoxel") || low.includes("what is digivoxel")) {
      executeControlledNav("about");
      return {
        text: "Anaganaga DIGIVOXEL is a creative and digital growth agency in India (since 2019), with 50+ brands, 220+ projects, and 500M+ impressions.",
        navKey: "about",
        confidence: 0.95,
      };
    }

    // 6. Services exploration (general or specific service)
    if (low === "explore your services" || low === "what services do you provide?" || low === "services") {
      executeControlledNav("services");
      return {
        text: "We offer Brand Strategy, Visual Identity, Digital Marketing, Performance Ads, Social Media, SEO & Growth, and Media Planning.",
        navKey: "services",
        confidence: 0.95,
      };
    }

    // 7. RAG Search over Knowledge Base
    const hits = retrieveChunks(q, 3);
    if (hits.length) {
      const top = hits[0];
      const doc = top.doc;
      let navKey = null;
      if (doc.category === "service" && doc.slug) {
        navKey = `svc-${doc.slug}`;
        NAV_WHITELIST[navKey] = { path: doc.route, selector: "main", label: doc.title };
        executeControlledNav(navKey);
        return {
          text: `${doc.title}: ${conciseText(doc.short || doc.text, 2)}`,
          navKey,
          confidence: top.score,
        };
      }
      if (doc.category === "portfolio" && doc.slug) {
        navKey = `case-${doc.slug}`;
        NAV_WHITELIST[navKey] = { path: doc.route, selector: "main", label: doc.title };
        executeControlledNav(navKey);
      } else if (doc.route === "/about/") {
        navKey = doc.section === "ab-values" ? "about-values" : "about";
        executeControlledNav(navKey);
      } else if (doc.route === "/#contact") {
        navKey = "contact";
        executeControlledNav("contact");
      } else if (doc.route === "/#process") {
        navKey = "process";
        executeControlledNav("process");
      }

      return {
        text: conciseText(doc.text, 2),
        navKey,
        confidence: top.score,
      };
    }

    // 8. Strict company-only scope guard (never answer unrelated/off-topic questions)
    return {
      text: "I can only answer questions related to DIGIVOXEL, our services, process, work, or contacting our team.",
      navKey: null,
      showLeadForm: false,
      unanswered: true,
      confidence: 0,
    };
  }

  function startTour(stepIndex = 0) {
    state.tourActive = true;
    state.tourPaused = false;
    goToTourStep(stepIndex);
  }

  function goToTourStep(index) {
    const idx = Math.max(0, Math.min(TOUR_STEPS.length - 1, index));
    state.tourStep = idx;
    const step = TOUR_STEPS[idx];
    const msg = `Tour (Section ${idx + 1} of ${TOUR_STEPS.length} — ${step.title}):\n${step.text}`;
    addBotMessage(msg, { navKey: step.target });
    saveState();
    renderTourBar();
    executeControlledNav(step.target);
    speakText(step.text);
  }

  function addBotMessage(text, opts = {}) {
    state.messages.push({
      role: "bot",
      text,
      navKey: opts.navKey || null,
      showLeadForm: Boolean(opts.showLeadForm),
    });
    saveState();
    renderMessages();
  }

  // ---- UI Rendering ----
  let ui = {};

  function buildUI() {
    if (document.getElementById("dv-ai-panel")) return;

    const panel = document.createElement("aside");
    panel.id = "dv-ai-panel";
    panel.className = "dv-ai-panel";
    panel.setAttribute("aria-label", "DIGIVOXEL Interactive AI Assistant");
    panel.innerHTML = `
      <div class="dv-ai-header">
        <div class="dv-ai-title">
          <img class="dv-ai-avatar" src="/assets/img/panda-christmas.png" width="34" height="34" alt="" />
          <div>
            <strong>DIGIVOXEL AI</strong>
            <span>Interactive Website Guide</span>
          </div>
        </div>
        <div class="dv-ai-controls">
          <button type="button" class="dv-ai-iconbtn" data-ai-mute title="Mute / Unmute Voice">&#128266;</button>
          <button type="button" class="dv-ai-iconbtn" data-ai-clear title="Clear Chat">&#128465;</button>
          <button type="button" class="dv-ai-iconbtn" data-ai-min title="Minimize">&#8211;</button>
          <button type="button" class="dv-ai-iconbtn" data-ai-max title="Maximize">&#9723;</button>
          <button type="button" class="dv-ai-iconbtn" data-ai-close title="Close">&times;</button>
        </div>
      </div>
      <div class="dv-ai-tour" data-ai-tour>
        <div class="dv-ai-tour-top">
          <span data-tour-progress>Section 1 of 6</span>
          <span data-tour-status>Guided Tour</span>
        </div>
        <div class="dv-ai-tour-btns">
          <button type="button" data-tour-prev>Previous</button>
          <button type="button" class="primary" data-tour-next>Next</button>
          <button type="button" data-tour-pause>Pause</button>
          <button type="button" data-tour-skip>Skip</button>
        </div>
      </div>
      <div class="dv-ai-messages" data-ai-messages></div>
      <div class="dv-ai-chips" data-ai-chips></div>
      <form class="dv-ai-inputbar" data-ai-form>
        <button type="button" class="dv-ai-iconbtn" data-ai-mic title="Voice Input">&#127908;</button>
        <input type="text" data-ai-input placeholder="Ask about DIGIVOXEL, services, work..." autocomplete="off" />
        <button type="submit" class="dv-ai-send">Send</button>
      </form>
    `;

    document.body.appendChild(panel);

    ui = {
      panel,
      messages: panel.querySelector("[data-ai-messages]"),
      chips: panel.querySelector("[data-ai-chips]"),
      form: panel.querySelector("[data-ai-form]"),
      input: panel.querySelector("[data-ai-input]"),
      tour: panel.querySelector("[data-ai-tour]"),
      tourProgress: panel.querySelector("[data-tour-progress]"),
      tourStatus: panel.querySelector("[data-tour-status]"),
      tourPause: panel.querySelector("[data-tour-pause]"),
      muteBtn: panel.querySelector("[data-ai-mute]"),
      micBtn: panel.querySelector("[data-ai-mic]"),
    };

    ui.chips.innerHTML = SUGGESTED_ACTIONS.map(
      (label) => `<button type="button" class="dv-ai-chip">${label}</button>`
    ).join("");

    const openAssistant = () => {
      state.open = true;
      state.minimized = false;
      syncPanelState();
    };
    window.addEventListener("dv-open-assistant", openAssistant);
    panel.querySelector("[data-ai-close]").addEventListener("click", () => {
      state.open = false;
      stopSpeaking();
      syncPanelState();
    });
    panel.querySelector("[data-ai-min]").addEventListener("click", () => {
      state.minimized = !state.minimized;
      syncPanelState();
    });
    panel.querySelector("[data-ai-max]").addEventListener("click", () => {
      state.maximized = !state.maximized;
      state.minimized = false;
      syncPanelState();
    });
    panel.querySelector("[data-ai-clear]").addEventListener("click", () => {
      stopSpeaking();
      state.messages = [{ role: "bot", text: WELCOME_TEXT }];
      state.tourActive = false;
      state.tourPaused = false;
      saveState();
      renderTourBar();
      renderMessages();
    });

    ui.muteBtn.addEventListener("click", () => {
      state.muted = !state.muted;
      if (state.muted) stopSpeaking();
      ui.muteBtn.innerHTML = state.muted ? "&#128263;" : "&#128266;";
      saveState();
    });

    ui.chips.addEventListener("click", (e) => {
      const btn = e.target.closest(".dv-ai-chip");
      if (btn) handleUserMessage(btn.textContent);
    });

    ui.form.addEventListener("submit", (e) => {
      e.preventDefault();
      const val = ui.input.value.trim();
      if (!val) return;
      ui.input.value = "";
      handleUserMessage(val);
    });

    panel.querySelector("[data-tour-prev]").addEventListener("click", () => goToTourStep(state.tourStep - 1));
    panel.querySelector("[data-tour-next]").addEventListener("click", () => {
      if (state.tourStep >= TOUR_STEPS.length - 1) {
        state.tourActive = false;
        saveState();
        renderTourBar();
        addBotMessage("Tour complete! Feel free to ask any questions or submit your project details.");
      } else {
        goToTourStep(state.tourStep + 1);
      }
    });
    ui.tourPause.addEventListener("click", () => {
      state.tourPaused = !state.tourPaused;
      if (state.tourPaused) stopSpeaking();
      saveState();
      renderTourBar();
    });
    panel.querySelector("[data-tour-skip]").addEventListener("click", () => {
      state.tourActive = false;
      state.tourPaused = false;
      stopSpeaking();
      saveState();
      renderTourBar();
    });

    setupVoice();
    setupWakeWordVoice();
    syncPanelState();
    renderTourBar();
    renderMessages();
  }

  function showPandaBubble(text, ms = 5500) {
    const b = document.getElementById("panda-guide-bubble");
    if (!b) return;
    b.textContent = text;
    b.classList.add("is-visible");
    clearTimeout(b._wakeTimer);
    b._wakeTimer = setTimeout(() => b.classList.remove("is-visible"), ms);
  }

  async function handleSpokenWithoutOpening(queryText) {
    await ensureKB();
    stopSpeaking();
    const low = queryText.toLowerCase();
    // If asking for full company overview / tour, explain aloud step-by-step without opening chat panel
    if (low.includes("explain everything") || low.includes("tour") || low.includes("explain about digivoxel")) {
      const overview =
        "Hi! Welcome to DIGIVOXEL — The Voice of Digital. Operating in India since 2019, we have partnered with 50 plus brands across 220 plus projects and 500 million plus impressions. " +
        "We offer Brand Strategy, Visual Identity, Digital Marketing, Performance Ads, Social Media, SEO and Growth, and Media Planning — following our four-step process: Discover, Strategize, Execute, and Optimize.";
      executeControlledNav("about");
      showPandaBubble("Explaining DIGIVOXEL...", 6500);
      addBotMessage(overview, { navKey: "about" });
      logQA(queryText, overview, 1, false);
      speakText(overview);
      return;
    }

    const reply = detectIntentAndRespond(queryText);
    if (!reply) return;
    showPandaBubble(reply.text.slice(0, 140) + (reply.text.length > 140 ? "..." : ""), 6000);
    addBotMessage(reply.text, { navKey: reply.navKey, showLeadForm: reply.showLeadForm });
    logQA(queryText, reply.text, reply.confidence || 0, Boolean(reply.unanswered));
    speakText(reply.text);
  }

  function setupWakeWordVoice() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return;

    let wakeEnabled = false;
    try {
      wakeEnabled = localStorage.getItem("dv_hey_panda_wake") === "on";
    } catch {}

    const askBtn = document.createElement("button");
    askBtn.id = "dv-ask-pill";
    askBtn.type = "button";
    askBtn.className = "dv-wake-btn";
    askBtn.style.left = "332px";
    askBtn.innerHTML = `<span>💬 Ask AI</span>`;
    askBtn.addEventListener("click", () => window.dispatchEvent(new CustomEvent("dv-open-assistant")));
    document.body.appendChild(askBtn);

    const wakeBtn = document.createElement("button");
    wakeBtn.id = "dv-wake-toggle";
    wakeBtn.type = "button";
    wakeBtn.className = "dv-wake-btn";
    wakeBtn.innerHTML = `<span class="dv-wake-dot"></span><span class="dv-wake-label">Hey Panda: OFF</span>`;
    document.body.appendChild(wakeBtn);

    let wakeRec = null;
    const renderWakeBtn = () => {
      wakeBtn.classList.toggle("is-listening", wakeEnabled);
      wakeBtn.querySelector(".dv-wake-label").textContent = wakeEnabled ? 'Listening ("Hey Panda")' : "Hey Panda: OFF";
    };

    const startWakeListener = () => {
      if (!wakeEnabled) return;
      try {
        if (wakeRec) wakeRec.stop();
      } catch {}
      wakeRec = new SR();
      wakeRec.lang = "en-IN";
      wakeRec.continuous = true;
      wakeRec.interimResults = false;
      wakeRec.onresult = (event) => {
        const last = event.results[event.results.length - 1];
        if (!last || !last.isFinal) return;
        const transcript = (last[0]?.transcript || "").trim();
        const match = transcript.match(/(?:hey\s+(?:panda|siri|digivoxel|digi\s*voxel)|ok\s+panda)[,\s]*(.*)/i);
        if (!match) return;
        const query = (match[1] || "").trim() || "explain about digivoxel";
        handleSpokenWithoutOpening(query);
      };
      wakeRec.onend = () => {
        if (wakeEnabled && !isListening) {
          setTimeout(() => { if (wakeEnabled) startWakeListener(); }, 350);
        }
      };
      wakeRec.onerror = (ev) => {
        if (ev.error === "not-allowed" || ev.error === "service-not-allowed") {
          wakeEnabled = false;
          try { localStorage.setItem("dv_hey_panda_wake", "off"); } catch {}
          renderWakeBtn();
        }
      };
      try {
        wakeRec.start();
      } catch {}
    };

    wakeBtn.addEventListener("click", () => {
      wakeEnabled = !wakeEnabled;
      try { localStorage.setItem("dv_hey_panda_wake", wakeEnabled ? "on" : "off"); } catch {}
      renderWakeBtn();
      if (wakeEnabled) {
        startWakeListener();
        showPandaBubble('Say "Hey Panda, explain about DIGIVOXEL"', 4000);
      } else {
        try { if (wakeRec) wakeRec.stop(); } catch {}
        stopSpeaking();
      }
    });

    renderWakeBtn();
    if (wakeEnabled) {
      // Browser requires a user gesture before opening mic; resume on first interaction
      const resumeOnce = () => {
        if (wakeEnabled) startWakeListener();
        window.removeEventListener("pointerdown", resumeOnce);
      };
      window.addEventListener("pointerdown", resumeOnce, { once: true });
    }
  }

  function setupVoice() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      ui.micBtn.style.display = "none";
      return;
    }
    recognition = new SR();
    recognition.lang = "en-IN";
    recognition.interimResults = false;
    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || "";
      if (transcript.trim()) handleUserMessage(transcript.trim());
    };
    recognition.onend = () => {
      isListening = false;
      ui.micBtn.classList.remove("is-active");
    };
    recognition.onerror = () => {
      isListening = false;
      ui.micBtn.classList.remove("is-active");
    };
    ui.micBtn.addEventListener("click", () => {
      stopSpeaking();
      if (isListening) {
        recognition.stop();
        return;
      }
      try {
        isListening = true;
        ui.micBtn.classList.add("is-active");
        recognition.start();
      } catch {
        isListening = false;
        ui.micBtn.classList.remove("is-active");
      }
    });
  }

  function syncPanelState() {
    ui.panel.classList.toggle("is-open", state.open);
    ui.panel.classList.toggle("is-minimized", state.minimized);
    ui.panel.classList.toggle("is-maximized", state.maximized);
    const panda = document.getElementById("panda-guide");
    if (panda) panda.style.display = state.open ? "none" : "";
    ui.muteBtn.innerHTML = state.muted ? "&#128263;" : "&#128266;";
    saveState();
  }

  function renderTourBar() {
    if (!ui.tour) return;
    ui.tour.classList.toggle("is-active", state.tourActive);
    if (!state.tourActive) return;
    ui.tourProgress.textContent = `Section ${state.tourStep + 1} of ${TOUR_STEPS.length}`;
    ui.tourStatus.textContent = state.tourPaused ? "Paused" : TOUR_STEPS[state.tourStep].title;
    ui.tourPause.textContent = state.tourPaused ? "Resume" : "Pause";
  }

  function renderMessages() {
    if (!ui.messages) return;
    ui.messages.innerHTML = "";
    state.messages.forEach((m) => {
      const div = document.createElement("div");
      div.className = `dv-msg ${m.role}`;
      div.textContent = m.text;
      ui.messages.appendChild(div);

      if (m.showLeadForm) {
        ui.messages.appendChild(buildLeadCard());
      }
    });
    ui.messages.scrollTop = ui.messages.scrollHeight;
  }

  function buildLeadCard() {
    const card = document.createElement("form");
    card.className = "dv-ai-lead";
    card.innerHTML = `
      <input name="name" placeholder="Your Name *" required />
      <input name="business" placeholder="Business / Brand Name" />
      <input name="email" type="email" placeholder="Email Address *" required />
      <input name="phone" placeholder="Phone Number" />
      <select name="service">
        <option value="">Select Service (optional)</option>
        <option value="branding">Branding</option>
        <option value="brand-strategy">Brand Strategy</option>
        <option value="visual-identity">Visual Identity</option>
        <option value="digital-marketing">Digital Marketing</option>
        <option value="performance-marketing">Performance Marketing</option>
        <option value="social-media-marketing">Social Media Marketing</option>
        <option value="seo">SEO &amp; Growth</option>
        <option value="media-planning">Media Planning</option>
      </select>
      <textarea name="requirements" rows="2" placeholder="Project requirements *" required></textarea>
      <button type="submit">Submit Enquiry</button>
      <div class="dv-lead-status" style="font-size:11.5px;color:#fb4930;"></div>
    `;
    card.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(card);
      const statusEl = card.querySelector(".dv-lead-status");
      const businessName = (fd.get("business") || "").toString().trim();
      const reqText = (fd.get("requirements") || "").toString().trim();
      const postData = new FormData();
      postData.append("name", fd.get("name"));
      postData.append("email", fd.get("email"));
      postData.append("phone", fd.get("phone") || "");
      postData.append("service", fd.get("service") || "");
      postData.append("message", businessName ? `Business: ${businessName}\n${reqText}` : reqText);

      statusEl.textContent = "Sending enquiry...";
      try {
        const res = await fetch("/contact.php", { method: "POST", body: postData, headers: { Accept: "application/json" } });
        const json = await res.json().catch(() => ({}));
        if (res.ok && json.ok) {
          statusEl.style.color = "#34d399";
          statusEl.textContent = "Enquiry received! Our team will reply shortly.";
          card.reset();
        } else {
          statusEl.textContent = json.error || "Please use the Contact section on the page to submit.";
        }
      } catch {
        statusEl.textContent = "Submitted locally — on live digivoxel.in this delivers directly to our team inbox.";
      }
    });
    return card;
  }

  async function handleUserMessage(text) {
    stopSpeaking();
    // Interrupt active tour smoothly if visitor asks a question mid-tour
    if (state.tourActive && !["next", "previous", "skip", "pause", "resume"].includes(text.toLowerCase())) {
      state.tourPaused = true;
      renderTourBar();
    }

    state.messages.push({ role: "user", text });
    saveState();
    renderMessages();

    const typing = document.createElement("div");
    typing.className = "dv-typing";
    typing.textContent = "DIGIVOXEL AI is thinking...";
    ui.messages.appendChild(typing);
    ui.messages.scrollTop = ui.messages.scrollHeight;

    await ensureKB();
    setTimeout(() => {
      typing.remove();
      const reply = detectIntentAndRespond(text);
      if (!reply) return;
      const finalText =
        state.tourActive && state.tourPaused
          ? `${reply.text}\n\n(Tour paused at Section ${state.tourStep + 1} — click "Resume" above whenever you'd like to continue.)`
          : reply.text;
      addBotMessage(finalText, { navKey: reply.navKey, showLeadForm: reply.showLeadForm });
      logQA(text, reply.text, reply.confidence || 0, Boolean(reply.unanswered));
      speakText(reply.text);
    }, 220);
  }

  function init() {
    buildUI();
    ensureKB();
    if (state.pendingNav) {
      const pending = state.pendingNav;
      state.pendingNav = null;
      saveState();
      setTimeout(() => {
        const el = document.querySelector(pending.selector);
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "start" });
          el.classList.add("dv-spotlight-active");
          setTimeout(() => el.classList.remove("dv-spotlight-active"), 5500);
        }
      }, 350);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
