import "server-only";

/** Base URL of the Hono API (apps/server), for server-side fetches. */
export const apiUrl = (process.env.API_URL ?? "http://localhost:3000").replace(/\/$/, "");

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
};

/** Looks up a payment link by code. `null` when it doesn't exist; throws when the API is unreachable. */
export async function getPaymentLink(code: string): Promise<PublicPaymentLink | null> {
  const res = await fetch(`${apiUrl}/pay/${encodeURIComponent(code)}`, { cache: "no-store" });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Payment link lookup failed (${res.status})`);
  const body = (await res.json()) as { link: PublicPaymentLink };
  return body.link;
}
