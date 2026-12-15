"use client";

import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { recordBlogViewAction } from "../../actions/blogActions";
import type { BlogPostData } from "../../lib/blogDefaults";

export default function BlogArticleView({
  post,
  brandName,
}: {
  post: BlogPostData;
  brandName: string;
}) {
  useEffect(() => {
    void recordBlogViewAction(post.slug);
  }, [post.slug]);

  const authorLabel = post.authorName || brandName;

  return (
    <article className="relative mx-auto w-full max-w-4xl px-4 pb-20 pt-28 sm:px-6 lg:px-8">
      

      <header className="mt-8 space-y-5">
      <div className="space-y-4 border-b border-white/10 py-4">
          <div className="flex flex-wrap items-center gap-3 text-sm text-zinc-400">
            <div className="relative h-11 w-11 overflow-hidden rounded-full border border-white/10 bg-white/[0.06]">
              {post.authorImageUrl ? (
                <Image
                  src={post.authorImageUrl}
                  alt={authorLabel}
                  fill
                  unoptimized={post.authorImageUrl.startsWith("data:")}
                  className="object-cover"
                  sizes="44px"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-xs font-semibold text-white">
                  {authorLabel
                    .split(" ")
                    .map((part) => part[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase()}
                </div>
              )}
            </div>
            <div>
              <p className="font-medium text-white">{authorLabel}</p>
              <p className="text-xs text-zinc-500">
                {post.publishedAt || post.createdAt}
                {post.viewCount > 0 ? ` · ${post.viewCount} views` : ""}
              </p>
            </div>
          </div>
          {post.keywords.length > 0 && (
            <div>
              <p className="text-[10px] uppercase tracking-[0.16em] text-zinc-500">
                Keywords
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {post.keywords.map((keyword) => (
                  <span
                    key={keyword}
                    className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-xs text-zinc-300"
                  >
                    {keyword}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
        {post.categories.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {post.categories.map((category) => (
              <span
                key={category.id}
                className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] font-medium uppercase tracking-[0.14em] text-sky-300"
              >
                {category.name}
              </span>
            ))}
          </div>
        )}
        <h1 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
          {post.title}
        </h1>
        <p className="max-w-3xl text-base leading-relaxed text-zinc-400 sm:text-lg">
          {post.description}
        </p>
        
      </header>

      <div
        className="blog-prose mt-8 text-[15px] leading-8 text-zinc-300 sm:text-base [&_a]:text-sky-300 [&_a]:underline-offset-2 hover:[&_a]:underline [&_blockquote]:my-6 [&_blockquote]:border-l-2 [&_blockquote]:border-sky-400/40 [&_blockquote]:pl-4 [&_blockquote]:text-zinc-400 [&_h2]:mb-3 [&_h2]:mt-10 [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:tracking-tight [&_h2]:text-white [&_h3]:mb-2 [&_h3]:mt-8 [&_h3]:text-xl [&_h3]:font-semibold [&_h3]:text-white [&_img]:my-6 [&_img]:h-auto [&_img]:max-w-full [&_img]:rounded-2xl [&_img]:border [&_img]:border-white/10 [&_li]:my-1.5 [&_ol]:my-4 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:my-4 [&_table]:my-6 [&_table]:w-full [&_table]:overflow-hidden [&_table]:rounded-xl [&_table]:border [&_table]:border-white/10 [&_td]:border [&_td]:border-white/10 [&_td]:px-3 [&_td]:py-2 [&_th]:border [&_th]:border-white/10 [&_th]:bg-white/[0.04] [&_th]:px-3 [&_th]:py-2 [&_th]:text-left [&_th]:text-white [&_ul]:my-4 [&_ul]:list-disc [&_ul]:pl-6"
        dangerouslySetInnerHTML={{ __html: post.contentHtml }}
      />
    </article>
  );
}
