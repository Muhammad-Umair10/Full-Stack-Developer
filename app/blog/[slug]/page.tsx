import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Header from "../../components/header";
import Footer from "../../components/footer";
import CanvasBackground from "../../components/ui/CanvasBackground";
import BlogArticleView from "../../components/blog/BlogArticleView";
import { getBlogPostBySlug, getPublishedBlogPosts } from "../../lib/blog";
import { getHomeContent } from "../../lib/siteContent";

type BlogDetailProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const posts = await getPublishedBlogPosts();
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: BlogDetailProps): Promise<Metadata> {
  const { slug } = await params;
  const [post, { site }] = await Promise.all([
    getBlogPostBySlug(slug),
    getHomeContent(),
  ]);

  if (!post) {
    return { title: `Blog | ${site.mainHeading}` };
  }

  const title = post.title.slice(0, 60);
  const description = post.description.slice(0, 160);
  const image = post.coverImageUrl || undefined;

  return {
    title,
    description,
    keywords: post.keywords,
    openGraph: {
      title,
      description,
      type: "article",
      images: image ? [{ url: image }] : undefined,
    },
    twitter: {
      card: image ? "summary_large_image" : "summary",
      title,
      description,
      images: image ? [image] : undefined,
    },
  };
}

export default async function BlogDetailPage({ params }: BlogDetailProps) {
  const { slug } = await params;
  const [post, { site }] = await Promise.all([
    getBlogPostBySlug(slug),
    getHomeContent(),
  ]);

  if (!post) notFound();

  return (
    <div className="relative isolate min-h-screen overflow-x-hidden bg-black text-white">
      <CanvasBackground />
      <Header site={site} />
      <main className="relative z-10">
        <BlogArticleView post={post} brandName={site.mainHeading} />
      </main>
      <Footer site={site} />
    </div>
  );
}
