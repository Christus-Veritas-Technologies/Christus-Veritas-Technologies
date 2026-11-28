"use client";
import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { Plus, Trash2 } from "lucide-react";
import { currencies, invoiceSchema, type InvoiceInput } from "@Christus-Veritas-Technologies/validators/admin";
import { Input, Select, TextArea } from "@Christus-Veritas-Technologies/brand/components/Fields";
import { Button } from "@Christus-Veritas-Technologies/brand/components/Button";
import { money } from "@Christus-Veritas-Technologies/brand/format";
import { c, ease } from "@Christus-Veritas-Technologies/brand/tokens";

import { Card, FormError } from "@/components/kit";
import { api, call, errorsOf } from "@/lib/api";
import { fieldErrors } from "@/lib/form";
import { fromCents, toCents, toDateInput } from "@/lib/money";

type Item = { key: number; description: string; quantity: string; unitPrice: string };
export type InvoiceValues = { customerId: string; issueDate: string; dueDate: string; currency: string; notes: string; items: Item[] };

let nextKey = 1;
const blankItem = (): Item => ({ key: nextKey++, description: "", quantity: "1", unitPrice: "" });

export function invoiceValues(inv?: { customerId: string; issueDate: string; dueDate: string | null; currency: string; notes: string | null; items: { description: string; quantity: number; unitPrice: number }[] }, customerId = ""): InvoiceValues {
  if (!inv) {
    const due = new Date(Date.now() + 14 * 86_400_000).toISOString();
    return { customerId, issueDate: toDateInput(new Date().toISOString()), dueDate: toDateInput(due), currency: "USD", notes: "", items: [blankItem()] };
  }
  return {
    customerId: inv.customerId, issueDate: toDateInput(inv.issueDate), dueDate: toDateInput(inv.dueDate), currency: inv.currency, notes: inv.notes ?? "",
    items: inv.items.map((i) => ({ key: nextKey++, description: i.description, quantity: String(i.quantity), unitPrice: fromCents(i.unitPrice) })),
  };
}

/** Converts the form's text fields into the API shape; bad numbers become NaN so the schema flags them. */
const toInput = (v: InvoiceValues): InvoiceInput => ({
  customerId: v.customerId,
  issueDate: v.issueDate || null,
  dueDate: v.dueDate || null,
  currency: v.currency as InvoiceInput["currency"],
  notes: v.notes,
  items: v.items.map((i) => ({ description: i.description, quantity: Number.parseInt(i.quantity, 10), unitPrice: toCents(i.unitPrice) ?? Number.NaN })),
});

export function InvoiceForm({ initial, submitLabel, onSubmit, cancelHref, lockCustomer }: { initial: InvoiceValues; submitLabel: string; onSubmit: (v: InvoiceInput) => Promise<unknown>; cancelHref: string; lockCustomer?: boolean }) {
  const [v, setV] = useState(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);
  const customers = useQuery({ queryKey: ["customers", ""], queryFn: () => call(api.customers.$get({ query: {} })) });

  const clear = (...keys: string[]) => setErrors((e) => Object.fromEntries(Object.entries(e).filter(([k]) => !keys.includes(k) && k !== "form")));
  const set = (k: Exclude<keyof InvoiceValues, "items">) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => { setV((x) => ({ ...x, [k]: e.target.value })); clear(k); };
  const setItem = (i: number, k: keyof Omit<Item, "key">) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setV((x) => ({ ...x, items: x.items.map((it, j) => (j === i ? { ...it, [k]: e.target.value } : it)) }));
    clear(`items.${i}.${k}`, "items");
  };
  const addItem = () => { setV((x) => ({ ...x, items: [...x.items, blankItem()] })); clear("items"); };
  const removeItem = (i: number) => { setV((x) => ({ ...x, items: x.items.filter((_, j) => j !== i) })); setErrors({}); };

  const total = v.items.reduce((s, i) => s + (Number.parseInt(i.quantity, 10) || 0) * (toCents(i.unitPrice) ?? 0), 0);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const input = toInput(v);
    const parsed = invoiceSchema.safeParse(input);
    if (!parsed.success) return setErrors(fieldErrors(parsed.error));
    setSending(true);
    try {
      await onSubmit(input);
    } catch (err) {
      setErrors(errorsOf(err));
      setSending(false);
    }
  };

  const priceError = (i: number) => { const m = errors[`items.${i}.unitPrice`]; return m && /expected number|NaN/i.test(m) ? "Enter a price like 120.00" : m; };
  const qtyError = (i: number) => { const m = errors[`items.${i}.quantity`]; return m && /expected number|NaN/i.test(m) ? "Enter a whole number" : m; };

  return (
    <form noValidate onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <Card title="Bill to" delay={0.05}>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
          <div className="md:col-span-2">
            <Select label="Customer" value={v.customerId} onChange={set("customerId")} error={errors.customerId} disabled={lockCustomer}
              placeholder={customers.isPending ? "Loading customers…" : "Choose a customer"}
              options={(customers.data?.customers ?? []).map((cu) => ({ value: cu.id, label: cu.company ? `${cu.name} · ${cu.company}` : cu.name }))} />
          </div>
          <Input label="Issue date" type="date" value={v.issueDate} onChange={set("issueDate")} error={errors.issueDate} />
          <Input label="Due date" type="date" value={v.dueDate} onChange={set("dueDate")} error={errors.dueDate} />
        </div>
        {!customers.isPending && !customers.data?.customers.length && (
          <p style={{ margin: "16px 0 0", font: "500 14px/1.5 var(--font-sora), sans-serif", color: c.steel }}>No customers yet. <Link href="/customers/new" style={{ color: c.blue }}>Add one first →</Link></p>
        )}
      </Card>

      <Card title="Items" delay={0.1} action={<span style={{ width: 120 }}><Select label="" aria-label="Currency" value={v.currency} onChange={set("currency")} options={currencies.map((x) => ({ value: x, label: x }))} /></span>}>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <AnimatePresence initial={false}>
            {v.items.map((item, i) => (
              <motion.div key={item.key} layout initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.3, ease }} style={{ overflow: "hidden" }}>
                <div className="grid grid-cols-2 gap-3 md:grid-cols-[minmax(0,1fr)_110px_150px_auto]" style={{ alignItems: "start", padding: 14, borderRadius: 18, background: c.surface }}>
                  <div className="col-span-2 md:col-span-1"><Input label={`Item ${i + 1}`} value={item.description} onChange={setItem(i, "description")} error={errors[`items.${i}.description`]} placeholder="e.g. Mobile app design and build" /></div>
                  <Input label="Qty" inputMode="numeric" value={item.quantity} onChange={setItem(i, "quantity")} error={qtyError(i)} />
                  <Input label={`Unit price (${v.currency})`} inputMode="decimal" value={item.unitPrice} onChange={setItem(i, "unitPrice")} error={priceError(i)} placeholder="0.00" />
                  <div className="col-span-2 md:col-span-1" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, minHeight: 54 }} >
                    <span className="md:hidden" style={{ font: "600 14px/1 var(--font-sora), sans-serif" }}>{money((Number.parseInt(item.quantity, 10) || 0) * (toCents(item.unitPrice) ?? 0), v.currency)}</span>
                    <motion.button type="button" onClick={() => removeItem(i)} disabled={v.items.length === 1} aria-label={`Remove item ${i + 1}`} whileHover={{ color: c.error, scale: 1.06 }} whileTap={{ scale: 0.9 }}
                      className="md:mt-[30px]" style={{ width: 44, height: 44, borderRadius: "50%", border: `1.5px solid ${c.line}`, background: "#FFF", display: "grid", placeItems: "center", cursor: v.items.length === 1 ? "not-allowed" : "pointer", color: c.steel, opacity: v.items.length === 1 ? 0.4 : 1 }}>
                      <Trash2 size={16} />
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          {errors.items && <span style={{ font: "500 12.5px/1.3 var(--font-sora), sans-serif", color: "#C4332F" }}>{errors.items}</span>}
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 14, paddingTop: 6 }}>
            <Button variant="secondary" size="sm" onClick={addItem}><Plus size={15} /> Add item</Button>
            <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
              <span style={{ font: "500 11px/1 var(--font-mono), monospace", letterSpacing: ".14em", textTransform: "uppercase", color: c.steel }}>Total</span>
              <motion.span key={total} initial={{ opacity: 0.4, y: -4 }} animate={{ opacity: 1, y: 0 }} className="grad-text" style={{ font: "800 30px/1 var(--font-sora), sans-serif", letterSpacing: "-0.03em" }}>{money(total, v.currency)}</motion.span>
            </div>
          </div>
        </div>
      </Card>

      <Card title="Notes" delay={0.15}>
        <TextArea label="Shown on the invoice (optional)" rows={3} value={v.notes} onChange={set("notes")} error={errors.notes} placeholder="Payment terms, bank or EcoCash details, thank-you note…" />
      </Card>

      <FormError message={errors.form} />
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "flex-end", gap: 10 }}>
        <Button variant="secondary" href={cancelHref}>Cancel</Button>
        <Button type="submit" variant="neon" dot disabled={sending}>{sending ? "Saving…" : submitLabel}</Button>
      </div>
    </form>
  );
}
