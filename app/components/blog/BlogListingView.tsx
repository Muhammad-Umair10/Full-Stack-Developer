import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { BlogPostData } from "../../lib/blogDefaults";
import BlogCard from "./BlogCard";

export default function BlogListingView({ posts }: { posts: BlogPostData[] }) {
  const [featured, ...rest] = posts;

  return (
    <div className="relative mx-auto w-full max-w-[1900px] px-4 pb-20 pt-28 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-300">
          Blog
        </p>
        <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
          Notes on building modern web products
        </h1>
        <p className="mt-4 text-base text-zinc-400 sm:text-lg">
          Practical writing on Next.js, CMS workflows, performance, and shipping
          client work with clarity.
        </p>
      </div>

      {featured && (
        <Link
          href={`/blog/${featured.slug}`}
          className="group relative mt-12 block overflow-hidden rounded-[1.75rem] border border-white/10"
        >
          <div className="relative min-h-[320px] sm:min-h-[420px]">
            {featured.coverImageUrl ? (
              <Image
                src={featured.coverImageUrl}
                alt={featured.title}
                fill
                priority
                unoptimized={featured.coverImageUrl.startsWith("data:")}
                className="object-cover transition duration-700 group-hover:scale-[1.02]"
                sizes="100vw"
              />
            ) : (
              <div className="absolute inset-0 bg-zinc-900" />
            )}
            <div className="absolute inset-0 bg-gradient-to-r from-black via-black/75 to-black/20" />
            <div className="relative flex h-full min-h-[320px] flex-col justify-end p-6 sm:min-h-[420px] sm:p-10 lg:max-w-2xl">
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-sky-300">
                Featured
              </span>
              <h2 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-4xl">
                {featured.title}
              </h2>
              <p className="mt-3 line-clamp-3 text-sm text-zinc-300 sm:text-base">
                {featured.description}
              </p>
              <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-white">
                Read article
                <ArrowUpRight className="h-4 w-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </span>
            </div>
          </div>
        </Link>
      )}

      <div className="mt-14">
        <h2 className="text-xl font-semibold text-white sm:text-2xl">
          Recent blog posts
        </h2>
        {rest.length === 0 && !featured ? (
          <p className="mt-6 text-sm text-zinc-500">
            No published posts yet. Check back soon.
          </p>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {(rest.length ? rest : []).map((post) => (
              <BlogCard key={post.id} post={post} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
