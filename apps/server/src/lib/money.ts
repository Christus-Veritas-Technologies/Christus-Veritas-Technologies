import { randomInt } from "node:crypto";

type Line = { quantity: number; unitPrice: number };

/** Invoice total in cents. */
export const totalOf = (items: Line[]) => items.reduce((sum, i) => sum + i.quantity * i.unitPrice, 0);

/** Adds `total` (cents) to an invoice that has its items loaded. */
export const withTotal = <T extends { items: Line[] }>(invoice: T) => ({ ...invoice, total: totalOf(invoice.items) });

// No 0/O/1/I/L so codes read cleanly over the phone.
const ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
export const linkCode = (length = 8) => Array.from({ length }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");

/** Prisma unique-constraint violation. */
export const isUniqueError = (e: unknown) => typeof e === "object" && e !== null && "code" in e && (e as { code: string }).code === "P2002";
