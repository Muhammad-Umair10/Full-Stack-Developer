"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, ArrowRight, ArrowLeft } from "lucide-react";
import InteractiveCard from "../ui/InteractiveCard";
import { Reveal, StaggerGroup } from "../ui/MotionReveal";
import type { ShowcaseProject } from "../../lib/projectsDefaults";

export default function ProjectsCarousel({
  projects,
}: {
  projects: ShowcaseProject[];
}) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const checkScroll = useCallback(() => {
    const container = scrollContainerRef.current;
    if (!container) return;
    setCanScrollLeft(container.scrollLeft > 5);
    setCanScrollRight(
      container.scrollLeft + container.clientWidth < container.scrollWidth - 5
    );
  }, []);

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    checkScroll();
    container.addEventListener("scroll", checkScroll, { passive: true });
    window.addEventListener("resize", checkScroll);
    const ro =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(checkScroll)
        : null;
    ro?.observe(container);

    return () => {
      container.removeEventListener("scroll", checkScroll);
      window.removeEventListener("resize", checkScroll);
      ro?.disconnect();
    };
  }, [checkScroll, projects.length]);

  const scrollCarousel = (direction: "left" | "right") => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const firstSlide = container.firstElementChild;
    const slideWidth =
      firstSlide instanceof HTMLElement
        ? firstSlide.getBoundingClientRect().width
        : 0;
    const gap = Number.parseFloat(getComputedStyle(container).columnGap) || 0;
    const scrollAmount = slideWidth + gap;

    if (scrollAmount > 0) {
      container.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth",
      });
    }
  };

  const navButtonClass =
    "inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-medium transition-all cursor-pointer border shadow-xs size-8 rounded-full h-9 w-9 border-border bg-card disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-card";

  return (
    <section
      id="projects"
      className="mx-auto w-full max-w-[1900px] px-4 overflow-x-hidden my-12 scroll-mt-20 sm:px-6 sm:my-16 lg:px-8 lg:my-20"
    >
      <Reveal className="mx-auto max-w-3xl text-center">
        <h2 className="mt-4 bg-gradient-to-b from-foreground via-foreground/90 to-muted-foreground bg-clip-text text-2xl font-extrabold tracking-tight text-transparent sm:text-5xl md:text-2xl lg:text-5xl">
          Projects Showcase
        </h2>
        <p className="mt-4 text-base text-muted-foreground sm:text-lg">
          Selected client work and my current company project across web
          services, healthcare, and e-commerce.
        </p>
      </Reveal>

      <div className="relative mt-10 sm:mt-12">
        <div
          data-slot="carousel"
          className="relative mx-auto w-full"
          role="region"
          aria-roledescription="carousel"
          tabIndex={0}
        >
          <div data-slot="carousel-content" className="overflow-hidden">
            <StaggerGroup
              ref={scrollContainerRef}
              className="flex min-w-0 -ml-3 md:-ml-5 overflow-x-hidden overflow-y-hidden scroll-smooth snap-x snap-mandatory no-scrollbar pb-4"
            >
              {projects.map((project) => (
                <motion.div
                  key={project.id}
                  data-slot="carousel-item"
                  role="group"
                  aria-roledescription="slide"
                  className="min-w-0 shrink-0 grow-0 basis-full pl-3 md:basis-1/2 md:pl-5 lg:basis-1/3 xl:basis-1/3 snap-start"
                  variants={{
                    hidden: {
                      opacity: prefersReducedMotion ? 1 : 0,
                      y: prefersReducedMotion ? 0 : 22,
                    },
                    visible: {
                      opacity: 1,
                      y: 0,
                      transition: {
                        duration: prefersReducedMotion ? 0 : 0.55,
                      },
                    },
                  }}
                >
                  <div className="h-full">
                    <InteractiveCard
                      data-slot="card"
                      className="text-card-foreground gap-6 dark:border-white/20 py-6 shadow-sm group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border/60 bg-card/85 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/5 dark:bg-card/40 dark:hover:border-primary/50"
                    >
                      <div
                        data-slot="card-content"
                        className="flex flex-1 flex-col p-4 sm:p-5"
                      >
                        <div className="relative overflow-hidden rounded-xl border border-border/40 bg-muted/30">
                          {project.liveUrl ? (
                            <Link
                              href={project.liveUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="block focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
                              aria-label={`Open ${project.title} live website`}
                            >
                              <div className="relative z-0 h-full bg-muted/60 aspect-video w-full overflow-hidden">
                                <Image
                                  src={project.imageUrl}
                                  alt={project.title}
                                  width={1920}
                                  height={1080}
                                  loading="lazy"
                                  decoding="async"
                                  className="h-full w-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-105"
                                />
                              </div>
                            </Link>
                          ) : (
                            <div className="relative z-0 h-full bg-muted/60 aspect-video w-full overflow-hidden">
                              <Image
                                src={project.imageUrl}
                                alt={project.title}
                                width={1920}
                                height={1080}
                                loading="lazy"
                                decoding="async"
                                className="h-full w-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-105"
                              />
                            </div>
                          )}

                          <div className="pointer-events-none absolute inset-x-2.5 top-2.5 flex items-center justify-between gap-2">
                            <div className="inline-flex items-center justify-center rounded-xl border border-white/20 bg-background/85 px-2.5 py-0.5 text-[11px] font-semibold text-foreground backdrop-blur-md shadow-sm dark:bg-slate-900/85">
                              {project.category}
                            </div>
                            <span
                              className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase backdrop-blur-md ${
                                project.badge === "Featured Project"
                                  ? "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:bg-amber-400/15 dark:text-amber-300"
                                  : "border-white/10 bg-background/70 text-muted-foreground dark:bg-slate-900/70"
                              }`}
                            >
                              {project.badge}
                            </span>
                          </div>
                        </div>

                        <div className="mt-4 flex flex-1 flex-col justify-between">
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <h3 className="text-lg font-bold text-foreground transition-colors duration-200 group-hover:text-primary">
                                {project.title}
                              </h3>
                              {project.liveUrl && (
                                <Link
                                  href={project.liveUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg border border-border/60 bg-muted/40 text-muted-foreground transition-all duration-200 hover:border-primary hover:bg-primary hover:text-primary-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                                  aria-label={`Open ${project.title} live website`}
                                  title="Open live link"
                                >
                                  <ArrowUpRight className="h-4 w-4" />
                                </Link>
                              )}
                            </div>
                            <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                              {project.description}
                            </p>
                          </div>

                          <div className="mt-4 pt-2 border-t border-border/40">
                            <div className="flex flex-wrap gap-1.5">
                              {project.tech.map((tag) => (
                                <span
                                  key={`${project.id}-${tag}`}
                                  className="rounded-md border border-border/50 bg-secondary/60 px-2 py-0.5 text-[11px] font-medium text-secondary-foreground transition-colors hover:bg-secondary"
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                            {project.liveUrl && (
                              <div className="mt-3.5 pt-2 border-t border-border/30">
                                <Link
                                  href={project.liveUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary transition-colors hover:text-primary/80 hover:underline"
                                >
                                  <span>Visit Live Website</span>
                                  <ArrowRight className="h-3 w-3" />
                                </Link>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </InteractiveCard>
                  </div>
                </motion.div>
              ))}
            </StaggerGroup>
          </div>

          <div className="mt-6 flex items-center justify-between sm:hidden">
            <div className="text-xs text-muted-foreground">
              Swipe to explore →
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollCarousel("left")}
                disabled={!canScrollLeft}
                className={`${navButtonClass} hover:bg-accent hover:text-accent-foreground`}
                aria-label="Previous Slide"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollCarousel("right")}
                disabled={!canScrollRight}
                className={`${navButtonClass} hover:bg-accent hover:text-accent-foreground`}
                aria-label="Next Slide"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="hidden sm:block">
            <button
              type="button"
              onClick={() => scrollCarousel("left")}
              disabled={!canScrollLeft}
              className="inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-medium transition-all cursor-pointer border hover:text-accent-foreground dark:bg-input/30 dark:border-input dark:hover:bg-input/50 absolute size-8 rounded-full top-1/2 -translate-y-1/2 -left-4 lg:-left-6 border-border/80 bg-background/90 hover:bg-card shadow-md backdrop-blur-sm z-10 disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-background/90"
              aria-label="Previous Slide"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollCarousel("right")}
              disabled={!canScrollRight}
              className="inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-medium transition-all cursor-pointer border hover:text-accent-foreground dark:bg-input/30 dark:border-input dark:hover:bg-input/50 absolute size-8 rounded-full top-1/2 -translate-y-1/2 -right-4 lg:-right-6 border-border/80 bg-background/90 hover:bg-card shadow-md backdrop-blur-sm z-10 disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-background/90"
              aria-label="Next Slide"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
