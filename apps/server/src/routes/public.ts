import prisma from "@Christus-Veritas-Technologies/db";
import { claimSchema, contactSchema } from "@Christus-Veritas-Technologies/validators/public";
import { Hono } from "hono";

import { fail, validate } from "../lib/validate";

/** Endpoints the public website calls (it proxies /api/* here). */
export const publicRoutes = new Hono()
  /** Stores a $100-offer application from the claim form. */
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
          idea: d.idea,
          goal: d.goal,
          hasBrand: d.brand,
          depositReady: d.deposit,
          startWhen: d.start,
          paymentMethod: d.pay,
        },
        select: { id: true },
      });
      return c.json({ ok: true as const, id: claim.id }, 201);
    } catch (error) {
      console.error("Failed to save claim", error);
      return c.json(fail("We couldn't save your application. Please try again."), 500);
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
      },
    });
    if (!link) return c.json(fail("This payment link doesn't exist."), 404);
    const expired = link.status === "ACTIVE" && link.expiresAt !== null && link.expiresAt < new Date();
    return c.json({ ok: true as const, link: { ...link, status: expired ? ("EXPIRED" as const) : link.status } }, 200);
  });
