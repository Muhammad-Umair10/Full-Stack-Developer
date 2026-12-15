"use client";

import Link from "next/link";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Eye } from "lucide-react";
import type { BlogPostData } from "../../lib/blogDefaults";

export default function BlogAnalyticsCards({
  posts,
  showManageLink = false,
}: {
  posts: BlogPostData[];
  showManageLink?: boolean;
}) {
  const viewsByPost = [...posts]
    .map((post) => ({
      id: post.id,
      title: post.title.slice(0, 18) + (post.title.length > 18 ? "…" : ""),
      fullTitle: post.title,
      views: post.viewCount,
    }))
    .sort((a, b) => b.views - a.views);

  const topPost =
    [...posts].sort((a, b) => b.viewCount - a.viewCount)[0] ?? null;
  const totalViews = posts.reduce((sum, post) => sum + post.viewCount, 0);
  const publishedCount = posts.filter((post) => post.status === "published")
    .length;
  const draftCount = posts.filter((post) => post.status === "draft").length;

  return (
    <div className="space-y-4">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-white">Blog analytics</h2>
          <p className="text-xs text-zinc-500">
            Clicks/views across published and draft posts.
          </p>
        </div>
        {showManageLink && (
          <Link
            href="/admin/blog"
            className="text-xs text-sky-300 hover:text-sky-200"
          >
            Manage blog →
          </Link>
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-white/[0.08] bg-[#09090D] p-5">
          <p className="text-[11px] uppercase tracking-[0.14em] text-zinc-500">
            Total views
          </p>
          <p className="mt-2 text-3xl font-semibold text-white">{totalViews}</p>
          <p className="mt-1 text-xs text-zinc-500">
            {publishedCount} published · {draftCount} drafts
          </p>
        </div>
        <div className="rounded-2xl border border-amber-500/20 bg-amber-500/5 p-5 lg:col-span-2">
          <p className="text-[11px] uppercase tracking-[0.14em] text-amber-200/80">
            Highest viewed blog
          </p>
          {topPost ? (
            <div className="mt-2 flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-semibold text-white">
                  {topPost.title}
                </h3>
                <p className="mt-1 text-xs text-zinc-400">
                  {topPost.viewCount} clicks/views · {topPost.status}
                </p>
              </div>
              <Eye className="h-5 w-5 shrink-0 text-amber-300" />
            </div>
          ) : (
            <p className="mt-2 text-sm text-zinc-500">No posts yet.</p>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-white/[0.08] bg-[#09090D] p-5">
        <h3 className="text-sm font-semibold text-white">Views by blog</h3>
        <div className="mt-4 h-64">
          {viewsByPost.length === 0 ? (
            <p className="text-xs text-zinc-500">No view data yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={viewsByPost}>
                <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                <XAxis
                  dataKey="title"
                  tick={{ fill: "#a1a1aa", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: "#a1a1aa", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  allowDecimals={false}
                />
                <Tooltip
                  cursor={{ fill: "rgba(255,255,255,0.04)" }}
                  contentStyle={{
                    background: "#09090D",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: 12,
                    color: "#fff",
                  }}
                  formatter={(value) => [value as number, "Views"]}
                  labelFormatter={(_, payload) =>
                    String(payload?.[0]?.payload?.fullTitle ?? "")
                  }
                />
                <Bar dataKey="views" fill="#38bdf8" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}
