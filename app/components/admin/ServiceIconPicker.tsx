"use client";

import { useMemo, useState } from "react";
import { Search, Upload, X } from "lucide-react";
import { searchSimpleIcons } from "../../lib/simpleIconCatalog";
import { sanitizeSvg } from "../../lib/sanitizeSvg";
import { SERVICE_ICON_OPTIONS } from "../Home/serviceIcons";
import ServiceBadgeIcon, {
  getSimpleIconSlug,
} from "../Home/ServiceBadgeIcon";

export default function ServiceIconPicker({
  iconName,
  iconSvg,
  onChange,
}: {
  iconName: string;
  iconSvg: string;
  onChange: (next: { iconName: string; iconSvg: string }) => void;
}) {
  const [query, setQuery] = useState("");
  const [error, setError] = useState<string | null>(null);

  const presetMatches = useMemo(() => {
    const q = query.trim().toLowerCase();
    const entries = Object.entries(SERVICE_ICON_OPTIONS);
    if (!q) return entries;
    return entries.filter(
      ([key, { label }]) =>
        key.toLowerCase().includes(q) || label.toLowerCase().includes(q)
    );
  }, [query]);

  const simpleResults = useMemo(
    () => (query.trim() ? searchSimpleIcons(query).slice(0, 18) : []),
    [query]
  );

  const onSvgFile = async (file: File | undefined) => {
    if (!file) return;
    const text = await file.text();
    const svg = sanitizeSvg(text);
    if (!svg) {
      setError("Upload a plain SVG file without scripts.");
      return;
    }
    setError(null);
    setQuery("");
    onChange({ iconName: "custom", iconSvg: svg });
  };

  const selectedSimple = getSimpleIconSlug(iconName);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="block text-xs text-zinc-400">Top-Left Badge Icon</label>
        <div className="flex items-center gap-2">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white">
            <ServiceBadgeIcon
              iconName={iconName}
              iconSvg={iconSvg}
              className="h-4 w-4"
            />
          </span>
          {(iconSvg || selectedSimple) && (
            <button
              type="button"
              onClick={() =>
                onChange({ iconName: "MonitorSmartphone", iconSvg: "" })
              }
              className="inline-flex items-center gap-1 rounded-lg border border-white/[0.08] px-2 py-1 text-[11px] text-zinc-400 hover:text-white"
            >
              <X className="h-3 w-3" />
              Reset
            </button>
          )}
        </div>
      </div>

      <label className="relative block">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search presets or brand icons…"
          className="w-full rounded-xl border border-white/[0.08] bg-[#050508] py-2.5 pl-9 pr-3 text-xs text-white focus:outline-none focus:border-blue-500/50"
        />
      </label>

      {error && (
        <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
          {error}
        </p>
      )}

      <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
        {presetMatches.map(([key, { label, Icon }]) => {
          const selected = !iconSvg && iconName === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => onChange({ iconName: key, iconSvg: "" })}
              className={`flex flex-col items-center justify-center gap-1 rounded-xl border p-2 text-[10px] transition-colors ${
                selected
                  ? "border-blue-400 bg-blue-500/15 text-white"
                  : "border-white/[0.07] bg-[#050508] text-zinc-400 hover:text-white"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span className="w-full truncate text-center">{label}</span>
            </button>
          );
        })}
      </div>

      {query.trim() && (
        <div className="rounded-xl border border-white/[0.07] bg-[#050508] p-2">
          <p className="px-1 pb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-500">
            Brand icons
          </p>
          {simpleResults.length === 0 ? (
            <p className="px-2 py-2 text-xs text-zinc-500">No matching brand icons.</p>
          ) : (
            <div className="max-h-44 space-y-1 overflow-y-auto">
              {simpleResults.map((icon) => {
                const value = `si:${icon.slug}`;
                const selected = !iconSvg && iconName === value;
                return (
                  <button
                    key={`${icon.slug}-${icon.name}`}
                    type="button"
                    onClick={() => onChange({ iconName: value, iconSvg: "" })}
                    className={`flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left text-xs transition-colors ${
                      selected
                        ? "bg-blue-500/15 text-white"
                        : "text-zinc-300 hover:bg-white/5"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={`https://cdn.simpleicons.org/${icon.slug}/FFFFFF`}
                      alt=""
                      className="h-5 w-5"
                    />
                    {icon.name}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2 border-t border-white/[0.06] pt-3">
        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.04] px-3 py-1.5 text-xs text-zinc-200 hover:bg-white/[0.08]">
          <Upload className="h-3.5 w-3.5" />
          Upload custom SVG
          <input
            type="file"
            accept=".svg,image/svg+xml"
            className="hidden"
            onChange={(event) => {
              void onSvgFile(event.target.files?.[0]);
              event.currentTarget.value = "";
            }}
          />
        </label>
        {iconSvg ? (
          <span className="text-[11px] text-emerald-300">Custom SVG selected</span>
        ) : (
          <span className="text-[11px] text-zinc-500">
            Or pick a preset / search brand icons above
          </span>
        )}
      </div>
    </div>
  );
}
