import "server-only";
import { cookies } from "next/headers";
import { connection } from "next/server";
import {
  ADMIN_SESSION_COOKIE,
  type AdminSessionPayload,
  verifySessionToken,
} from "./sessionToken";

export { ADMIN_SESSION_COOKIE };

/**
 * Returns the verified admin session payload or null when unauthenticated.
 * Waits for the incoming request so expiry checks use request-time clocks.
 */
export async function getAdminSession(): Promise<AdminSessionPayload | null> {
  await connection();
  const secret = process.env.ADMIN_SESSION_SECRET?.trim();
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  return verifySessionToken(
    token,
    secret,
    Math.floor(Date.now() / 1000)
  );
}

/**
 * Checks whether the current request holds a valid admin session cookie.
 */
export async function isAdminAuthenticated(): Promise<boolean> {
  const session = await getAdminSession();
  return Boolean(session);
}

/**
 * Enforces admin authentication inside Server Actions and returns the session.
 */
export async function requireAdminSession(): Promise<AdminSessionPayload> {
  const session = await getAdminSession();
  if (!session) {
    throw new Error("Unauthorized: Admin session required.");
  }
  return session;
}
