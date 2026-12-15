"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type {
  HeroCopy,
  HeroSectionData,
  HeroSlideData,
} from "../../lib/siteContentDefaults";

function HeroPicture({
  desktop,
  mobile,
}: {
  desktop: string;
  mobile: string;
}) {
  const desktopSrc = desktop || mobile;
  const mobileSrc = mobile || desktop;
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={mobileSrc}
        alt=""
        className="absolute inset-0 h-full w-full object-cover object-center md:hidden"
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={desktopSrc}
        alt=""
        className="absolute inset-0 hidden h-full w-full object-cover object-center md:block"
      />
    </>
  );
}

function HeroCopyBlock({ copy }: { copy: HeroCopy }) {
  return (
    <div className="pointer-events-auto w-full max-w-3xl text-left">
      {copy.eyebrow && (
        <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-white/70 sm:text-sm lg:mt-10">
          {copy.eyebrow}
        </p>
      )}
      <h1 className="break-words text-balance text-3xl font-bold leading-[1.08] tracking-tight text-white sm:text-4xl md:text-5xl lg:text-6xl">
        {copy.heading}
      </h1>
      {copy.shortDescription && (
        <p className="mt-4 max-w-2xl text-lg font-medium leading-snug text-white/90 sm:text-xl md:text-2xl">
          {copy.shortDescription}
        </p>
      )}
      {copy.description && (
        <p className="mt-6 max-w-xl text-base leading-relaxed text-white/75 sm:text-lg">
          {copy.description}
        </p>
      )}
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        {copy.primaryButtonLabel && (
          <a
            href={copy.primaryButtonHref || "#projects"}
            className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-white px-7 py-3.5 text-sm font-bold text-black transition-colors hover:bg-white/85 sm:w-auto"
          >
            {copy.primaryButtonLabel}
          </a>
        )}
        {copy.secondaryButtonLabel && (
          <a
            href={copy.secondaryButtonHref || "/about"}
            className="inline-flex min-h-12 w-full items-center justify-center rounded-full border border-white/50 bg-black/25 px-7 py-3.5 text-sm font-bold text-white backdrop-blur-sm transition-colors hover:bg-white/10 sm:w-auto"
          >
            {copy.secondaryButtonLabel}
          </a>
        )}
      </div>
    </div>
  );
}

export default function HeroSection({
  hero,
  slides,
}: {
  hero: HeroSectionData;
  slides: HeroSlideData[];
}) {
  const sliderSlides = slides.length > 0 ? slides : [hero];
  const useSlider = hero.mode === "slider" && sliderSlides.length > 1;
  const [index, setIndex] = useState(0);
  const safeIndex = Math.min(index, Math.max(sliderSlides.length - 1, 0));
  const active = useSlider
    ? sliderSlides[safeIndex]
    : hero.mode === "slider"
      ? sliderSlides[0]
      : hero;
  const isFirst = safeIndex === 0;
  const isLast = safeIndex >= sliderSlides.length - 1;

  useEffect(() => {
    if (!useSlider || isLast) return;
    const timer = window.setInterval(() => {
      setIndex((current) => {
        if (current >= sliderSlides.length - 1) return current;
        return current + 1;
      });
    }, 7000);
    return () => window.clearInterval(timer);
  }, [useSlider, isLast, sliderSlides.length]);

  return (
    <section className="relative flex min-h-[680px] flex-col justify-end p-3 sm:min-h-screen">
      <div className="pointer-events-none absolute inset-3 z-0 flex items-center justify-center p-1">
        <div className="pointer-events-auto relative h-full min-h-0 w-full max-w-[1800px] overflow-hidden rounded-2xl bg-black shadow-[0_8px_30px_rgba(0,0,0,0.12),inset_0_1px_0_rgba(255,255,255,0.1)] ring-1 ring-white/10">
          <HeroPicture
            desktop={active.desktopImageUrl}
            mobile={active.mobileImageUrl}
          />
          <div className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-r from-black/80 via-black/40 to-black/10" />
          <div className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-t from-black/60 via-transparent to-black/15" />
          <div className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-center px-6 py-24 sm:px-10 md:px-14 lg:px-20">
            <HeroCopyBlock copy={active} />
          </div>
          {useSlider && (
            <div className="absolute bottom-5 right-5 z-20 flex items-center gap-2">
              <button
                type="button"
                aria-label="Previous hero slide"
                disabled={isFirst}
                onClick={() => setIndex((current) => Math.max(0, current - 1))}
                className="grid h-9 w-9 place-items-center rounded-full border border-white/25 bg-black/35 text-white backdrop-blur-sm transition hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-35"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              {sliderSlides.map((slide, slideIndex) => (
                <button
                  key={"id" in slide ? slide.id : slideIndex}
                  type="button"
                  aria-label={`Show hero slide ${slideIndex + 1}`}
                  onClick={() => setIndex(slideIndex)}
                  className={`h-2.5 rounded-full transition-all ${
                    slideIndex === safeIndex ? "w-8 bg-white" : "w-2.5 bg-white/45"
                  }`}
                />
              ))}
              <button
                type="button"
                aria-label="Next hero slide"
                disabled={isLast}
                onClick={() =>
                  setIndex((current) =>
                    Math.min(sliderSlides.length - 1, current + 1)
                  )
                }
                className="grid h-9 w-9 place-items-center rounded-full border border-white/25 bg-black/35 text-white backdrop-blur-sm transition hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-35"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
