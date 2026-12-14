import "dotenv/config";
import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";

/**
 * A value pasted into a hosting dashboard: drops spaces, newlines and wrapping quotes around it.
 * A stray newline in the Paynow key, for one, breaks every hash and Paynow refuses the payment.
 */
const pasted = z.string().transform((v) => v.trim().replace(/^(["'])(.*)\1$/, "$2").trim());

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
    /**
     * Paynow (paynow.co.zw), for EcoCash on the /pay/<code> pages. Pay pages offer EcoCash only when
     * the ID, key and auth email are all set; otherwise they show the written instructions alone.
     */
    PAYNOW_INTEGRATION_ID: pasted.pipe(z.string().min(1)).optional(),
    PAYNOW_INTEGRATION_KEY: pasted.pipe(z.string().min(1)).optional(),
    /** The email on CVT's Paynow account: Paynow wants one with every EcoCash payment. */
    PAYNOW_AUTH_EMAIL: pasted.pipe(z.email()).optional(),
    /** The currency the Paynow integration takes. Links in another currency keep the written instructions only. */
    PAYNOW_CURRENCY: z.enum(["USD", "ZWG"]).default("USD"),
    PAYNOW_API_URL: z.url().default("https://www.paynow.co.zw"),
  },
  runtimeEnv: process.env,
  emptyStringAsUndefined: true,
});
