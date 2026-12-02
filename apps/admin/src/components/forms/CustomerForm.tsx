"use client";
import { useState } from "react";
import { customerSchema, type CustomerInput } from "@Christus-Veritas-Technologies/validators/admin";
import { Input, TextArea } from "@Christus-Veritas-Technologies/brand/components/Fields";
import { Button } from "@Christus-Veritas-Technologies/brand/components/Button";

import { Card, FormError } from "@/components/kit";
import { errorsOf } from "@/lib/api";
import { fieldErrors } from "@/lib/form";

type Values = { name: string; company: string; email: string; phone: string; address: string; notes: string };
const blank: Values = { name: "", company: "", email: "", phone: "", address: "", notes: "" };

export const customerValues = (c?: Partial<Record<keyof Values, string | null>>): Values =>
  Object.fromEntries(Object.keys(blank).map((k) => [k, c?.[k as keyof Values] ?? ""])) as Values;

export function CustomerForm({ initial, submitLabel, onSubmit, cancelHref }: { initial?: Values; submitLabel: string; onSubmit: (v: CustomerInput) => Promise<unknown>; cancelHref: string }) {
  const [v, setV] = useState<Values>(initial ?? blank);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);
  const set = (k: keyof Values) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => { setV((x) => ({ ...x, [k]: e.target.value })); setErrors(({ [k]: _, form: __, ...rest }) => rest); };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = customerSchema.safeParse(v);
    if (!parsed.success) return setErrors(fieldErrors(parsed.error));
    setSending(true);
    try {
      await onSubmit(v);
    } catch (err) {
      setErrors(errorsOf(err));
      setSending(false);
    }
  };

  return (
    <form noValidate onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <Card title="Contact" delay={0.05}>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <Input label="Full name" value={v.name} onChange={set("name")} error={errors.name} placeholder="Tariro Moyo" autoFocus />
          <Input label="Business (optional)" value={v.company} onChange={set("company")} error={errors.company} placeholder="Moyo Hardware" />
          <Input label="Phone / WhatsApp" type="tel" value={v.phone} onChange={set("phone")} error={errors.phone} placeholder="077 123 4567" />
          <Input label="Email (optional)" type="email" value={v.email} onChange={set("email")} error={errors.email} placeholder="tariro@example.com" />
        </div>
      </Card>
      <Card title="Details" delay={0.1}>
        <div className="grid grid-cols-1 gap-5">
          <Input label="Address (optional)" value={v.address} onChange={set("address")} error={errors.address} placeholder="12 Herbert Chitepo St, Mutare" />
          <TextArea label="Notes (optional)" rows={4} value={v.notes} onChange={set("notes")} error={errors.notes} placeholder="Anything worth remembering about this customer" />
        </div>
      </Card>
      <FormError message={errors.form} />
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "flex-end", gap: 10 }}>
        <Button variant="secondary" href={cancelHref}>Cancel</Button>
        <Button type="submit" variant="neon" dot disabled={sending}>{sending ? "Saving…" : submitLabel}</Button>
      </div>
    </form>
  );
}
