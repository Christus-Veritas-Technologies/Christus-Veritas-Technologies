import { env } from "@Christus-Veritas-Technologies/env/api";
import { loginSchema } from "@Christus-Veritas-Technologies/validators/admin";
import { Hono } from "hono";

import { checkCredentials, clientIp, endSession, failureLimiter, readSession, startSession } from "../../lib/auth";
import { fail, validate } from "../../lib/validate";

const limiter = failureLimiter(10, 10 * 60 * 1000);

export const authRoutes = new Hono()
  .post("/login", validate("json", loginSchema), async (c) => {
    const ip = clientIp(c);
    if (limiter.blocked(ip)) return c.json(fail("Too many attempts. Wait a few minutes and try again."), 429);
    const { email, password } = c.req.valid("json");
    if (!checkCredentials(email, password)) {
      limiter.fail(ip);
      return c.json(fail("That email and password don't match."), 401);
    }
    limiter.clear(ip);
    await startSession(c);
    return c.json({ ok: true as const, email: env.ADMIN_EMAIL }, 200);
  })
  .post("/logout", (c) => {
    endSession(c);
    return c.json({ ok: true as const }, 200);
  })
  .get("/me", async (c) => {
    const email = await readSession(c);
    if (!email) return c.json(fail("Not signed in."), 401);
    return c.json({ ok: true as const, email }, 200);
  });
