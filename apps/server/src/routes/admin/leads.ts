import prisma from "@Christus-Veritas-Technologies/db";
import { claimStatusSchema, claimStatuses, enquiryUpdateSchema, listQuerySchema } from "@Christus-Veritas-Technologies/validators/admin";
import { Hono } from "hono";

import { fail, validate } from "../../lib/validate";

const search = (q?: string) =>
  q ? { OR: ["name", "phone", "email", "business"].map((f) => ({ [f]: { contains: q, mode: "insensitive" as const } })) } : {};

/** Project requests from the site's /start form. */
export const claimRoutes = new Hono()
  .get("/", validate("query", listQuerySchema), async (c) => {
    const { q, status } = c.req.valid("query");
    const where = { ...search(q), ...(status && (claimStatuses as readonly string[]).includes(status) ? { status: status as (typeof claimStatuses)[number] } : {}) };
    const claims = await prisma.claim.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: 200,
      select: { id: true, createdAt: true, status: true, name: true, phone: true, business: true, projectType: true, budget: true, startWhen: true, customer: { select: { id: true } } },
    });
    return c.json({ ok: true as const, claims }, 200);
  })
  .get("/:id", async (c) => {
    const claim = await prisma.claim.findUnique({ where: { id: c.req.param("id") }, include: { customer: { select: { id: true, name: true } } } });
    if (!claim) return c.json(fail("Request not found."), 404);
    return c.json({ ok: true as const, claim }, 200);
  })
  .patch("/:id", validate("json", claimStatusSchema), async (c) => {
    const found = await prisma.claim.findUnique({ where: { id: c.req.param("id") }, select: { id: true } });
    if (!found) return c.json(fail("Request not found."), 404);
    const claim = await prisma.claim.update({ where: { id: found.id }, data: c.req.valid("json"), select: { id: true, status: true } });
    return c.json({ ok: true as const, claim }, 200);
  })
  /** Turns the application into a customer (once) and marks it accepted. */
  .post("/:id/customer", async (c) => {
    const claim = await prisma.claim.findUnique({ where: { id: c.req.param("id") }, include: { customer: { select: { id: true } } } });
    if (!claim) return c.json(fail("Request not found."), 404);
    if (claim.customer) return c.json({ ok: true as const, customerId: claim.customer.id }, 200);
    const notes = [claim.projectType && `Wants: ${claim.projectType}`, claim.idea && `Project: ${claim.idea}`, claim.budget && `Budget: ${claim.budget}`, claim.description && `Business: ${claim.description}`].filter(Boolean).join("\n\n");
    const customer = await prisma.$transaction(async (tx) => {
      const created = await tx.customer.create({
        data: { name: claim.name, phone: claim.phone, email: claim.email, company: claim.business, notes: notes || null, claimId: claim.id },
        select: { id: true },
      });
      await tx.claim.update({ where: { id: claim.id }, data: { status: "ACCEPTED" } });
      return created;
    });
    return c.json({ ok: true as const, customerId: customer.id }, 201);
  });

/** Quick enquiries from the services-page drawer. */
export const enquiryRoutes = new Hono()
  .get("/", validate("query", listQuerySchema), async (c) => {
    const { q, status } = c.req.valid("query");
    const enquiries = await prisma.contactRequest.findMany({
      where: {
        ...(q ? { OR: ["name", "phone", "message", "interest"].map((f) => ({ [f]: { contains: q, mode: "insensitive" as const } })) } : {}),
        ...(status === "open" ? { handledAt: null } : status === "handled" ? { handledAt: { not: null } } : {}),
      },
      orderBy: { createdAt: "desc" },
      take: 200,
    });
    return c.json({ ok: true as const, enquiries }, 200);
  })
  .get("/:id", async (c) => {
    const enquiry = await prisma.contactRequest.findUnique({ where: { id: c.req.param("id") } });
    if (!enquiry) return c.json(fail("Enquiry not found."), 404);
    return c.json({ ok: true as const, enquiry }, 200);
  })
  .patch("/:id", validate("json", enquiryUpdateSchema), async (c) => {
    const found = await prisma.contactRequest.findUnique({ where: { id: c.req.param("id") }, select: { id: true } });
    if (!found) return c.json(fail("Enquiry not found."), 404);
    const enquiry = await prisma.contactRequest.update({ where: { id: found.id }, data: { handledAt: c.req.valid("json").handled ? new Date() : null } });
    return c.json({ ok: true as const, enquiry }, 200);
  })
  .delete("/:id", async (c) => {
    const { count } = await prisma.contactRequest.deleteMany({ where: { id: c.req.param("id") } });
    if (!count) return c.json(fail("Enquiry not found."), 404);
    return c.json({ ok: true as const }, 200);
  });
