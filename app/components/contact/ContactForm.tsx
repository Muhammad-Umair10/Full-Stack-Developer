"use client";

import { useActionState } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import {
  submitInquiryAction,
  type InquiryFormState,
} from "../../actions/submitInquiry";
import type { ContactFormConfigData } from "../../lib/contactDefaults";

const INITIAL: InquiryFormState = { success: false, message: "" };

const inputCls =
  "contact-field w-full rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-sm text-white placeholder:text-white/35 focus:outline-none focus:border-sky-400/50";

export default function ContactForm({
  config,
}: {
  config: ContactFormConfigData;
}) {
  const [state, formAction, isPending] = useActionState(
    submitInquiryAction,
    INITIAL
  );

  if (state.success) {
    return (
      <div className="rounded-[1.75rem] border border-emerald-500/25 bg-emerald-500/10 p-8 text-center">
        <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-300" />
        <h3 className="mt-4 font-display text-xl font-semibold text-white">
          Message sent
        </h3>
        <p className="mt-2 text-sm text-white/70">{state.message}</p>
      </div>
    );
  }

  const fields = [...config.fields].sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <form action={formAction} className="space-y-5">
      <div>
        <h2 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
          {config.formHeading}
        </h2>
        <p className="mt-2 text-sm text-white/60">{config.formSubheading}</p>
      </div>

      {state.message && !state.success && (
        <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {state.message}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        {fields.map((field) => {
          const error = state.errors?.[field.key];
          const wide = field.width !== "half";

          return (
            <label
              key={field.id}
              className={`block text-xs text-white/55 ${
                wide ? "sm:col-span-2" : ""
              }`}
            >
              {field.label}
              {field.required ? " *" : ""}
              {field.type === "textarea" ? (
                <textarea
                  name={field.key}
                  required={field.required}
                  rows={5}
                  placeholder={field.placeholder}
                  className={`${inputCls} mt-1.5 resize-none`}
                />
              ) : field.type === "select" ? (
                <select
                  name={field.key}
                  required={field.required}
                  defaultValue=""
                  className={`${inputCls} mt-1.5`}
                >
                  <option value="" disabled>
                    {field.placeholder || `Select ${field.label.toLowerCase()}`}
                  </option>
                  {field.options.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type={field.type}
                  name={field.key}
                  required={field.required}
                  placeholder={field.placeholder}
                  className={`${inputCls} mt-1.5`}
                />
              )}
              {error && <span className="mt-1 block text-red-300">{error}</span>}
            </label>
          );
        })}
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-black transition hover:bg-white/85 disabled:opacity-60"
      >
        {isPending ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Send className="h-4 w-4" />
        )}
        Send message
      </button>
    </form>
  );
}
