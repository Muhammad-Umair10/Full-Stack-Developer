import { cacheLife, cacheTag } from "next/cache";
import type { ClientReview } from "../data/reviews";
import { isDatabaseConfigured, prisma } from "./prisma";

/**
 * Returns approved client reviews stored in PostgreSQL.
 * Returns an empty array when no approved reviews exist or the database is unavailable.
 */
export async function getReviews(): Promise<ClientReview[]> {
  "use cache";
  cacheTag("reviews");
  cacheLife("hours");

  if (!isDatabaseConfigured()) {
    return [];
  }

  try {
    const approvedRows = await prisma.review.findMany({
      where: { approved: true },
      orderBy: { createdAt: "desc" },
    });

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
  } catch (error) {
    console.warn("PostgreSQL reviews query failed:", error);
    return [];
  }
}
