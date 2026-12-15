"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Loader2,
  Pencil,
  Plus,
  Save,
  Trash2,
  Upload,
} from "lucide-react";
import {
  deleteBlogPostAction,
  saveBlogPostAction,
} from "../../actions/blogActions";
import {
  slugifyBlog,
  type BlogCategoryData,
  type BlogPostData,
  type BlogStatus,
} from "../../lib/blogDefaults";
import RichTextEditor from "./RichTextEditor";
import TagInput from "./TagInput";

const inputCls =
  "w-full rounded-xl bg-[#050508] border border-white/[0.08] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-blue-500/50";

function readImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (file.size > 1_500_000) {
      reject(new Error("Image must be smaller than 1.5 MB."));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Could not read that image."));
    reader.readAsDataURL(file);
  });
}

const emptyPost = (): Omit<BlogPostData, "id"> & { id?: string } => ({
  title: "",
  slug: "",
  description: "",
  contentHtml: "<p></p>",
  coverImageUrl: "",
  keywords: [],
  status: "draft",
  viewCount: 0,
  authorName: "",
  authorImageUrl: "",
  publishedAt: null,
  createdAt: "",
  updatedAt: "",
  categoryIds: [],
  categories: [],
});

export default function BlogSettingsPanel({
  initialPosts,
  initialCategories,
}: {
  initialPosts: BlogPostData[];
  initialCategories: BlogCategoryData[];
}) {
  const [posts, setPosts] = useState(initialPosts);
  const [editorOpen, setEditorOpen] = useState(false);
  const [draft, setDraft] = useState(emptyPost());
  const [editingId, setEditingId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const openCreate = () => {
    setEditingId(null);
    setDraft(emptyPost());
    setEditorOpen(true);
  };

  const openEdit = (post: BlogPostData) => {
    setEditingId(post.id);
    setDraft({ ...post });
    setEditorOpen(true);
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-white">Blog</h1>
          <p className="mt-1 text-xs text-zinc-400">
            Publish articles and manage draft/published status. Author details
            live on the{" "}
            <Link href="/admin/users" className="text-sky-300 hover:underline">
              Users
            </Link>{" "}
            page.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/blog/categories"
            className="rounded-full border border-white/15 px-4 py-2 text-xs text-zinc-300"
          >
            Categories page
          </Link>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-semibold text-black"
          >
            <Plus className="h-3.5 w-3.5" />
            New post
          </button>
        </div>
      </div>

      {error && (
        <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </p>
      )}
      {message && (
        <p className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
          {message}
        </p>
      )}

      {editorOpen && (
        <form
          className="space-y-4 rounded-2xl border border-blue-500/30 bg-[#09090D] p-5"
          onSubmit={(e) => {
            e.preventDefault();
            setError(null);
            setMessage(null);
            startTransition(async () => {
              const result = await saveBlogPostAction({
                id: editingId ?? undefined,
                title: draft.title,
                slug: draft.slug,
                description: draft.description,
                contentHtml: draft.contentHtml,
                coverImageUrl: draft.coverImageUrl,
                keywords: draft.keywords,
                status: draft.status,
                categoryIds: draft.categoryIds,
              });
              if (!result.success || !result.data) {
                setError(result.error ?? "Could not save post.");
                return;
              }
              setPosts((current) => {
                if (editingId) {
                  return current.map((item) =>
                    item.id === editingId ? result.data! : item
                  );
                }
                return [result.data!, ...current];
              });
              setEditorOpen(false);
              setEditingId(null);
              setDraft(emptyPost());
              setMessage("Blog post saved.");
            });
          }}
        >
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-sm font-semibold text-white">
              {editingId ? "Edit post" : "New post"}
            </h2>
            <button
              type="button"
              onClick={() => {
                setEditorOpen(false);
                setEditingId(null);
              }}
              className="text-xs text-zinc-400 hover:text-white"
            >
              Close
            </button>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            <label className="block text-xs text-zinc-400 md:col-span-2">
              Title (also used as meta title)
              <input
                className={`${inputCls} mt-1.5`}
                value={draft.title}
                maxLength={60}
                required
                onChange={(e) =>
                  setDraft((current) => ({
                    ...current,
                    title: e.target.value,
                    slug: editingId
                      ? current.slug
                      : slugifyBlog(e.target.value),
                  }))
                }
              />
              <span className="mt-1 block text-[11px] text-zinc-500">
                {draft.title.length}/60
              </span>
            </label>
            <label className="block text-xs text-zinc-400">
              Slug
              <input
                className={`${inputCls} mt-1.5 font-mono text-xs`}
                value={draft.slug}
                onChange={(e) =>
                  setDraft((current) => ({
                    ...current,
                    slug: slugifyBlog(e.target.value),
                  }))
                }
                required
              />
            </label>
            <label className="block text-xs text-zinc-400">
              Status
              <select
                className={`${inputCls} mt-1.5`}
                value={draft.status}
                onChange={(e) =>
                  setDraft((current) => ({
                    ...current,
                    status: e.target.value as BlogStatus,
                  }))
                }
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </label>
            <label className="block text-xs text-zinc-400 md:col-span-2">
              Description (also used as meta description)
              <textarea
                rows={3}
                className={`${inputCls} mt-1.5 resize-none`}
                maxLength={160}
                value={draft.description}
                required
                onChange={(e) =>
                  setDraft((current) => ({
                    ...current,
                    description: e.target.value,
                  }))
                }
              />
              <span className="mt-1 block text-[11px] text-zinc-500">
                {draft.description.length}/160
              </span>
            </label>
            <div className="text-xs text-zinc-400 md:col-span-2">
              Keywords tags
              <div className="mt-1.5">
                <TagInput
                  value={draft.keywords}
                  onChange={(keywords) =>
                    setDraft((current) => ({ ...current, keywords }))
                  }
                />
              </div>
            </div>
          </div>

          <div className="space-y-3 rounded-xl border border-white/[0.08] bg-black/20 p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-medium text-zinc-300">Main image</p>
                <p className="text-[11px] text-zinc-500">
                  Upload a cover, or paste a path/URL below.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.04] px-3 py-1.5 text-xs text-white hover:bg-white/[0.1]">
                  <Upload className="h-3.5 w-3.5" />
                  {draft.coverImageUrl ? "Upload new image" : "Upload image"}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      try {
                        const dataUrl = await readImageFile(file);
                        setDraft((current) => ({
                          ...current,
                          coverImageUrl: dataUrl,
                        }));
                      } catch (uploadError) {
                        setError(
                          uploadError instanceof Error
                            ? uploadError.message
                            : "Upload failed."
                        );
                      } finally {
                        e.target.value = "";
                      }
                    }}
                  />
                </label>
                {draft.coverImageUrl && (
                  <button
                    type="button"
                    onClick={() =>
                      setDraft((current) => ({
                        ...current,
                        coverImageUrl: "",
                      }))
                    }
                    className="rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-1.5 text-xs text-red-300"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
            <div className="relative h-44 overflow-hidden rounded-xl border border-white/10 bg-black/30">
              {draft.coverImageUrl ? (
                <Image
                  src={draft.coverImageUrl}
                  alt=""
                  fill
                  unoptimized
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-xs text-zinc-500">
                  No cover image yet
                </div>
              )}
            </div>
            <label className="block text-xs text-zinc-400">
              Image URL or path
              <input
                className={`${inputCls} mt-1.5`}
                placeholder="/assets/... or https://..."
                value={
                  draft.coverImageUrl.startsWith("data:")
                    ? ""
                    : draft.coverImageUrl
                }
                onChange={(e) =>
                  setDraft((current) => ({
                    ...current,
                    coverImageUrl: e.target.value,
                  }))
                }
              />
            </label>
          </div>

          <div>
            <p className="mb-2 text-xs text-zinc-400">Categories</p>
            <div className="flex flex-wrap gap-2">
              {initialCategories.map((category) => {
                const checked = draft.categoryIds.includes(category.id);
                return (
                  <label
                    key={category.id}
                    className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs ${
                      checked
                        ? "border-white bg-white text-black"
                        : "border-white/15 text-zinc-300"
                    }`}
                  >
                    <input
                      type="checkbox"
                      className="sr-only"
                      checked={checked}
                      onChange={() =>
                        setDraft((current) => ({
                          ...current,
                          categoryIds: checked
                            ? current.categoryIds.filter(
                                (id) => id !== category.id
                              )
                            : [...current.categoryIds, category.id],
                        }))
                      }
                    />
                    {category.name}
                  </label>
                );
              })}
            </div>
            {initialCategories.length === 0 && (
              <p className="mt-2 text-[11px] text-zinc-500">
                Create categories on the{" "}
                <Link href="/admin/blog/categories" className="text-sky-300">
                  categories page
                </Link>
                .
              </p>
            )}
          </div>

          <div>
            <p className="mb-2 text-xs text-zinc-400">
              Rich text content — use the image icon in the toolbar to upload
              inline images
            </p>
            <RichTextEditor
              value={draft.contentHtml}
              onChange={(contentHtml) =>
                setDraft((current) => ({ ...current, contentHtml }))
              }
              onError={setError}
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditorOpen(false)}
              className="rounded-xl px-4 py-2 text-xs text-zinc-400"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-500 px-5 py-2 text-xs font-semibold text-white disabled:opacity-60"
            >
              {isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              Save post
            </button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {posts.length === 0 ? (
          <div className="rounded-2xl border border-white/[0.08] bg-[#09090D] p-8 text-center text-xs text-zinc-500">
            No blog posts yet.
          </div>
        ) : (
          posts.map((post) => (
            <div
              key={post.id}
              className="flex flex-col gap-4 rounded-2xl border border-white/[0.08] bg-[#09090D] p-4 sm:flex-row sm:items-center"
            >
              <div className="relative h-20 w-full shrink-0 overflow-hidden rounded-xl border border-white/10 bg-black/30 sm:w-32">
                {post.coverImageUrl ? (
                  <Image
                    src={post.coverImageUrl}
                    alt=""
                    fill
                    unoptimized={post.coverImageUrl.startsWith("data:")}
                    className="object-cover"
                  />
                ) : null}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="truncate text-sm font-semibold text-white">
                    {post.title}
                  </h3>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] uppercase tracking-wide ${
                      post.status === "published"
                        ? "bg-emerald-500/15 text-emerald-300"
                        : "bg-zinc-500/20 text-zinc-300"
                    }`}
                  >
                    {post.status}
                  </span>
                </div>
                <p className="mt-1 line-clamp-2 text-xs text-zinc-400">
                  {post.description}
                </p>
                <p className="mt-2 text-[11px] text-zinc-500">
                  {post.viewCount} views · /blog/{post.slug}
                </p>
              </div>
              <div className="flex shrink-0 gap-2">
                <button
                  type="button"
                  onClick={() => openEdit(post)}
                  className="rounded-xl border border-white/10 p-2 text-zinc-300"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => {
                    setError(null);
                    startTransition(async () => {
                      const result = await deleteBlogPostAction(post.id);
                      if (!result.success) {
                        setError(result.error ?? "Could not delete post.");
                        return;
                      }
                      setPosts((current) =>
                        current.filter((item) => item.id !== post.id)
                      );
                      setMessage("Post deleted.");
                    });
                  }}
                  className="rounded-xl border border-red-500/20 bg-red-500/10 p-2 text-red-300"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
