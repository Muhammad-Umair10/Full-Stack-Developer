export type BlogStatus = "draft" | "published";

export interface BlogCategoryData {
  id: string;
  name: string;
  slug: string;
  sortOrder: number;
}

export interface BlogPostData {
  id: string;
  title: string;
  slug: string;
  description: string;
  contentHtml: string;
  coverImageUrl: string;
  keywords: string[];
  status: BlogStatus;
  viewCount: number;
  authorName: string;
  authorImageUrl: string;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  categoryIds: string[];
  categories: BlogCategoryData[];
}

export function slugifyBlog(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function parseKeywordsJson(raw: string | null | undefined): string[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.map(String).map((item) => item.trim()).filter(Boolean);
    }
  } catch {
    // fall through
  }
  return raw
    .split(/[,\s]+/)
    .map((item) => item.trim())
    .filter(Boolean);
}

export const DEFAULT_BLOG_CATEGORIES: BlogCategoryData[] = [
  { id: "cat-engineering", name: "Engineering", slug: "engineering", sortOrder: 0 },
  { id: "cat-product", name: "Product", slug: "product", sortOrder: 1 },
  { id: "cat-seo", name: "SEO & Growth", slug: "seo-growth", sortOrder: 2 },
];

export const DEFAULT_BLOG_POSTS: BlogPostData[] = [
  {
    id: "post-nextjs-performance",
    title: "Shipping Faster Next.js Experiences Without Sacrificing Quality",
    slug: "shipping-faster-nextjs-experiences",
    description:
      "Practical patterns for caching, images, and route design that keep portfolio and product sites feeling instant.",
    contentHtml: `
      <p>Modern Next.js apps win when the first paint is calm and the interactions stay responsive. This guide covers the habits I use on client builds to keep performance predictable.</p>
      <h2>Start with the content model</h2>
      <p>Before optimizing components, clarify what must be static, what can be cached, and what needs fresh data. That decision removes most unnecessary client JavaScript.</p>
      <h2>Use images with intent</h2>
      <ul>
        <li>Prefer known aspect ratios so layout does not jump.</li>
        <li>Lazy-load below-the-fold media.</li>
        <li>Keep hero assets compressed and purposeful.</li>
      </ul>
      <h2>Measure what users feel</h2>
      <p>Track LCP and interaction delay on real pages, not only lab scores. Fix the slowest route first, then expand the same patterns across the rest of the site.</p>
    `,
    coverImageUrl: "/assets/hero-section.png",
    keywords: ["Next.js", "performance", "web development"],
    status: "published",
    viewCount: 128,
    authorName: "Muhammad Umair",
    authorImageUrl: "/assets/logo-new.png",
    publishedAt: "2026-12-01",
    createdAt: "2026-12-01",
    updatedAt: "2026-12-01",
    categoryIds: ["cat-engineering"],
    categories: [DEFAULT_BLOG_CATEGORIES[0]],
  },
  {
    id: "post-cms-workflows",
    title: "Designing Admin Workflows Clients Actually Use",
    slug: "designing-admin-workflows-clients-use",
    description:
      "How to structure CMS forms, status states, and media uploads so non-technical editors stay confident.",
    contentHtml: `
      <p>A beautiful frontend fails if the person updating content feels lost. Strong admin workflows make publishing feel obvious.</p>
      <h2>One job per screen</h2>
      <p>Separate drafting, categorization, and analytics. Editors move faster when each panel answers one question.</p>
      <h2>Status is a product decision</h2>
      <p>Draft and published are not just database values — they communicate risk. Keep previews clear and make publish irreversible only when needed.</p>
    `,
    coverImageUrl: "/assets/image.png",
    keywords: ["CMS", "admin", "UX"],
    status: "published",
    viewCount: 86,
    authorName: "Muhammad Umair",
    authorImageUrl: "/assets/logo-new.png",
    publishedAt: "2026-11-18",
    createdAt: "2026-11-18",
    updatedAt: "2026-11-18",
    categoryIds: ["cat-product"],
    categories: [DEFAULT_BLOG_CATEGORIES[1]],
  },
];
