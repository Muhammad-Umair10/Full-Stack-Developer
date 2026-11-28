"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import {
  Star,
  Send,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Loader2,
} from "lucide-react";
import {
  submitReviewAction,
  type ReviewFormState,
} from "../actions/submitReview";

const PROJECT_TYPES = [
  "Full-Stack Web Application",
  "Headless E-Commerce / Storefront",
  "Enterprise ERP / Admin Dashboard",
  "Custom WordPress / WooCommerce",
  "Technical SEO & Performance Tuning",
];

const INITIAL_STATE: ReviewFormState = {
  success: false,
  message: "",
};

/**
 * Interactive client review submission form backed by a Next.js Server Action.
 */
export default function ReviewForm() {
  const [formKey, setFormKey] = useState(0);

  return (
    <ReviewFormInner
      key={formKey}
      onReset={() => setFormKey((prev) => prev + 1)}
    />
  );
}

function ReviewFormInner({ onReset }: { onReset: () => void }) {
  const [state, formAction, isPending] = useActionState(
    submitReviewAction,
    INITIAL_STATE
  );

  const [rating, setRating] = useState<number>(state.values?.rating ?? 5);
  const [hoveredRating, setHoveredRating] = useState<number>(0);
  const [quoteText, setQuoteText] = useState<string>(state.values?.quote ?? "");

  const activeStars = hoveredRating || rating;

  if (state.success) {
    return (
      <div className="rounded-2xl bg-[#09090D] border border-emerald-500/30 p-8 sm:p-10 text-center max-w-2xl mx-auto">
        <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mx-auto mb-4">
          <CheckCircle2 className="w-6 h-6" />
        </div>
        <h3 className="text-xl font-semibold text-white mb-2">
          Review Submitted
        </h3>
        <p className="text-sm text-zinc-400 max-w-md mx-auto mb-6">
          {state.message}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="text-xs font-medium bg-white text-black hover:bg-zinc-200 px-5 py-2.5 rounded-full transition-colors"
          >
            Thanks for your feedback!
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="relative rounded-2xl bg-[#09090D]/95 border border-white/[0.08] p-6 sm:p-8 max-w-2xl mx-auto w-full">
      {/* Subtle top edge highlight */}
      <div className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />

      {/* Form Header */}
      <div className="mb-6">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] text-zinc-400 text-xs mb-3">
          <Sparkles className="w-3.5 h-3.5 text-blue-400" />
          <span>Client Feedback</span>
        </div>
        <h1 className="text-2xl font-semibold text-white mb-1">
          Share your project experience
        </h1>
        <p className="text-sm text-zinc-400">
          Worked together on a web app, store, or custom system? Leave a quick
          review below.
        </p>
      </div>

      {/* Global Error Banner */}
      {state.message && !state.success && (
        <div
          role="alert"
          className="mb-6 flex items-center gap-2.5 rounded-xl bg-red-500/10 border border-red-500/20 px-4 py-3 text-xs text-red-300"
        >
          <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
          <span>{state.message}</span>
        </div>
      )}

      <form action={formAction} className="space-y-5">
        {/* Interactive Star Rating */}
        <div>
          <label className="block text-xs font-medium text-zinc-300 mb-2">
            Overall Rating <span className="text-blue-400">*</span>
          </label>
          <input type="hidden" name="rating" value={rating} />
          <div className="flex items-center gap-1.5">
            {[1, 2, 3, 4, 5].map((starValue) => {
              const filled = starValue <= activeStars;
              return (
                <button
                  key={starValue}
                  type="button"
                  onClick={() => setRating(starValue)}
                  onMouseEnter={() => setHoveredRating(starValue)}
                  onMouseLeave={() => setHoveredRating(0)}
                  aria-label={`Rate ${starValue} out of 5 stars`}
                  aria-pressed={starValue === rating}
                  className="p-1.5 rounded-lg bg-[#050508] border border-white/[0.08] hover:border-amber-400/40 transition-colors"
                >
                  <Star
                    className={`w-5 h-5 transition-colors ${
                      filled
                        ? "fill-amber-400 text-amber-400"
                        : "text-zinc-600"
                    }`}
                  />
                </button>
              );
            })}
            <span className="ml-2 text-xs font-mono text-zinc-400">
              {activeStars}.0 / 5.0
            </span>
          </div>
          {state.errors?.rating && (
            <p className="mt-1.5 text-xs text-red-400">{state.errors.rating}</p>
          )}
        </div>

        {/* Client Name & Role */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="clientName"
              className="block text-xs font-medium text-zinc-300 mb-1.5"
            >
              Your Name <span className="text-blue-400">*</span>
            </label>
            <input
              id="clientName"
              name="clientName"
              type="text"
              required
              defaultValue={state.values?.clientName ?? ""}
              placeholder="e.g. Mark Henderson"
              className="w-full rounded-xl bg-[#050508] border border-white/[0.08] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-blue-500/50 transition-colors"
            />
            {state.errors?.clientName && (
              <p className="mt-1 text-xs text-red-400">
                {state.errors.clientName}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="role"
              className="block text-xs font-medium text-zinc-300 mb-1.5"
            >
              Your Role / Title <span className="text-blue-400">*</span>
            </label>
            <input
              id="role"
              name="role"
              type="text"
              required
              defaultValue={state.values?.role ?? ""}
              placeholder="e.g. Founder & Director"
              className="w-full rounded-xl bg-[#050508] border border-white/[0.08] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-blue-500/50 transition-colors"
            />
            {state.errors?.role && (
              <p className="mt-1 text-xs text-red-400">{state.errors.role}</p>
            )}
          </div>
        </div>

        {/* Company & Project Type */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="company"
              className="block text-xs font-medium text-zinc-300 mb-1.5"
            >
              Company / Brand <span className="text-blue-400">*</span>
            </label>
            <input
              id="company"
              name="company"
              type="text"
              required
              defaultValue={state.values?.company ?? ""}
              placeholder="e.g. Brush Brothers AU"
              className="w-full rounded-xl bg-[#050508] border border-white/[0.08] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-blue-500/50 transition-colors"
            />
            {state.errors?.company && (
              <p className="mt-1 text-xs text-red-400">
                {state.errors.company}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="projectType"
              className="block text-xs font-medium text-zinc-300 mb-1.5"
            >
              Project Type <span className="text-blue-400">*</span>
            </label>
            <select
              id="projectType"
              name="projectType"
              defaultValue={state.values?.projectType ?? PROJECT_TYPES[0]}
              className="w-full rounded-xl bg-[#050508] border border-white/[0.08] px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500/50 transition-colors"
            >
              {PROJECT_TYPES.map((type) => (
                <option key={type} value={type} className="bg-[#09090D]">
                  {type}
                </option>
              ))}
            </select>
            {state.errors?.projectType && (
              <p className="mt-1 text-xs text-red-400">
                {state.errors.projectType}
              </p>
            )}
          </div>
        </div>

        {/* Optional Key Outcome / Highlight Metric */}
        <div>
          <label
            htmlFor="metricBadge"
            className="block text-xs font-medium text-zinc-300 mb-1.5"
          >
            Key Result or Highlight{" "}
            <span className="text-zinc-500 font-normal">(Optional)</span>
          </label>
          <input
            id="metricBadge"
            name="metricBadge"
            type="text"
            defaultValue={state.values?.metricBadge ?? ""}
            placeholder="e.g. 98/100 PageSpeed Score or Delivered Ahead of Schedule"
            className="w-full rounded-xl bg-[#050508] border border-white/[0.08] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-blue-500/50 transition-colors"
          />
        </div>

        {/* Review Message */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="quote"
              className="block text-xs font-medium text-zinc-300"
            >
              Your Review <span className="text-blue-400">*</span>
            </label>
            <span className="text-[11px] font-mono text-zinc-500">
              {quoteText.length} / 500
            </span>
          </div>
          <textarea
            id="quote"
            name="quote"
            rows={4}
            maxLength={500}
            required
            value={quoteText}
            onChange={(e) => setQuoteText(e.target.value)}
            placeholder="Share what we built together, how communication went, and the impact on your business..."
            className="w-full rounded-xl bg-[#050508] border border-white/[0.08] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-blue-500/50 transition-colors resize-none"
          />
          {state.errors?.quote && (
            <p className="mt-1 text-xs text-red-400">{state.errors.quote}</p>
          )}
        </div>

        {/* Submit Button */}
        <div className="pt-2 flex items-center justify-end">
          <button
            type="submit"
            disabled={isPending}
            className="inline-flex items-center gap-2 rounded-full bg-white text-black hover:bg-zinc-200 disabled:opacity-60 font-medium text-sm px-6 py-2.5 transition-colors"
          >
            {isPending ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Submitting...
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                Submit Review
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
