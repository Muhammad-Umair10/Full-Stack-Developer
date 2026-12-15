import Link from "next/link";
import { ArrowUpRight, Clock3, Mail, MapPin, Phone } from "lucide-react";
import type { ContactFormConfigData } from "../../lib/contactDefaults";
import { Reveal } from "../ui/MotionReveal";
import ContactForm from "./ContactForm";
import ServiceFaqAccordion from "../services/ServiceFaqAccordion";

export default function ContactPageView({
  config,
  brandName,
}: {
  config: ContactFormConfigData;
  brandName: string;
}) {
  return (
    <div className="relative isolate overflow-hidden bg-black text-white">
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[50vh] bg-[radial-gradient(ellipse_at_top,rgba(56,189,248,0.14),transparent_55%)]" />

      <div className="mx-auto max-w-6xl px-6 pb-24 pt-28 sm:px-8 lg:px-10">
        <Reveal>
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-[0.18em] text-white/55"
          >
            <Link href="/" className="transition hover:text-white">
              Home
            </Link>
            <span aria-hidden>/</span>
            <span className="text-white/80">Contact</span>
          </nav>
        </Reveal>

        <div className="mt-10 grid gap-12 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16">
          <Reveal className="max-w-xl">
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-sky-300/90">
              {config.eyebrow}
            </p>
            <h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
              {config.heading}
            </h1>
            <p className="mt-6 text-base leading-relaxed text-white/70 sm:text-lg">
              {config.summary}
            </p>

            <div className="mt-10 space-y-5">
              <a
                href={`mailto:${config.email}`}
                className="flex items-start gap-3 text-sm text-white/75 transition hover:text-white"
              >
                <Mail className="mt-0.5 h-4 w-4 text-sky-300" />
                <span>
                  <span className="block text-xs uppercase tracking-[0.16em] text-white/40">
                    Email
                  </span>
                  {config.email}
                </span>
              </a>
              {config.phone ? (
                <a
                  href={`tel:${config.phone.replace(/\s+/g, "")}`}
                  className="flex items-start gap-3 text-sm text-white/75 transition hover:text-white"
                >
                  <Phone className="mt-0.5 h-4 w-4 text-sky-300" />
                  <span>
                    <span className="block text-xs uppercase tracking-[0.16em] text-white/40">
                      Phone
                    </span>
                    {config.phone}
                  </span>
                </a>
              ) : null}
              <div className="flex items-start gap-3 text-sm text-white/75">
                <MapPin className="mt-0.5 h-4 w-4 text-sky-300" />
                <span>
                  <span className="block text-xs uppercase tracking-[0.16em] text-white/40">
                    Location
                  </span>
                  {config.location}
                </span>
              </div>
              <div className="flex items-start gap-3 text-sm text-white/75">
                <Clock3 className="mt-0.5 h-4 w-4 text-sky-300" />
                <span>
                  <span className="block text-xs uppercase tracking-[0.16em] text-white/40">
                    Hours
                  </span>
                  {config.hours}
                </span>
              </div>
            </div>

            <div className="mt-10 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                <p className="font-display text-2xl font-bold text-white">24h</p>
                <p className="mt-1 text-sm text-white/55">
                  Typical reply on working days
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                <p className="font-display text-2xl font-bold text-white">Direct</p>
                <p className="mt-1 text-sm text-white/55">
                  One conversation with the builder
                </p>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <div className="rounded-[1.75rem] border border-white/10 bg-white/[0.03] p-6 sm:p-8">
              <ContactForm config={config} />
            </div>
          </Reveal>
        </div>

        {config.faqs.length > 0 && (
          <section className="mt-24 border-t border-white/10 pt-16">
            <Reveal className="max-w-2xl">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-white/45">
                Common questions
              </p>
              <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-white">
                Useful answers before we talk.
              </h2>
            </Reveal>
            <div className="mt-10">
              <ServiceFaqAccordion faqs={config.faqs} />
            </div>
          </section>
        )}

        <section className="mt-24 overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-br from-white/[0.08] via-white/[0.03] to-transparent px-6 py-12 sm:px-10">
          <Reveal className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-sky-300/90">
              {brandName}
            </p>
            <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-white">
              {config.ctaHeading}
            </h2>
            <p className="mt-4 text-white/70">{config.ctaBody}</p>
            <a
              href={`mailto:${config.email}`}
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-black transition hover:bg-white/85"
            >
              Email {brandName}
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </Reveal>
        </section>
      </div>
    </div>
  );
}
