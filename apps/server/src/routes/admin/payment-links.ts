import prisma from "@Christus-Veritas-Technologies/db";
import { listQuerySchema, paymentLinkSchema, paymentLinkStatuses, paymentLinkStatusSchema } from "@Christus-Veritas-Technologies/validators/admin";
import { Hono } from "hono";

import { isUniqueError, linkCode, totalOf } from "../../lib/money";
import { adminPayment, payUrl, refreshPayment } from "../../lib/payments";
import { paynowTakes } from "../../lib/paynow";
import { fail, validate } from "../../lib/validate";

type Status = (typeof paymentLinkStatuses)[number];
const isStatus = (s?: string): s is Status => !!s && (paymentLinkStatuses as readonly string[]).includes(s);
const urlFor = payUrl;

export const paymentLinkRoutes = new Hono()
  .get("/", validate("query", listQuerySchema), async (c) => {
    const { q, status } = c.req.valid("query");
    const links = await prisma.paymentLink.findMany({
      where: {
        ...(isStatus(status) ? { status } : {}),
        ...(q ? { OR: [{ title: { contains: q, mode: "insensitive" } }, { code: { contains: q, mode: "insensitive" } }, { customer: { name: { contains: q, mode: "insensitive" } } }] } : {}),
      },
      orderBy: { createdAt: "desc" },
      take: 500,
      select: {
        id: true, code: true, title: true, amount: true, currency: true, status: true, createdAt: true, expiresAt: true,
        customer: { select: { id: true, name: true } },
        invoice: { select: { id: true, number: true } },
      },
    });
    return c.json({ ok: true as const, links: links.map((l) => ({ ...l, url: urlFor(l.code) })) }, 200);
  })
  .post("/", validate("json", paymentLinkSchema), async (c) => {
    const data = c.req.valid("json");
    let customerId = data.customerId;
    if (data.invoiceId) {
      const invoice = await prisma.invoice.findUnique({ where: { id: data.invoiceId }, select: { status: true, customerId: true } });
      if (!invoice) return c.json({ ok: false as const, errors: { invoiceId: "Invoice not found" } }, 400);
      if (invoice.status === "PAID" || invoice.status === "VOID") return c.json(fail("That invoice is already closed."), 409);
      customerId ??= invoice.customerId;
    }
    if (customerId && !(await prisma.customer.findUnique({ where: { id: customerId }, select: { id: true } }))) {
      return c.json({ ok: false as const, errors: { customerId: "Customer not found" } }, 400);
    }
    for (let attempt = 0; attempt < 5; attempt++) {
      try {
        const link = await prisma.paymentLink.create({ data: { ...data, customerId, code: linkCode() }, select: { id: true, code: true } });
        return c.json({ ok: true as const, link: { ...link, url: urlFor(link.code) } }, 201);
      } catch (e) {
        if (!isUniqueError(e)) throw e;
      }
    }
    return c.json(fail("Couldn't create a unique link. Try again."), 500);
  })
  /** Values to pre-fill a new link from an invoice. */
  .get("/draft/:invoiceId", async (c) => {
    const invoice = await prisma.invoice.findUnique({
      where: { id: c.req.param("invoiceId") },
      select: { id: true, number: true, currency: true, customerId: true, customer: { select: { name: true } }, items: { select: { quantity: true, unitPrice: true } } },
    });
    if (!invoice) return c.json(fail("Invoice not found."), 404);
    return c.json({ ok: true as const, draft: { title: `Invoice ${invoice.number}`, amount: totalOf(invoice.items), currency: invoice.currency, invoiceId: invoice.id, customerId: invoice.customerId } }, 200);
  })
  .get("/:id", async (c) => {
    const link = await prisma.paymentLink.findUnique({
      where: { id: c.req.param("id") },
      include: {
        customer: { select: { id: true, name: true, phone: true, email: true } },
        invoice: { select: { id: true, number: true, status: true } },
        paynowPayments: { orderBy: { createdAt: "desc" }, take: 50 },
      },
    });
    if (!link) return c.json(fail("Payment link not found."), 404);
    const { paynowPayments, ...rest } = link;
    return c.json({
      ok: true as const,
      link: { ...rest, url: urlFor(link.code), ecocash: paynowTakes(link.currency), payments: paynowPayments.map(adminPayment) },
    }, 200);
  })
  /** Asks Paynow again about one EcoCash payment (also catches a late payment on a failed one). */
  .post("/:id/payments/:paymentId/check", async (c) => {
    const payment = await prisma.paynowPayment.findFirst({ where: { id: c.req.param("paymentId"), paymentLinkId: c.req.param("id") }, select: { id: true } });
    if (!payment) return c.json(fail("Payment not found."), 404);
    const fresh = await refreshPayment(payment.id, { force: true, recheck: true });
    return c.json({ ok: true as const, payment: adminPayment(fresh) }, 200);
  })
  /** Marks the link paid (settling its invoice) or cancels / reopens it. */
  .post("/:id/status", validate("json", paymentLinkStatusSchema), async (c) => {
    const link = await prisma.paymentLink.findUnique({ where: { id: c.req.param("id") }, select: { id: true, invoiceId: true } });
    if (!link) return c.json(fail("Payment link not found."), 404);
    const { status } = c.req.valid("json");
    const now = new Date();
    await prisma.$transaction(async (tx) => {
      await tx.paymentLink.update({ where: { id: link.id }, data: { status, paidAt: status === "PAID" ? now : null } });
      if (status === "PAID" && link.invoiceId) {
        await tx.invoice.updateMany({ where: { id: link.invoiceId, status: { in: ["DRAFT", "SENT"] } }, data: { status: "PAID", paidAt: now } });
      }
    });
    return c.json({ ok: true as const, status }, 200);
  });
