"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import type { ServiceFaq } from "../../lib/servicesDefaults";

export default function ServiceFaqAccordion({ faqs }: { faqs: ServiceFaq[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  if (faqs.length === 0) return null;

  return (
    <div className="divide-y divide-white/10 border-t border-white/10">
      {faqs.map((faq, index) => {
        const open = openIndex === index;
        return (
          <div key={`${faq.question}-${index}`}>
            <button
              type="button"
              aria-expanded={open}
              onClick={() => setOpenIndex(open ? null : index)}
              className="flex w-full items-start justify-between gap-6 py-5 text-left"
            >
              <span className="font-display text-lg font-semibold text-white sm:text-xl">
                {faq.question}
              </span>
              <Plus
                className={`mt-1 h-5 w-5 shrink-0 text-white/70 transition-transform ${
                  open ? "rotate-45" : ""
                }`}
              />
            </button>
            <div
              className={`grid transition-all duration-300 ease-out ${
                open ? "grid-rows-[1fr] pb-6 opacity-100" : "grid-rows-[0fr] opacity-0"
              }`}
            >
              <p className="overflow-hidden max-w-3xl text-sm leading-relaxed text-white/65 sm:text-base">
                {faq.answer}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
