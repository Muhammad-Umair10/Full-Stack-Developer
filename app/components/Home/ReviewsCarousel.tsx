"use client";

import { useEffect, useState } from "react";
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
import type { ClientReview } from "../../data/reviews";

function useVisibleReviewCount() {
  const [count, setCount] = useState(1);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 768px)");
    const sync = () => setCount(media.matches ? 3 : 1);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  return count;
}

export default function ReviewsCarousel({
  reviews,
}: {
  reviews: ClientReview[];
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const perPage = useVisibleReviewCount();
  const isFirst = activeIndex === 0;
  const isLast = reviews.length === 0 || activeIndex >= reviews.length - 1;

  useEffect(() => {
    if (reviews.length <= 1 || paused || isLast) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => {
        if (prev >= reviews.length - 1) return prev;
        return prev + 1;
      });
    }, 5000);
    return () => window.clearInterval(timer);
  }, [reviews.length, paused, isLast]);

  if (reviews.length === 0) {
    return null;
  }

  const handlePrev = () => {
    setActiveIndex((prev) => Math.max(0, prev - 1));
  };

  const handleNext = () => {
    setActiveIndex((prev) => Math.min(reviews.length - 1, prev + 1));
  };

  const visibleCount = Math.min(perPage, reviews.length);
  const visibleReviews = Array.from({ length: visibleCount }, (_, offset) => {
    return reviews[(activeIndex + offset) % reviews.length];
  });

  const averageRating = (
    reviews.reduce((sum, item) => sum + item.rating, 0) / reviews.length
  ).toFixed(1);

  return (
    <section
      id="reviews"
      className="relative overflow-hidden border-t border-white/[0.06] bg-[#030305] py-24 sm:py-28"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setPaused(false);
        }
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-1/2 mx-auto h-[420px] w-[780px] -translate-y-1/2 rounded-full bg-blue-600/[0.07] blur-[130px]"
      />

      <div className="relative mx-auto max-w-6xl px-6">
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.04] px-3 py-1 text-xs text-zinc-400">
            <Sparkles className="h-3.5 w-3.5 text-blue-400" />
            <span>Client Feedback &amp; Verified Outcomes</span>
          </div>

          <h2 className="mb-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Trusted by founders &amp; teams
          </h2>

          <p className="text-sm leading-relaxed text-zinc-400 sm:text-base">
            Real feedback from clients who partnered with me to build custom web
            applications, high-speed storefronts, and scalable software systems.
          </p>
        </div>

        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 rounded-full border border-white/[0.08] bg-[#0A0A0E] px-4 py-2">
            <div className="flex items-center gap-1 text-amber-400">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="h-3.5 w-3.5 fill-amber-400" />
              ))}
            </div>
            <span className="text-xs font-medium text-zinc-200">
              {averageRating} Average
            </span>
            <span className="text-zinc-600">•</span>
            <span className="text-xs text-zinc-400">
              {reviews.length} {reviews.length === 1 ? "Review" : "Reviews"}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/leave-review"
              className="mr-1 inline-flex items-center gap-1.5 rounded-full border border-white/[0.1] bg-[#0D0D12] px-3.5 py-2 text-xs font-medium text-zinc-300 transition-colors hover:border-white/25 hover:text-white"
            >
              <MessageSquarePlus className="h-3.5 w-3.5 text-blue-400" />
              Leave a Review
            </Link>
            {reviews.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={handlePrev}
                  disabled={isFirst}
                  aria-label="Previous review"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/[0.1] bg-[#0D0D12] text-zinc-400 transition-colors hover:border-white/25 hover:text-white disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-white/[0.1] disabled:hover:text-zinc-400"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  disabled={isLast}
                  aria-label="Next review"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-black transition-colors hover:bg-zinc-200 disabled:cursor-not-allowed disabled:bg-white/40 disabled:text-black/50 disabled:hover:bg-white/40"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </>
            )}
          </div>
        </div>

        <div
          className={`grid gap-5 ${
            visibleCount === 1 ? "grid-cols-1" : "grid-cols-1 md:grid-cols-3"
          }`}
        >
          {visibleReviews.map((review) => (
            <article
              key={`${review.id}-${activeIndex}`}
              className="group relative flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#09090D]/90 p-6 transition-all duration-300 hover:border-blue-500/30"
            >
              <div className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />

              <div>
                <div className="mb-5 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.04] px-2.5 py-1 text-[11px] font-medium text-zinc-300">
                    <CheckCircle2 className="h-3 w-3 text-emerald-400" />
                    {review.projectType}
                  </span>

                  <Quote className="h-4 w-4 text-zinc-600 transition-colors group-hover:text-blue-400/70" />
                </div>

                <div className="mb-4 flex items-center gap-1">
                  {[...Array(review.rating)].map((_, i) => (
                    <Star
                      key={i}
                      className="h-3.5 w-3.5 fill-amber-400 text-amber-400"
                    />
                  ))}
                </div>

                <p className="mb-6 text-sm leading-relaxed text-zinc-300">
                  &ldquo;{review.quote}&rdquo;
                </p>
              </div>

              <div>
                <div className="mb-4 flex items-center justify-between rounded-lg border border-white/[0.06] bg-[#050508] px-3 py-1.5">
                  <span className="text-[11px] text-zinc-500">Outcome</span>
                  <span className="font-mono text-[11px] text-blue-400">
                    {review.metricBadge}
                  </span>
                </div>

                <div className="flex items-center gap-3 border-t border-white/[0.06] pt-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full border border-blue-400/20 bg-gradient-to-br from-blue-500/20 to-indigo-500/10 text-xs font-semibold text-blue-300">
                    {review.avatarInitials}
                  </div>
                  <div>
                    <h3 className="mb-1 text-sm leading-none font-medium text-white">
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

        {reviews.length > 1 && (
          <div className="mt-8 flex items-center justify-center gap-2">
            {reviews.map((item, idx) => (
              <button
                key={item.id}
                type="button"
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
        )}
      </div>
    </section>
  );
}
