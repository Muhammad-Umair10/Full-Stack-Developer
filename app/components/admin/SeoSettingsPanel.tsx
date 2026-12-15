"use client";

import { useMemo, useRef, useState, useTransition } from "react";
import Image from "next/image";
import { ImageIcon, Loader2, Save, Upload, X } from "lucide-react";
import { savePageSeoAction } from "../../actions/seoActions";
import {
  SEO_KEYWORDS_MAX,
  SEO_META_DESCRIPTION_MAX,
  SEO_META_TITLE_MAX,
  type PageSeoData,
} from "../../lib/seoDefaults";

const inputCls =
  "w-full rounded-xl bg-[#050508] border border-white/[0.08] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-blue-500/50";

function Counter({ value, max }: { value: string; max: number }) {
  const len = value.length;
  const over = len > max;
  return (
    <span className={`text-[11px] ${over ? "text-red-300" : "text-zinc-500"}`}>
      {len}/{max}
    </span>
  );
}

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

export default function SeoSettingsPanel({
  initialPages,
}: {
  initialPages: PageSeoData[];
}) {
  const [pages, setPages] = useState(initialPages);
  const [selectedId, setSelectedId] = useState(initialPages[0]?.id ?? "home");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const selected = useMemo(
    () => pages.find((page) => page.id === selectedId) ?? pages[0],
    [pages, selectedId]
  );

  const patchSelected = (next: Partial<PageSeoData>) => {
    if (!selected) return;
    setPages((current) =>
      current.map((page) =>
        page.id === selected.id ? { ...page, ...next } : page
      )
    );
  };

  const onImageUpload = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    try {
      const dataUrl = await readImageFile(file);
      patchSelected({ twitterImageUrl: dataUrl });
      setMessage("Image ready — save page SEO to apply it.");
    } catch (uploadError) {
      setError(
        uploadError instanceof Error
          ? uploadError.message
          : "Could not upload that image."
      );
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  if (!selected) {
    return (
      <div className="rounded-2xl border border-white/[0.08] bg-[#09090D] p-8 text-center text-xs text-zinc-500">
        No SEO pages configured.
      </div>
    );
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-white">SEO & Social</h1>
          <p className="mt-1 text-xs text-zinc-400">
            Each public page has its own meta title, description, keywords, and
            Twitter/Open Graph image.
          </p>
        </div>
        <button
          type="button"
          disabled={isPending}
          onClick={() => {
            setError(null);
            setMessage(null);
            startTransition(async () => {
              const result = await savePageSeoAction(selected);
              if (!result.success || !result.data) {
                setError(result.error ?? "Could not save SEO settings.");
                return;
              }
              setPages((current) =>
                current.map((page) =>
                  page.id === result.data!.id ? result.data! : page
                )
              );
              setMessage(`Saved SEO for ${result.data.label}.`);
            });
          }}
          className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-black disabled:opacity-60"
        >
          {isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          Save page SEO
        </button>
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

      <div className="flex flex-wrap gap-2">
        {pages.map((page) => (
          <button
            key={page.id}
            type="button"
            onClick={() => setSelectedId(page.id)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-medium ${
              page.id === selected.id
                ? "bg-white text-black"
                : "border border-white/15 text-zinc-300"
            }`}
          >
            {page.label}
          </button>
        ))}
      </div>

      <div className="rounded-2xl border border-white/[0.08] bg-[#09090D] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-white">{selected.label}</h2>
            <p className="text-[11px] font-mono text-zinc-500">{selected.path}</p>
          </div>
        </div>

        <label className="block text-xs text-zinc-400">
          <span className="flex items-center justify-between gap-2">
            Meta title
            <Counter value={selected.metaTitle} max={SEO_META_TITLE_MAX} />
          </span>
          <input
            className={`${inputCls} mt-1.5`}
            maxLength={SEO_META_TITLE_MAX}
            value={selected.metaTitle}
            onChange={(e) => patchSelected({ metaTitle: e.target.value })}
            placeholder="Page title for search results"
          />
        </label>

        <label className="block text-xs text-zinc-400">
          <span className="flex items-center justify-between gap-2">
            Meta description
            <Counter
              value={selected.metaDescription}
              max={SEO_META_DESCRIPTION_MAX}
            />
          </span>
          <textarea
            rows={3}
            className={`${inputCls} mt-1.5 resize-none`}
            maxLength={SEO_META_DESCRIPTION_MAX}
            value={selected.metaDescription}
            onChange={(e) =>
              patchSelected({ metaDescription: e.target.value })
            }
            placeholder="Short summary shown in search and social previews"
          />
        </label>

        <label className="block text-xs text-zinc-400">
          <span className="flex items-center justify-between gap-2">
            Keywords
            <Counter value={selected.keywords} max={SEO_KEYWORDS_MAX} />
          </span>
          <input
            className={`${inputCls} mt-1.5`}
            maxLength={SEO_KEYWORDS_MAX}
            value={selected.keywords}
            onChange={(e) => patchSelected({ keywords: e.target.value })}
            placeholder="Comma-separated keywords"
          />
        </label>

        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-medium text-zinc-300">
                Twitter / Open Graph image
              </p>
              <p className="text-[11px] text-zinc-500">
                Recommended 1200×630. Used for Twitter cards and Open Graph
                previews.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.04] px-3 py-1.5 text-xs text-zinc-200 hover:bg-white/[0.1]">
                <Upload className="h-3.5 w-3.5" />
                {selected.twitterImageUrl ? "Upload new image" : "Upload image"}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => onImageUpload(e.target.files?.[0])}
                />
              </label>
              {selected.twitterImageUrl && (
                <button
                  type="button"
                  onClick={() => patchSelected({ twitterImageUrl: "" })}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-1.5 text-xs text-red-300"
                >
                  <X className="h-3.5 w-3.5" />
                  Remove
                </button>
              )}
            </div>
          </div>

          <div className="relative h-44 overflow-hidden rounded-xl border border-white/[0.1] bg-[#050508]">
            {selected.twitterImageUrl ? (
              <Image
                src={selected.twitterImageUrl}
                alt={`${selected.label} social preview`}
                fill
                unoptimized
                sizes="(max-width: 768px) 100vw, 640px"
                className="object-cover object-center"
              />
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-2 text-zinc-500">
                <ImageIcon className="h-6 w-6" />
                <span className="text-xs">No social image yet</span>
              </div>
            )}
          </div>

          <label className="block text-xs text-zinc-400">
            Image URL or path
            <input
              className={`${inputCls} mt-1.5`}
              value={
                selected.twitterImageUrl.startsWith("data:")
                  ? ""
                  : selected.twitterImageUrl
              }
              onChange={(e) =>
                patchSelected({ twitterImageUrl: e.target.value })
              }
              placeholder="/assets/hero-section.png or https://..."
            />
            {selected.twitterImageUrl.startsWith("data:") && (
              <span className="mt-1 block text-[11px] text-zinc-500">
                Uploaded image selected. Save to keep it, or paste a path to
                replace it.
              </span>
            )}
          </label>
        </div>
      </div>
    </section>
  );
}
