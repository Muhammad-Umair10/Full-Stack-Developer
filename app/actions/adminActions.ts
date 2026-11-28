"use server";

import { revalidatePath, updateTag } from "next/cache";
import { requireAdminSession } from "../lib/adminAuth";
import { prisma } from "../lib/prisma";
import { CLIENT_REVIEWS } from "../data/reviews";

export interface AdminActionResult<T = undefined> {
  success: boolean;
  error?: string;
  data?: T;
}

export interface SerializedProject {
  id: string;
  title: string;
  category: string;
  description: string;
  metrics: string;
  tech: string[];
  liveUrl: string;
  githubUrl: string | null;
  featured: boolean;
  createdAt: string;
}

function parseTechStack(raw: string): string[] {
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

export async function toggleReviewApprovalAction(
  id: string,
  nextApproved: boolean
): Promise<AdminActionResult> {
  try {
    await requireAdminSession();
    await prisma.review.update({
      where: { id },
      data: { approved: nextApproved },
    });
    updateTag("reviews");
    revalidatePath("/admin");
    return { success: true };
  } catch (error) {
    console.error("Failed to update review approval:", error);
    return {
      success: false,
      error: "Could not update review status. Verify your database connection.",
    };
  }
}

export async function deleteReviewAction(
  id: string
): Promise<AdminActionResult> {
  try {
    await requireAdminSession();
    await prisma.review.delete({ where: { id } });
    updateTag("reviews");
    revalidatePath("/admin");
    return { success: true };
  } catch (error) {
    console.error("Failed to delete review:", error);
    return {
      success: false,
      error: "Could not delete review.",
    };
  }
}

export async function addProjectAction(input: {
  title: string;
  category: string;
  description?: string;
  metrics: string;
  tech: string[];
  liveUrl: string;
  githubUrl?: string;
  featured?: boolean;
}): Promise<AdminActionResult<SerializedProject>> {
  try {
    await requireAdminSession();
    const title = input.title.trim();
    if (!title) {
      return { success: false, error: "Project title is required." };
    }

    const created = await prisma.project.create({
      data: {
        title,
        category: input.category.trim() || "Full-Stack",
        description:
          input.description?.trim() ||
          input.metrics.trim() ||
          "Custom production build.",
        metrics: input.metrics.trim() || "Production Ready",
        tech: JSON.stringify(input.tech),
        liveUrl: input.liveUrl.trim() || "#",
        githubUrl: input.githubUrl?.trim() || null,
        featured: input.featured ?? true,
      },
    });

    revalidatePath("/admin");
    revalidatePath("/");

    return {
      success: true,
      data: {
        id: created.id,
        title: created.title,
        category: created.category,
        description: created.description,
        metrics: created.metrics,
        tech: parseTechStack(created.tech),
        liveUrl: created.liveUrl,
        githubUrl: created.githubUrl,
        featured: created.featured,
        createdAt: created.createdAt.toISOString().slice(0, 10),
      },
    };
  } catch (error) {
    console.error("Failed to add project:", error);
    return {
      success: false,
      error: "Could not save project to database.",
    };
  }
}

export async function deleteProjectAction(
  id: string
): Promise<AdminActionResult> {
  try {
    await requireAdminSession();
    await prisma.project.delete({ where: { id } });
    revalidatePath("/admin");
    revalidatePath("/");
    return { success: true };
  } catch (error) {
    console.error("Failed to delete project:", error);
    return {
      success: false,
      error: "Could not delete project.",
    };
  }
}

export async function toggleInquiryReadAction(
  id: string,
  nextRead: boolean
): Promise<AdminActionResult> {
  try {
    await requireAdminSession();
    await prisma.inquiry.update({
      where: { id },
      data: { read: nextRead },
    });
    revalidatePath("/admin");
    return { success: true };
  } catch (error) {
    console.error("Failed to update inquiry:", error);
    return {
      success: false,
      error: "Could not update inquiry status.",
    };
  }
}

export async function deleteInquiryAction(
  id: string
): Promise<AdminActionResult> {
  try {
    await requireAdminSession();
    await prisma.inquiry.delete({ where: { id } });
    revalidatePath("/admin");
    return { success: true };
  } catch (error) {
    console.error("Failed to delete inquiry:", error);
    return {
      success: false,
      error: "Could not delete inquiry.",
    };
  }
}

/**
 * Seeds starter reviews, projects, and an inquiry into PostgreSQL if tables are empty.
 */
export async function seedSampleDataAction(): Promise<AdminActionResult> {
  try {
    await requireAdminSession();

    const [reviewCount, projectCount, inquiryCount] = await Promise.all([
      prisma.review.count(),
      prisma.project.count(),
      prisma.inquiry.count(),
    ]);

    if (reviewCount === 0) {
      await prisma.review.createMany({
        data: [
          {
            clientName: "Hamza Siddiqui",
            role: "Operations Director",
            company: "Nexus Logistics PK",
            projectType: "Enterprise ERP / Admin Dashboard",
            rating: 5,
            quote:
              "Umair built our custom procurement and inventory dashboard from the ground up. His database schema design eliminated duplicate stock entries, and the interface is fast and intuitive for our warehouse team. Communication was clear at every milestone, and he delivered clean, well-documented code right on schedule.",
            metricBadge: "Zero Duplicate Stock Entries",
            avatarInitials: "HS",
            approved: false,
            featured: true,
          },
          ...CLIENT_REVIEWS.map((r) => ({
            clientName: r.clientName,
            role: r.role,
            company: r.company,
            projectType: r.projectType,
            rating: r.rating,
            quote: r.quote,
            metricBadge: r.metricBadge,
            avatarInitials: r.avatarInitials,
            approved: true,
            featured: Boolean(r.featured),
          })),
        ],
      });
    }

    if (projectCount === 0) {
      await prisma.project.createMany({
        data: [
          {
            title: "MiOps Enterprise ERP",
            category: "Enterprise / ERP",
            description:
              "Procurement, inventory reconciliation, and relational stock control platform built with strict PostgreSQL integrity.",
            metrics: "Strict relational integrity with PostgreSQL & Prisma",
            tech: JSON.stringify([
              "Next.js",
              "TypeScript",
              "Prisma",
              "PostgreSQL",
            ]),
            liveUrl: "#",
            featured: true,
          },
          {
            title: "Shift Run E-Commerce",
            category: "E-Commerce",
            description:
              "High-speed headless footwear storefront powered by Lunar PHP and Next.js.",
            metrics: "Headless architecture powered by Lunar PHP & Next.js",
            tech: JSON.stringify([
              "Next.js",
              "Lunar PHP",
              "Laravel",
              "Tailwind CSS",
            ]),
            liveUrl: "#",
            featured: true,
          },
        ],
      });
    }

    if (inquiryCount === 0) {
      await prisma.inquiry.create({
        data: {
          name: "Daniel Brooks",
          email: "daniel@brooksdigital.au",
          budget: "$2,500 - $4,000",
          message:
            "Looking for a custom Next.js + PostgreSQL build for our agency site with interactive case studies.",
          read: false,
        },
      });
    }

    updateTag("reviews");
    revalidatePath("/admin");
    return { success: true };
  } catch (error) {
    console.error("Failed to seed database:", error);
    return {
      success: false,
      error: "Could not seed PostgreSQL tables. Make sure the schema is pushed.",
    };
  }
}
