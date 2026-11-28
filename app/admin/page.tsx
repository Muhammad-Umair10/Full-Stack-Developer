import { Suspense } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import AdminDashboardClient, {
  type AdminInquiry,
  type AdminProject,
  type AdminReview,
} from "../components/AdminDashboardClient";
import {
  ADMIN_SESSION_COOKIE,
  isAdminAuthenticated,
} from "../lib/adminAuth";
import { isDatabaseConfigured, prisma } from "../lib/prisma";

async function logoutAction() {
  "use server";
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_SESSION_COOKIE);
  redirect("/admin/login");
}

function parseTech(raw: string): string[] {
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
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    redirect("/admin/login");
  }

  let initialReviews: AdminReview[] = [];
  let initialProjects: AdminProject[] = [];
  let initialInquiries: AdminInquiry[] = [];
  let dbConnected = false;
  let dbError: string | undefined;

  if (!isDatabaseConfigured()) {
    dbError =
      "Set a valid PostgreSQL DATABASE_URL in .env, create the database in pgAdmin 4, and run `npx prisma db push`.";
  } else {
    try {
      const [reviews, projects, inquiries] = await Promise.all([
        prisma.review.findMany({ orderBy: { createdAt: "desc" } }),
        prisma.project.findMany({ orderBy: { createdAt: "desc" } }),
        prisma.inquiry.findMany({ orderBy: { createdAt: "desc" } }),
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
        tech: parseTech(p.tech),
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

      dbConnected = true;
    } catch (error) {
      console.error("Admin dashboard DB load error:", error);
      dbError =
        "Could not query PostgreSQL. Ensure the `portfolio_db` database exists in pgAdmin 4 and run `npx prisma db push`.";
    }
  }

  return (
    <AdminDashboardClient
      initialReviews={initialReviews}
      initialProjects={initialProjects}
      initialInquiries={initialInquiries}
      dbConnected={dbConnected}
      dbError={dbError}
      logoutAction={logoutAction}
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
