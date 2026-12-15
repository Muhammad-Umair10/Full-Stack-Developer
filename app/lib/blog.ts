import { cacheLife, cacheTag } from "next/cache";
import { isDatabaseConfigured, prisma } from "./prisma";
import {
  DEFAULT_BLOG_CATEGORIES,
  DEFAULT_BLOG_POSTS,
  parseKeywordsJson,
  type BlogCategoryData,
  type BlogPostData,
  type BlogStatus,
} from "./blogDefaults";

function mapCategory(row: {
  id: string;
  name: string;
  slug: string;
  sortOrder: number;
}): BlogCategoryData {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    sortOrder: row.sortOrder,
  };
}

function mapPost(row: {
  id: string;
  title: string;
  slug: string;
  description: string;
  contentHtml: string;
  coverImageUrl: string;
  keywordsJson: string;
  status: string;
  viewCount: number;
  authorName: string;
  authorImageUrl: string;
  publishedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  categories: { category: { id: string; name: string; slug: string; sortOrder: number } }[];
}): BlogPostData {
  const categories = row.categories.map((item) => mapCategory(item.category));
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    description: row.description,
    contentHtml: row.contentHtml,
    coverImageUrl: row.coverImageUrl,
    keywords: parseKeywordsJson(row.keywordsJson),
    status: row.status === "published" ? "published" : "draft",
    viewCount: row.viewCount,
    authorName: row.authorName,
    authorImageUrl: row.authorImageUrl || "",
    publishedAt: row.publishedAt
      ? row.publishedAt.toISOString().slice(0, 10)
      : null,
    createdAt: row.createdAt.toISOString().slice(0, 10),
    updatedAt: row.updatedAt.toISOString().slice(0, 10),
    categoryIds: categories.map((category) => category.id),
    categories,
  };
}

export async function getBlogCategories(): Promise<BlogCategoryData[]> {
  "use cache";
  cacheTag("blog");
  cacheLife("hours");

  if (!isDatabaseConfigured()) return DEFAULT_BLOG_CATEGORIES;

  try {
    const rows = await prisma.blogCategory.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    });
    return rows.length ? rows.map(mapCategory) : DEFAULT_BLOG_CATEGORIES;
  } catch (error) {
    console.warn("Blog categories query failed:", error);
    return DEFAULT_BLOG_CATEGORIES;
  }
}

export async function getPublishedBlogPosts(): Promise<BlogPostData[]> {
  "use cache";
  cacheTag("blog");
  cacheLife("hours");

  if (!isDatabaseConfigured()) {
    return DEFAULT_BLOG_POSTS.filter((post) => post.status === "published");
  }

  try {
    const rows = await prisma.blogPost.findMany({
      where: { status: "published" },
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      include: { categories: { include: { category: true } } },
    });
    if (!rows.length) {
      return DEFAULT_BLOG_POSTS.filter((post) => post.status === "published");
    }
    return rows.map(mapPost);
  } catch (error) {
    console.warn("Blog posts query failed:", error);
    return DEFAULT_BLOG_POSTS.filter((post) => post.status === "published");
  }
}

export async function getAllBlogPostsAdmin(): Promise<BlogPostData[]> {
  if (!isDatabaseConfigured()) return DEFAULT_BLOG_POSTS;

  try {
    const rows = await prisma.blogPost.findMany({
      orderBy: [{ updatedAt: "desc" }],
      include: { categories: { include: { category: true } } },
    });
    return rows.length ? rows.map(mapPost) : DEFAULT_BLOG_POSTS;
  } catch (error) {
    console.warn("Admin blog posts query failed:", error);
    return DEFAULT_BLOG_POSTS;
  }
}

export async function getBlogPostBySlug(
  slug: string,
  options?: { includeDraft?: boolean }
): Promise<BlogPostData | null> {
  "use cache";
  cacheTag("blog");
  cacheLife("hours");

  if (!isDatabaseConfigured()) {
    const fallback = DEFAULT_BLOG_POSTS.find((post) => post.slug === slug);
    if (!fallback) return null;
    if (!options?.includeDraft && fallback.status !== "published") return null;
    return fallback;
  }

  try {
    const row = await prisma.blogPost.findUnique({
      where: { slug },
      include: { categories: { include: { category: true } } },
    });
    if (!row) return null;
    if (!options?.includeDraft && row.status !== "published") return null;
    return mapPost(row);
  } catch (error) {
    console.warn("Blog post by slug query failed:", error);
    return (
      DEFAULT_BLOG_POSTS.find((post) => post.slug === slug && post.status === "published") ??
      null
    );
  }
}

export async function getBlogAnalytics(): Promise<{
  totalViews: number;
  totalPosts: number;
  publishedCount: number;
  draftCount: number;
  topPost: BlogPostData | null;
  viewsByPost: { id: string; title: string; views: number; status: BlogStatus }[];
}> {
  const posts = await getAllBlogPostsAdmin();
  const viewsByPost = posts
    .map((post) => ({
      id: post.id,
      title: post.title,
      views: post.viewCount,
      status: post.status,
    }))
    .sort((a, b) => b.views - a.views);

  return {
    totalViews: posts.reduce((sum, post) => sum + post.viewCount, 0),
    totalPosts: posts.length,
    publishedCount: posts.filter((post) => post.status === "published").length,
    draftCount: posts.filter((post) => post.status === "draft").length,
    topPost: posts.slice().sort((a, b) => b.viewCount - a.viewCount)[0] ?? null,
    viewsByPost,
  };
}
