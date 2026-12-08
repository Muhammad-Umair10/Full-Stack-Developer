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

  const sessionSecret = process.env.ADMIN_SESSION_SECRET?.trim();
  if (!sessionSecret) {
    return {
      message:
        "Admin session signing key is not configured on this server. Add ADMIN_SESSION_SECRET to the deployment environment and redeploy.",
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
      const bootstrapPassword = process.env.ADMIN_PASSWORD?.trim();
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
    const prismaErrorCode =
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      typeof error.code === "string"
        ? error.code
        : undefined;
    let message =
      "Database error while verifying credentials. Check the server logs for details.";

    if (error instanceof TypeError) {
      message =
        "Prisma client is out of date in the running dev server. Stop `npm run dev`, run `npx prisma generate`, then restart `npm run dev`.";
    } else if (prismaErrorCode === "P1000") {
      message =
        "Database authentication failed. Update DATABASE_URL with valid Neon credentials in the deployment environment, then redeploy.";
    } else if (prismaErrorCode === "P2021") {
      message =
        "The `AdminUser` table does not exist in PostgreSQL yet. Run `npx prisma db push` or execute `prisma/init.sql` in Neon SQL Editor.";
    } else if (prismaErrorCode === "P1001") {
      message =
        "Cannot reach the PostgreSQL server. Check that DATABASE_URL points to the active Neon endpoint and that the database is reachable.";
    } else if (prismaErrorCode) {
      message = `Database error (${prismaErrorCode}). Check the server logs for details.`;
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
