"use server";

import { revalidatePath, updateTag } from "next/cache";
import { requireAdminSession } from "../lib/adminAuth";
import { prisma } from "../lib/prisma";
import type { AdminActionResult } from "./adminActions";
import {
  clampSeoField,
  SEO_KEYWORDS_MAX,
  SEO_META_DESCRIPTION_MAX,
  SEO_META_TITLE_MAX,
  type PageSeoData,
} from "../lib/seoDefaults";

export async function savePageSeoAction(
  input: PageSeoData
): Promise<AdminActionResult<PageSeoData>> {
  try {
    await requireAdminSession();

    const metaTitle = clampSeoField(input.metaTitle, SEO_META_TITLE_MAX);
    const metaDescription = clampSeoField(
      input.metaDescription,
      SEO_META_DESCRIPTION_MAX
    );
    const keywords = clampSeoField(input.keywords, SEO_KEYWORDS_MAX);
    const twitterImageUrl = input.twitterImageUrl.trim();

    if (!metaTitle) {
      return { success: false, error: "Meta title is required." };
    }
    if (!metaDescription) {
      return { success: false, error: "Meta description is required." };
    }

    const data = {
      label: input.label.trim() || input.id,
      path: input.path.trim() || "/",
      metaTitle,
      metaDescription,
      keywords,
      twitterImageUrl,
    };

    const saved = await prisma.pageSeo.upsert({
      where: { id: input.id },
      create: { id: input.id, ...data },
      update: data,
    });

    updateTag("seo");
    revalidatePath(saved.path || "/");
    revalidatePath("/");
    revalidatePath("/about");
    revalidatePath("/contact");
    revalidatePath("/services");
    revalidatePath("/leave-review");
    revalidatePath("/blog");
    revalidatePath("/admin");
    revalidatePath("/admin/seo");
    if (saved.id.startsWith("service:")) {
      revalidatePath(`/services/${saved.id.replace(/^service:/, "")}`);
    }

    return {
      success: true,
      data: {
        id: saved.id,
        label: saved.label,
        path: saved.path,
        metaTitle: saved.metaTitle,
        metaDescription: saved.metaDescription,
        keywords: saved.keywords,
        twitterImageUrl: saved.twitterImageUrl,
      },
    };
  } catch (error) {
    console.error("Failed to save page SEO:", error);
    return {
      success: false,
      error:
        "Could not save SEO settings. Run `npx prisma db push` if the table is missing.",
    };
  }
}
