import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { AboutPageData } from "../../lib/aboutDefaults";
import type { ServiceSlideData } from "../../lib/servicesDefaults";
import ServiceBadgeIcon from "../Home/ServiceBadgeIcon";
import { Reveal } from "../ui/MotionReveal";

export default function AboutPageView({
  about,
  services,
  brandName,
}: {
  about: AboutPageData;
  services: ServiceSlideData[];
  brandName: string;
}) {
  return (
    <div className="relative isolate overflow-hidden bg-black text-white">
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[55vh] bg-[radial-gradient(ellipse_at_top,rgba(56,189,248,0.14),transparent_55%)]" />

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
            <span className="text-white/80">About</span>
          </nav>
        </Reveal>

        <Reveal className="mt-10 max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-sky-300/90">
            {about.eyebrow}
          </p>
          <h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
            {about.heading}
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-white/75 sm:text-lg">
            {about.summary}
          </p>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/60 sm:text-base">
            {about.body}
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href={about.primaryCtaHref}
              className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-black transition hover:bg-white/85"
            >
              {about.primaryCtaLabel}
              <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link
              href={about.secondaryCtaHref}
              className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-5 py-3 text-sm font-medium text-white/85 transition hover:bg-white/10"
            >
              {about.secondaryCtaLabel}
            </Link>
          </div>
        </Reveal>

        <section className="mt-24 border-t border-white/10 pt-16">
          <Reveal className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-white/45">
              {about.valuesEyebrow}
            </p>
            <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              {about.valuesHeading}
            </h2>
            <p className="mt-4 text-white/70">{about.valuesSubheading}</p>
          </Reveal>
          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {about.values.map((item, index) => (
              <Reveal
                key={item.title}
                delay={index * 0.05}
                className="border-t border-white/10 pt-5"
              >
                <p className="font-mono text-xs tracking-[0.2em] text-sky-300/80">
                  {String(index + 1).padStart(2, "0")}
                </p>
                <h3 className="mt-3 font-display text-xl font-semibold text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-white/65">
                  {item.description}
                </p>
              </Reveal>
            ))}
          </div>
        </section>

        <section className="mt-24 border-t border-white/10 pt-16">
          <Reveal className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-white/45">
              {about.workEyebrow}
            </p>
            <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              {about.workHeading}
            </h2>
            <p className="mt-4 text-white/70">{about.workSubheading}</p>
          </Reveal>
          <div className="mt-12 grid gap-4 sm:grid-cols-2">
            {services.map((service, index) => (
              <Reveal key={service.id} delay={index * 0.04}>
                <Link
                  href={`/services/${service.slug}`}
                  className="group flex items-start justify-between gap-4 border-b border-white/10 pb-5 transition hover:border-white/35"
                >
                  <span className="flex items-start gap-4">
                    <span className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white">
                      <ServiceBadgeIcon
                        iconName={service.iconName}
                        iconSvg={service.iconSvg}
                        className="h-4 w-4"
                      />
                    </span>
                    <span>
                      <span className="block font-display text-lg font-semibold text-white">
                        {service.title}
                      </span>
                      <span className="mt-1 block text-sm text-white/55 line-clamp-2">
                        {service.pageSummary || service.description}
                      </span>
                    </span>
                  </span>
                  <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-white/40 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white" />
                </Link>
              </Reveal>
            ))}
          </div>
          <Reveal className="mt-8">
            <Link
              href="/services"
              className="inline-flex items-center gap-2 text-sm font-semibold text-white transition hover:text-sky-300"
            >
              See all services
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </Reveal>
        </section>

        <section className="mt-24 border-t border-white/10 pt-16">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-center">
            <Reveal>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-white/45">
                {about.spaceEyebrow}
              </p>
              <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                {about.spaceHeading}
              </h2>
              <p className="mt-4 text-white/70">{about.spaceSubheading}</p>
              <p className="mt-4 text-sm leading-relaxed text-white/60">
                {about.spaceBody}
              </p>
              <div className="mt-8 space-y-6">
                {about.profileFacts.map((fact) => (
                  <div key={fact.title} className="border-t border-white/10 pt-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/45">
                      {fact.title}
                    </p>
                    <p className="mt-2 text-lg font-semibold text-white">
                      {fact.detail}
                    </p>
                    <p className="mt-1 text-sm text-white/55">
                      {fact.supportingText}
                    </p>
                  </div>
                ))}
              </div>
            </Reveal>
            <Reveal delay={0.08} className="relative min-h-[320px] overflow-hidden rounded-[2rem] border border-white/10">
              <Image
                src={about.spaceImageUrl}
                alt=""
                fill
                unoptimized
                sizes="(max-width: 1024px) 100vw, 45vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
              <p className="absolute bottom-5 left-5 right-5 text-sm text-white/80">
                {brandName} · full-stack practice
              </p>
            </Reveal>
          </div>
        </section>

        <section className="mt-24 border-t border-white/10 pt-16">
          <Reveal className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-white/45">
              {about.approachEyebrow}
            </p>
            <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              {about.approachHeading}
            </h2>
            <p className="mt-4 text-white/70">{about.approachSubheading}</p>
          </Reveal>
          <ol className="mt-12 space-y-8">
            {about.approachItems.map((item, index) => (
              <li
                key={item.title}
                className="grid gap-3 border-l border-white/15 pl-6 sm:grid-cols-[5rem_1fr] sm:gap-8"
              >
                <span className="font-mono text-sm tracking-[0.18em] text-white/45">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3 className="font-display text-xl font-semibold text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/65">
                    {item.description}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-24 overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-br from-white/[0.08] via-white/[0.03] to-transparent px-6 py-12 sm:px-10">
          <Reveal className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-sky-300/90">
              {brandName}
            </p>
            <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              {about.ctaHeading}
            </h2>
            <p className="mt-4 text-white/70">{about.ctaBody}</p>
            <Link
              href={about.ctaHref}
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-black transition hover:bg-white/85"
            >
              {about.ctaLabel}
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </Reveal>
        </section>
      </div>
    </div>
  );
}
