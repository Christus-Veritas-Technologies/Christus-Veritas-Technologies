import "dotenv/config";
import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";

/** Settings for the Hono API server (apps/server). */
export const env = createEnv({
  server: {
    DATABASE_URL: z.string().min(1),
    NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
    PORT: z.coerce.number().int().positive().default(3000),
    /** The one admin account. Both are required: the admin app has no other way in. */
    ADMIN_EMAIL: z.email().transform((v) => v.toLowerCase()),
    ADMIN_PASSWORD: z.string().min(8, "ADMIN_PASSWORD must be at least 8 characters"),
    /** Signs admin session cookies. Defaults to a value derived from the admin login. */
    AUTH_SECRET: z.string().min(16).optional(),
    /** Public site, used to build payment-link URLs (https://…/pay/<code>). */
    PUBLIC_SITE_URL: z.url().default("https://christusveritastech.co.zw"),
    /** Comma-separated browser origins allowed to call the API directly (front ends normally proxy instead). */
    CORS_ORIGIN: z.string().optional(),
  },
  runtimeEnv: process.env,
  emptyStringAsUndefined: true,
});
