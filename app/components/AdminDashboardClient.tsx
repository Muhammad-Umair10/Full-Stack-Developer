"use client";

import { useMemo, useState, useTransition } from "react";
import Image from "next/image";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Copy,
  Database,
  Eye,
  EyeOff,
  FolderKanban,
  Image as ImageIcon,
  KeyRound,
  Layers,
  LayoutDashboard,
  Loader2,
  LogOut,
  Mail,
  MessageSquareQuote,
  Palette,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Star,
  Trash2,
  Type,
  Upload,
  UserPlus,
  X,
} from "lucide-react";
import AboutSettingsPanel from "./admin/AboutSettingsPanel";
import ContactFormSettingsPanel from "./admin/ContactFormSettingsPanel";
import HeroSettingsPanel from "./admin/HeroSettingsPanel";
import BlogAnalyticsCards from "./admin/BlogAnalyticsCards";
import BlogCategoriesPanel from "./admin/BlogCategoriesPanel";
import BlogSettingsPanel from "./admin/BlogSettingsPanel";
import SeoSettingsPanel from "./admin/SeoSettingsPanel";
import SiteSettingsPanel from "./admin/SiteSettingsPanel";
import TechnologySettingsPanel from "./admin/TechnologySettingsPanel";
import UsersSettingsPanel from "./admin/UsersSettingsPanel";
import type { AboutPageData } from "../lib/aboutDefaults";
import type { BlogCategoryData, BlogPostData } from "../lib/blogDefaults";
import type { ContactFormConfigData } from "../lib/contactDefaults";
import type { PageSeoData } from "../lib/seoDefaults";
import type {
  HeroSectionData,
  HeroSlideData,
  SiteSettingsData,
  TechnologyIconData,
} from "../lib/siteContentDefaults";
import {
  addProjectAction,
  createAdminUserAction,
  deleteAdminUserAction,
  deleteInquiryAction,
  deleteProjectAction,
  deleteReviewAction,
  saveServicesSectionAction,
  seedSampleDataAction,
  toggleInquiryReadAction,
  toggleReviewApprovalAction,
  updateAdminPasswordAction,
  updateProjectAction,
  type SerializedAdminUser,
} from "../actions/adminActions";
import {
  DEFAULT_SERVICES_CONFIG,
  DEFAULT_SERVICE_SLIDES,
  SERVICE_IMAGE_PRESETS,
  slugifyServiceTitle,
  type ServiceSlideData,
  type ServicesSectionConfigData,
} from "../lib/servicesDefaults";
import {
  formatFaqs,
  formatNamedPairs,
  parseFaqs,
  parseNamedPairs,
} from "../lib/serviceSerialize";
import ServicesCarousel from "./Home/ServicesCarousel";
import ServiceIconPicker from "./admin/ServiceIconPicker";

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
  badge: string;
  imageUrl: string;
  tech: string[];
  liveUrl: string;
  featured: boolean;
  sortOrder: number;
}

export interface AdminInquiry {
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

export type AdminSection =
  | "dashboard"
  | "site"
  | "hero"
  | "technologies"
  | "services"
  | "about"
  | "reviews"
  | "projects"
  | "inquiries"
  | "seo"
  | "blog"
  | "blog-categories"
  | "users"
  | "account";

interface Props {
  section: AdminSection;
  currentAdmin: { userId: string; email: string };
  initialReviews: AdminReview[];
  initialProjects: AdminProject[];
  initialInquiries: AdminInquiry[];
  initialAdminUsers: SerializedAdminUser[];
  initialServicesConfig: ServicesSectionConfigData;
  initialServiceSlides: ServiceSlideData[];
  initialSiteSettings: SiteSettingsData;
  initialHero: HeroSectionData;
  initialHeroSlides: HeroSlideData[];
  initialTechnologies: TechnologyIconData[];
  initialAbout: AboutPageData;
  initialContactConfig: ContactFormConfigData;
  initialPageSeo: PageSeoData[];
  initialBlogPosts: BlogPostData[];
  initialBlogCategories: BlogCategoryData[];
  dbConnected: boolean;
  dbError?: string;
  logoutAction: () => Promise<void>;
}

const inputCls =
  "w-full rounded-xl bg-[#050508] border border-white/[0.08] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-blue-500/50";

export default function AdminDashboardClient({
  section,
  currentAdmin,
  initialReviews,
  initialProjects,
  initialInquiries,
  initialAdminUsers,
  initialServicesConfig,
  initialServiceSlides,
  initialSiteSettings,
  initialHero,
  initialHeroSlides,
  initialTechnologies,
  initialAbout,
  initialContactConfig,
  initialPageSeo,
  initialBlogPosts,
  initialBlogCategories,
  dbConnected,
  dbError,
  logoutAction,
}: Props) {
  const [reviews, setReviews] = useState<AdminReview[]>(initialReviews);
  const [projects, setProjects] = useState<AdminProject[]>(initialProjects);
  const [inquiries, setInquiries] = useState<AdminInquiry[]>(initialInquiries);
  const [adminUsers, setAdminUsers] =
    useState<SerializedAdminUser[]>(initialAdminUsers);

  const [reviewFilter, setReviewFilter] = useState<
    "all" | "pending" | "approved"
  >("all");
  const [reviewSearch, setReviewSearch] = useState("");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  // Services Studio State
  const [servicesConfig, setServicesConfig] =
    useState<ServicesSectionConfigData>(initialServicesConfig);
  const [serviceSlides, setServiceSlides] =
    useState<ServiceSlideData[]>(initialServiceSlides);
  const [selectedSlideId, setSelectedSlideId] = useState<string>(
    initialServiceSlides[0]?.id ?? ""
  );
  const [simulateHoverAll, setSimulateHoverAll] = useState(false);
  const [showPreview, setShowPreview] = useState(true);
  const [servicesSubPanel, setServicesSubPanel] = useState<"visual" | "content">(
    "visual"
  );
  const [inquiriesSubPanel, setInquiriesSubPanel] = useState<
    "inbox" | "form"
  >("inbox");
  const [showExportJsonModal, setShowExportJsonModal] = useState(false);

  // Add / Edit Project Form State
  const [showAddProject, setShowAddProject] = useState(false);
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState("Full-Stack");
  const [newDescription, setNewDescription] = useState("");
  const [newBadge, setNewBadge] = useState("Client Work");
  const [newImageUrl, setNewImageUrl] = useState("");
  const [newMetrics, setNewMetrics] = useState("");
  const [newTech, setNewTech] = useState("");
  const [newUrl, setNewUrl] = useState("");
  const [newFeatured, setNewFeatured] = useState(true);
  const [newSortOrder, setNewSortOrder] = useState(0);

  // Admin Account Forms State
  const [newAdminEmail, setNewAdminEmail] = useState("");
  const [newAdminName, setNewAdminName] = useState("");
  const [newAdminPassword, setNewAdminPassword] = useState("");
  const [passwordEditUserId, setPasswordEditUserId] = useState<string | null>(
    null
  );
  const [replacementPassword, setReplacementPassword] = useState("");

  const notify = (msg: string) => {
    setActionError(null);
    setStatusMessage(msg);
  };

  // --- Reviews Handlers ---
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
        return;
      }
      notify(
        nextApproved
          ? `Approved review from ${target.clientName}.`
          : `Hidden review from ${target.clientName}.`
      );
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
        return;
      }
      notify("Review deleted.");
    });
  };

  // --- Projects Handlers ---
  const resetProjectForm = () => {
    setEditingProjectId(null);
    setNewTitle("");
    setNewCategory("Full-Stack");
    setNewDescription("");
    setNewBadge("Client Work");
    setNewImageUrl("");
    setNewMetrics("");
    setNewTech("");
    setNewUrl("");
    setNewFeatured(true);
    setNewSortOrder(projects.length);
    setShowAddProject(false);
  };

  const openEditProject = (project: AdminProject) => {
    setEditingProjectId(project.id);
    setNewTitle(project.title);
    setNewCategory(project.category);
    setNewDescription(project.description || "");
    setNewBadge(project.badge || "Client Work");
    setNewImageUrl(project.imageUrl || "");
    setNewMetrics("");
    setNewTech(project.tech.join(", "));
    setNewUrl(project.liveUrl === "#" ? "" : project.liveUrl);
    setNewFeatured(project.featured);
    setNewSortOrder(project.sortOrder);
    setShowAddProject(true);
  };

  const handleSaveProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const techList = newTech
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    const payload = {
      title: newTitle.trim(),
      category: newCategory.trim() || "Full-Stack",
      description: newDescription.trim(),
      metrics: newBadge.trim() || "Client Work",
      badge: newBadge.trim() || "Client Work",
      imageUrl: newImageUrl.trim() || "/assets/image.png",
      tech: techList,
      liveUrl: newUrl.trim() || "#",
      featured: newFeatured,
      sortOrder: Number.isFinite(newSortOrder) ? newSortOrder : 0,
    };

    setActionError(null);
    startTransition(async () => {
      const res = editingProjectId
        ? await updateProjectAction({ id: editingProjectId, ...payload })
        : await addProjectAction(payload);

      if (!res.success || !res.data) {
        setActionError(res.error ?? "Failed to save project.");
        return;
      }

      setProjects((prev) => {
        const next = editingProjectId
          ? prev.map((item) => (item.id === editingProjectId ? res.data! : item))
          : [res.data!, ...prev];
        return [...next].sort(
          (a, b) => a.sortOrder - b.sortOrder || a.title.localeCompare(b.title)
        );
      });
      resetProjectForm();
      notify(
        editingProjectId
          ? `Updated project "${res.data.title}".`
          : `Saved project "${res.data.title}".`
      );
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
        return;
      }
      notify("Project deleted.");
    });
  };

  // --- Inquiries Handlers ---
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
        return;
      }
      notify("Inquiry deleted.");
    });
  };

  // --- Services Studio Handlers ---
  const activeSlide = useMemo(
    () =>
      serviceSlides.find((s) => s.id === selectedSlideId) || serviceSlides[0],
    [serviceSlides, selectedSlideId]
  );

  const updateSelectedSlide = (patch: Partial<ServiceSlideData>) => {
    if (!activeSlide) return;
    setServiceSlides((prev) =>
      prev.map((slide) =>
        slide.id === activeSlide.id ? { ...slide, ...patch } : slide
      )
    );
  };

  const handleAddServiceSlide = () => {
    const nextNum = serviceSlides.length + 1;
    const title = `Custom Solution Module 0${nextNum}`;
    const slug = `custom-solution-${nextNum}`;
    const newSlide: ServiceSlideData = {
      id: `srv-${Date.now()}`,
      sortOrder: serviceSlides.length,
      slug,
      iconName: "Code2",
      iconSvg: "",
      tags: ["NEXT.JS", "TYPESCRIPT", "TAILWIND CSS"],
      title,
      description:
        "Tailored full-stack architecture and responsive interface crafted for long-term scalability and speed.",
      ctaUrl: `/services/${slug}`,
      imageUrl: SERVICE_IMAGE_PRESETS[nextNum % SERVICE_IMAGE_PRESETS.length].url,
      pageEyebrow: "Custom service",
      pageHeading: title,
      pageSummary:
        "A scoped engagement shaped around your product goals, audience, and operating constraints.",
      pageBody:
        "Describe the problem, the people who use the product, and the outcomes that matter. This page content is fully editable from the admin services panel.",
      fitLabel: "A good fit",
      fitBody:
        "For teams whose next version needs a considered interface and a working system—not a generic template.",
      highlightsHeading: "A clear story. A considered interface. A working product.",
      highlightsSubheading:
        "The brief determines the deliverables. These are the decisions we work through.",
      highlights: [
        {
          title: "Scoped deliverables",
          description: "Agree what ships first and what waits for a later phase.",
        },
        {
          title: "Interface & systems",
          description: "Design and engineering treated as one delivery track.",
        },
      ],
      processHeading: "From a clear brief to a considered launch.",
      processSteps: [
        {
          title: "Brief",
          description: "Clarify audience, constraints, and success criteria.",
        },
        {
          title: "Build",
          description: "Implement the agreed journeys and review with your team.",
        },
      ],
      outcomes: [
        "Current site or product context",
        "Priority journeys and decision-makers",
        "Launch window and ownership after ship",
      ],
      caseStudyEyebrow: "Published work",
      caseStudyTitle: "",
      caseStudyBody: "",
      caseStudyHref: "/#projects",
      caseStudyImageUrl: SERVICE_IMAGE_PRESETS[nextNum % SERVICE_IMAGE_PRESETS.length].url,
      faqs: [
        {
          question: "How is the work scoped?",
          answer:
            "The brief determines the deliverables. We confirm what ships first and what waits for a later phase.",
        },
      ],
      detailCtaLabel: "Discuss this build",
      detailCtaHref: "/#contact",
    };
    setServiceSlides((prev) => [...prev, newSlide]);
    setSelectedSlideId(newSlide.id);
    setServicesSubPanel("content");
  };

  const handleDeleteServiceSlide = (id: string) => {
    if (serviceSlides.length <= 1) {
      setActionError("At least one service slide is required.");
      return;
    }
    const filtered = serviceSlides.filter((s) => s.id !== id);
    setServiceSlides(filtered);
    if (selectedSlideId === id) {
      setSelectedSlideId(filtered[0].id);
    }
  };

  const moveServiceSlide = (direction: -1 | 1) => {
    if (!activeSlide) return;
    const idx = serviceSlides.findIndex((s) => s.id === activeSlide.id);
    const targetIdx = idx + direction;
    if (targetIdx < 0 || targetIdx >= serviceSlides.length) return;
    const copy = [...serviceSlides];
    const [removed] = copy.splice(idx, 1);
    copy.splice(targetIdx, 0, removed);
    setServiceSlides(copy.map((s, i) => ({ ...s, sortOrder: i })));
  };

  const handleServiceImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        updateSelectedSlide({ imageUrl: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveServicesSection = () => {
    setActionError(null);
    startTransition(async () => {
      const res = await saveServicesSectionAction(servicesConfig, serviceSlides);
      if (!res.success || !res.data) {
        setActionError(res.error ?? "Could not save Services section.");
        return;
      }
      setServiceSlides(res.data);
      if (!res.data.some((s) => s.id === selectedSlideId)) {
        setSelectedSlideId(res.data[0]?.id ?? "");
      }
      notify(
        "Services saved. Homepage carousel and /services pages are live."
      );
    });
  };

  const resetServicesDefaults = () => {
    setServicesConfig(DEFAULT_SERVICES_CONFIG);
    setServiceSlides(DEFAULT_SERVICE_SLIDES);
    setSelectedSlideId(DEFAULT_SERVICE_SLIDES[0].id);
    setSimulateHoverAll(false);
    notify("Reset preview to defaults (click Save Changes to persist).");
  };

  const handleCopyServicesJson = () => {
    const payload = JSON.stringify(
      { sectionSettings: servicesConfig, slides: serviceSlides },
      null,
      2
    );
    navigator.clipboard?.writeText(payload).catch(() => {});
    notify("Copied Services JSON config to clipboard.");
  };

  // --- Admin Account Handlers ---
  const handleCreateAdminUser = (e: React.FormEvent) => {
    e.preventDefault();
    setActionError(null);
    startTransition(async () => {
      const res = await createAdminUserAction({
        email: newAdminEmail,
        name: newAdminName,
        password: newAdminPassword,
      });
      if (!res.success || !res.data) {
        setActionError(res.error ?? "Could not create admin account.");
        return;
      }
      setAdminUsers((prev) => [...prev, res.data!]);
      setNewAdminEmail("");
      setNewAdminName("");
      setNewAdminPassword("");
      notify(`Created admin account for ${res.data.email}.`);
    });
  };

  const handleUpdatePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwordEditUserId) return;
    setActionError(null);
    startTransition(async () => {
      const res = await updateAdminPasswordAction(
        passwordEditUserId,
        replacementPassword
      );
      if (!res.success) {
        setActionError(res.error ?? "Could not update password.");
        return;
      }
      setPasswordEditUserId(null);
      setReplacementPassword("");
      notify("Password hash updated in PostgreSQL.");
    });
  };

  const handleDeleteAdminUser = (userId: string) => {
    const previous = adminUsers;
    setActionError(null);
    setAdminUsers((prev) => prev.filter((u) => u.id !== userId));

    startTransition(async () => {
      const res = await deleteAdminUserAction(userId);
      if (!res.success) {
        setAdminUsers(previous);
        setActionError(res.error ?? "Could not delete admin account.");
        return;
      }
      notify("Admin account removed.");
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

  const filteredReviews = useMemo(() => {
    return reviews.filter((r) => {
      const matchesStatus =
        reviewFilter === "pending"
          ? !r.approved
          : reviewFilter === "approved"
          ? r.approved
          : true;
      const q = reviewSearch.toLowerCase().trim();
      const matchesQuery =
        !q ||
        r.clientName.toLowerCase().includes(q) ||
        r.company.toLowerCase().includes(q) ||
        r.projectType.toLowerCase().includes(q) ||
        r.quote.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [reviews, reviewFilter, reviewSearch]);

  const isEmptyDatabase =
    dbConnected &&
    reviews.length === 0 &&
    projects.length === 0 &&
    inquiries.length === 0;

  return (
    <div>
      {!dbConnected && (
        <div className="mb-6 rounded-2xl bg-amber-500/10 border border-amber-500/25 p-4 flex items-start gap-3 text-xs text-amber-200">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-medium text-amber-300">
              PostgreSQL database is not connected yet
            </p>
            <p className="text-amber-200/80">
              {dbError ||
                "Set DATABASE_URL in .env and run `npx prisma db push`."}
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
              reviews, projects, services, and a sample inquiry?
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
       {statusMessage && !actionError && (
        <div className="mb-6 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 px-4 py-3 text-xs text-emerald-300 flex items-center justify-between gap-3">
          <span>{statusMessage}</span>
          <button
            type="button"
            onClick={() => setStatusMessage(null)}
            className="text-emerald-400 hover:text-emerald-200"
            aria-label="Dismiss notice"
          >
            <X className="w-3.5 h-3.5" />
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
       {section === "dashboard" && (
      <div>
      <div className="flex flex-wrap items-center justify-between gap-3 pb-6 mb-6 border-b border-white/[0.06]">
        <p className="text-xs text-zinc-400">
          Signed in as{" "}
          <span className="text-zinc-200 font-medium">
            {currentAdmin.email}
          </span>
        </p>
         <form action={logoutAction}>
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-full bg-[#09090D] border border-white/[0.1] hover:border-red-500/40 hover:text-red-300 px-4 py-1.5 text-xs font-medium text-zinc-300 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5 text-red-400" />
            Logout
          </button>
        </form>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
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
      <BlogAnalyticsCards posts={initialBlogPosts} showManageLink />
      </div>
      )}
       {section === "site" && (
        <SiteSettingsPanel initialSettings={initialSiteSettings} />
      )}
      {section === "hero" && (
        <HeroSettingsPanel
          initialHero={initialHero}
          initialSlides={initialHeroSlides}
        />
      )}
      {section === "technologies" && (
        <TechnologySettingsPanel initialIcons={initialTechnologies} />
      )}
      {section === "about" && (
        <AboutSettingsPanel initialAbout={initialAbout} />
      )}
       {/* TAB 0: SERVICES SECTION STUDIO */}
      {section === "services" && (
        <section className="space-y-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-semibold text-white">
                Services Carousel &amp; Visual Settings
              </h1>
              <p className="text-xs text-zinc-400 mt-0.5">
                Control blur, overlay darkness, typography scale, card icons,
                images, and slide content for your homepage Services section.
              </p>
            </div>
             <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={resetServicesDefaults}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium bg-[#09090D] border border-white/[0.08] text-zinc-300 hover:text-white"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
              <button
                type="button"
                onClick={() => setShowExportJsonModal(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium bg-[#09090D] border border-white/[0.08] text-zinc-300 hover:text-white"
              >
                <Copy className="w-3.5 h-3.5" />
                Export JSON
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={handleSaveServicesSection}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium bg-white text-black hover:bg-zinc-200 disabled:opacity-60 transition-colors"
              >
                {isPending ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Save className="w-3.5 h-3.5" />
                )}
                Save Changes
              </button>
            </div>
          </div>
           {/* Reused Live ServicesCarousel Preview */}
          <div className="rounded-3xl bg-[#040407] border border-white/[0.1] p-4 sm:p-6 overflow-hidden">
            <div
              className={`flex flex-wrap items-center justify-between gap-3 ${
                showPreview ? "pb-4 mb-4 border-b border-white/[0.07]" : ""
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                <span className="text-xs font-mono text-zinc-300">
                  Live Preview (click any card to edit it)
                </span>
              </div>
               <div className="flex items-center gap-2">
                {showPreview && (
                  <button
                    type="button"
                    onClick={() => setSimulateHoverAll((prev) => !prev)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                      simulateHoverAll
                        ? "bg-blue-500 text-white border-blue-400"
                        : "bg-[#0B0B10] text-zinc-300 border-white/[0.1] hover:border-white/25"
                    }`}
                  >
                    <Eye className="w-3.5 h-3.5" />
                    {simulateHoverAll
                      ? "Hover State: ON"
                      : "Simulate Hover State"}
                  </button>
                )}
                 <button
                  type="button"
                  onClick={() => setShowPreview((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-[#0B0B10] text-zinc-300 border border-white/[0.1] hover:border-white/25 transition-colors cursor-pointer"
                >
                  {showPreview ? (
                    <>
                      <EyeOff className="w-3.5 h-3.5" />
                      Hide Preview
                    </>
                  ) : (
                    <>
                      <Eye className="w-3.5 h-3.5" />
                      Show Preview
                    </>
                  )}
                </button>
              </div>
            </div>
             {showPreview && (
              <ServicesCarousel
                config={servicesConfig}
                slides={serviceSlides}
                previewMode
                selectedSlideId={activeSlide?.id ?? null}
                forceHoverAll={simulateHoverAll}
                onSelectSlide={(id) => {
                  setSelectedSlideId(id);
                  setServicesSubPanel("content");
                }}
              />
            )}
          </div>
           {/* Controls Workbench */}
          <div className="rounded-2xl bg-[#09090D] border border-white/[0.08] overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 bg-[#07070A] border-b border-white/[0.07]">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setServicesSubPanel("visual")}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium transition-colors ${
                    servicesSubPanel === "visual"
                      ? "bg-white text-black"
                      : "text-zinc-400 hover:text-white bg-white/[0.03]"
                  }`}
                >
                  <Palette className="w-3.5 h-3.5" />
                  Blur, Overlay &amp; Typography
                </button>
                <button
                  type="button"
                  onClick={() => setServicesSubPanel("content")}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium transition-colors ${
                    servicesSubPanel === "content"
                      ? "bg-white text-black"
                      : "text-zinc-400 hover:text-white bg-white/[0.03]"
                  }`}
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  Card Content, Icons &amp; Images
                </button>
              </div>
               <div className="flex items-center gap-1.5 overflow-x-auto">
                {serviceSlides.map((s, i) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSelectedSlideId(s.id)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-mono transition-colors ${
                      s.id === activeSlide?.id
                        ? "bg-blue-500 text-white"
                        : "bg-[#0D0D14] text-zinc-400 border border-white/[0.08] hover:text-white"
                    }`}
                  >
                    0{i + 1}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={handleAddServiceSlide}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium bg-emerald-500/15 text-emerald-300 border border-emerald-500/25 hover:bg-emerald-500/25"
                >
                  <Plus className="w-3 h-3" />
                  Add Slide
                </button>
              </div>
            </div>
             {servicesSubPanel === "visual" && (
              <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="rounded-2xl bg-[#050508] border border-white/[0.07] p-5 space-y-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-white pb-2 border-b border-white/[0.06]">
                    <Sparkles className="w-4 h-4 text-blue-400" />
                    <span>Blur &amp; Overlay System</span>
                  </div>
                   {[
                    {
                      label: "Default Image Blur",
                      key: "defaultImageBlur" as const,
                      min: 0,
                      max: 24,
                      unit: "px",
                    },
                    {
                      label: "Hover Backdrop Blur",
                      key: "hoverImageBlur" as const,
                      min: 0,
                      max: 32,
                      unit: "px",
                    },
                    {
                      label: "Default Dark Overlay",
                      key: "defaultOverlayOpacity" as const,
                      min: 5,
                      max: 90,
                      unit: "%",
                    },
                    {
                      label: "Hover Dark Overlay",
                      key: "hoverOverlayOpacity" as const,
                      min: 10,
                      max: 96,
                      unit: "%",
                    },
                    {
                      label: "Badge Glass Blur",
                      key: "badgeBlur" as const,
                      min: 0,
                      max: 24,
                      unit: "px",
                    },
                  ].map(({ label, key, min, max, unit }) => (
                    <div key={key}>
                      <div className="flex justify-between text-xs mb-1.5">
                        <span className="text-zinc-400">{label}</span>
                        <span className="font-mono text-blue-400">
                          {servicesConfig[key]}
                          {unit}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={min}
                        max={max}
                        value={servicesConfig[key]}
                        onChange={(e) =>
                          setServicesConfig({
                            ...servicesConfig,
                            [key]: Number(e.target.value),
                          })
                        }
                        className="w-full accent-blue-500"
                      />
                    </div>
                  ))}
                </div>
                 <div className="rounded-2xl bg-[#050508] border border-white/[0.07] p-5 space-y-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-white pb-2 border-b border-white/[0.06]">
                    <Type className="w-4 h-4 text-emerald-400" />
                    <span>Typography &amp; Sizing</span>
                  </div>
                   {[
                    {
                      label: "Section Heading Size",
                      key: "headingSize" as const,
                      min: 24,
                      max: 52,
                    },
                    {
                      label: "Section Subheading Size",
                      key: "subheadingSize" as const,
                      min: 13,
                      max: 22,
                    },
                    {
                      label: "Card Title Size",
                      key: "titleFontSize" as const,
                      min: 20,
                      max: 38,
                    },
                    {
                      label: "Tech Tag Size",
                      key: "tagFontSize" as const,
                      min: 9,
                      max: 15,
                    },
                    {
                      label: "Description Size",
                      key: "descriptionFontSize" as const,
                      min: 12,
                      max: 18,
                    },
                  ].map(({ label, key, min, max }) => (
                    <div key={key}>
                      <div className="flex justify-between text-xs mb-1.5">
                        <span className="text-zinc-400">{label}</span>
                        <span className="font-mono text-emerald-400">
                          {servicesConfig[key]}px
                        </span>
                      </div>
                      <input
                        type="range"
                        min={min}
                        max={max}
                        value={servicesConfig[key]}
                        onChange={(e) =>
                          setServicesConfig({
                            ...servicesConfig,
                            [key]: Number(e.target.value),
                          })
                        }
                        className="w-full accent-emerald-500"
                      />
                    </div>
                  ))}
                   <label className="flex items-center justify-between pt-1 cursor-pointer">
                    <span className="text-xs text-zinc-300">
                      Wide Tag Letter Spacing
                    </span>
                    <input
                      type="checkbox"
                      checked={servicesConfig.wideTagTracking}
                      onChange={(e) =>
                        setServicesConfig({
                          ...servicesConfig,
                          wideTagTracking: e.target.checked,
                        })
                      }
                      className="rounded accent-emerald-500 w-4 h-4"
                    />
                  </label>
                </div>
                 <div className="rounded-2xl bg-[#050508] border border-white/[0.07] p-5 space-y-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-white pb-2 border-b border-white/[0.06]">
                    <Layers className="w-4 h-4 text-purple-400" />
                    <span>Section Copy &amp; Dimensions</span>
                  </div>
                   <div>
                    <label className="block text-xs text-zinc-400 mb-1">
                      Section Heading
                    </label>
                    <input
                      type="text"
                      value={servicesConfig.heading}
                      onChange={(e) =>
                        setServicesConfig({
                          ...servicesConfig,
                          heading: e.target.value,
                        })
                      }
                      className="w-full rounded-xl bg-[#09090D] border border-white/[0.08] px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500/50"
                    />
                  </div>
                   <div>
                    <label className="block text-xs text-zinc-400 mb-1">
                      Section Subheading
                    </label>
                    <textarea
                      rows={2}
                      value={servicesConfig.subheading}
                      onChange={(e) =>
                        setServicesConfig({
                          ...servicesConfig,
                          subheading: e.target.value,
                        })
                      }
                      className="w-full rounded-xl bg-[#09090D] border border-white/[0.08] px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500/50 resize-none"
                    />
                  </div>
                   {[
                    {
                      label: "Card Corner Radius",
                      key: "cardRadius" as const,
                      min: 8,
                      max: 36,
                    },
                    {
                      label: "Card Height",
                      key: "cardHeight" as const,
                      min: 280,
                      max: 480,
                    },
                    {
                      label: "Icon Badge Size",
                      key: "badgeSize" as const,
                      min: 36,
                      max: 56,
                    },
                  ].map(({ label, key, min, max }) => (
                    <div key={key}>
                      <div className="flex justify-between text-xs mb-1.5">
                        <span className="text-zinc-400">{label}</span>
                        <span className="font-mono text-zinc-300">
                          {servicesConfig[key]}px
                        </span>
                      </div>
                      <input
                        type="range"
                        min={min}
                        max={max}
                        value={servicesConfig[key]}
                        onChange={(e) =>
                          setServicesConfig({
                            ...servicesConfig,
                            [key]: Number(e.target.value),
                          })
                        }
                        className="w-full accent-purple-500"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
             {servicesSubPanel === "content" && activeSlide && (
              <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/[0.07]">
                    <span className="text-xs font-mono px-2.5 py-1 rounded-md bg-blue-500/15 text-blue-300 border border-blue-500/25">
                      Editing Slide 0
                      {serviceSlides.findIndex(
                        (s) => s.id === activeSlide.id
                      ) + 1}
                    </span>
                     <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => moveServiceSlide(-1)}
                        className="px-2.5 py-1 rounded-lg bg-[#050508] border border-white/[0.08] text-xs text-zinc-400 hover:text-white"
                      >
                        Move Left
                      </button>
                      <button
                        type="button"
                        onClick={() => moveServiceSlide(1)}
                        className="px-2.5 py-1 rounded-lg bg-[#050508] border border-white/[0.08] text-xs text-zinc-400 hover:text-white"
                      >
                        Move Right
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteServiceSlide(activeSlide.id)}
                        className="p-1.5 rounded-lg bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20"
                        aria-label="Delete slide"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                   <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-zinc-400 mb-1.5">
                        Card Title
                      </label>
                      <input
                        type="text"
                        value={activeSlide.title}
                        onChange={(e) => {
                          const title = e.target.value;
                          const patch: Partial<ServiceSlideData> = { title };
                          if (
                            !activeSlide.slug ||
                            activeSlide.slug ===
                              slugifyServiceTitle(activeSlide.title)
                          ) {
                            const nextSlug = slugifyServiceTitle(title);
                            patch.slug = nextSlug;
                            patch.ctaUrl = `/services/${nextSlug}`;
                          }
                          updateSelectedSlide(patch);
                        }}
                        className={inputCls}
                      />
                    </div>
                     <div>
                      <label className="block text-xs text-zinc-400 mb-1.5">
                        URL Slug
                      </label>
                      <input
                        type="text"
                        value={activeSlide.slug}
                        onChange={(e) => {
                          const slug = slugifyServiceTitle(e.target.value);
                          updateSelectedSlide({
                            slug,
                            ctaUrl: `/services/${slug}`,
                          });
                        }}
                        className={`${inputCls} font-mono text-xs`}
                      />
                      <p className="mt-1 text-[11px] text-zinc-500">
                        Live page: /services/{activeSlide.slug || "…"}
                      </p>
                    </div>
                  </div>
                   <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-zinc-400 mb-1.5">
                        Card CTA URL
                      </label>
                      <input
                        type="text"
                        value={activeSlide.ctaUrl}
                        onChange={(e) =>
                          updateSelectedSlide({ ctaUrl: e.target.value })
                        }
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-zinc-400 mb-1.5">
                        Page Eyebrow
                      </label>
                      <input
                        type="text"
                        value={activeSlide.pageEyebrow}
                        onChange={(e) =>
                          updateSelectedSlide({ pageEyebrow: e.target.value })
                        }
                        className={inputCls}
                      />
                    </div>
                  </div>
                   <div>
                    <label className="block text-xs text-zinc-400 mb-1.5">
                      Tech Stack Pills (comma-separated)
                    </label>
                    <input
                      type="text"
                      value={activeSlide.tags.join(", ")}
                      onChange={(e) =>
                        updateSelectedSlide({
                          tags: e.target.value
                            .split(",")
                            .map((t) => t.trim().toUpperCase())
                            .filter(Boolean),
                        })
                      }
                      className={`${inputCls} font-mono text-xs`}
                    />
                  </div>
                   <div>
                    <label className="block text-xs text-zinc-400 mb-1.5">
                      Hover State Description
                    </label>
                    <textarea
                      rows={3}
                      value={activeSlide.description}
                      onChange={(e) =>
                        updateSelectedSlide({ description: e.target.value })
                      }
                      className={`${inputCls} resize-none`}
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-zinc-400 mb-1.5">
                      Service Page Heading
                    </label>
                    <input
                      type="text"
                      value={activeSlide.pageHeading}
                      onChange={(e) =>
                        updateSelectedSlide({ pageHeading: e.target.value })
                      }
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-zinc-400 mb-1.5">
                      Service Page Summary
                    </label>
                    <textarea
                      rows={3}
                      value={activeSlide.pageSummary}
                      onChange={(e) =>
                        updateSelectedSlide({ pageSummary: e.target.value })
                      }
                      className={`${inputCls} resize-none`}
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-zinc-400 mb-1.5">
                      Service Page Overview
                    </label>
                    <textarea
                      rows={4}
                      value={activeSlide.pageBody}
                      onChange={(e) =>
                        updateSelectedSlide({ pageBody: e.target.value })
                      }
                      className={`${inputCls} resize-none`}
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-zinc-400 mb-1.5">
                      A Good Fit
                    </label>
                    <textarea
                      rows={3}
                      value={activeSlide.fitBody ?? ""}
                      onChange={(e) =>
                        updateSelectedSlide({ fitBody: e.target.value })
                      }
                      className={`${inputCls} resize-none`}
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-zinc-400 mb-1.5">
                      Scope Section Heading
                    </label>
                    <input
                      type="text"
                      value={activeSlide.highlightsHeading ?? ""}
                      onChange={(e) =>
                        updateSelectedSlide({
                          highlightsHeading: e.target.value,
                        })
                      }
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-zinc-400 mb-1.5">
                      Highlights (one per line: Title — Description)
                    </label>
                    <textarea
                      rows={5}
                      value={formatNamedPairs(activeSlide.highlights)}
                      onChange={(e) =>
                        updateSelectedSlide({
                          highlights: parseNamedPairs(e.target.value),
                        })
                      }
                      className={`${inputCls} resize-none font-mono text-xs`}
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-zinc-400 mb-1.5">
                      Process Steps (one per line: Title — Description)
                    </label>
                    <textarea
                      rows={5}
                      value={formatNamedPairs(activeSlide.processSteps)}
                      onChange={(e) =>
                        updateSelectedSlide({
                          processSteps: parseNamedPairs(e.target.value),
                        })
                      }
                      className={`${inputCls} resize-none font-mono text-xs`}
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-zinc-400 mb-1.5">
                      What To Bring (one item per line)
                    </label>
                    <textarea
                      rows={4}
                      value={activeSlide.outcomes.join("\n")}
                      onChange={(e) =>
                        updateSelectedSlide({
                          outcomes: e.target.value
                            .split("\n")
                            .map((line) => line.trim())
                            .filter(Boolean),
                        })
                      }
                      className={`${inputCls} resize-none`}
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-zinc-400 mb-1.5">
                      Case Study Title
                    </label>
                    <input
                      type="text"
                      value={activeSlide.caseStudyTitle ?? ""}
                      onChange={(e) =>
                        updateSelectedSlide({ caseStudyTitle: e.target.value })
                      }
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-zinc-400 mb-1.5">
                      Case Study Body
                    </label>
                    <textarea
                      rows={3}
                      value={activeSlide.caseStudyBody ?? ""}
                      onChange={(e) =>
                        updateSelectedSlide({ caseStudyBody: e.target.value })
                      }
                      className={`${inputCls} resize-none`}
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-zinc-400 mb-1.5">
                        Case Study URL
                      </label>
                      <input
                        type="text"
                        value={activeSlide.caseStudyHref ?? "/#projects"}
                        onChange={(e) =>
                          updateSelectedSlide({
                            caseStudyHref: e.target.value,
                          })
                        }
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-zinc-400 mb-1.5">
                        Case Study Image URL
                      </label>
                      <input
                        type="text"
                        value={activeSlide.caseStudyImageUrl ?? ""}
                        onChange={(e) =>
                          updateSelectedSlide({
                            caseStudyImageUrl: e.target.value,
                          })
                        }
                        className={inputCls}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs text-zinc-400 mb-1.5">
                      FAQs (one per line: Question — Answer)
                    </label>
                    <textarea
                      rows={6}
                      value={formatFaqs(activeSlide.faqs ?? [])}
                      onChange={(e) =>
                        updateSelectedSlide({ faqs: parseFaqs(e.target.value) })
                      }
                      className={`${inputCls} resize-none font-mono text-xs`}
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-zinc-400 mb-1.5">
                        Detail Page CTA Label
                      </label>
                      <input
                        type="text"
                        value={activeSlide.detailCtaLabel}
                        onChange={(e) =>
                          updateSelectedSlide({
                            detailCtaLabel: e.target.value,
                          })
                        }
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-zinc-400 mb-1.5">
                        Detail Page CTA URL
                      </label>
                      <input
                        type="text"
                        value={activeSlide.detailCtaHref}
                        onChange={(e) =>
                          updateSelectedSlide({
                            detailCtaHref: e.target.value,
                          })
                        }
                        className={inputCls}
                      />
                    </div>
                  </div>
                  <ServiceIconPicker
                    iconName={activeSlide.iconName}
                    iconSvg={activeSlide.iconSvg ?? ""}
                    onChange={(next) => updateSelectedSlide(next)}
                  />
                </div>
                 <div className="lg:col-span-5 rounded-2xl bg-[#050508] border border-white/[0.07] p-5 space-y-4">
                  <div className="flex items-center justify-between pb-2 border-b border-white/[0.06]">
                    <span className="text-xs font-semibold text-white flex items-center gap-2">
                      <ImageIcon className="w-4 h-4 text-blue-400" />
                      Card Background Image
                    </span>
                    <label className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-xs text-zinc-200 cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleServiceImageUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                   <div className="relative h-36 rounded-xl overflow-hidden border border-white/[0.1]">
                    <Image
                      src={activeSlide.imageUrl}
                      alt="Current card background"
                      fill
                      unoptimized
                      sizes="(max-width: 1024px) 100vw, 420px"
                      className="object-cover"
                    />
                  </div>
                   <div>
                    <label className="block text-xs text-zinc-400 mb-1">
                      Image URL or Path (e.g. /assets/website.jfif)
                    </label>
                    <input
                      type="text"
                      value={activeSlide.imageUrl}
                      onChange={(e) =>
                        updateSelectedSlide({ imageUrl: e.target.value })
                      }
                      className="w-full rounded-xl bg-[#09090D] border border-white/[0.08] px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500/50"
                    />
                  </div>
                   <div>
                    <label className="block text-xs text-zinc-400 mb-2">
                      Quick Theme Presets
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {SERVICE_IMAGE_PRESETS.map((preset) => (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() =>
                            updateSelectedSlide({ imageUrl: preset.url })
                          }
                          className={`relative h-16 rounded-xl overflow-hidden border text-left ${
                            activeSlide.imageUrl === preset.url
                              ? "border-blue-400 ring-2 ring-blue-500/20"
                              : "border-white/[0.08] opacity-80 hover:opacity-100"
                          }`}
                        >
                          <Image
                            src={preset.url}
                            alt={preset.label}
                            fill
                            unoptimized
                            sizes="200px"
                            className="object-cover"
                          />
                          <div className="absolute inset-0 bg-black/55 p-2 flex items-end">
                            <span className="text-[10px] font-medium text-white leading-tight">
                              {preset.label}
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>
      )}
       {/* TAB 1: REVIEWS MODERATION */}
      {section === "reviews" && (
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
             <div className="flex flex-wrap items-center gap-3">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={reviewSearch}
                  onChange={(e) => setReviewSearch(e.target.value)}
                  placeholder="Filter client or company..."
                  className="rounded-xl bg-[#09090D] border border-white/[0.08] pl-8 pr-3 py-1.5 text-xs text-white placeholder:text-zinc-600 focus:outline-none focus:border-blue-500/50 w-48"
                />
              </div>
               <div className="flex items-center gap-1.5 bg-[#09090D] border border-white/[0.08] p-1 rounded-xl">
                {(["all", "pending", "approved"] as const).map((status) => (
                  <button
                    key={status}
                    type="button"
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
      {section === "projects" && (
        <section>
          <div className="flex items-center justify-between gap-4 mb-6">
            <div>
              <h1 className="text-2xl font-semibold text-white">
                Projects Showcase
              </h1>
              <p className="text-xs text-zinc-400">
                Projects marked featured appear on the homepage carousel.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                if (showAddProject) {
                  resetProjectForm();
                  return;
                }
                setEditingProjectId(null);
                setNewSortOrder(projects.length);
                setShowAddProject(true);
              }}
              className="inline-flex items-center gap-2 rounded-full bg-white text-black hover:bg-zinc-200 text-xs font-medium px-4 py-2.5 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add Project
            </button>
          </div>
          {showAddProject && (
            <form
              onSubmit={handleSaveProject}
              className="mb-6 rounded-2xl bg-[#09090D] border border-blue-500/30 p-6 grid grid-cols-1 sm:grid-cols-2 gap-4"
            >
              <input
                type="text"
                required
                placeholder="Project Title"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className={inputCls}
              />
              <input
                type="text"
                placeholder="Category (e.g. E-Commerce & Retail)"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                className={inputCls}
              />
              <input
                type="text"
                placeholder="Badge (e.g. Client Work)"
                value={newBadge}
                onChange={(e) => setNewBadge(e.target.value)}
                className={inputCls}
              />
              <input
                type="text"
                placeholder="Image path (/assets/project.png)"
                value={newImageUrl}
                onChange={(e) => setNewImageUrl(e.target.value)}
                className={inputCls}
              />
              <input
                type="number"
                placeholder="Sort order"
                value={newSortOrder}
                onChange={(e) => setNewSortOrder(Number(e.target.value) || 0)}
                className={`${inputCls} sm:col-span-2`}
              />
              <input
                type="text"
                placeholder="Tech tags (comma separated)"
                value={newTech}
                onChange={(e) => setNewTech(e.target.value)}
                className={`${inputCls} sm:col-span-2`}
              />
              <textarea
                rows={3}
                placeholder="Short description"
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
                className={`${inputCls} sm:col-span-2 resize-none`}
              />
              <input
                type="url"
                placeholder="Live URL (https://...)"
                value={newUrl}
                onChange={(e) => setNewUrl(e.target.value)}
                className={`${inputCls} sm:col-span-2`}
              />
              <label className="sm:col-span-2 flex items-center gap-2 text-xs text-zinc-300">
                <input
                  type="checkbox"
                  checked={newFeatured}
                  onChange={(e) => setNewFeatured(e.target.checked)}
                />
                Featured on homepage showcase
              </label>
              <div className="sm:col-span-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={resetProjectForm}
                  className="px-4 py-2 rounded-xl text-xs text-zinc-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="px-5 py-2 rounded-xl bg-blue-500 hover:bg-blue-400 disabled:opacity-60 text-white text-xs font-medium"
                >
                  {editingProjectId ? "Update Project" : "Save Project"}
                </button>
              </div>
            </form>
          )}
          {projects.length === 0 ? (
            <div className="rounded-2xl bg-[#09090D] border border-white/[0.08] p-8 text-center text-xs text-zinc-500">
              No projects saved yet. Click &ldquo;Add Project&rdquo; or seed
              defaults to populate the homepage showcase.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {projects.map((proj) => (
                <div
                  key={proj.id}
                  className="rounded-2xl bg-[#09090D] border border-white/[0.08] p-5 flex gap-4"
                >
                  <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-xl border border-white/[0.08] bg-black/40">
                    {proj.imageUrl ? (
                      <Image
                        src={proj.imageUrl}
                        alt={proj.title}
                        fill
                        className="object-cover object-top"
                        sizes="112px"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-[10px] text-zinc-600">
                        No image
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-mono text-blue-400">
                        {proj.category}
                      </span>
                      <span className="rounded-full border border-white/10 px-2 py-0.5 text-[10px] text-zinc-400">
                        {proj.badge || "Client Work"}
                      </span>
                      {!proj.featured && (
                        <span className="rounded-full border border-amber-500/20 bg-amber-500/10 px-2 py-0.5 text-[10px] text-amber-300">
                          Hidden
                        </span>
                      )}
                    </div>
                    <h3 className="mt-1 text-base font-semibold text-white">
                      {proj.title}
                    </h3>
                    {proj.description && (
                      <p className="mt-1 line-clamp-2 text-xs text-zinc-400">
                        {proj.description}
                      </p>
                    )}
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {proj.tech.map((t) => (
                        <span
                          key={t}
                          className="rounded bg-white/[0.04] border border-white/[0.06] px-2 py-0.5 text-[11px] text-zinc-300"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-col gap-2">
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => openEditProject(proj)}
                      aria-label="Edit project"
                      className="rounded-xl border border-white/[0.08] bg-white/[0.04] p-2 text-zinc-300 hover:text-white disabled:opacity-60"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => deleteProject(proj.id)}
                      aria-label="Delete project"
                      className="rounded-xl border border-red-500/20 bg-red-500/10 p-2 text-red-400 hover:bg-red-500/20 disabled:opacity-60"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
       {/* TAB 3: CONTACT INQUIRIES */}
      {section === "inquiries" && (
        <section className="space-y-4">
          <div className="mb-2 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <h1 className="text-2xl font-semibold text-white">
                Contact & Inquiries
              </h1>
              <p className="text-xs text-zinc-400">
                Review `/contact` submissions and configure form fields / service options.
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setInquiriesSubPanel("inbox")}
                className={`rounded-full px-4 py-2 text-xs font-medium ${
                  inquiriesSubPanel === "inbox"
                    ? "bg-white text-black"
                    : "border border-white/15 text-zinc-300"
                }`}
              >
                Inbox
              </button>
              <button
                type="button"
                onClick={() => setInquiriesSubPanel("form")}
                className={`rounded-full px-4 py-2 text-xs font-medium ${
                  inquiriesSubPanel === "form"
                    ? "bg-white text-black"
                    : "border border-white/15 text-zinc-300"
                }`}
              >
                Form builder
              </button>
            </div>
          </div>

          {inquiriesSubPanel === "form" ? (
            <ContactFormSettingsPanel initialConfig={initialContactConfig} />
          ) : inquiries.length === 0 ? (
            <div className="rounded-2xl bg-[#09090D] border border-white/[0.08] p-8 text-center text-xs text-zinc-500">
              No inquiries yet. Submissions from `/contact` will appear here.
            </div>
          ) : (
            inquiries.map((inq) => {
              const extraFields = Object.entries(inq.fields || {}).filter(
                ([key]) =>
                  !["name", "email", "message", "service", "budget"].includes(key)
              );
              return (
                <div
                  key={inq.id}
                  className={`rounded-2xl bg-[#09090D] border p-5 flex flex-col gap-4 ${
                    inq.read ? "border-white/[0.06]" : "border-blue-500/30"
                  }`}
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="space-y-2">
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
                        <span className="text-[11px] text-zinc-500">
                          {inq.createdAt}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {inq.service && (
                          <span className="text-[11px] font-mono bg-blue-500/10 text-blue-300 px-2 py-0.5 rounded">
                            {inq.service}
                          </span>
                        )}
                        {inq.budget && (
                          <span className="text-[11px] font-mono bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded">
                            {inq.budget}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-zinc-300 whitespace-pre-wrap">
                        {inq.message}
                      </p>
                      {extraFields.length > 0 && (
                        <dl className="mt-2 grid gap-2 sm:grid-cols-2">
                          {extraFields.map(([key, value]) => (
                            <div
                              key={key}
                              className="rounded-xl border border-white/[0.06] bg-black/30 px-3 py-2"
                            >
                              <dt className="text-[10px] uppercase tracking-[0.14em] text-zinc-500">
                                {key}
                              </dt>
                              <dd className="mt-1 text-xs text-zinc-200">
                                {value}
                              </dd>
                            </div>
                          ))}
                        </dl>
                      )}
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
                </div>
              );
            })
          )}
        </section>
      )}
      {section === "seo" && <SeoSettingsPanel initialPages={initialPageSeo} />}

      {section === "blog" && (
        <BlogSettingsPanel
          initialPosts={initialBlogPosts}
          initialCategories={initialBlogCategories}
        />
      )}

      {section === "blog-categories" && (
        <BlogCategoriesPanel initialCategories={initialBlogCategories} />
      )}

      {section === "users" && (
        <UsersSettingsPanel
          initialAuthorName={
            initialSiteSettings.authorName ||
            initialSiteSettings.mainHeading ||
            "Muhammad Umair"
          }
          initialAuthorImageUrl={initialSiteSettings.authorImageUrl || ""}
        />
      )}

       {/* TAB 4: ADMIN ACCOUNTS (EMAIL + HASHED PASSWORD) */}
      {section === "account" && (
        <section className="space-y-6">
          <div>
            <h1 className="text-2xl font-semibold text-white">
              Admin Accounts
            </h1>
            <p className="text-xs text-zinc-400">
              Manage admin login accounts stored in PostgreSQL (`AdminUser`
              with scrypt-hashed passwords).
            </p>
          </div>
           <form
            onSubmit={handleCreateAdminUser}
            className="rounded-2xl bg-[#09090D] border border-white/[0.08] p-6 space-y-4"
          >
            <div className="flex items-center gap-2 text-sm font-semibold text-white pb-2 border-b border-white/[0.06]">
              <UserPlus className="w-4 h-4 text-blue-400" />
              <span>Add Admin Login</span>
            </div>
             <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <input
                type="email"
                required
                placeholder="Email (e.g. admin@domain.com)"
                value={newAdminEmail}
                onChange={(e) => setNewAdminEmail(e.target.value)}
                className={inputCls}
              />
              <input
                type="text"
                placeholder="Name (optional)"
                value={newAdminName}
                onChange={(e) => setNewAdminName(e.target.value)}
                className={inputCls}
              />
              <input
                type="password"
                required
                minLength={6}
                placeholder="Password (min 6 chars)"
                value={newAdminPassword}
                onChange={(e) => setNewAdminPassword(e.target.value)}
                className={inputCls}
              />
            </div>
             <div className="flex justify-end">
              <button
                type="submit"
                disabled={isPending}
                className="inline-flex items-center gap-2 rounded-full bg-white text-black hover:bg-zinc-200 disabled:opacity-60 text-xs font-medium px-5 py-2.5"
              >
                {isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Create Admin Account
              </button>
            </div>
          </form>
           <div className="space-y-3">
            {adminUsers.map((user) => (
              <div
                key={user.id}
                className="rounded-2xl bg-[#09090D] border border-white/[0.08] p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-white">
                        {user.email}
                      </span>
                      {user.id === currentAdmin.userId && (
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          Current Session
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-zinc-500 mt-0.5">
                      {user.name || "Admin"} • Created {user.createdAt}
                    </p>
                  </div>
                   <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setPasswordEditUserId((prev) =>
                          prev === user.id ? null : user.id
                        );
                        setReplacementPassword("");
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium bg-white/[0.04] border border-white/[0.08] text-zinc-300 hover:text-white"
                    >
                      <KeyRound className="w-3.5 h-3.5" />
                      Change Password
                    </button>
                     {user.id !== currentAdmin.userId &&
                      adminUsers.length > 1 && (
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => handleDeleteAdminUser(user.id)}
                          aria-label="Delete admin user"
                          className="p-2 rounded-xl bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                  </div>
                </div>
                 {passwordEditUserId === user.id && (
                  <form
                    onSubmit={handleUpdatePassword}
                    className="pt-3 border-t border-white/[0.06] flex flex-wrap items-center gap-3"
                  >
                    <input
                      type="password"
                      required
                      minLength={6}
                      placeholder="New password (min 6 chars)"
                      value={replacementPassword}
                      onChange={(e) => setReplacementPassword(e.target.value)}
                      className={`${inputCls} max-w-xs`}
                    />
                    <button
                      type="submit"
                      disabled={isPending}
                      className="px-4 py-2 rounded-xl bg-blue-500 hover:bg-blue-400 text-white text-xs font-medium"
                    >
                      Save Password
                    </button>
                    <button
                      type="button"
                      onClick={() => setPasswordEditUserId(null)}
                      className="px-3 py-2 text-xs text-zinc-400 hover:text-white"
                    >
                      Cancel
                    </button>
                  </form>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Export Services JSON Modal */}
      {showExportJsonModal && (
      <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
        <div className="relative w-full max-w-2xl rounded-2xl bg-[#09090D] border border-white/[0.12] p-6 sm:p-8 shadow-2xl">
          <button
            type="button"
            onClick={() => setShowExportJsonModal(false)}
            aria-label="Close export modal"
            className="absolute top-5 right-5 p-2 rounded-full bg-white/[0.04] text-zinc-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
           <h3 className="text-lg font-semibold text-white mb-1">
            Services Section Configuration Payload
          </h3>
          <p className="text-xs text-zinc-400 mb-4">
            JSON snapshot of your current visual settings and slides.
          </p>
           <pre className="max-h-80 overflow-auto rounded-xl bg-[#040407] border border-white/[0.08] p-4 text-[11px] font-mono text-blue-300 leading-relaxed mb-5">
            {JSON.stringify(
              { sectionSettings: servicesConfig, slides: serviceSlides },
              null,
              2
            )}
          </pre>
           <div className="flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setShowExportJsonModal(false)}
              className="px-4 py-2 rounded-full text-xs text-zinc-400 hover:text-white"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => {
                handleCopyServicesJson();
                setShowExportJsonModal(false);
              }}
              className="inline-flex items-center gap-2 rounded-full bg-white text-black hover:bg-zinc-200 font-medium text-xs px-5 py-2.5"
            >
              <Copy className="w-3.5 h-3.5" />
              Copy JSON
            </button>
          </div>
        </div>
      </div>
      )}
    </div>
  );
}
