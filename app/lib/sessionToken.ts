import { createHmac, timingSafeEqual } from "node:crypto";

export const ADMIN_SESSION_COOKIE = "portfolio_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;

export interface AdminSessionPayload {
  userId: string;
  email: string;
  exp: number;
}

function signPayload(encodedPayload: string, secret: string): string {
  return createHmac("sha256", secret).update(encodedPayload).digest("base64url");
}

/**
 * Creates an HMAC-signed session token for an authenticated admin user.
 */
export function createSessionToken(
  user: { userId: string; email: string },
  secret: string,
  nowSeconds = Math.floor(Date.now() / 1000)
): string {
  const payload: AdminSessionPayload = {
    userId: user.userId,
    email: user.email,
    exp: nowSeconds + SESSION_TTL_SECONDS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url"
  );
  const sig = signPayload(encoded, secret);
  return `${encoded}.${sig}`;
}

/**
 * Validates an HMAC-signed session token and checks its expiration.
 */
export function verifySessionToken(
  token: string | undefined,
  secret: string | undefined,
  nowSeconds = Math.floor(Date.now() / 1000)
): AdminSessionPayload | null {
  if (!token || !secret) {
    return null;
  }

  const dotIdx = token.indexOf(".");
  if (dotIdx <= 0) {
    return null;
  }

  const encoded = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);
  if (!encoded || !sig) {
    return null;
  }

  const expectedSig = signPayload(encoded, secret);
  const sigBuf = Buffer.from(sig, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  if (sigBuf.length !== expectedBuf.length) {
    return null;
  }

  if (!timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as AdminSessionPayload;

    if (
      !parsed ||
      typeof parsed.userId !== "string" ||
      typeof parsed.email !== "string" ||
      typeof parsed.exp !== "number"
    ) {
      return null;
    }

    if (parsed.exp < nowSeconds) {
      return null;
    }

    return parsed;
  } catch {
    return null;
  }
}
