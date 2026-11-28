"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Clock,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Mail,
  MessageSquareQuote,
  Plus,
  Star,
  Trash2,
  ExternalLink,
  Eye,
  EyeOff,
  Terminal,
  Database,
  AlertTriangle,
  Loader2,
} from "lucide-react";
import {
  addProjectAction,
  deleteInquiryAction,
  deleteProjectAction,
  deleteReviewAction,
  seedSampleDataAction,
  toggleInquiryReadAction,
  toggleReviewApprovalAction,
} from "../actions/adminActions";

export interface AdminReview {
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

export interface AdminProject {
  id: string;
  title: string;
  category: string;
  description?: string;
  metrics: string;
  tech: string[];
  liveUrl: string;
  featured: boolean;
}

export interface AdminInquiry {
  id: string;
  name: string;
  email: string;
  budget: string;
  message: string;
  read: boolean;
  createdAt: string;
}

interface Props {
  initialReviews: AdminReview[];
  initialProjects: AdminProject[];
  initialInquiries: AdminInquiry[];
  dbConnected: boolean;
  dbError?: string;
  logoutAction: () => Promise<void>;
}

export default function AdminDashboardClient({
  initialReviews,
  initialProjects,
  initialInquiries,
  dbConnected,
  dbError,
  logoutAction,
}: Props) {
  const [activeTab, setActiveTab] = useState<
    "reviews" | "projects" | "inquiries"
  >("reviews");
  const [reviews, setReviews] = useState<AdminReview[]>(initialReviews);
  const [projects, setProjects] = useState<AdminProject[]>(initialProjects);
  const [inquiries, setInquiries] = useState<AdminInquiry[]>(initialInquiries);
  const [reviewFilter, setReviewFilter] = useState<
    "all" | "pending" | "approved"
  >("all");
  const [actionError, setActionError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  // Add Project Form State
  const [showAddProject, setShowAddProject] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState("Full-Stack");
  const [newMetrics, setNewMetrics] = useState("");
  const [newTech, setNewTech] = useState("");
  const [newUrl, setNewUrl] = useState("");

  const toggleApproveReview = (id: string) => {
    const target = reviews.find((r) => r.id === id);
    if (!target) return;

    const nextApproved = !target.approved;
    setActionError(null);
    setReviews((prev) =>
      prev.map((r) => (r.id === id ? { ...r, approved: nextApproved } : r))
    );

    startTransition(async () => {
      const res = await toggleReviewApprovalAction(id, nextApproved);
      if (!res.success) {
        setReviews((prev) =>
          prev.map((r) =>
            r.id === id ? { ...r, approved: target.approved } : r
          )
        );
        setActionError(res.error ?? "Failed to update review.");
      }
    });
  };

  const deleteReview = (id: string) => {
    const previous = reviews;
    setActionError(null);
    setReviews((prev) => prev.filter((r) => r.id !== id));

    startTransition(async () => {
      const res = await deleteReviewAction(id);
      if (!res.success) {
        setReviews(previous);
        setActionError(res.error ?? "Failed to delete review.");
      }
    });
  };

  const handleAddProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const techList = newTech
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    setActionError(null);
    startTransition(async () => {
      const res = await addProjectAction({
        title: newTitle.trim(),
        category: newCategory.trim() || "Full-Stack",
        metrics: newMetrics.trim() || "Production Ready",
        tech: techList,
        liveUrl: newUrl.trim() || "#",
        featured: true,
      });

      if (!res.success || !res.data) {
        setActionError(res.error ?? "Failed to save project.");
        return;
      }

      setProjects((prev) => [res.data!, ...prev]);
      setNewTitle("");
      setNewMetrics("");
      setNewTech("");
      setNewUrl("");
      setShowAddProject(false);
    });
  };

  const deleteProject = (id: string) => {
    const previous = projects;
    setActionError(null);
    setProjects((prev) => prev.filter((p) => p.id !== id));

    startTransition(async () => {
      const res = await deleteProjectAction(id);
      if (!res.success) {
        setProjects(previous);
        setActionError(res.error ?? "Failed to delete project.");
      }
    });
  };

  const toggleInquiryRead = (id: string) => {
    const target = inquiries.find((inq) => inq.id === id);
    if (!target) return;

    const nextRead = !target.read;
    setActionError(null);
    setInquiries((prev) =>
      prev.map((inq) => (inq.id === id ? { ...inq, read: nextRead } : inq))
    );

    startTransition(async () => {
      const res = await toggleInquiryReadAction(id, nextRead);
      if (!res.success) {
        setInquiries((prev) =>
          prev.map((inq) =>
            inq.id === id ? { ...inq, read: target.read } : inq
          )
        );
        setActionError(res.error ?? "Failed to update inquiry.");
      }
    });
  };

  const deleteInquiry = (id: string) => {
    const previous = inquiries;
    setActionError(null);
    setInquiries((prev) => prev.filter((inq) => inq.id !== id));

    startTransition(async () => {
      const res = await deleteInquiryAction(id);
      if (!res.success) {
        setInquiries(previous);
        setActionError(res.error ?? "Failed to delete inquiry.");
      }
    });
  };

  const handleSeedDatabase = () => {
    setActionError(null);
    startTransition(async () => {
      const res = await seedSampleDataAction();
      if (!res.success) {
        setActionError(res.error ?? "Failed to seed database.");
        return;
      }
      window.location.reload();
    });
  };

  const pendingReviewsCount = reviews.filter((r) => !r.approved).length;
  const unreadInquiriesCount = inquiries.filter((i) => !i.read).length;

  const filteredReviews = reviews.filter((r) => {
    if (reviewFilter === "pending") return !r.approved;
    if (reviewFilter === "approved") return r.approved;
    return true;
  });

  const isEmptyDatabase =
    dbConnected &&
    reviews.length === 0 &&
    projects.length === 0 &&
    inquiries.length === 0;

  return (
    <div className="min-h-screen bg-[#030305] text-zinc-100 flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full lg:w-64 bg-[#07070A] border-b lg:border-b-0 lg:border-r border-white/[0.08] p-5 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2.5 font-mono font-bold text-base pb-6 mb-6 border-b border-white/[0.06]">
            <div className="flex items-center gap-2">
              <Terminal className="w-5 h-5 text-blue-400" />
              <span>
                umair<span className="text-blue-400">.admin</span>
              </span>
            </div>
            <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20">
              CMS
            </span>
          </div>

          <nav className="flex lg:flex-col gap-2 overflow-x-auto">
            <button
              onClick={() => setActiveTab("reviews")}
              className={`flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                activeTab === "reviews"
                  ? "bg-white text-black"
                  : "text-zinc-400 hover:text-white hover:bg-white/[0.04]"
              }`}
            >
              <span className="flex items-center gap-2.5">
                <MessageSquareQuote className="w-4 h-4" />
                Reviews
              </span>
              {pendingReviewsCount > 0 && (
                <span
                  className={`text-[11px] font-mono px-2 py-0.5 rounded-full ${
                    activeTab === "reviews"
                      ? "bg-black text-white"
                      : "bg-amber-500/20 text-amber-300"
                  }`}
                >
                  {pendingReviewsCount}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab("projects")}
              className={`flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                activeTab === "projects"
                  ? "bg-white text-black"
                  : "text-zinc-400 hover:text-white hover:bg-white/[0.04]"
              }`}
            >
              <span className="flex items-center gap-2.5">
                <FolderKanban className="w-4 h-4" />
                Projects
              </span>
              <span className="text-xs font-mono opacity-70">
                {projects.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab("inquiries")}
              className={`flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                activeTab === "inquiries"
                  ? "bg-white text-black"
                  : "text-zinc-400 hover:text-white hover:bg-white/[0.04]"
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Mail className="w-4 h-4" />
                Inquiries
              </span>
              {unreadInquiriesCount > 0 && (
                <span
                  className={`text-[11px] font-mono px-2 py-0.5 rounded-full ${
                    activeTab === "inquiries"
                      ? "bg-black text-white"
                      : "bg-blue-500/20 text-blue-300"
                  }`}
                >
                  {unreadInquiriesCount}
                </span>
              )}
            </button>
          </nav>
        </div>

        <div className="pt-4 lg:pt-6 mt-4 lg:mt-0 border-t border-white/[0.06] flex lg:block items-center justify-between gap-4">
          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-xs text-zinc-400 hover:text-white lg:mb-4 px-2"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            View Live Portfolio
          </Link>

          <form action={logoutAction}>
            <button
              type="submit"
              className="lg:w-full flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium text-red-400 hover:bg-red-500/10 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </form>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 sm:p-10 max-w-6xl">
        {/* Database Status / Error Banners */}
        {!dbConnected && (
          <div className="mb-6 rounded-2xl bg-amber-500/10 border border-amber-500/25 p-4 flex items-start gap-3 text-xs text-amber-200">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-medium text-amber-300">
                PostgreSQL database is not connected yet
              </p>
              <p className="text-amber-200/80">
                {dbError ||
                  "Create your PostgreSQL database in pgAdmin 4, set DATABASE_URL in .env, and run `npx prisma db push`."}
              </p>
            </div>
          </div>
        )}

        {isEmptyDatabase && (
          <div className="mb-6 rounded-2xl bg-blue-500/10 border border-blue-500/25 p-4 flex flex-wrap items-center justify-between gap-4 text-xs text-blue-200">
            <div className="flex items-center gap-3">
              <Database className="w-4 h-4 text-blue-400 shrink-0" />
              <span>
                Your PostgreSQL tables are ready and currently empty. Seed starter
                reviews, projects, and a sample inquiry?
              </span>
            </div>
            <button
              type="button"
              disabled={isPending}
              onClick={handleSeedDatabase}
              className="inline-flex items-center gap-1.5 rounded-full bg-blue-500 hover:bg-blue-400 disabled:opacity-60 text-white font-medium px-4 py-1.5 transition-colors"
            >
              {isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              Seed Starter Data
            </button>
          </div>
        )}

        {actionError && (
          <div
            role="alert"
            className="mb-6 rounded-2xl bg-red-500/10 border border-red-500/25 px-4 py-3 text-xs text-red-300"
          >
            {actionError}
          </div>
        )}

        {/* Top KPI Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
          <div className="rounded-2xl bg-[#09090D] border border-white/[0.08] p-5">
            <div className="flex items-center justify-between text-zinc-400 text-xs mb-2">
              <span>Published Reviews</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-2xl font-bold text-white">
              {reviews.filter((r) => r.approved).length}{" "}
              <span className="text-xs font-normal text-zinc-500">
                / {reviews.length} total
              </span>
            </div>
          </div>

          <div className="rounded-2xl bg-[#09090D] border border-white/[0.08] p-5">
            <div className="flex items-center justify-between text-zinc-400 text-xs mb-2">
              <span>Pending Moderation</span>
              <Clock className="w-4 h-4 text-amber-400" />
            </div>
            <div className="text-2xl font-bold text-white">
              {pendingReviewsCount}
            </div>
          </div>

          <div className="rounded-2xl bg-[#09090D] border border-white/[0.08] p-5">
            <div className="flex items-center justify-between text-zinc-400 text-xs mb-2">
              <span>Active Portfolio Projects</span>
              <LayoutDashboard className="w-4 h-4 text-blue-400" />
            </div>
            <div className="text-2xl font-bold text-white">
              {projects.length}
            </div>
          </div>
        </div>

        {/* TAB 1: REVIEWS MODERATION */}
        {activeTab === "reviews" && (
          <section>
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div>
                <h1 className="text-2xl font-semibold text-white">
                  Client Reviews
                </h1>
                <p className="text-xs text-zinc-400">
                  Approve incoming submissions before they appear on your live
                  site.
                </p>
              </div>

              <div className="flex items-center gap-1.5 bg-[#09090D] border border-white/[0.08] p-1 rounded-xl">
                {(["all", "pending", "approved"] as const).map((status) => (
                  <button
                    key={status}
                    onClick={() => setReviewFilter(status)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors ${
                      reviewFilter === status
                        ? "bg-white text-black"
                        : "text-zinc-400 hover:text-white"
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>

            {filteredReviews.length === 0 ? (
              <div className="rounded-2xl bg-[#09090D] border border-white/[0.08] p-8 text-center text-xs text-zinc-500">
                No reviews match this filter.
              </div>
            ) : (
              <div className="space-y-4">
                {filteredReviews.map((review) => (
                  <div
                    key={review.id}
                    className="rounded-2xl bg-[#09090D] border border-white/[0.08] p-5 flex flex-col md:flex-row md:items-center justify-between gap-6"
                  >
                    <div className="space-y-2 max-w-2xl">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span
                          className={`text-[11px] font-medium px-2.5 py-0.5 rounded-full border ${
                            review.approved
                              ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                              : "bg-amber-500/10 text-amber-300 border-amber-500/20"
                          }`}
                        >
                          {review.approved ? "Live on Site" : "Pending Approval"}
                        </span>

                        <span className="text-xs text-zinc-400 bg-white/[0.04] px-2.5 py-0.5 rounded-full">
                          {review.projectType}
                        </span>

                        <div className="flex items-center gap-0.5 text-amber-400">
                          {[...Array(review.rating)].map((_, i) => (
                            <Star
                              key={i}
                              className="w-3.5 h-3.5 fill-amber-400"
                            />
                          ))}
                        </div>
                      </div>

                      <p className="text-sm text-zinc-200 leading-relaxed">
                        &ldquo;{review.quote}&rdquo;
                      </p>

                      <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-500">
                        <span className="text-zinc-300 font-medium">
                          {review.clientName}
                        </span>
                        <span>•</span>
                        <span>
                          {review.role}, {review.company}
                        </span>
                        {review.metricBadge && (
                          <>
                            <span>•</span>
                            <span className="font-mono text-blue-400">
                              {review.metricBadge}
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => toggleApproveReview(review.id)}
                        className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium transition-colors disabled:opacity-60 ${
                          review.approved
                            ? "bg-zinc-900 text-zinc-300 border border-white/[0.08] hover:border-white/25"
                            : "bg-emerald-500 text-black hover:bg-emerald-400"
                        }`}
                      >
                        {review.approved ? (
                          <>
                            <EyeOff className="w-3.5 h-3.5" />
                            Hide
                          </>
                        ) : (
                          <>
                            <Eye className="w-3.5 h-3.5" />
                            Approve
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => deleteReview(review.id)}
                        aria-label="Delete review"
                        className="p-2 rounded-xl bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 disabled:opacity-60 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* TAB 2: PROJECTS MANAGER */}
        {activeTab === "projects" && (
          <section>
            <div className="flex items-center justify-between gap-4 mb-6">
              <div>
                <h1 className="text-2xl font-semibold text-white">
                  Projects Showcase
                </h1>
                <p className="text-xs text-zinc-400">
                  Manage featured case studies and live links.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowAddProject(!showAddProject)}
                className="inline-flex items-center gap-2 rounded-full bg-white text-black hover:bg-zinc-200 text-xs font-medium px-4 py-2.5 transition-colors"
              >
                <Plus className="w-4 h-4" />
                Add Project
              </button>
            </div>

            {showAddProject && (
              <form
                onSubmit={handleAddProject}
                className="mb-6 rounded-2xl bg-[#09090D] border border-blue-500/30 p-6 grid grid-cols-1 sm:grid-cols-2 gap-4"
              >
                <input
                  type="text"
                  required
                  placeholder="Project Title (e.g. MiOps ERP)"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="rounded-xl bg-[#050508] border border-white/[0.08] px-3.5 py-2.5 text-sm text-white"
                />
                <input
                  type="text"
                  placeholder="Category (e.g. Enterprise / ERP)"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="rounded-xl bg-[#050508] border border-white/[0.08] px-3.5 py-2.5 text-sm text-white"
                />
                <input
                  type="text"
                  placeholder="Key Metric (e.g. 99/100 Lighthouse)"
                  value={newMetrics}
                  onChange={(e) => setNewMetrics(e.target.value)}
                  className="rounded-xl bg-[#050508] border border-white/[0.08] px-3.5 py-2.5 text-sm text-white"
                />
                <input
                  type="text"
                  placeholder="Tech Stack (comma separated: Next.js, Prisma)"
                  value={newTech}
                  onChange={(e) => setNewTech(e.target.value)}
                  className="rounded-xl bg-[#050508] border border-white/[0.08] px-3.5 py-2.5 text-sm text-white"
                />
                <input
                  type="url"
                  placeholder="Live URL (https://...)"
                  value={newUrl}
                  onChange={(e) => setNewUrl(e.target.value)}
                  className="sm:col-span-2 rounded-xl bg-[#050508] border border-white/[0.08] px-3.5 py-2.5 text-sm text-white"
                />
                <div className="sm:col-span-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddProject(false)}
                    className="px-4 py-2 rounded-xl text-xs text-zinc-400 hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isPending}
                    className="px-5 py-2 rounded-xl bg-blue-500 hover:bg-blue-400 disabled:opacity-60 text-white text-xs font-medium"
                  >
                    Save Project
                  </button>
                </div>
              </form>
            )}

            {projects.length === 0 ? (
              <div className="rounded-2xl bg-[#09090D] border border-white/[0.08] p-8 text-center text-xs text-zinc-500">
                No projects saved yet. Click &ldquo;Add Project&rdquo; to create
                one.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {projects.map((proj) => (
                  <div
                    key={proj.id}
                    className="rounded-2xl bg-[#09090D] border border-white/[0.08] p-5 flex items-start justify-between gap-4"
                  >
                    <div>
                      <span className="text-[11px] font-mono text-blue-400">
                        {proj.category}
                      </span>
                      <h3 className="text-base font-semibold text-white mt-0.5">
                        {proj.title}
                      </h3>
                      <p className="text-xs text-zinc-400 mt-1 mb-3">
                        {proj.metrics}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {proj.tech.map((t) => (
                          <span
                            key={t}
                            className="text-[11px] bg-white/[0.04] border border-white/[0.06] text-zinc-300 px-2 py-0.5 rounded"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => deleteProject(proj.id)}
                      aria-label="Delete project"
                      className="p-2 rounded-xl bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 disabled:opacity-60"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* TAB 3: CONTACT INQUIRIES */}
        {activeTab === "inquiries" && (
          <section className="space-y-4">
            <div className="mb-6">
              <h1 className="text-2xl font-semibold text-white">
                Client Inquiries
              </h1>
              <p className="text-xs text-zinc-400">
                Messages submitted through your portfolio contact CTA.
              </p>
            </div>

            {inquiries.length === 0 ? (
              <div className="rounded-2xl bg-[#09090D] border border-white/[0.08] p-8 text-center text-xs text-zinc-500">
                No inquiries yet.
              </div>
            ) : (
              inquiries.map((inq) => (
                <div
                  key={inq.id}
                  className={`rounded-2xl bg-[#09090D] border p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                    inq.read ? "border-white/[0.06]" : "border-blue-500/30"
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      {!inq.read && (
                        <span className="w-2 h-2 rounded-full bg-blue-400" />
                      )}
                      <h3 className="text-sm font-semibold text-white">
                        {inq.name}
                      </h3>
                      <span className="text-xs text-zinc-500">
                        ({inq.email})
                      </span>
                      {inq.budget && (
                        <span className="text-[11px] font-mono bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded">
                          {inq.budget}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-zinc-300">{inq.message}</p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => toggleInquiryRead(inq.id)}
                      className="px-3.5 py-2 rounded-xl text-xs font-medium bg-white/[0.04] border border-white/[0.08] text-zinc-300 hover:text-white disabled:opacity-60"
                    >
                      {inq.read ? "Mark Unread" : "Mark Read"}
                    </button>
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => deleteInquiry(inq.id)}
                      aria-label="Delete inquiry"
                      className="p-2 rounded-xl bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 disabled:opacity-60"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </section>
        )}
      </main>
    </div>
  );
}
