import type { SerializedAdminUser } from "../actions/adminActions";
import { isDatabaseConfigured, prisma } from "./prisma";
import {
  DEFAULT_ABOUT_PAGE,
  mapAboutPageRow,
  type AboutPageData,
} from "./aboutDefaults";
import {
  DEFAULT_CONTACT_CONFIG,
  mapContactConfigRow,
  type ContactFormConfigData,
} from "./contactDefaults";
import {
  DEFAULT_SERVICES_CONFIG,
  DEFAULT_SERVICE_SLIDES,
  type ServiceSlideData,
  type ServicesSectionConfigData,
} from "./servicesDefaults";
import {
  getAllBlogPostsAdmin,
  getBlogCategories,
} from "./blog";
import type { BlogCategoryData, BlogPostData } from "./blogDefaults";
import { DEFAULT_BLOG_CATEGORIES, DEFAULT_BLOG_POSTS } from "./blogDefaults";
import { getAllPageSeo } from "./seo";
import type { PageSeoData } from "./seoDefaults";
import { DEFAULT_PAGE_SEO } from "./seoDefaults";
import { getHomeContent } from "./siteContent";

export interface AdminReviewRow {
  id: string;
  clientName: string;
  role: string;
  company: string;
  projectType: string;
  rating: number;
  quote: string;
  metricBadge: string;
  approved: boolean;
  createdAt: string;
}

export interface AdminProjectRow {
  id: string;
  title: string;
  category: string;
  description?: string;
  metrics: string;
  badge: string;
  imageUrl: string;
  tech: string[];
  liveUrl: string;
  featured: boolean;
  sortOrder: number;
}

export interface AdminInquiryRow {
  id: string;
  name: string;
  email: string;
  budget: string;
  service: string;
  message: string;
  fields: Record<string, string>;
  read: boolean;
  createdAt: string;
}

export interface AdminNavCounts {
  services: number;
  projects: number;
  inquiries: number;
  pendingReviews: number;
  adminUsers: number;
}

function parseStringArray(raw: string): string[] {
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

export async function getAdminNavCounts(): Promise<AdminNavCounts> {
  if (!isDatabaseConfigured()) {
    return {
      services: DEFAULT_SERVICE_SLIDES.length,
      projects: 0,
      inquiries: 0,
      pendingReviews: 0,
      adminUsers: 0,
    };
  }

  try {
    const [services, projects, inquiries, pendingReviews, adminUsers] =
      await Promise.all([
        prisma.serviceSlide.count(),
        prisma.project.count(),
        prisma.inquiry.count({ where: { read: false } }),
        prisma.review.count({ where: { approved: false } }),
        prisma.adminUser.count(),
      ]);

    return {
      services: services || DEFAULT_SERVICE_SLIDES.length,
      projects,
      inquiries,
      pendingReviews,
      adminUsers,
    };
  } catch {
    return {
      services: DEFAULT_SERVICE_SLIDES.length,
      projects: 0,
      inquiries: 0,
      pendingReviews: 0,
      adminUsers: 0,
    };
  }
}

export async function getAdminWorkspaceData() {
  let reviews: AdminReviewRow[] = [];
  let projects: AdminProjectRow[] = [];
  let inquiries: AdminInquiryRow[] = [];
  let adminUsers: SerializedAdminUser[] = [];
  let servicesConfig: ServicesSectionConfigData = DEFAULT_SERVICES_CONFIG;
  let serviceSlides: ServiceSlideData[] = DEFAULT_SERVICE_SLIDES;
  let aboutPage: AboutPageData = DEFAULT_ABOUT_PAGE;
  let contactConfig: ContactFormConfigData = DEFAULT_CONTACT_CONFIG;
  let pageSeo: PageSeoData[] = DEFAULT_PAGE_SEO;
  let blogPosts: BlogPostData[] = DEFAULT_BLOG_POSTS;
  let blogCategories: BlogCategoryData[] = DEFAULT_BLOG_CATEGORIES;
  const homeContent = await getHomeContent();
  let dbConnected = false;
  let dbError: string | undefined;

  if (!isDatabaseConfigured()) {
    dbError =
      "Set a valid PostgreSQL DATABASE_URL in .env and run `npx prisma db push`.";
    return {
      reviews,
      projects,
      inquiries,
      adminUsers,
      servicesConfig,
      serviceSlides,
      aboutPage,
      contactConfig,
      pageSeo,
      blogPosts,
      blogCategories,
      homeContent,
      dbConnected,
      dbError,
    };
  }

  try {
    const [
      reviewRows,
      projectRows,
      inquiryRows,
      adminUserRows,
      servicesCfg,
      slideRows,
      aboutRow,
      contactRow,
    ] = await Promise.all([
        prisma.review.findMany({ orderBy: { createdAt: "desc" } }),
        prisma.project.findMany({
          orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
        }),
        prisma.inquiry.findMany({ orderBy: { createdAt: "desc" } }),
        prisma.adminUser.findMany({
          orderBy: { createdAt: "asc" },
          select: { id: true, email: true, name: true, createdAt: true },
        }),
        prisma.servicesSectionConfig.findUnique({ where: { id: "default" } }),
        prisma.serviceSlide.findMany({ orderBy: { sortOrder: "asc" } }),
        prisma.aboutPage.findUnique({ where: { id: "default" } }),
        prisma.contactFormConfig.findUnique({ where: { id: "default" } }),
      ]);

    reviews = reviewRows.map((r) => ({
      id: r.id,
      clientName: r.clientName,
      role: r.role,
      company: r.company,
      projectType: r.projectType,
      rating: r.rating,
      quote: r.quote,
      metricBadge: r.metricBadge ?? "",
      approved: r.approved,
      createdAt: r.createdAt.toISOString().slice(0, 10),
    }));

    projects = projectRows.map((p) => ({
      id: p.id,
      title: p.title,
      category: p.category,
      description: p.description,
      metrics: p.metrics,
      badge: p.badge || p.metrics || "Client Work",
      imageUrl: p.imageUrl || "",
      tech: parseStringArray(p.tech),
      liveUrl: p.liveUrl,
      featured: p.featured,
      sortOrder: p.sortOrder,
    }));

    inquiries = inquiryRows.map((inq) => {
      let fields: Record<string, string> = {};
      try {
        const parsed = JSON.parse(inq.fieldsJson || "{}");
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
          fields = Object.fromEntries(
            Object.entries(parsed).map(([key, value]) => [key, String(value ?? "")])
          );
        }
      } catch {
        fields = {};
      }
      return {
        id: inq.id,
        name: inq.name,
        email: inq.email,
        budget: inq.budget ?? "",
        service: inq.service ?? "",
        message: inq.message,
        fields,
        read: inq.read,
        createdAt: inq.createdAt.toISOString().slice(0, 10),
      };
    });

    adminUsers = adminUserRows.map((u) => ({
      id: u.id,
      email: u.email,
      name: u.name,
      createdAt: u.createdAt.toISOString().slice(0, 10),
    }));

    if (servicesCfg) {
      servicesConfig = {
        heading: servicesCfg.heading,
        subheading: servicesCfg.subheading,
        headingSize: servicesCfg.headingSize,
        subheadingSize: servicesCfg.subheadingSize,
        defaultImageBlur: servicesCfg.defaultImageBlur,
        hoverImageBlur: servicesCfg.hoverImageBlur,
        defaultOverlayOpacity: servicesCfg.defaultOverlayOpacity,
        hoverOverlayOpacity: servicesCfg.hoverOverlayOpacity,
        cardRadius: servicesCfg.cardRadius,
        cardHeight: servicesCfg.cardHeight,
        tagFontSize: servicesCfg.tagFontSize,
        titleFontSize: servicesCfg.titleFontSize,
        descriptionFontSize: servicesCfg.descriptionFontSize,
        wideTagTracking: servicesCfg.wideTagTracking,
        badgeBlur: servicesCfg.badgeBlur,
        badgeSize: servicesCfg.badgeSize,
      };
    }

    if (slideRows.length > 0) {
      const { mapServiceSlideRow } = await import("./serviceSerialize");
      serviceSlides = slideRows.map((row) => mapServiceSlideRow(row));
    }

    if (aboutRow) {
      aboutPage = mapAboutPageRow(aboutRow);
    }

    if (contactRow) {
      contactConfig = mapContactConfigRow(contactRow);
    }

    pageSeo = await getAllPageSeo();
    const [posts, categories] = await Promise.all([
      getAllBlogPostsAdmin(),
      getBlogCategories(),
    ]);
    blogPosts = posts;
    blogCategories = categories;
    dbConnected = true;
  } catch (error) {
    console.error("Admin workspace DB load error:", error);
    dbError =
      "Could not query PostgreSQL. Run `npx prisma db push` to sync the updated schema.";
  }

  return {
    reviews,
    projects,
    inquiries,
    adminUsers,
    servicesConfig,
    serviceSlides,
    aboutPage,
    contactConfig,
    pageSeo,
    blogPosts,
    blogCategories,
    homeContent,
    dbConnected,
    dbError,
  };
}
