export interface ServicesSectionConfigData {
  heading: string;
  subheading: string;
  headingSize: number;
  subheadingSize: number;
  defaultImageBlur: number;
  hoverImageBlur: number;
  defaultOverlayOpacity: number;
  hoverOverlayOpacity: number;
  cardRadius: number;
  cardHeight: number;
  tagFontSize: number;
  titleFontSize: number;
  descriptionFontSize: number;
  wideTagTracking: boolean;
  badgeBlur: number;
  badgeSize: number;
}

export interface ServiceHighlight {
  title: string;
  description: string;
}

export interface ServiceProcessStep {
  title: string;
  description: string;
}

export interface ServiceFaq {
  question: string;
  answer: string;
}

export interface ServiceSlideData {
  id: string;
  sortOrder: number;
  slug: string;
  iconName: string;
  iconSvg: string;
  tags: string[];
  title: string;
  description: string;
  ctaUrl: string;
  imageUrl: string;
  pageEyebrow: string;
  pageHeading: string;
  pageSummary: string;
  pageBody: string;
  fitLabel: string;
  fitBody: string;
  highlightsHeading: string;
  highlightsSubheading: string;
  highlights: ServiceHighlight[];
  processHeading: string;
  processSteps: ServiceProcessStep[];
  outcomes: string[];
  caseStudyEyebrow: string;
  caseStudyTitle: string;
  caseStudyBody: string;
  caseStudyHref: string;
  caseStudyImageUrl: string;
  faqs: ServiceFaq[];
  detailCtaLabel: string;
  detailCtaHref: string;
}

export const SERVICE_IMAGE_PRESETS = [
  {
    id: "preset-code",
    label: "Neon IDE & Web Stack",
    url: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: "preset-dashboard",
    label: "Dark Analytics Dashboard",
    url: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: "preset-server",
    label: "Cloud & Database Nodes",
    url: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: "preset-commerce",
    label: "Modern UI Wireframes",
    url: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80",
  },
];

export const DEFAULT_SERVICES_CONFIG: ServicesSectionConfigData = {
  heading: "Digital services for every stage of your project",
  subheading:
    "From full-stack applications and headless e-commerce to WordPress solutions, RTL localization, and Python automation.",
  headingSize: 36,
  subheadingSize: 15,
  defaultImageBlur: 8,
  hoverImageBlur: 12,
  defaultOverlayOpacity: 10,
  hoverOverlayOpacity: 15,
  cardRadius: 24,
  cardHeight: 360,
  tagFontSize: 11,
  titleFontSize: 28,
  descriptionFontSize: 14,
  wideTagTracking: true,
  badgeBlur: 12,
  badgeSize: 44,
};

export function slugifyServiceTitle(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export const DEFAULT_SERVICE_SLIDES: ServiceSlideData[] = [
  {
    id: "web-dev",
    sortOrder: 0,
    slug: "full-stack-web-applications",
    iconName: "MonitorSmartphone",
    iconSvg: "",
    tags: ["NEXT.JS", "REACT", "LARAVEL", "MYSQL"],
    title: "Full-Stack Web Applications",
    description:
      "Building scalable, high-performance web applications with Next.js, React, Laravel, and MySQL database architectures.",
    ctaUrl: "/services/full-stack-web-applications",
    imageUrl: "/assets/website.jfif",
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
    fitLabel: "A good fit",
    fitBody:
      "For product teams and growing businesses whose application needs to support a serious workflow, proposal, or buying decision—not a brochure with a login screen.",
    highlightsHeading: "A clear story. A considered interface. A working product.",
    highlightsSubheading:
      "The brief determines the deliverables. These are the decisions we work through—not a blanket list of package inclusions.",
    processHeading: "From a clear brief to a considered launch.",
    caseStudyEyebrow: "Published work · NDIS Solutions",
    caseStudyTitle: "NDIS Solutions: making a complex service easier to operate.",
    caseStudyBody:
      "A custom web application connecting service journeys, content, and operational workflows—not simply a homepage.",
    caseStudyHref: "/#projects",
    caseStudyImageUrl: "/assets/website.jfif",
    faqs: [
      {
        question: "Is design separate from development?",
        answer:
          "The visual experience and implementation are scoped together so the finished product follows one agreed direction. If you already have approved designs or a development team, share that at the brief stage.",
      },
      {
        question: "How much does a custom application cost?",
        answer:
          "Page count, content readiness, integrations, and custom functionality affect fit and scope. We confirm a proposal before work begins rather than quoting a generic package.",
      },
      {
        question: "Can our team update the product?",
        answer:
          "Tell us which content your team needs to change and who will manage it. Editing tools, permissions, and handover depend on the agreed build.",
      },
      {
        question: "Can you add e-commerce or business workflows?",
        answer:
          "Yes, but those requirements need their own scope. A catalogue, checkout, portal, or dashboard is different from a standard marketing site. Explore the related service pages before briefing the work.",
      },
    ],
    detailCtaLabel: "Discuss this build",
    detailCtaHref: "/#contact",
  },
  {
    id: "app-dev",
    sortOrder: 1,
    slug: "headless-ecommerce-admin",
    iconName: "Smartphone",
    iconSvg: "",
    tags: ["LUNAR PHP", "FILAMENT PHP", "LARAVEL", "WOOCOMMERCE"],
    title: "Headless E-Commerce & Admin Dashboards",
    description:
      "Developing bespoke e-commerce storefronts and custom back-office dashboards using Lunar PHP and Filament PHP.",
    ctaUrl: "/services/headless-ecommerce-admin",
    imageUrl: "/assets/Ecommerce.jfif",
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
    fitLabel: "A good fit",
    fitBody:
      "For product businesses with a defined brand, a ready or planned catalogue, and a team responsible for pricing, fulfilment, and customer care.",
    highlightsHeading: "A storefront that sells. An admin your team can run.",
    highlightsSubheading:
      "The brief determines the commerce deliverables. These are the decisions we work through—not a generic shop theme.",
    processHeading: "From a clear commerce brief to a considered launch.",
    caseStudyEyebrow: "Published work · Cartely",
    caseStudyTitle: "Cartely: a storefront rebuilt for a new language and direction.",
    caseStudyBody:
      "A Persian-to-English commerce conversion covering navigation, product sections, and homepage layouts so the storefront and operations stay aligned.",
    caseStudyHref: "/#projects",
    caseStudyImageUrl: "/assets/Ecommerce.jfif",
    faqs: [
      {
        question: "Do you rebuild existing WooCommerce stores?",
        answer:
          "Yes. We can keep the catalogue and operations you already have, then rebuild the storefront experience or convert direction and language without starting from a blank shop.",
      },
      {
        question: "Is headless required?",
        answer:
          "No. Headless is used when the brand experience needs more than a theme can carry. Many stores ship faster on WooCommerce or Lunar with a focused admin.",
      },
      {
        question: "Can our team manage products after launch?",
        answer:
          "Tell us who manages orders, stock, and content. The admin path is scoped so daily work does not depend on a developer.",
      },
      {
        question: "Are payments and shipping included?",
        answer:
          "They are included when they are in the agreed brief. Payment, tax, and fulfilment rules need their own scope so the first release stays honest.",
      },
    ],
    detailCtaLabel: "Scope a commerce build",
    detailCtaHref: "/#contact",
  },
  {
    id: "systems-dev",
    sortOrder: 2,
    slug: "cms-wordpress-solutions",
    iconName: "Server",
    iconSvg: "",
    tags: ["WORDPRESS", "ELEMENTOR PRO", "TAILWIND CSS", "PHP"],
    title: "CMS Development & WordPress Solutions",
    description:
      "Crafting custom themes, template kits, and dynamic web components using WordPress, Elementor Pro, and Tailwind CSS.",
    ctaUrl: "/services/cms-wordpress-solutions",
    imageUrl: "/assets/wordpress.jfif",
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
    fitLabel: "A good fit",
    fitBody:
      "For businesses that need a distinctive WordPress site their marketing team can update without looking generic or depending on a developer for every page.",
    highlightsHeading: "A publishing system, not a pile of plugins.",
    highlightsSubheading:
      "The brief determines the templates. These are the decisions we work through before the editor fills with one-off layouts.",
    processHeading: "From a publishing audit to a considered handover.",
    caseStudyEyebrow: "Published work · Ethica RCM",
    caseStudyTitle: "Ethica RCM: a professional service site that stays editable.",
    caseStudyBody:
      "A CMS build shaped around how the team introduces a complex service and keeps content current after launch.",
    caseStudyHref: "/#projects",
    caseStudyImageUrl: "/assets/wordpress.jfif",
    faqs: [
      {
        question: "Will we be locked into Elementor?",
        answer:
          "Elementor is used when it matches how your team actually edits pages. If a custom theme or block system is a better fit, that is scoped at the brief stage.",
      },
      {
        question: "Can our marketing team update the site?",
        answer:
          "Yes, when the editor path is part of the brief. Training, fields, and which pages should stay locked are agreed before handover.",
      },
      {
        question: "Do you migrate existing WordPress sites?",
        answer:
          "Existing content, plugins, and hosting constraints are reviewed first. Migration is scoped separately from a visual redesign.",
      },
      {
        question: "Is SEO included in a CMS build?",
        answer:
          "Crawlable structure, titles, and descriptions are part of launch preparation. Rankings are not guaranteed by a website build—see the SEO service for ongoing search work.",
      },
    ],
    detailCtaLabel: "Plan a CMS build",
    detailCtaHref: "/#contact",
  },
  {
    id: "it-consulting",
    sortOrder: 3,
    slug: "rtl-theme-localization",
    iconName: "Lightbulb",
    iconSvg: "",
    tags: ["LTR/RTL", "TAILWIND CSS", "WOOCOMMERCE", "TRANSLATION"],
    title: "Bidirectional Theme Localization (LTR ↔ RTL)",
    description:
      "Adapting and converting LTR web layouts into full RTL frameworks (e.g., Persian/Arabic) across Tailwind, WordPress, and WooCommerce.",
    ctaUrl: "/services/rtl-theme-localization",
    imageUrl: "/assets/location.png",
    pageEyebrow: "Localization",
    pageHeading: "LTR ↔ RTL localization that respects layout, not just translation.",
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
    fitLabel: "A good fit",
    fitBody:
      "For teams shipping Persian, Arabic, or other RTL locales who need the layout itself to feel native—not a mirrored afterthought.",
    highlightsHeading: "Direction as a system, not a CSS trick.",
    highlightsSubheading:
      "The brief determines which journeys must work in both directions. These are the decisions we work through.",
    processHeading: "From locale scope to a two-direction launch.",
    caseStudyEyebrow: "Published work · Cartely",
    caseStudyTitle: "Cartely: converting a storefront from RTL to LTR without losing the system.",
    caseStudyBody:
      "Navigation, product sections, and homepage layouts converted as one direction system so both locales stay maintainable.",
    caseStudyHref: "/#projects",
    caseStudyImageUrl: "/assets/location.png",
    faqs: [
      {
        question: "Is this just translating copy?",
        answer:
          "No. Copy is required, but the work is the layout system: navigation, forms, media, spacing, and checkout patterns that read correctly in both directions.",
      },
      {
        question: "Can one codebase serve LTR and RTL?",
        answer:
          "That is the aim wherever the theme allows it. Logical properties and shared templates keep both locales aligned instead of forked CSS.",
      },
      {
        question: "Do you convert WooCommerce and WordPress themes?",
        answer:
          "Yes. Tailwind, WordPress, and WooCommerce conversions are in scope when the current theme and catalogue are shared at the brief.",
      },
      {
        question: "What should we bring to the first conversation?",
        answer:
          "Target languages, the current codebase, sample translated copy, and the priority pages or checkout paths that must work in both locales.",
      },
    ],
    detailCtaLabel: "Start localization",
    detailCtaHref: "/#contact",
  },
  {
    id: "seo-optimization",
    sortOrder: 4,
    slug: "seo-optimization",
    iconName: "BarChart3",
    iconSvg: "",
    tags: ["SEO OPTIMIZATION", "GOOGLE ANALYTICS"],
    title: "Search Engine Optimization",
    description:
      "Optimizing websites for search engines and analyzing performance with Google Analytics.",
    ctaUrl: "/services/seo-optimization",
    imageUrl: "/assets/seo.jfif",
    pageEyebrow: "Search & measurement",
    pageHeading: "SEO foundations and analytics that support real growth work.",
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
    fitLabel: "A good fit",
    fitBody:
      "For sites that already have a product or service story, but need crawlable structure, clearer pages, and analytics the team can trust.",
    highlightsHeading: "Foundations first. Then the pages that matter.",
    highlightsSubheading:
      "The brief determines the search work. These are the decisions we work through—not a 40-page audit nobody implements.",
    processHeading: "From a baseline audit to a measured next cycle.",
    caseStudyEyebrow: "Published work",
    caseStudyTitle: "Technical and on-page work that supports real growth, not vanity traffic.",
    caseStudyBody:
      "Indexation, metadata, and landing-page clarity paired with analytics events that match the conversions you actually care about.",
    caseStudyHref: "/#projects",
    caseStudyImageUrl: "/assets/seo.jfif",
    faqs: [
      {
        question: "Do you guarantee rankings?",
        answer:
          "No. Page titles, descriptions, crawlable content, and URL structure are part of the foundation. Rankings and sales are not guaranteed by an SEO engagement.",
      },
      {
        question: "Is this content writing?",
        answer:
          "The work can include on-page structure and internal linking. Long-form content production is scoped separately if you need it.",
      },
      {
        question: "Do you set up Google Analytics?",
        answer:
          "Yes, when access is provided. Events and views are aligned to the conversions you care about rather than a default install.",
      },
      {
        question: "Can this run alongside a redesign?",
        answer:
          "Yes. Share the redesign plan at the brief so technical fixes are not undone by a later template change.",
      },
    ],
    detailCtaLabel: "Improve search performance",
    detailCtaHref: "/#contact",
  },
];
