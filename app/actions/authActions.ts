"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { isDatabaseConfigured, prisma } from "../lib/prisma";
import { hashPassword, verifyPassword } from "../lib/password";
import {
  ADMIN_SESSION_COOKIE,
  createSessionToken,
} from "../lib/sessionToken";

export interface LoginFormState {
  message: string;
  email?: string;
  errors?: {
    email?: string;
    password?: string;
  };
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Authenticates an admin user against the AdminUser PostgreSQL table
 * using email and scrypt-hashed password, or bootstraps the first account
 * when no AdminUser rows exist yet.
 */
export async function loginAdminAction(
  prevState: LoginFormState,
  formData: FormData
): Promise<LoginFormState> {
  void prevState;

  const email = String(formData.get("email") || "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") || "");

  const errors: LoginFormState["errors"] = {};
  if (!EMAIL_REGEX.test(email)) {
    errors.email = "Please enter a valid email address.";
  }
  if (!password) {
    errors.password = "Please enter your password.";
  }

  if (Object.keys(errors).length > 0) {
    return {
      message: "Please check your login details.",
      email,
      errors,
    };
  }

  const sessionSecret = process.env.ADMIN_SESSION_SECRET;
  console.log("ADMIN SECRET DEBUG:", {
    exists: !!sessionSecret,
    length: sessionSecret?.length ?? 0,
    nodeEnv: process.env.NODE_ENV,
  });
  if (!sessionSecret) {
    return {
      message:
        "ADMIN_SESSION_SECRET is missing. Add it to .env locally or in your production Environment Variables (e.g. Vercel Project Settings).",
      email,
    };
  }

  if (!isDatabaseConfigured()) {
    return {
      message:
        "Database is not configured. Check DATABASE_URL in .env or production Environment Variables.",
      email,
    };
  }

  let authenticatedUser: { id: string; email: string } | null = null;

  try {
    const adminCount = await prisma.adminUser.count();

    if (adminCount === 0) {
      const bootstrapPassword = process.env.ADMIN_PASSWORD;
      if (!bootstrapPassword || password !== bootstrapPassword) {
        return {
          message:
            "No admin accounts exist yet. Use your ADMIN_PASSWORD from .env to create the first admin account.",
          email,
        };
      }

      const created = await prisma.adminUser.create({
        data: {
          email,
          name: "Admin",
          passwordHash: hashPassword(password),
        },
        select: { id: true, email: true },
      });
      authenticatedUser = created;
    } else {
      const user = await prisma.adminUser.findUnique({
        where: { email },
        select: { id: true, email: true, passwordHash: true },
      });

      if (!user || !verifyPassword(password, user.passwordHash)) {
        return {
          message: "Invalid email or password.",
          email,
        };
      }

      authenticatedUser = { id: user.id, email: user.email };
    }
  } catch (error) {
    console.error("Admin login error:", error);
    const prismaError = error as { code?: string; message?: string };
    let message =
      "Database error while verifying credentials. Ensure `npx prisma db push` has been run.";

    if (error instanceof TypeError) {
      message =
        "Prisma client is out of date in the running dev server. Stop `npm run dev`, run `npx prisma generate`, then restart `npm run dev`.";
    } else if (prismaError?.code === "P2021") {
      message =
        "The `AdminUser` table does not exist in PostgreSQL yet. Run `npx prisma db push` or execute `prisma/init.sql` in Neon SQL Editor.";
    } else if (prismaError?.code === "P1001") {
      message =
        "Cannot reach the PostgreSQL server (P1001). Verify your internet connection, Neon database status, and `DATABASE_URL` in `.env`.";
    } else if (prismaError?.code) {
      message = `Database error (${prismaError.code}). Ensure \`npx prisma db push\` has been run.`;
    }

    return {
      message,
      email,
    };
  }

  const token = createSessionToken(
    { userId: authenticatedUser.id, email: authenticatedUser.email },
    sessionSecret
  );

  const cookieStore = await cookies();
  cookieStore.set(ADMIN_SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });

  redirect("/admin");
}

/**
 * Clears the admin session cookie and redirects back to /admin/login.
 */
export async function logoutAdminAction(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_SESSION_COOKIE);
  redirect("/admin/login");
}
