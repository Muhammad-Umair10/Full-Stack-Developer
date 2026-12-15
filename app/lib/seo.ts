import type { Metadata } from "next";
import { cacheLife, cacheTag } from "next/cache";
import { isDatabaseConfigured, prisma } from "./prisma";
import {
  DEFAULT_PAGE_SEO,
  mapPageSeoRow,
  type PageSeoData,
} from "./seoDefaults";

function absoluteUrl(pathOrUrl: string, siteOrigin?: string): string | undefined {
  const value = pathOrUrl.trim();
  if (!value) return undefined;
  if (/^https?:\/\//i.test(value)) return value;
  if (!siteOrigin) return value;
  return `${siteOrigin.replace(/\/$/, "")}${value.startsWith("/") ? value : `/${value}`}`;
}

async function serviceSeoDefaults(): Promise<PageSeoData[]> {
  if (!isDatabaseConfigured()) return [];
  try {
    const slides = await prisma.serviceSlide.findMany({
      orderBy: { sortOrder: "asc" },
      select: {
        title: true,
        slug: true,
        description: true,
        pageSummary: true,
        imageUrl: true,
      },
    });
    return slides
      .filter((slide) => slide.slug.trim())
      .map((slide) => ({
        id: `service:${slide.slug}`,
        label: `Service · ${slide.title}`,
        path: `/services/${slide.slug}`,
        metaTitle: `${slide.title} | Muhammad Umair`.slice(0, 60),
        metaDescription: (slide.pageSummary || slide.description || "").slice(
          0,
          160
        ),
        keywords: slide.title,
        twitterImageUrl: slide.imageUrl || "/assets/hero-section.png",
      }));
  } catch {
    return [];
  }
}

export async function getAllPageSeo(): Promise<PageSeoData[]> {
  "use cache";
  cacheTag("seo");
  cacheLife("hours");

  const serviceDefaults = await serviceSeoDefaults();
  const baseDefaults = [...DEFAULT_PAGE_SEO, ...serviceDefaults];

  if (!isDatabaseConfigured()) {
    return baseDefaults;
  }

  try {
    const rows = await prisma.pageSeo.findMany({ orderBy: { label: "asc" } });
    if (rows.length === 0) return baseDefaults;

    const byId = new Map(rows.map((row) => [row.id, mapPageSeoRow(row)]));
    const merged = baseDefaults.map(
      (defaults) => byId.get(defaults.id) ?? defaults
    );

    for (const row of rows) {
      if (!merged.some((item) => item.id === row.id)) {
        merged.push(mapPageSeoRow(row));
      }
    }
    return merged;
  } catch (error) {
    console.warn("PostgreSQL page SEO query failed:", error);
    return baseDefaults;
  }
}

export async function getPageSeo(pageId: string): Promise<PageSeoData> {
  const all = await getAllPageSeo();
  return (
    all.find((page) => page.id === pageId) ??
    DEFAULT_PAGE_SEO.find((page) => page.id === pageId) ??
    DEFAULT_PAGE_SEO[0]
  );
}

export function buildPageMetadata(
  seo: PageSeoData,
  options?: { siteName?: string; siteOrigin?: string }
): Metadata {
  const title = seo.metaTitle || options?.siteName || "Portfolio";
  const description = seo.metaDescription || undefined;
  const keywords = seo.keywords
    ? seo.keywords
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean)
    : undefined;
  const image = absoluteUrl(seo.twitterImageUrl, options?.siteOrigin);

  return {
    title,
    description,
    keywords,
    openGraph: {
      title,
      description,
      url: seo.path,
      images: image ? [{ url: image }] : undefined,
      type: "website",
    },
    twitter: {
      card: image ? "summary_large_image" : "summary",
      title,
      description,
      images: image ? [image] : undefined,
    },
  };
}
