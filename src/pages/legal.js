// Privacy and Terms pages. The privacy text describes the current inactive
// build accurately; optional-vendor wording is prepared separately in
// docs/PRIVACY_APPROVAL_DRAFT.md and must be legally reviewed before activation.
const { escapeHtml: e } = require("../lib/html");

const UPDATED = "14 December 2026";

module.exports = function legal(ctx) {
  const { layout, business } = ctx;
  const routes = [];

  routes.push({
    path: "/privacy/",
    out: "privacy/index.html",
    indexable: true,
    title: "Privacy Policy",
    html: `${layout.head({
      title: "Privacy Policy & Cookie Choices – DigiVoxel",
      description: "How Anaganaga DIGIVOXEL collects, uses and protects personal information, including the enquiry form and cookie choices.",
      path: "/privacy/",
    })}
<body>
${layout.sprite}
${layout.header({ current: "/privacy/" })}
<main id="main" class="page-top">
  <div class="container">
    <nav class="breadcrumb" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li><span aria-current="page">Privacy Policy</span></li></ol></nav>
    <h1 class="cases-title page-title" data-reveal>Privacy Policy<span class="dot">.</span></h1>
    <div class="prose" data-reveal>
      <p class="updated">Last updated: 21 December 2026</p>
      <p>This Privacy Policy explains how Anaganaga DIGIVOXEL ("DIGIVOXEL", "we", "us") handles personal information when you visit digivoxel.in (the "Site") or contact us.</p>
      <h2>Information we collect</h2>
      <ul>
        <li><strong>Information you give us.</strong> When you use our contact form, email us or call us, we receive the details you provide - such as your name, email address, phone number, website or social link, the service you are interested in, and your message.</li>
        <li><strong>Your cookie choice.</strong> Your browser stores your preference (analytics and replay on or off) in local storage. This is necessary to remember your choice and contains no tracking identifier.</li>
        <li><strong>Technical information.</strong> Our hosting provider automatically records basic server logs (for example IP address, browser type and the pages requested) to keep the Site secure and working.</li>
      </ul>
      <p>We use Google Analytics 4 to understand how visitors use the Site. Analytics runs only after you agree through the cookie preferences, and you can change your choice at any time. Google receives information about visits, such as page views. If session replay is enabled, it will run only after you agree, and this policy will be updated before that happens.</p>
      <h2>How we use it</h2>
      <ul>
        <li>To reply to your enquiry and discuss a potential project.</li>
        <li>To provide and manage services you engage us for.</li>
        <li>To keep the Site secure and prevent misuse.</li>
        <li>To meet our legal obligations.</li>
      </ul>
      <p>We do not sell or rent your personal information, and we do not use enquiry details for advertising.</p>
      <h2>Sharing</h2>
      <p>Messages sent through the contact form are delivered to our email inbox. We share personal information only with service providers that help us run the Site and our business (such as web hosting and email), and only as needed to provide those services, or where required by law.</p>
      <h2>How long we keep it</h2>
      <p>We keep enquiry details for as long as needed to respond and to manage any resulting relationship, and then delete them unless we must keep them for legal or accounting reasons. Your cookie preference expires after 180 days or when this policy's consent version changes.</p>
      <h2>Your choices and rights</h2>
      <p>You can ask us to access, correct or delete the personal information we hold about you, or withdraw consent you have given, by emailing <a href="mailto:${e(business.email)}">${e(business.email)}</a>. We handle requests in line with applicable law, including India's Digital Personal Data Protection Act, 2023. You can change your cookie choice at any time using the cookie preferences button in the footer.</p>
      <h2>Security</h2>
      <p>We use reasonable measures to protect personal information, but no method of transmission or storage over the internet is completely secure.</p>
      <h2>Children</h2>
      <p>The Site is intended for businesses and is not directed at children. We do not knowingly collect personal information from children.</p>
      <h2>Changes to this policy</h2>
      <p>We may update this policy from time to time. The "Last updated" date above shows when it last changed.</p>
      <h2>Contact</h2>
      <p>Questions about this policy? Email <a href="mailto:${e(business.email)}">${e(business.email)}</a> or call <a href="tel:${e(business.phoneE164)}">${e(business.phone)}</a>.</p>
    </div>
  </div>
</main>
${layout.footer()}
${layout.consent()}
${layout.scripts()}`,
  });

  routes.push({
    path: "/terms/",
    out: "terms/index.html",
    indexable: true,
    title: "Website Terms & Conditions – DigiVoxel",
    html: `${layout.head({
      title: "Website Terms & Conditions – DigiVoxel",
      description: "The terms governing use of the DigiVoxel website, including services, intellectual property, liability, privacy and governing law.",
      path: "/terms/",
    })}
<body>
${layout.sprite}
${layout.header({ current: "/terms/" })}
<main id="main" class="page-top">
  <div class="container">
    <nav class="breadcrumb" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li><span aria-current="page">Terms &amp; Conditions</span></li></ol></nav>
    <h1 class="cases-title page-title" data-reveal>Terms &amp; Conditions<span class="dot">.</span></h1>
    <div class="prose" data-reveal>
      <p class="updated">Last updated: ${UPDATED}</p>
      <p>These Terms &amp; Conditions govern your use of digivoxel.in (the "Site"), operated by Anaganaga DIGIVOXEL ("DIGIVOXEL", "we", "us"). By using the Site you agree to these terms. If you do not agree, please do not use the Site.</p>
      <h2>Use of the Site</h2>
      <p>You may use the Site for lawful purposes only. You must not misuse it - for example by attempting to gain unauthorised access, disrupting its operation, or sending unsolicited or harmful content through the contact form.</p>
      <h2>Our services</h2>
      <p>Information on the Site describes our services in general terms and is not an offer. Any project we take on is governed by a separate proposal, quotation or agreement, which sets out the scope, fees, timelines and other terms. If that agreement conflicts with these terms, the agreement applies.</p>
      <h2>Intellectual property</h2>
      <p>The content of the Site - including text, graphics, logos and design - belongs to DIGIVOXEL or its licensors and is protected by intellectual property laws. You may view and share links to the Site, but you may not copy, reproduce or reuse its content for commercial purposes without our written permission. Work shown in case studies remains subject to the rights of its respective owners.</p>
      <h2>Third-party links</h2>
      <p>The Site may link to third-party websites or social media. We are not responsible for their content, policies or practices.</p>
      <h2>No warranties</h2>
      <p>The Site is provided "as is". We try to keep its information accurate and up to date, but we make no warranties about its completeness, accuracy or availability, and results described in case studies are not a guarantee of future results.</p>
      <h2>Limitation of liability</h2>
      <p>To the extent permitted by law, DIGIVOXEL is not liable for any indirect or consequential loss arising from your use of, or inability to use, the Site.</p>
      <h2>Privacy</h2>
      <p>Our <a href="/privacy/">Privacy Policy</a> explains how we handle personal information.</p>
      <h2>Governing law</h2>
      <p>These terms are governed by the laws of India, and the courts of India have jurisdiction over any dispute relating to them.</p>
      <h2>Changes</h2>
      <p>We may update these terms from time to time. The "Last updated" date above shows when they last changed. Continued use of the Site means you accept the updated terms.</p>
      <h2>Contact</h2>
      <p>Questions about these terms? Email <a href="mailto:${e(business.email)}">${e(business.email)}</a> or call <a href="tel:${e(business.phoneE164)}">${e(business.phone)}</a>.</p>
    </div>
  </div>
</main>
${layout.footer()}
${layout.consent()}
${layout.scripts()}`,
  });

  return routes;
};
