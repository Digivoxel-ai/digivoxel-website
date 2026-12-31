// DIGIVOXEL Knowledge Index Builder (Zero-dependency, deterministic RAG index).
const fs = require("fs");
const path = require("path");

const STOPWORDS = new Set([
  "a", "an", "and", "are", "as", "at", "be", "by", "for", "from", "has", "have",
  "how", "in", "is", "it", "of", "on", "or", "that", "the", "this", "to", "was",
  "we", "what", "when", "where", "which", "who", "why", "with", "you", "your",
]);

function tokenize(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]+/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 1 && !STOPWORDS.has(w));
}

function splitMarkdownSections(markdown, sourceName) {
  const lines = markdown.split(/\r?\n/);
  const chunks = [];
  let title = sourceName;
  let buf = [];
  for (const line of lines) {
    const m = line.match(/^#{1,3}\s+(.+)$/);
    if (m) {
      if (buf.join(" ").trim()) {
        chunks.push({ title, text: buf.join(" ").replace(/\s+/g, " ").trim() });
      }
      title = m[1].trim();
      buf = [];
    } else if (line.trim()) {
      buf.push(line.replace(/^[-*]\s+/, "").trim());
    }
  }
  if (buf.join(" ").trim()) {
    chunks.push({ title, text: buf.join(" ").replace(/\s+/g, " ").trim() });
  }
  return chunks;
}

function buildKnowledgeIndex({ rootDir, business, services, cases }) {
  const docs = [];

  // 1. Auto-index approved services from src/content/services.js (with structured covers, approach & faq)
  for (const s of services || []) {
    const faqText = (s.faq || []).map(([q, a]) => `${q} ${a}`).join(" ");
    const coversText = (s.covers || []).join(", ");
    const approachSteps = (s.approach || []).map(([step, desc]) => `${step}: ${desc}`);
    const text = `${s.short || ""} ${s.intro || ""} Covers: ${coversText}. ${approachSteps.join(" ")} ${s.local || ""} ${faqText}`.trim();
    docs.push({
      id: `svc-${s.slug}`,
      category: "service",
      title: s.name,
      slug: s.slug,
      route: `/services/${s.slug}/`,
      section: "services",
      keywords: [s.name.toLowerCase(), s.slug, s.primaryKeyword || "", ...(s.covers || [])],
      text,
      covers: s.covers || [],
      approach: approachSteps,
      faq: (s.faq || []).map(([q, a]) => ({ q, a })),
      short: s.short || "",
      intro: s.intro || "",
    });
  }

  // 2. Auto-index approved portfolio case studies from src/content/cases.json & approved featured work
  for (const c of cases || []) {
    docs.push({
      id: `case-${c.slug}`,
      category: "portfolio",
      title: `${c.name} (${c.type})`,
      name: c.name,
      type: c.type,
      slug: c.slug,
      route: `/cases/${c.slug}/`,
      section: "cases",
      keywords: [c.name.toLowerCase(), c.type.toLowerCase(), ...(c.metrics || []).map((m) => m.toLowerCase())],
      text: `${c.short || ""} ${c.description || ""} Deliverables: ${(c.metrics || []).join(", ")}.`.trim(),
      metrics: c.metrics || [],
      short: c.short || "",
    });
  }

  try {
    const portfolioPath = path.join(rootDir, "src", "content", "portfolio.js");
    if (fs.existsSync(portfolioPath)) {
      const portfolio = require(portfolioPath);
      for (const item of portfolio.featured || []) {
        if (!item.publicationApproved) continue;
        docs.push({
          id: `feat-${item.slug}`,
          category: "portfolio",
          title: `${item.title} (${item.category || item.industry || "Featured"})`,
          name: item.title,
          slug: item.slug,
          route: "/cases/",
          section: "cases",
          keywords: [item.title.toLowerCase(), (item.industry || "").toLowerCase(), (item.serviceLabel || "").toLowerCase()],
          text: item.description || "",
          short: item.description || "",
        });
      }
    }
  } catch {}

  // 3. Auto-index working process & industries served
  docs.push({
    id: "biz-process",
    category: "process",
    title: "How DIGIVOXEL Works (4-Step Process)",
    route: "/#process",
    section: "process",
    keywords: ["process", "methodology", "workflow", "how we work", "discover", "strategize", "execute", "optimize"],
    text: "Our working process follows 4 clear steps: 01 Discover (deep dive into brand, market, audience, and competitors), 02 Strategize (roadmap of channels, budget, messaging, and milestones), 03 Execute (designers, strategists, and media buyers launch with precision), and 04 Optimize (track metrics, cut what underperforms, scale what works).",
  });

  docs.push({
    id: "biz-industries",
    category: "industries",
    title: "Industries & Clients DIGIVOXEL Serves",
    route: "/about/",
    section: "ab-story",
    keywords: ["industries", "clients", "startups", "ecommerce", "d2c", "local business", "b2b", "saas", "service"],
    text: "DIGIVOXEL partners with 50+ brands across India, including startups, D2C and ecommerce brands, service businesses, tech platforms, and local Hyderabad enterprises.",
  });

  // 4. Auto-index business contact info
  docs.push({
    id: "biz-contact",
    category: "contact",
    title: `${business.tradeName} Contact Details`,
    route: "/#contact",
    section: "contact",
    keywords: ["contact", "email", "phone", "hyderabad", "india", "ist", "address", "call", "reach"],
    text: `${business.legalName} (${business.tradeName}) is based in ${business.location.label} (${business.location.timeZone}). Email: ${business.email}. Phone: ${business.phone}.`,
  });

  // 4. Load admin-editable documents from knowledge_base/docs/
  const kbDocsDir = path.join(rootDir, "knowledge_base", "docs");
  if (fs.existsSync(kbDocsDir)) {
    const files = fs.readdirSync(kbDocsDir).sort();
    for (const file of files) {
      const full = path.join(kbDocsDir, file);
      if (file.endsWith(".json")) {
        const items = JSON.parse(fs.readFileSync(full, "utf8"));
        if (Array.isArray(items)) {
          items.forEach((item, idx) => {
            docs.push({
              id: item.id || `faq-${file}-${idx}`,
              category: "faq",
              title: item.question || file,
              route: item.route || "/",
              section: item.section || "hero",
              keywords: item.keywords || [],
              text: item.answer || "",
              question: item.question || "",
            });
          });
        }
      } else if (file.endsWith(".md") || file.endsWith(".txt")) {
        const raw = fs.readFileSync(full, "utf8");
        const sections = splitMarkdownSections(raw, file);
        sections.forEach((sec, idx) => {
          docs.push({
            id: `doc-${file}-${idx}`,
            category: "document",
            title: sec.title,
            route: file.includes("privacy") ? "/privacy/" : "/about/",
            section: file.includes("privacy") ? "" : "ab-hero",
            keywords: [file.replace(/\.(md|txt)$/, ""), sec.title.toLowerCase()],
            text: sec.text,
            source: file,
          });
        });
      }
    }
  }

  // 5. Compute deterministic DF/IDF for BM25/TF-IDF client retrieval
  const df = {};
  const indexedDocs = docs.map((d) => {
    const combined = `${d.title} ${(d.keywords || []).join(" ")} ${d.text}`;
    const tokens = tokenize(combined);
    const tf = {};
    for (const t of tokens) tf[t] = (tf[t] || 0) + 1;
    for (const t of Object.keys(tf)) df[t] = (df[t] || 0) + 1;
    return { ...d, len: tokens.length, tf };
  });

  const N = Math.max(1, indexedDocs.length);
  const idf = {};
  for (const term of Object.keys(df).sort()) {
    idf[term] = Number((Math.log((N - df[term] + 0.5) / (df[term] + 0.5) + 1)).toFixed(4));
  }

  return {
    version: 1,
    docCount: indexedDocs.length,
    avgLen: Number((indexedDocs.reduce((a, d) => a + d.len, 0) / N).toFixed(2)),
    idf,
    docs: indexedDocs,
  };
}

module.exports = { buildKnowledgeIndex };
