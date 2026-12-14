"use client";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { currencies, paymentLinkSchema, type PaymentLinkInput } from "@Christus-Veritas-Technologies/validators/admin";
import { Input, Select, TextArea } from "@Christus-Veritas-Technologies/brand/components/Fields";
import { Button } from "@Christus-Veritas-Technologies/brand/components/Button";
import { Eyebrow } from "@Christus-Veritas-Technologies/brand/components/Neon";
import { money } from "@Christus-Veritas-Technologies/brand/format";
import { c } from "@Christus-Veritas-Technologies/brand/tokens";

import { Card, FormError } from "@/components/kit";
import { api, call, errorsOf } from "@/lib/api";
import { fieldErrors } from "@/lib/form";
import { fromCents, toCents } from "@/lib/money";

export type LinkValues = { title: string; description: string; amount: string; currency: string; instructions: string; expiresAt: string; customerId: string; invoiceId: string };

const INSTRUCTIONS_KEY = "cvt-admin:last-instructions";
/** The last payment instructions used on this device, so EcoCash/bank details aren't retyped every time. */
const lastInstructions = () => { try { return localStorage.getItem(INSTRUCTIONS_KEY) ?? ""; } catch { return ""; } };

export const linkValues = (draft?: { title?: string; amount?: number; currency?: string; customerId?: string | null; invoiceId?: string | null }): LinkValues => ({
  title: draft?.title ?? "", description: "", amount: draft?.amount ? fromCents(draft.amount) : "", currency: draft?.currency ?? "USD",
  instructions: lastInstructions(), expiresAt: "", customerId: draft?.customerId ?? "", invoiceId: draft?.invoiceId ?? "",
});

export function PaymentLinkForm({ initial, invoiceNumber, onSubmit, cancelHref }: { initial: LinkValues; invoiceNumber?: string; onSubmit: (v: PaymentLinkInput) => Promise<unknown>; cancelHref: string }) {
  const [v, setV] = useState(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);
  const customers = useQuery({ queryKey: ["customers", ""], queryFn: () => call(api.customers.$get({ query: {} })) });
  const set = (k: keyof LinkValues) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => { setV((x) => ({ ...x, [k]: e.target.value })); setErrors(({ [k]: _, form: __, ...rest }) => rest); };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const input: PaymentLinkInput = { ...v, amount: toCents(v.amount) ?? Number.NaN, currency: v.currency as PaymentLinkInput["currency"], expiresAt: v.expiresAt || null, customerId: v.customerId || null, invoiceId: v.invoiceId || null };
    const parsed = paymentLinkSchema.safeParse(input);
    if (!parsed.success) {
      const errs = fieldErrors(parsed.error);
      if (errs.amount && /expected number|NaN/i.test(errs.amount)) errs.amount = "Enter an amount like 100.00";
      return setErrors(errs);
    }
    setSending(true);
    try {
      await onSubmit(input);
      try { if (v.instructions.trim()) localStorage.setItem(INSTRUCTIONS_KEY, v.instructions.trim()); } catch {}
    } catch (err) {
      setErrors(errorsOf(err));
      setSending(false);
    }
  };

  const cents = toCents(v.amount);
  return (
    <form noValidate onSubmit={submit} className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_340px]" style={{ alignItems: "start" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 16, minWidth: 0 }}>
        <Card title="What it's for" delay={0.05}>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-[minmax(0,1fr)_180px_130px]">
            <Input label="Title" value={v.title} onChange={set("title")} error={errors.title} placeholder="Deposit: Moyo Hardware app" autoFocus={!v.title} />
            <Input label="Amount" inputMode="decimal" value={v.amount} onChange={set("amount")} error={errors.amount} placeholder="100.00" />
            <Select label="Currency" value={v.currency} onChange={set("currency")} options={currencies.map((x) => ({ value: x, label: x }))} />
          </div>
          <div style={{ marginTop: 20 }}><TextArea label="Description (optional)" rows={3} value={v.description} onChange={set("description")} error={errors.description} placeholder="Shown on the pay page under the amount" /></div>
        </Card>
        <Card title="How to pay" delay={0.1}>
          <TextArea label="Payment instructions" rows={5} value={v.instructions} onChange={set("instructions")} error={errors.instructions} placeholder={"EcoCash: 077 000 0000 (Christus Veritas Technologies)\nBank: … Account: …"} />
          <p style={{ margin: "12px 0 0", font: "400 13px/1.5 var(--font-sora), sans-serif", color: c.steel }}>Shown on the public pay page. Remembered on this device for the next link. When Paynow is set up, USD links also get a "Pay with EcoCash" button, and these become the other way to pay.</p>
        </Card>
      </div>
      <div className="lg:sticky lg:top-6" style={{ display: "flex", flexDirection: "column", gap: 16, minWidth: 0 }}>
        <Card title="Link to" delay={0.15}>
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            {invoiceNumber ? (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}><Eyebrow>Invoice</Eyebrow><span style={{ font: "600 15px/1.3 var(--font-sora), sans-serif" }}>{invoiceNumber}</span><span style={{ font: "400 13px/1.45 var(--font-sora), sans-serif", color: c.steel }}>Marking this link paid also marks the invoice paid.</span></div>
            ) : (
              <Select label="Customer (optional)" value={v.customerId} onChange={set("customerId")} error={errors.customerId} placeholder="No customer" options={(customers.data?.customers ?? []).map((cu) => ({ value: cu.id, label: cu.name }))} />
            )}
            <Input label="Expires (optional)" type="date" value={v.expiresAt} onChange={set("expiresAt")} error={errors.expiresAt} />
          </div>
        </Card>
        <Card delay={0.2} style={{ background: c.ink, color: "#FFF", border: "none" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <Eyebrow color="#A0A0A0">They'll pay</Eyebrow>
            <span style={{ font: "800 34px/1 var(--font-sora), sans-serif", letterSpacing: "-0.04em" }}>{money(cents ?? 0, v.currency)}</span>
            <span style={{ font: "400 13px/1.4 var(--font-sora), sans-serif", color: "#A0A0A0", overflowWrap: "anywhere" }}>{v.title || "Untitled link"}</span>
          </div>
        </Card>
        <FormError message={errors.form ?? errors.invoiceId} />
        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", flexWrap: "wrap" }}>
          <Button variant="secondary" href={cancelHref}>Cancel</Button>
          <Button type="submit" variant="neon" dot disabled={sending}>{sending ? "Creating…" : "Create link"}</Button>
        </div>
      </div>
    </form>
  );
}
