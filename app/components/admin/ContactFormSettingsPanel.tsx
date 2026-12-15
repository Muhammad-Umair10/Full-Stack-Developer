"use client";

import { useState, useTransition, type DragEvent } from "react";
import {
  Columns2,
  GripVertical,
  Loader2,
  Plus,
  RectangleHorizontal,
  Save,
  Trash2,
} from "lucide-react";
import { saveContactFormConfigAction } from "../../actions/contactActions";
import {
  DEFAULT_CONTACT_CONFIG,
  slugifyFieldKey,
  type ContactFieldType,
  type ContactFieldWidth,
  type ContactFormConfigData,
  type ContactFormField,
} from "../../lib/contactDefaults";

const inputCls =
  "w-full rounded-xl bg-[#050508] border border-white/[0.08] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-blue-500/50";

const FIELD_TYPES: ContactFieldType[] = [
  "text",
  "email",
  "tel",
  "textarea",
  "select",
];

const LOCKED_KEYS = new Set(["name", "email", "message", "service", "budget"]);

function reorderFields(
  fields: ContactFormField[],
  fromId: string,
  toId: string
): ContactFormField[] {
  if (fromId === toId) return fields;
  const fromIndex = fields.findIndex((field) => field.id === fromId);
  const toIndex = fields.findIndex((field) => field.id === toId);
  if (fromIndex < 0 || toIndex < 0) return fields;
  const next = [...fields];
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next.map((field, index) => ({ ...field, sortOrder: index }));
}

export default function ContactFormSettingsPanel({
  initialConfig,
}: {
  initialConfig: ContactFormConfigData;
}) {
  const [config, setConfig] = useState(initialConfig);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragId, setDragId] = useState<string | null>(null);
  const [overId, setOverId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const patch = (next: Partial<ContactFormConfigData>) => {
    setConfig((current) => ({ ...current, ...next }));
  };

  const updateField = (id: string, next: Partial<ContactFormField>) => {
    setConfig((current) => ({
      ...current,
      fields: current.fields.map((field) =>
        field.id === id ? { ...field, ...next } : field
      ),
    }));
  };

  const addField = () => {
    const index = config.fields.length + 1;
    const label = `Custom field ${index}`;
    setConfig((current) => ({
      ...current,
      fields: [
        ...current.fields,
        {
          id: `field-${Date.now()}`,
          key: slugifyFieldKey(label),
          label,
          type: "text",
          required: false,
          placeholder: "",
          options: [],
          width: "half",
          sortOrder: current.fields.length,
        },
      ],
    }));
  };

  const onDragStart = (event: DragEvent<HTMLDivElement>, id: string) => {
    setDragId(id);
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", id);
  };

  const onDragOver = (event: DragEvent<HTMLDivElement>, id: string) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
    if (overId !== id) setOverId(id);
  };

  const onDrop = (event: DragEvent<HTMLDivElement>, targetId: string) => {
    event.preventDefault();
    const sourceId = event.dataTransfer.getData("text/plain") || dragId;
    if (!sourceId) return;
    setConfig((current) => ({
      ...current,
      fields: reorderFields(current.fields, sourceId, targetId),
    }));
    setDragId(null);
    setOverId(null);
  };

  const setWidth = (id: string, width: ContactFieldWidth) => {
    updateField(id, { width });
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-white">Contact form builder</h2>
          <p className="mt-1 text-xs text-zinc-400">
            Drag fields to reorder, set half/full width, and edit select options under each select field.
          </p>
        </div>
        <button
          type="button"
          disabled={isPending}
          onClick={() => {
            setError(null);
            setMessage(null);
            startTransition(async () => {
              const result = await saveContactFormConfigAction(config);
              if (!result.success) {
                setError(result.error ?? "Could not save contact form.");
                return;
              }
              setMessage("Contact form saved and live on /contact.");
            });
          }}
          className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-black disabled:opacity-60"
        >
          {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Save form settings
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

      <div className="rounded-2xl border border-white/[0.08] bg-[#09090D] p-5 grid gap-4 md:grid-cols-2">
        <label className="block text-xs text-zinc-400">
          Heading
          <input
            className={`${inputCls} mt-1.5`}
            value={config.heading}
            onChange={(e) => patch({ heading: e.target.value })}
          />
        </label>
        <label className="block text-xs text-zinc-400">
          Form heading
          <input
            className={`${inputCls} mt-1.5`}
            value={config.formHeading}
            onChange={(e) => patch({ formHeading: e.target.value })}
          />
        </label>
        <label className="block text-xs text-zinc-400 md:col-span-2">
          Summary
          <textarea
            rows={3}
            className={`${inputCls} mt-1.5 resize-none`}
            value={config.summary}
            onChange={(e) => patch({ summary: e.target.value })}
          />
        </label>
        <label className="block text-xs text-zinc-400">
          Email
          <input
            className={`${inputCls} mt-1.5`}
            value={config.email}
            onChange={(e) => patch({ email: e.target.value })}
          />
        </label>
        <label className="block text-xs text-zinc-400">
          Phone
          <input
            className={`${inputCls} mt-1.5`}
            value={config.phone}
            onChange={(e) => patch({ phone: e.target.value })}
          />
        </label>
        <label className="block text-xs text-zinc-400">
          Location
          <input
            className={`${inputCls} mt-1.5`}
            value={config.location}
            onChange={(e) => patch({ location: e.target.value })}
          />
        </label>
        <label className="block text-xs text-zinc-400">
          Hours
          <input
            className={`${inputCls} mt-1.5`}
            value={config.hours}
            onChange={(e) => patch({ hours: e.target.value })}
          />
        </label>
      </div>

      <div className="rounded-2xl border border-white/[0.08] bg-[#09090D] p-5 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-white">Form fields</h3>
            <p className="text-xs text-zinc-500">
              Drag the handle to change order. Width controls half-row or full-width on `/contact`.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() =>
                patch({
                  fields: DEFAULT_CONTACT_CONFIG.fields,
                  serviceOptions: [],
                })
              }
              className="rounded-lg border border-white/15 px-3 py-1.5 text-xs text-zinc-300"
            >
              Reset defaults
            </button>
            <button
              type="button"
              onClick={addField}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs text-white"
            >
              <Plus className="h-3.5 w-3.5" />
              Add field
            </button>
          </div>
        </div>

        <div className="space-y-3">
          {config.fields.map((field) => {
            const isDragging = dragId === field.id;
            const isOver = overId === field.id && dragId !== field.id;

            return (
              <div
                key={field.id}
                draggable
                onDragStart={(event) => onDragStart(event, field.id)}
                onDragOver={(event) => onDragOver(event, field.id)}
                onDrop={(event) => onDrop(event, field.id)}
                onDragEnd={() => {
                  setDragId(null);
                  setOverId(null);
                }}
                className={`rounded-xl border bg-[#050508] p-4 space-y-3 transition ${
                  isDragging
                    ? "border-blue-400/40 opacity-60"
                    : isOver
                      ? "border-blue-400/60 ring-1 ring-blue-400/30"
                      : "border-white/[0.06]"
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-zinc-400">
                    <span
                      className="inline-flex cursor-grab active:cursor-grabbing rounded-lg border border-white/[0.08] bg-white/[0.03] p-1.5"
                      title="Drag to reorder"
                    >
                      <GripVertical className="h-4 w-4" />
                    </span>
                    <span className="text-[11px] uppercase tracking-[0.14em]">
                      Position {field.sortOrder + 1}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setWidth(field.id, "half")}
                      className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] ${
                        field.width === "half"
                          ? "border-white/30 bg-white text-black"
                          : "border-white/15 text-zinc-300"
                      }`}
                      title="Half row (column)"
                    >
                      <Columns2 className="h-3.5 w-3.5" />
                      Half
                    </button>
                    <button
                      type="button"
                      onClick={() => setWidth(field.id, "full")}
                      className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] ${
                        field.width !== "half"
                          ? "border-white/30 bg-white text-black"
                          : "border-white/15 text-zinc-300"
                      }`}
                      title="Full row"
                    >
                      <RectangleHorizontal className="h-3.5 w-3.5" />
                      Full
                    </button>
                  </div>
                </div>

                <div className="grid gap-3 md:grid-cols-4">
                  <label className="block text-xs text-zinc-400 md:col-span-2">
                    Label
                    <input
                      className={`${inputCls} mt-1.5`}
                      value={field.label}
                      onChange={(e) => {
                        const label = e.target.value;
                        updateField(field.id, {
                          label,
                          key: LOCKED_KEYS.has(field.key)
                            ? field.key
                            : slugifyFieldKey(label),
                        });
                      }}
                    />
                  </label>
                  <label className="block text-xs text-zinc-400">
                    Key
                    <input
                      className={`${inputCls} mt-1.5 font-mono text-xs`}
                      value={field.key}
                      onChange={(e) =>
                        updateField(field.id, {
                          key: slugifyFieldKey(e.target.value) || field.key,
                        })
                      }
                    />
                  </label>
                  <label className="block text-xs text-zinc-400">
                    Type
                    <select
                      className={`${inputCls} mt-1.5`}
                      value={field.type}
                      onChange={(e) => {
                        const type = e.target.value as ContactFieldType;
                        updateField(field.id, {
                          type,
                          options: type === "select" ? field.options : [],
                        });
                      }}
                    >
                      {FIELD_TYPES.map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                  <label className="block min-w-0 flex-1 text-xs text-zinc-400">
                    Placeholder
                    <input
                      className={`${inputCls} mt-1.5`}
                      value={field.placeholder}
                      onChange={(e) =>
                        updateField(field.id, { placeholder: e.target.value })
                      }
                    />
                  </label>
                  <label className="flex h-[42px] items-center gap-2 text-xs text-zinc-300">
                    <input
                      type="checkbox"
                      checked={field.required}
                      onChange={(e) =>
                        updateField(field.id, { required: e.target.checked })
                      }
                    />
                    Required
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setConfig((current) => ({
                        ...current,
                        fields: current.fields
                          .filter((item) => item.id !== field.id)
                          .map((item, index) => ({ ...item, sortOrder: index })),
                      }))
                    }
                    className="inline-flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-xl border border-red-500/20 bg-red-500/10 text-red-300"
                    aria-label={`Remove ${field.label}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                {field.type === "select" && (
                  <div className="space-y-3 rounded-xl border border-white/[0.06] bg-black/20 p-3">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-xs font-medium text-zinc-300">
                          Select options
                        </p>
                        <p className="text-[11px] text-zinc-500">
                          Shown in this dropdown on `/contact`.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          updateField(field.id, {
                            options: [
                              ...field.options,
                              `Option ${field.options.length + 1}`,
                            ],
                          })
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs text-white"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Add option
                      </button>
                    </div>
                    <div className="space-y-2">
                      {field.options.length === 0 ? (
                        <p className="rounded-lg border border-dashed border-white/10 px-3 py-4 text-center text-[11px] text-zinc-500">
                          No options yet. Add at least one.
                        </p>
                      ) : (
                        field.options.map((option, index) => (
                          <div
                            key={`${field.id}-option-${index}`}
                            className="flex gap-2"
                          >
                            <input
                              className={inputCls}
                              value={option}
                              placeholder={`Option ${index + 1}`}
                              onChange={(e) => {
                                const next = [...field.options];
                                next[index] = e.target.value;
                                updateField(field.id, { options: next });
                              }}
                            />
                            <button
                              type="button"
                              onClick={() =>
                                updateField(field.id, {
                                  options: field.options.filter(
                                    (_, i) => i !== index
                                  ),
                                })
                              }
                              className="rounded-xl border border-red-500/20 bg-red-500/10 px-3 text-red-300"
                              aria-label={`Remove option ${index + 1}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
