// Service experience layer: grouping, buyer guidance, a service-specific
// illustrative example and one decision-level FAQ per service. Kept separate
// from the catalogue so scope, SEO fields and pricing copy stay in one place.
//
// The examples are clearly labelled illustrations of how the work is shaped -
// they are not client results or testimonials.
module.exports = {
  branding: {
    group: "brand",
    when: "Choose branding when you are launching, repositioning or unifying a business whose name, message and look have drifted apart. It combines positioning, messaging and a visual identity system, then carries them into launch assets.",
    tags: ["Positioning", "Identity", "Launch"],
    forWho: "Founders and marketing leads preparing a launch, a rebrand or a merger of several visual styles.",
    example: {
      layout: "split",
      label: "Illustrative example",
      title: "One brand idea, carried across a guideline and a launch asset",
      note: "The same idea should explain the business in a sentence, show up in the identity rules and survive on a campaign asset.",
      items: [
        ["Guideline", "Logo lockups, the type scale, colour roles, tone of voice and examples of what not to do."],
        ["Launch asset", "A campaign key visual with social and web crops built from the same message."],
        ["Handover", "Organised source files, agreed exports and a prioritised roadmap for what to do next."],
      ],
    },
    extraFaq: ["Can we keep part of our existing identity?", "Yes. We audit what already carries recognition and keep the equity worth keeping. The proposal states what stays, what changes and why."],
  },
  "brand-strategy": {
    group: "brand",
    when: "Choose brand strategy when the offer is clear but the audience, position or message is not. It produces the thinking that identity and campaigns can be built on.",
    tags: ["Audience", "Positioning", "Messaging"],
    forWho: "Teams that need to agree on who they serve, why they are different and what they should say before investing in design or media.",
    example: {
      layout: "steps",
      label: "Illustrative example",
      title: "Audience → buying barrier → position → sample message",
      note: "A short worked chain, not a full research report.",
      items: [
        ["Audience", "Operations leads at growing B2B companies who are comparing three vendors."],
        ["Buying barrier", "They cannot tell the vendors apart beyond price and fear a slow implementation."],
        ["Position", "The practical partner for teams that need to be live in weeks, not quarters."],
        ["Sample message", "“Go live in weeks, with the people who will actually do the work.”"],
      ],
    },
    extraFaq: ["Do you run customer interviews?", "When the scope includes research, yes - with your customers or a sample we agree together. The proposal states how many interviews and how findings are documented."],
  },
  "visual-identity": {
    group: "brand",
    when: "Choose visual identity when the strategy is settled but the logo, type, colour and practical design rules are not. It creates the system, not just one mark.",
    tags: ["Logo suite", "Type & colour", "Guidelines"],
    forWho: "Businesses that need a recognisable, consistent look across print, web, social and partner materials.",
    example: {
      layout: "split",
      label: "Illustrative example",
      title: "Logo suite, type and palette shown as one system",
      note: "Every element is tested at the sizes people actually see.",
      items: [
        ["Logo suite", "Primary lockup, compact mark, stacked variant and one-colour versions."],
        ["Application", "A business card, a social avatar and a website header using the same rules."],
        ["Guidelines", "Clear-space, minimum size, colour roles, type hierarchy and file naming."],
      ],
      swatches: ["#0A0A0A", "#FB4930", "#F2F2F2"],
      type: ["Aa", "Mozilla Text · Inter Display", "Display / Body"],
    },
    extraFaq: ["Which file formats do we receive?", "The agreed set is prepared for your actual media - typically SVG/PDF for vector use, PNG/WebP for digital and print-ready files. We confirm the list at the start so nothing is an afterthought."],
  },
  "digital-marketing": {
    group: "marketing",
    when: "Choose digital marketing when several channels need to work around one customer journey instead of running as separate experiments. It coordinates content, paid, email and measurement.",
    tags: ["Journey", "Channels", "Measurement"],
    forWho: "Businesses that already run some marketing but need a coordinated plan, clearer ownership and one measurement view.",
    example: {
      layout: "steps",
      label: "Illustrative example",
      title: "Discover → compare → enquire",
      note: "Each stage has a job, an owner and a way to measure it - specialist pages go deeper.",
      items: [
        ["Discover", "Useful search and social content reaches the people already looking for the problem.", "/services/seo/"],
        ["Compare", "Performance campaigns put a clear offer in front of people weighing options.", "/services/performance-marketing/"],
        ["Enquire", "Landing page, form and follow-up are reviewed so the handoff does not lose interest."],
      ],
      footer: "Channel priorities and the measurement plan are agreed before any spend or content begins.",
    },
    extraFaq: ["Do we need all the channels at once?", "No. We prioritise the few that match the journey and your capacity, then add channels when the measurement shows they deserve it."],
  },
  "performance-marketing": {
    group: "marketing",
    when: "Choose performance marketing when you are already investing in paid media and need campaigns run and tested against agreed conversion goals - not just more impressions.",
    tags: ["Paid media", "Creative tests", "Reporting"],
    forWho: "Teams with a live offer, a working landing page and a budget that needs to be spent against evidence.",
    example: {
      layout: "metrics",
      label: "Illustrative example",
      title: "Ad click → enquiry → qualified lead",
      note: "Platform numbers are only the start. The example shows what we review at each stage.",
      items: [
        ["Ad click", "Click-through rate and cost per click, split by audience, placement and creative."],
        ["Enquiry", "Form completion and cost per enquiry, checked against the promise in the ad."],
        ["Qualified lead", "The sales or CRM outcome, so we can compare cost per qualified lead - not just cheap leads."],
      ],
      footer: "Where CRM or sales feedback is available, it is used to judge lead quality; otherwise we agree a manual review.",
    },
    extraFaq: ["How do you assess whether paid lead quality is good?", "With the agreed business signal - a booked call, a qualified status or a sale recorded in the CRM where available. Platform conversions alone are not treated as proof of quality."],
  },
  "social-media-marketing": {
    group: "marketing",
    when: "Choose social media marketing when you need a consistent presence and a content engine - not one-off posts. It plans and produces content for agreed platforms.",
    tags: ["Content pillars", "Calendar", "Community"],
    forWho: "Brands that want a predictable content cadence and clear responsibilities for production, publishing and replies.",
    example: {
      layout: "formats",
      label: "Illustrative example",
      title: "Three formats, each with a job",
      note: "Format choices follow the purpose, not the trend.",
      items: [
        ["Short video", "Show one practical tip or behind-the-scenes moment that earns attention."],
        ["Carousel", "Explain a comparison or a process in a saveable, step-by-step format."],
        ["Discussion post", "Ask a specific question that the community can answer and we can respond to."],
      ],
      footer: "The monthly calendar balances these pillars across the platforms you actually maintain.",
    },
    extraFaq: ["Do you respond to comments and messages?", "Community management can be included. The response window, escalation path and tone are agreed in writing so the boundaries are clear."],
  },
  seo: {
    group: "marketing",
    when: "Choose SEO & growth when the website exists but search visibility is unclear. It fixes technical issues, aligns pages to intent and improves local discoverability where relevant.",
    tags: ["Technical SEO", "Content intent", "Local"],
    forWho: "Businesses with a live site that need an honest audit and a prioritised plan rather than a long list of jargon.",
    example: {
      layout: "audit",
      label: "Illustrative example",
      title: "Sample audit: finding → recommended action",
      note: "A short excerpt from the shape of a real audit.",
      items: [
        ["Duplicate titles on six service pages", "Give each page a unique title that names the service and the city where it matters."],
        ["Important pages four clicks from the home page", "Link them from the services hub and relevant context sections."],
        ["Local profile missing a consistent address", "Align name, address and phone with the website and the verified business profile."],
      ],
      footer: "Keyword-to-page example: “branding agency in hyderabad” → the Branding service page; “brand strategy vs logo” → the Brand Strategy FAQ.",
    },
    extraFaq: ["Do you implement the fixes or only recommend them?", "Both can be scoped. Where we have access we implement the agreed fixes; otherwise we hand over a prioritised brief your developer can execute."],
  },
  "media-planning": {
    group: "marketing",
    when: "Choose media planning when the budget is real but the channel mix, timing or expected role of each channel is not agreed. It sets the plan before buying.",
    tags: ["Channel mix", "Budget", "Timing"],
    forWho: "Teams preparing a campaign who need a defensible allocation and a review plan across several channels.",
    example: {
      layout: "schedule",
      label: "Illustrative example",
      title: "A campaign schedule across build-up, launch and follow-up",
      note: "Phases and their roles stay readable on a narrow screen.",
      items: [
        ["Build-up", "Tease the problem, warm the audience and prepare landing pages. 20% of budget."],
        ["Launch", "Put the main offer on the highest-intent channels. 60% of budget."],
        ["Follow-up", "Retarget the interested, answer objections and measure the tail. 20% of budget."],
      ],
      footer: "Review points at the end of each phase decide what continues, changes or stops.",
    },
    extraFaq: ["Is media buying included?", "Buying can be coordinated as part of the engagement. Whether it is included, and on which channels, is stated in your written proposal."],
  },
};
