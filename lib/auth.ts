import crypto from "crypto";
import { cookies } from "next/headers";
import type { NextResponse } from "next/server";
import type { SessionUser, UserRole } from "./types";

export const SESSION_COOKIE_NAME = "nikahyuk_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 14; // 14 days

function getAuthSecret(): string {
  return (
    process.env.AUTH_SECRET || "nikahyuk-local-hmac-session-secret-2027-fallback"
  );
}

export function hashPassword(
  password: string,
  existingSalt?: string
): { salt: string; passwordHash: string } {
  const salt = existingSalt || crypto.randomBytes(16).toString("hex");
  const passwordHash = crypto.scryptSync(password, salt, 64).toString("hex");
  return { salt, passwordHash };
}

export function verifyPassword(
  password: string,
  salt: string,
  expectedHash: string
): boolean {
  try {
    const computed = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(expectedHash, "hex");
    if (computed.length !== expected.length) return false;
    return crypto.timingSafeEqual(computed, expected);
  } catch {
    return false;
  }
}

interface SignedPayload extends SessionUser {
  exp: number;
}

function signPart(payloadB64: string): string {
  return crypto
    .createHmac("sha256", getAuthSecret())
    .update(payloadB64)
    .digest("base64url");
}

export function createSessionToken(user: SessionUser): string {
  const payload: SignedPayload = {
    id: user.id,
    name: user.name,
    email: user.email,
    coupleCode: user.coupleCode,
    role: user.role,
    exp: Date.now() + SESSION_TTL_MS,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), "utf-8").toString(
    "base64url"
  );
  const sig = signPart(payloadB64);
  return `${payloadB64}.${sig}`;
}

export function verifySessionToken(token?: string | null): SessionUser | null {
  if (!token || !token.includes(".")) return null;
  const [payloadB64, sig] = token.split(".");
  if (!payloadB64 || !sig) return null;

  const expectedSig = signPart(payloadB64);
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (
    sigBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(sigBuf, expectedBuf)
  ) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(payloadB64, "base64url").toString("utf-8")
    ) as Partial<SignedPayload>;
    if (!parsed.exp || Date.now() > parsed.exp) return null;
    if (!parsed.id || !parsed.email || !parsed.coupleCode) return null;
    const role: UserRole =
      parsed.role === "SUPERADMIN"
        ? "SUPERADMIN"
        : parsed.role === "PAGAR_AYU"
        ? "PAGAR_AYU"
        : "USER";
    return {
      id: parsed.id,
      name: parsed.name || parsed.email,
      email: parsed.email,
      coupleCode: parsed.coupleCode,
      role,
    };
  } catch {
    return null;
  }
}

export function setSessionCookie(
  response: NextResponse,
  user: SessionUser
): void {
  const token = createSessionToken(user);
  response.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.COOKIE_SECURE === "true",
    path: "/",
    maxAge: Math.floor(SESSION_TTL_MS / 1000),
  });
}

export function clearSessionCookie(response: NextResponse): void {
  response.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.COOKIE_SECURE === "true",
    path: "/",
    maxAge: 0,
  });
}

export async function getSessionFromCookies(): Promise<SessionUser | null> {
  const store = await cookies();
  const raw = store.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(raw);
}

const RESET_TTL_MS = 1000 * 60 * 30; // 30 minutes

interface ResetTokenPayload {
  uid: string;
  email: string;
  exp: number;
}

function signResetPart(payloadB64: string, currentPasswordHash: string): string {
  return crypto
    .createHmac("sha256", `${getAuthSecret()}:reset:${currentPasswordHash}`)
    .update(payloadB64)
    .digest("base64url");
}

export function createPasswordResetToken(user: {
  id: string;
  email: string;
  passwordHash: string;
}): string {
  const payload: ResetTokenPayload = {
    uid: user.id,
    email: user.email,
    exp: Date.now() + RESET_TTL_MS,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), "utf-8").toString(
    "base64url"
  );
  const sig = signResetPart(payloadB64, user.passwordHash);
  return `${payloadB64}.${sig}`;
}

export function decodePasswordResetUserId(token: string): string | null {
  if (!token || !token.includes(".")) return null;
  const [payloadB64] = token.split(".");
  if (!payloadB64) return null;
  try {
    const parsed = JSON.parse(
      Buffer.from(payloadB64, "base64url").toString("utf-8")
    ) as Partial<ResetTokenPayload>;
    return typeof parsed.uid === "string" && parsed.uid ? parsed.uid : null;
  } catch {
    return null;
  }
}

export function verifyPasswordResetToken(
  token: string,
  user: { id: string; email: string; passwordHash: string }
): boolean {
  if (!token || !token.includes(".")) return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [payloadB64, sig] = parts;
  if (!payloadB64 || !sig) return false;

  const expectedSig = signResetPart(payloadB64, user.passwordHash);
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (
    sigBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(sigBuf, expectedBuf)
  ) {
    return false;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(payloadB64, "base64url").toString("utf-8")
    ) as Partial<ResetTokenPayload>;
    if (!parsed.exp || Date.now() > parsed.exp) return false;
    return parsed.uid === user.id && parsed.email === user.email;
  } catch {
    return false;
  }
}
