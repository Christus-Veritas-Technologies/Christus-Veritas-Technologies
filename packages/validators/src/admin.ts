import { z } from "zod";

/** Optional text field: trims, and turns "" into null so the column is cleared. */
const optional = (max = 500) =>
  z
    .string()
    .trim()
    .max(max)
    .nullish()
    .transform((v) => (v ? v : null));

/** "YYYY-MM-DD" (from <input type="date">) or empty. */
const optionalDate = z
  .string()
  .trim()
  .nullish()
  .refine((v) => !v || !Number.isNaN(Date.parse(v)), "Enter a valid date")
  .transform((v) => (v ? new Date(v) : null));

/** Whole cents, so money never goes through floating point. */
const cents = z.number({ error: "Enter an amount" }).int("Use whole cents").min(1, "Amount must be more than zero").max(100_000_000);

export const currencies = ["USD", "ZWG", "ZAR"] as const;
const currency = z.enum(currencies).default("USD");

export const loginSchema = z.object({
  email: z.string().trim().min(1, "Enter your email").pipe(z.email("Enter a valid email")),
  password: z.string().min(1, "Enter your password"),
});
export type LoginInput = z.input<typeof loginSchema>;

export const customerSchema = z.object({
  name: z.string({ error: "Enter the customer's name" }).trim().min(2, "Enter the customer's name").max(120),
  company: optional(160),
  email: z
    .string()
    .trim()
    .nullish()
    .refine((v) => !v || z.email().safeParse(v).success, "Enter a valid email")
    .transform((v) => (v ? v.toLowerCase() : null)),
  phone: optional(40),
  address: optional(300),
  notes: optional(4000),
});
export type CustomerInput = z.input<typeof customerSchema>;

export const invoiceItemSchema = z.object({
  description: z.string().trim().min(1, "Describe this item").max(300),
  quantity: z.number().int("Use a whole number").min(1, "At least 1").max(10_000),
  unitPrice: cents,
});

export const invoiceStatuses = ["DRAFT", "SENT", "PAID", "VOID"] as const;

export const invoiceSchema = z.object({
  customerId: z.string({ error: "Choose a customer" }).min(1, "Choose a customer"),
  issueDate: optionalDate,
  dueDate: optionalDate,
  currency,
  notes: optional(4000),
  items: z.array(invoiceItemSchema).min(1, "Add at least one item").max(100),
});
export type InvoiceInput = z.input<typeof invoiceSchema>;

export const invoiceStatusSchema = z.object({ status: z.enum(invoiceStatuses) });

export const claimStatuses = ["NEW", "REVIEWING", "ACCEPTED", "DECLINED"] as const;
export const claimStatusSchema = z.object({ status: z.enum(claimStatuses) });

export const enquiryUpdateSchema = z.object({ handled: z.boolean() });

export const paymentLinkStatuses = ["ACTIVE", "PAID", "CANCELLED"] as const;

export const paymentLinkSchema = z.object({
  title: z.string({ error: "Give the link a title" }).trim().min(2, "Give the link a title").max(120),
  description: optional(1000),
  amount: cents,
  currency,
  instructions: optional(2000),
  expiresAt: optionalDate,
  customerId: optional(40),
  invoiceId: optional(40),
});
export type PaymentLinkInput = z.input<typeof paymentLinkSchema>;

export const paymentLinkStatusSchema = z.object({ status: z.enum(paymentLinkStatuses) });

export const listQuerySchema = z.object({
  q: z.string().trim().max(120).optional(),
  status: z.string().trim().max(20).optional(),
  customerId: z.string().trim().max(40).optional(),
});
