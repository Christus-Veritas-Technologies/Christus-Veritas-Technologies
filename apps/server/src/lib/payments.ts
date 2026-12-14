import prisma, { type PaynowPayment } from "@Christus-Veritas-Technologies/db";
import { env } from "@Christus-Veritas-Technologies/env/api";

import { linkCode } from "./money";
import { paynowTakes, pollPayment, startEcocash } from "./paynow";

/**
 * EcoCash payments for payment links, through Paynow.
 * 1. A payment counts as paid only when polling Paynow with the poll URL we stored says so,
 *    for our reference and the exact amount. Paynow's result post only makes us poll sooner.
 * 2. Settling is idempotent: the link (and its invoice) move to PAID once, however many
 *    confirmations arrive.
 * 3. A sweep in the background keeps asking about pending payments, so a payment is captured
 *    even if the payer closes the page and the result post never arrives.
 */

const site = () => env.PUBLIC_SITE_URL.replace(/\/$/, "");

/** The public pay page for a link: https://<site>/pay/<code> */
export const payUrl = (code: string) => `${site()}/pay/${code}`;

/** Poll one payment at most this often when the pay page asks. */
const POLL_EVERY_MS = 4_000;
/** The pay page stops waiting after this; the sweep carries on in the background. */
export const TIMED_OUT_AFTER_MS = 3 * 60 * 1000;
/** After this a pending payment is given up on. */
const GIVE_UP_AFTER_MS = 3 * 24 * 60 * 60 * 1000;
/** A new prompt for the same link waits this long after the last one, so a double tap sends one. */
const RETRY_AFTER_MS = 20_000;

export class PayError extends Error {
  constructor(public status: 400 | 404 | 409 | 502 | 503, message: string, public field?: string) {
    super(message);
  }
}

/** 0771234567 → 077 ••• 4567, so a shared pay page doesn't show the whole number. */
const masked = (phone: string) => `${phone.slice(0, 3)} ••• ${phone.slice(-4)}`;

/** What the pay page sees of a payment. */
export function publicPayment(p: PaynowPayment) {
  return {
    reference: p.reference,
    status: p.status,
    failureReason: p.failureReason,
    phone: masked(p.phone),
    amount: p.amount,
    currency: p.currency,
    createdAt: p.createdAt,
    paidAt: p.paidAt,
    timedOut: p.status === "PENDING" && Date.now() - p.createdAt.getTime() > TIMED_OUT_AFTER_MS,
  };
}

/** What the admin sees of a payment. */
export const adminPayment = (p: PaynowPayment) => ({
  id: p.id, reference: p.reference, status: p.status, failureReason: p.failureReason, phone: p.phone, method: p.method,
  amount: p.amount, currency: p.currency, paynowReference: p.paynowReference, createdAt: p.createdAt, paidAt: p.paidAt, lastPolledAt: p.lastPolledAt,
});

/** Sends an EcoCash prompt for the whole amount of an open payment link. `phone` is already in local form. */
export async function startLinkPayment(code: string, phone: string) {
  const link = await prisma.paymentLink.findUnique({ where: { code: code.toUpperCase() } });
  if (!link) throw new PayError(404, "This payment link doesn't exist.");
  if (link.status === "PAID") throw new PayError(409, "This link is already paid. Thank you!");
  if (link.status !== "ACTIVE") throw new PayError(409, "This link was cancelled. Ask us for a new one.");
  if (link.expiresAt && link.expiresAt < new Date()) throw new PayError(409, "This link has expired. Ask us for a new one.");
  if (!paynowTakes(link.currency)) throw new PayError(503, "EcoCash isn't available for this link. Use the payment details on this page.");

  const recent = await prisma.paynowPayment.findFirst({ where: { paymentLinkId: link.id, status: "PENDING" }, orderBy: { createdAt: "desc" } });
  if (recent && Date.now() - recent.createdAt.getTime() < RETRY_AFTER_MS) {
    throw new PayError(409, "We've just sent a prompt. Check your phone, or try again in a few seconds.");
  }

  const reference = `${link.code}-${linkCode(4)}`;
  let started: Awaited<ReturnType<typeof startEcocash>>;
  try {
    started = await startEcocash({
      reference,
      amount: link.amount,
      info: `CVT ${link.title}`,
      phone,
      resultUrl: `${site()}/api/paynow/result`,
      returnUrl: payUrl(link.code),
    });
  } catch (error) {
    console.warn(`[paynow] starting ${reference} failed: ${String(error)}`);
    throw new PayError(502, "We couldn't reach Paynow. Please try again in a minute.");
  }
  if (!started.ok) throw new PayError(502, started.error);

  const payment = await prisma.paynowPayment.create({
    data: {
      reference,
      amount: link.amount,
      currency: link.currency,
      method: "ecocash",
      phone,
      pollUrl: started.pollUrl,
      paynowReference: started.paynowReference ?? null,
      paymentLinkId: link.id,
    },
  });
  console.log(`[paynow] ${reference}: EcoCash prompt sent for link ${link.code}`);
  return { payment: publicPayment(payment), instructions: started.instructions ?? null };
}

/** Marks the link and its invoice paid for this confirmed payment, once. */
async function settle(paymentId: string) {
  const now = new Date();
  const result = await prisma.$transaction(async (tx) => {
    const payment = await tx.paynowPayment.findUniqueOrThrow({ where: { id: paymentId }, include: { paymentLink: { select: { id: true, invoiceId: true, code: true } } } });
    const moved = await tx.paymentLink.updateMany({ where: { id: payment.paymentLinkId, status: "ACTIVE" }, data: { status: "PAID", paidAt: payment.paidAt ?? now } });
    if (moved.count === 1 && payment.paymentLink.invoiceId) {
      await tx.invoice.updateMany({ where: { id: payment.paymentLink.invoiceId, status: { in: ["DRAFT", "SENT"] } }, data: { status: "PAID", paidAt: payment.paidAt ?? now } });
    }
    return { moved: moved.count === 1, payment };
  });
  if (result.moved) console.log(`[paynow] ${result.payment.reference} paid: link ${result.payment.paymentLink.code} is PAID`);
  else console.warn(`[paynow] ${result.payment.reference} paid, but link ${result.payment.paymentLink.code} wasn't open: check it for a refund`);
}

/**
 * Asks Paynow how a payment is going and records it. Polls at most every few seconds unless forced.
 * `recheck` also asks about a payment closed as failed or cancelled: a matching paid answer still
 * captures it (a late payment), and anything else leaves it as it was.
 */
export async function refreshPayment(paymentId: string, { force = false, recheck = false } = {}): Promise<PaynowPayment> {
  const payment = await prisma.paynowPayment.findUniqueOrThrow({ where: { id: paymentId } });
  if (payment.status === "PAID") return payment;
  const closed = payment.status !== "PENDING";
  if (closed && !recheck) return payment;
  if (!force && !closed && payment.lastPolledAt && Date.now() - payment.lastPolledAt.getTime() < POLL_EVERY_MS) return payment;

  let poll: Awaited<ReturnType<typeof pollPayment>> = null;
  try {
    poll = await pollPayment(payment.pollUrl);
    if (!poll) console.warn(`[paynow] ${payment.reference}: Paynow's answer didn't check out`);
  } catch (error) {
    console.warn(`[paynow] polling ${payment.reference} failed: ${String(error)}`);
  }
  const now = new Date();

  if (poll?.outcome === "PAID") {
    const amountMatches = poll.amount !== undefined && Math.round(Number(poll.amount) * 100) === payment.amount;
    const referenceMatches = !poll.reference || poll.reference === payment.reference;
    if (!amountMatches || !referenceMatches) {
      console.error(`[paynow] ${payment.reference}: Paynow says paid, but for ${poll.amount} (${poll.reference}); expected ${payment.amount / 100}. Not applied.`);
      return prisma.paynowPayment.update({
        where: { id: payment.id },
        data: { lastPolledAt: now, status: "FAILED", failureReason: `Paid amount ${poll.amount ?? "unknown"} doesn't match. CVT will check it.` },
      });
    }
    // Conditional, so two confirmations at once settle once.
    const marked = await prisma.paynowPayment.updateMany({
      where: { id: payment.id, status: { not: "PAID" } },
      data: { lastPolledAt: now, status: "PAID", paidAt: now, failureReason: null, paynowReference: poll.paynowReference ?? payment.paynowReference },
    });
    if (marked.count === 1) await settle(payment.id);
    return prisma.paynowPayment.findUniqueOrThrow({ where: { id: payment.id } });
  }

  if (closed) return prisma.paynowPayment.update({ where: { id: payment.id }, data: { lastPolledAt: now } });

  if (poll && (poll.outcome === "FAILED" || poll.outcome === "CANCELLED")) {
    return prisma.paynowPayment.update({
      where: { id: payment.id },
      data: { lastPolledAt: now, status: poll.outcome, failureReason: poll.outcome === "CANCELLED" ? "The payment was cancelled on the phone." : `Paynow says ${(poll.status ?? "failed").toLowerCase()}.` },
    });
  }

  const gaveUp = now.getTime() - payment.createdAt.getTime() > GIVE_UP_AFTER_MS;
  return prisma.paynowPayment.update({
    where: { id: payment.id },
    data: { lastPolledAt: now, ...(gaveUp ? { status: "FAILED" as const, failureReason: "No payment came through." } : {}) },
  });
}

/** Paynow posted a change for this reference: poll it ourselves (the post alone never counts). */
export async function onPaynowResult(reference: string) {
  const payment = await prisma.paynowPayment.findUnique({ where: { reference }, select: { id: true } });
  if (payment) await refreshPayment(payment.id, { force: true, recheck: true });
}

const MINUTE_MS = 60_000;
/** Often while the payer is likely approving the prompt, then less and less. */
export function pollGapMs(ageMs: number) {
  if (ageMs < 15 * MINUTE_MS) return 10_000;
  if (ageMs < 2 * 60 * MINUTE_MS) return MINUTE_MS;
  if (ageMs < 24 * 60 * MINUTE_MS) return 10 * MINUTE_MS;
  return 30 * MINUTE_MS;
}

let sweeping = false;

/** Asks Paynow about every pending payment that is due. */
export async function paymentSweep(now = new Date()) {
  if (sweeping) return;
  sweeping = true;
  try {
    const pending = await prisma.paynowPayment.findMany({
      where: { status: "PENDING" },
      select: { id: true, createdAt: true, lastPolledAt: true },
      orderBy: { lastPolledAt: { sort: "asc", nulls: "first" } },
      take: 100,
    });
    const due = pending.filter((p) => !p.lastPolledAt || now.getTime() - p.lastPolledAt.getTime() >= pollGapMs(now.getTime() - p.createdAt.getTime()));
    for (let i = 0; i < due.length; i += 5) {
      await Promise.all(
        due.slice(i, i + 5).map((p) => refreshPayment(p.id, { force: true }).catch((error) => console.warn(`[paynow] sweep ${p.id}: ${String(error)}`))),
      );
    }
  } finally {
    sweeping = false;
  }
}

/** Starts the background sweep. Does nothing while Paynow isn't set up. */
export function startPaymentSweep(everyMs = 10_000) {
  const timer = setInterval(() => {
    if (!env.PAYNOW_INTEGRATION_KEY) return;
    paymentSweep().catch((error) => console.warn(`[paynow] sweep failed: ${String(error)}`));
  }, everyMs);
  timer.unref();
  return timer;
}
