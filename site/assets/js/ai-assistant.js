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
    "What makes DIGIVOXEL different?",
    "Who is the founder?",
    "What are your achievements?",
    "What is your mission and vision?",
    "Do you work with startups?",
    "What is your pricing?",
    "What is your privacy policy?",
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
    privacy: { path: "/privacy/", selector: "main", label: "Privacy Policy" },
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
    "me", "my", "tell", "can", "could", "would", "about", "explain", "show",
    "give", "do", "does", "did", "please", "today", "write", "any", "some", "all", "more",
    "want", "know", "need", "like",
  ]);

  let kbIndex = null;
  let voiceMap = null;
  let currentBotAudio = null;
  const sharedBotAudio = typeof Audio !== "undefined" ? new Audio() : null;
  if (sharedBotAudio) sharedBotAudio.preload = "auto";
  let state = loadState();
  let recognition = null;
  let isListening = false;
  let sendAfterRecognitionStop = false;
  let activeWakeRec = null;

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
          pendingSpeech: typeof parsed.pendingSpeech === "string" ? parsed.pendingSpeech : "",
          context: parsed.context && typeof parsed.context === "object"
            ? parsed.context
            : { lastTopic: null, lastCategory: null, lastEntities: [], lastDocId: null },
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
      pendingSpeech: "",
      context: { lastTopic: null, lastCategory: null, lastEntities: [], lastDocId: null },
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
    if (kbIndex && voiceMap) return kbIndex;
    try {
      const [kbRes, vmRes] = await Promise.all([
        kbIndex ? Promise.resolve(null) : fetch("/assets/data/knowledge-index.json"),
        voiceMap ? Promise.resolve(null) : fetch("/assets/data/ai-voice-map.json"),
      ]);
      if (kbRes && kbRes.ok) kbIndex = await kbRes.json();
      if (vmRes && vmRes.ok) voiceMap = await vmRes.json();
    } catch {}
    return kbIndex;
  }

  async function clipKeyForText(text) {
    return String(text || "").replace(/\s+/g, " ").trim().toLowerCase();
  }

  function conciseText(text, maxSentences = 2) {
    const clean = String(text || "")
      .replace(/\*\*([^*]+)\*\*/g, "$1")
      .replace(/__([^_]+)__/g, "$1")
      .replace(/`([^`]+)`/g, "$1")
      .replace(/\s+/g, " ")
      .trim();
    const parts = clean.split(/(?<=[.!?])\s+(?=[A-Z0-9"'])/);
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
      .filter((s) => (tokens.length >= 2 ? (s.matched >= 2 && s.score >= 2.2) || (s.matched >= 1 && s.score >= 3.2) : s.matched >= 1 && s.score >= 1.8))
      .sort((a, b2) => b2.score - a.score)
      .slice(0, topK);
  }

  function isVoiceEnabled() {
    if (window.__dvVoice && typeof window.__dvVoice.isEnabled === "function") {
      return window.__dvVoice.isEnabled();
    }
    return !state.muted;
  }

  function humanizeForSpeech(text) {
    return String(text || "")
      .replace(/\bDIGIVOXEL\b/g, "Digivoxel")
      .replace(/\bDigiVoxel\b/g, "Digivoxel")
      .replace(/\bANAGANAGA\b/g, "Anaganaga")
      .replace(/\bUI\/UX\b/gi, "user interface and user experience")
      .replace(/\b(\d+)M\+/gi, "$1 million plus")
      .replace(/\b(\d+)\+/g, "$1 plus")
      .replace(/\b0([1-9])\s+/g, "$1, ")
      .replace(/\b([1-9])\)\s*/g, "$1, ")
      .replace(/[—–]/g, ", ")
      .replace(/\s+/g, " ")
      .trim();
  }

  let cachedVoice = null;
  function pickPleasantVoice() {
    if (!("speechSynthesis" in window)) return null;
    const voices = window.speechSynthesis.getVoices() || [];
    if (!voices.length) return cachedVoice;
    const neerja = voices.find((v) => /neerja/i.test(v.name || ""));
    cachedVoice = neerja || null;
    return cachedVoice;
  }

  if ("speechSynthesis" in window) {
    try {
      pickPleasantVoice();
      window.speechSynthesis.addEventListener("voiceschanged", pickPleasantVoice);
    } catch {}
  }

  function setVoiceBarState(mode, labelText, pendingAudioUrl) {
    if (!ui.voiceBar || !ui.voiceBarText) return;
    ui.voiceBar.classList.remove("is-speaking", "is-listening");
    if (ui.stopBtn) {
      ui.stopBtn.textContent = pendingAudioUrl ? "▶ Play Answer" : "Stop";
      ui.stopBtn.dataset.pendingUrl = pendingAudioUrl || "";
      ui.stopBtn.classList.toggle("is-play", Boolean(pendingAudioUrl));
    }
    if (mode === "speaking") {
      ui.voiceBar.classList.add("is-speaking");
      ui.voiceBarText.textContent = labelText || "DIGIVOXEL AI is speaking...";
    } else if (mode === "listening") {
      ui.voiceBar.classList.add("is-listening");
      ui.voiceBarText.textContent = labelText || "Listening... speak now";
    }
  }

  function stopSpeaking() {
    try {
      if (currentBotAudio) {
        currentBotAudio.pause();
        currentBotAudio.currentTime = 0;
        currentBotAudio = null;
      }
      if (window.__dvVoice && typeof window.__dvVoice.stop === "function") {
        window.__dvVoice.stop();
      }
      if ("speechSynthesis" in window && (window.speechSynthesis.speaking || window.speechSynthesis.pending)) {
        window.speechSynthesis.cancel();
      }
    } catch {}
    if (!isListening) setVoiceBarState("idle", "");
  }

  function speakWithTTS(text) {
    if (!isVoiceEnabled() || !text || !("speechSynthesis" in window)) return;
    const voice = pickPleasantVoice();
    if (!voice) return;
    try {
      if (window.speechSynthesis.paused) window.speechSynthesis.resume();
      const spoken = humanizeForSpeech(text);
      const utt = new SpeechSynthesisUtterance(spoken);
      utt.voice = voice;
      utt.rate = 0.98;
      utt.pitch = 1.0;
      utt.volume = 0.96;
      utt.onstart = () => setVoiceBarState("speaking", "DIGIVOXEL AI is speaking...");
      utt.onend = () => { if (!isListening) setVoiceBarState("idle", ""); };
      utt.onerror = () => { if (!isListening) setVoiceBarState("idle", ""); };
      setVoiceBarState("speaking", "DIGIVOXEL AI is speaking...");
      window.speechSynthesis.speak(utt);
    } catch {}
  }

  function playAudioUrl(url, fallbackText) {
    if (!sharedBotAudio || !url) return;
    currentBotAudio = sharedBotAudio;
    sharedBotAudio.src = url;
    sharedBotAudio.volume = 0.96;
    sharedBotAudio.onplay = () => setVoiceBarState("speaking", "DIGIVOXEL AI is speaking...");
    sharedBotAudio.onended = () => {
      if (currentBotAudio === sharedBotAudio) currentBotAudio = null;
      if (!isListening) setVoiceBarState("idle", "");
    };
    sharedBotAudio.onerror = () => {
      if (currentBotAudio === sharedBotAudio) currentBotAudio = null;
      if (!isListening) setVoiceBarState("idle", "");
    };
    setVoiceBarState("speaking", "DIGIVOXEL AI is speaking...");
    const p = sharedBotAudio.play();
    if (p && typeof p.catch === "function") {
      p.catch(() => {
        if (currentBotAudio === sharedBotAudio) currentBotAudio = null;
        // Browser blocked autoplay after page reload — show Play button + play on next interaction
        setVoiceBarState("speaking", "Click Play to hear Neerja", url);
        const unlockAndPlay = () => {
          window.removeEventListener("pointerdown", unlockAndPlay);
          if (ui.stopBtn && ui.stopBtn.dataset.pendingUrl === url) {
            playAudioUrl(url, fallbackText);
          }
        };
        window.addEventListener("pointerdown", unlockAndPlay, { once: true });
        if (fallbackText) speakWithTTS(fallbackText);
      });
    }
  }

  function speakText(text) {
    if (!isVoiceEnabled() || !text) return;
    stopSpeaking();
    const key = String(text || "").replace(/\s+/g, " ").trim().toLowerCase();
    const url = voiceMap && key ? voiceMap[key] : "";
    if (url && sharedBotAudio) {
      playAudioUrl(url, text);
      return;
    }
    if (!voiceMap) {
      ensureKB().then(() => {
        const retryUrl = voiceMap && key ? voiceMap[key] : "";
        if (retryUrl) playAudioUrl(retryUrl, text);
        else speakWithTTS(text);
      });
      return;
    }
    speakWithTTS(text);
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
      const nextUrl = targetPath + (selector.startsWith("#") ? selector : "");
      setTimeout(() => {
        location.href = nextUrl;
      }, 40);
      return true;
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

  const SERVICE_LIST = [
    { slug: "brand-strategy", name: "Brand Strategy" },
    { slug: "visual-identity", name: "Visual Identity" },
    { slug: "digital-marketing", name: "Digital Marketing" },
    { slug: "performance-marketing", name: "Performance Ads" },
    { slug: "social-media-marketing", name: "Social Media" },
    { slug: "seo", name: "SEO & Growth" },
    { slug: "media-planning", name: "Media Planning" },
  ];

  function getDocByIdOrSlug(idOrSlug) {
    if (!kbIndex || !Array.isArray(kbIndex.docs) || !idOrSlug) return null;
    return (
      kbIndex.docs.find((d) => d.id === idOrSlug || d.slug === idOrSlug || `svc-${d.slug}` === idOrSlug || `case-${d.slug}` === idOrSlug) ||
      null
    );
  }

  function formatServiceReply(doc, low) {
    if (!doc) return "";
    if (low.includes("include") || low.includes("deliverable") || low.includes("cover")) {
      const items = (doc.covers || []).slice(0, 5).join(", ");
      return items
        ? `Certainly! Our ${doc.title} service covers ${items}. Would you like to know how we get started?`
        : `${doc.title}: ${conciseText(doc.intro || doc.text, 2)}`;
    }
    if (low.includes("approach") || low.includes("process") || low.includes("how")) {
      const steps = (doc.approach || []).slice(0, 2).join(" ");
      return steps
        ? `Here's how we approach ${doc.title}: ${steps}`
        : `${doc.title}: ${conciseText(doc.intro || doc.text, 2)}`;
    }
    return `Certainly! ${doc.title} is all about ${conciseText(doc.short || doc.intro || doc.text, 2)} ${(doc.covers && doc.covers.length) ? `It includes ${doc.covers.slice(0, 3).join(", ")}.` : ""}`.trim();
  }

  function resolveOrdinalIndex(low, total) {
    if (!total) return -1;
    const words = [
      ["first", "1st", "one", "number 1", "option 1"],
      ["second", "2nd", "two", "number 2", "option 2"],
      ["third", "3rd", "three", "number 3", "option 3"],
      ["fourth", "4th", "four", "number 4", "option 4"],
      ["fifth", "5th", "five", "number 5", "option 5"],
      ["sixth", "6th", "six", "number 6", "option 6"],
      ["seventh", "7th", "seven", "number 7", "option 7"],
    ];
    for (let i = 0; i < words.length && i < total; i += 1) {
      if (words[i].some((w) => new RegExp(`\\b${w}\\b`, "i").test(low))) return i;
    }
    if (/\blast(\s+one)?\b/i.test(low)) return total - 1;
    return -1;
  }

  function resolveFollowUp(low) {
    const ctx = state.context || {};
    const entities = Array.isArray(ctx.lastEntities) ? ctx.lastEntities : [];

    // 1. Ordinal follow-up ("explain the first one", "tell me about the 2nd one")
    const ordIdx = resolveOrdinalIndex(low, entities.length);
    if (ordIdx >= 0 && entities[ordIdx]) {
      const target = entities[ordIdx];
      const doc = getDocByIdOrSlug(target.slug || target.id);
      const navKey = target.navKey || (doc && doc.category === "service" ? `svc-${doc.slug}` : doc && doc.category === "portfolio" ? `case-${doc.slug}` : null);
      if (doc && navKey) {
        NAV_WHITELIST[navKey] = { path: doc.route, selector: "main", label: doc.title };
        executeControlledNav(navKey);
      }
      state.context = {
        lastTopic: doc ? doc.title : target.name,
        lastCategory: doc ? doc.category : ctx.lastCategory,
        lastEntities: entities,
        lastDocId: doc ? doc.id : null,
      };
      saveState();
      if (doc && doc.category === "service") {
        return { text: formatServiceReply(doc, low), navKey, confidence: 0.96 };
      }
      if (doc) {
        return { text: `Sure! ${doc.title}: ${conciseText(doc.text, 2)}`, navKey, confidence: 0.94 };
      }
    }

    // 2. Pronoun / elaboration follow-up ("tell me more", "what does it include?", "explain that")
    const isFollowUpPhrase =
      /\b(tell me more|more about (it|that|this)|explain (it|that|this)|what does it include|what's included|deliverables|how does (it|that) work|elaborate|more details)\b/i.test(low);
    if (isFollowUpPhrase && ctx.lastDocId) {
      const doc = getDocByIdOrSlug(ctx.lastDocId);
      if (doc) {
        const navKey = doc.category === "service" ? `svc-${doc.slug}` : doc.category === "portfolio" ? `case-${doc.slug}` : null;
        if (doc.category === "service") {
          return { text: formatServiceReply(doc, low), navKey, confidence: 0.92 };
        }
        return { text: `Here's a closer look at ${doc.title}: ${conciseText(doc.text, 3)}`, navKey, confidence: 0.9 };
      }
    }
    return null;
  }

  function detectIntentAndRespond(rawText) {
    const q = rawText.trim();
    const low = q.toLowerCase();

    // 0. Polite greetings / small talk
    if (/^(hi|hello|hey|good morning|good afternoon|good evening|hii+)[\s!.]*$/i.test(low)) {
      return {
        text: "Hi there! I'm DIGIVOXEL's AI guide. I can walk you through our services, past projects, working process, or help you get in touch with our team. What would you like to explore?",
        navKey: null,
        confidence: 1,
      };
    }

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

    // 1b. Context-aware follow-up ("explain the first one", "tell me more", etc.)
    const followUp = resolveFollowUp(low);
    if (followUp) return followUp;

    // 2. Lead generation / project inquiry / contact intent
    if (
      low.includes("grow my business") ||
      low.includes("start a project") ||
      low.includes("start your project") ||
      low.includes("hire") ||
      low.includes("quote") ||
      low.includes("enquiry") ||
      low.includes("inquiry") ||
      low.includes("contact") ||
      low.includes("email") ||
      low.includes("phone") ||
      low.includes("call") ||
      low.includes("reach you") ||
      low.includes("get in touch") ||
      low.includes("location") ||
      low.includes("address") ||
      low.includes("where are you")
    ) {
      executeControlledNav("contact");
      state.context = { lastTopic: "Contact", lastCategory: "contact", lastEntities: [], lastDocId: "biz-contact" };
      saveState();
      return {
        text: "DIGIVOXEL is based in Hyderabad, India. You can reach our team by email at anaganagadigivoxel@gmail.com or call +91 89196 23252, or share your project details right here below!",
        navKey: "contact",
        showLeadForm: true,
        confidence: 1,
      };
    }

    // 3. Process intent
    if (low.includes("process") || low.includes("how do you work") || low.includes("workflow") || low.includes("methodology")) {
      executeControlledNav("process");
      state.context = { lastTopic: "Working Process", lastCategory: "process", lastEntities: [], lastDocId: "biz-process" };
      saveState();
      return {
        text: "We follow a clear 4-step process: 01 Discover your market and audience, 02 Strategize the roadmap, 03 Execute with creative and media precision, and 04 Optimize based on real metrics.",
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
        state.context = { lastTopic: c.title, lastCategory: "portfolio", lastEntities: [{ slug: c.slug, name: c.title }], lastDocId: c.id };
        saveState();
        return {
          text: `Sure! Let's look at ${c.title}. ${conciseText(c.text, 2)}`,
          navKey: `case-${c.slug}`,
          confidence: 0.9,
        };
      }
      executeControlledNav("cases");
      const caseEntities = (kbIndex && Array.isArray(kbIndex.docs) ? kbIndex.docs : [])
        .filter((d) => d.category === "portfolio")
        .map((d) => ({ slug: d.slug, id: d.id, name: d.title }));
      state.context = { lastTopic: "Portfolio", lastCategory: "portfolio", lastEntities: caseEntities, lastDocId: null };
      saveState();
      return {
        text: "Our featured case studies include Alongside, Hypertech, Redefine Flow, Recap, and Lumina Legal. Ask me about any of them — for example, 'explain the first one'!",
        navKey: "cases",
        confidence: 0.9,
      };
    }

    // 5a. Privacy Policy
    if (low.includes("privacy") || low.includes("dpdp") || low.includes("data protection")) {
      executeControlledNav("privacy");
      state.context = { lastTopic: "Privacy Policy", lastCategory: "document", lastEntities: [], lastDocId: null };
      saveState();
      return {
        text: "We handle personal data under India's DPDP Act, 2023. We only collect enquiry details you submit (like name, email, phone, and message), never ask for passwords or financial credentials, and never load advertising cookies without consent. For any privacy questions, contact anaganagadigivoxel@gmail.com.",
        navKey: "privacy",
        confidence: 0.96,
      };
    }

    // 5b. Achievements / Stats
    if (low.includes("achievement") || low.includes("milestone") || low.includes("stats") || low.includes("track record")) {
      executeControlledNav("about");
      state.context = { lastTopic: "Achievements", lastCategory: "about", lastEntities: [], lastDocId: null };
      saveState();
      return {
        text: "Since 2019, DIGIVOXEL has partnered with 50+ brands across brand, ecommerce, service, and local-business categories, completing 220+ successful projects and delivering 500M+ impressions.",
        navKey: "about",
        confidence: 0.96,
      };
    }

    // 5c. Mission, Vision & Purpose
    if (low.includes("mission") || low.includes("vision") || low.includes("purpose") || low.includes("values")) {
      executeControlledNav("about-values");
      state.context = { lastTopic: "Mission & Vision", lastCategory: "about", lastEntities: [], lastDocId: null };
      saveState();
      return {
        text: "Our purpose is to help businesses stand out, scale faster, and lead their market through bold strategy, powerful design, innovative technology, and intelligent marketing — guided by Never generic, Data first, Precision, Transparency, and Predictable growth.",
        navKey: "about-values",
        confidence: 0.96,
      };
    }

    // 5d. Founder & Team
    if (
      low.includes("founder") ||
      low.includes("ceo") ||
      low.includes("owner") ||
      low.includes("who started") ||
      low.includes("who runs") ||
      /\bteam\b/.test(low)
    ) {
      executeControlledNav("about");
      state.context = { lastTopic: "Founder & Team", lastCategory: "about", lastEntities: [], lastDocId: "faq-founder-team" };
      saveState();
      return {
        text: "DIGIVOXEL was founded by Rajveer. Today, DIGIVOXEL operates as a dedicated team of designers, editors, video generators and developers who launch every campaign with close attention to detail.",
        navKey: "about",
        confidence: 0.98,
      };
    }

    // 5e. Pricing & Proposals
    if (low.includes("pricing") || low.includes("price") || low.includes("cost") || low.includes("budget") || low.includes("fee") || low.includes("charges")) {
      executeControlledNav("contact");
      state.context = { lastTopic: "Pricing", lastCategory: "faq", lastEntities: [], lastDocId: "faq-pricing" };
      saveState();
      return {
        text: "The exact scope, deliverables, timeline, and fees of any engagement are agreed with the client in writing before work begins. Share your goals with us and we'll prepare a tailored proposal.",
        navKey: "contact",
        confidence: 0.96,
      };
    }

    // 5f. Startups & Industries
    if (low.includes("startup") || low.includes("small business") || low.includes("industr") || low.includes("who do you work with")) {
      executeControlledNav("about");
      state.context = { lastTopic: "Startups & Industries", lastCategory: "faq", lastEntities: [], lastDocId: "faq-who-we-work-with" };
      saveState();
      return {
        text: "We have worked with 50+ brands across multiple industries, including brand, ecommerce, service businesses, startups, and local businesses across India.",
        navKey: "about",
        confidence: 0.96,
      };
    }

    // 5g. What makes DIGIVOXEL different
    if (low.includes("different") || low.includes("unique") || low.includes("why digivoxel") || low.includes("why choose") || low.includes("sets you apart")) {
      executeControlledNav("about-values");
      state.context = { lastTopic: "What Makes DIGIVOXEL Different", lastCategory: "faq", lastEntities: [], lastDocId: "faq-difference" };
      saveState();
      return {
        text: "Every brand gets a strategy built from scratch — never a template. Our guiding principles are Never generic, Data first, Precision, Transparency, and Predictable growth.",
        navKey: "about-values",
        confidence: 0.96,
      };
    }

    // 5. About / Company
    if (low === "tell me about the company" || low.includes("about digivoxel") || low.includes("what is digivoxel") || low.includes("who are you")) {
      executeControlledNav("about");
      state.context = { lastTopic: "About DIGIVOXEL", lastCategory: "about", lastEntities: [], lastDocId: null };
      saveState();
      return {
        text: "Anaganaga DIGIVOXEL — The Voice of Digital — is a creative and digital growth agency in Hyderabad, India, building brands since 2019. We've partnered with 50+ brands across 220+ projects and delivered 500M+ impressions.",
        navKey: "about",
        confidence: 0.95,
      };
    }

    // 6. Services exploration (general list)
    if (
      low === "explore your services" ||
      low === "what services do you provide?" ||
      low === "what services do you offer?" ||
      low === "services" ||
      /^what services\b/i.test(low)
    ) {
      executeControlledNav("services");
      state.context = {
        lastTopic: "Services",
        lastCategory: "service",
        lastEntities: SERVICE_LIST.map((s) => ({ slug: s.slug, name: s.name })),
        lastDocId: null,
      };
      saveState();
      return {
        text: "We offer 7 core services: 1) Brand Strategy, 2) Visual Identity, 3) Digital Marketing, 4) Performance Ads, 5) Social Media, 6) SEO & Growth, and 7) Media Planning. You can ask me to explain any one — like 'explain the first one'!",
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
        state.context = { lastTopic: doc.title, lastCategory: "service", lastEntities: [{ slug: doc.slug, name: doc.title }], lastDocId: doc.id };
        saveState();
        return {
          text: formatServiceReply(doc, low),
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

      state.context = { lastTopic: doc.title, lastCategory: doc.category, lastEntities: [], lastDocId: doc.id };
      saveState();
      return {
        text: conciseText(doc.text, 2),
        navKey,
        confidence: top.score,
      };
    }

    // 8. Polite off-topic redirect vs helpful DIGIVOXEL overview (never say "I don't have information")
    if (/\b(cm of|chief minister|prime minister|president|weather|temperature|cricket|movie|song|recipe|capital of|python|java|javascript|math|news|stock|bitcoin)\b/i.test(low)) {
      return {
        text: "I'm DIGIVOXEL's website guide — I focus on our branding, digital marketing, SEO, web, and growth services, our portfolio, or connecting you with our team at anaganagadigivoxel@gmail.com!",
        navKey: null,
        showLeadForm: false,
        unanswered: true,
        confidence: 0,
      };
    }

    return {
      text: "DIGIVOXEL is a creative and digital growth agency in Hyderabad, India, offering Brand Strategy, Visual Identity, Digital Marketing, Performance Ads, Social Media, SEO & Growth, and Media Planning. Ask me about any service, our projects, or reach our team at anaganagadigivoxel@gmail.com!",
      navKey: "services",
      showLeadForm: false,
      unanswered: false,
      confidence: 0.7,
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
    const navigatedAway = executeControlledNav(step.target);
    if (navigatedAway) {
      state.pendingSpeech = step.text;
      saveState();
    } else {
      speakText(step.text);
    }
  }

  function addBotMessage(text, opts = {}) {
    state.messages.push({
      role: "bot",
      text,
      navKey: opts.navKey || null,
      showLeadForm: Boolean(opts.showLeadForm),
      tourPausedAt: opts.tourPausedAt || 0,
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
      <div class="dv-ai-voicebar" data-ai-voicebar>
        <div class="dv-ai-wave" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span></div>
        <span class="dv-ai-voicebar-text" data-ai-voicebar-text></span>
        <button type="button" class="dv-ai-stopbtn" data-ai-stop>Stop</button>
      </div>
      <div class="dv-ai-chips-wrap">
        <button type="button" class="dv-ai-chips-arrow" data-chips-left aria-label="Scroll suggestions left">&#8249;</button>
        <div class="dv-ai-chips" data-ai-chips></div>
        <button type="button" class="dv-ai-chips-arrow" data-chips-right aria-label="Scroll suggestions right">&#8250;</button>
      </div>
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
      voiceBar: panel.querySelector("[data-ai-voicebar]"),
      voiceBarText: panel.querySelector("[data-ai-voicebar-text]"),
      stopBtn: panel.querySelector("[data-ai-stop]"),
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
      state.context = { lastTopic: null, lastCategory: null, lastEntities: [], lastDocId: null };
      saveState();
      renderTourBar();
      renderMessages();
    });

    ui.stopBtn.addEventListener("click", () => {
      const pending = ui.stopBtn.dataset.pendingUrl;
      if (pending) {
        playAudioUrl(pending, "");
        return;
      }
      stopSpeaking();
      if (isListening && recognition) {
        try { recognition.stop(); } catch {}
      }
    });

    ui.chips.addEventListener("click", (e) => {
      const btn = e.target.closest(".dv-ai-chip");
      if (btn) handleUserMessage(btn.textContent);
    });

    panel.querySelector("[data-chips-left]").addEventListener("click", () => {
      ui.chips.scrollBy({ left: -200, behavior: "smooth" });
    });
    panel.querySelector("[data-chips-right]").addEventListener("click", () => {
      ui.chips.scrollBy({ left: 200, behavior: "smooth" });
    });
    ui.chips.addEventListener(
      "wheel",
      (e) => {
        if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
          e.preventDefault();
          ui.chips.scrollLeft += e.deltaY;
        }
      },
      { passive: false }
    );

    ui.form.addEventListener("submit", (e) => {
      e.preventDefault();
      const val = ui.input.value.trim();
      if (isListening && recognition) {
        if (val) {
          sendAfterRecognitionStop = false;
          isListening = false;
          ui.micBtn.classList.remove("is-active");
          setVoiceBarState("idle", "");
          try { recognition.stop(); } catch {}
          ui.input.value = "";
          handleUserMessage(val);
        } else {
          sendAfterRecognitionStop = true;
          try { recognition.stop(); } catch {}
        }
        return;
      }
      if (!val) return;
      ui.input.value = "";
      handleUserMessage(val);
    });

    panel.querySelector("[data-tour-prev]").addEventListener("click", () => {
      state.tourPaused = false;
      goToTourStep(state.tourStep - 1);
    });
    panel.querySelector("[data-tour-next]").addEventListener("click", () => {
      state.tourPaused = false;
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
      if (state.tourPaused) {
        stopSpeaking();
        saveState();
        renderTourBar();
      } else {
        goToTourStep(state.tourStep);
      }
    });
    panel.querySelector("[data-tour-skip]").addEventListener("click", () => {
      state.tourActive = false;
      state.tourPaused = false;
      stopSpeaking();
      saveState();
      renderTourBar();
    });

    setupVoice();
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
      activeWakeRec = wakeRec;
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

    const startFreshRecognition = () => {
      try { if (activeWakeRec) activeWakeRec.stop(); } catch {}
      try { if (recognition) recognition.abort(); } catch {}

      const rec = new SR();
      recognition = rec;
      rec.lang = "en-IN";
      rec.continuous = true;
      rec.interimResults = true;

      let heardSpeech = false;
      const noAudioHintTimer = setTimeout(() => {
        if (isListening && recognition === rec && !heardSpeech && !ui.input.value.trim()) {
          setVoiceBarState("listening", "Listening... speak clearly (check browser/Windows mic if no text appears)");
        }
      }, 3500);

      rec.onaudiostart = () => {
        if (isListening && recognition === rec) {
          setVoiceBarState("listening", "Listening... speak your question");
        }
      };
      rec.onspeechstart = () => {
        heardSpeech = true;
        if (isListening && recognition === rec) {
          setVoiceBarState("listening", "Hearing your voice...");
        }
      };
      rec.onresult = (event) => {
        heardSpeech = true;
        const parts = [];
        for (let i = 0; i < event.results.length; i += 1) {
          const t = (event.results[i][0]?.transcript || "").trim();
          if (t) parts.push(t);
        }
        const combined = parts.join(" ").trim();
        if (combined) {
          ui.input.value = combined;
          if (isListening) {
            setVoiceBarState("listening", `Recorded: "${combined}"`);
          }
        }
      };
      rec.onend = () => {
        clearTimeout(noAudioHintTimer);
        if (recognition !== rec) return;
        isListening = false;
        ui.micBtn.classList.remove("is-active");
        if (!currentBotAudio && (!("speechSynthesis" in window) || !window.speechSynthesis.speaking)) {
          setVoiceBarState("idle", "");
        }
        if (sendAfterRecognitionStop) {
          sendAfterRecognitionStop = false;
          const pendingVal = ui.input.value.trim();
          if (pendingVal) {
            ui.input.value = "";
            handleUserMessage(pendingVal);
            return;
          }
        }
        if (ui.input.value.trim()) ui.input.focus();
      };
      rec.onerror = (ev) => {
        clearTimeout(noAudioHintTimer);
        if (recognition !== rec) return;
        isListening = false;
        sendAfterRecognitionStop = false;
        ui.micBtn.classList.remove("is-active");
        setVoiceBarState("idle", "");
        const err = ev && ev.error;
        const pushOnce = (msg) => {
          const last = state.messages[state.messages.length - 1];
          if (!last || last.text !== msg) addBotMessage(msg);
        };
        if (err === "not-allowed" || err === "service-not-allowed") {
          pushOnce("Microphone is blocked in your browser. Click the lock/tune icon next to the URL, set Microphone to Allow, and reload the page.");
        } else if (err === "audio-capture") {
          pushOnce("No microphone was detected on this device. Please check your mic or type your question below.");
        } else if (err === "network") {
          pushOnce("Browser speech-to-text could not connect. Please check your internet or type your question below.");
        } else if (err === "no-speech" && !ui.input.value.trim()) {
          pushOnce("I didn't hear anything — click the mic and speak clearly, or type your question below.");
        }
      };

      ui.input.value = "";
      sendAfterRecognitionStop = false;
      isListening = true;
      ui.micBtn.classList.add("is-active");
      setVoiceBarState("listening", "Starting mic... speak your question");
      rec.start();
    };

    ui.micBtn.addEventListener("click", () => {
      stopSpeaking();
      if (isListening && recognition) {
        sendAfterRecognitionStop = false;
        try { recognition.stop(); } catch {}
        return;
      }
      try {
        startFreshRecognition();
      } catch (err) {
        isListening = false;
        sendAfterRecognitionStop = false;
        ui.micBtn.classList.remove("is-active");
        setVoiceBarState("idle", "");
        const msg =
          err && err.name === "NotFoundError"
            ? "No microphone was detected on this device. Please check your mic or type your question below."
            : "Microphone could not start. Please allow mic permission in your browser or type your question below.";
        const last = state.messages[state.messages.length - 1];
        if (!last || last.text !== msg) addBotMessage(msg);
      }
    });
  }

  function syncPanelState() {
    ui.panel.classList.toggle("is-open", state.open);
    ui.panel.classList.toggle("is-minimized", state.minimized);
    ui.panel.classList.toggle("is-maximized", state.maximized);
    const panda = document.getElementById("panda-guide");
    if (panda) panda.style.display = state.open ? "none" : "";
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

      if (m.tourPausedAt && state.tourActive && state.tourPaused) {
        const bar = document.createElement("div");
        bar.className = "dv-tour-resume-bar";
        const resumeBtn = document.createElement("button");
        resumeBtn.type = "button";
        resumeBtn.className = "dv-tour-resume-btn";
        resumeBtn.textContent = `▶ Resume Tour (Section ${state.tourStep + 1} of ${TOUR_STEPS.length})`;
        resumeBtn.addEventListener("click", () => {
          state.tourPaused = false;
          goToTourStep(state.tourStep);
        });
        const endBtn = document.createElement("button");
        endBtn.type = "button";
        endBtn.className = "dv-tour-end-btn";
        endBtn.textContent = "End Tour";
        endBtn.addEventListener("click", () => {
          state.tourActive = false;
          state.tourPaused = false;
          stopSpeaking();
          saveState();
          renderTourBar();
          renderMessages();
        });
        bar.append(resumeBtn, endBtn);
        ui.messages.appendChild(bar);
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

    const respondNow = () => {
      const reply = detectIntentAndRespond(text);
      if (!reply) return;
      const tourPausedAt = state.tourActive && state.tourPaused ? state.tourStep + 1 : 0;
      if (state.pendingNav) {
        state.pendingSpeech = reply.text;
      }
      addBotMessage(reply.text, { navKey: reply.navKey, showLeadForm: reply.showLeadForm, tourPausedAt });
      logQA(text, reply.text, reply.confidence || 0, Boolean(reply.unanswered));
      if (!state.pendingNav) {
        speakText(reply.text);
      }
    };

    if (kbIndex) {
      respondNow();
    } else {
      const typing = document.createElement("div");
      typing.className = "dv-typing";
      typing.textContent = "DIGIVOXEL AI is thinking...";
      ui.messages.appendChild(typing);
      ui.messages.scrollTop = ui.messages.scrollHeight;
      await ensureKB();
      typing.remove();
      respondNow();
    }
  }

  function init() {
    buildUI();
    ensureKB();
    if ("speechSynthesis" in window) {
      try { window.speechSynthesis.getVoices(); } catch {}
    }
    if (state.pendingSpeech) {
      const toSpeak = state.pendingSpeech;
      state.pendingSpeech = "";
      saveState();
      setTimeout(() => speakText(toSpeak), 180);
    }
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
