"use client";

import { useMemo, useState, useTransition } from "react";
import { Loader2, Save, Search, Trash2, Upload } from "lucide-react";
import { saveTechnologiesAction } from "../../actions/siteContentActions";
import { searchSimpleIcons } from "../../lib/simpleIconCatalog";
import { sanitizeSvg } from "../../lib/sanitizeSvg";
import type { TechnologyIconData } from "../../lib/siteContentDefaults";

export default function TechnologySettingsPanel({
  initialIcons,
}: {
  initialIcons: TechnologyIconData[];
}) {
  const [icons, setIcons] = useState(initialIcons);
  const [query, setQuery] = useState("");
  const [svgName, setSvgName] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const results = useMemo(() => searchSimpleIcons(query).slice(0, 24), [query]);

  const addSimpleIcon = (name: string, slug: string) => {
    setIcons((current) => {
      if (current.some((icon) => icon.source === "simpleicons" && icon.slug === slug)) {
        return current;
      }
      return [
        ...current,
        {
          id: crypto.randomUUID(),
          sortOrder: current.length,
          name,
          source: "simpleicons",
          slug,
          svgMarkup: "",
        },
      ];
    });
  };

  const onSvgFile = async (file: File | undefined) => {
    if (!file) return;
    const text = await file.text();
    const svg = sanitizeSvg(text);
    if (!svg) {
      setError("Upload a plain SVG file without scripts.");
      return;
    }
    setIcons((current) => [
      ...current,
      {
        id: crypto.randomUUID(),
        sortOrder: current.length,
        name: svgName.trim() || file.name.replace(/\.svg$/i, ""),
        source: "svg",
        slug: "",
        svgMarkup: svg,
      },
    ]);
    setSvgName("");
    setError(null);
  };

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-white">Technology icons</h1>
        <p className="mt-1 text-sm text-zinc-400">
          Search the Simple Icons library used by this marquee, or upload your own SVG.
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

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-white/[0.08] bg-[#09090D] p-5">
          <label className="relative block text-sm text-zinc-300">
            Search Simple Icons
            <Search className="pointer-events-none absolute left-3 top-10 h-4 w-4 text-zinc-500" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Next.js, Laravel, MySQL..."
              className="mt-1.5 w-full rounded-xl border border-white/[0.08] bg-[#050508] py-2.5 pl-9 pr-3 text-sm text-white"
            />
          </label>
          <div className="mt-3 max-h-72 space-y-1 overflow-y-auto">
            {query.trim().length === 0 && (
              <p className="px-2 py-3 text-sm text-zinc-500">
                Type a name to search icons.
              </p>
            )}
            {query.trim().length > 0 && results.length === 0 && (
              <p className="px-2 py-3 text-sm text-zinc-500">No matching icons.</p>
            )}
            {results.map((icon) => (
              <button
                key={`${icon.slug}-${icon.name}`}
                type="button"
                onClick={() => addSimpleIcon(icon.name, icon.slug)}
                className="flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left text-sm text-zinc-200 hover:bg-white/5"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`https://cdn.simpleicons.org/${icon.slug}/FFFFFF`}
                  alt=""
                  className="h-6 w-6"
                />
                {icon.name}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-[#09090D] p-5">
          <label className="block text-sm text-zinc-300">
            SVG name
            <input
              value={svgName}
              onChange={(event) => setSvgName(event.target.value)}
              className="mt-1.5 w-full rounded-xl border border-white/[0.08] bg-[#050508] px-3.5 py-2.5 text-sm text-white"
            />
          </label>
          <label className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-sm text-white">
            <Upload className="h-4 w-4" />
            Upload SVG
            <input
              type="file"
              accept=".svg,image/svg+xml"
              className="sr-only"
              onChange={(event) => void onSvgFile(event.target.files?.[0])}
            />
          </label>
        </div>
      </div>

      <ul className="space-y-2">
        {icons.map((icon) => (
          <li
            key={icon.id}
            className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#09090D] px-3 py-2"
          >
            <span className="flex items-center gap-3 text-sm text-white">
              {icon.source === "svg" ? (
                <span
                  className="inline-flex h-6 w-6 items-center justify-center [&_svg]:h-6 [&_svg]:w-6 [&_svg]:fill-current"
                  dangerouslySetInnerHTML={{ __html: icon.svgMarkup }}
                />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={`https://cdn.simpleicons.org/${icon.slug}/FFFFFF`}
                  alt=""
                  className="h-6 w-6"
                />
              )}
              {icon.name}
            </span>
            <button
              type="button"
              aria-label={`Remove ${icon.name}`}
              onClick={() =>
                setIcons((current) => current.filter((item) => item.id !== icon.id))
              }
              className="text-red-300"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </li>
        ))}
      </ul>

      <button
        type="button"
        disabled={isPending}
        onClick={() => {
          setError(null);
          setMessage(null);
          startTransition(async () => {
            const result = await saveTechnologiesAction(icons);
            if (!result.success) {
              setError(result.error ?? "Could not save icons.");
              return;
            }
            setMessage("Technology icons saved.");
          });
        }}
        className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-black disabled:opacity-60"
      >
        {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
        Save icons
      </button>
    </section>
  );
}
