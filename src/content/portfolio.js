// Portfolio source of truth. Add approved artwork + an entry here, rebuild.
// Only explicitly selected artwork is surfaced here. Attribution and publication
// approval remain separate from the local preview selection.

const pantryDir = "/assets/img/portfolio/the-good-pantry/";
const pantry = (file, alt) => ({ image: pantryDir + file + ".webp", alt });

// Approved future Figma projects: add a local exported thumbnail and prototype/detail link.
// Categories must include "ui-ux"; Work groups these between websites and branding.
const featured = [
  {
    id: "the-good-pantry",
    slug: "the-good-pantry",
    title: "The Good Pantry",
    category: "Branding / Packaging",
    categories: ["branding", "packaging"],
    meta: "Visual identity · Packaging",
    description: "A visual identity and packaging exploration for organic snacks and cold-pressed oils, inspired by natural tones, leaf motifs and a refined, approachable design language.",
    href: "/cases/the-good-pantry/",
    publicationApproved: false,
    contribution: "Original case-study artwork credits Sahil Mathur (2023). Confirm rights and team attribution before publishing.",
    displayOrder: 30,
    layout: "mosaic",
    showOnAbout: false,
    slides: [
      pantry("packaging", "Three mustard oil packaging designs in a flowering mustard field"),
      pantry("bottle", "The Good Pantry oil bottle and brand design"),
      pantry("brand-identity", "Logo construction, colours, typography and brand applications"),
      pantry("identity-03", "The Good Pantry identity design brief and shopping bag"),
      pantry("branding", "The Good Pantry billboard design"),
    ],
  },
  {
    id: "woah",
    slug: "woah",
    title: "Woah!",
    industry: "Food & Beverage / FMCG",
    category: "Branding / FMCG",
    categories: ["branding", "websites"],
    serviceLabel: "Branding",
    meta: "Branding · FMCG",
    description: "A bold fruit beverage brand with a vibrant and refreshing visual identity.",
    liveWebsite: "https://www.mywoah.com/",
    contribution: "A DigiVoxel team member contributed branding work. Precise attribution and publication permission must be confirmed before publishing.",
    publicationApproved: false,
    displayOrder: 1,
    slides: [
      { image: "/assets/img/portfolio/woah/desktop.webp", alt: "Woah! website homepage shown on desktop", width: 1440, height: 900 },
      { image: "/assets/img/portfolio/woah/mobile.webp", alt: "Woah! website shown in a mobile viewport", width: 390, height: 844 },
    ],
  },
  {
    id: "eventica",
    slug: "eventica",
    title: "Eventica",
    industry: "Events & Entertainment",
    category: "UI/UX Design / Event Booking Platform",
    categories: ["ui-ux"],
    serviceLabel: "UI/UX Design",
    meta: "UI/UX Design · Event Booking Platform",
    description: "An event discovery and ticket booking experience designed to simplify how users explore events, select seats and complete their bookings.",
    href: "/cases/eventica/",
    displayOrder: 10,
    layout: "eventica",
    slides: [
      { image: "/assets/img/portfolio/eventica/eventica-cover.webp", alt: "Eventica event discovery interface cover" },
      { image: "/assets/img/portfolio/eventica/eventica-home-hero.webp", alt: "Eventica homepage hero" },
      { image: "/assets/img/portfolio/eventica/eventica-event-details.webp", alt: "Eventica event details screen" },
      { image: "/assets/img/portfolio/eventica/eventica-seat-selection.webp", alt: "Eventica seat selection screen" },
      { image: "/assets/img/portfolio/eventica/eventica-ticket-selection.webp", alt: "Eventica ticket selection screen" },
      { image: "/assets/img/portfolio/eventica/eventica-checkout.webp", alt: "Eventica payment checkout screen" },
      { image: "/assets/img/portfolio/eventica/eventica-confirmation.webp", alt: "Eventica booking confirmation screen" },
      { image: "/assets/img/portfolio/eventica/eventica-search-results.webp", alt: "Eventica search results screen" },
      { image: "/assets/img/portfolio/eventica/eventica-discovery.webp", alt: "Eventica event discovery screen" },
    ],
  },
  {
    id: "dealdirect",
    slug: "dealdirect",
    title: "DealDirect",
    industry: "Real Estate",
    category: "Real Estate / Digital Platform",
    categories: ["websites"],
    serviceLabel: "Website",
    meta: "Website · Real Estate",
    description: "A digital platform designed around property discovery and direct connections.",
    liveWebsite: "https://dealdirect.in/",
    contribution: "Team contribution to be confirmed before assigning UI/UX, development, branding or marketing labels.",
    publicationApproved: false,
    displayOrder: 0,
    slides: [
      { image: "/assets/img/portfolio/dealdirect/desktop.webp", alt: "DealDirect website homepage shown on desktop", width: 1440, height: 900 },
      { image: "/assets/img/portfolio/dealdirect/mobile.webp", alt: "DealDirect website shown in a mobile viewport", width: 390, height: 844 },
    ],
  },
];

module.exports = { featured };
