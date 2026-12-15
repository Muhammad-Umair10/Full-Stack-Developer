import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import type { ServiceSlideData } from "../../lib/servicesDefaults";
import ServiceBadgeIcon from "../Home/ServiceBadgeIcon";
import { Reveal } from "../ui/MotionReveal";
import ServiceFaqAccordion from "./ServiceFaqAccordion";

export default function ServicePageView({
  service,
  related,
  brandName,
}: {
  service: ServiceSlideData;
  related: ServiceSlideData[];
  brandName: string;
}) {
  const hasCaseStudy = Boolean(
    service.caseStudyTitle?.trim() || service.caseStudyBody?.trim()
  );

  return (
    <div className="relative isolate overflow-hidden bg-black text-white">
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[70vh]">
        <Image
          src={service.imageUrl}
          alt=""
          fill
          priority
          unoptimized
          sizes="100vw"
          className="object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/82 to-black" />
      </div>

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
            <Link href="/services" className="transition hover:text-white">
              Services
            </Link>
            <span aria-hidden>/</span>
            <span className="text-white/80">{service.title}</span>
          </nav>
        </Reveal>

        <Reveal className="mt-10 max-w-4xl">
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-sky-300/90">
            {service.pageEyebrow || "Service"}
          </p>
          <h1 className="mt-5 font-display text-[2.4rem] font-bold leading-[1.08] tracking-tight text-white sm:text-6xl lg:text-[4.25rem]">
            {service.pageHeading || service.title}
          </h1>
          <p className="mt-7 max-w-2xl text-base leading-relaxed text-white/75 sm:text-lg">
            {service.pageSummary || service.description}
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href={service.detailCtaHref || "/#contact"}
              className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-black transition hover:bg-white/85"
            >
              {service.detailCtaLabel || "Discuss this build"}
              <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link
              href={service.caseStudyHref || "/#projects"}
              className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-5 py-3 text-sm font-medium text-white/85 transition hover:bg-white/10"
            >
              See relevant work
            </Link>
          </div>
        </Reveal>

        <section
          aria-label="Service overview"
          className="mt-24 grid gap-12 border-t border-white/10 pt-16 lg:grid-cols-[1.35fr_0.85fr] lg:gap-16"
        >
          <Reveal>
            <div className="mb-6 inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-white">
              <ServiceBadgeIcon
                iconName={service.iconName}
                iconSvg={service.iconSvg}
                className="h-5 w-5"
              />
            </div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-white/45">
              Service overview
            </p>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/78 sm:text-lg">
              {service.pageBody || service.description}
            </p>
            {service.tags.length > 0 && (
              <div className="mt-6 flex flex-wrap gap-2">
                {service.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-white/15 bg-white/5 px-3 py-1 font-mono text-[10px] tracking-[0.16em] text-white/70"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </Reveal>
          {service.fitBody ? (
            <Reveal delay={0.08} className="self-start rounded-[1.75rem] border border-white/10 bg-white/[0.04] p-7">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-300/85">
                {service.fitLabel || "A good fit"}
              </p>
              <p className="mt-4 text-sm leading-relaxed text-white/70 sm:text-base">
                {service.fitBody}
              </p>
            </Reveal>
          ) : null}
        </section>

        {service.highlights.length > 0 && (
          <section className="mt-24 border-t border-white/10 pt-16">
            <Reveal className="max-w-2xl">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-white/45">
                What we scope
              </p>
              <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                {service.highlightsHeading ||
                  "A clear story. A considered interface. A working website."}
              </h2>
              <p className="mt-4 text-white/70">
                {service.highlightsSubheading ||
                  `The brief decides the build. These are the decision areas we work through for ${service.title.toLowerCase()}.`}
              </p>
            </Reveal>
            <div className="mt-12 grid gap-10 sm:grid-cols-2">
              {service.highlights.map((item, index) => (
                <Reveal
                  key={`${item.title}-${index}`}
                  delay={index * 0.05}
                  className="border-t border-white/10 pt-6"
                >
                  <h3 className="font-display text-xl font-semibold text-white">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-white/65">
                    {item.description}
                  </p>
                </Reveal>
              ))}
            </div>
          </section>
        )}

        {hasCaseStudy && (
          <section className="mt-24 overflow-hidden rounded-[2rem] border border-white/10">
            <div className="grid lg:grid-cols-[0.9fr_1.1fr]">
              <div className="relative min-h-[260px]">
                <Image
                  src={service.caseStudyImageUrl || service.imageUrl}
                  alt=""
                  fill
                  unoptimized
                  sizes="(max-width: 1024px) 100vw, 45vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent lg:bg-gradient-to-r" />
              </div>
              <div className="bg-white/[0.03] p-7 sm:p-10">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/45">
                  {service.caseStudyEyebrow || "Published work"}
                </p>
                <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-white">
                  {service.caseStudyTitle}
                </h2>
                <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/65 sm:text-base">
                  {service.caseStudyBody}
                </p>
                <Link
                  href={service.caseStudyHref || "/#projects"}
                  className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-white transition hover:text-sky-300"
                >
                  Explore the published work
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </section>
        )}

        {service.processSteps.length > 0 && (
          <section className="mt-24 border-t border-white/10 pt-16">
            <Reveal className="max-w-2xl">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-white/45">
                The working process
              </p>
              <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                {service.processHeading ||
                  "From a clear brief to a considered launch."}
              </h2>
            </Reveal>
            <ol className="mt-12 space-y-10">
              {service.processSteps.map((step, index) => (
                <li
                  key={`${step.title}-${index}`}
                  className="grid gap-3 sm:grid-cols-[5.5rem_1fr] sm:gap-8"
                >
                  <span className="font-mono text-sm tracking-[0.2em] text-white/40">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div className="border-t border-white/10 pt-4 sm:border-t-0 sm:pt-0">
                    <h3 className="font-display text-xl font-semibold text-white">
                      {step.title}
                    </h3>
                    <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/65">
                      {step.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        )}

        {service.outcomes.length > 0 && (
          <section className="mt-16 rounded-[1.75rem] border border-white/10 bg-white/[0.03] p-7 sm:p-10">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-white/45">
              Before you brief us
            </p>
            <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-white">
              What to bring to the first conversation
            </h2>
            <ul className="mt-8 grid gap-4 sm:grid-cols-2">
              {service.outcomes.map((item) => (
                <li
                  key={item}
                  className="flex gap-3 text-sm leading-relaxed text-white/75"
                >
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-300" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {service.faqs.length > 0 && (
          <section className="mt-24 border-t border-white/10 pt-16">
            <Reveal className="max-w-2xl">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-white/45">
                Before you brief us
              </p>
              <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Useful questions, answered.
              </h2>
            </Reveal>
            <div className="mt-10">
              <ServiceFaqAccordion faqs={service.faqs} />
            </div>
          </section>
        )}

        <section className="mt-24 overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-br from-white/[0.08] via-white/[0.03] to-transparent px-6 py-12 sm:px-10">
          <Reveal className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-sky-300/90">
              {brandName}
            </p>
            <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Make this a stronger introduction.
            </h2>
            <p className="mt-4 text-white/70">
              Bring the brief, the brand, and the expectations. We will help define
              the product that belongs with them.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href={service.detailCtaHref || "/#contact"}
                className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-black transition hover:bg-white/85"
              >
                {service.detailCtaLabel || "Discuss this build"}
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link
                href="/services"
                className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-3 text-sm font-medium text-white/85 transition hover:bg-white/10"
              >
                <ArrowLeft className="h-4 w-4" />
                All services
              </Link>
            </div>
          </Reveal>
        </section>

        {related.length > 0 && (
          <nav
            aria-label="Related services"
            className="mt-24 border-t border-white/10 pt-16"
          >
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-white/45">
              Explore related services
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {related.map((item) => (
                <Link
                  key={item.id}
                  href={`/services/${item.slug}`}
                  className="group flex items-end justify-between gap-4 border-b border-white/10 pb-5 transition hover:border-white/35"
                >
                  <span>
                    <span className="block font-display text-lg font-semibold text-white">
                      {item.title}
                    </span>
                    <span className="mt-1 block text-sm text-white/55 line-clamp-2">
                      {item.description}
                    </span>
                  </span>
                  <ArrowUpRight className="mb-1 h-4 w-4 shrink-0 text-white/45 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white" />
                </Link>
              ))}
            </div>
          </nav>
        )}
      </div>
    </div>
  );
}
