"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Star,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Quote,
  Sparkles,
  MessageSquarePlus,
} from "lucide-react";
import { CLIENT_REVIEWS, type ClientReview } from "../../data/reviews";

export default function ReviewsCarousel({
  reviews,
}: {
  reviews: ClientReview[];
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const displayReviews =
    reviews.length > 0 ? reviews : CLIENT_REVIEWS;

  const handlePrev = () => {
    setActiveIndex((prev) =>
      prev === 0 ? displayReviews.length - 1 : prev - 1
    );
  };

  const handleNext = () => {
    setActiveIndex((prev) =>
      prev === displayReviews.length - 1 ? 0 : prev + 1
    );
  };

  const visibleCount = Math.min(3, displayReviews.length);
  const visibleReviews = Array.from({ length: visibleCount }, (_, offset) => {
    return displayReviews[(activeIndex + offset) % displayReviews.length];
  });

  const averageRating = (
    displayReviews.reduce((sum, item) => sum + item.rating, 0) /
    displayReviews.length
  ).toFixed(1);

  return (
    <section
      id="reviews"
      className="relative py-24 sm:py-28 bg-[#030305] overflow-hidden border-t border-white/[0.06]"
    >
      {/* Subtle deep-blue ambient glow matching your lower sections */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 mx-auto h-[420px] w-[780px] rounded-full bg-blue-600/[0.07] blur-[130px]"
      />

      <div className="relative max-w-6xl mx-auto px-6">
        {/* Centered Header Matching Your Existing Section Typography */}
        <div className="text-center max-w-2xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] text-zinc-400 text-xs mb-4">
            <Sparkles className="w-3.5 h-3.5 text-blue-400" />
            <span>Client Feedback &amp; Verified Outcomes</span>
          </div>

          <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-white mb-3">
            Trusted by founders &amp; teams
          </h2>

          <p className="text-sm sm:text-base text-zinc-400 leading-relaxed">
            Real feedback from clients who partnered with me to build custom web
            applications, high-speed storefronts, and scalable software systems.
          </p>
        </div>

        {/* Top Control & Aggregate Rating Bar (Matches your Services carousel header) */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3 px-4 py-2 rounded-full bg-[#0A0A0E] border border-white/[0.08]">
            <div className="flex items-center gap-1 text-amber-400">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
              ))}
            </div>
            <span className="text-xs font-medium text-zinc-200">
              {averageRating} Average
            </span>
            <span className="text-zinc-600">•</span>
            <span className="text-xs text-zinc-400">
              {displayReviews.length} Reviews
            </span>
          </div>

          {/* Circular Prev/Next Buttons + Leave Review Link */}
          <div className="flex items-center gap-2">
            <Link
              href="/leave-review"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0D0D12] border border-white/[0.1] px-3.5 py-2 text-xs font-medium text-zinc-300 hover:text-white hover:border-white/25 transition-colors mr-1"
            >
              <MessageSquarePlus className="w-3.5 h-3.5 text-blue-400" />
              Leave a Review
            </Link>
            <button
              onClick={handlePrev}
              aria-label="Previous review"
              className="w-9 h-9 rounded-full bg-[#0D0D12] border border-white/[0.1] flex items-center justify-center text-zinc-400 hover:text-white hover:border-white/25 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={handleNext}
              aria-label="Next review"
              className="w-9 h-9 rounded-full bg-white text-black flex items-center justify-center hover:bg-zinc-200 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 3-Column Bento Review Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {visibleReviews.map((review) => (
            <article
              key={review.id}
              className="group relative flex flex-col justify-between rounded-2xl bg-[#09090D]/90 border border-white/[0.08] p-6 hover:border-blue-500/30 transition-all duration-300"
            >
              {/* Subtle top inner highlight */}
              <div className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />

              <div>
                {/* Card Top Row: Project Pill + Quote Icon */}
                <div className="flex items-center justify-between gap-2 mb-5">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-zinc-300 bg-white/[0.04] border border-white/[0.08] px-2.5 py-1 rounded-full">
                    <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                    {review.projectType}
                  </span>

                  <Quote className="w-4 h-4 text-zinc-600 group-hover:text-blue-400/70 transition-colors" />
                </div>

                {/* 5-Star Row */}
                <div className="flex items-center gap-1 mb-4">
                  {[...Array(review.rating)].map((_, i) => (
                    <Star
                      key={i}
                      className="w-3.5 h-3.5 fill-amber-400 text-amber-400"
                    />
                  ))}
                </div>

                {/* Review Quote */}
                <p className="text-sm text-zinc-300 leading-relaxed mb-6">
                  &ldquo;{review.quote}&rdquo;
                </p>
              </div>

              {/* Card Bottom: Metric Pill + Author Info */}
              <div>
                <div className="mb-4 px-3 py-1.5 rounded-lg bg-[#050508] border border-white/[0.06] flex items-center justify-between">
                  <span className="text-[11px] text-zinc-500">Outcome</span>
                  <span className="text-[11px] font-mono text-blue-400">
                    {review.metricBadge}
                  </span>
                </div>

                <div className="flex items-center gap-3 pt-3 border-t border-white/[0.06]">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500/20 to-indigo-500/10 border border-blue-400/20 flex items-center justify-center text-xs font-semibold text-blue-300">
                    {review.avatarInitials}
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-white leading-none mb-1">
                      {review.clientName}
                    </h3>
                    <p className="text-xs text-zinc-500">
                      {review.role}, {review.company}
                    </p>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Pagination Dots */}
        <div className="flex items-center justify-center gap-2 mt-8">
          {displayReviews.map((item, idx) => (
            <button
              key={item.id}
              onClick={() => setActiveIndex(idx)}
              aria-label={`Go to review ${idx + 1}`}
              className={`h-1.5 rounded-full transition-all ${
                idx === activeIndex
                  ? "w-6 bg-white"
                  : "w-1.5 bg-zinc-700 hover:bg-zinc-500"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
