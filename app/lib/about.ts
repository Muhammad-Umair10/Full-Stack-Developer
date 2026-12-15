import { cacheLife, cacheTag } from "next/cache";
import { isDatabaseConfigured, prisma } from "./prisma";
import {
  DEFAULT_ABOUT_PAGE,
  mapAboutPageRow,
  type AboutPageData,
} from "./aboutDefaults";

export async function getAboutPageData(): Promise<AboutPageData> {
  "use cache";
  cacheTag("about");
  cacheLife("hours");

  if (!isDatabaseConfigured()) {
    return DEFAULT_ABOUT_PAGE;
  }

  try {
    const row = await prisma.aboutPage.findUnique({ where: { id: "default" } });
    if (!row) return DEFAULT_ABOUT_PAGE;
    return mapAboutPageRow(row);
  } catch (error) {
    console.warn("PostgreSQL about page query failed; using defaults:", error);
    return DEFAULT_ABOUT_PAGE;
  }
}
