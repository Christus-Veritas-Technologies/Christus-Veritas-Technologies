import { env } from "@Christus-Veritas-Technologies/env/api";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import { secureHeaders } from "hono/secure-headers";

import { requireAdmin } from "./lib/auth";
import { authRoutes } from "./routes/admin/auth";
import { customerRoutes } from "./routes/admin/customers";
import { invoiceRoutes } from "./routes/admin/invoices";
import { claimRoutes, enquiryRoutes } from "./routes/admin/leads";
import { paymentLinkRoutes } from "./routes/admin/payment-links";
import { statsRoutes } from "./routes/admin/stats";
import { publicRoutes } from "./routes/public";
import { fail } from "./lib/validate";

const origins = env.CORS_ORIGIN?.split(",").map((o) => o.trim()).filter(Boolean) ?? [];

/** Everything behind /admin except sign-in needs a session cookie. */
const admin = new Hono()
  .route("/auth", authRoutes)
  .use("*", requireAdmin)
  .route("/stats", statsRoutes)
  .route("/claims", claimRoutes)
  .route("/enquiries", enquiryRoutes)
  .route("/customers", customerRoutes)
  .route("/invoices", invoiceRoutes)
  .route("/payment-links", paymentLinkRoutes);

const app = new Hono()
  .use(logger())
  .use(secureHeaders())
  .use("*", origins.length ? cors({ origin: origins, credentials: true }) : async (_c, next) => next())
  .get("/health", (c) => c.json({ ok: true as const }, 200))
  .route("/", publicRoutes)
  .route("/admin", admin);

app.notFound((c) => c.json(fail("Not found."), 404));
app.onError((error, c) => {
  console.error(error);
  return c.json(fail("Something went wrong on our side. Please try again."), 500);
});

export default app;
/** The full route tree, for the admin's typed Hono client. */
export type AppType = typeof app;
