"use server";

import { revalidatePath, updateTag } from "next/cache";
import { requireAdminSession } from "../lib/adminAuth";
import { prisma } from "../lib/prisma";
import { hashPassword } from "../lib/password";
import {
  DEFAULT_SERVICES_CONFIG,
  DEFAULT_SERVICE_SLIDES,
  type ServiceSlideData,
  type ServicesSectionConfigData,
} from "../lib/servicesDefaults";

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
  badge: string;
  imageUrl: string;
  tech: string[];
  liveUrl: string;
  githubUrl: string | null;
  featured: boolean;
  sortOrder: number;
  createdAt: string;
}

export interface SerializedAdminUser {
  id: string;
  email: string;
  name: string | null;
  createdAt: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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

function serializeProject(created: {
  id: string;
  title: string;
  category: string;
  description: string;
  metrics: string;
  badge: string;
  imageUrl: string;
  tech: string;
  liveUrl: string;
  githubUrl: string | null;
  featured: boolean;
  sortOrder: number;
  createdAt: Date;
}): SerializedProject {
  return {
    id: created.id,
    title: created.title,
    category: created.category,
    description: created.description,
    metrics: created.metrics,
    badge: created.badge,
    imageUrl: created.imageUrl,
    tech: parseTechStack(created.tech),
    liveUrl: created.liveUrl,
    githubUrl: created.githubUrl,
    featured: created.featured,
    sortOrder: created.sortOrder,
    createdAt: created.createdAt.toISOString().slice(0, 10),
  };
}

export async function addProjectAction(input: {
  title: string;
  category: string;
  description?: string;
  metrics?: string;
  badge?: string;
  imageUrl?: string;
  tech: string[];
  liveUrl: string;
  githubUrl?: string;
  featured?: boolean;
  sortOrder?: number;
}): Promise<AdminActionResult<SerializedProject>> {
  try {
    await requireAdminSession();
    const title = input.title.trim();
    if (!title) {
      return { success: false, error: "Project title is required." };
    }

    const count = await prisma.project.count();
    const created = await prisma.project.create({
      data: {
        title,
        category: input.category.trim() || "Full-Stack",
        description:
          input.description?.trim() ||
          input.metrics?.trim() ||
          "Custom production build.",
        metrics: input.metrics?.trim() || "Production Ready",
        badge: input.badge?.trim() || "Client Work",
        imageUrl: input.imageUrl?.trim() || "/assets/image.png",
        tech: JSON.stringify(input.tech),
        liveUrl: input.liveUrl.trim() || "#",
        githubUrl: input.githubUrl?.trim() || null,
        featured: input.featured ?? true,
        sortOrder:
          typeof input.sortOrder === "number" ? input.sortOrder : count,
      },
    });

    updateTag("projects");
    revalidatePath("/admin");
    revalidatePath("/admin/projects");
    revalidatePath("/");

    return {
      success: true,
      data: serializeProject(created),
    };
  } catch (error) {
    console.error("Failed to add project:", error);
    return {
      success: false,
      error: "Could not save project to database.",
    };
  }
}

export async function updateProjectAction(input: {
  id: string;
  title: string;
  category: string;
  description?: string;
  metrics?: string;
  badge?: string;
  imageUrl?: string;
  tech: string[];
  liveUrl: string;
  githubUrl?: string;
  featured?: boolean;
  sortOrder?: number;
}): Promise<AdminActionResult<SerializedProject>> {
  try {
    await requireAdminSession();
    const title = input.title.trim();
    if (!title) {
      return { success: false, error: "Project title is required." };
    }

    const updated = await prisma.project.update({
      where: { id: input.id },
      data: {
        title,
        category: input.category.trim() || "Full-Stack",
        description:
          input.description?.trim() ||
          input.metrics?.trim() ||
          "Custom production build.",
        metrics: input.metrics?.trim() || "Production Ready",
        badge: input.badge?.trim() || "Client Work",
        imageUrl: input.imageUrl?.trim() || "/assets/image.png",
        tech: JSON.stringify(input.tech),
        liveUrl: input.liveUrl.trim() || "#",
        githubUrl: input.githubUrl?.trim() || null,
        featured: input.featured ?? true,
        sortOrder:
          typeof input.sortOrder === "number" ? input.sortOrder : undefined,
      },
    });

    updateTag("projects");
    revalidatePath("/admin");
    revalidatePath("/admin/projects");
    revalidatePath("/");

    return { success: true, data: serializeProject(updated) };
  } catch (error) {
    console.error("Failed to update project:", error);
    return {
      success: false,
      error: "Could not update project.",
    };
  }
}

export async function deleteProjectAction(
  id: string
): Promise<AdminActionResult> {
  try {
    await requireAdminSession();
    await prisma.project.delete({ where: { id } });
    updateTag("projects");
    revalidatePath("/admin");
    revalidatePath("/admin/projects");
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
 * Persists the dynamic Services section settings and slides to PostgreSQL.
 */
export async function saveServicesSectionAction(
  config: ServicesSectionConfigData,
  slides: ServiceSlideData[]
): Promise<AdminActionResult<ServiceSlideData[]>> {
  try {
    await requireAdminSession();

    if (slides.length === 0) {
      return {
        success: false,
        error: "At least one service slide is required.",
      };
    }

    const { mapServiceSlideRow, serializeServiceSlideForDb } = await import(
      "../lib/serviceSerialize"
    );
    const { slugifyServiceTitle } = await import("../lib/servicesDefaults");

    const normalizedSlugs = slides.map((slide, index) => {
      const slug =
        slide.slug.trim() ||
        slugifyServiceTitle(slide.title) ||
        `service-${index + 1}`;
      return slug.toLowerCase();
    });
    if (new Set(normalizedSlugs).size !== normalizedSlugs.length) {
      return {
        success: false,
        error: "Each service needs a unique URL slug.",
      };
    }

    const savedSlides = await prisma.$transaction(async (tx) => {
      await tx.servicesSectionConfig.upsert({
        where: { id: "default" },
        create: { id: "default", ...config },
        update: { ...config },
      });

      await tx.serviceSlide.deleteMany();
      const createdRows = [];
      for (let i = 0; i < slides.length; i++) {
        const row = await tx.serviceSlide.create({
          data: serializeServiceSlideForDb(slides[i], i),
        });
        createdRows.push(mapServiceSlideRow(row));
      }
      return createdRows;
    });

    updateTag("services");
    revalidatePath("/");
    revalidatePath("/services");
    revalidatePath("/admin");
    for (const slide of savedSlides) {
      revalidatePath(`/services/${slide.slug}`);
    }

    return { success: true, data: savedSlides };
  } catch (error) {
    console.error("Failed to save Services section:", error);
    return {
      success: false,
      error: "Could not save Services section to PostgreSQL.",
    };
  }
}

/**
 * Creates a new admin user with a hashed password in the AdminUser table.
 */
export async function createAdminUserAction(input: {
  email: string;
  name?: string;
  password: string;
}): Promise<AdminActionResult<SerializedAdminUser>> {
  try {
    await requireAdminSession();

    const email = input.email.trim().toLowerCase();
    const name = input.name?.trim() || null;

    if (!EMAIL_REGEX.test(email)) {
      return { success: false, error: "Please enter a valid email address." };
    }
    if (input.password.length < 6) {
      return {
        success: false,
        error: "Password must be at least 6 characters.",
      };
    }

    const existing = await prisma.adminUser.findUnique({ where: { email } });
    if (existing) {
      return {
        success: false,
        error: "An admin account with this email already exists.",
      };
    }

    const created = await prisma.adminUser.create({
      data: {
        email,
        name,
        passwordHash: hashPassword(input.password),
      },
      select: { id: true, email: true, name: true, createdAt: true },
    });

    revalidatePath("/admin");

    return {
      success: true,
      data: {
        id: created.id,
        email: created.email,
        name: created.name,
        createdAt: created.createdAt.toISOString().slice(0, 10),
      },
    };
  } catch (error) {
    console.error("Failed to create admin user:", error);
    return { success: false, error: "Could not create admin account." };
  }
}

/**
 * Updates an admin user's password hash in PostgreSQL.
 */
export async function updateAdminPasswordAction(
  userId: string,
  newPassword: string
): Promise<AdminActionResult> {
  try {
    await requireAdminSession();

    if (newPassword.length < 6) {
      return {
        success: false,
        error: "New password must be at least 6 characters.",
      };
    }

    await prisma.adminUser.update({
      where: { id: userId },
      data: { passwordHash: hashPassword(newPassword) },
    });

    return { success: true };
  } catch (error) {
    console.error("Failed to update admin password:", error);
    return { success: false, error: "Could not update password." };
  }
}

/**
 * Removes an admin user, preventing deletion of the active session user or last admin.
 */
export async function deleteAdminUserAction(
  userId: string
): Promise<AdminActionResult> {
  try {
    const session = await requireAdminSession();
    if (session.userId === userId) {
      return {
        success: false,
        error: "You cannot delete the currently signed-in account.",
      };
    }

    const totalAdmins = await prisma.adminUser.count();
    if (totalAdmins <= 1) {
      return {
        success: false,
        error: "At least one admin account must remain.",
      };
    }

    await prisma.adminUser.delete({ where: { id: userId } });
    revalidatePath("/admin");
    return { success: true };
  } catch (error) {
    console.error("Failed to delete admin user:", error);
    return { success: false, error: "Could not delete admin account." };
  }
}

/**
 * Seeds starter reviews, projects, inquiries, and services into PostgreSQL if empty.
 */
export async function seedSampleDataAction(): Promise<AdminActionResult> {
  try {
    await requireAdminSession();

    const [projectCount, inquiryCount, slideCount] = await Promise.all([
      prisma.project.count(),
      prisma.inquiry.count(),
      prisma.serviceSlide.count(),
    ]);

    if (projectCount === 0) {
      const { DEFAULT_SHOWCASE_PROJECTS } = await import(
        "../lib/projectsDefaults"
      );
      await prisma.project.createMany({
        data: DEFAULT_SHOWCASE_PROJECTS.map((project) => ({
          title: project.title,
          category: project.category,
          description: project.description,
          metrics: project.badge,
          badge: project.badge,
          imageUrl: project.imageUrl,
          tech: JSON.stringify(project.tech),
          liveUrl: project.liveUrl || "#",
          featured: project.featured,
          sortOrder: project.sortOrder,
        })),
      });
    }

    if (inquiryCount === 0) {
      await prisma.inquiry.create({
        data: {
          name: "Daniel Brooks",
          email: "daniel@brooksdigital.au",
          budget: "$2,500 - $4,000",
          service: "Full-Stack Web Applications",
          message:
            "Looking for a custom Next.js + PostgreSQL build for our agency site with interactive case studies.",
          fieldsJson: JSON.stringify({
            name: "Daniel Brooks",
            email: "daniel@brooksdigital.au",
            service: "Full-Stack Web Applications",
            budget: "$2,500 - $4,000",
            message:
              "Looking for a custom Next.js + PostgreSQL build for our agency site with interactive case studies.",
          }),
          read: false,
        },
      });
    }

    if (slideCount === 0) {
      await prisma.servicesSectionConfig.upsert({
        where: { id: "default" },
        create: { id: "default", ...DEFAULT_SERVICES_CONFIG },
        update: { ...DEFAULT_SERVICES_CONFIG },
      });

      const { serializeServiceSlideForDb } = await import(
        "../lib/serviceSerialize"
      );
      await prisma.serviceSlide.createMany({
        data: DEFAULT_SERVICE_SLIDES.map((slide, idx) =>
          serializeServiceSlideForDb(slide, idx)
        ),
      });
    }

    updateTag("reviews");
    updateTag("services");
    revalidatePath("/");
    revalidatePath("/services");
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
