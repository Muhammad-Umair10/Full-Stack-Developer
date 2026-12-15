export type LogoMode = "text" | "image";
export type HeroMode = "single" | "slider";
export type TechnologySource = "simpleicons" | "svg";

export interface SiteSettingsData {
  logoMode: LogoMode;
  logoImageUrl: string;
  faviconUrl: string;
  mainHeading: string;
  primaryHeading: string;
  authorName: string;
  authorImageUrl: string;
}

export interface HeroCopy {
  eyebrow: string;
  heading: string;
  shortDescription: string;
  description: string;
  primaryButtonLabel: string;
  primaryButtonHref: string;
  secondaryButtonLabel: string;
  secondaryButtonHref: string;
  desktopImageUrl: string;
  mobileImageUrl: string;
}

export interface HeroSectionData extends HeroCopy {
  mode: HeroMode;
}

export interface HeroSlideData extends HeroCopy {
  id: string;
  sortOrder: number;
}

export interface TechnologyIconData {
  id: string;
  sortOrder: number;
  name: string;
  source: TechnologySource;
  slug: string;
  svgMarkup: string;
}

export const DEFAULT_SITE_SETTINGS: SiteSettingsData = {
  logoMode: "text",
  logoImageUrl: "",
  faviconUrl: "",
  mainHeading: "Muhammad Umair",
  primaryHeading: "Full-Stack Developer",
  authorName: "Muhammad Umair",
  authorImageUrl: "",
};

export const DEFAULT_HERO: HeroSectionData = {
  mode: "single",
  eyebrow: "Muhammad Umair · Portfolio",
  heading: "Full-Stack Web Development & Custom Web Applications",
  shortDescription:
    "Building high-performance Next.js interfaces powered by robust Laravel backends, Lunar PHP e-commerce, and Filament admin panels.",
  description:
    "Custom web applications, headless e-commerce, WordPress solutions, RTL localization, and Python automation.",
  primaryButtonLabel: "Explore case studies",
  primaryButtonHref: "#projects",
  secondaryButtonLabel: "About me",
  secondaryButtonHref: "/about",
  desktopImageUrl: "/assets/hero-section.png",
  mobileImageUrl: "/assets/hero-section.png",
};

export const DEFAULT_HERO_SLIDES: HeroSlideData[] = [
  {
    id: "hero-slide-1",
    sortOrder: 0,
    eyebrow: DEFAULT_HERO.eyebrow,
    heading: DEFAULT_HERO.heading,
    shortDescription: DEFAULT_HERO.shortDescription,
    description: DEFAULT_HERO.description,
    primaryButtonLabel: DEFAULT_HERO.primaryButtonLabel,
    primaryButtonHref: DEFAULT_HERO.primaryButtonHref,
    secondaryButtonLabel: DEFAULT_HERO.secondaryButtonLabel,
    secondaryButtonHref: DEFAULT_HERO.secondaryButtonHref,
    desktopImageUrl: DEFAULT_HERO.desktopImageUrl,
    mobileImageUrl: DEFAULT_HERO.mobileImageUrl,
  },
];

export const DEFAULT_TECHNOLOGIES: TechnologyIconData[] = [
  ["Next.js", "nextdotjs"],
  ["React.js", "react"],
  ["Tailwind CSS", "tailwindcss"],
  ["WordPress", "wordpress"],
  ["Elementor", "elementor"],
  ["Laravel", "laravel"],
  ["Lunar PHP", "php"],
  ["Filament", "filament"],
  ["PHP", "php"],
  ["MySQL", "mysql"],
  ["Python", "python"],
  ["Vercel", "vercel"],
].map(([name, slug], index) => ({
  id: `tech-${slug}-${index}`,
  sortOrder: index,
  name,
  source: "simpleicons" as const,
  slug,
  svgMarkup: "",
}));
