import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const defaults = {
  eyebrow: "About",
  heading:
    "I design and engineer custom web applications for ambitious products.",
  summary:
    "I started with a simple belief: performance and craft should not be a trade-off. Today I build full-stack systems with Next.js, Laravel, WordPress, and headless commerce—delivered with direct communication and clear ownership.",
  body: "Every engagement is handled hands-on. From information architecture and interface systems to APIs, admin tools, and deployment, the goal is software your team can run after launch—not a black box that only works in a demo.",
  primaryCtaLabel: "Start a conversation",
  primaryCtaHref: "/#contact",
  secondaryCtaLabel: "Explore services",
  secondaryCtaHref: "/services",
  valuesEyebrow: "Principles",
  valuesHeading: "What drives the work",
  valuesSubheading:
    "Six principles that shape every brief, every review, and every line of code.",
  valuesJson: JSON.stringify([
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
  ]),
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
  profileFactsJson: JSON.stringify([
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
  ]),
  approachEyebrow: "How I work",
  approachHeading: "Small practice, serious delivery",
  approachSubheading:
    "You collaborate directly with the person designing and building the product—no ticket ping-pong.",
  approachItemsJson: JSON.stringify([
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
  ]),
  ctaHeading: "Ready to start building?",
  ctaBody:
    "Tell me about the audience, constraints, and what the next version needs to do. No pressure—just a clear conversation about what’s possible.",
  ctaLabel: "Talk about your project",
  ctaHref: "/#contact",
};

const existing = await prisma.aboutPage.findUnique({ where: { id: "default" } });
if (existing) {
  console.log("about-already-seeded");
} else {
  await prisma.aboutPage.create({ data: { id: "default", ...defaults } });
  console.log("about-seeded");
}

await prisma.$disconnect();
