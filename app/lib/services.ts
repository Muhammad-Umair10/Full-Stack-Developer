import { cacheLife, cacheTag } from "next/cache";
import { isDatabaseConfigured, prisma } from "./prisma";
import {
  DEFAULT_SERVICES_CONFIG,
  DEFAULT_SERVICE_SLIDES,
  type ServiceSlideData,
  type ServicesSectionConfigData,
} from "./servicesDefaults";

function parseTags(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return raw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }
}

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
        ? slideRows.map((row) => ({
            id: row.id,
            sortOrder: row.sortOrder,
            iconName: row.iconName,
            tags: parseTags(row.tags),
            title: row.title,
            description: row.description,
            ctaUrl: row.ctaUrl,
            imageUrl: row.imageUrl,
          }))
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
