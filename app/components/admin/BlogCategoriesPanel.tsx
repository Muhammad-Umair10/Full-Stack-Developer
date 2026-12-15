"use client";

import { useState, useTransition } from "react";
import { Loader2, Plus, Save, Trash2 } from "lucide-react";
import {
  deleteBlogCategoryAction,
  saveBlogCategoryAction,
} from "../../actions/blogActions";
import { slugifyBlog, type BlogCategoryData } from "../../lib/blogDefaults";

const inputCls =
  "w-full rounded-xl bg-[#050508] border border-white/[0.08] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-blue-500/50";

export default function BlogCategoriesPanel({
  initialCategories,
}: {
  initialCategories: BlogCategoryData[];
}) {
  const [categories, setCategories] = useState(initialCategories);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const reset = () => {
    setEditingId(null);
    setName("");
    setSlug("");
  };

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-white">Blog categories</h1>
        <p className="mt-1 text-xs text-zinc-400">
          Manage categories linked to blog posts on a separate page.
        </p>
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

      <form
        className="grid gap-3 rounded-2xl border border-white/[0.08] bg-[#09090D] p-5 sm:grid-cols-[1fr_1fr_auto]"
        onSubmit={(e) => {
          e.preventDefault();
          setError(null);
          setMessage(null);
          startTransition(async () => {
            const result = await saveBlogCategoryAction({
              id: editingId ?? undefined,
              name,
              slug: slug || slugifyBlog(name),
              sortOrder: categories.length,
            });
            if (!result.success || !result.data) {
              setError(result.error ?? "Could not save category.");
              return;
            }
            setCategories((current) => {
              if (editingId) {
                return current.map((item) =>
                  item.id === editingId ? result.data! : item
                );
              }
              return [...current, result.data!];
            });
            reset();
            setMessage("Category saved.");
          });
        }}
      >
        <input
          className={inputCls}
          placeholder="Category name"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (!editingId) setSlug(slugifyBlog(e.target.value));
          }}
          required
        />
        <input
          className={inputCls}
          placeholder="slug"
          value={slug}
          onChange={(e) => setSlug(slugifyBlog(e.target.value))}
          required
        />
        <button
          type="submit"
          disabled={isPending}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-black disabled:opacity-60"
        >
          {isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : editingId ? (
            <Save className="h-4 w-4" />
          ) : (
            <Plus className="h-4 w-4" />
          )}
          {editingId ? "Update" : "Add"}
        </button>
      </form>

      <div className="space-y-2">
        {categories.map((category) => (
          <div
            key={category.id}
            className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-[#09090D] px-4 py-3"
          >
            <div>
              <p className="text-sm font-medium text-white">{category.name}</p>
              <p className="text-[11px] font-mono text-zinc-500">
                /{category.slug}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setEditingId(category.id);
                  setName(category.name);
                  setSlug(category.slug);
                }}
                className="rounded-lg border border-white/15 px-3 py-1.5 text-xs text-zinc-300"
              >
                Edit
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={() => {
                  setError(null);
                  startTransition(async () => {
                    const result = await deleteBlogCategoryAction(category.id);
                    if (!result.success) {
                      setError(result.error ?? "Could not delete category.");
                      return;
                    }
                    setCategories((current) =>
                      current.filter((item) => item.id !== category.id)
                    );
                    if (editingId === category.id) reset();
                    setMessage("Category deleted.");
                  });
                }}
                className="rounded-lg border border-red-500/20 bg-red-500/10 p-2 text-red-300"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
