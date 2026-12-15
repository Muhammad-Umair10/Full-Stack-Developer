"use server";

import { revalidatePath, updateTag } from "next/cache";
import { isDatabaseConfigured, prisma } from "../lib/prisma";
import { getContactFormConfig } from "../lib/contact";

export interface InquiryFormState {
  success: boolean;
  message: string;
  errors?: Record<string, string>;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Validates and stores contact form submissions, including dynamic custom fields.
 */
export async function submitInquiryAction(
  _prev: InquiryFormState,
  formData: FormData
): Promise<InquiryFormState> {
  void _prev;

  if (!isDatabaseConfigured()) {
    return {
      success: false,
      message: "Contact form is temporarily unavailable. Please email instead.",
    };
  }

  const config = await getContactFormConfig();
  const errors: Record<string, string> = {};
  const fieldValues: Record<string, string> = {};

  for (const field of config.fields) {
    const raw = String(formData.get(field.key) || "").trim();
    if (field.required && !raw) {
      errors[field.key] = `${field.label} is required.`;
      continue;
    }
    if (field.type === "email" && raw && !EMAIL_REGEX.test(raw)) {
      errors[field.key] = "Enter a valid email address.";
      continue;
    }
    if (field.type === "select" && raw) {
      if (field.options.length > 0 && !field.options.includes(raw)) {
        errors[field.key] = `Choose a valid ${field.label.toLowerCase()}.`;
        continue;
      }
    }
    fieldValues[field.key] = raw;
  }

  const name = fieldValues.name || String(formData.get("name") || "").trim();
  const email = fieldValues.email || String(formData.get("email") || "").trim();
  const message =
    fieldValues.message || String(formData.get("message") || "").trim();
  const service =
    fieldValues.service || String(formData.get("service") || "").trim();
  const budget =
    fieldValues.budget || String(formData.get("budget") || "").trim();

  if (!name) errors.name = "Name is required.";
  if (!email) errors.email = "Email is required.";
  else if (!EMAIL_REGEX.test(email)) errors.email = "Enter a valid email.";
  if (!message || message.length < 10) {
    errors.message = "Share at least a short project note (10+ characters).";
  }

  if (Object.keys(errors).length > 0) {
    return {
      success: false,
      message: "Please fix the highlighted fields.",
      errors,
    };
  }

  try {
    await prisma.inquiry.create({
      data: {
        name,
        email,
        service,
        budget: budget || null,
        message,
        fieldsJson: JSON.stringify(fieldValues),
        read: false,
      },
    });

    updateTag("contact");
    revalidatePath("/admin");
    revalidatePath("/admin/inquiries");
    revalidatePath("/contact");

    return {
      success: true,
      message:
        "Thanks — your message is in. I’ll reply on a working day with next steps.",
    };
  } catch (error) {
    console.error("Failed to save inquiry:", error);
    return {
      success: false,
      message:
        "Could not send your message. Email me directly or try again shortly.",
    };
  }
}
