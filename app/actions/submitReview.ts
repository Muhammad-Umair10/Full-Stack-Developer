"use server";

import { revalidatePath, updateTag } from "next/cache";
import { isDatabaseConfigured, prisma } from "../lib/prisma";

export interface ReviewFormValues {
  clientName: string;
  role: string;
  company: string;
  projectType: string;
  metricBadge: string;
  quote: string;
  rating: number;
}

export interface ReviewFormState {
  success: boolean;
  message: string;
  errors?: Partial<
    Record<
      "clientName" | "role" | "company" | "projectType" | "rating" | "quote",
      string
    >
  >;
  values?: ReviewFormValues;
}

/**
 * Validates and saves client review submissions directly to PostgreSQL.
 */
export async function submitReviewAction(
  prevState: ReviewFormState,
  formData: FormData
): Promise<ReviewFormState> {
  void prevState;

  const clientName = String(formData.get("clientName") || "").trim();
  const role = String(formData.get("role") || "").trim();
  const company = String(formData.get("company") || "").trim();
  const projectType = String(formData.get("projectType") || "").trim();
  const metricBadge = String(formData.get("metricBadge") || "").trim();
  const quote = String(formData.get("quote") || "").trim();
  const rating = Number(formData.get("rating") ?? 0);

  const errors: ReviewFormState["errors"] = {};

  if (clientName.length < 2) {
    errors.clientName = "Please enter your full name.";
  }
  if (role.length < 2) {
    errors.role = "Please enter your role or title.";
  }
  if (company.length < 2) {
    errors.company = "Please enter your company or project name.";
  }
  if (!projectType) {
    errors.projectType = "Please select a project category.";
  }
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    errors.rating = "Please select a star rating between 1 and 5.";
  }
  if (quote.length < 20) {
    errors.quote = "Please share at least 20 characters about your experience.";
  } else if (quote.length > 500) {
    errors.quote = "Please keep your review under 500 characters.";
  }

  const preservedValues: ReviewFormValues = {
    clientName,
    role,
    company,
    projectType,
    metricBadge,
    quote,
    rating: Number.isInteger(rating) && rating >= 1 && rating <= 5 ? rating : 5,
  };

  if (Object.keys(errors).length > 0) {
    return {
      success: false,
      message: "Please fix the highlighted fields below.",
      errors,
      values: preservedValues,
    };
  }

  if (!isDatabaseConfigured()) {
    return {
      success: false,
      message: "Database is not configured. Please try again later.",
      values: preservedValues,
    };
  }

  const avatarInitials = clientName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  try {
    await prisma.review.create({
      data: {
        clientName,
        role,
        company,
        projectType,
        rating,
        quote,
        metricBadge: metricBadge || "Verified Client Project",
        avatarInitials,
        approved: false,
      },
    });

    updateTag("reviews");
    revalidatePath("/admin");

    return {
      success: true,
      message:
        "Thank you! Your review has been submitted and is pending admin approval.",
    };
  } catch (error) {
    console.error("Failed to save review:", error);
    return {
      success: false,
      message:
        "Something went wrong while submitting your review. Please try again.",
      values: preservedValues,
    };
  }
}
