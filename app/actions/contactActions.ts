"use server";

import { revalidatePath, updateTag } from "next/cache";
import { requireAdminSession } from "../lib/adminAuth";
import { prisma } from "../lib/prisma";
import {
  serializeContactConfigForDb,
  type ContactFormConfigData,
} from "../lib/contactDefaults";
import type { AdminActionResult } from "./adminActions";

export async function saveContactFormConfigAction(
  input: ContactFormConfigData
): Promise<AdminActionResult> {
  try {
    await requireAdminSession();

    if (!input.heading.trim()) {
      return { success: false, error: "Contact page heading is required." };
    }
    if (input.fields.length === 0) {
      return { success: false, error: "Add at least one form field." };
    }
    const emptySelect = input.fields.find(
      (field) =>
        field.type === "select" &&
        field.options.map((item) => item.trim()).filter(Boolean).length === 0
    );
    if (emptySelect) {
      return {
        success: false,
        error: `Add options under “${emptySelect.label}” (select fields need at least one option).`,
      };
    }

    const data = serializeContactConfigForDb(input);
    await prisma.contactFormConfig.upsert({
      where: { id: "default" },
      create: { id: "default", ...data },
      update: data,
    });

    updateTag("contact");
    revalidatePath("/contact");
    revalidatePath("/");
    revalidatePath("/admin");
    revalidatePath("/admin/inquiries");
    return { success: true };
  } catch (error) {
    console.error("Failed to save contact form config:", error);
    return {
      success: false,
      error:
        "Could not save contact form settings. Run `npx prisma db push` if the table is missing.",
    };
  }
}
