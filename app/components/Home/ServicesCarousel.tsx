"use client";

import { useRef, useState, useEffect, useCallback } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import InteractiveCard from "../ui/InteractiveCard";
import { Reveal, StaggerGroup } from "../ui/MotionReveal";
import type {
  ServiceSlideData,
  ServicesSectionConfigData,
} from "../../lib/servicesDefaults";
import ServiceBadgeIcon from "./ServiceBadgeIcon";

const glassBtn =
  "inline-flex items-center justify-center rounded-full border border-white/45 bg-white/15 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_8px_24px_rgba(0,0,0,0.22)] backdrop-blur-xl";

export interface ServicesCarouselProps {
  config: ServicesSectionConfigData;
  slides: ServiceSlideData[];
  previewMode?: boolean;
  selectedSlideId?: string | null;
  forceHoverAll?: boolean;
  onSelectSlide?: (slideId: string) => void;
}

export default function ServicesCarousel({
  config,
  slides,
  previewMode = false,
  selectedSlideId = null,
  forceHoverAll = false,
  onSelectSlide,
}: ServicesCarouselProps) {
  const router = useRouter();
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const checkScroll = useCallback(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 5);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 5);
  }, []);

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;

    checkScroll();
    el.addEventListener("scroll", checkScroll, { passive: true });
    window.addEventListener("resize", checkScroll);

    const ro =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(checkScroll)
        : null;
    ro?.observe(el);

    return () => {
      el.removeEventListener("scroll", checkScroll);
      window.removeEventListener("resize", checkScroll);
      ro?.disconnect();
    };
  }, [checkScroll, slides.length]);

  const handleScroll = useCallback((direction: "left" | "right") => {
    const el = scrollContainerRef.current;
    if (!el) return;

    const firstCard = el.firstElementChild as HTMLElement | null;
    const gap = parseFloat(getComputedStyle(el).columnGap || "16") || 16;
    const step = firstCard
      ? firstCard.offsetWidth + gap
      : el.clientWidth * 0.8;

    el.scrollBy({
      left: (direction === "right" ? 1 : -1) * step,
      behavior: "smooth",
    });
  }, []);

  const handleTrackKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      handleScroll("right");
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      handleScroll("left");
    }
  };

  const handleCardActivate = (service: ServiceSlideData) => {
    if (previewMode && onSelectSlide) {
      onSelectSlide(service.id);
      return;
    }
    if (service.slug) {
      router.push(`/services/${service.slug}`);
      return;
    }
    setActiveId((prev) => (prev === service.id ? null : service.id));
  };

  const totalSlides = slides.length;

  return (
    <section
      id={previewMode ? undefined : "services"}
      className={
        previewMode
          ? "relative w-full overflow-hidden"
          : "mx-auto w-full max-w-[1900px] relative overflow-hidden pt-24 pb-8 md:pt-32 md:pb-12"
      }
    >
      <div>
        {/* Header Content */}
        <Reveal className="mx-auto max-w-4xl px-6 text-center">
          <h2
            style={{ fontSize: `${config.headingSize}px` }}
            className={`${
              previewMode ? "mt-1" : "mt-5"
            } font-display font-bold tracking-tight leading-tight text-white`}
          >
            {config.heading}
          </h2>
          <p
            style={{ fontSize: `${config.subheadingSize}px` }}
            className={`mx-auto ${
              previewMode ? "mt-3 text-zinc-400" : "mt-6 text-foreground/75"
            } max-w-2xl leading-relaxed`}
          >
            {config.subheading}
          </p>
        </Reveal>

        {/* Controls */}
        <div
          className={`relative z-20 items-center justify-end gap-2 px-4 sm:px-6 ${
            previewMode ? "mt-4 flex" : "mt-12 hidden md:flex"
          }`}
          role="group"
          aria-label="Service carousel controls"
        >
          {[
            {
              dir: "left" as const,
              label: "Previous service",
              Icon: ArrowLeft,
              enabled: canScrollLeft,
            },
            {
              dir: "right" as const,
              label: "Next service",
              Icon: ArrowRight,
              enabled: canScrollRight,
            },
          ].map(({ dir, label, Icon, enabled }) => (
            <button
              key={dir}
              type="button"
              disabled={!enabled}
              onClick={() => handleScroll(dir)}
              aria-label={label}
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-white/10 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_8px_24px_rgba(15,23,42,0.25)] backdrop-blur-xl transition-[transform,background-color,opacity] duration-200 hover:-translate-y-0.5 hover:bg-white/20 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:translate-y-0"
            >
              <Icon className="h-4 w-4 stroke-[2.2]" />
            </button>
          ))}
        </div>

        {/* Scrollable Track */}
        <div className="relative mt-4">
          <StaggerGroup
            ref={scrollContainerRef}
            tabIndex={0}
            role="region"
            aria-label="Services"
            onKeyDown={handleTrackKeyDown}
            className={`core-services-scroll flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth px-[15px] outline-none sm:gap-5 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${
              previewMode ? "py-4" : "-my-16 py-16 lg:-my-28 lg:py-28"
            }`}
            style={{ scrollPaddingLeft: 15 }}
          >
            {slides.map((service, index) => {
              const isOpen =
                forceHoverAll ||
                hoveredId === service.id ||
                activeId === service.id;
              const isSelected = previewMode && selectedSlideId === service.id;
              const slideNumber = `${String(index + 1).padStart(
                2,
                "0"
              )} / ${String(totalSlides).padStart(2, "0")}`;

              return (
                <InteractiveCard
                  key={service.id}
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
                  role="link"
                  tabIndex={0}
                  aria-label={`Open ${service.title} service page`}
                  aria-expanded={isOpen}
                  onClick={() => handleCardActivate(service)}
                  onMouseEnter={() => setHoveredId(service.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      handleCardActivate(service);
                    }
                  }}
                  style={{ borderRadius: `${config.cardRadius}px` }}
                  className={`group/service w-[calc(100vw-40px)] max-w-[360px] shrink-0 cursor-pointer snap-start outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-2 sm:w-[360px] sm:max-w-none ${
                    previewMode
                      ? "lg:w-[360px] xl:w-[400px]"
                      : "lg:w-[min(46vw,620px)]"
                  } ${
                    isSelected
                      ? "ring-2 ring-blue-400/80"
                      : ""
                  }`}
                >
                  <div
                    style={{
                      borderRadius: `${config.cardRadius}px`,
                      height: `${config.cardHeight}px`,
                    }}
                    className="relative block w-full overflow-hidden bg-neutral-950 text-left"
                  >
                    <Image
                      src={service.imageUrl}
                      alt={service.title}
                      fill
                      unoptimized
                      sizes="(max-width: 768px) 100vw, 620px"
                      draggable={false}
                      style={{
                        filter: `blur(${
                          isOpen
                            ? config.hoverImageBlur
                            : config.defaultImageBlur
                        }px)`,
                      }}
                      className={`transform-gpu object-cover object-center transition-all duration-700 ease-out ${
                        isOpen ? "scale-[1.045]" : "scale-100"
                      }`}
                    />

                    {/* Blur & Overlay */}
                    <div
                      className="pointer-events-none absolute inset-0 transition-all duration-500 ease-out"
                      style={{
                        backgroundColor: `rgba(0, 0, 0, ${
                          (isOpen
                            ? config.hoverOverlayOpacity
                            : config.defaultOverlayOpacity) / 100
                        })`,
                        backdropFilter: `blur(${
                          isOpen
                            ? config.hoverImageBlur
                            : config.defaultImageBlur
                        }px)`,
                        WebkitMaskImage:
                          "linear-gradient(to bottom, transparent 0%, rgba(0, 0, 0, 0.12) 24%, black 64%, rgba(0, 0, 0, 0.35) 88%, transparent 100%)",
                        maskImage:
                          "linear-gradient(to bottom, transparent 0%, rgba(0, 0, 0, 0.12) 24%, black 64%, rgba(0, 0, 0, 0.35) 88%, transparent 100%)",
                      }}
                    />
                    <div
                      className="pointer-events-none absolute inset-0"
                      style={{
                        background:
                          "linear-gradient(to top, rgba(0, 0, 0, 0.92) 0%, rgba(0, 0, 0, 0.64) 30%, rgba(0, 0, 0, 0.18) 64%, transparent 84%)",
                      }}
                    />

                    {/* Card Header */}
                    <div className="absolute inset-x-0 top-0 flex items-start justify-between p-4 text-white sm:p-5 lg:p-7">
                      <div
                        style={{
                          width: `${config.badgeSize}px`,
                          height: `${config.badgeSize}px`,
                          backdropFilter: `blur(${config.badgeBlur}px)`,
                        }}
                        className={`${glassBtn} transition-transform duration-300 ${
                          isOpen ? "scale-110" : ""
                        }`}
                      >
                        <ServiceBadgeIcon
                          iconName={service.iconName}
                          iconSvg={service.iconSvg}
                          className="h-5 w-5"
                        />
                      </div>
                      <span
                        style={{ backdropFilter: `blur(${config.badgeBlur}px)` }}
                        className="inline-flex min-h-8 items-center rounded-full border border-white/40 bg-white/15 px-3 font-mono text-[10px] tracking-[0.18em] text-white/85 shadow-[inset_0_1px_0_rgba(255,255,255,0.4),0_8px_24px_rgba(0,0,0,0.18)] lg:min-h-9 lg:px-4 lg:text-xs lg:tracking-[0.22em]"
                      >
                        {slideNumber}
                      </span>
                    </div>

                    {/* Card Footer */}
                    <div className="absolute inset-x-0 bottom-0 p-4 text-white sm:p-5 lg:p-7 xl:p-9">
                      <p
                        style={{
                          fontSize: `${config.tagFontSize}px`,
                          letterSpacing: config.wideTagTracking
                            ? "0.22em"
                            : "0.04em",
                        }}
                        className="mb-2 font-semibold uppercase text-white/70 lg:mb-3"
                      >
                        {service.tags.join(" · ")}
                      </p>
                      <h3
                        style={{ fontSize: `${config.titleFontSize}px` }}
                        className="flex min-w-0 items-end justify-between gap-3 font-display font-bold tracking-tight !text-white leading-[1.15]"
                      >
                        <span className="min-w-0 break-words">
                          {service.title}
                        </span>
                      </h3>

                      {/* Expandable description */}
                      <div
                        className={`grid transition-all duration-300 ease-out ${
                          isOpen
                            ? "mt-3 grid-rows-[1fr] opacity-100 lg:mt-4"
                            : "grid-rows-[0fr] opacity-0"
                        }`}
                      >
                        <div className="overflow-hidden">
                          <div className="flex items-end justify-between gap-4 py-1">
                            <p
                              style={{
                                fontSize: `${config.descriptionFontSize}px`,
                              }}
                              className="max-w-lg flex-1 leading-relaxed text-white/85"
                            >
                              {service.description}
                            </p>
                            <span
                              style={{
                                width: `${config.badgeSize}px`,
                                height: `${config.badgeSize}px`,
                                backdropFilter: `blur(${config.badgeBlur}px)`,
                              }}
                              className={`${glassBtn} shrink-0 transition-transform duration-300 ${
                                isOpen ? "rotate-[-35deg]" : ""
                              }`}
                            >
                              <ArrowRight className="block h-5 w-5 shrink-0 stroke-[2.3]" />
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </InteractiveCard>
              );
            })}
          </StaggerGroup>
        </div>
      </div>
    </section>
  );
}
