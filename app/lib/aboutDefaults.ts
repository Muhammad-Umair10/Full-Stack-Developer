export interface AboutNamedItem {
  title: string;
  description: string;
}

export interface AboutProfileFact {
  title: string;
  detail: string;
  supportingText: string;
}

export interface AboutPageData {
  eyebrow: string;
  heading: string;
  summary: string;
  body: string;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
  valuesEyebrow: string;
  valuesHeading: string;
  valuesSubheading: string;
  values: AboutNamedItem[];
  workEyebrow: string;
  workHeading: string;
  workSubheading: string;
  spaceEyebrow: string;
  spaceHeading: string;
  spaceSubheading: string;
  spaceBody: string;
  spaceImageUrl: string;
  profileFacts: AboutProfileFact[];
  approachEyebrow: string;
  approachHeading: string;
  approachSubheading: string;
  approachItems: AboutNamedItem[];
  ctaHeading: string;
  ctaBody: string;
  ctaLabel: string;
  ctaHref: string;
}

export const DEFAULT_ABOUT_PAGE: AboutPageData = {
  eyebrow: "About",
  heading: "I design and engineer custom web applications for ambitious products.",
  summary:
    "I started with a simple belief: performance and craft should not be a trade-off. Today I build full-stack systems with Next.js, Laravel, WordPress, and headless commerce—delivered with direct communication and clear ownership.",
  body:
    "Every engagement is handled hands-on. From information architecture and interface systems to APIs, admin tools, and deployment, the goal is software your team can run after launch—not a black box that only works in a demo.",
  primaryCtaLabel: "Start a conversation",
  primaryCtaHref: "/#contact",
  secondaryCtaLabel: "Explore services",
  secondaryCtaHref: "/services",
  valuesEyebrow: "Principles",
  valuesHeading: "What drives the work",
  valuesSubheading:
    "Six principles that shape every brief, every review, and every line of code.",
  values: [
    {
      title: "Listen first",
      description:
        "Understand the business, users, and constraints before recommending a stack or shipping screens.",
    },
    {
      title: "Engineering with taste",
      description:
        "Blend design judgment with solid architecture so the product feels considered and stays maintainable.",
    },
    {
      title: "Interface intention",
      description:
        "Every layout, motion, and control should earn its place—usable first, distinctive second.",
    },
    {
      title: "Modern, fitting stack",
      description:
        "Next.js, Laravel, Filament, Lunar, WordPress, and analytics—chosen for the job, not for novelty.",
    },
    {
      title: "Honest scoping",
      description:
        "Separate must-haves from later phases. Transparent trade-offs beat optimistic timelines.",
    },
    {
      title: "Ownership after launch",
      description:
        "Documented code, clear environments, and handover notes so your team can keep moving.",
    },
  ],
  workEyebrow: "What I do",
  workHeading: "Full-stack product work",
  workSubheading:
    "From marketing sites and storefronts to dashboards and localization systems—design and engineering under one conversation.",
  spaceEyebrow: "Background",
  spaceHeading: "Where the craft comes from",
  spaceSubheading:
    "Computer science foundation, a modern full-stack practice, and deployments that stay operable.",
  spaceBody:
    "I work across frontend systems, Laravel APIs, CMS platforms, and commerce admin tools—with hosting on Vercel, cPanel, or VPS depending on what the product needs.",
  spaceImageUrl: "/assets/website.jfif",
  profileFacts: [
    {
      title: "Education",
      detail: "B.S. Computer Science",
      supportingText: "Virtual University of Pakistan",
    },
    {
      title: "Core stack",
      detail: "Next.js, Laravel, WordPress",
      supportingText: "Frontend, backend, e-commerce, CMS, and automation",
    },
    {
      title: "Deployment",
      detail: "Vercel / hosting",
      supportingText: "cPanel / VPS, managed MySQL architectures",
    },
  ],
  approachEyebrow: "How I work",
  approachHeading: "Small practice, serious delivery",
  approachSubheading:
    "You collaborate directly with the person designing and building the product—no ticket ping-pong.",
  approachItems: [
    {
      title: "Direct collaboration",
      description:
        "One thread of communication from brief to launch, with clear decisions and written scope.",
    },
    {
      title: "Build in the open",
      description:
        "Review real journeys early—structure, UI, and integrations—before polish hides the wrong assumptions.",
    },
    {
      title: "Ship with handover",
      description:
        "Environments, docs, and ownership notes so the product remains workable after day one.",
    },
  ],
  ctaHeading: "Ready to start building?",
  ctaBody:
    "Tell me about the audience, constraints, and what the next version needs to do. No pressure—just a clear conversation about what’s possible.",
  ctaLabel: "Talk about your project",
  ctaHref: "/#contact",
};

function parseJsonArray<T>(raw: string | null | undefined, fallback: T[]): T[] {
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : fallback;
  } catch {
    return fallback;
  }
}

function normalizeNamedItems(value: unknown, fallback: AboutNamedItem[]): AboutNamedItem[] {
  if (!Array.isArray(value)) return fallback;
  const items = value
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const row = item as Record<string, unknown>;
      const title = String(row.title ?? "").trim();
      const description = String(row.description ?? "").trim();
      if (!title && !description) return null;
      return { title: title || "Untitled", description };
    })
    .filter((item): item is AboutNamedItem => Boolean(item));
  return items.length ? items : fallback;
}

function normalizeProfileFacts(
  value: unknown,
  fallback: AboutProfileFact[]
): AboutProfileFact[] {
  if (!Array.isArray(value)) return fallback;
  const items = value
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const row = item as Record<string, unknown>;
      const title = String(row.title ?? "").trim();
      const detail = String(row.detail ?? "").trim();
      const supportingText = String(row.supportingText ?? "").trim();
      if (!title && !detail) return null;
      return {
        title: title || "Untitled",
        detail,
        supportingText,
      };
    })
    .filter((item): item is AboutProfileFact => Boolean(item));
  return items.length ? items : fallback;
}

export type AboutPageRow = {
  eyebrow: string;
  heading: string;
  summary: string;
  body: string;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
  valuesEyebrow: string;
  valuesHeading: string;
  valuesSubheading: string;
  valuesJson: string;
  workEyebrow: string;
  workHeading: string;
  workSubheading: string;
  spaceEyebrow: string;
  spaceHeading: string;
  spaceSubheading: string;
  spaceBody: string;
  spaceImageUrl: string;
  profileFactsJson: string;
  approachEyebrow: string;
  approachHeading: string;
  approachSubheading: string;
  approachItemsJson: string;
  ctaHeading: string;
  ctaBody: string;
  ctaLabel: string;
  ctaHref: string;
};

export function mapAboutPageRow(row: AboutPageRow): AboutPageData {
  return {
    eyebrow: row.eyebrow.trim() || DEFAULT_ABOUT_PAGE.eyebrow,
    heading: row.heading.trim() || DEFAULT_ABOUT_PAGE.heading,
    summary: row.summary.trim() || DEFAULT_ABOUT_PAGE.summary,
    body: row.body.trim() || DEFAULT_ABOUT_PAGE.body,
    primaryCtaLabel:
      row.primaryCtaLabel.trim() || DEFAULT_ABOUT_PAGE.primaryCtaLabel,
    primaryCtaHref:
      row.primaryCtaHref.trim() || DEFAULT_ABOUT_PAGE.primaryCtaHref,
    secondaryCtaLabel:
      row.secondaryCtaLabel.trim() || DEFAULT_ABOUT_PAGE.secondaryCtaLabel,
    secondaryCtaHref:
      row.secondaryCtaHref.trim() || DEFAULT_ABOUT_PAGE.secondaryCtaHref,
    valuesEyebrow: row.valuesEyebrow.trim() || DEFAULT_ABOUT_PAGE.valuesEyebrow,
    valuesHeading: row.valuesHeading.trim() || DEFAULT_ABOUT_PAGE.valuesHeading,
    valuesSubheading:
      row.valuesSubheading.trim() || DEFAULT_ABOUT_PAGE.valuesSubheading,
    values: normalizeNamedItems(
      parseJsonArray(row.valuesJson, DEFAULT_ABOUT_PAGE.values),
      DEFAULT_ABOUT_PAGE.values
    ),
    workEyebrow: row.workEyebrow.trim() || DEFAULT_ABOUT_PAGE.workEyebrow,
    workHeading: row.workHeading.trim() || DEFAULT_ABOUT_PAGE.workHeading,
    workSubheading:
      row.workSubheading.trim() || DEFAULT_ABOUT_PAGE.workSubheading,
    spaceEyebrow: row.spaceEyebrow.trim() || DEFAULT_ABOUT_PAGE.spaceEyebrow,
    spaceHeading: row.spaceHeading.trim() || DEFAULT_ABOUT_PAGE.spaceHeading,
    spaceSubheading:
      row.spaceSubheading.trim() || DEFAULT_ABOUT_PAGE.spaceSubheading,
    spaceBody: row.spaceBody.trim() || DEFAULT_ABOUT_PAGE.spaceBody,
    spaceImageUrl:
      row.spaceImageUrl.trim() || DEFAULT_ABOUT_PAGE.spaceImageUrl,
    profileFacts: normalizeProfileFacts(
      parseJsonArray(row.profileFactsJson, DEFAULT_ABOUT_PAGE.profileFacts),
      DEFAULT_ABOUT_PAGE.profileFacts
    ),
    approachEyebrow:
      row.approachEyebrow.trim() || DEFAULT_ABOUT_PAGE.approachEyebrow,
    approachHeading:
      row.approachHeading.trim() || DEFAULT_ABOUT_PAGE.approachHeading,
    approachSubheading:
      row.approachSubheading.trim() || DEFAULT_ABOUT_PAGE.approachSubheading,
    approachItems: normalizeNamedItems(
      parseJsonArray(row.approachItemsJson, DEFAULT_ABOUT_PAGE.approachItems),
      DEFAULT_ABOUT_PAGE.approachItems
    ),
    ctaHeading: row.ctaHeading.trim() || DEFAULT_ABOUT_PAGE.ctaHeading,
    ctaBody: row.ctaBody.trim() || DEFAULT_ABOUT_PAGE.ctaBody,
    ctaLabel: row.ctaLabel.trim() || DEFAULT_ABOUT_PAGE.ctaLabel,
    ctaHref: row.ctaHref.trim() || DEFAULT_ABOUT_PAGE.ctaHref,
  };
}

export function serializeAboutPageForDb(about: AboutPageData) {
  return {
    eyebrow: about.eyebrow.trim() || DEFAULT_ABOUT_PAGE.eyebrow,
    heading: about.heading.trim() || DEFAULT_ABOUT_PAGE.heading,
    summary: about.summary.trim() || DEFAULT_ABOUT_PAGE.summary,
    body: about.body.trim() || DEFAULT_ABOUT_PAGE.body,
    primaryCtaLabel:
      about.primaryCtaLabel.trim() || DEFAULT_ABOUT_PAGE.primaryCtaLabel,
    primaryCtaHref:
      about.primaryCtaHref.trim() || DEFAULT_ABOUT_PAGE.primaryCtaHref,
    secondaryCtaLabel:
      about.secondaryCtaLabel.trim() || DEFAULT_ABOUT_PAGE.secondaryCtaLabel,
    secondaryCtaHref:
      about.secondaryCtaHref.trim() || DEFAULT_ABOUT_PAGE.secondaryCtaHref,
    valuesEyebrow:
      about.valuesEyebrow.trim() || DEFAULT_ABOUT_PAGE.valuesEyebrow,
    valuesHeading:
      about.valuesHeading.trim() || DEFAULT_ABOUT_PAGE.valuesHeading,
    valuesSubheading:
      about.valuesSubheading.trim() || DEFAULT_ABOUT_PAGE.valuesSubheading,
    valuesJson: JSON.stringify(about.values ?? []),
    workEyebrow: about.workEyebrow.trim() || DEFAULT_ABOUT_PAGE.workEyebrow,
    workHeading: about.workHeading.trim() || DEFAULT_ABOUT_PAGE.workHeading,
    workSubheading:
      about.workSubheading.trim() || DEFAULT_ABOUT_PAGE.workSubheading,
    spaceEyebrow: about.spaceEyebrow.trim() || DEFAULT_ABOUT_PAGE.spaceEyebrow,
    spaceHeading: about.spaceHeading.trim() || DEFAULT_ABOUT_PAGE.spaceHeading,
    spaceSubheading:
      about.spaceSubheading.trim() || DEFAULT_ABOUT_PAGE.spaceSubheading,
    spaceBody: about.spaceBody.trim() || DEFAULT_ABOUT_PAGE.spaceBody,
    spaceImageUrl:
      about.spaceImageUrl.trim() || DEFAULT_ABOUT_PAGE.spaceImageUrl,
    profileFactsJson: JSON.stringify(about.profileFacts ?? []),
    approachEyebrow:
      about.approachEyebrow.trim() || DEFAULT_ABOUT_PAGE.approachEyebrow,
    approachHeading:
      about.approachHeading.trim() || DEFAULT_ABOUT_PAGE.approachHeading,
    approachSubheading:
      about.approachSubheading.trim() || DEFAULT_ABOUT_PAGE.approachSubheading,
    approachItemsJson: JSON.stringify(about.approachItems ?? []),
    ctaHeading: about.ctaHeading.trim() || DEFAULT_ABOUT_PAGE.ctaHeading,
    ctaBody: about.ctaBody.trim() || DEFAULT_ABOUT_PAGE.ctaBody,
    ctaLabel: about.ctaLabel.trim() || DEFAULT_ABOUT_PAGE.ctaLabel,
    ctaHref: about.ctaHref.trim() || DEFAULT_ABOUT_PAGE.ctaHref,
  };
}

export function formatProfileFacts(facts: AboutProfileFact[]): string {
  return facts
    .map(
      (fact) =>
        `${fact.title} | ${fact.detail} | ${fact.supportingText}`.trim()
    )
    .join("\n");
}

export function parseProfileFacts(raw: string): AboutProfileFact[] {
  return raw
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const parts = line.split("|").map((part) => part.trim());
      return {
        title: parts[0] || "Untitled",
        detail: parts[1] || "",
        supportingText: parts[2] || "",
      };
    });
}
