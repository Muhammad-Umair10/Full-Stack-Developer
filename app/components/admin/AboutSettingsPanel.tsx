"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import { Loader2, RotateCcw, Save, Upload } from "lucide-react";
import { saveAboutPageAction } from "../../actions/siteContentActions";
import {
  DEFAULT_ABOUT_PAGE,
  formatProfileFacts,
  parseProfileFacts,
  type AboutPageData,
} from "../../lib/aboutDefaults";
import {
  formatNamedPairs,
  parseNamedPairs,
} from "../../lib/serviceSerialize";

const inputCls =
  "w-full rounded-xl bg-[#050508] border border-white/[0.08] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-blue-500/50";

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block text-xs text-zinc-400">
      {label}
      <div className="mt-1.5">{children}</div>
    </label>
  );
}

function SectionCard({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-white/[0.08] bg-[#09090D] p-5 space-y-4">
      <div>
        <h2 className="text-sm font-semibold text-white">{title}</h2>
        <p className="mt-1 text-xs text-zinc-500">{description}</p>
      </div>
      {children}
    </div>
  );
}

export default function AboutSettingsPanel({
  initialAbout,
}: {
  initialAbout: AboutPageData;
}) {
  const [about, setAbout] = useState(initialAbout);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const patch = (next: Partial<AboutPageData>) => {
    setAbout((current) => ({ ...current, ...next }));
  };

  const onImageUpload = (file: File | undefined) => {
    if (!file) return;
    if (file.size > 1_500_000) {
      setError("Image must be smaller than 1.5 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        patch({ spaceImageUrl: reader.result });
        setError(null);
      }
    };
    reader.onerror = () => setError("Could not read that image.");
    reader.readAsDataURL(file);
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-white">About page</h1>
          <p className="mt-1 text-sm text-zinc-400">
            Control the `/about` page: hero copy, principles, background, working
            approach, and CTA.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setAbout(DEFAULT_ABOUT_PAGE);
              setMessage("Reset to defaults (click Save to persist).");
              setError(null);
            }}
            className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-sm text-zinc-200"
          >
            <RotateCcw className="h-4 w-4" />
            Reset defaults
          </button>
          <button
            type="button"
            disabled={isPending}
            onClick={() => {
              setError(null);
              setMessage(null);
              startTransition(async () => {
                const result = await saveAboutPageAction(about);
                if (!result.success) {
                  setError(result.error ?? "Could not save about page.");
                  return;
                }
                setMessage("About page saved and live on /about.");
              });
            }}
            className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-black disabled:opacity-60"
          >
            {isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            Save about page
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

      <SectionCard
        title="Hero"
        description="Opening eyebrow, heading, summary, body, and CTAs."
      >
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Eyebrow">
            <input
              className={inputCls}
              value={about.eyebrow}
              onChange={(e) => patch({ eyebrow: e.target.value })}
            />
          </Field>
          <Field label="Heading">
            <input
              className={inputCls}
              value={about.heading}
              onChange={(e) => patch({ heading: e.target.value })}
            />
          </Field>
          <Field label="Summary">
            <textarea
              rows={3}
              className={`${inputCls} resize-none`}
              value={about.summary}
              onChange={(e) => patch({ summary: e.target.value })}
            />
          </Field>
          <Field label="Body">
            <textarea
              rows={3}
              className={`${inputCls} resize-none`}
              value={about.body}
              onChange={(e) => patch({ body: e.target.value })}
            />
          </Field>
          <Field label="Primary CTA label">
            <input
              className={inputCls}
              value={about.primaryCtaLabel}
              onChange={(e) => patch({ primaryCtaLabel: e.target.value })}
            />
          </Field>
          <Field label="Primary CTA URL">
            <input
              className={inputCls}
              value={about.primaryCtaHref}
              onChange={(e) => patch({ primaryCtaHref: e.target.value })}
            />
          </Field>
          <Field label="Secondary CTA label">
            <input
              className={inputCls}
              value={about.secondaryCtaLabel}
              onChange={(e) => patch({ secondaryCtaLabel: e.target.value })}
            />
          </Field>
          <Field label="Secondary CTA URL">
            <input
              className={inputCls}
              value={about.secondaryCtaHref}
              onChange={(e) => patch({ secondaryCtaHref: e.target.value })}
            />
          </Field>
        </div>
      </SectionCard>

      <SectionCard
        title="Principles"
        description="Values section heading and items (Title — Description per line)."
      >
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Eyebrow">
            <input
              className={inputCls}
              value={about.valuesEyebrow}
              onChange={(e) => patch({ valuesEyebrow: e.target.value })}
            />
          </Field>
          <Field label="Heading">
            <input
              className={inputCls}
              value={about.valuesHeading}
              onChange={(e) => patch({ valuesHeading: e.target.value })}
            />
          </Field>
          <div className="md:col-span-2">
            <Field label="Subheading">
              <textarea
                rows={2}
                className={`${inputCls} resize-none`}
                value={about.valuesSubheading}
                onChange={(e) => patch({ valuesSubheading: e.target.value })}
              />
            </Field>
          </div>
          <div className="md:col-span-2">
            <Field label="Values (one per line: Title — Description)">
              <textarea
                rows={8}
                className={`${inputCls} resize-none font-mono text-xs`}
                value={formatNamedPairs(about.values)}
                onChange={(e) =>
                  patch({ values: parseNamedPairs(e.target.value) })
                }
              />
            </Field>
          </div>
        </div>
      </SectionCard>

      <SectionCard
        title="What I do"
        description="Section labels above the live services list on /about."
      >
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Eyebrow">
            <input
              className={inputCls}
              value={about.workEyebrow}
              onChange={(e) => patch({ workEyebrow: e.target.value })}
            />
          </Field>
          <Field label="Heading">
            <input
              className={inputCls}
              value={about.workHeading}
              onChange={(e) => patch({ workHeading: e.target.value })}
            />
          </Field>
          <div className="md:col-span-2">
            <Field label="Subheading">
              <textarea
                rows={2}
                className={`${inputCls} resize-none`}
                value={about.workSubheading}
                onChange={(e) => patch({ workSubheading: e.target.value })}
              />
            </Field>
          </div>
        </div>
      </SectionCard>

      <SectionCard
        title="Background"
        description="Space/background copy, image, and profile facts."
      >
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Eyebrow">
            <input
              className={inputCls}
              value={about.spaceEyebrow}
              onChange={(e) => patch({ spaceEyebrow: e.target.value })}
            />
          </Field>
          <Field label="Heading">
            <input
              className={inputCls}
              value={about.spaceHeading}
              onChange={(e) => patch({ spaceHeading: e.target.value })}
            />
          </Field>
          <Field label="Subheading">
            <textarea
              rows={2}
              className={`${inputCls} resize-none`}
              value={about.spaceSubheading}
              onChange={(e) => patch({ spaceSubheading: e.target.value })}
            />
          </Field>
          <Field label="Body">
            <textarea
              rows={2}
              className={`${inputCls} resize-none`}
              value={about.spaceBody}
              onChange={(e) => patch({ spaceBody: e.target.value })}
            />
          </Field>
          <div className="md:col-span-2 space-y-3">
            <Field label="Background image URL or path">
              <input
                className={inputCls}
                value={about.spaceImageUrl}
                onChange={(e) => patch({ spaceImageUrl: e.target.value })}
              />
            </Field>
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-white/15 px-3 py-2 text-xs text-white">
                <Upload className="h-3.5 w-3.5" />
                Upload image
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => onImageUpload(e.target.files?.[0])}
                />
              </label>
              {about.spaceImageUrl && (
                <div className="relative h-16 w-28 overflow-hidden rounded-lg border border-white/10">
                  <Image
                    src={about.spaceImageUrl}
                    alt=""
                    fill
                    unoptimized
                    className="object-cover"
                  />
                </div>
              )}
            </div>
          </div>
          <div className="md:col-span-2">
            <Field label="Profile facts (Title | Detail | Supporting text)">
              <textarea
                rows={5}
                className={`${inputCls} resize-none font-mono text-xs`}
                value={formatProfileFacts(about.profileFacts)}
                onChange={(e) =>
                  patch({ profileFacts: parseProfileFacts(e.target.value) })
                }
              />
            </Field>
          </div>
        </div>
      </SectionCard>

      <SectionCard
        title="How I work"
        description="Approach section and numbered items."
      >
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Eyebrow">
            <input
              className={inputCls}
              value={about.approachEyebrow}
              onChange={(e) => patch({ approachEyebrow: e.target.value })}
            />
          </Field>
          <Field label="Heading">
            <input
              className={inputCls}
              value={about.approachHeading}
              onChange={(e) => patch({ approachHeading: e.target.value })}
            />
          </Field>
          <div className="md:col-span-2">
            <Field label="Subheading">
              <textarea
                rows={2}
                className={`${inputCls} resize-none`}
                value={about.approachSubheading}
                onChange={(e) => patch({ approachSubheading: e.target.value })}
              />
            </Field>
          </div>
          <div className="md:col-span-2">
            <Field label="Approach items (Title — Description)">
              <textarea
                rows={6}
                className={`${inputCls} resize-none font-mono text-xs`}
                value={formatNamedPairs(about.approachItems)}
                onChange={(e) =>
                  patch({ approachItems: parseNamedPairs(e.target.value) })
                }
              />
            </Field>
          </div>
        </div>
      </SectionCard>

      <SectionCard title="Closing CTA" description="Final call-to-action block.">
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Heading">
            <input
              className={inputCls}
              value={about.ctaHeading}
              onChange={(e) => patch({ ctaHeading: e.target.value })}
            />
          </Field>
          <Field label="CTA label">
            <input
              className={inputCls}
              value={about.ctaLabel}
              onChange={(e) => patch({ ctaLabel: e.target.value })}
            />
          </Field>
          <Field label="Body">
            <textarea
              rows={3}
              className={`${inputCls} resize-none`}
              value={about.ctaBody}
              onChange={(e) => patch({ ctaBody: e.target.value })}
            />
          </Field>
          <Field label="CTA URL">
            <input
              className={inputCls}
              value={about.ctaHref}
              onChange={(e) => patch({ ctaHref: e.target.value })}
            />
          </Field>
        </div>
      </SectionCard>
    </section>
  );
}
