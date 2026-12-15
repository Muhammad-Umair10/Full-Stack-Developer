"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import { Loader2, Save, Upload } from "lucide-react";
import { saveAuthorProfileAction } from "../../actions/siteContentActions";

const inputCls =
  "w-full rounded-xl bg-[#050508] border border-white/[0.08] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-blue-500/50";

function readImageFile(file: File, maxBytes = 1_500_000): Promise<string> {
  return new Promise((resolve, reject) => {
    if (file.size > maxBytes) {
      reject(
        new Error(`Image must be smaller than ${Math.round(maxBytes / 1000)} KB.`)
      );
      return;
    }
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Could not read that image."));
    reader.readAsDataURL(file);
  });
}

export default function UsersSettingsPanel({
  initialAuthorName,
  initialAuthorImageUrl,
}: {
  initialAuthorName: string;
  initialAuthorImageUrl: string;
}) {
  const [authorName, setAuthorName] = useState(initialAuthorName);
  const [authorImageUrl, setAuthorImageUrl] = useState(initialAuthorImageUrl);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-white">Users</h1>
        <p className="mt-1 text-sm text-zinc-400">
          Author name and photo shown on blog cards and article pages.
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

      <div className="space-y-4 rounded-2xl border border-white/[0.08] bg-[#09090D] p-5">
        <label className="block text-sm text-zinc-300">
          Author name
          <input
            className={`${inputCls} mt-1.5`}
            value={authorName}
            onChange={(e) => setAuthorName(e.target.value)}
            required
          />
        </label>

        <div className="space-y-2 rounded-xl border border-white/[0.08] bg-black/20 p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-medium text-zinc-300">Author image</p>
              <p className="text-[11px] text-zinc-500">
                Shown next to author info on the blog.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.04] px-3 py-1.5 text-xs text-white hover:bg-white/[0.1]">
                <Upload className="h-3.5 w-3.5" />
                {authorImageUrl ? "Upload new image" : "Upload user image"}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    try {
                      const dataUrl = await readImageFile(file);
                      setAuthorImageUrl(dataUrl);
                      setError(null);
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
              {authorImageUrl && (
                <button
                  type="button"
                  onClick={() => setAuthorImageUrl("")}
                  className="rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-1.5 text-xs text-red-300"
                >
                  Remove
                </button>
              )}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative h-14 w-14 overflow-hidden rounded-full border border-white/10 bg-black/40">
              {authorImageUrl ? (
                <Image
                  src={authorImageUrl}
                  alt=""
                  fill
                  unoptimized
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-[10px] text-zinc-500">
                  No photo
                </div>
              )}
            </div>
            <input
              className={`${inputCls} flex-1`}
              placeholder="/assets/... or https://..."
              value={authorImageUrl.startsWith("data:") ? "" : authorImageUrl}
              onChange={(e) => setAuthorImageUrl(e.target.value)}
            />
          </div>
        </div>
      </div>

      <button
        type="button"
        disabled={isPending}
        onClick={() => {
          setError(null);
          setMessage(null);
          startTransition(async () => {
            const result = await saveAuthorProfileAction({
              authorName,
              authorImageUrl,
            });
            if (!result.success) {
              setError(result.error ?? "Could not save author profile.");
              return;
            }
            setMessage("Author profile saved. Blog posts updated.");
          });
        }}
        className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-black disabled:opacity-60"
      >
        {isPending ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Save className="h-4 w-4" />
        )}
        Save author profile
      </button>
    </section>
  );
}
