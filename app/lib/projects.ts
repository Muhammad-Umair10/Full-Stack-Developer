import { cacheLife, cacheTag } from "next/cache";
import { isDatabaseConfigured, prisma } from "./prisma";
import {
  DEFAULT_SHOWCASE_PROJECTS,
  type ShowcaseProject,
} from "./projectsDefaults";

function parseTech(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return raw
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }
}

/**
 * Featured projects for the homepage showcase, managed from Admin → Projects.
 */
export async function getShowcaseProjects(): Promise<ShowcaseProject[]> {
  "use cache";
  cacheTag("projects");
  cacheLife("hours");

  if (!isDatabaseConfigured()) {
    return DEFAULT_SHOWCASE_PROJECTS;
  }

  try {
    const rows = await prisma.project.findMany({
      where: { featured: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    });

    if (rows.length === 0) {
      return DEFAULT_SHOWCASE_PROJECTS;
    }

    return rows.map((row, index) => ({
      id: row.id,
      title: row.title,
      category: row.category,
      badge: row.badge?.trim() || row.metrics || "Client Work",
      description: row.description,
      imageUrl: row.imageUrl?.trim() || "/assets/image.png",
      liveUrl: row.liveUrl === "#" ? "" : row.liveUrl,
      tech: parseTech(row.tech),
      featured: row.featured,
      sortOrder: Number.isFinite(row.sortOrder) ? row.sortOrder : index,
    }));
  } catch (error) {
    console.warn("PostgreSQL projects query failed:", error);
    return DEFAULT_SHOWCASE_PROJECTS;
  }
}
