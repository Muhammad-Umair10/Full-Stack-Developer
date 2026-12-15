import type { Metadata } from "next";
import Header from "../components/header";
import Footer from "../components/footer";
import CanvasBackground from "../components/ui/CanvasBackground";
import BlogListingView from "../components/blog/BlogListingView";
import { getPublishedBlogPosts } from "../lib/blog";
import { getHomeContent } from "../lib/siteContent";
import { buildPageMetadata, getPageSeo } from "../lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const [{ site }, seo] = await Promise.all([
    getHomeContent(),
    getPageSeo("blog"),
  ]);
  return buildPageMetadata(seo, { siteName: site.mainHeading });
}

export default async function BlogPage() {
  const [{ site }, posts] = await Promise.all([
    getHomeContent(),
    getPublishedBlogPosts(),
  ]);

  return (
    <div className="relative isolate min-h-screen overflow-x-hidden bg-black text-white">
      <CanvasBackground />
      <Header site={site} />
      <main className="relative z-10">
        <BlogListingView posts={posts} />
      </main>
      <Footer site={site} />
    </div>
  );
}
