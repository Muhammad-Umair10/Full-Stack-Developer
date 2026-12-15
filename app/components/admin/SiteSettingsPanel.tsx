"use client";

import { useState, useTransition } from "react";
import { Check, Globe, ImageIcon, Loader2, Save, Type, Upload } from "lucide-react";
import { saveSiteSettingsAction } from "../../actions/siteContentActions";
import type { LogoMode, SiteSettingsData } from "../../lib/siteContentDefaults";

const inputCls =
  "w-full rounded-xl bg-[#050508] border border-white/[0.08] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-blue-500/50";

function readImageFile(file: File, maxBytes = 1_500_000): Promise<string> {
  return new Promise((resolve, reject) => {
    if (file.size > maxBytes) {
      reject(new Error(`Image must be smaller than ${Math.round(maxBytes / 1000)} KB.`));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Could not read that image."));
    reader.readAsDataURL(file);
  });
}

const LOGO_OPTIONS: {
  mode: LogoMode;
  title: string;
  description: string;
  Icon: typeof Type;
}[] = [
  {
    mode: "text",
    title: "Text headings",
    description: "Show the main and primary headings as your wordmark.",
    Icon: Type,
  },
  {
    mode: "image",
    title: "Logo image",
    description: "Use an uploaded logo in the header and footer.",
    Icon: ImageIcon,
  },
];

export default function SiteSettingsPanel({
  initialSettings,
}: {
  initialSettings: SiteSettingsData;
}) {
  const [settings, setSettings] = useState(initialSettings);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const onLogoFile = async (file: File | undefined) => {
    if (!file) return;
    try {
      const url = await readImageFile(file);
      setSettings((current) => ({
        ...current,
        logoMode: "image",
        logoImageUrl: url,
      }));
      setError(null);
    } catch (readError) {
      setError(readError instanceof Error ? readError.message : "Could not read that image.");
    }
  };

  const onFaviconFile = async (file: File | undefined) => {
    if (!file) return;
    try {
      const url = await readImageFile(file, 512_000);
      setSettings((current) => ({
        ...current,
        faviconUrl: url,
      }));
      setError(null);
    } catch (readError) {
      setError(readError instanceof Error ? readError.message : "Could not read that favicon.");
    }
  };

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-white">Site identity</h1>
        <p className="mt-1 text-sm text-zinc-400">
          Choose how the brand appears, then set the browser favicon for every page.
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

      <div className="grid gap-4 rounded-2xl border border-white/[0.08] bg-[#09090D] p-5 md:grid-cols-2">
        <label className="block text-sm text-zinc-300">
          Main heading
          <input
            className={`${inputCls} mt-1.5`}
            value={settings.mainHeading}
            onChange={(event) =>
              setSettings((current) => ({ ...current, mainHeading: event.target.value }))
            }
          />
        </label>
        <label className="block text-sm text-zinc-300">
          Primary heading
          <input
            className={`${inputCls} mt-1.5`}
            value={settings.primaryHeading}
            onChange={(event) =>
              setSettings((current) => ({
                ...current,
                primaryHeading: event.target.value,
              }))
            }
          />
        </label>

        <div className="md:col-span-2">
          <p className="text-sm text-zinc-300">Logo style</p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {LOGO_OPTIONS.map(({ mode, title, description, Icon }) => {
              const selected = settings.logoMode === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() =>
                    setSettings((current) => ({ ...current, logoMode: mode }))
                  }
                  className={`relative rounded-2xl border p-4 text-left transition ${
                    selected
                      ? "border-blue-400/50 bg-blue-500/10 shadow-[0_0_0_1px_rgba(96,165,250,0.25)]"
                      : "border-white/[0.08] bg-[#050508] hover:border-white/20"
                  }`}
                >
                  <span
                    className={`absolute right-3 top-3 grid h-5 w-5 place-items-center rounded-full border ${
                      selected
                        ? "border-blue-400 bg-blue-500 text-white"
                        : "border-white/20 text-transparent"
                    }`}
                  >
                    <Check className="h-3 w-3" />
                  </span>
                  <span
                    className={`mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl border ${
                      selected
                        ? "border-blue-400/30 bg-blue-500/15 text-blue-300"
                        : "border-white/[0.08] bg-white/[0.03] text-zinc-400"
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="block text-sm font-medium text-white">{title}</span>
                  <span className="mt-1 block text-xs leading-relaxed text-zinc-400">
                    {description}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {settings.logoMode === "image" && (
          <div className="rounded-2xl border border-dashed border-white/[0.12] bg-[#050508] p-4 md:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-white">Logo image</p>
                <p className="mt-1 text-xs text-zinc-500">
                  PNG, JPG, WebP, or SVG. Keep it under 1.5 MB.
                </p>
              </div>
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-sm text-white transition hover:border-white/30">
                <Upload className="h-4 w-4" />
                Upload logo
                <input
                  type="file"
                  accept="image/*,.svg"
                  className="sr-only"
                  onChange={(event) => void onLogoFile(event.target.files?.[0])}
                />
              </label>
            </div>
            {settings.logoImageUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={settings.logoImageUrl}
                alt=""
                className="mt-4 h-12 w-auto rounded-lg bg-white/5 object-contain p-1"
              />
            )}
          </div>
        )}

        <div className="rounded-2xl border border-white/[0.08] bg-[#050508] p-4 md:col-span-2">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.03] text-zinc-300">
                <Globe className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-medium text-white">Favicon</p>
                <p className="mt-1 text-xs text-zinc-500">
                  Browser tab icon. Prefer a square PNG or ICO under 512 KB.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {settings.faviconUrl && (
                <button
                  type="button"
                  onClick={() =>
                    setSettings((current) => ({ ...current, faviconUrl: "" }))
                  }
                  className="rounded-full px-3 py-2 text-xs text-zinc-400 hover:text-white"
                >
                  Remove
                </button>
              )}
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-sm text-white transition hover:border-white/30">
                <Upload className="h-4 w-4" />
                Upload favicon
                <input
                  type="file"
                  accept="image/png,image/x-icon,image/vnd.microsoft.icon,image/svg+xml,image/webp,.ico"
                  className="sr-only"
                  onChange={(event) => void onFaviconFile(event.target.files?.[0])}
                />
              </label>
            </div>
          </div>
          {settings.faviconUrl ? (
            <div className="mt-4 flex items-center gap-3 rounded-xl border border-white/[0.08] bg-[#09090D] px-3 py-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={settings.faviconUrl}
                alt=""
                className="h-8 w-8 rounded object-contain"
              />
              <span className="text-xs text-zinc-400">
                Preview of the icon shown in browser tabs.
              </span>
            </div>
          ) : (
            <p className="mt-4 text-xs text-zinc-500">
              No custom favicon yet. The site will keep the default browser icon.
            </p>
          )}
        </div>
      </div>

      <button
        type="button"
        disabled={isPending}
        onClick={() => {
          setError(null);
          setMessage(null);
          startTransition(async () => {
            const result = await saveSiteSettingsAction(settings);
            if (!result.success) {
              setError(result.error ?? "Could not save site settings.");
              return;
            }
            setMessage("Site identity saved.");
          });
        }}
        className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-black disabled:opacity-60"
      >
        {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
        Save site settings
      </button>
    </section>
  );
}
