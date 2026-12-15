import { SERVICE_ICON_OPTIONS } from "./serviceIcons";

export function getSimpleIconSlug(iconName: string): string | null {
  if (!iconName.startsWith("si:")) return null;
  const slug = iconName.slice(3).trim();
  return slug || null;
}

export default function ServiceBadgeIcon({
  iconName,
  iconSvg = "",
  className = "h-5 w-5",
}: {
  iconName: string;
  iconSvg?: string;
  className?: string;
}) {
  if (iconSvg.trim()) {
    return (
      <span
        className={`inline-flex items-center justify-center text-current [&_svg]:h-full [&_svg]:w-full [&_svg]:fill-current ${className}`}
        dangerouslySetInnerHTML={{ __html: iconSvg }}
      />
    );
  }

  const simpleSlug = getSimpleIconSlug(iconName);
  if (simpleSlug) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={`https://cdn.simpleicons.org/${simpleSlug}/FFFFFF`}
        alt=""
        className={className}
      />
    );
  }

  const Icon =
    SERVICE_ICON_OPTIONS[iconName]?.Icon ||
    SERVICE_ICON_OPTIONS.MonitorSmartphone.Icon;

  return <Icon className={className} />;
}
