#!/usr/bin/env node
// Real-browser tests using Chrome headless over the DevTools Protocol.
// Zero npm dependencies: Node's global fetch + WebSocket do the work.
//
// Covers: responsive overflow, console errors, broken assets, external
// requests before consent, mobile menu focus handling, consent dialog,
// form validation, no-JS and reduced-motion behaviour, plus screenshots.
//
// Usage: node scripts/browser-test.js   (requires Google Chrome installed)
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawn } = require("child_process");

const ROOT = path.join(__dirname, "..");
const SHOTS = path.join(ROOT, "docs", "screenshots");
const PORT = 9333;
const BASE = "http://127.0.0.1:3000";
const CHROME_CANDIDATES = [
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
];
const CHROME = CHROME_CANDIDATES.find((p) => fs.existsSync(p)) || process.env.CHROME_PATH;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const results = [];
const check = (name, fn) => fn().then((detail) => results.push({ name, status: "pass", detail })).catch((error) => results.push({ name, status: "fail", detail: error.message }));

async function main() {
  if (!CHROME) throw new Error("Chrome/Edge not found. Set CHROME_PATH.");
  fs.mkdirSync(SHOTS, { recursive: true });
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), "dv-chrome-"));
  const chrome = spawn(CHROME, ["--headless=new", "--disable-gpu", "--no-first-run", "--no-default-browser-check", `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, "about:blank"], { stdio: "ignore" });
  let ws;
  try {
    let version = null;
    for (let i = 0; i < 60 && !version; i += 1) {
      try { version = await (await fetch(`http://127.0.0.1:${PORT}/json/version`)).json(); } catch { await sleep(200); }
    }
    if (!version) throw new Error("Chrome DevTools endpoint did not start");
    const target = await (await fetch(`http://127.0.0.1:${PORT}/json/new?${encodeURIComponent("about:blank")}`, { method: "PUT" })).json();
    ws = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => { ws.addEventListener("open", resolve); ws.addEventListener("error", reject); });

    let nextId = 1;
    const pending = new Map();
    const events = [];
    ws.addEventListener("message", (event) => {
      const msg = JSON.parse(event.data);
      if (msg.id && pending.has(msg.id)) {
        const { resolve, reject } = pending.get(msg.id);
        pending.delete(msg.id);
        if (msg.error) reject(new Error(`${msg.error.message} (${msg.error.code})`));
        else resolve(msg.result);
      } else events.push(msg);
    });
    const send = (method, params = {}) => new Promise((resolve, reject) => {
      const id = nextId++;
      pending.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params }));
    });
    const evaluate = async (expression) => {
      const result = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
      if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
      return result.result.value;
    };
    const navigate = async (url) => {
      await send("Page.navigate", { url });
      for (let i = 0; i < 80; i += 1) {
        await sleep(100);
        const ready = await evaluate("document.readyState");
        if (ready === "complete") break;
      }
      await sleep(900); // let lazy effects settle
    };
    const viewport = (width, height) => send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: width < 810 });
    const screenshot = async (name) => {
      const metrics = await send("Page.getLayoutMetrics");
      const { width, height } = metrics.cssContentSize;
      const shot = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: true, clip: { x: 0, y: 0, width, height: Math.min(height, 12000), scale: 1 } });
      fs.writeFileSync(path.join(SHOTS, `${name}.png`), Buffer.from(shot.data, "base64"));
      return `${name}.png (${width}x${Math.min(height, 12000)})`;
    };
    const consoleErrors = () => events.filter((m) => (m.method === "Runtime.exceptionThrown") || (m.method === "Log.entryAdded" && m.params.entry.level === "error") || (m.method === "Runtime.consoleAPICalled" && m.params.type === "error")).map((m) => m.params.exceptionDetails?.exception?.description || m.params.entry?.text || m.params.args?.map((a) => a.value).join(" "));
    const clearEvents = () => { events.length = 0; };

    await send("Page.enable");
    await send("Runtime.enable");
    await send("Log.enable");
    await send("Network.enable");

    // Focused visual review of all service detail pages, without changing the main suite.
    if (process.argv.includes("--services-only")) {
      const assert = require("node:assert/strict");
      const services = require("../src/content/services");
      for (const [width,height] of [[1440,900],[768,1024],[390,844],[320,568]]) {
        await viewport(width,height);
        for (const service of services) {
          clearEvents();
          await navigate(`${BASE}/services/${service.slug}/`);
          const state = await evaluate(`(async () => {
            await document.fonts.ready;
            const main = document.querySelector(".service-detail-v2");
            const hero = main.querySelector(".svc-detail-hero-art img");
            const checks=[...main.querySelectorAll(".svc-detail-title, .svc-deliverables h3, .svc-detail-process h3, .page-title--service")];
            await Promise.all([...main.querySelectorAll("img")].map(async i=>{i.loading="eager"; try {await i.decode()}catch{}}));
            const question = main.querySelector(".faq-list details");
            question.querySelector("summary").click();
            const faqWorks=question.open;
            question.querySelector("summary").click();
            return {
              headingCount:main.querySelectorAll("h1").length,
              heading:main.querySelector("h1").textContent,
              heroOK:hero.naturalWidth>0 && hero.getBoundingClientRect().width>0,
              projectAssetsOK:[...main.querySelectorAll("img")].every(i=>i.naturalWidth>0),
              visibleHeadings:checks.every(el=>getComputedStyle(el).visibility==="visible" && Number(getComputedStyle(el).opacity)>0 && el.getBoundingClientRect().width>0),
              overflow:document.documentElement.scrollWidth>innerWidth || checks.some(el=>el.scrollWidth>el.clientWidth+2),
              deliverables:main.querySelectorAll(".svc-deliverables li").length,
              steps:main.querySelectorAll(".svc-detail-process li").length,
              faqWorks
            };
          })()`);
          assert.deepEqual(state,{headingCount:1,heading:service.h1+".",heroOK:true,projectAssetsOK:true,visibleHeadings:true,overflow:false,deliverables:service.covers.length,steps:service.approach.length,faqWorks:true},JSON.stringify(state));
          assert(!consoleErrors().length,consoleErrors().join(" | "));
          console.log("PASS Service "+service.slug+" "+width+"×"+height);
          if (width===1440 || width===390) console.log(await screenshot("service-v2-"+service.slug+"-"+width));
        }
      }
      console.log("All service detail browser checks passed. Screenshots: docs/screenshots/");
      return;
    }

    // Fast targeted review: npm run dev, then node scripts/browser-test.js --portfolio-only.
    if (process.argv.includes("--portfolio-only")) {
      const assert = require("node:assert/strict");
      const expected = { all: ["dealdirect", "woah", "the-good-pantry"], branding: ["woah", "the-good-pantry"], websites: ["dealdirect", "woah"], reset: ["dealdirect", "woah", "the-good-pantry"] };
      for (const [width, height] of [[1440,900],[768,1024],[390,844],[320,568]]) {
        await viewport(width,height);
        clearEvents();
        await navigate(`${BASE}/cases/`);
        await evaluate(`document.fonts.ready.then(() => true)`);
        const state = await evaluate(`(() => {
          const visible=()=>[...document.querySelectorAll("[data-project-categories]:not([hidden])")].map(p=>p.id);
          const filters = {all:visible()};
          for (const [category,key] of [["branding","branding"],["websites","websites"],["websites","reset"]]) {
            document.querySelector('[data-portfolio-filter="' + category + '"]').click();
            filters[key] = visible();
          }
          const h = document.querySelector(".cases-title");
          return {filters, filterKeys:[...document.querySelectorAll("[data-portfolio-filter]")].map(b=>b.dataset.portfolioFilter), headingFits: h.scrollWidth <= h.clientWidth + 2, overflow: document.documentElement.scrollWidth > innerWidth, retired: !!document.querySelector(".explorations, .explore-slider"), broken: [...document.images].filter(i=>i.complete&&!i.naturalWidth).map(i=>i.src)};
        })()`);
        assert.deepEqual(state.filters,expected);
        assert.deepEqual(state.filterKeys,["websites","branding"]);
        assert(state.headingFits && !state.overflow && !state.retired && !state.broken.length,JSON.stringify(state));
        assert(!consoleErrors().length,consoleErrors().join(" | "));
        console.log("PASS Work " + width + "×" + height + ": artwork, filters, heading and overflow");
        if (width > 320) console.log(await screenshot("work-" + width));
      }
      await viewport(1440,900);
      await navigate(`${BASE}/cases/`);
      const target = await evaluate(`(async () => {
        const card = document.querySelector("#woah .portfolio-card");
        card.scrollIntoView({block:"center"}); await new Promise(r=>setTimeout(r,400));
        const r=card.getBoundingClientRect();
        return {x:r.left+r.width/2,y:r.top+Math.min(r.height/2,250)};
      })()`);
      await send("Input.dispatchMouseEvent",{type:"mouseMoved",x:target.x,y:target.y});
      await sleep(350);
      const color = await evaluate('getComputedStyle(document.querySelector("#woah .portfolio-arrow")).color');
      assert.equal(color,"rgb(251, 73, 48)");
      const hoverShot = await send("Page.captureScreenshot",{format:"png"});
      fs.writeFileSync(path.join(SHOTS,"work-hover.png"),Buffer.from(hoverShot.data,"base64"));
      console.log("PASS orange project arrow hover");
      for (const [width,height] of [[1440,900],[768,1024],[390,844],[320,568]]) {
        await viewport(width,height);
        clearEvents();
        await navigate(`${BASE}/cases/the-good-pantry/`);
        const state = await evaluate(`(async () => {
          await document.fonts.ready;
          const crops = [...document.querySelectorAll(".pantry-art-crop")];
          await Promise.all(crops.map(async crop=>{ const image=crop.querySelector("img"); image.loading="eager"; try { await image.decode(); } catch {} }));
          return {title:document.querySelector("h1").textContent,
            crops:crops.length, invalid:crops.filter(crop=>{const box=crop.getBoundingClientRect(), image=crop.querySelector("img"); const art=image.getBoundingClientRect(); return !image.naturalWidth || art.left>box.left+1 || art.top>box.top+1 || art.right<box.right-1 || art.bottom<box.bottom-1;}).length,
            overflow:document.documentElement.scrollWidth > innerWidth, oldGallery:!!document.querySelector(".pantry-gallery")};
        })()`);
        assert.deepEqual(state,{title:"The Good Pantry.",crops:6,invalid:0,overflow:false,oldGallery:false});
        assert(!consoleErrors().length,consoleErrors().join(" | "));
        console.log(await screenshot("good-pantry-detail-"+width));
      }
      await viewport(1440,900);
      await navigate(`${BASE}/`);
      assert(await evaluate('!document.querySelector("[data-cases-slider], #cases") && !!document.querySelector("#testimonials")'));
      assert(await evaluate('document.querySelector("#testimonials").textContent.includes("30+") && document.querySelector("#testimonials").textContent.includes("100K+")'));
      await evaluate('document.querySelector("#testimonials").scrollIntoView({block:"start"})');
      await sleep(500);
      const homeShot=await send("Page.captureScreenshot",{format:"png"});
      fs.writeFileSync(path.join(SHOTS,"homepage-clients.png"),Buffer.from(homeShot.data,"base64"));
      console.log("PASS homepage CASES removed and client section retained");
      console.log("Portfolio browser review passed. Screenshots: docs/screenshots/");
      return;
    }

    // ---------- 1. Responsive matrix + console + assets + network ----------
    const matrix = [[320, 568], [360, 800], [375, 667], [390, 844], [414, 896], [430, 932], [768, 1024], [1024, 768], [1280, 800], [1440, 900], [1920, 1080]];
    for (const [width, height] of matrix) {
      await check(`home ${width}x${height}: no overflow, no console errors, no broken assets, no external requests`, async () => {
        await viewport(width, height);
        clearEvents();
        await navigate(`${BASE}/`);
        const state = await evaluate(`(() => {
          const overflow = document.documentElement.scrollWidth - window.innerWidth;
          const broken = [...document.images].filter((i) => i.src && i.complete && i.naturalWidth === 0).map((i) => i.currentSrc || i.src);
          const h1 = document.querySelectorAll("h1").length;
          return { overflow, broken, h1, title: document.title };
        })()`);
        const external = events.filter((m) => m.method === "Network.requestWillBeSent").map((m) => m.params.request.url).filter((u) => !u.startsWith(BASE) && !u.startsWith("data:"));
        const errors = consoleErrors();
        if (state.overflow > 1) throw new Error(`horizontal overflow ${state.overflow}px`);
        if (state.broken.length) throw new Error(`broken images: ${state.broken.join(", ")}`);
        if (state.h1 !== 1) throw new Error(`expected one h1, found ${state.h1}`);
        if (errors.length) throw new Error(`console errors: ${errors.join(" | ")}`);
        if (external.length) throw new Error(`external requests in normal build: ${external.join(", ")}`);
        return `no overflow, 1 h1`;
      });
      if (width === 375 || width === 768 || width === 1440) {
        await check(`screenshot home ${width}x${height}`, async () => screenshot(`home-${width}x${height}-full`));
      }
    }

    // ---------- 2. Landing screen composition ----------
    await check("hero 1440: typography, centred 86% white wordmark, no overlaps, single CTA", async () => {
      await viewport(1440, 900);
      await navigate(`${BASE}/`);
      const state = await evaluate(`(() => {
        const r = (s) => { const el = document.querySelector(s); if (!el) return null; const b = el.getBoundingClientRect(); const c = getComputedStyle(el); return { x: b.x, y: b.y, right: b.right, bottom: b.bottom, w: b.width, h: b.height, display: c.display, font: c.fontFamily, size: c.fontSize }; };
        const overlap = (a, b) => !!(a && b && a.x < b.right && a.right > b.x && a.y < b.bottom && a.bottom > b.y);
        const copy = r(".hero-copy"), nav = r(".hero-links"), mark = r(".hero-wordmark"), cta = r(".hero-cta");
        const sd = document.querySelector(".scroll-down");
        const scrollDown = sd ? (() => { const b = sd.getBoundingClientRect(); return { href: sd.getAttribute("href"), display: getComputedStyle(sd).display, x: b.x, y: b.y, right: b.right, bottom: b.bottom, w: b.width, h: b.height, cw: document.documentElement.clientWidth }; })() : null;
        const img = document.querySelector(".hero-wordmark img");
        const c = document.createElement("canvas"); c.width = img.naturalWidth; c.height = img.naturalHeight;
        const ctx = c.getContext("2d"); ctx.drawImage(img, 0, 0);
        const d = ctx.getImageData(0, 0, c.width, c.height).data;
        let opaque = 0, nonWhite = 0, transparent = 0;
        for (let i = 0; i < d.length; i += 4) {
          if (d[i + 3] < 16) { transparent += 1; continue; }
          opaque += 1;
          if (d[i] !== 255 || d[i + 1] !== 255 || d[i + 2] !== 255) nonWhite += 1;
        }
        return {
          copy, nav, mark, cta, headerHidden: document.querySelector("[data-header]").classList.contains("is-hidden"), scrollDown, scrollOverlapsMark: overlap(scrollDown, mark),
          copyNavOverlap: overlap(copy, nav), markCopyOverlap: overlap(mark, copy), markCtaOverlap: overlap(mark, cta),
          markRatio: mark.w / (() => { const c = document.querySelector(".hero .container"); return c.clientWidth - parseFloat(getComputedStyle(c).paddingLeft) - parseFloat(getComputedStyle(c).paddingRight); })(),
          markCenterDelta: (() => { const c = document.querySelector(".hero .container"); const cs = getComputedStyle(c); const contentLeft = c.getBoundingClientRect().x + parseFloat(cs.paddingLeft); const contentW = c.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight); return Math.abs((mark.x + mark.w / 2) - (contentLeft + contentW / 2)); })(),
          markFilter: getComputedStyle(img).filter, leftDelta: Math.abs(mark.x - copy.x),
          bottomGapRatio: (innerHeight - mark.bottom) / innerHeight,
          aspectDelta: Math.abs((mark.w / mark.h) - (img.naturalWidth / img.naturalHeight)),
          opaque, nonWhite, transparent,
          navFont: r(".hero-links a").font, h1Font: r(".hero-kicker").font,
          display: document.querySelector(".hero-display").innerText.trim().replace(/\\s+/g, " "),
          h1: document.querySelector("h1").innerText.trim().replace(/\\s+/g, " "),
          ctaHref: document.querySelector(".hero-cta").getAttribute("href"),
          recents: document.querySelectorAll(".recent-case").length,
          markAlt: img.alt, markSrc: (img.currentSrc || img.src), markNatural: img.naturalWidth,
          displayOpacity: parseFloat(getComputedStyle(document.querySelector(".hero-line > span")).opacity),
        };
      })()`);
      if (state.copyNavOverlap) throw new Error("content block overlaps navigation");
      if (state.markCopyOverlap || state.markCtaOverlap) throw new Error("wordmark overlaps content or CTA");
      if (Math.abs(state.markRatio - 0.86) > 0.02) throw new Error(`wordmark ratio ${state.markRatio.toFixed(3)} not ~0.86 of the content width`);
      if (state.markCenterDelta > 2) throw new Error(`wordmark not centred in the content (${state.markCenterDelta.toFixed(1)}px)`);
      if (state.bottomGapRatio < 0.055 || state.bottomGapRatio > 0.11) throw new Error(`bottom breathing space ${(state.bottomGapRatio * 100).toFixed(1)}% not 7-10%`);
      if (state.aspectDelta > 0.02) throw new Error(`wordmark distorted (aspect delta ${state.aspectDelta.toFixed(3)})`);
      if (!/brightness\(0\)/.test(state.markFilter) || !/invert\(1\)/.test(state.markFilter)) throw new Error(`wordmark not displayed white via brightness(0)+invert(1) filter (${state.markFilter})`);
      if (state.opaque === 0 || state.transparent === 0) throw new Error("wordmark alpha not preserved");
      if (state.navFont !== state.h1Font) throw new Error(`H1 font ${state.h1Font} differs from nav ${state.navFont}`);
      if (!/Mozilla Text/.test(state.h1Font)) throw new Error(`unexpected H1 font ${state.h1Font}`);
      if (state.display !== "Make your brand grow.") throw new Error(`display headline: ${state.display}`);
      if (state.h1 !== "CREATIVE & DIGITAL MARKETING AGENCY IN HYDERABAD") throw new Error(`H1 lost the SEO wording: ${state.h1}`);
      if (state.ctaHref !== "#contact") throw new Error(`CTA target ${state.ctaHref}`);
      if (state.recents !== 0) throw new Error("recent case still in hero");
      if (!state.headerHidden) throw new Error("desktop header should stay hidden over the hero (hero nav is present)");
      if (!state.scrollDown || state.scrollDown.display === "none") throw new Error("scroll indicator missing on desktop");
      if (state.scrollDown.href !== "#welcome") throw new Error(`scroll indicator target ${state.scrollDown.href}`);
      if (Math.abs(state.scrollDown.right - (state.scrollDown.cw - 0.075 * state.scrollDown.cw)) > 2) throw new Error(`scroll indicator not right-aligned (${state.scrollDown.right})`);
      if (state.scrollDown.bottom > 900) throw new Error("scroll indicator below the viewport");
      if (state.scrollOverlapsMark) throw new Error("scroll indicator overlaps the wordmark");
      if (state.markAlt !== "DIGIVOXEL") throw new Error(`wordmark alt ${state.markAlt}`);
      if (!/digivoxel-wordmark/.test(state.markSrc)) throw new Error(`wordmark source ${state.markSrc}`);
      if (!state.markNatural) throw new Error("wordmark failed to load");
      if (state.displayOpacity < 0.99) throw new Error(`headline entrance did not finish (opacity ${state.displayOpacity})`);
      return `ratio ${state.markRatio.toFixed(3)}, centred ±${state.markCenterDelta.toFixed(1)}px, bottom ${(state.bottomGapRatio * 100).toFixed(1)}%, white via invert filter, font ${state.h1Font.split(",")[0]}`;
    });

    await check("hero 375: deliberate mobile layout, desktop nav hidden, header available", async () => {
      await viewport(375, 667);
      await navigate(`${BASE}/`);
      const state = await evaluate(`(() => {
        const r = (s) => { const el = document.querySelector(s); if (!el) return null; const b = el.getBoundingClientRect(); const c = getComputedStyle(el); return { x: b.x, y: b.y, right: b.right, bottom: b.bottom, w: b.width, display: c.display, size: c.fontSize }; };
        const copy = r(".hero-copy"), nav = r(".hero-links"), mark = r(".hero-wordmark"), cta = r(".hero-cta");
        const overlap = (a, b) => !!(a && b && a.x < b.right && a.right > b.x && a.y < b.bottom && a.bottom > b.y);
        return { copy, navDisplay: nav.display, mark, cta, overlap: overlap(copy, mark), ctaMarkOverlap: overlap(cta, mark), leftDelta: Math.abs(mark.x - copy.x), markCenterDelta: (() => { const c = document.querySelector(".hero .container"); const cs = getComputedStyle(c); const contentLeft = c.getBoundingClientRect().x + parseFloat(cs.paddingLeft); const contentW = c.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight); return Math.abs((mark.x + mark.w / 2) - (contentLeft + contentW / 2)); })(), clientWidth: document.documentElement.clientWidth, headerHidden: document.querySelector("[data-header]").classList.contains("is-hidden"), headline: parseFloat(getComputedStyle(document.querySelector(".hero-display")).fontSize), heroH: document.querySelector(".hero").getBoundingClientRect().height, scrollDown: (() => { const el = document.querySelector(".scroll-down"); return el ? getComputedStyle(el).display : "missing"; })() };
      })()`);
      if (state.navDisplay !== "none") throw new Error("desktop vertical nav must be hidden on mobile");
      if (state.headerHidden) throw new Error("mobile header must remain available over the hero");
      if (state.overlap) throw new Error("mobile wordmark overlaps the content block");
      if (state.ctaMarkOverlap) throw new Error("mobile wordmark overlaps the CTA");
      if (state.cta.right > 375 + 1) throw new Error("CTA overflows the viewport");
      if (state.headline < 36 || state.headline > 48) throw new Error(`mobile headline ${state.headline}px outside 36-48`);
      const mobileRatio = state.mark.w / state.clientWidth;
      if (mobileRatio < 0.74 || mobileRatio > 0.83) throw new Error(`mobile wordmark ratio ${mobileRatio.toFixed(3)} outside 74-83% of viewport`);
      if (state.markCenterDelta > 2) throw new Error(`mobile wordmark not centred in the content (${state.markCenterDelta.toFixed(1)}px)`);
      if (state.scrollDown !== "none") throw new Error(`scroll indicator should not overlap the mobile wordmark (${state.scrollDown})`);
      return `headline ${state.headline}px, wordmark ${(mobileRatio * 100).toFixed(1)}% centred, hero ${Math.round(state.heroH)}px, nav hidden`;
    });

    await check("CTA is restrained: no magnetic movement, arrow eases on hover, focus ring visible", async () => {
      await viewport(1440, 900);
      await navigate(`${BASE}/`);
      const box = await evaluate(`(() => { const r = document.querySelector(".hero-cta").getBoundingClientRect(); return { cx: r.x + r.width / 2, cy: r.y + r.height / 2, w: r.width, h: r.height }; })()`);
      const read = () => evaluate(`(() => { const s = new DOMMatrixReadOnly(getComputedStyle(document.querySelector(".hero-cta-surface")).transform); const a = new DOMMatrixReadOnly(getComputedStyle(document.querySelector(".hero-cta-arrow")).transform); return { mx: s.m41, my: s.m42, arrow: a.m41, attr: document.querySelector(".hero-cta").hasAttribute("data-magnetic") }; })()`);
      const before = await read();
      await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: box.cx + box.w * 0.35, y: box.cy + box.h * 0.3 });
      await sleep(600);
      const hovered = await read();
      await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: 5, y: 5 });
      await sleep(500);
      const reset = await read();
      if (before.attr) throw new Error("CTA still opts into the magnetic effect");
      if (Math.abs(hovered.mx) > 0.2 || Math.abs(hovered.my) > 0.2) throw new Error(`CTA moves magnetically (${hovered.mx}, ${hovered.my})`);
      if (hovered.arrow < 3) throw new Error(`arrow did not ease right (${hovered.arrow})`);
      if (Math.abs(reset.arrow) > 0.3) throw new Error(`arrow did not return (${reset.arrow})`);
      return `no magnetic displacement, arrow ${hovered.arrow.toFixed(1)}px → ${reset.arrow.toFixed(1)}px`;
    });

    await check("hero CTA navigates to the enquiry section and emits no lead/event while tracking is inactive", async () => {
      await viewport(1440, 900);
      await navigate(`${BASE}/`);
      const state = await evaluate(`(() => {
        const cta = document.querySelector(".hero-cta");
        const before = (window.dataLayer || []).length;
        cta.click();
        const pushed = (window.dataLayer || []).slice(before);
        return {
          href: cta.getAttribute("href"), hash: location.hash,
          track: cta.dataset.track, action: cta.dataset.action, placement: cta.dataset.placement,
          events: pushed.map((e) => e && e.dv_event_name).filter(Boolean),
          lead: pushed.some((e) => e && e.dv_event_name === "generate_lead"),
        };
      })()`);
      if (state.href !== "#contact" || state.hash !== "#contact") throw new Error(`CTA did not reach the enquiry section (${state.href}, ${state.hash})`);
      if (state.track !== "cta" || state.action !== "enquiry" || state.placement !== "hero") throw new Error(`CTA analytics mapping wrong ${JSON.stringify(state)}`);
      if (state.lead) throw new Error("CTA click must never be a generate_lead conversion");
      if (state.events.length) throw new Error(`inactive build emitted events: ${state.events.join(", ")}`);
      return "navigates to #contact, no event or lead while inactive";
    });

    await check("header: hidden over the desktop hero, fixed after it; internal pages hide on scroll down, show solid on up", async () => {
      await viewport(1440, 900);
      await navigate(`${BASE}/about/`);
      const hidden = () => evaluate(`document.querySelector("[data-header]").classList.contains("is-hidden")`);
      const solid = () => evaluate(`document.querySelector("[data-header]").classList.contains("is-solid")`);
      if (await hidden()) throw new Error("header hidden on a page without a hero");
      await evaluate(`window.scrollTo({ top: 1200, behavior: "instant" })`); await sleep(300);
      if (!await hidden()) throw new Error("internal header did not hide on a sustained scroll down");
      await evaluate(`window.scrollTo({ top: 700, behavior: "instant" })`); await sleep(300);
      if (await hidden()) throw new Error("internal header hid on scroll up");
      if (!await solid()) throw new Error("internal header not solid on scroll up");
      await evaluate(`window.scrollTo({ top: 1500, behavior: "instant" })`); await sleep(300);
      if (!await hidden()) throw new Error("internal header did not hide on a second scroll down");

      await navigate(`${BASE}/`);
      const atTop = await evaluate(`(() => { const h = document.querySelector("[data-header]"); return { hidden: h.classList.contains("is-hidden"), inert: h.hasAttribute("inert"), aria: h.getAttribute("aria-hidden"), height: Math.round(h.getBoundingClientRect().height) }; })()`);
      if (!atTop.hidden || !atTop.inert || atTop.aria !== "true") throw new Error(`desktop hero header state ${JSON.stringify(atTop)}`);
      if (atTop.height < 72 || atTop.height > 80) throw new Error(`desktop header height ${atTop.height}px outside 72-80`);
      const heroH = await evaluate(`document.querySelector("#hero").getBoundingClientRect().height`);
      await evaluate(`window.scrollTo({ top: ${heroH} + 60, behavior: "instant" })`); await sleep(300);
      if (await hidden()) throw new Error("header did not appear after the hero");
      await evaluate(`window.scrollTo({ top: ${heroH} * 0.5, behavior: "instant" })`); await sleep(300);
      if (!await hidden()) throw new Error("header did not hide on returning to the hero");

      await navigate(`${BASE}/#contact`);
      if (await hidden()) throw new Error("header hidden when deep-linked to a section");

      await viewport(375, 667);
      await navigate(`${BASE}/`);
      if (await hidden()) throw new Error("mobile header must stay available over the hero");
      return `hero boundary, internal hide-on-down/solid-on-up, anchor load and mobile verified (${atTop.height}px header)`;
    });

    await check("header: transparent, standalone DIGIVOXEL mark, adaptive light/dark theme, single top-left stroke", async () => {
      await viewport(1440, 900);
      await navigate(`${BASE}/about/`);
      const base = await evaluate(`(() => {
        const h = document.querySelector("[data-header]");
        const c = getComputedStyle(h);
        const p = getComputedStyle(h, "::before");
        const a = h.querySelector(".nav a");
        const mark = h.querySelector(".logo-mark");
        const m = getComputedStyle(mark);
        const mr = mark.getBoundingClientRect();
        return {
          bg: c.backgroundColor, blur: c.backdropFilter, shadow: c.boxShadow, border: c.borderBottomWidth,
          pseudoContent: p.content, theme: h.getAttribute("data-nav-theme"),
          linkColor: getComputedStyle(a).color, markColor: m.backgroundColor,
          mask: m.maskImage || m.webkitMaskImage, markW: mr.width, markRatio: mr.width / mr.height,
          labels: [...h.querySelectorAll(".nav a")].map((x) => x.textContent.trim()).join(","),
          logoText: h.querySelector(".logo").textContent.trim(),
          logoLabel: h.querySelector(".logo").getAttribute("aria-label"),
        };
      })()`);
      if (base.bg !== "rgba(0, 0, 0, 0)") throw new Error(`header has a background: ${base.bg}`);
      if (base.blur !== "none") throw new Error(`header still blurs: ${base.blur}`);
      if (base.shadow !== "none") throw new Error(`header shadow: ${base.shadow}`);
      if (base.border !== "0px") throw new Error(`header border: ${base.border}`);
      if (base.pseudoContent !== "none") throw new Error(`header still paints a gradient (${base.pseudoContent})`);
      if (base.theme !== "dark") throw new Error(`header starts in ${base.theme} theme on a dark page`);
      if (base.linkColor !== "rgb(255, 255, 255)") throw new Error(`navigation links are not white on dark: ${base.linkColor}`);
      if (base.markColor !== "rgb(255, 255, 255)") throw new Error(`wordmark is not white on dark: ${base.markColor}`);
      if (!/digivoxel-wordmark-white/.test(base.mask)) throw new Error(`wordmark mask missing (${base.mask})`);
      if (base.markW < 170 || base.markW > 190) throw new Error(`desktop wordmark ${base.markW}px outside 170-190`);
      if (Math.abs(base.markRatio - 1400 / 255) > 0.06) throw new Error(`wordmark aspect ${base.markRatio.toFixed(3)} distorts the approved geometry`);
      if (base.labels !== "Home,About,Services,Process,Work,Contact") throw new Error(`navigation labels changed: ${base.labels}`);
      if (base.logoText !== "") throw new Error(`navigation logo still contains text: ${base.logoText}`);
      if (base.logoLabel !== "DigiVoxel home") throw new Error(`navigation logo label ${base.logoLabel}`);

      const rest = await evaluate(`(() => { const a = document.querySelector(".nav a"); const r = a.getBoundingClientRect(); const b = getComputedStyle(a, "::before"); const af = getComputedStyle(a, "::after"); return { x: r.left + r.width / 2, y: r.top + r.height / 2, left: r.left, top: r.top, opacity: b.opacity, w: b.width, h: b.height, bl: b.borderLeftWidth, bt: b.borderTopWidth, after: af.content }; })()`);
      if (rest.after !== "none") throw new Error("navigation still has an underline/corner after-element");
      if (rest.opacity !== "0") throw new Error(`stroke visible at rest (${rest.opacity})`);
      if (rest.w !== "8px" || rest.h !== "8px" || rest.bl !== "1px" || rest.bt !== "1px") throw new Error(`stroke geometry ${JSON.stringify({ w: rest.w, h: rest.h, bl: rest.bl, bt: rest.bt })}`);
      await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: rest.x, y: rest.y });
      await sleep(350);
      const hover = await evaluate(`(() => { const a = document.querySelector(".nav a"); const r = a.getBoundingClientRect(); const b = getComputedStyle(a, "::before"); return { left: r.left, top: r.top, opacity: b.opacity, transform: b.transform }; })()`);
      await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: 5, y: 5 });
      await sleep(350);
      const off = await evaluate(`getComputedStyle(document.querySelector(".nav a"), "::before").opacity`);
      if (hover.opacity !== "1") throw new Error(`stroke did not appear on hover (${hover.opacity})`);
      if (hover.transform !== "none") throw new Error(`stroke still offset on hover (${hover.transform})`);
      if (Math.abs(hover.left - rest.left) > 0.5 || Math.abs(hover.top - rest.top) > 0.5) throw new Error("navigation label moved on hover");
      if (off !== "0") throw new Error(`stroke did not retract (${off})`);

      await navigate(`${BASE}/`);
      const themeAt = async (y) => {
        await evaluate(`window.scrollTo({ top: ${y}, behavior: "instant" })`);
        await sleep(450);
        return evaluate(`(() => { const h = document.querySelector("[data-header]"); return { theme: h.getAttribute("data-nav-theme"), link: getComputedStyle(h.querySelector(".nav a")).color, mark: getComputedStyle(h.querySelector(".logo-mark")).backgroundColor, y: Math.round(scrollY) }; })()`);
      };
      const servicesTop = await evaluate(`document.querySelector("#services").getBoundingClientRect().top + scrollY`);
      const above = await themeAt(servicesTop - 200);
      const inside = await themeAt(servicesTop + 200);
      const backAgain = await themeAt(servicesTop + 400);
      if (above.theme !== "dark") throw new Error(`theme ${above.theme} just above the light section`);
      if (inside.theme !== "light") throw new Error(`theme ${inside.theme} inside the light section`);
      if (inside.link !== "rgb(10, 10, 10)") throw new Error(`links are not near-black on light: ${inside.link}`);
      if (inside.mark !== "rgb(10, 10, 10)") throw new Error(`wordmark is not near-black on light: ${inside.mark}`);
      if (backAgain.theme !== "light") throw new Error(`theme lost after further scrolling (${backAgain.theme})`);

      await viewport(1024, 768);
      await sleep(400);
      const resized = await evaluate(`document.querySelector("[data-header]").getAttribute("data-nav-theme")`);
      if (resized !== "light") throw new Error(`theme ${resized} after resize inside the light section`);

      await viewport(1440, 900);
      await navigate(`${BASE}/#services`);
      let anchored = null;
      for (let i = 0; i < 16; i += 1) {
        await sleep(300);
        anchored = await evaluate(`(() => ({ theme: document.querySelector("[data-header]").getAttribute("data-nav-theme"), y: Math.round(scrollY), servicesTop: Math.round(document.querySelector("#services").getBoundingClientRect().top + scrollY) }))()`);
        if (anchored.y > 500 && anchored.theme === "light") break;
      }
      if (anchored.y < 500) throw new Error(`anchor navigation did not scroll (${anchored.y})`);
      // Chrome offsets the anchor target below the fixed header, so the header may
      // still sit over the previous (dark) section right after the jump.
      const expected = anchored.y + 38 < anchored.servicesTop ? "dark" : "light";
      if (anchored.theme !== expected) throw new Error(`theme ${anchored.theme} after direct anchor navigation (expected ${expected}, y ${anchored.y}, services ${anchored.servicesTop})`);
      await evaluate(`window.scrollTo({ top: ${anchored.servicesTop + 220}, behavior: "instant" })`);
      await sleep(400);
      const anchoredInside = await evaluate(`document.querySelector("[data-header]").getAttribute("data-nav-theme")`);
      if (anchoredInside !== "light") throw new Error(`theme ${anchoredInside} after scrolling past the anchor`);
      return `184px masked mark, white/black theme by section (dark→light→light, resize, anchor), 8px top-left stroke ${rest.opacity}→${hover.opacity}→${off}, label stationary`;
    });

    await check("footer: standalone white mark, Maps location, verified socials, white icons, no dock, no services row", async () => {
      await viewport(1440, 900);
      await navigate(`${BASE}/`);
      const state = await evaluate(`(() => {
        const f = document.querySelector(".site-footer");
        const mark = f.querySelector(".center .logo-mark");
        const mr = mark.getBoundingClientRect();
        const ms = getComputedStyle(mark);
        const loc = f.querySelector(".location");
        const socials = [...f.querySelectorAll(".socials .social")];
        const links = socials.filter((s) => s.tagName === "A");
        const clock = f.querySelector("[data-clock]");
        const bottom = f.querySelector(".footer-bottom");
        const br = socials[0].getBoundingClientRect();
        const icon = getComputedStyle(socials[0]);
        const iconSvg = getComputedStyle(socials[0].querySelector("svg"));
        const legalItems = [...f.querySelectorAll(".footer-bottom .legal a, .footer-bottom .legal button")];
        const ld = [...document.querySelectorAll('script[type="application/ld+json"]')].map((s) => s.textContent).join(" ");
        return {
          width: mr.width, ratio: mr.width / mr.height, color: ms.backgroundColor, mask: ms.maskImage || ms.webkitMaskImage,
          locHref: loc.href, locText: loc.textContent.trim().replace(/\\s+/g, " "), locTarget: loc.target, locRel: loc.rel,
          socialCount: socials.length, linkCount: links.length, pendingCount: socials.length - links.length,
          socials: links.map((a) => a.href).join(","), socialLabels: links.map((a) => a.getAttribute("aria-label")).join("|"), socialPlatforms: links.map((a) => a.dataset.platform).join(","),
          square: Math.abs(br.width - br.height) < 0.5, iconSize: br.width,
          icon: { color: icon.color, opacity: icon.opacity, border: icon.borderColor, bg: icon.backgroundColor, fill: iconSvg.fill, stroke: iconSvg.stroke },
          dock: Boolean(document.querySelector("[data-contact-dock]")),
          servicesRow: Boolean(f.querySelector(".footer-services")),
          clock: clock.textContent, tz: clock.dataset.tz,
          bottomDisplay: getComputedStyle(bottom).display, bottomJustify: getComputedStyle(bottom).justifyContent,
          legal: legalItems.map((x) => x.textContent.trim()).join("|"),
          legalDefault: legalItems.map((x) => { const c = getComputedStyle(x); const a = getComputedStyle(x, "::after"); return { text: x.textContent.trim(), color: c.color, decoration: c.textDecorationLine, after: a.content, transform: new DOMMatrixReadOnly(a.transform).a }; }),
          copy: f.querySelector(".footer-bottom .copy").textContent.trim(),
          blankRels: [...f.querySelectorAll("a[target=_blank]")].map((a) => a.rel).join(","),
          ldHasLinkedIn: ld.includes("linkedin.com/company/digivoxel"), ldHasFacebook: ld.includes("facebook.com/share/1DAxpqzcJ7"), ldHasInstagram: ld.includes("instagram.com"),
        };
      })()`);
      if (state.width < 330 || state.width > 380) throw new Error(`footer wordmark ${state.width}px outside 330-380`);
      if (Math.abs(state.ratio - 1400 / 255) > 0.06) throw new Error(`footer wordmark aspect ${state.ratio.toFixed(3)} distorts the geometry`);
      if (state.color !== "rgb(255, 255, 255)") throw new Error(`footer wordmark is not white: ${state.color}`);
      if (!/digivoxel-wordmark-white/.test(state.mask)) throw new Error(`footer wordmark mask missing (${state.mask})`);
      if (!state.locHref.startsWith("https://www.google.com/maps/place/Digivoxel/")) throw new Error(`location href ${state.locHref}`);
      if (!/Hyderabad, Telangana, India/.test(state.locText)) throw new Error(`location text ${state.locText}`);
      if (state.locTarget !== "_blank") throw new Error("Maps link does not open a new tab");
      if (!/noopener/.test(state.locRel) || !/noreferrer/.test(state.locRel)) throw new Error(`Maps rel ${state.locRel}`);
      if (state.socialCount !== 4) throw new Error(`expected four social slots, got ${state.socialCount}`);
      if (state.linkCount !== 2 || state.pendingCount !== 2) throw new Error(`expected two active + two pending socials, got ${state.linkCount}/${state.pendingCount}`);
      if (!state.socials.includes("https://www.linkedin.com/company/digivoxel/") || !state.socials.includes("https://www.facebook.com/share/1DAxpqzcJ7/")) throw new Error(`social destinations ${state.socials}`);
      if (!/DigiVoxel on LinkedIn/.test(state.socialLabels) || !/DigiVoxel on Facebook/.test(state.socialLabels)) throw new Error(`social labels ${state.socialLabels}`);
      if (!/linkedin/.test(state.socialPlatforms) || !/facebook/.test(state.socialPlatforms)) throw new Error(`social tracking ${state.socialPlatforms}`);
      if (!state.square || state.iconSize < 44 || state.iconSize > 48) throw new Error(`social target ${state.iconSize}px square=${state.square}`);
      if (state.icon.color !== "rgb(255, 255, 255)") throw new Error(`social icon colour ${state.icon.color}`);
      if (state.icon.opacity !== "1") throw new Error(`social icon opacity ${state.icon.opacity}`);
      if (state.icon.border !== "rgb(51, 51, 51)") throw new Error(`social border ${state.icon.border}`);
      if (state.icon.bg !== "rgba(0, 0, 0, 0)") throw new Error(`social background ${state.icon.bg}`);
      if (state.icon.fill !== "rgb(255, 255, 255)" || state.icon.stroke !== "none") throw new Error(`social svg fill/stroke ${state.icon.fill}/${state.icon.stroke}`);
      if (state.dock) throw new Error("floating contact dock still exists");
      if (state.servicesRow) throw new Error("footer services row still present");
      if (!/\d{2}:\d{2} (AM|PM) IST/.test(state.clock) || state.tz !== "Asia/Kolkata") throw new Error(`clock ${state.clock} (${state.tz})`);
      if (state.bottomDisplay !== "flex" || state.bottomJustify !== "space-between") throw new Error(`footer bottom layout ${state.bottomDisplay}/${state.bottomJustify}`);
      if (!/Terms & Conditions/.test(state.legal) || !/Privacy Policy/.test(state.legal) || !/Cookie preferences/.test(state.legal)) throw new Error(`legal links ${state.legal}`);
      for (const item of state.legalDefault) {
        if (item.color !== "rgb(255, 255, 255)") throw new Error(`${item.text} colour ${item.color}`);
        if (item.decoration !== "none") throw new Error(`${item.text} keeps a permanent underline`);
        if (item.after === "none") throw new Error(`${item.text} has no underline pseudo-element`);
        if (item.transform > 0.01) throw new Error(`${item.text} underline starts visible`);
      }
      if (!state.copy.startsWith("© DigiVoxel")) throw new Error(`copyright ${state.copy}`);
      if (state.blankRels.split(",").some((r) => !/noopener/.test(r))) throw new Error(`external link without noopener: ${state.blankRels}`);
      if (!state.ldHasLinkedIn || !state.ldHasFacebook || state.ldHasInstagram) throw new Error(`Organization sameAs wrong (in=${state.ldHasLinkedIn}, fb=${state.ldHasFacebook}, ig=${state.ldHasInstagram})`);

      // Social hover + legal underline interaction (the footer must be in view for pointer events).
      // Lazy sections above can still be resizing, so re-centre until the icon is actually under the pointer.
      let socialBox = null;
      for (let attempt = 0; attempt < 8; attempt += 1) {
        await evaluate(`(() => { const s = document.querySelector(".socials"); window.scrollTo({ top: Math.max(0, s.getBoundingClientRect().top + scrollY - innerHeight / 2), behavior: "instant" }); })()`);
        await sleep(500);
        socialBox = await evaluate(`(() => { const a = document.querySelector(".socials a.social[data-platform=linkedin]"); const r = a.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; const hit = document.elementFromPoint(x, y); return { x, y, vh: innerHeight, hit: hit && (hit.closest("a.social")?.dataset.platform || hit.tagName) }; })()`);
        if (socialBox.hit === "linkedin") break;
      }
      if (socialBox.hit !== "linkedin") throw new Error(`social pointer would hit ${socialBox.hit} at ${Math.round(socialBox.x)},${Math.round(socialBox.y)} (vh ${socialBox.vh})`);
      await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: socialBox.x, y: socialBox.y });
      await sleep(320);
      const socialHover = await evaluate(`(() => { const a = document.querySelector(".socials a.social[data-platform=linkedin]"); const s = getComputedStyle(a); const v = getComputedStyle(a.querySelector("svg")); return { border: s.borderColor, bg: s.backgroundColor, color: s.color, fill: v.fill }; })()`);
      if (socialHover.border !== "rgb(119, 119, 119)") throw new Error(`hover border ${socialHover.border}`);
      if (socialHover.bg !== "rgb(17, 17, 17)") throw new Error(`hover background ${socialHover.bg}`);
      if (socialHover.color !== "rgb(255, 255, 255)" || socialHover.fill !== "rgb(255, 255, 255)") throw new Error(`hover icon ${socialHover.color}/${socialHover.fill}`);

      let legalBox = null;
      for (let attempt = 0; attempt < 5; attempt += 1) {
        await evaluate(`window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" })`);
        await sleep(400);
        legalBox = await evaluate(`(() => { const a = document.querySelector(".footer-bottom .legal a"); const r = a.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; const hit = document.elementFromPoint(x, y); return { x, y, hit: hit && (hit.closest(".legal") ? hit.textContent.trim() : hit.tagName) }; })()`);
        if (/Terms & Conditions/.test(legalBox.hit)) break;
      }
      if (!/Terms & Conditions/.test(legalBox.hit)) throw new Error(`legal pointer would hit ${legalBox.hit}`);
      await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: legalBox.x, y: legalBox.y });
      await sleep(320);
      const legalOn = await evaluate(`new DOMMatrixReadOnly(getComputedStyle(document.querySelector(".footer-bottom .legal a"), "::after").transform).a`);
      await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: 5, y: 5 });
      await sleep(320);
      const legalOff = await evaluate(`new DOMMatrixReadOnly(getComputedStyle(document.querySelector(".footer-bottom .legal a"), "::after").transform).a`);
      if (legalOn < 0.9) throw new Error(`legal underline did not animate in (${legalOn})`);
      if (legalOff > 0.1) throw new Error(`legal underline did not retract (${legalOff})`);

      await navigate(`${BASE}/services/`);
      const serviceLinks = await evaluate(`[...new Set([...document.querySelectorAll('a[href^="/services/"]')].map((a) => new URL(a.href).pathname))].filter((p) => p !== "/services/").length`);
      if (serviceLinks < 7) throw new Error(`only ${serviceLinks} service pages linked from the hub after removing the footer row`);

      await viewport(390, 844);
      await navigate(`${BASE}/`);
      const mobile = await evaluate(`(() => { const f = document.querySelector(".site-footer"); const s = f.querySelector(".socials").getBoundingClientRect(); return { overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth, socialRight: s.right, vw: document.documentElement.clientWidth, align: getComputedStyle(f.querySelector(".footer-contact")).alignItems }; })()`);
      if (mobile.overflow) throw new Error("horizontal overflow at 390px");
      if (mobile.socialRight > mobile.vw + 1) throw new Error("social icons overflow on mobile");
      return `360px white masked mark, Maps + LinkedIn/Facebook verified, 4 slots (2 links/2 pending), white 46px icons, no dock, clock IST, legal underline in/out ${legalOn.toFixed(1)}/${legalOff.toFixed(1)}, 7 service pages linked, mobile clean`;
    });

    await check("mobile polish: aligned footer rows, optically centred socials, explicit legal rows, single-line email, equal FAQ art regions", async () => {
      await viewport(375, 667);
      await navigate(`${BASE}/`);
      const st = await evaluate(`(() => {
        const f = document.querySelector(".site-footer");
        const rows = [...f.querySelectorAll(".footer-contact > a")].map((a) => { const r = a.getBoundingClientRect(); const ic = a.querySelector("svg").getBoundingClientRect(); const t = a.querySelector("span").getBoundingClientRect(); return { w: Math.round(r.width), l: Math.round(r.left), icon: Math.round(ic.left), iconW: Math.round(ic.width), text: Math.round(t.left) }; });
        const socials = [...f.querySelectorAll(".socials .social")].map((el) => { const b = el.getBoundingClientRect(), s = el.querySelector("svg").getBoundingClientRect(); return { bw: Math.round(b.width), bh: Math.round(b.height), dx: +((s.left + s.width / 2) - (b.left + b.width / 2)).toFixed(1), dy: +((s.top + s.height / 2) - (b.top + b.height / 2)).toFixed(1) }; });
        const legal = f.querySelector(".footer-bottom .legal");
        const separators = [...legal.querySelectorAll("i")].map((i) => getComputedStyle(i).display);
        const email = document.querySelector('.contact .contact-details a[href^="mailto:"]');
        const er = email.getBoundingClientRect();
        const arts = [...document.querySelectorAll(".bento .card .art")].map((a) => { const r = a.getBoundingClientRect(); return Math.round(r.width) + "x" + Math.round(r.height); });
        const hp = getComputedStyle(document.querySelector("[data-header]"), "::before");
        return {
          rows, socials, separators,
          termsTop: Math.round(legal.querySelector("a").getBoundingClientRect().top),
          cookieTop: Math.round(f.querySelector(".cookie-prefs").getBoundingClientRect().top),
          copyAlign: getComputedStyle(f.querySelector(".footer-bottom .copy")).textAlign,
          emailLines: Math.round(er.height / parseFloat(getComputedStyle(email).lineHeight)),
          emailRight: Math.round(er.right), vw: document.documentElement.clientWidth,
          arts, headerBg: hp.backgroundImage, headerPointer: hp.pointerEvents,
        };
      })()`);
      if (new Set(st.rows.map((r) => r.l)).size !== 1) throw new Error(`footer rows start at different edges: ${st.rows.map((r) => r.l)}`);
      if (new Set(st.rows.map((r) => r.text)).size !== 1) throw new Error(`footer text edges differ: ${st.rows.map((r) => r.text)}`);
      if (new Set(st.rows.map((r) => r.iconW)).size !== 1) throw new Error(`footer icon widths differ: ${st.rows.map((r) => r.iconW)}`);
      if (st.socials.some((s) => s.bw !== 44 || s.bh !== 44)) throw new Error(`social targets ${st.socials.map((s) => s.bw + "x" + s.bh)}`);
      if (st.socials.some((s) => Math.abs(s.dx) > 0.5 || Math.abs(s.dy) > 0.5)) throw new Error(`social icons off-centre: ${JSON.stringify(st.socials)}`);
      if (st.separators.filter((d) => d !== "none").length !== 1) throw new Error(`legal separators ${st.separators}`);
      if (!(st.cookieTop > st.termsTop)) throw new Error("cookie preferences did not move to the second row");
      if (st.copyAlign !== "center") throw new Error(`copyright align ${st.copyAlign}`);
      if (st.emailLines !== 1) throw new Error(`email occupies ${st.emailLines} lines`);
      if (st.emailRight > st.vw + 1) throw new Error("email overflows the viewport");
      if (new Set(st.arts).size !== 1) throw new Error(`FAQ art regions differ: ${st.arts}`);
      if (!/linear-gradient/.test(st.headerBg) || st.headerPointer !== "none") throw new Error(`mobile header contrast ${st.headerBg} / ${st.headerPointer}`);
      return `rows aligned at ${st.rows[0].l}/${st.rows[0].text}, 4×44px socials centred ±0.5px, legal 2 rows with 1 separator, email 1 line, FAQ art ${st.arts[0]}, header contrast fade`;
    });

    await check("videos 375: every existing panel fits, equal capsule sizes, no layout shift on init", async () => {
      await viewport(375, 667);
      await navigate(`${BASE}/`);
      const state = await evaluate(`(async () => {
        const sec = document.querySelector("#gen-videos");
        const staticH = Math.round(sec.getBoundingClientRect().height);
        window.scrollTo({ top: sec.getBoundingClientRect().top + scrollY - 80, behavior: "instant" });
        await new Promise((r) => setTimeout(r, 2000));
        const wrap = sec.querySelector(".vgal-items");
        const items = [...sec.querySelectorAll(".vgal-item")];
        const boxes = items.map((el) => el.getBoundingClientRect());
        const head = sec.querySelector(".small-heading").getBoundingClientRect();
        return {
          count: items.length,
          clipped: boxes.filter((b) => b.left < -0.5 || b.right > document.documentElement.clientWidth + 0.5).length,
          widths: [...new Set(boxes.map((b) => +b.width.toFixed(1)))],
          heights: [...new Set(boxes.map((b) => +b.height.toFixed(1)))],
          firstX: +boxes[0].left.toFixed(1), lastRight: +boxes[boxes.length - 1].right.toFixed(1),
          vw: document.documentElement.clientWidth, headX: Math.round(head.left),
          gap: getComputedStyle(wrap).gap, liveH: Math.round(sec.getBoundingClientRect().height), staticH,
          radius: getComputedStyle(items[0]).borderRadius,
        };
      })()`);
      if (state.count !== 8) throw new Error(`existing panel count changed: ${state.count}`);
      if (state.clipped) throw new Error(`${state.clipped} panels clipped`);
      if (state.widths.length !== 1 || state.heights.length !== 1) throw new Error(`unequal capsules ${JSON.stringify(state)}`);
      if (Math.abs(state.firstX - 22) > 1 || Math.abs(state.lastRight - (state.vw - 22)) > 1) throw new Error(`outer margins ${state.firstX}/${state.vw - state.lastRight}`);
      if (state.gap !== "4px") throw new Error(`panel gap ${state.gap}`);
      if (state.headX !== Math.round(state.firstX)) throw new Error(`heading ${state.headX} not aligned with gallery ${state.firstX}`);
      if (Math.abs(state.liveH - state.staticH) > 1) throw new Error(`layout shift on init: ${state.staticH} → ${state.liveH}`);
      if (state.radius !== "100px") throw new Error(`capsule radius ${state.radius}`);
      return `8 panels ${state.widths[0]}×${state.heights[0]}px, 22px margins, ${state.gap} gap, section ${state.liveH}px (static ${state.staticH}px)`;
    });

    await check("section labels keep the original uppercase 22px role", async () => {
      await viewport(1440, 900);
      await navigate(`${BASE}/`);
      const state = await evaluate(`(() => ["#stack", "#gen-videos"].map((root) => { const el = document.querySelector(root + " .small-heading :is(h2,h3,h4)"); if (!el) return { root, missing: true }; const c = getComputedStyle(el); return { root, tag: el.tagName, size: c.fontSize, weight: c.fontWeight, transform: c.textTransform, family: c.fontFamily.split(",")[0], lineHeight: c.lineHeight }; }))()`);
      for (const s of state) {
        if (s.missing) throw new Error(`missing small heading in ${s.root}`);
        if (s.size !== "22px" || s.weight !== "600" || s.transform !== "uppercase" || s.family !== '"Mozilla Text"' || s.lineHeight !== "24px") {
          throw new Error(`${s.root}: ${JSON.stringify(s)}`);
        }
      }
      return state.map((s) => `${s.root}:${s.tag} ${s.size}/${s.weight}/${s.transform}`).join(" · ");
    });

    await check("growth animation: one readable phrase at a time, always inside the viewport", async () => {
      await viewport(1440, 900);
      await navigate(`${BASE}/`);
      const top = await evaluate(`(() => { const r = document.querySelector("#stack").getBoundingClientRect(); return { top: r.top + scrollY }; })()`);
      await evaluate(`window.scrollTo({ top: ${top.top}, behavior: "instant" })`);
      await sleep(1400);
      const live = await evaluate(`(() => { const r = document.querySelector("#stack").getBoundingClientRect(); return { top: r.top + scrollY, height: r.height, vh: innerHeight }; })()`);
      const samples = [];
      for (const p of [0, 0.25, 0.5, 0.75, 1]) {
        await evaluate(`window.scrollTo({ top: ${live.top} + (${live.height} - ${live.vh}) * ${p}, behavior: "instant" })`);
        await sleep(1400);
        const sample = await evaluate(`(() => {
          const cw = document.documentElement.clientWidth;
          const words = [...document.querySelectorAll("#stack .stack-words span")].map((s) => { const c = getComputedStyle(s); const r = s.getBoundingClientRect(); return { o: Number(c.opacity), l: Math.round(r.left), r: Math.round(r.right), w: Math.round(r.width), t: s.textContent }; });
          const topWord = words.reduce((a, b) => (b.o > a.o ? b : a), words[0]);
          return { multipleOpaque: words.filter((w) => w.o > 0.8).length, topWord, cw, overflow: document.documentElement.scrollWidth - cw };
        })()`);
        if (sample.multipleOpaque > 1) throw new Error(`p=${p}: ${sample.multipleOpaque} phrases above 0.8 opacity`);
        if (sample.topWord.o > 0.5 && (sample.topWord.l < -1 || sample.topWord.r > sample.cw + 1)) throw new Error(`p=${p}: active "${sample.topWord.t}" clipped (${sample.topWord.l}..${sample.topWord.r} of ${sample.cw})`);
        if (sample.overflow > 1) throw new Error(`p=${p}: horizontal overflow ${sample.overflow}`);
        if (p === 0 && (sample.topWord.t !== "Clarity in Positioning" || sample.topWord.o < 0.85)) throw new Error(`p=0 first phrase not focused (${sample.topWord.t} @ ${sample.topWord.o})`);
        if (p === 1 && (sample.topWord.t !== "Analytics & Reporting" || sample.topWord.o < 0.85)) throw new Error(`p=1 last phrase not focused (${sample.topWord.t} @ ${sample.topWord.o})`);
        samples.push(`${p}:${sample.topWord.t}@${sample.topWord.o.toFixed(2)}`);
      }
      return samples.join(" · ");
    });

    await check("videos: compact section, original heading role, media in view", async () => {
      await viewport(1440, 900);
      await navigate(`${BASE}/`);
      await evaluate(`document.querySelector("#gen-videos").scrollIntoView({ behavior: "instant", block: "start" })`);
      for (let i = 0; i < 20; i += 1) {
        if (await evaluate(`!document.querySelector("#gen-videos").classList.contains("is-static")`)) break;
        await sleep(250);
      }
      await sleep(600);
      const state = await evaluate(`(() => {
        const sec = document.querySelector("#gen-videos");
        const h = sec.querySelector(".small-heading :is(h2,h3,h4)");
        const items = sec.querySelector(".vgal-items");
        const r = sec.getBoundingClientRect(), ir = items.getBoundingClientRect();
        return {
          height: Math.round(r.height), vh: innerHeight,
          heading: h && { text: h.textContent, size: getComputedStyle(h).fontSize, transform: getComputedStyle(h).textTransform },
          mediaTop: Math.round(ir.top), mediaBottom: Math.round(ir.bottom),
          videos: sec.querySelectorAll("video").length,
        };
      })()`);
      if (state.height > state.vh * 1.05) throw new Error(`videos section ${state.height}px taller than viewport ${state.vh}`);
      if (!state.heading || state.heading.transform !== "uppercase" || state.heading.size !== "22px") throw new Error(`videos heading ${JSON.stringify(state.heading)}`);
      if (state.videos !== 8) throw new Error(`expected 8 video previews, found ${state.videos}`);
      if (state.mediaBottom < 0 || state.mediaTop > state.vh) throw new Error("no media preview inside the viewport");
      return `height ${state.height}px, media ${state.mediaTop}..${state.mediaBottom}, ${state.videos} previews`;
    });

    await check("our clients keeps the original tunnel, heading and stat-card treatment", async () => {
      await viewport(1440, 900);
      await navigate(`${BASE}/`);
      await evaluate(`document.querySelector("#testimonials").scrollIntoView({ behavior: "instant", block: "start" })`);
      await sleep(1400);
      const state = await evaluate(`(() => {
        const section = document.querySelector("#testimonials");
        const heading = section.querySelector(".content > h2");
        const cards = [...section.querySelectorAll(".t-card")];
        const card = cards[0];
        const name = card && card.querySelector(".name");
        const c = card ? getComputedStyle(card) : null;
        const n = name ? getComputedStyle(name) : null;
        return {
          heading: heading && heading.textContent.trim(),
          headingSize: heading && getComputedStyle(heading).fontSize,
          cards: cards.length,
          names: cards.map((x) => x.querySelector(".name")?.textContent.trim()),
          roles: cards.map((x) => x.querySelector(".role span")?.textContent.trim()),
          bg: c && c.backgroundColor, padding: c && c.padding,
          nameSize: n && n.fontSize,
          tunnelImgs: section.querySelectorAll(".tunnel-world img").length,
          isStatic: section.classList.contains("is-static"),
          replacement: section.innerText.includes("What we do") || section.innerText.includes("Explore "),
        };
      })()`);
      if (state.heading !== "Our Clients.") throw new Error(`heading is "${state.heading}"`);
      if (state.cards !== 4) throw new Error(`expected 4 stat cards, found ${state.cards}`);
      if (JSON.stringify(state.names) !== JSON.stringify(["10+", "30+", "100K+", "2024"]) || JSON.stringify(state.roles) !== JSON.stringify(["Brands", "Successful Projects", "Impressions Delivered", "Our Group Established"])) throw new Error(`stats ${JSON.stringify(state.names)} / ${JSON.stringify(state.roles)}`);
      if (state.bg !== "rgba(0, 0, 0, 0)") throw new Error(`card has a panel background: ${state.bg}`);
      if (state.padding !== "0px") throw new Error(`card padding changed: ${state.padding}`);
      if (state.nameSize !== "32px") throw new Error(`stat name ${state.nameSize}, expected the original inline 32px`);
      if (!state.tunnelImgs) throw new Error("tunnel images missing");
      if (state.isStatic) throw new Error("tunnel did not initialise on desktop");
      if (state.replacement) throw new Error("replacement service content still present");
      return `"${state.heading}" ${state.headingSize}, ${state.cards} stats, transparent cards, ${state.tunnelImgs} tunnel images`;
    });

    await check("services: original cylinder, Request Pricing cursor", async () => {
      await viewport(1440, 900);
      await navigate(`${BASE}/`);
      await evaluate(`document.querySelector("#services").scrollIntoView({ behavior: "instant", block: "start" })`);
      await sleep(1600);
      const state = await evaluate(`(() => {
        const sec = document.querySelector("#services");
        const sticky = sec.querySelector("a.sticky");
        const words = [...sec.querySelectorAll(".cylinder-inner span")];
        return {
          isStatic: sec.classList.contains("is-static"),
          stickyHref: sticky && sticky.getAttribute("href"),
          cursor: sticky && sticky.dataset.cursor,
          words: words.map((w) => w.textContent),
          transformed: words.filter((w) => getComputedStyle(w).transform !== "none").length,
          pricingButton: Boolean(sec.querySelector(".services-pricing, .services-link")),
          bg: getComputedStyle(sec).backgroundImage,
          height: Math.round(sec.getBoundingClientRect().height),
        };
      })()`);
      if (state.isStatic) throw new Error("cylinder did not initialise on desktop");
      if (state.stickyHref !== "#contact") throw new Error(`pricing link goes to ${state.stickyHref}`);
      if (state.cursor !== "pricing") throw new Error(`pricing cursor attribute missing (${state.cursor})`);
      const expected = ["Brand Strategy", "Visual Identity", "Digital Marketing", "Performance Ads", "Social Media", "SEO & Growth", "Media Planning"];
      if (JSON.stringify(state.words) !== JSON.stringify(expected)) throw new Error(`service labels ${JSON.stringify(state.words)}`);
      if (!state.transformed) throw new Error("cylinder applied no transforms");
      if (state.pricingButton) throw new Error("static pricing button still present");
      if (!state.bg.includes("linear-gradient")) throw new Error("services gradient missing");

      // Real custom cursor: hover the pricing area, then leave it.
      const box = await evaluate(`(() => { const r = document.querySelector("#services a.sticky").getBoundingClientRect(); return { x: r.left + r.width / 2, y: Math.max(120, Math.min(innerHeight - 120, r.top + 300)) }; })()`);
      await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: box.x, y: box.y });
      await sleep(500);
      const on = await evaluate(`(() => { const c = document.querySelector(".custom-cursor"); return c ? { on: c.classList.contains("is-on"), text: c.innerText.replace(/\\s+/g, " ").trim(), bg: getComputedStyle(c.querySelector(".c-circle") || c.firstElementChild).backgroundColor } : null; })()`);
      await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: 5, y: 5 });
      await sleep(400);
      const off = await evaluate(`(() => { const c = document.querySelector(".custom-cursor"); return c ? c.classList.contains("is-on") : false; })()`);
      if (!on || !on.on) throw new Error("pricing cursor did not appear on hover");
      if (!/request pricing/i.test(on.text)) throw new Error(`cursor text "${on.text}"`);
      if (off) throw new Error("pricing cursor did not disappear when leaving");
      return `${state.words.length} original labels, cylinder ${state.height}px, cursor "${on.text}" ${on.bg}`;
    });

    await check("growth animation on mobile: active phrase fits and only one is readable", async () => {
      await viewport(375, 667);
      await navigate(`${BASE}/`);
      const top = await evaluate(`(() => { const r = document.querySelector("#stack").getBoundingClientRect(); return { top: r.top + scrollY }; })()`);
      await evaluate(`window.scrollTo({ top: ${top.top}, behavior: "instant" })`);
      await sleep(1400);
      const live = await evaluate(`(() => { const r = document.querySelector("#stack").getBoundingClientRect(); return { top: r.top + scrollY, height: r.height, vh: innerHeight }; })()`);
      for (const p of [0, 0.25, 0.5, 0.75]) {
        await evaluate(`window.scrollTo({ top: ${live.top} + (${live.height} - ${live.vh}) * ${p}, behavior: "instant" })`);
        await sleep(1300);
        const sample = await evaluate(`(() => {
          const cw = document.documentElement.clientWidth;
          const words = [...document.querySelectorAll("#stack .stack-words span")].map((s) => { const c = getComputedStyle(s); const r = s.getBoundingClientRect(); return { o: Number(c.opacity), l: Math.round(r.left), r: Math.round(r.right), t: s.textContent }; });
          const topWord = words.reduce((a, b) => (b.o > a.o ? b : a), words[0]);
          return { multipleOpaque: words.filter((w) => w.o > 0.8).length, topWord, cw };
        })()`);
        if (sample.multipleOpaque > 1) throw new Error(`p=${p}: ${sample.multipleOpaque} phrases above 0.8`);
        if (sample.topWord.o > 0.5 && (sample.topWord.l < -1 || sample.topWord.r > sample.cw + 1)) throw new Error(`p=${p}: "${sample.topWord.t}" clipped (${sample.topWord.l}..${sample.topWord.r} of ${sample.cw})`);
      }
      return "4 progress samples readable and inside 375px";
    });

    await check("mobile immersive sections initialise without overflow", async () => {
      await viewport(375, 667);
      await navigate(`${BASE}/`);
      for (const selector of ["#services", "#stack", "#testimonials"]) {
        await evaluate(`document.querySelector("${selector}").scrollIntoView({ behavior: "instant", block: "start" })`);
        await sleep(1400);
        const state = await evaluate(`(() => { const el = document.querySelector("${selector}"); return { isStatic: el.classList.contains("is-static"), overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth, widths: [...el.querySelectorAll(".cylinder-inner span")].map((a) => a.offsetWidth), cw: document.documentElement.clientWidth }; })()`);
        if (state.isStatic) throw new Error(`${selector} did not initialise on mobile`);
        if (state.overflow > 1) throw new Error(`${selector} causes ${state.overflow}px horizontal overflow`);
        const widest = state.widths.length ? Math.max(...state.widths) : 0;
        if (widest > state.cw) throw new Error(`widest service name ${widest}px exceeds ${state.cw}px`);
      }
      return "services, growth and tunnel initialise at 375px with no overflow";
    });

    // ---------- 2b. Hero screenshots at every required viewport ----------
    for (const [width, height] of [[320, 568], [375, 667], [390, 844], [430, 932], [768, 1024], [1024, 768], [1280, 720], [1366, 768], [1440, 900], [1920, 1080]]) {
      await check(`hero screenshot ${width}x${height}`, async () => {
        await viewport(width, height);
        await navigate(`${BASE}/`);
        const shot = await send("Page.captureScreenshot", { format: "png" });
        fs.writeFileSync(path.join(SHOTS, `hero-${width}x${height}.png`), Buffer.from(shot.data, "base64"));
        return `hero-${width}x${height}.png`;
      });
    }

    // ---------- 3. Mobile menu ----------
    await check("mobile menu: opens, traps focus, Escape closes and restores focus", async () => {
      await viewport(375, 667);
      await navigate(`${BASE}/about/`);
      const opened = await evaluate(`(() => {
        const trigger = document.querySelector("[data-menu-open]");
        trigger.focus(); trigger.click();
        const menu = document.querySelector("[data-menu]");
        return { expanded: trigger.getAttribute("aria-expanded"), hidden: menu.getAttribute("aria-hidden"), inert: menu.hasAttribute("inert"), focusInside: menu.contains(document.activeElement), open: menu.classList.contains("is-open") };
      })()`);
      if (opened.expanded !== "true" || opened.hidden !== "false" || opened.inert || !opened.focusInside || !opened.open) throw new Error(`bad open state ${JSON.stringify(opened)}`);
      await send("Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
      await send("Input.dispatchKeyEvent", { type: "keyUp", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
      await sleep(150);
      const closed = await evaluate(`(() => { const menu = document.querySelector("[data-menu]"); return { hidden: menu.getAttribute("aria-hidden"), inert: menu.hasAttribute("inert"), expanded: document.querySelector("[data-menu-open]").getAttribute("aria-expanded"), focusOnTrigger: document.activeElement === document.querySelector("[data-menu-open]") }; })()`);
      if (closed.hidden !== "true" || !closed.inert || closed.expanded !== "false" || !closed.focusOnTrigger) throw new Error(`bad close state ${JSON.stringify(closed)}`);
      return "open/focus/Escape/restore verified";
    });

    // ---------- 3. Consent dialog (inactive build) ----------
    await check("consent: footer dialog opens, save stores booleans only, no vendor script", async () => {
      await viewport(1440, 900);
      await navigate(`${BASE}/`);
      const state = await evaluate(`(async () => {
        localStorage.clear();
        document.querySelector("[data-consent-open]").click();
        await new Promise((r) => setTimeout(r, 100));
        const dialog = document.querySelector("[data-consent-dialog]");
        const panel = dialog.querySelector(".consent-panel");
        const opened = { hidden: dialog.hidden, ariaHidden: dialog.getAttribute("aria-hidden"), focusInPanel: panel.contains(document.activeElement), analyticsDisabled: dialog.querySelector("[data-consent-analytics]").disabled, replayDisabled: dialog.querySelector("[data-consent-replay]").disabled };
        dialog.querySelector("[data-consent-save]").click();
        await new Promise((r) => setTimeout(r, 100));
        return { opened, closed: dialog.hidden, saved: localStorage.getItem("dv-cookie-preferences"), gtmScripts: document.querySelectorAll('script[src*="googletagmanager"], script[src*="clarity"]').length, cookies: document.cookie };
      })()`);
      if (state.opened.hidden || state.opened.ariaHidden !== "false" || !state.opened.focusInPanel) throw new Error(`dialog did not open accessibly ${JSON.stringify(state.opened)}`);
      if (!state.opened.analyticsDisabled || !state.opened.replayDisabled) throw new Error("optional switches must be disabled while tracking is inactive");
      if (!state.closed) throw new Error("dialog did not close");
      const saved = JSON.parse(state.saved);
      if (Object.keys(saved).sort().join(",") !== "analytics,replay,savedAt,schema,version") throw new Error(`unexpected stored keys ${Object.keys(saved)}`);
      if (saved.analytics !== false || saved.replay !== false) throw new Error("inactive build must not grant optional consent");
      if (state.gtmScripts !== 0) throw new Error("vendor script loaded without activation");
      return "dialog accessible, choice stored, no vendor script";
    });

    // ---------- 4. Form validation ----------
    await check("contact form: empty submit shows required-field errors (name, phone) and sends no request", async () => {
      await viewport(375, 667);
      await navigate(`${BASE}/#contact`);
      const state = await evaluate(`(() => {
        const form = document.querySelector("[data-contact-form]");
        const before = performance.getEntriesByType("resource").length;
        form.querySelector('button[type="submit"]').click();
        const nameErr = document.getElementById("err-name").textContent;
        const phoneErr = document.getElementById("err-phone").textContent;
        const emailErr = document.getElementById("err-email").textContent;
        const msgErr = document.getElementById("err-message").textContent;
        const invalid = document.getElementById("f-name").getAttribute("aria-invalid");
        const phoneInvalid = document.getElementById("f-phone").getAttribute("aria-invalid");
        const status = document.querySelector("[data-form-status]").textContent;
        return { nameErr, phoneErr, emailErr, msgErr, invalid, phoneInvalid, status, after: performance.getEntriesByType("resource").length - before };
      })()`);
      if (!state.nameErr || !state.phoneErr) throw new Error(`missing required-field errors ${JSON.stringify(state)}`);
      if (state.emailErr || state.msgErr) throw new Error(`optional fields must not error when empty ${JSON.stringify(state)}`);
      if (state.invalid !== "true" || state.phoneInvalid !== "true") throw new Error("aria-invalid not set on required fields");
      if (!/check the highlighted fields/i.test(state.status)) throw new Error("status not announced");
      if (state.after !== 0) throw new Error("invalid form should not send a request");
      return "name+phone errors associated, optional fields clean, no network";
    });

    // ---------- 5. No-JS ----------
    await check("no-JS: content visible and navigation usable", async () => {
      await viewport(375, 667);
      await send("Emulation.setScriptExecutionDisabled", { value: true });
      await navigate(`${BASE}/`);
      const state = await evaluate(`(() => {
        const welcome = document.querySelector(".welcome h2");
        const style = getComputedStyle(welcome.querySelector(".split-line > span"));
        const cards = document.querySelectorAll(".bento .card").length;
        return { opacity: style.opacity, transform: style.transform, cards, menuLinks: document.querySelectorAll(".nav a").length };
      })()`);
      await send("Emulation.setScriptExecutionDisabled", { value: false });
      if (state.opacity !== "1" || state.transform !== "none") throw new Error(`reveal content hidden without JS: ${JSON.stringify(state)}`);
      if (!state.cards) throw new Error("FAQ content missing without JS");
      return "content readable without JS";
    });

    // ---------- 6. Reduced motion ----------
    await check("reduced motion: static fallbacks, no animated stack/cylinder init, no magnetic CTA", async () => {
      await viewport(1440, 900);
      await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
      await navigate(`${BASE}/`);
      const state = await evaluate(`(() => ({ servicesStatic: document.querySelector(".services").classList.contains("is-static"), stackStatic: document.querySelector(".stack").classList.contains("is-static"), testimonialsStatic: document.querySelector(".testimonials").classList.contains("is-static"), curvedStatic: document.querySelector(".curved-menu").classList.contains("is-static") }))()`);
      const box = await evaluate(`(() => { const r = document.querySelector(".hero-cta").getBoundingClientRect(); return { cx: r.x + r.width / 2, cy: r.y + r.height / 2 }; })()`);
      await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: box.cx + 40, y: box.cy + 10 });
      await sleep(500);
      const magnetic = await evaluate(`new DOMMatrixReadOnly(getComputedStyle(document.querySelector(".hero-cta-surface")).transform).m41`);
      await send("Emulation.setEmulatedMedia", { features: [] });
      if (!state.servicesStatic || !state.stackStatic || !state.testimonialsStatic || !state.curvedStatic) throw new Error(`reduced motion not honoured ${JSON.stringify(state)}`);
      if (Math.abs(magnetic) > 0.2) throw new Error(`magnetic CTA active under reduced motion (${magnetic})`);
      return "all scroll showpieces static, magnetic CTA disabled";
    });

    // ---------- 7. Static mobile layout at 375 ----------
    await check("375x667: services/stack/testimonials use readable static layout", async () => {
      await viewport(375, 667);
      await navigate(`${BASE}/`);
      const state = await evaluate(`(() => {
        const stack = document.querySelector(".stack");
        const words = [...stack.querySelectorAll(".stack-words span")];
        const box = words[0].getBoundingClientRect();
        return {
          stackStatic: stack.classList.contains("is-static"),
          wordsVisible: words.every((w) => getComputedStyle(w).opacity === "1"),
          withinViewport: box.right <= window.innerWidth + 1 && box.left >= -1,
          stackHeight: stack.getBoundingClientRect().height,
          servicesStatic: document.querySelector(".services").classList.contains("is-static"),
        };
      })()`);
      if (!state.stackStatic || !state.servicesStatic) throw new Error("mobile should use static layout");
      if (!state.wordsVisible) throw new Error("stack words not fully visible");
      if (!state.withinViewport) throw new Error("stack word clipped outside viewport");
      if (state.stackHeight > 2000) throw new Error(`stack still an oversized scroll region (${state.stackHeight}px)`);
      return `static lists, stack ${Math.round(state.stackHeight)}px, no clipping`;
    });

    // ---------- 8. Service pages ----------
    for (const url of ["/services/", "/services/seo/", "/cases/", "/cases/the-good-pantry/", "/cases/hypertech/", "/privacy/", "/terms/", "/404.html"]) {
      await check(`page ${url}: renders with one h1 and no console errors`, async () => {
        await viewport(1440, 900);
        clearEvents();
        await navigate(`${BASE}${url}`);
        const state = await evaluate(`(() => ({ h1: document.querySelectorAll("h1").length, title: document.title, canonical: document.querySelector('link[rel="canonical"]')?.href, body: document.body.innerText.length }))()`);
        const errors = consoleErrors();
        if (state.h1 !== 1) throw new Error(`expected one h1, found ${state.h1}`);
        if (!state.body) throw new Error("page has no text content");
        if (errors.length) throw new Error(errors.join(" | "));
        return `${state.title} (${state.canonical})`;
      });
    }

    // ---------- 8a. Inner pages on a phone ----------
    for (const url of ["/services/seo/", "/cases/hypertech/", "/about/", "/privacy/"]) {
      await check(`mobile ${url}: no overflow, one h1, no console errors`, async () => {
        await viewport(375, 667);
        clearEvents();
        await navigate(`${BASE}${url}`);
        const state = await evaluate(`(() => ({ overflow: document.documentElement.scrollWidth - window.innerWidth, h1: document.querySelectorAll("h1").length, broken: [...document.images].filter((i) => i.src && i.complete && i.naturalWidth === 0).length }))()`);
        const errors = consoleErrors();
        if (state.overflow > 1) throw new Error(`horizontal overflow ${state.overflow}px`);
        if (state.h1 !== 1) throw new Error(`expected one h1, found ${state.h1}`);
        if (state.broken) throw new Error(`${state.broken} broken images`);
        if (errors.length) throw new Error(errors.join(" | "));
        return "no overflow, one h1, assets and console clean";
      });
    }

    // Real work only: verify exclusions and category filtering.
    await check("homepage CASES slider is removed", async () => {
      await viewport(1440, 900);
      await navigate(`${BASE}/`);
      const state = await evaluate(`({ retired: !!document.querySelector("[data-cases-slider], #cases, .cases-slider"), clients: !!document.querySelector("#testimonials") })`);
      if (state.retired || !state.clients) throw new Error(JSON.stringify(state));
      return "slider absent, Our Clients preserved";
    });
    await check("Work portfolio and category filters", async () => {
      await viewport(1440, 900);
      await navigate(`${BASE}/cases/`);
      const state = await evaluate(`(() => {
        const visible=()=>[...document.querySelectorAll("[data-project-categories]:not([hidden])")].map(p=>p.id);
        const results = {all:visible()};
        for (const [name,key] of [["branding","branding"],["websites","websites"],["ui-ux","ui-ux"],["ui-ux","reset"]]) {
          document.querySelector('[data-portfolio-filter="' + name + '"]').click();
          results[key] = visible();
        }
        return {results, filterKeys:[...document.querySelectorAll("[data-portfolio-filter]")].map(b=>b.dataset.portfolioFilter), retired: !!document.querySelector(".explorations, [data-portfolio-carousel]"), link: document.querySelector("#the-good-pantry a").getAttribute("href")};
      })()`);
      const expected = {all:["dealdirect","woah","eventica","the-good-pantry"], branding:["woah","the-good-pantry"], websites:["dealdirect","woah"], "ui-ux":["eventica"], reset:["dealdirect","woah","eventica","the-good-pantry"]};
      if (JSON.stringify(state.filterKeys) !== JSON.stringify(["websites","ui-ux","branding"]) || state.retired || state.link !== "/cases/the-good-pantry/" || JSON.stringify(state.results) !== JSON.stringify(expected)) throw new Error(JSON.stringify(state));
      return "all filters and reset produce correct projects; retired showcase absent";
    });

    // ---------- 8b. Screenshots of key pages (real waits, no virtual time) ----------
    for (const [name, url, width, height] of [
      ["services-1440x900", "/services/", 1440, 900],
      ["service-detail-1440x900", "/services/seo/", 1440, 900],
      ["service-detail-375x667", "/services/seo/", 375, 667],
      ["cases-1440x900", "/cases/", 1440, 900],
      ["cases-768x1024", "/cases/", 768, 1024],
      ["cases-390x844", "/cases/", 390, 844],
      ["the-good-pantry-1440x900", "/cases/the-good-pantry/", 1440, 900],
      ["notfound-1440x900", "/404.html", 1440, 900],
    ]) {
      await check(`screenshot ${name}`, async () => {
        await viewport(width, height);
        await navigate(`${BASE}${url}`);
        return screenshot(name);
      });
    }

    // ---------- 9. Keyboard: flipbook ----------
    await check("flipbook is keyboard operable", async () => {
      await viewport(1440, 900);
      await navigate(`${BASE}/#gen-images`);
      const state = await evaluate(`(async () => {
        const book = document.querySelector("[data-flipbook]");
        book.scrollIntoView(); await new Promise((r) => setTimeout(r, 1200));
        book.focus();
        const before = book.querySelector(".fb-panel")?.style.transform || "";
        book.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
        await new Promise((r) => setTimeout(r, 700));
        const after = book.querySelector(".fb-panel")?.style.transform || "";
        return { focused: document.activeElement === book, before, after, changed: before !== after };
      })()`);
      if (!state.focused) throw new Error("flipbook not focusable");
      if (!state.changed) throw new Error("arrow key did not turn a page");
      return "arrow key turns a page";
    });

    const failed = results.filter((r) => r.status === "fail");
    const report = { date: new Date().toISOString(), command: "node scripts/browser-test.js", chrome: CHROME, base: BASE, total: results.length, passed: results.length - failed.length, failed: failed.length, results };
    fs.writeFileSync(path.join(ROOT, "docs", "browser-audit.json"), `${JSON.stringify(report, null, 2)}\n`);
    for (const r of results) console.log(`${r.status === "pass" ? "PASS" : "FAIL"}  ${r.name}${r.detail ? ` - ${r.detail}` : ""}`);
    console.log(`\n${report.passed}/${report.total} browser checks passed`);
    if (failed.length) process.exitCode = 1;
  } finally {
    if (ws) ws.close();
    chrome.kill();
    await sleep(300);
    try { fs.rmSync(profile, { recursive: true, force: true }); } catch {}
  }
}

main().catch((error) => { console.error("BROWSER TEST ERROR:", error.message); process.exitCode = 1; });
