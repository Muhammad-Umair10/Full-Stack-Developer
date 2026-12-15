import { cacheLife, cacheTag } from "next/cache";
import { isDatabaseConfigured, prisma } from "./prisma";
import {
  DEFAULT_CONTACT_CONFIG,
  mapContactConfigRow,
  type ContactFormConfigData,
} from "./contactDefaults";

export async function getContactFormConfig(): Promise<ContactFormConfigData> {
  "use cache";
  cacheTag("contact");
  cacheLife("hours");

  if (!isDatabaseConfigured()) {
    return DEFAULT_CONTACT_CONFIG;
  }

  try {
    const row = await prisma.contactFormConfig.findUnique({
      where: { id: "default" },
    });
    if (!row) return DEFAULT_CONTACT_CONFIG;
    return mapContactConfigRow(row);
  } catch (error) {
    console.warn("PostgreSQL contact config query failed; using defaults:", error);
    return DEFAULT_CONTACT_CONFIG;
  }
}
