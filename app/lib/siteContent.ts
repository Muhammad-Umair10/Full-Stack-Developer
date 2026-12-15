import { cacheLife, cacheTag } from "next/cache";
import { isDatabaseConfigured, prisma } from "./prisma";
import {
  DEFAULT_HERO,
  DEFAULT_HERO_SLIDES,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_TECHNOLOGIES,
  type HeroMode,
  type HeroSectionData,
  type HeroSlideData,
  type LogoMode,
  type SiteSettingsData,
  type TechnologyIconData,
  type TechnologySource,
} from "./siteContentDefaults";

export interface HomeContent {
  site: SiteSettingsData;
  hero: HeroSectionData;
  heroSlides: HeroSlideData[];
  technologies: TechnologyIconData[];
}

function asLogoMode(value: string): LogoMode {
  return value === "image" ? "image" : "text";
}

function asHeroMode(value: string): HeroMode {
  return value === "slider" ? "slider" : "single";
}

function asTechnologySource(value: string): TechnologySource {
  return value === "svg" ? "svg" : "simpleicons";
}

export async function getHomeContent(): Promise<HomeContent> {
  "use cache";
  cacheTag("site-content");
  cacheLife("hours");

  if (!isDatabaseConfigured()) {
    return {
      site: DEFAULT_SITE_SETTINGS,
      hero: DEFAULT_HERO,
      heroSlides: DEFAULT_HERO_SLIDES,
      technologies: DEFAULT_TECHNOLOGIES,
    };
  }

  try {
    const [siteRow, heroRow, slideRows, iconRows] = await Promise.all([
      prisma.siteSettings.findUnique({ where: { id: "default" } }),
      prisma.heroSectionConfig.findUnique({ where: { id: "default" } }),
      prisma.heroSlide.findMany({ orderBy: { sortOrder: "asc" } }),
      prisma.technologyIcon.findMany({ orderBy: { sortOrder: "asc" } }),
    ]);

    const site: SiteSettingsData = siteRow
      ? {
          logoMode: asLogoMode(siteRow.logoMode),
          logoImageUrl: siteRow.logoImageUrl,
          faviconUrl: siteRow.faviconUrl ?? "",
          mainHeading: siteRow.mainHeading,
          primaryHeading: siteRow.primaryHeading,
          authorName: siteRow.authorName || DEFAULT_SITE_SETTINGS.authorName,
          authorImageUrl: siteRow.authorImageUrl || "",
        }
      : DEFAULT_SITE_SETTINGS;

    const hero: HeroSectionData = heroRow
      ? {
          mode: asHeroMode(heroRow.mode),
          eyebrow: heroRow.eyebrow,
          heading: heroRow.heading,
          shortDescription: heroRow.shortDescription,
          description: heroRow.description,
          primaryButtonLabel: heroRow.primaryButtonLabel,
          primaryButtonHref: heroRow.primaryButtonHref,
          secondaryButtonLabel: heroRow.secondaryButtonLabel,
          secondaryButtonHref: heroRow.secondaryButtonHref,
          desktopImageUrl: heroRow.desktopImageUrl,
          mobileImageUrl: heroRow.mobileImageUrl,
        }
      : DEFAULT_HERO;

    const heroSlides: HeroSlideData[] =
      slideRows.length > 0
        ? slideRows.map((row) => ({
            id: row.id,
            sortOrder: row.sortOrder,
            eyebrow: row.eyebrow,
            heading: row.heading,
            shortDescription: row.shortDescription,
            description: row.description,
            primaryButtonLabel: row.primaryButtonLabel,
            primaryButtonHref: row.primaryButtonHref,
            secondaryButtonLabel: row.secondaryButtonLabel,
            secondaryButtonHref: row.secondaryButtonHref,
            desktopImageUrl: row.desktopImageUrl,
            mobileImageUrl: row.mobileImageUrl,
          }))
        : DEFAULT_HERO_SLIDES;

    const technologies: TechnologyIconData[] =
      iconRows.length > 0
        ? iconRows.map((row) => ({
            id: row.id,
            sortOrder: row.sortOrder,
            name: row.name,
            source: asTechnologySource(row.source),
            slug: row.slug,
            svgMarkup: row.svgMarkup,
          }))
        : DEFAULT_TECHNOLOGIES;

    return { site, hero, heroSlides, technologies };
  } catch (error) {
    console.error("Failed to load site content:", error);
    return {
      site: DEFAULT_SITE_SETTINGS,
      hero: DEFAULT_HERO,
      heroSlides: DEFAULT_HERO_SLIDES,
      technologies: DEFAULT_TECHNOLOGIES,
    };
  }
}
