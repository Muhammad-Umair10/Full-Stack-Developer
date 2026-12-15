import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const pages = [
  {
    id: "home",
    label: "Home",
    path: "/",
    metaTitle: "Muhammad Umair | Full-Stack Developer",
    metaDescription:
      "Full-stack developer building modern Next.js frontends, Laravel APIs, and performance-focused web experiences.",
    keywords:
      "full-stack developer, Next.js, Laravel, portfolio, web applications",
    twitterImageUrl: "/assets/hero-section.png",
  },
  {
    id: "about",
    label: "About",
    path: "/about",
    metaTitle: "About | Muhammad Umair",
    metaDescription:
      "Learn about Muhammad Umair — full-stack engineer focused on product-quality builds, clean CMS workflows, and measurable outcomes.",
    keywords: "about, full-stack engineer, Next.js developer, Laravel developer",
    twitterImageUrl: "/assets/hero-section.png",
  },
  {
    id: "contact",
    label: "Contact",
    path: "/contact",
    metaTitle: "Contact | Muhammad Umair",
    metaDescription:
      "Start a conversation about your brand, goals, and next web project. Typical reply on working days.",
    keywords: "contact, hire developer, web project inquiry, Next.js freelance",
    twitterImageUrl: "/assets/hero-section.png",
  },
  {
    id: "services",
    label: "Services",
    path: "/services",
    metaTitle: "Services | Muhammad Umair",
    metaDescription:
      "Web development services including Next.js apps, CMS and WordPress, headless commerce, localization, and SEO.",
    keywords:
      "web development services, Next.js, WordPress, headless commerce, SEO",
    twitterImageUrl: "/assets/hero-section.png",
  },
  {
    id: "leave-review",
    label: "Leave a review",
    path: "/leave-review",
    metaTitle: "Leave a Review | Muhammad Umair",
    metaDescription:
      "Share feedback about working together. Approved reviews appear on the portfolio homepage.",
    keywords: "client review, testimonial, portfolio feedback",
    twitterImageUrl: "/assets/hero-section.png",
  },
];

for (const page of pages) {
  await prisma.pageSeo.upsert({
    where: { id: page.id },
    create: page,
    update: page,
  });
}

console.log(`Seeded ${pages.length} page SEO records.`);
await prisma.$disconnect();
