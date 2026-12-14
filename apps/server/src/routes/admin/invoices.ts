import prisma, { type Prisma } from "@Christus-Veritas-Technologies/db";
import { invoiceSchema, invoiceStatuses, invoiceStatusSchema, listQuerySchema } from "@Christus-Veritas-Technologies/validators/admin";
import { Hono } from "hono";

import { isUniqueError, linkCode, totalOf, withTotal } from "../../lib/money";
import { payUrl } from "../../lib/payments";
import { paynowTakes } from "../../lib/paynow";
import { fail, validate } from "../../lib/validate";

type Status = (typeof invoiceStatuses)[number];
const isStatus = (s?: string): s is Status => !!s && (invoiceStatuses as readonly string[]).includes(s);

/** Next number in the CVT-00001 series. */
async function nextNumber(tx: Prisma.TransactionClient) {
  const last = await tx.invoice.findFirst({ orderBy: { number: "desc" }, select: { number: true } });
  const n = last ? Number.parseInt(last.number.replace(/\D/g, ""), 10) || 0 : 0;
  return `CVT-${String(n + 1).padStart(5, "0")}`;
}

const lines = (items: { description: string; quantity: number; unitPrice: number }[]) =>
  items.map((item, position) => ({ ...item, position }));

const full = {
  customer: true,
  items: { orderBy: { position: "asc" } },
  paymentLinks: { orderBy: { createdAt: "desc" }, select: { id: true, code: true, amount: true, currency: true, status: true, createdAt: true, expiresAt: true } },
} as const satisfies Prisma.InvoiceInclude;

export const invoiceRoutes = new Hono()
  .get("/", validate("query", listQuerySchema), async (c) => {
    const { q, status, customerId } = c.req.valid("query");
    const invoices = await prisma.invoice.findMany({
      where: {
        ...(isStatus(status) ? { status } : {}),
        ...(customerId ? { customerId } : {}),
        ...(q ? { OR: [{ number: { contains: q, mode: "insensitive" } }, { customer: { name: { contains: q, mode: "insensitive" } } }] } : {}),
      },
      orderBy: { createdAt: "desc" },
      take: 500,
      select: {
        id: true, number: true, status: true, currency: true, issueDate: true, dueDate: true, createdAt: true,
        customer: { select: { id: true, name: true } },
        items: { select: { quantity: true, unitPrice: true } },
      },
    });
    return c.json({ ok: true as const, invoices: invoices.map(withTotal) }, 200);
  })
  .post("/", validate("json", invoiceSchema), async (c) => {
    const { items, issueDate, ...data } = c.req.valid("json");
    const customer = await prisma.customer.findUnique({ where: { id: data.customerId }, select: { id: true } });
    if (!customer) return c.json({ ok: false as const, errors: { customerId: "Choose a customer" } }, 400);
    // Two invoices created at once can race for the same number; retry with the next one.
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const invoice = await prisma.$transaction(async (tx) =>
          tx.invoice.create({
            data: { ...data, ...(issueDate ? { issueDate } : {}), number: await nextNumber(tx), items: { create: lines(items) } },
            select: { id: true, number: true },
          }),
        );
        return c.json({ ok: true as const, invoice }, 201);
      } catch (e) {
        if (!isUniqueError(e) || attempt === 2) throw e;
      }
    }
    return c.json(fail("Couldn't number the invoice. Try again."), 500);
  })
  .get("/:id", async (c) => {
    const invoice = await prisma.invoice.findUnique({ where: { id: c.req.param("id") }, include: full });
    if (!invoice) return c.json(fail("Invoice not found."), 404);
    const now = new Date();
    const paymentLinks = invoice.paymentLinks.map((l) => ({ ...l, url: payUrl(l.code), expired: l.status === "ACTIVE" && !!l.expiresAt && l.expiresAt < now }));
    const total = totalOf(invoice.items);
    /** The open link for the whole amount, printed on the invoice as "Pay online". */
    const payLink = paymentLinks.find((l) => l.status === "ACTIVE" && !l.expired && l.amount === total) ?? null;
    return c.json({ ok: true as const, invoice: { ...withTotal(invoice), paymentLinks, payLink, ecocash: paynowTakes(invoice.currency) } }, 200);
  })
  /**
   * The invoice's pay link: the open one for the whole amount, or a new one. Its /pay page takes
   * EcoCash through Paynow when Paynow is set up for the invoice's currency.
   */
  .post("/:id/payment-link", async (c) => {
    const invoice = await prisma.invoice.findUnique({ where: { id: c.req.param("id") }, include: { items: { select: { quantity: true, unitPrice: true } } } });
    if (!invoice) return c.json(fail("Invoice not found."), 404);
    if (invoice.status === "PAID" || invoice.status === "VOID") return c.json(fail("That invoice is already closed."), 409);
    const amount = totalOf(invoice.items);
    const existing = await prisma.paymentLink.findFirst({
      where: { invoiceId: invoice.id, status: "ACTIVE", amount, OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }] },
      orderBy: { createdAt: "desc" },
      select: { id: true, code: true },
    });
    if (existing) return c.json({ ok: true as const, created: false, link: { ...existing, url: payUrl(existing.code) } }, 200);
    for (let attempt = 0; attempt < 5; attempt++) {
      try {
        const link = await prisma.paymentLink.create({
          data: { code: linkCode(), title: `Invoice ${invoice.number}`, amount, currency: invoice.currency, invoiceId: invoice.id, customerId: invoice.customerId },
          select: { id: true, code: true },
        });
        return c.json({ ok: true as const, created: true, link: { ...link, url: payUrl(link.code) } }, 201);
      } catch (e) {
        if (!isUniqueError(e)) throw e;
      }
    }
    return c.json(fail("Couldn't create a unique link. Try again."), 500);
  })
  /** Replaces the invoice's details and items. Paid and void invoices are locked. */
  .put("/:id", validate("json", invoiceSchema), async (c) => {
    const found = await prisma.invoice.findUnique({ where: { id: c.req.param("id") }, select: { id: true, status: true } });
    if (!found) return c.json(fail("Invoice not found."), 404);
    if (found.status === "PAID" || found.status === "VOID") return c.json(fail("Paid and void invoices can't be edited."), 409);
    const { items, issueDate, ...data } = c.req.valid("json");
    const invoice = await prisma.$transaction(async (tx) => {
      await tx.invoiceItem.deleteMany({ where: { invoiceId: found.id } });
      return tx.invoice.update({
        where: { id: found.id },
        data: { ...data, ...(issueDate ? { issueDate } : {}), items: { create: lines(items) } },
        select: { id: true, number: true },
      });
    });
    return c.json({ ok: true as const, invoice }, 200);
  })
  /** Moves the invoice through draft → sent → paid (or void). Paying it also settles its open payment links. */
  .post("/:id/status", validate("json", invoiceStatusSchema), async (c) => {
    const found = await prisma.invoice.findUnique({ where: { id: c.req.param("id") }, select: { id: true } });
    if (!found) return c.json(fail("Invoice not found."), 404);
    const { status } = c.req.valid("json");
    const now = new Date();
    await prisma.$transaction([
      prisma.invoice.update({ where: { id: found.id }, data: { status, paidAt: status === "PAID" ? now : null } }),
      prisma.paymentLink.updateMany({
        where: { invoiceId: found.id, status: "ACTIVE" },
        data: status === "PAID" ? { status: "PAID", paidAt: now } : status === "VOID" ? { status: "CANCELLED" } : {},
      }),
    ]);
    return c.json({ ok: true as const, status }, 200);
  })
  .delete("/:id", async (c) => {
    const found = await prisma.invoice.findUnique({ where: { id: c.req.param("id") }, select: { id: true, status: true } });
    if (!found) return c.json(fail("Invoice not found."), 404);
    if (found.status !== "DRAFT") return c.json(fail("Only drafts can be deleted. Void the invoice instead."), 409);
    await prisma.invoice.delete({ where: { id: found.id } });
    return c.json({ ok: true as const }, 200);
  });
