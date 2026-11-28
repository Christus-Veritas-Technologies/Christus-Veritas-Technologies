import { createHash, timingSafeEqual } from "node:crypto";

import { env } from "@Christus-Veritas-Technologies/env/api";
import type { Context, MiddlewareHandler } from "hono";
import { deleteCookie, getCookie, setCookie } from "hono/cookie";
import { sign, verify } from "hono/jwt";

export const SESSION_COOKIE = "cvt_admin";
const SESSION_DAYS = 7;

// Without AUTH_SECRET, derive one from the admin login so changing the password signs every session out.
const secret = env.AUTH_SECRET ?? createHash("sha256").update(`cvt-admin:${env.ADMIN_EMAIL}:${env.ADMIN_PASSWORD}`).digest("hex");

const digest = (v: string) => createHash("sha256").update(v).digest();
/** Compares hashes so the check takes the same time whatever the input. */
const same = (a: string, b: string) => timingSafeEqual(digest(a), digest(b));

export function checkCredentials(email: string, password: string) {
  // Evaluate both so a wrong email and a wrong password take the same time.
  const emailOk = same(email.trim().toLowerCase(), env.ADMIN_EMAIL);
  const passwordOk = same(password, env.ADMIN_PASSWORD);
  return emailOk && passwordOk;
}

export async function startSession(c: Context) {
  const exp = Math.floor(Date.now() / 1000) + SESSION_DAYS * 24 * 60 * 60;
  const token = await sign({ sub: env.ADMIN_EMAIL, exp }, secret, "HS256");
  setCookie(c, SESSION_COOKIE, token, {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "Lax",
    path: "/",
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  });
}

export function endSession(c: Context) {
  deleteCookie(c, SESSION_COOKIE, { path: "/" });
}

export async function readSession(c: Context): Promise<string | null> {
  const token = getCookie(c, SESSION_COOKIE) ?? c.req.header("authorization")?.replace(/^Bearer /i, "");
  if (!token) return null;
  try {
    const payload = await verify(token, secret, "HS256");
    return payload.sub === env.ADMIN_EMAIL ? env.ADMIN_EMAIL : null;
  } catch {
    return null;
  }
}

/** Rejects requests without a valid admin session. */
export const requireAdmin: MiddlewareHandler = async (c, next) => {
  if (!(await readSession(c))) return c.json({ ok: false as const, errors: { form: "Please sign in again." } }, 401);
  await next();
};

/**
 * Tiny in-memory limiter for sign-in: `limit` failed attempts per window per key.
 * Successful sign-ins clear the key, so only failures count.
 */
export function failureLimiter(limit: number, windowMs: number) {
  const fails = new Map<string, { count: number; reset: number }>();
  const live = (key: string) => {
    const entry = fails.get(key);
    if (entry && entry.reset < Date.now()) fails.delete(key);
    return fails.get(key);
  };
  return {
    blocked: (key: string) => (live(key)?.count ?? 0) >= limit,
    fail: (key: string) => {
      const entry = live(key);
      if (entry) entry.count += 1;
      else fails.set(key, { count: 1, reset: Date.now() + windowMs });
      if (fails.size > 5000) for (const [k, v] of fails) if (v.reset < Date.now()) fails.delete(k);
    },
    clear: (key: string) => void fails.delete(key),
  };
}

export const clientIp = (c: Context) => c.req.header("x-forwarded-for")?.split(",")[0]?.trim() || c.req.header("x-real-ip") || "unknown";
