import { sanitizeSvg } from "../../lib/sanitizeSvg";
import type { TechnologyIconData } from "../../lib/siteContentDefaults";

function TechnologyMark({ icon }: { icon: TechnologyIconData }) {
  if (icon.source === "svg") {
    const svg = sanitizeSvg(icon.svgMarkup);
    if (!svg) return null;
    return (
      <span
        aria-hidden="true"
        className="inline-flex h-14 w-14 items-center justify-center text-white opacity-60 grayscale transition-all duration-300 hover:opacity-100 hover:grayscale-0 [&_svg]:h-14 [&_svg]:w-14 [&_svg]:fill-current"
        dangerouslySetInnerHTML={{ __html: svg }}
      />
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`https://cdn.simpleicons.org/${icon.slug}/FFFFFF`}
      alt=""
      width="48"
      height="48"
      loading="lazy"
      className="h-14 w-14 object-contain opacity-60 grayscale transition-all duration-300 hover:opacity-100 hover:grayscale-0"
    />
  );
}

export default function TechnologiesMarquee({
  icons,
}: {
  icons: TechnologyIconData[];
}) {
  return (
    <div
      id="technologies"
      role="region"
      aria-label="Technology stack and hosting"
      className="relative flex w-full flex-col items-center justify-center overflow-hidden py-6 sm:py-8"
    >
      <div className="group w-full overflow-hidden [--duration:30s]">
        <div
          className="flex w-max animate-marquee flex-row group-hover:[animation-play-state:paused]"
          style={{ animationDuration: "var(--duration)" }}
        >
          {[0, 1].map((trackIndex) => (
            <div
              key={trackIndex}
              aria-hidden={trackIndex === 1}
              className="flex shrink-0 flex-row gap-3 px-1.5 sm:gap-5 sm:px-2.5"
            >
              {icons.map((technology) => (
                <div
                  key={`${trackIndex}-${technology.id}`}
                  className="flex min-h-11 shrink-0 items-center justify-center sm:min-h-12 sm:px-6"
                  title={technology.name}
                >
                  <TechnologyMark icon={technology} />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
