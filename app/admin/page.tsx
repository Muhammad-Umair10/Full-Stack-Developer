import { Suspense } from "react";
import { redirect } from "next/navigation";
import AdminDashboardClient, {
  type AdminInquiry,
  type AdminProject,
  type AdminReview,
} from "../components/AdminDashboardClient";
import type { SerializedAdminUser } from "../actions/adminActions";
import { logoutAdminAction } from "../actions/authActions";
import { getAdminSession } from "../lib/adminAuth";
import { isDatabaseConfigured, prisma } from "../lib/prisma";
import {
  DEFAULT_SERVICES_CONFIG,
  DEFAULT_SERVICE_SLIDES,
  type ServiceSlideData,
  type ServicesSectionConfigData,
} from "../lib/servicesDefaults";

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

async function AdminDashboardLoader() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  let initialReviews: AdminReview[] = [];
  let initialProjects: AdminProject[] = [];
  let initialInquiries: AdminInquiry[] = [];
  let initialAdminUsers: SerializedAdminUser[] = [];
  let initialServicesConfig: ServicesSectionConfigData = DEFAULT_SERVICES_CONFIG;
  let initialServiceSlides: ServiceSlideData[] = DEFAULT_SERVICE_SLIDES;
  let dbConnected = false;
  let dbError: string | undefined;

  if (!isDatabaseConfigured()) {
    dbError =
      "Set a valid PostgreSQL DATABASE_URL in .env and run `npx prisma db push`.";
  } else {
    try {
      const [reviews, projects, inquiries, adminUsers, servicesCfg, slideRows] =
        await Promise.all([
          prisma.review.findMany({ orderBy: { createdAt: "desc" } }),
          prisma.project.findMany({ orderBy: { createdAt: "desc" } }),
          prisma.inquiry.findMany({ orderBy: { createdAt: "desc" } }),
          prisma.adminUser.findMany({
            orderBy: { createdAt: "asc" },
            select: { id: true, email: true, name: true, createdAt: true },
          }),
          prisma.servicesSectionConfig.findUnique({ where: { id: "default" } }),
          prisma.serviceSlide.findMany({ orderBy: { sortOrder: "asc" } }),
        ]);

      initialReviews = reviews.map((r) => ({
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

      initialProjects = projects.map((p) => ({
        id: p.id,
        title: p.title,
        category: p.category,
        description: p.description,
        metrics: p.metrics,
        tech: parseStringArray(p.tech),
        liveUrl: p.liveUrl,
        featured: p.featured,
      }));

      initialInquiries = inquiries.map((inq) => ({
        id: inq.id,
        name: inq.name,
        email: inq.email,
        budget: inq.budget ?? "",
        message: inq.message,
        read: inq.read,
        createdAt: inq.createdAt.toISOString().slice(0, 10),
      }));

      initialAdminUsers = adminUsers.map((u) => ({
        id: u.id,
        email: u.email,
        name: u.name,
        createdAt: u.createdAt.toISOString().slice(0, 10),
      }));

      if (servicesCfg) {
        initialServicesConfig = {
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
        initialServiceSlides = slideRows.map((row) => ({
          id: row.id,
          sortOrder: row.sortOrder,
          iconName: row.iconName,
          tags: parseStringArray(row.tags),
          title: row.title,
          description: row.description,
          ctaUrl: row.ctaUrl,
          imageUrl: row.imageUrl,
        }));
      }

      dbConnected = true;
    } catch (error) {
      console.error("Admin dashboard DB load error:", error);
      dbError =
        "Could not query PostgreSQL. Run `npx prisma db push` to sync the updated schema.";
    }
  }

  return (
    <AdminDashboardClient
      currentAdmin={{ userId: session.userId, email: session.email }}
      initialReviews={initialReviews}
      initialProjects={initialProjects}
      initialInquiries={initialInquiries}
      initialAdminUsers={initialAdminUsers}
      initialServicesConfig={initialServicesConfig}
      initialServiceSlides={initialServiceSlides}
      dbConnected={dbConnected}
      dbError={dbError}
      logoutAction={logoutAdminAction}
    />
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#030305] text-zinc-400 flex items-center justify-center text-sm">
          Loading admin dashboard...
        </div>
      }
    >
      <AdminDashboardLoader />
    </Suspense>
  );
}
