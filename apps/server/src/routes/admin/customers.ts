import prisma from "@Christus-Veritas-Technologies/db";
import { customerSchema, listQuerySchema } from "@Christus-Veritas-Technologies/validators/admin";
import { Hono } from "hono";

import { withTotal } from "../../lib/money";
import { fail, validate } from "../../lib/validate";

const items = { select: { quantity: true, unitPrice: true } } as const;

export const customerRoutes = new Hono()
  .get("/", validate("query", listQuerySchema), async (c) => {
    const { q } = c.req.valid("query");
    const customers = await prisma.customer.findMany({
      where: q ? { OR: ["name", "company", "email", "phone"].map((f) => ({ [f]: { contains: q, mode: "insensitive" as const } })) } : {},
      orderBy: { createdAt: "desc" },
      take: 500,
      select: { id: true, createdAt: true, name: true, company: true, email: true, phone: true, _count: { select: { invoices: true } } },
    });
    return c.json({ ok: true as const, customers }, 200);
  })
  .post("/", validate("json", customerSchema), async (c) => {
    const customer = await prisma.customer.create({ data: c.req.valid("json"), select: { id: true } });
    return c.json({ ok: true as const, customer }, 201);
  })
  .get("/:id", async (c) => {
    const customer = await prisma.customer.findUnique({
      where: { id: c.req.param("id") },
      include: {
        claim: { select: { id: true, createdAt: true } },
        invoices: { orderBy: { createdAt: "desc" }, select: { id: true, number: true, status: true, currency: true, issueDate: true, dueDate: true, items } },
        paymentLinks: { orderBy: { createdAt: "desc" }, select: { id: true, code: true, title: true, amount: true, currency: true, status: true, createdAt: true } },
      },
    });
    if (!customer) return c.json(fail("Customer not found."), 404);
    return c.json({ ok: true as const, customer: { ...customer, invoices: customer.invoices.map(withTotal) } }, 200);
  })
  .put("/:id", validate("json", customerSchema), async (c) => {
    const found = await prisma.customer.findUnique({ where: { id: c.req.param("id") }, select: { id: true } });
    if (!found) return c.json(fail("Customer not found."), 404);
    const customer = await prisma.customer.update({ where: { id: found.id }, data: c.req.valid("json"), select: { id: true } });
    return c.json({ ok: true as const, customer }, 200);
  })
  .delete("/:id", async (c) => {
    const id = c.req.param("id");
    const invoices = await prisma.invoice.count({ where: { customerId: id } });
    if (invoices) return c.json(fail("This customer has invoices. Void or delete them first."), 409);
    const { count } = await prisma.customer.deleteMany({ where: { id } });
    if (!count) return c.json(fail("Customer not found."), 404);
    return c.json({ ok: true as const }, 200);
  });
