import type {
  ServiceFaq,
  ServiceHighlight,
  ServiceProcessStep,
  ServiceSlideData,
} from "./servicesDefaults";
import { DEFAULT_SERVICE_SLIDES, slugifyServiceTitle } from "./servicesDefaults";

export function parseJsonArray<T>(raw: string | null | undefined, fallback: T[]): T[] {
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : fallback;
  } catch {
    return fallback;
  }
}

export function parseTaggedList(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return raw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }
}

function normalizeHighlights(value: unknown): ServiceHighlight[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const row = item as Record<string, unknown>;
      const title = String(row.title ?? "").trim();
      const description = String(row.description ?? "").trim();
      if (!title && !description) return null;
      return { title: title || "Untitled", description };
    })
    .filter((item): item is ServiceHighlight => Boolean(item));
}

function normalizeProcessSteps(value: unknown): ServiceProcessStep[] {
  return normalizeHighlights(value);
}

function defaultByTitle(title: string): ServiceSlideData | undefined {
  return DEFAULT_SERVICE_SLIDES.find(
    (slide) => slide.title.toLowerCase() === title.trim().toLowerCase()
  );
}

type ServiceSlideRow = {
  id: string;
  sortOrder: number;
  slug?: string | null;
  iconName: string;
  iconSvg?: string | null;
  tags: string;
  title: string;
  description: string;
  ctaUrl: string;
  imageUrl: string;
  pageEyebrow?: string | null;
  pageHeading?: string | null;
  pageSummary?: string | null;
  pageBody?: string | null;
  fitLabel?: string | null;
  fitBody?: string | null;
  highlightsHeading?: string | null;
  highlightsSubheading?: string | null;
  highlights?: string | null;
  processHeading?: string | null;
  processSteps?: string | null;
  outcomes?: string | null;
  caseStudyEyebrow?: string | null;
  caseStudyTitle?: string | null;
  caseStudyBody?: string | null;
  caseStudyHref?: string | null;
  caseStudyImageUrl?: string | null;
  faqs?: string | null;
  detailCtaLabel?: string | null;
  detailCtaHref?: string | null;
};

function normalizeFaqs(value: unknown): ServiceFaq[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const row = item as Record<string, unknown>;
      const question = String(row.question ?? row.title ?? "").trim();
      const answer = String(row.answer ?? row.description ?? "").trim();
      if (!question && !answer) return null;
      return { question: question || "Question", answer };
    })
    .filter((item): item is ServiceFaq => Boolean(item));
}

export function mapServiceSlideRow(row: ServiceSlideRow): ServiceSlideData {
  const fallback = defaultByTitle(row.title);
  const slug =
    row.slug?.trim() ||
    fallback?.slug ||
    slugifyServiceTitle(row.title) ||
    `service-${row.sortOrder + 1}`;

  const highlights = normalizeHighlights(
    parseJsonArray(row.highlights, fallback?.highlights ?? [])
  );
  const processSteps = normalizeProcessSteps(
    parseJsonArray(row.processSteps, fallback?.processSteps ?? [])
  );
  const outcomes = parseJsonArray<string>(
    row.outcomes,
    fallback?.outcomes ?? []
  ).map(String);

  return {
    id: row.id,
    sortOrder: row.sortOrder,
    slug,
    iconName: row.iconName,
    iconSvg: row.iconSvg?.trim() || "",
    tags: parseTaggedList(row.tags),
    title: row.title,
    description: row.description,
    ctaUrl: row.ctaUrl?.trim() || `/services/${slug}`,
    imageUrl: row.imageUrl,
    pageEyebrow: row.pageEyebrow?.trim() || fallback?.pageEyebrow || "",
    pageHeading: row.pageHeading?.trim() || fallback?.pageHeading || row.title,
    pageSummary:
      row.pageSummary?.trim() || fallback?.pageSummary || row.description,
    pageBody: row.pageBody?.trim() || fallback?.pageBody || row.description,
    fitLabel: row.fitLabel?.trim() || fallback?.fitLabel || "A good fit",
    fitBody: row.fitBody?.trim() || fallback?.fitBody || "",
    highlightsHeading:
      row.highlightsHeading?.trim() || fallback?.highlightsHeading || "",
    highlightsSubheading:
      row.highlightsSubheading?.trim() || fallback?.highlightsSubheading || "",
    highlights: highlights.length ? highlights : fallback?.highlights ?? [],
    processHeading:
      row.processHeading?.trim() || fallback?.processHeading || "",
    processSteps: processSteps.length
      ? processSteps
      : fallback?.processSteps ?? [],
    outcomes: outcomes.length ? outcomes : fallback?.outcomes ?? [],
    caseStudyEyebrow:
      row.caseStudyEyebrow?.trim() || fallback?.caseStudyEyebrow || "Published work",
    caseStudyTitle:
      row.caseStudyTitle?.trim() || fallback?.caseStudyTitle || "",
    caseStudyBody:
      row.caseStudyBody?.trim() || fallback?.caseStudyBody || "",
    caseStudyHref:
      row.caseStudyHref?.trim() || fallback?.caseStudyHref || "/#projects",
    caseStudyImageUrl:
      row.caseStudyImageUrl?.trim() ||
      fallback?.caseStudyImageUrl ||
      row.imageUrl,
    faqs: (() => {
      const faqs = normalizeFaqs(parseJsonArray(row.faqs, fallback?.faqs ?? []));
      return faqs.length ? faqs : fallback?.faqs ?? [];
    })(),
    detailCtaLabel:
      row.detailCtaLabel?.trim() ||
      fallback?.detailCtaLabel ||
      "Discuss this build",
    detailCtaHref:
      row.detailCtaHref?.trim() || fallback?.detailCtaHref || "/#contact",
  };
}

export function serializeServiceSlideForDb(
  slide: ServiceSlideData,
  sortOrder: number
) {
  const slug =
    slide.slug.trim() ||
    slugifyServiceTitle(slide.title) ||
    `service-${sortOrder + 1}`;

  return {
    sortOrder,
    slug,
    iconName: slide.iconName,
    iconSvg: slide.iconSvg?.trim() || "",
    tags: JSON.stringify(slide.tags),
    title: slide.title.trim() || "Untitled Service",
    description: slide.description.trim(),
    ctaUrl: slide.ctaUrl.trim() || `/services/${slug}`,
    imageUrl: slide.imageUrl.trim() || "/assets/website.jfif",
    pageEyebrow: slide.pageEyebrow.trim(),
    pageHeading: slide.pageHeading.trim() || slide.title.trim(),
    pageSummary: slide.pageSummary.trim() || slide.description.trim(),
    pageBody: slide.pageBody.trim() || slide.description.trim(),
    fitLabel: slide.fitLabel?.trim() || "A good fit",
    fitBody: slide.fitBody?.trim() || "",
    highlightsHeading: slide.highlightsHeading?.trim() || "",
    highlightsSubheading: slide.highlightsSubheading?.trim() || "",
    highlights: JSON.stringify(slide.highlights ?? []),
    processHeading: slide.processHeading?.trim() || "",
    processSteps: JSON.stringify(slide.processSteps ?? []),
    outcomes: JSON.stringify(slide.outcomes ?? []),
    caseStudyEyebrow: slide.caseStudyEyebrow?.trim() || "Published work",
    caseStudyTitle: slide.caseStudyTitle?.trim() || "",
    caseStudyBody: slide.caseStudyBody?.trim() || "",
    caseStudyHref: slide.caseStudyHref?.trim() || "/#projects",
    caseStudyImageUrl: slide.caseStudyImageUrl?.trim() || "",
    faqs: JSON.stringify(slide.faqs ?? []),
    detailCtaLabel: slide.detailCtaLabel.trim() || "Discuss this build",
    detailCtaHref: slide.detailCtaHref.trim() || "/#contact",
  };
}

export function formatNamedPairs(
  items: Array<{ title: string; description: string }>
): string {
  return items
    .map((item) => `${item.title} — ${item.description}`.trim())
    .join("\n");
}

export function formatFaqs(
  faqs: Array<{ question: string; answer: string }>
): string {
  return faqs
    .map((faq) => `${faq.question} — ${faq.answer}`.trim())
    .join("\n");
}

export function parseFaqs(raw: string): Array<{
  question: string;
  answer: string;
}> {
  return parseNamedPairs(raw).map((item) => ({
    question: item.title,
    answer: item.description,
  }));
}

export function parseNamedPairs(raw: string): Array<{
  title: string;
  description: string;
}> {
  return raw
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const parts = line.split(/\s+[—–|-]\s+/);
      if (parts.length >= 2) {
        return {
          title: parts[0].trim(),
          description: parts.slice(1).join(" — ").trim(),
        };
      }
      return { title: line, description: "" };
    });
}
