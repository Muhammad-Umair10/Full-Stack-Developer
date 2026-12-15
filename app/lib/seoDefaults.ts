export const SEO_META_TITLE_MAX = 60;
export const SEO_META_DESCRIPTION_MAX = 160;
export const SEO_KEYWORDS_MAX = 200;

export interface PageSeoData {
  id: string;
  label: string;
  path: string;
  metaTitle: string;
  metaDescription: string;
  keywords: string;
  twitterImageUrl: string;
}

export const DEFAULT_PAGE_SEO: PageSeoData[] = [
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
  {
    id: "blog",
    label: "Blog",
    path: "/blog",
    metaTitle: "Blog | Muhammad Umair",
    metaDescription:
      "Notes on Next.js, CMS workflows, performance, and shipping modern web products.",
    keywords: "blog, Next.js, web development, CMS, performance",
    twitterImageUrl: "/assets/hero-section.png",
  },
];

export function clampSeoField(value: string, max: number): string {
  return value.trim().slice(0, max);
}

export function mapPageSeoRow(row: {
  id: string;
  label: string;
  path: string;
  metaTitle: string;
  metaDescription: string;
  keywords: string;
  twitterImageUrl: string;
}): PageSeoData {
  return {
    id: row.id,
    label: row.label,
    path: row.path,
    metaTitle: clampSeoField(row.metaTitle, SEO_META_TITLE_MAX),
    metaDescription: clampSeoField(
      row.metaDescription,
      SEO_META_DESCRIPTION_MAX
    ),
    keywords: clampSeoField(row.keywords, SEO_KEYWORDS_MAX),
    twitterImageUrl: row.twitterImageUrl.trim(),
  };
}
