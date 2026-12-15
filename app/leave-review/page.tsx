import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import ReviewForm from "../components/ReviewForm";
import { getHomeContent } from "../lib/siteContent";
import { buildPageMetadata, getPageSeo } from "../lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const [{ site }, seo] = await Promise.all([
    getHomeContent(),
    getPageSeo("leave-review"),
  ]);
  return buildPageMetadata(seo, { siteName: site.mainHeading });
}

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
