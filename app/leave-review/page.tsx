import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import ReviewForm from "../components/ReviewForm";

export const metadata: Metadata = {
  title: "Leave a Review | Muhammad Umair",
  description:
    "Share feedback on working with Muhammad Umair on your custom web application, storefront, or software system.",
};

export default function LeaveReviewPage() {
  return (
    <main className="min-h-screen bg-[#030305] text-white py-16 px-6 flex items-center justify-center">
      <div className="w-full max-w-2xl space-y-5">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs text-zinc-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to portfolio
        </Link>

        <ReviewForm />
      </div>
    </main>
  );
}
