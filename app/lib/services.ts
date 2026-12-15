import { cacheLife, cacheTag } from "next/cache";
import { isDatabaseConfigured, prisma } from "./prisma";
import {
  DEFAULT_SERVICES_CONFIG,
  DEFAULT_SERVICE_SLIDES,
  type ServiceSlideData,
  type ServicesSectionConfigData,
} from "./servicesDefaults";
import { mapServiceSlideRow } from "./serviceSerialize";

/**
 * Loads the Services section settings and slides from PostgreSQL,
 * falling back to the built-in defaults if not yet configured or saved.
 */
export async function getServicesData(): Promise<{
  config: ServicesSectionConfigData;
  slides: ServiceSlideData[];
}> {
  "use cache";
  cacheTag("services");
  cacheLife("hours");

  if (!isDatabaseConfigured()) {
    return {
      config: DEFAULT_SERVICES_CONFIG,
      slides: DEFAULT_SERVICE_SLIDES,
    };
  }

  try {
    const [configRow, slideRows] = await Promise.all([
      prisma.servicesSectionConfig.findUnique({ where: { id: "default" } }),
      prisma.serviceSlide.findMany({ orderBy: { sortOrder: "asc" } }),
    ]);

    const config: ServicesSectionConfigData = configRow
      ? {
          heading: configRow.heading,
          subheading: configRow.subheading,
          headingSize: configRow.headingSize,
          subheadingSize: configRow.subheadingSize,
          defaultImageBlur: configRow.defaultImageBlur,
          hoverImageBlur: configRow.hoverImageBlur,
          defaultOverlayOpacity: configRow.defaultOverlayOpacity,
          hoverOverlayOpacity: configRow.hoverOverlayOpacity,
          cardRadius: configRow.cardRadius,
          cardHeight: configRow.cardHeight,
          tagFontSize: configRow.tagFontSize,
          titleFontSize: configRow.titleFontSize,
          descriptionFontSize: configRow.descriptionFontSize,
          wideTagTracking: configRow.wideTagTracking,
          badgeBlur: configRow.badgeBlur,
          badgeSize: configRow.badgeSize,
        }
      : DEFAULT_SERVICES_CONFIG;

    const slides: ServiceSlideData[] =
      slideRows.length > 0
        ? slideRows.map((row) => mapServiceSlideRow(row))
        : DEFAULT_SERVICE_SLIDES;

    return { config, slides };
  } catch (error) {
    console.warn(
      "PostgreSQL services query failed; using default services:",
      error
    );
    return {
      config: DEFAULT_SERVICES_CONFIG,
      slides: DEFAULT_SERVICE_SLIDES,
    };
  }
}

export async function getServiceBySlug(
  slug: string
): Promise<ServiceSlideData | null> {
  const normalized = slug.trim().toLowerCase();
  if (!normalized) return null;

  const { slides } = await getServicesData();
  return (
    slides.find((slide) => slide.slug.toLowerCase() === normalized) ?? null
  );
}

export async function getAllServiceSlugs(): Promise<string[]> {
  const { slides } = await getServicesData();
  return slides.map((slide) => slide.slug).filter(Boolean);
}
