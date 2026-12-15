"use client";

import { useState, useTransition } from "react";
import { Loader2, Plus, Save, Trash2 } from "lucide-react";
import { saveHeroSectionAction } from "../../actions/siteContentActions";
import {
  DEFAULT_HERO,
  type HeroCopy,
  type HeroSectionData,
  type HeroSlideData,
} from "../../lib/siteContentDefaults";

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

function CopyFields({
  value,
  onChange,
}: {
  value: HeroCopy;
  onChange: (patch: Partial<HeroCopy>) => void;
}) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <label className="block text-sm text-zinc-300">
        Eyebrow
        <input
          className={`${inputCls} mt-1.5`}
          value={value.eyebrow}
          onChange={(event) => onChange({ eyebrow: event.target.value })}
        />
      </label>
      <label className="block text-sm text-zinc-300 md:col-span-2">
        Heading
        <input
          className={`${inputCls} mt-1.5`}
          value={value.heading}
          onChange={(event) => onChange({ heading: event.target.value })}
        />
      </label>
      <label className="block text-sm text-zinc-300 md:col-span-2">
        Short description
        <textarea
          className={`${inputCls} mt-1.5 min-h-20`}
          value={value.shortDescription}
          onChange={(event) => onChange({ shortDescription: event.target.value })}
        />
      </label>
      <label className="block text-sm text-zinc-300 md:col-span-2">
        Description
        <textarea
          className={`${inputCls} mt-1.5 min-h-20`}
          value={value.description}
          onChange={(event) => onChange({ description: event.target.value })}
        />
      </label>
      <label className="block text-sm text-zinc-300">
        Primary button text
        <input
          className={`${inputCls} mt-1.5`}
          value={value.primaryButtonLabel}
          onChange={(event) => onChange({ primaryButtonLabel: event.target.value })}
        />
      </label>
      <label className="block text-sm text-zinc-300">
        Primary button link
        <input
          className={`${inputCls} mt-1.5`}
          value={value.primaryButtonHref}
          onChange={(event) => onChange({ primaryButtonHref: event.target.value })}
        />
      </label>
      <label className="block text-sm text-zinc-300">
        Secondary button text
        <input
          className={`${inputCls} mt-1.5`}
          value={value.secondaryButtonLabel}
          onChange={(event) => onChange({ secondaryButtonLabel: event.target.value })}
        />
      </label>
      <label className="block text-sm text-zinc-300">
        Secondary button link
        <input
          className={`${inputCls} mt-1.5`}
          value={value.secondaryButtonHref}
          onChange={(event) => onChange({ secondaryButtonHref: event.target.value })}
        />
      </label>
      <ImageField
        label="Desktop image"
        url={value.desktopImageUrl}
        onUrl={(desktopImageUrl) => onChange({ desktopImageUrl })}
      />
      <ImageField
        label="Mobile image"
        url={value.mobileImageUrl}
        onUrl={(mobileImageUrl) => onChange({ mobileImageUrl })}
      />
    </div>
  );
}

function ImageField({
  label,
  url,
  onUrl,
}: {
  label: string;
  url: string;
  onUrl: (url: string) => void;
}) {
  const [localError, setLocalError] = useState<string | null>(null);
  return (
    <div className="text-sm text-zinc-300">
      <span>{label}</span>
      <input
        className={`${inputCls} mt-1.5`}
        value={url.startsWith("data:") ? "" : url}
        placeholder="Image URL or upload below"
        onChange={(event) => onUrl(event.target.value)}
      />
      <input
        type="file"
        accept="image/*"
        className="mt-2 block text-sm text-zinc-400"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (!file) return;
          void readImageFile(file)
            .then(onUrl)
            .catch((error: unknown) =>
              setLocalError(error instanceof Error ? error.message : "Could not read that image.")
            );
        }}
      />
      {localError && <p className="mt-1 text-xs text-red-300">{localError}</p>}
      {url && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt="" className="mt-2 h-24 w-full rounded-xl object-cover" />
      )}
    </div>
  );
}

export default function HeroSettingsPanel({
  initialHero,
  initialSlides,
}: {
  initialHero: HeroSectionData;
  initialSlides: HeroSlideData[];
}) {
  const [hero, setHero] = useState(initialHero);
  const [slides, setSlides] = useState(initialSlides);
  const [selectedId, setSelectedId] = useState(initialSlides[0]?.id ?? "");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const selected = slides.find((slide) => slide.id === selectedId) ?? slides[0];

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-white">Hero section</h1>
        <p className="mt-1 text-sm text-zinc-400">
          Keep one hero image, or turn the section into a slider. Desktop and mobile images are separate.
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

      <div className="flex flex-wrap gap-3">
        {(["single", "slider"] as const).map((mode) => (
          <button
            key={mode}
            type="button"
            onClick={() => setHero((current) => ({ ...current, mode }))}
            className={`rounded-full px-4 py-2 text-sm font-medium ${
              hero.mode === mode ? "bg-white text-black" : "bg-white/5 text-zinc-300"
            }`}
          >
            {mode === "single" ? "Single hero" : "Slider"}
          </button>
        ))}
      </div>

      {hero.mode === "single" ? (
        <div className="rounded-2xl border border-white/[0.08] bg-[#09090D] p-5">
          <CopyFields
            value={hero}
            onChange={(patch) => setHero((current) => ({ ...current, ...patch }))}
          />
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-[220px_1fr]">
          <div className="space-y-2">
            {slides.map((slide, index) => (
              <button
                key={slide.id}
                type="button"
                onClick={() => setSelectedId(slide.id)}
                className={`w-full rounded-xl px-3 py-2 text-left text-sm ${
                  selected?.id === slide.id ? "bg-white text-black" : "bg-white/5 text-zinc-300"
                }`}
              >
                Slide {index + 1}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                const id = crypto.randomUUID();
                setSlides((current) => [
                  ...current,
                  {
                    ...DEFAULT_HERO,
                    id,
                    sortOrder: current.length,
                  },
                ]);
                setSelectedId(id);
              }}
              className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-blue-300"
            >
              <Plus className="h-4 w-4" /> Add slide
            </button>
          </div>
          {selected && (
            <div className="rounded-2xl border border-white/[0.08] bg-[#09090D] p-5">
              <div className="mb-4 flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setSlides((current) => current.filter((slide) => slide.id !== selected.id));
                  }}
                  className="inline-flex items-center gap-2 text-sm text-red-300"
                >
                  <Trash2 className="h-4 w-4" /> Remove slide
                </button>
              </div>
              <CopyFields
                value={selected}
                onChange={(patch) =>
                  setSlides((current) =>
                    current.map((slide) =>
                      slide.id === selected.id ? { ...slide, ...patch } : slide
                    )
                  )
                }
              />
            </div>
          )}
        </div>
      )}

      <button
        type="button"
        disabled={isPending}
        onClick={() => {
          setError(null);
          setMessage(null);
          startTransition(async () => {
            const result = await saveHeroSectionAction(hero, slides);
            if (!result.success) {
              setError(result.error ?? "Could not save the hero.");
              return;
            }
            setMessage("Hero section saved.");
          });
        }}
        className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-black disabled:opacity-60"
      >
        {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
        Save hero
      </button>
    </section>
  );
}
