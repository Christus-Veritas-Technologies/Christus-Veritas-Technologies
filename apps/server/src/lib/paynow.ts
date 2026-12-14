import { createHash } from "node:crypto";

import { env } from "@Christus-Veritas-Technologies/env/api";

/**
 * Paynow (paynow.co.zw), spoken directly in its form protocol, as the official SDK does
 * (same fields, same hash). Adapted from Webnook's.
 *
 * - Every request and response is form fields plus `hash`: SHA-512 of the other values in
 *   order, then the integration key, as uppercase hex.
 * - remotetransaction sends an EcoCash prompt to the payer's phone and answers with a poll URL.
 * - Paynow also POSTs status changes to our result URL, but that post alone never marks anything
 *   paid: we always poll the URL we stored ourselves and check the amount.
 */

export const paynowEnabled = () => Boolean(env.PAYNOW_INTEGRATION_ID && env.PAYNOW_INTEGRATION_KEY && env.PAYNOW_AUTH_EMAIL);

/** Whether a link in this currency can be paid with EcoCash through CVT's Paynow integration. */
export const paynowTakes = (currency: string) => paynowEnabled() && currency === env.PAYNOW_CURRENCY;

export type PaynowFields = Record<string, string>;

export function paynowHash(fields: PaynowFields, key: string): string {
  const joined =
    Object.entries(fields)
      .filter(([name]) => name.toLowerCase() !== "hash")
      .map(([, value]) => value)
      .join("") + key.toLowerCase(); // as Paynow's own Node SDK does
  return createHash("sha512").update(joined, "utf8").digest("hex").toUpperCase();
}

/** Fields of a Paynow response or result post, in the order they came (the hash depends on it). */
export function parsePaynowFields(text: string): PaynowFields {
  const fields: PaynowFields = {};
  const decode = (part: string) => {
    try {
      return decodeURIComponent(part.replace(/\+/g, "%20"));
    } catch {
      return part;
    }
  };
  for (const pair of text.trim().split("&")) {
    if (!pair) continue;
    const at = pair.indexOf("=");
    const name = at < 0 ? pair : pair.slice(0, at);
    const value = at < 0 ? "" : pair.slice(at + 1);
    fields[decode(name).toLowerCase()] = decode(value);
  }
  return fields;
}

export function verifyPaynowHash(fields: PaynowFields, key = env.PAYNOW_INTEGRATION_KEY ?? ""): boolean {
  return Boolean(fields.hash && key) && fields.hash!.toUpperCase() === paynowHash(fields, key);
}

/** Paynow's status words: Paid, Awaiting Delivery, Delivered, Created, Sent, Cancelled, Failed, Disputed, Refunded */
export function paymentOutcome(status: string | undefined): "PAID" | "PENDING" | "FAILED" | "CANCELLED" {
  const value = (status ?? "").toLowerCase();
  if (value === "paid" || value === "awaiting delivery" || value === "delivered") return "PAID";
  if (value === "cancelled") return "CANCELLED";
  if (value === "failed" || value === "disputed" || value === "refunded") return "FAILED";
  return "PENDING";
}

async function post(url: string, fields: PaynowFields | null): Promise<PaynowFields> {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: fields ? new URLSearchParams(fields).toString() : "",
    signal: AbortSignal.timeout(20_000),
  });
  return parsePaynowFields(await response.text());
}

const signed = (fields: PaynowFields) => ({ ...fields, hash: paynowHash(fields, env.PAYNOW_INTEGRATION_KEY ?? "") });

export type Started = { ok: true; pollUrl: string; instructions?: string; paynowReference?: string } | { ok: false; error: string };

/**
 * Sends an EcoCash prompt to `phone` (local form, 0771234567). The payer approves it with their PIN.
 * `info` shows on the payer's statement and in Paynow.
 */
export async function startEcocash(input: { reference: string; amount: number; info: string; phone: string; resultUrl: string; returnUrl: string }): Promise<Started> {
  const fields = await post(
    `${env.PAYNOW_API_URL.replace(/\/$/, "")}/interface/remotetransaction`,
    signed({
      resulturl: input.resultUrl,
      returnurl: input.returnUrl,
      reference: input.reference,
      amount: (input.amount / 100).toFixed(2),
      id: env.PAYNOW_INTEGRATION_ID ?? "",
      additionalinfo: input.info.replace(/[^A-Za-z0-9 -]+/g, "-").slice(0, 100),
      authemail: env.PAYNOW_AUTH_EMAIL ?? "",
      phone: input.phone,
      method: "ecocash",
      status: "Message",
    }),
  );
  if ((fields.status ?? "").toLowerCase() !== "ok") return { ok: false, error: fields.error || "Paynow couldn't start the payment." };
  if (!verifyPaynowHash(fields)) return { ok: false, error: "Paynow's answer didn't check out. Please try again." };
  return { ok: true, pollUrl: fields.pollurl ?? "", instructions: fields.instructions, paynowReference: fields.paynowreference };
}

export type Poll = { reference?: string; amount?: string; paynowReference?: string; status?: string; outcome: ReturnType<typeof paymentOutcome> };

/** Asks Paynow how a payment is going. Null when the answer can't be trusted (bad hash, error). */
export async function pollPayment(pollUrl: string): Promise<Poll | null> {
  const fields = await post(pollUrl, null);
  if ((fields.status ?? "").toLowerCase() === "error" || !verifyPaynowHash(fields)) return null;
  return { reference: fields.reference, amount: fields.amount, paynowReference: fields.paynowreference, status: fields.status, outcome: paymentOutcome(fields.status) };
}

/**
 * A Zimbabwean mobile number in the local form Paynow wants (0771234567), or null.
 * Takes 077 123 4567, +263 77 123 4567, 263771234567 and the like.
 */
export function localPhone(input: string): string | null {
  const digits = input.replace(/[\s().\-/]/g, "").replace(/^\+/, "").replace(/^00/, "");
  if (!/^\d+$/.test(digits)) return null;
  const local = digits.startsWith("263") ? `0${digits.slice(3)}` : digits.startsWith("7") ? `0${digits}` : digits;
  return /^07\d{8}$/.test(local) ? local : null;
}
