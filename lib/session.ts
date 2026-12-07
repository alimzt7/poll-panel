import { createHmac, timingSafeEqual } from "node:crypto";

export const SESSION_COOKIE_NAME = "cafe-session";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 30;

export type SessionScope = "registration" | "authenticated";

export type Session = {
  userId: number;
  scope: SessionScope;
};

function sessionSecret() {
  const secret = process.env.AUTH_SESSION_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error("AUTH_SESSION_SECRET must contain at least 32 characters.");
  }

  return secret;
}

function signature(payload: string) {
  return createHmac("sha256", sessionSecret())
    .update(payload)
    .digest("base64url");
}

export function createSessionToken(userId: number, scope: SessionScope) {
  const expiresAt = Date.now() + SESSION_MAX_AGE * 1_000;
  const payload = `${userId}.${scope}.${expiresAt}`;

  return `${payload}.${signature(payload)}`;
}

export function readSessionToken(token: string | undefined): Session | null {
  if (!token) return null;

  const [userIdValue, scopeValue, expiryValue, receivedSignature, ...extra] =
    token.split(".");

  if (
    extra.length > 0 ||
    !userIdValue ||
    !scopeValue ||
    !expiryValue ||
    !receivedSignature ||
    (scopeValue !== "registration" && scopeValue !== "authenticated")
  ) {
    return null;
  }

  const userId = Number(userIdValue);
  const expiresAt = Number(expiryValue);
  const payload = `${userIdValue}.${scopeValue}.${expiryValue}`;

  if (
    !Number.isSafeInteger(userId) ||
    userId < 1 ||
    !Number.isSafeInteger(expiresAt) ||
    expiresAt <= Date.now()
  ) {
    return null;
  }

  const expectedSignature = Buffer.from(signature(payload));
  const actualSignature = Buffer.from(receivedSignature);

  if (
    expectedSignature.length !== actualSignature.length ||
    !timingSafeEqual(expectedSignature, actualSignature)
  ) {
    return null;
  }

  return { userId, scope: scopeValue };
}

export function sessionFromCookieHeader(cookieHeader: string | null) {
  const cookie = cookieHeader
    ?.split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${SESSION_COOKIE_NAME}=`));

  const token = cookie?.slice(SESSION_COOKIE_NAME.length + 1);
  return readSessionToken(token);
}

export function sessionCookie(userId: number, scope: SessionScope) {
  const token = createSessionToken(userId, scope);
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";

  return `${SESSION_COOKIE_NAME}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_MAX_AGE}${secure}`;
}
