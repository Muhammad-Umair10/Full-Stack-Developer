"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ExternalLink,
  FolderKanban,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  MessageSquareQuote,
  Newspaper,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Terminal,
  Type,
  UserRound,
  Users,
  X,
} from "lucide-react";
import type { AdminNavCounts } from "../../lib/adminData";

type AdminSection =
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

const NAV_ITEMS: {
  section: AdminSection;
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
}[] = [
  { section: "dashboard", href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { section: "site", href: "/admin/site", label: "Site identity", icon: Type },
  { section: "hero", href: "/admin/hero", label: "Hero", icon: ImageIcon },
  {
    section: "technologies",
    href: "/admin/technologies",
    label: "Technologies",
    icon: Sparkles,
  },
  {
    section: "services",
    href: "/admin/services",
    label: "Services Section",
    icon: SlidersHorizontal,
  },
  { section: "about", href: "/admin/about", label: "About page", icon: UserRound },
  { section: "reviews", href: "/admin/reviews", label: "Reviews", icon: MessageSquareQuote },
  { section: "projects", href: "/admin/projects", label: "Projects", icon: FolderKanban },
  { section: "blog", href: "/admin/blog", label: "Blog", icon: Newspaper },
  { section: "users", href: "/admin/users", label: "Users", icon: Users },
  { section: "inquiries", href: "/admin/inquiries", label: "Inquiries", icon: Mail },
  { section: "seo", href: "/admin/seo", label: "SEO & Social", icon: Search },
  { section: "account", href: "/admin/account", label: "Admin Accounts", icon: ShieldCheck },
];

function resolveSection(pathname: string): AdminSection {
  if (pathname.startsWith("/admin/site")) return "site";
  if (pathname.startsWith("/admin/hero")) return "hero";
  if (pathname.startsWith("/admin/technologies")) return "technologies";
  if (pathname.startsWith("/admin/services")) return "services";
  if (pathname.startsWith("/admin/about")) return "about";
  if (pathname.startsWith("/admin/reviews")) return "reviews";
  if (pathname.startsWith("/admin/projects")) return "projects";
  if (pathname.startsWith("/admin/blog/categories")) return "blog-categories";
  if (pathname.startsWith("/admin/blog")) return "blog";
  if (pathname.startsWith("/admin/users")) return "users";
  if (pathname.startsWith("/admin/inquiries")) return "inquiries";
  if (pathname.startsWith("/admin/seo")) return "seo";
  if (pathname.startsWith("/admin/account")) return "account";
  return "dashboard";
}

export default function AdminShell({
  currentAdmin,
  counts,
  logoutAction,
  children,
}: {
  currentAdmin: { email: string };
  counts: AdminNavCounts;
  logoutAction: () => Promise<void>;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const activeSection = resolveSection(pathname);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true);

  const badgeFor = (section: AdminSection) => {
    if (section === "services") return String(counts.services);
    if (section === "projects") return String(counts.projects);
    if (section === "account") return String(counts.adminUsers);
    if (section === "reviews" && counts.pendingReviews > 0) {
      return String(counts.pendingReviews);
    }
    if (section === "inquiries" && counts.inquiries > 0) {
      return String(counts.inquiries);
    }
    return null;
  };

  return (
    <div className="admin-shell flex min-h-screen overflow-x-hidden bg-[#030305] text-zinc-100">
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-[2px] lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <div
        aria-hidden="true"
        className={`hidden shrink-0 transition-[width] duration-300 lg:block ${
          desktopSidebarOpen ? "lg:w-64" : "lg:w-0"
        }`}
      />

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex h-dvh w-[min(18rem,88vw)] flex-col border-r border-white/[0.08] bg-[#07070A] transition-transform duration-300 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        } ${
          desktopSidebarOpen
            ? "lg:translate-x-0 lg:w-64"
            : "lg:-translate-x-full lg:w-64"
        }`}
      >
        <div className="flex h-full min-h-0 flex-col p-5">
          <div className="flex shrink-0 items-center justify-between gap-2.5 border-b border-white/[0.06] pb-6 font-mono text-base font-bold">
            <div className="flex min-w-0 items-center gap-2">
              <Terminal className="h-5 w-5 shrink-0 text-blue-400" />
              <span className="truncate">
                umair<span className="text-blue-400">.admin</span>
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="rounded border border-blue-500/20 bg-blue-500/10 px-2 py-0.5 text-[10px] uppercase tracking-wider text-blue-400">
                CMS
              </span>
              <button
                type="button"
                aria-label="Close sidebar"
                onClick={() => {
                  setSidebarOpen(false);
                  setDesktopSidebarOpen(false);
                }}
                className="grid h-8 w-8 place-items-center rounded-lg text-zinc-400 transition hover:bg-white/[0.06] hover:text-white"
              >
                <X className="h-4 w-4 lg:hidden" />
                <PanelLeftClose className="hidden h-4 w-4 lg:block" />
              </button>
            </div>
          </div>

          <nav className="mt-6 flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active =
                activeSection === item.section ||
                (item.section === "blog" &&
                  activeSection === "blog-categories");
              const badge = badgeFor(item.section);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium whitespace-nowrap transition-colors ${
                    active
                      ? "bg-white text-black"
                      : "text-zinc-400 hover:bg-white/[0.04] hover:text-white"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </span>
                  {badge && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-mono ${
                        active
                          ? "bg-black text-white"
                          : item.section === "reviews"
                            ? "bg-amber-500/20 text-amber-300"
                            : item.section === "inquiries"
                              ? "bg-blue-500/20 text-blue-300"
                              : "opacity-70"
                      }`}
                    >
                      {badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="mt-4 shrink-0 space-y-2 border-t border-white/[0.06] pt-4">
            <p className="truncate px-2 text-[11px] text-zinc-500">
              {currentAdmin.email}
            </p>
            <div className="flex flex-col items-stretch gap-2">
              <Link
                href="/leave-review"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-2 py-1 text-xs text-zinc-400 hover:text-white"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Review Form
              </Link>
              <Link
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-2 py-1 text-xs text-zinc-400 hover:text-white"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                View Live Portfolio
              </Link>
              <form action={logoutAction}>
                <button
                  type="submit"
                  className="flex w-full items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-medium text-red-400 transition-colors hover:bg-red-500/10"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </button>
              </form>
            </div>
          </div>
        </div>
      </aside>

      <main className="mx-auto w-full min-w-0 max-w-6xl flex-1 p-5 sm:p-8 lg:p-10">
        <div
          className={`mb-6 flex items-center gap-3 ${
            desktopSidebarOpen ? "lg:hidden" : ""
          }`}
        >
          <button
            type="button"
            aria-label="Open menu"
            onClick={() => {
              setSidebarOpen(true);
              setDesktopSidebarOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-white/[0.1] bg-[#09090D] px-3 py-2 text-xs font-medium text-zinc-300 transition hover:border-white/20 hover:text-white"
          >
            <Menu className="h-4 w-4 lg:hidden" />
            <PanelLeftOpen className="hidden h-4 w-4 lg:block" />
            Menu
          </button>
        </div>
        {children}
      </main>
    </div>
  );
}
