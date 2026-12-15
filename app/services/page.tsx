import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import Header from "../components/header";
import Footer from "../components/footer";
import CanvasBackground from "../components/ui/CanvasBackground";
import { Reveal } from "../components/ui/MotionReveal";
import { getHomeContent } from "../lib/siteContent";
import { getServicesData } from "../lib/services";
import { buildPageMetadata, getPageSeo } from "../lib/seo";
import ServiceBadgeIcon from "../components/Home/ServiceBadgeIcon";

export async function generateMetadata(): Promise<Metadata> {
  const [{ site }, seo] = await Promise.all([
    getHomeContent(),
    getPageSeo("services"),
  ]);
  return buildPageMetadata(seo, { siteName: site.mainHeading });
}

export default async function ServicesIndexPage() {
  const [{ site }, { config, slides }] = await Promise.all([
    getHomeContent(),
    getServicesData(),
  ]);

  return (
    <div className="relative isolate min-h-screen overflow-x-hidden bg-black text-white">
      <CanvasBackground />
      <Header site={site} />
      <main className="relative z-10 mx-auto max-w-6xl px-6 pb-24 pt-28 sm:px-8 lg:px-10">
        <Reveal>
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-[0.18em] text-white/55"
          >
            <Link href="/" className="transition hover:text-white">
              Home
            </Link>
            <span aria-hidden>/</span>
            <span className="text-white/80">Services</span>
          </nav>
        </Reveal>

        <Reveal className="mt-10 max-w-3xl">
          <h1 className="font-display text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
            {config.heading}
          </h1>
          <p className="mt-6 text-base leading-relaxed text-white/70 sm:text-lg">
            {config.subheading}
          </p>
        </Reveal>

        <section aria-label="Services" className="mt-16 space-y-6">
          {slides.map((service, index) => {
            return (
              <Reveal key={service.id} delay={index * 0.05}>
                <Link
                  href={`/services/${service.slug}`}
                  className="group grid overflow-hidden rounded-[1.75rem] border border-white/10 bg-white/[0.03] transition hover:border-white/25 hover:bg-white/[0.05] lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]"
                >
                  <div className="flex flex-col justify-between gap-8 p-6 sm:p-8 lg:p-10">
                    <div>
                      <div className="flex items-center gap-3">
                        <span className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white">
                          <ServiceBadgeIcon
                            iconName={service.iconName}
                            iconSvg={service.iconSvg}
                            className="h-5 w-5"
                          />
                        </span>
                        <span className="font-mono text-xs tracking-[0.2em] text-white/45">
                          {String(index + 1).padStart(2, "0")} /{" "}
                          {String(slides.length).padStart(2, "0")}
                        </span>
                      </div>
                      <h2 className="mt-6 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                        {service.title}
                      </h2>
                      <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/65 sm:text-base">
                        {service.pageSummary || service.description}
                      </p>
                      <p className="mt-4 font-mono text-[10px] tracking-[0.18em] text-white/45">
                        {service.tags.join(" · ")}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-2 text-sm font-semibold text-white">
                      Explore {service.title}
                      <ArrowUpRight className="h-4 w-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </span>
                  </div>
                  <div className="relative min-h-[220px] lg:min-h-full">
                    <Image
                      src={service.imageUrl}
                      alt=""
                      fill
                      unoptimized
                      sizes="(max-width: 1024px) 100vw, 40vw"
                      className="object-cover transition duration-700 group-hover:scale-[1.03]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent lg:bg-gradient-to-l" />
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </section>

        <Reveal className="mt-20 rounded-[2rem] border border-white/10 bg-white/[0.04] px-6 py-10 sm:px-10">
          <h2 className="font-display text-3xl font-bold tracking-tight text-white">
            Tell me what the next version needs to do.
          </h2>
          <p className="mt-4 max-w-2xl text-white/70">
            Share the audience, priorities, and constraints. We will clarify
            scope without asking you to choose a technology stack first.
          </p>
          <Link
            href="/#contact"
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-black transition hover:bg-white/85"
          >
            Start a conversation
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </Reveal>
      </main>
      <Footer site={site} />
    </div>
  );
}
