import prisma from "@Christus-Veritas-Technologies/db";
import { claimSchema, contactSchema, ecocashSchema } from "@Christus-Veritas-Technologies/validators/public";
import { Hono } from "hono";

import { clientIp, failureLimiter } from "../lib/auth";
import { onPaynowResult, PayError, publicPayment, refreshPayment, startLinkPayment } from "../lib/payments";
import { localPhone, paynowTakes, parsePaynowFields, verifyPaynowHash } from "../lib/paynow";
import { fail, validate } from "../lib/validate";

/** EcoCash prompts per IP: each one is a request to Paynow and a message on someone's phone. */
const prompts = failureLimiter(8, 10 * 60 * 1000);

/** Endpoints the public website calls (it proxies /api/* here). */
export const publicRoutes = new Hono()
  /** Stores a project request from the /start form. */
  .post("/claim", validate("json", claimSchema), async (c) => {
    const d = c.req.valid("json");
    try {
      const claim = await prisma.claim.create({
        data: {
          name: d.name,
          phone: d.phone,
          email: d.email,
          owner: d.owner,
          business: d.business,
          description: d.what,
          yearsRunning: d.years,
          staffCount: d.staff,
          projectType: d.type,
          idea: d.idea,
          goal: d.goal,
          hasBrand: d.brand,
          budget: d.budget,
          startWhen: d.start,
        },
        select: { id: true },
      });
      return c.json({ ok: true as const, id: claim.id }, 201);
    } catch (error) {
      console.error("Failed to save claim", error);
      return c.json(fail("We couldn't send your request. Please try again."), 500);
    }
  })
  /** Stores a quick enquiry from the services-page contact drawer. */
  .post("/contact", validate("json", contactSchema), async (c) => {
    try {
      const request = await prisma.contactRequest.create({ data: c.req.valid("json"), select: { id: true } });
      return c.json({ ok: true as const, id: request.id }, 201);
    } catch (error) {
      console.error("Failed to save contact request", error);
      return c.json(fail("We couldn't send your message. Please try again."), 500);
    }
  })
  /** Public view of a payment link, for the site's /pay/<code> page. */
  .get("/pay/:code", async (c) => {
    const link = await prisma.paymentLink.findUnique({
      where: { code: c.req.param("code").toUpperCase() },
      select: {
        code: true, title: true, description: true, amount: true, currency: true, instructions: true,
        status: true, expiresAt: true, paidAt: true, invoice: { select: { number: true } },
        paynowPayments: { orderBy: { createdAt: "desc" }, take: 1 },
      },
    });
    if (!link) return c.json(fail("This payment link doesn't exist."), 404);
    const { paynowPayments, ...rest } = link;
    const expired = link.status === "ACTIVE" && link.expiresAt !== null && link.expiresAt < new Date();
    const status = expired ? ("EXPIRED" as const) : link.status;
    const latest = paynowPayments[0];
    return c.json({
      ok: true as const,
      link: {
        ...rest,
        status,
        /** Whether the page can offer "Pay with EcoCash" (Paynow is set up for this currency). */
        ecocash: status === "ACTIVE" && paynowTakes(link.currency),
        /** The last EcoCash attempt, so a reloaded page picks up where it was. */
        latestPayment: latest ? publicPayment(latest) : null,
      },
    }, 200);
  })
  /** Sends an EcoCash prompt for the link's amount to the payer's phone, through Paynow. */
  .post("/pay/:code/ecocash", validate("json", ecocashSchema), async (c) => {
    const ip = clientIp(c);
    if (prompts.blocked(ip)) return c.json(fail("Too many tries. Please wait a few minutes and try again."), 429);
    const phone = localPhone(c.req.valid("json").phone);
    if (!phone) return c.json({ ok: false as const, errors: { phone: "Enter your EcoCash number, like 077 123 4567" } }, 400);
    prompts.fail(ip);
    try {
      const started = await startLinkPayment(c.req.param("code"), phone);
      return c.json({ ok: true as const, ...started }, 201);
    } catch (error) {
      if (error instanceof PayError) return c.json(fail(error.message), error.status);
      throw error;
    }
  })
  /** How an EcoCash payment is going. The pay page asks every few seconds; we ask Paynow at most every 4 s. */
  .get("/pay/:code/payments/:reference", async (c) => {
    const payment = await prisma.paynowPayment.findFirst({
      where: { reference: c.req.param("reference").toUpperCase(), paymentLink: { code: c.req.param("code").toUpperCase() } },
      select: { id: true },
    });
    if (!payment) return c.json(fail("No such payment."), 404);
    const fresh = await refreshPayment(payment.id);
    return c.json({ ok: true as const, payment: publicPayment(fresh) }, 200);
  })
  /**
   * Paynow posts here when a payment changes (the site proxies /api/paynow/result). The post is
   * checked against its hash, then we poll Paynow ourselves: the post alone never marks anything paid.
   */
  .post("/paynow/result", async (c) => {
    const text = await c.req.text();
    if (text.length > 8 * 1024) return c.text("Too large", 413);
    const fields = parsePaynowFields(text);
    if (!verifyPaynowHash(fields)) {
      console.warn(`[paynow] ignored a result post with a bad hash (reference ${fields.reference ?? "none"})`);
      return c.text("Bad hash", 400);
    }
    if (fields.reference) await onPaynowResult(fields.reference.toUpperCase());
    return c.text("OK", 200);
  });
