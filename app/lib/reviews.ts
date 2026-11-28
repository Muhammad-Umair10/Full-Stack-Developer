import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { cacheLife, cacheTag } from "next/cache";
import { CLIENT_REVIEWS, type ClientReview } from "../data/reviews";
import { isDatabaseConfigured, prisma } from "./prisma";

const SUBMITTED_REVIEWS_PATH = path.join(
  process.cwd(),
  "app",
  "data",
  "submitted-reviews.json"
);

async function readSubmittedReviews(): Promise<ClientReview[]> {
  try {
    const raw = await readFile(SUBMITTED_REVIEWS_PATH, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ClientReview[]) : [];
  } catch (error) {
    const code = (error as NodeJS.ErrnoException)?.code;
    if (code === "ENOENT") {
      return [];
    }
    throw error;
  }
}

/**
 * Returns published reviews from PostgreSQL (when configured and populated),
 * falling back to local JSON + seeded reviews when PostgreSQL is not yet initialized.
 */
export async function getReviews(): Promise<ClientReview[]> {
  "use cache";
  cacheTag("reviews");
  cacheLife("hours");

  if (isDatabaseConfigured()) {
    try {
      const totalInDb = await prisma.review.count();
      if (totalInDb > 0) {
        const approvedRows = await prisma.review.findMany({
          where: { approved: true },
          orderBy: { createdAt: "desc" },
        });

        if (approvedRows.length > 0) {
          return approvedRows.map((row) => ({
            id: row.id,
            clientName: row.clientName,
            role: row.role,
            company: row.company,
            projectType: row.projectType,
            rating: row.rating,
            quote: row.quote,
            metricBadge: row.metricBadge || "Verified Client Project",
            avatarInitials: row.avatarInitials,
            featured: row.featured,
          }));
        }
      }
    } catch (error) {
      console.warn(
        "PostgreSQL reviews query failed; falling back to local reviews:",
        error
      );
    }
  }

  const submitted = await readSubmittedReviews();
  return [...submitted, ...CLIENT_REVIEWS];
}

/**
 * Persists a newly submitted review to the local JSON fallback store.
 */
export async function saveSubmittedReview(review: ClientReview): Promise<void> {
  const existing = await readSubmittedReviews();
  const updated = [review, ...existing];

  await mkdir(path.dirname(SUBMITTED_REVIEWS_PATH), { recursive: true });
  await writeFile(
    SUBMITTED_REVIEWS_PATH,
    `${JSON.stringify(updated, null, 2)}\n`,
    "utf8"
  );
}
