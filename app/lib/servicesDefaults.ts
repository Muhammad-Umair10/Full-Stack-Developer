export interface ServicesSectionConfigData {
  heading: string;
  subheading: string;
  headingSize: number;
  subheadingSize: number;
  defaultImageBlur: number;
  hoverImageBlur: number;
  defaultOverlayOpacity: number;
  hoverOverlayOpacity: number;
  cardRadius: number;
  cardHeight: number;
  tagFontSize: number;
  titleFontSize: number;
  descriptionFontSize: number;
  wideTagTracking: boolean;
  badgeBlur: number;
  badgeSize: number;
}

export interface ServiceSlideData {
  id: string;
  sortOrder: number;
  iconName: string;
  tags: string[];
  title: string;
  description: string;
  ctaUrl: string;
  imageUrl: string;
}

export const SERVICE_IMAGE_PRESETS = [
  {
    id: "preset-code",
    label: "Neon IDE & Web Stack",
    url: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: "preset-dashboard",
    label: "Dark Analytics Dashboard",
    url: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: "preset-server",
    label: "Cloud & Database Nodes",
    url: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: "preset-commerce",
    label: "Modern UI Wireframes",
    url: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80",
  },
];

export const DEFAULT_SERVICES_CONFIG: ServicesSectionConfigData = {
  heading: "Digital services for every stage of your project",
  subheading:
    "From full-stack applications and headless e-commerce to WordPress solutions, RTL localization, and Python automation.",
  headingSize: 36,
  subheadingSize: 15,
  defaultImageBlur: 8,
  hoverImageBlur: 12,
  defaultOverlayOpacity: 10,
  hoverOverlayOpacity: 15,
  cardRadius: 24,
  cardHeight: 360,
  tagFontSize: 11,
  titleFontSize: 28,
  descriptionFontSize: 14,
  wideTagTracking: true,
  badgeBlur: 12,
  badgeSize: 44,
};

export const DEFAULT_SERVICE_SLIDES: ServiceSlideData[] = [
  {
    id: "web-dev",
    sortOrder: 0,
    iconName: "MonitorSmartphone",
    tags: ["NEXT.JS", "REACT", "LARAVEL", "MYSQL"],
    title: "Full-Stack Web Applications",
    description:
      "Building scalable, high-performance web applications with Next.js, React, Laravel, and MySQL database architectures.",
    ctaUrl: "#projects",
    imageUrl: "/assets/website.jfif",
  },
  {
    id: "app-dev",
    sortOrder: 1,
    iconName: "Smartphone",
    tags: ["LUNAR PHP", "FILAMENT PHP", "LARAVEL", "WOOCOMMERCE"],
    title: "Headless E-Commerce & Admin Dashboards",
    description:
      "Developing bespoke e-commerce storefronts and custom back-office dashboards using Lunar PHP and Filament PHP.",
    ctaUrl: "#projects",
    imageUrl: "/assets/Ecommerce.jfif",
  },
  {
    id: "systems-dev",
    sortOrder: 2,
    iconName: "Server",
    tags: ["WORDPRESS", "ELEMENTOR PRO", "TAILWIND CSS", "PHP"],
    title: "CMS Development & WordPress Solutions",
    description:
      "Crafting custom themes, template kits, and dynamic web components using WordPress, Elementor Pro, and Tailwind CSS.",
    ctaUrl: "#projects",
    imageUrl: "/assets/wordpress.jfif",
  },
  {
    id: "it-consulting",
    sortOrder: 3,
    iconName: "Lightbulb",
    tags: ["LTR/RTL", "TAILWIND CSS", "WOOCOMMERCE", "TRANSLATION"],
    title: "Bidirectional Theme Localization (LTR ↔ RTL)",
    description:
      "Adapting and converting LTR web layouts into full RTL frameworks (e.g., Persian/Arabic) across Tailwind, WordPress, and WooCommerce.",
    ctaUrl: "#projects",
    imageUrl: "/assets/location.png",
  },
  {
    id: "seo-optimization",
    sortOrder: 4,
    iconName: "BarChart3",
    tags: ["SEO OPTIMIZATION", "GOOGLE ANALYTICS"],
    title: "Search Engine Optimization",
    description:
      "Optimizing websites for search engines and analyzing performance with Google Analytics.",
    ctaUrl: "#projects",
    imageUrl: "/assets/seo.jfif",
  },
];
