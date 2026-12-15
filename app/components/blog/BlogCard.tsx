import Image from "next/image";
import Link from "next/link";
import type { BlogPostData } from "../../lib/blogDefaults";

export default function BlogCard({ post }: { post: BlogPostData }) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] transition hover:border-white/25 hover:bg-white/[0.05]">
      <Link href={`/blog/${post.slug}`} className="block overflow-hidden">
        <div className="relative aspect-[16/10] bg-black/40">
          {post.coverImageUrl ? (
            <Image
              src={post.coverImageUrl}
              alt={post.title}
              fill
              unoptimized={post.coverImageUrl.startsWith("data:")}
              className="object-cover transition duration-500 group-hover:scale-[1.03]"
              sizes="(max-width: 768px) 100vw, 33vw"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-xs text-zinc-500">
              No cover image
            </div>
          )}
        </div>
      </Link>
      <div className="flex flex-1 flex-col p-5">
        {post.categories[0] && (
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-sky-300/90">
            {post.categories[0].name}
          </p>
        )}
        <h3 className="mt-2 text-lg font-semibold tracking-tight text-white transition group-hover:text-sky-200">
          <Link href={`/blog/${post.slug}`}>{post.title}</Link>
        </h3>
        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-zinc-400">
          {post.description}
        </p>
        <div className="mt-auto flex items-center gap-3 pt-5 text-xs text-zinc-500">
          <div className="relative h-7 w-7 overflow-hidden rounded-full border border-white/10 bg-white/[0.06]">
            {post.authorImageUrl ? (
              <Image
                src={post.authorImageUrl}
                alt=""
                fill
                unoptimized={post.authorImageUrl.startsWith("data:")}
                className="object-cover"
                sizes="28px"
              />
            ) : null}
          </div>
          <span className="font-medium text-zinc-300">
            {post.authorName || "Muhammad Umair"}
          </span>
          <span aria-hidden>·</span>
          <time dateTime={post.publishedAt || post.createdAt}>
            {post.publishedAt || post.createdAt}
          </time>
        </div>
      </div>
    </article>
  );
}
