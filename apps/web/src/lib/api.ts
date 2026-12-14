import "server-only";

/** Base URL of the Hono API (apps/server), for server-side fetches. */
export const apiUrl = (process.env.API_URL ?? "http://localhost:3000").replace(/\/$/, "");

/** An EcoCash payment started from a pay page (phone number partly hidden). */
export type PublicPayment = {
  reference: string;
  status: "PENDING" | "PAID" | "FAILED" | "CANCELLED";
  failureReason: string | null;
  phone: string;
  amount: number;
  currency: string;
  createdAt: string;
  paidAt: string | null;
  timedOut: boolean;
};

export type PublicPaymentLink = {
  code: string;
  title: string;
  description: string | null;
  amount: number;
  currency: string;
  instructions: string | null;
  status: "ACTIVE" | "PAID" | "CANCELLED" | "EXPIRED";
  expiresAt: string | null;
  paidAt: string | null;
  invoice: { number: string } | null;
  /** Whether the page can offer "Pay with EcoCash" (Paynow is set up for this currency). */
  ecocash: boolean;
  latestPayment: PublicPayment | null;
};

/** Looks up a payment link by code. `null` when it doesn't exist; throws when the API is unreachable. */
export async function getPaymentLink(code: string): Promise<PublicPaymentLink | null> {
  const res = await fetch(`${apiUrl}/pay/${encodeURIComponent(code)}`, { cache: "no-store" });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Payment link lookup failed (${res.status})`);
  const body = (await res.json()) as { link: PublicPaymentLink };
  return body.link;
}
