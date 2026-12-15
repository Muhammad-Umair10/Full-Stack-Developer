"use server";

import { revalidatePath, updateTag } from "next/cache";
import { requireAdminSession } from "../lib/adminAuth";
import { prisma } from "../lib/prisma";
import { sanitizeSvg } from "../lib/sanitizeSvg";
import type { AboutPageData } from "../lib/aboutDefaults";
import { serializeAboutPageForDb } from "../lib/aboutDefaults";
import type {
  HeroSectionData,
  HeroSlideData,
  SiteSettingsData,
  TechnologyIconData,
} from "../lib/siteContentDefaults";
import type { AdminActionResult } from "./adminActions";

function cleanHref(value: string, fallback: string): string {
  const href = value.trim();
  if (!href) return fallback;
  if (href.startsWith("#") || href.startsWith("/")) return href;
  try {
    const url = new URL(href);
    if (url.protocol === "http:" || url.protocol === "https:") {
      return href;
    }
  } catch {
    return fallback;
  }
  return fallback;
}

export async function saveSiteSettingsAction(
  input: SiteSettingsData
): Promise<AdminActionResult> {
  try {
    await requireAdminSession();
    const mainHeading = input.mainHeading.trim();
    const primaryHeading = input.primaryHeading.trim();
    if (!mainHeading || !primaryHeading) {
      return {
        success: false,
        error: "Main heading and primary heading are required.",
      };
    }

    await prisma.siteSettings.upsert({
      where: { id: "default" },
      create: {
        id: "default",
        logoMode: input.logoMode === "image" ? "image" : "text",
        logoImageUrl: input.logoImageUrl.trim(),
        faviconUrl: input.faviconUrl.trim(),
        mainHeading,
        primaryHeading,
      },
      update: {
        logoMode: input.logoMode === "image" ? "image" : "text",
        logoImageUrl: input.logoImageUrl.trim(),
        faviconUrl: input.faviconUrl.trim(),
        mainHeading,
        primaryHeading,
      },
    });

    try {
      updateTag("site-content");
      revalidatePath("/");
      revalidatePath("/admin");
    } catch (revalidateError) {
      console.error("Site settings saved, but revalidation failed:", revalidateError);
    }
    return { success: true };
  } catch (error) {
    console.error("Failed to save site settings:", error);
    const detail =
      error instanceof Error && error.message ? error.message : "";
    return {
      success: false,
      error: detail.includes("Unknown argument")
        ? "Prisma client is out of date. Stop the Next.js server, run `npx prisma generate`, then `npm run dev`."
        : detail ||
          "Could not save site settings. Run `npx prisma db push` if the new tables are missing.",
    };
  }
}

export async function saveAuthorProfileAction(input: {
  authorName: string;
  authorImageUrl: string;
}): Promise<AdminActionResult> {
  try {
    await requireAdminSession();
    const authorName = input.authorName.trim();
    if (!authorName) {
      return { success: false, error: "Author name is required." };
    }
    const authorImageUrl = input.authorImageUrl.trim();

    await prisma.$transaction(async (tx) => {
      const existing = await tx.siteSettings.findUnique({
        where: { id: "default" },
        select: { id: true },
      });

      if (existing) {
        await tx.siteSettings.update({
          where: { id: "default" },
          data: { authorName, authorImageUrl },
        });
      } else {
        await tx.siteSettings.create({
          data: {
            id: "default",
            mainHeading: authorName,
            primaryHeading: "Full-Stack Developer",
            authorName,
            authorImageUrl,
          },
        });
      }

      await tx.blogPost.updateMany({
        data: {
          authorName,
          authorImageUrl,
        },
      });
    });

    try {
      updateTag("site-content");
      updateTag("blog");
      revalidatePath("/");
      revalidatePath("/blog");
      revalidatePath("/admin");
      revalidatePath("/admin/users");
      revalidatePath("/admin/blog");
    } catch (revalidateError) {
      console.error("Author profile saved, but revalidation failed:", revalidateError);
    }
    return { success: true };
  } catch (error) {
    console.error("Failed to save author profile:", error);
    const detail =
      error instanceof Error && error.message
        ? error.message
        : "Could not save author profile.";
    return {
      success: false,
      error: detail.includes("Unknown column") || detail.includes("does not exist")
        ? "Database is missing author columns. Run `npx prisma db push` from D:\\site, then retry."
        : detail,
    };
  }
}

export async function saveHeroSectionAction(
  config: HeroSectionData,
  slides: HeroSlideData[]
): Promise<AdminActionResult> {
  try {
    await requireAdminSession();
    if (!config.heading.trim()) {
      return { success: false, error: "Hero heading is required." };
    }
    if (config.mode === "slider" && slides.length === 0) {
      return { success: false, error: "Add at least one hero slide." };
    }

    await prisma.$transaction(async (tx) => {
      await tx.heroSectionConfig.upsert({
        where: { id: "default" },
        create: {
          id: "default",
          mode: config.mode === "slider" ? "slider" : "single",
          eyebrow: config.eyebrow.trim(),
          heading: config.heading.trim(),
          shortDescription: config.shortDescription.trim(),
          description: config.description.trim(),
          primaryButtonLabel: config.primaryButtonLabel.trim() || "Explore",
          primaryButtonHref: cleanHref(config.primaryButtonHref, "#projects"),
          secondaryButtonLabel: config.secondaryButtonLabel.trim() || "About",
          secondaryButtonHref: cleanHref(config.secondaryButtonHref, "/about"),
          desktopImageUrl:
            config.desktopImageUrl.trim() || "/assets/hero-section.png",
          mobileImageUrl:
            config.mobileImageUrl.trim() ||
            config.desktopImageUrl.trim() ||
            "/assets/hero-section.png",
        },
        update: {
          mode: config.mode === "slider" ? "slider" : "single",
          eyebrow: config.eyebrow.trim(),
          heading: config.heading.trim(),
          shortDescription: config.shortDescription.trim(),
          description: config.description.trim(),
          primaryButtonLabel: config.primaryButtonLabel.trim() || "Explore",
          primaryButtonHref: cleanHref(config.primaryButtonHref, "#projects"),
          secondaryButtonLabel: config.secondaryButtonLabel.trim() || "About",
          secondaryButtonHref: cleanHref(config.secondaryButtonHref, "/about"),
          desktopImageUrl:
            config.desktopImageUrl.trim() || "/assets/hero-section.png",
          mobileImageUrl:
            config.mobileImageUrl.trim() ||
            config.desktopImageUrl.trim() ||
            "/assets/hero-section.png",
        },
      });

      await tx.heroSlide.deleteMany();
      for (let i = 0; i < slides.length; i++) {
        const slide = slides[i];
        await tx.heroSlide.create({
          data: {
            sortOrder: i,
            eyebrow: slide.eyebrow.trim(),
            heading: slide.heading.trim() || "Untitled slide",
            shortDescription: slide.shortDescription.trim(),
            description: slide.description.trim(),
            primaryButtonLabel: slide.primaryButtonLabel.trim() || "Explore",
            primaryButtonHref: cleanHref(slide.primaryButtonHref, "#projects"),
            secondaryButtonLabel: slide.secondaryButtonLabel.trim() || "About",
            secondaryButtonHref: cleanHref(slide.secondaryButtonHref, "/about"),
            desktopImageUrl:
              slide.desktopImageUrl.trim() || "/assets/hero-section.png",
            mobileImageUrl:
              slide.mobileImageUrl.trim() ||
              slide.desktopImageUrl.trim() ||
              "/assets/hero-section.png",
          },
        });
      }
    });

    updateTag("site-content");
    revalidatePath("/");
    revalidatePath("/admin");
    return { success: true };
  } catch (error) {
    console.error("Failed to save hero section:", error);
    return {
      success: false,
      error:
        "Could not save the hero section. Run `npx prisma db push` if the new tables are missing.",
    };
  }
}

export async function saveTechnologiesAction(
  icons: TechnologyIconData[]
): Promise<AdminActionResult> {
  try {
    await requireAdminSession();
    if (icons.length === 0) {
      return { success: false, error: "Add at least one technology icon." };
    }

    await prisma.$transaction(async (tx) => {
      await tx.technologyIcon.deleteMany();
      for (let i = 0; i < icons.length; i++) {
        const icon = icons[i];
        const source = icon.source === "svg" ? "svg" : "simpleicons";
        const svgMarkup =
          source === "svg" ? sanitizeSvg(icon.svgMarkup) ?? "" : "";
        if (source === "svg" && !svgMarkup) {
          throw new Error("Invalid SVG");
        }
        if (source === "simpleicons" && !icon.slug.trim()) {
          throw new Error("Missing icon slug");
        }
        await tx.technologyIcon.create({
          data: {
            sortOrder: i,
            name: icon.name.trim() || icon.slug.trim() || "Icon",
            source,
            slug: source === "simpleicons" ? icon.slug.trim() : "",
            svgMarkup,
          },
        });
      }
    });

    updateTag("site-content");
    revalidatePath("/");
    revalidatePath("/admin");
    return { success: true };
  } catch (error) {
    console.error("Failed to save technology icons:", error);
    if (error instanceof Error && error.message === "Invalid SVG") {
      return {
        success: false,
        error:
          "One uploaded SVG could not be saved. Upload a plain SVG file without scripts.",
      };
    }
    if (error instanceof Error && error.message === "Missing icon slug") {
      return {
        success: false,
        error: "One Simple Icon is missing its slug. Search and add the icon again.",
      };
    }
    const prismaCode =
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      typeof error.code === "string"
        ? error.code
        : undefined;
    if (prismaCode === "P2021" || prismaCode === "P2010") {
      return {
        success: false,
        error:
          "The TechnologyIcon table is missing. Stop `npm run dev`, run `npx prisma db push`, then start the server again.",
      };
    }
    return {
      success: false,
      error:
        "Could not save technology icons. Stop `npm run dev`, run `npx prisma generate`, then restart the server.",
    };
  }
}

export async function saveAboutPageAction(
  input: AboutPageData
): Promise<AdminActionResult> {
  try {
    await requireAdminSession();

    if (!input.heading.trim()) {
      return { success: false, error: "About page heading is required." };
    }

    const data = serializeAboutPageForDb({
      ...input,
      primaryCtaHref: cleanHref(input.primaryCtaHref, "/#contact"),
      secondaryCtaHref: cleanHref(input.secondaryCtaHref, "/services"),
      ctaHref: cleanHref(input.ctaHref, "/#contact"),
    });

    await prisma.aboutPage.upsert({
      where: { id: "default" },
      create: { id: "default", ...data },
      update: data,
    });

    updateTag("about");
    revalidatePath("/");
    revalidatePath("/about");
    revalidatePath("/admin");
    revalidatePath("/admin/about");
    return { success: true };
  } catch (error) {
    console.error("Failed to save about page:", error);
    const prismaCode =
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      typeof error.code === "string"
        ? error.code
        : undefined;
    if (prismaCode === "P2021" || prismaCode === "P2010") {
      return {
        success: false,
        error:
          "The AboutPage table is missing. Stop `npm run dev`, run `npx prisma db push`, then start the server again.",
      };
    }
    return {
      success: false,
      error:
        "Could not save the about page. Stop `npm run dev`, run `npx prisma generate`, then restart.",
    };
  }
}
