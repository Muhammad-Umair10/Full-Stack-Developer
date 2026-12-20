"use server";

import { revalidatePath, updateTag } from "next/cache";
import { requireAdminSession } from "../lib/adminAuth";
import {
  slugifyBlog,
  type BlogPostData,
  type BlogStatus,
} from "../lib/blogDefaults";
import { isDatabaseConfigured, prisma } from "../lib/prisma";
import type { AdminActionResult } from "./adminActions";

function revalidateBlog(slug?: string) {
  updateTag("blog");
  revalidatePath("/blog");
  revalidatePath("/admin/blog");
  revalidatePath("/admin/blog/categories");
  if (slug) revalidatePath(`/blog/${slug}`);
}

export async function saveBlogCategoryAction(input: {
  id?: string;
  name: string;
  slug?: string;
  sortOrder?: number;
}): Promise<AdminActionResult<{ id: string; name: string; slug: string; sortOrder: number }>> {
  try {
    await requireAdminSession();
    const name = input.name.trim();
    if (!name) return { success: false, error: "Category name is required." };
    const slug = slugifyBlog(input.slug || name);
    if (!slug) return { success: false, error: "Category slug is required." };

    const data = {
      name,
      slug,
      sortOrder: typeof input.sortOrder === "number" ? input.sortOrder : 0,
    };

    const saved = input.id
      ? await prisma.blogCategory.update({ where: { id: input.id }, data })
      : await prisma.blogCategory.create({ data });

    revalidateBlog();
    return {
      success: true,
      data: {
        id: saved.id,
        name: saved.name,
        slug: saved.slug,
        sortOrder: saved.sortOrder,
      },
    };
  } catch (error) {
    console.error("Failed to save blog category:", error);
    return { success: false, error: "Could not save category." };
  }
}

export async function deleteBlogCategoryAction(
  id: string
): Promise<AdminActionResult> {
  try {
    await requireAdminSession();
    await prisma.blogCategory.delete({ where: { id } });
    revalidateBlog();
    return { success: true };
  } catch (error) {
    console.error("Failed to delete blog category:", error);
    return { success: false, error: "Could not delete category." };
  }
}

export async function saveBlogPostAction(input: {
  id?: string;
  title: string;
  slug?: string;
  description: string;
  contentHtml: string;
  coverImageUrl: string;
  keywords: string[];
  status: BlogStatus;
  categoryIds: string[];
}): Promise<AdminActionResult<BlogPostData>> {
  try {
    await requireAdminSession();
    const title = input.title.trim();
    if (!title) return { success: false, error: "Blog title is required." };

    const slug = slugifyBlog(input.slug || title);
    if (!slug) return { success: false, error: "Blog slug is required." };

    const description = input.description.trim();
    if (!description) {
      return { success: false, error: "Blog description is required." };
    }

    const status: BlogStatus =
      input.status === "published" ? "published" : "draft";
    const keywords = input.keywords.map((item) => item.trim()).filter(Boolean);
    const requestedCategoryIds = Array.from(
      new Set(input.categoryIds.filter(Boolean))
    );

    const siteAuthor = await prisma.siteSettings.findUnique({
      where: { id: "default" },
      select: { authorName: true, authorImageUrl: true, mainHeading: true },
    });
    const authorName =
      siteAuthor?.authorName?.trim() ||
      siteAuthor?.mainHeading?.trim() ||
      "Muhammad Umair";
    const authorImageUrl = siteAuthor?.authorImageUrl?.trim() || "";

    const existingCategories =
      requestedCategoryIds.length > 0
        ? await prisma.blogCategory.findMany({
            where: { id: { in: requestedCategoryIds } },
            select: { id: true },
          })
        : [];
    const categoryIds = existingCategories.map((item) => item.id);
    if (requestedCategoryIds.length > 0 && categoryIds.length === 0) {
      return {
        success: false,
        error:
          "Selected categories do not exist in the database. Create them on the Categories page, then try again.",
      };
    }

    let publishedAt: Date | null = null;
    if (status === "published") {
      if (input.id) {
        const existing = await prisma.blogPost.findUnique({
          where: { id: input.id },
          select: { publishedAt: true },
        });
        publishedAt = existing?.publishedAt ?? new Date();
      } else {
        publishedAt = new Date();
      }
    }

    const baseData = {
      title,
      slug,
      description,
      contentHtml: input.contentHtml || "<p></p>",
      coverImageUrl: input.coverImageUrl.trim(),
      keywordsJson: JSON.stringify(keywords),
      status,
      authorName,
      authorImageUrl,
      publishedAt,
    };

    // Keep the interactive transaction short: large cover/content payloads
    // on remote Postgres can exceed the default 5s timeout.
    const postId = await prisma.$transaction(
      async (tx) => {
        const post = input.id
          ? await tx.blogPost.update({
              where: { id: input.id },
              data: baseData,
              select: { id: true },
            })
          : await tx.blogPost.create({
              data: baseData,
              select: { id: true },
            });

        await tx.blogPostCategory.deleteMany({ where: { postId: post.id } });
        if (categoryIds.length) {
          await tx.blogPostCategory.createMany({
            data: categoryIds.map((categoryId) => ({
              postId: post.id,
              categoryId,
            })),
          });
        }

        return post.id;
      },
      { maxWait: 10_000, timeout: 30_000 }
    );

    const saved = await prisma.blogPost.findUniqueOrThrow({
      where: { id: postId },
      include: { categories: { include: { category: true } } },
    });

    revalidateBlog(saved.slug);

    return {
      success: true,
      data: {
        id: saved.id,
        title: saved.title,
        slug: saved.slug,
        description: saved.description,
        contentHtml: saved.contentHtml,
        coverImageUrl: saved.coverImageUrl,
        keywords,
        status,
        viewCount: saved.viewCount,
        authorName: saved.authorName,
        authorImageUrl: saved.authorImageUrl || "",
        publishedAt: saved.publishedAt
          ? saved.publishedAt.toISOString().slice(0, 10)
          : null,
        createdAt: saved.createdAt.toISOString().slice(0, 10),
        updatedAt: saved.updatedAt.toISOString().slice(0, 10),
        categoryIds,
        categories: saved.categories.map((item) => ({
          id: item.category.id,
          name: item.category.name,
          slug: item.category.slug,
          sortOrder: item.category.sortOrder,
        })),
      },
    };
  } catch (error) {
    console.error("Failed to save blog post:", error);
    const detail =
      error instanceof Error && error.message ? error.message : "";
    const missingTable =
      /does not exist|Unknown (arg|table|column)|P2021|P2022/i.test(detail);
    return {
      success: false,
      error: missingTable
        ? "Blog tables are missing on this database. Set Vercel DATABASE_URL to your Neon URL, run `npx prisma db push` locally against that URL, then redeploy."
        : detail
          ? `Could not save blog post: ${detail.slice(0, 240)}`
          : "Could not save blog post.",
    };
  }
}

export async function deleteBlogPostAction(
  id: string
): Promise<AdminActionResult> {
  try {
    await requireAdminSession();
    const existing = await prisma.blogPost.findUnique({ where: { id } });
    await prisma.blogPost.delete({ where: { id } });
    revalidateBlog(existing?.slug);
    return { success: true };
  } catch (error) {
    console.error("Failed to delete blog post:", error);
    return { success: false, error: "Could not delete blog post." };
  }
}

export async function recordBlogViewAction(
  slug: string
): Promise<AdminActionResult<{ viewCount: number }>> {
  if (!isDatabaseConfigured()) {
    return { success: true, data: { viewCount: 0 } };
  }

  try {
    const updated = await prisma.blogPost.updateMany({
      where: { slug, status: "published" },
      data: { viewCount: { increment: 1 } },
    });
    if (!updated.count) {
      return { success: false, error: "Post not found." };
    }
    const post = await prisma.blogPost.findUnique({
      where: { slug },
      select: { viewCount: true },
    });
    updateTag("blog");
    return { success: true, data: { viewCount: post?.viewCount ?? 0 } };
  } catch (error) {
    console.error("Failed to record blog view:", error);
    return { success: false, error: "Could not record view." };
  }
}
