import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const defaults = [
  {
    titleMatch: "Full-Stack Web Applications",
    slug: "full-stack-web-applications",
    pageEyebrow: "Full-stack engineering",
    pageHeading: "Full-stack web applications built to ship and scale.",
    pageSummary:
      "Product-ready Next.js and Laravel systems with clear information architecture, fast interfaces, and databases that stay maintainable as the product grows.",
    pageBody:
      "I design and build application surfaces around the job your product needs to do—auth, dashboards, APIs, content workflows, and the integrations your team already relies on. The stack is chosen for delivery speed and long-term ownership, not novelty.",
    highlights: [
      {
        title: "Product architecture",
        description:
          "Route structure, data models, and API boundaries agreed before the UI sprawls.",
      },
      {
        title: "Modern frontend systems",
        description:
          "Responsive Next.js / React interfaces with purposeful motion and accessible controls.",
      },
      {
        title: "Reliable backends",
        description:
          "Laravel or Node APIs, MySQL schemas, and admin tooling your operators can trust.",
      },
      {
        title: "Launch readiness",
        description:
          "Environments, metadata, crawlable pages, and handover notes for the people who maintain it.",
      },
    ],
    processSteps: [
      {
        title: "Clarify the brief",
        description:
          "Audience, must-have flows, existing assets, and what success looks like after launch.",
      },
      {
        title: "Shape the system",
        description:
          "Sitemap, component direction, and data model before committing to every screen.",
      },
      {
        title: "Build and review",
        description:
          "Implement core journeys, connect scoped integrations, and review with your team.",
      },
      {
        title: "Ship with ownership",
        description:
          "Deploy, document responsibilities, and leave a maintainable codebase—not a black box.",
      },
    ],
    outcomes: [
      "Current product goals and priority user journeys",
      "Brand assets, copy drafts, and reference products",
      "Required integrations, roles, and target launch window",
      "Who will own content and operations after launch",
    ],
    detailCtaLabel: "Discuss this build",
    detailCtaHref: "/#contact",
    ctaUrl: "/services/full-stack-web-applications",
  },
  {
    titleMatch: "Headless E-Commerce & Admin Dashboards",
    slug: "headless-ecommerce-admin",
    pageEyebrow: "Commerce & operations",
    pageHeading: "Storefronts and admin systems your team can actually run.",
    pageSummary:
      "Headless storefronts, WooCommerce builds, and Filament / Lunar admin experiences shaped around catalogue, fulfilment, and day-to-day operations.",
    pageBody:
      "Commerce work fails when the storefront looks finished but the back office is painful. I scope catalogue structure, checkout paths, and operator workflows together so pricing, stock, and content stay manageable after launch.",
    highlights: [
      {
        title: "Catalogue & merchandising",
        description:
          "Product models, variants, and browsing patterns that match how you sell.",
      },
      {
        title: "Checkout & payments",
        description:
          "Scoped checkout flows and payment integrations without overbuilding the first release.",
      },
      {
        title: "Operator dashboards",
        description:
          "Filament or custom admin panels for orders, content, and internal workflows.",
      },
      {
        title: "Headless flexibility",
        description:
          "Decoupled storefronts when brand experience needs more than a theme can carry.",
      },
    ],
    processSteps: [
      {
        title: "Map the commerce brief",
        description:
          "Catalogue readiness, fulfilment constraints, and which journeys must ship first.",
      },
      {
        title: "Define storefront + ops",
        description:
          "Agree customer-facing experience and the admin work your team does every week.",
      },
      {
        title: "Implement and connect",
        description:
          "Build the storefront, wire payments/shipping where scoped, and harden the admin path.",
      },
      {
        title: "Go live carefully",
        description:
          "Test purchase journeys, hand over operating notes, and plan the next commerce phase.",
      },
    ],
    outcomes: [
      "Product catalogue status and pricing rules",
      "Payment, shipping, and tax requirements",
      "Who manages orders, stock, and content daily",
      "Existing WooCommerce / Laravel assets if any",
    ],
    detailCtaLabel: "Scope a commerce build",
    detailCtaHref: "/#contact",
    ctaUrl: "/services/headless-ecommerce-admin",
  },
  {
    titleMatch: "CMS Development & WordPress Solutions",
    slug: "cms-wordpress-solutions",
    pageEyebrow: "CMS & WordPress",
    pageHeading: "WordPress systems that stay editable without looking generic.",
    pageSummary:
      "Custom themes, Elementor systems, and Tailwind-powered components for businesses that need a distinctive site their team can update.",
    pageBody:
      "I treat WordPress as a publishing and operations layer—not a pile of plugins. Structure, templates, and editing boundaries are decided up front so marketing can ship pages without breaking the design system.",
    highlights: [
      {
        title: "Custom theme systems",
        description:
          "Templates and components that keep brand consistency across new pages.",
      },
      {
        title: "Editor-friendly layouts",
        description:
          "Elementor / block patterns shaped around the pages your team actually changes.",
      },
      {
        title: "Performance-minded builds",
        description:
          "Lean plugin choices, clean markup, and attention to mobile load.",
      },
      {
        title: "Content ownership",
        description:
          "Clear fields, roles, and training notes so updates do not depend on a developer every time.",
      },
    ],
    processSteps: [
      {
        title: "Audit the publishing need",
        description:
          "Which pages change often, who edits them, and what the site must communicate.",
      },
      {
        title: "Design the template kit",
        description:
          "Define reusable sections before inventing one-off page layouts.",
      },
      {
        title: "Build and train",
        description:
          "Implement theme/components and walk editors through the real update path.",
      },
      {
        title: "Handover",
        description:
          "Document hosting, plugins, and the maintenance rhythm that keeps the site healthy.",
      },
    ],
    outcomes: [
      "Existing WordPress site or preferred host",
      "Page inventory and content owners",
      "Brand guidelines and approved imagery",
      "Must-have plugins or form/CRM integrations",
    ],
    detailCtaLabel: "Plan a CMS build",
    detailCtaHref: "/#contact",
    ctaUrl: "/services/cms-wordpress-solutions",
  },
  {
    titleMatch: "Bidirectional Theme Localization (LTR ↔ RTL)",
    slug: "rtl-theme-localization",
    pageEyebrow: "Localization",
    pageHeading:
      "LTR ↔ RTL localization that respects layout, not just translation.",
    pageSummary:
      "Bidirectional theme conversion for Tailwind, WordPress, and WooCommerce so Persian, Arabic, and other RTL experiences feel native.",
    pageBody:
      "RTL is more than flipping text. Navigation, forms, media, spacing, and checkout patterns all need a coherent direction system. I convert and harden themes so both locales stay maintainable from one codebase where possible.",
    highlights: [
      {
        title: "Direction-aware layouts",
        description:
          "Logical properties, mirrored components, and navigation that reads correctly in RTL.",
      },
      {
        title: "Theme & storefront conversion",
        description:
          "WordPress / WooCommerce / Tailwind systems adapted without brittle one-off CSS.",
      },
      {
        title: "Content readiness",
        description:
          "Typography, numerals, and media treatments that survive real translated copy.",
      },
      {
        title: "Regression checks",
        description:
          "Side-by-side LTR/RTL review of key journeys before you publish.",
      },
    ],
    processSteps: [
      {
        title: "Identify locale scope",
        description:
          "Languages, pages, and commerce flows that must work in both directions.",
      },
      {
        title: "Establish the direction system",
        description:
          "Tokens, utilities, and template rules that keep LTR and RTL aligned.",
      },
      {
        title: "Convert and refine",
        description:
          "Adapt components, forms, and storefront paths with real translated content.",
      },
      {
        title: "Validate journeys",
        description:
          "Review browsing, checkout, and admin paths in both locales before release.",
      },
    ],
    outcomes: [
      "Target languages and script requirements",
      "Current theme / storefront codebase",
      "Sample translated copy and media",
      "Priority pages and checkout constraints",
    ],
    detailCtaLabel: "Start localization",
    detailCtaHref: "/#contact",
    ctaUrl: "/services/rtl-theme-localization",
  },
  {
    titleMatch: "Search Engine Optimization",
    slug: "seo-optimization",
    pageEyebrow: "Search & measurement",
    pageHeading:
      "SEO foundations and analytics that support real growth work.",
    pageSummary:
      "Technical and on-page SEO paired with Google Analytics so your team can see what content and journeys actually move.",
    pageBody:
      "Search performance depends on crawlable structure, clear page intent, and measurement you trust. I tighten the technical baseline, improve page signals, and wire analytics so decisions are based on evidence—not vanity traffic.",
    highlights: [
      {
        title: "Technical baseline",
        description:
          "Indexation, metadata, sitemap/robots hygiene, and performance issues that block discovery.",
      },
      {
        title: "On-page clarity",
        description:
          "Titles, headings, internal links, and content structure aligned to search intent.",
      },
      {
        title: "Analytics setup",
        description:
          "Google Analytics events and views that match the conversions you care about.",
      },
      {
        title: "Actionable reporting",
        description:
          "A short priority list—not a 40-page audit that nobody implements.",
      },
    ],
    processSteps: [
      {
        title: "Baseline audit",
        description:
          "Crawl the site, review Search Console / Analytics access, and list blockers.",
      },
      {
        title: "Fix foundations",
        description:
          "Ship technical and template-level fixes that unlock better indexing and UX.",
      },
      {
        title: "Strengthen pages",
        description:
          "Improve priority landing pages and internal linking around real queries.",
      },
      {
        title: "Measure and iterate",
        description:
          "Confirm tracking, review early signals, and set the next content/engineering cycle.",
      },
    ],
    outcomes: [
      "Search Console and Analytics access",
      "Priority markets, keywords, or landing pages",
      "Known technical issues or redesign plans",
      "Conversion events you want measured",
    ],
    detailCtaLabel: "Improve search performance",
    detailCtaHref: "/#contact",
    ctaUrl: "/services/seo-optimization",
  },
];

const rows = await prisma.serviceSlide.findMany({
  orderBy: { sortOrder: "asc" },
});

let updated = 0;
for (const row of rows) {
  const match =
    defaults.find((item) => item.titleMatch === row.title) ||
    defaults[row.sortOrder];
  if (!match) continue;
  if (row.slug && row.pageBody) continue;

  await prisma.serviceSlide.update({
    where: { id: row.id },
    data: {
      slug: match.slug,
      ctaUrl: match.ctaUrl,
      pageEyebrow: match.pageEyebrow,
      pageHeading: match.pageHeading,
      pageSummary: match.pageSummary,
      pageBody: match.pageBody,
      highlights: JSON.stringify(match.highlights),
      processSteps: JSON.stringify(match.processSteps),
      outcomes: JSON.stringify(match.outcomes),
      detailCtaLabel: match.detailCtaLabel,
      detailCtaHref: match.detailCtaHref,
    },
  });
  updated += 1;
}

console.log(JSON.stringify({ total: rows.length, updated }));
await prisma.$disconnect();
