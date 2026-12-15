import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const categories = [
  { id: "cat-engineering", name: "Engineering", slug: "engineering", sortOrder: 0 },
  { id: "cat-product", name: "Product", slug: "product", sortOrder: 1 },
  { id: "cat-seo", name: "SEO & Growth", slug: "seo-growth", sortOrder: 2 },
];

const posts = [
  {
    id: "post-nextjs-performance",
    title: "Shipping Faster Next.js Experiences Without Sacrificing Quality",
    slug: "shipping-faster-nextjs-experiences",
    description:
      "Practical patterns for caching, images, and route design that keep portfolio and product sites feeling instant.",
    contentHtml: `<p>Modern Next.js apps win when the first paint is calm and the interactions stay responsive.</p><h2>Start with the content model</h2><p>Before optimizing components, clarify what must be static, what can be cached, and what needs fresh data.</p><h2>Use images with intent</h2><ul><li>Prefer known aspect ratios so layout does not jump.</li><li>Lazy-load below-the-fold media.</li><li>Keep hero assets compressed and purposeful.</li></ul>`,
    coverImageUrl: "/assets/hero-section.png",
    keywordsJson: JSON.stringify(["Next.js", "performance", "web development"]),
    status: "published",
    viewCount: 128,
    authorName: "Muhammad Umair",
    authorImageUrl: "/assets/logo-new.png",
    publishedAt: new Date("2026-12-01"),
    categoryIds: ["cat-engineering"],
  },
  {
    id: "post-cms-workflows",
    title: "Designing Admin Workflows Clients Actually Use",
    slug: "designing-admin-workflows-clients-use",
    description:
      "How to structure CMS forms, status states, and media uploads so non-technical editors stay confident.",
    contentHtml: `<p>A beautiful frontend fails if the person updating content feels lost.</p><h2>One job per screen</h2><p>Separate drafting, categorization, and analytics.</p>`,
    coverImageUrl: "/assets/image.png",
    keywordsJson: JSON.stringify(["CMS", "admin", "UX"]),
    status: "published",
    viewCount: 86,
    authorName: "Muhammad Umair",
    authorImageUrl: "/assets/logo-new.png",
    publishedAt: new Date("2026-11-18"),
    categoryIds: ["cat-product"],
  },
];

for (const category of categories) {
  await prisma.blogCategory.upsert({
    where: { id: category.id },
    create: category,
    update: {
      name: category.name,
      slug: category.slug,
      sortOrder: category.sortOrder,
    },
  });
}

for (const post of posts) {
  const { categoryIds, ...data } = post;
  await prisma.blogPost.upsert({
    where: { id: post.id },
    create: data,
    update: data,
  });
  await prisma.blogPostCategory.deleteMany({ where: { postId: post.id } });
  await prisma.blogPostCategory.createMany({
    data: categoryIds.map((categoryId) => ({
      postId: post.id,
      categoryId,
    })),
  });
}

await prisma.pageSeo.upsert({
  where: { id: "blog" },
  create: {
    id: "blog",
    label: "Blog",
    path: "/blog",
    metaTitle: "Blog | Muhammad Umair",
    metaDescription:
      "Notes on Next.js, CMS workflows, performance, and shipping modern web products.",
    keywords: "blog, Next.js, web development, CMS, performance",
    twitterImageUrl: "/assets/hero-section.png",
  },
  update: {
    label: "Blog",
    path: "/blog",
  },
});

console.log(`Seeded ${categories.length} categories and ${posts.length} blog posts.`);
await prisma.$disconnect();
