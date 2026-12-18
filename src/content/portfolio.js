// Portfolio source of truth. Add approved artwork + an entry here, rebuild.
// Unapproved projects are excluded from the generated Work page.
const cases = require("./cases.json");

const featured = [
  {
    id: "woah",
    slug: "woah",
    title: "Woah!",
    industry: "Food & Beverage / FMCG",
    category: "Branding / FMCG",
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
    id: "dealdirect",
    slug: "dealdirect",
    title: "DealDirect",
    industry: "Real Estate",
    category: "Real Estate / Digital Platform",
    serviceLabel: "Website",
    meta: "Website · Real Estate",
    description: "A digital platform designed around property discovery and direct connections.",
    liveWebsite: "https://dealdirect.in/",
    contribution: "Team contribution to be confirmed before assigning UI/UX, development, branding or marketing labels.",
    publicationApproved: false,
    displayOrder: 2,
    slides: [
      { image: "/assets/img/portfolio/dealdirect/desktop.webp", alt: "DealDirect website homepage shown on desktop", width: 1440, height: 900 },
      { image: "/assets/img/portfolio/dealdirect/mobile.webp", alt: "DealDirect website shown in a mobile viewport", width: 390, height: 844 },
    ],
  },
];

const explorations = cases.map((c) => ({
  id: c.slug,
  title: c.name,
  category: c.type,
  href: `/cases/${c.slug}/`,
  image: `/assets/img/cases/${c.slug}/${c.cover}`,
  alt: `${c.name} - ${c.type} project cover`,
}));

module.exports = { featured, explorations };
