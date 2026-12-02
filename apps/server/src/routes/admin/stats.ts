import prisma from "@Christus-Veritas-Technologies/db";
import { Hono } from "hono";

import { totalOf } from "../../lib/money";

const items = { select: { quantity: true, unitPrice: true } } as const;

/** Numbers and recent activity for the dashboard. */
export const statsRoutes = new Hono().get("/", async (c) => {
  const monthStart = new Date();
  monthStart.setDate(1);
  monthStart.setHours(0, 0, 0, 0);

  const [newClaims, openEnquiries, customers, activeLinks, outstanding, paidInvoices, paidLinks, recentClaims, recentEnquiries, recentInvoices] =
    await Promise.all([
      prisma.claim.count({ where: { status: "NEW" } }),
      prisma.contactRequest.count({ where: { handledAt: null } }),
      prisma.customer.count(),
      prisma.paymentLink.count({ where: { status: "ACTIVE" } }),
      prisma.invoice.findMany({ where: { status: "SENT" }, select: { items } }),
      prisma.invoice.findMany({ where: { status: "PAID", paidAt: { gte: monthStart } }, select: { items } }),
      // Links tied to an invoice are already counted through that invoice.
      prisma.paymentLink.aggregate({ where: { status: "PAID", paidAt: { gte: monthStart }, invoiceId: null }, _sum: { amount: true } }),
      prisma.claim.findMany({ orderBy: { createdAt: "desc" }, take: 5, select: { id: true, name: true, business: true, status: true, createdAt: true } }),
      prisma.contactRequest.findMany({ orderBy: { createdAt: "desc" }, take: 5, select: { id: true, name: true, interest: true, handledAt: true, createdAt: true } }),
      prisma.invoice.findMany({
        orderBy: { createdAt: "desc" },
        take: 5,
        select: { id: true, number: true, status: true, currency: true, createdAt: true, customer: { select: { name: true } }, items },
      }),
    ]);

  return c.json(
    {
      ok: true as const,
      counts: { newClaims, openEnquiries, customers, activeLinks },
      // Amounts in cents. Mixed currencies are summed as-is; CVT bills in USD by default.
      outstanding: outstanding.reduce((s, i) => s + totalOf(i.items), 0),
      outstandingCount: outstanding.length,
      paidThisMonth: paidInvoices.reduce((s, i) => s + totalOf(i.items), 0) + (paidLinks._sum.amount ?? 0),
      recentClaims,
      recentEnquiries,
      recentInvoices: recentInvoices.map(({ items: lines, ...rest }) => ({ ...rest, total: totalOf(lines) })),
    },
    200,
  );
});
