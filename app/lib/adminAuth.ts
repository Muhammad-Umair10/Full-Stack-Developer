import "server-only";
import { cookies } from "next/headers";

export const ADMIN_SESSION_COOKIE = "portfolio_admin_session";

/**
 * Checks whether the current request holds a valid admin session cookie.
 */
export async function isAdminAuthenticated(): Promise<boolean> {
  const expectedSecret = process.env.ADMIN_SESSION_SECRET;
  if (!expectedSecret) {
    return false;
  }

  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  return Boolean(token && token === expectedSecret);
}

/**
 * Enforces admin authentication inside Server Actions.
 */
export async function requireAdminSession(): Promise<void> {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    throw new Error("Unauthorized: Admin session required.");
  }
}
