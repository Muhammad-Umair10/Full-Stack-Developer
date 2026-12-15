import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const projects = [
  {
    title: "Cartely E-Commerce Store",
    category: "E-Commerce & Retail",
    badge: "Company Project",
    description:
      "Transformed an existing Persian-language e-commerce website into an English-language online store. Converted the interface from Persian to English and RTL to LTR, updated navigation, product sections, promotional banners, and homepage layouts to deliver a professional and responsive shopping experience.",
    imageUrl: "/assets/cartely.webp",
    liveUrl: "#",
    tech: [
      "E-Commerce",
      "Persian to English",
      "RTL to LTR",
      "Website Localization",
      "UI Development",
      "Responsive Design",
    ],
    sortOrder: 0,
  },
  {
    title: "Ethica RCM Services",
    category: "Healthcare & Corporate",
    badge: "Client Work",
    description:
      "Corporate web portal for medical billing and revenue cycle management, designed for high conversion, clean navigation, and fast performance.",
    imageUrl: "/assets/ethicaRcm.png",
    liveUrl: "#",
    tech: ["WordPress", "Elementor Pro", "CSS3", "SEO Optimization"],
    sortOrder: 1,
  },
  {
    title: "Biboshi Pakistan",
    category: "E-Commerce & Retail",
    badge: "Current Company",
    description:
      "Developed and customized a modern e-commerce platform, converting the original Persian-language website into English. Implemented Persian-to-English localization, RTL-to-LTR layout conversion, custom homepage sections, promotional banners, product categories, and responsive layouts.",
    imageUrl: "/assets/biboshi.png",
    liveUrl: "https://biboshi.pk/",
    tech: [
      "E-Commerce",
      "Persian to English",
      "Lunar PHP",
      "Filament",
      "Laravel",
      "Tailwind CSS",
      "MySQL",
      "Responsive Design",
    ],
    sortOrder: 2,
  },
  {
    title: "Brush Brothers",
    category: "Business & Services",
    badge: "Client Work",
    description:
      "Modern commercial and residential painting service portal tailored for the Australian market with dynamic service catalogs and quote booking systems.",
    imageUrl: "/assets/brushbrothers.png",
    liveUrl: "https://brushbrothers.au/",
    tech: ["WordPress", "Elementor", "Tailwind CSS", "JavaScript"],
    sortOrder: 3,
  },
  {
    title: "Nobel Healthcare RCM",
    category: "Healthcare & Corporate",
    badge: "Client Work",
    description:
      "Clean, responsive medical billing platform optimized for client onboarding, service showcases, and interactive contact workflows.",
    imageUrl: "/assets/nobel-health.png",
    liveUrl: "https://nobelhealthcarercm.com/",
    tech: ["WordPress", "Elementor Pro", "PHP", "Responsive Web Design"],
    sortOrder: 4,
  },
  {
    title: "NDIS Solutions",
    category: "Web Design & Services",
    badge: "Client Work",
    description:
      "Administrative and support portal developed for NDIS service providers featuring responsive layouts, custom forms, and dynamic service pages.",
    imageUrl: "/assets/ndis-solution.png",
    liveUrl: "https://ndis-solutions.com/",
    tech: ["WordPress", "Elementor Pro", "Tailwind CSS", "PHP"],
    sortOrder: 5,
  },
];

await prisma.project.deleteMany({});

await prisma.project.createMany({
  data: projects.map((project) => ({
    title: project.title,
    category: project.category,
    description: project.description,
    metrics: project.badge,
    badge: project.badge,
    imageUrl: project.imageUrl,
    tech: JSON.stringify(project.tech),
    liveUrl: project.liveUrl,
    featured: true,
    sortOrder: project.sortOrder,
  })),
});

const count = await prisma.project.count();
console.log(`Seeded ${count} showcase projects.`);
await prisma.$disconnect();
