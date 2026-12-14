"use client";
import { useParams, useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Printer } from "lucide-react";
import { Button } from "@Christus-Veritas-Technologies/brand/components/Button";
import { Lockup } from "@Christus-Veritas-Technologies/brand/components/Lockup";
import { Eyebrow } from "@Christus-Veritas-Technologies/brand/components/Neon";
import { money, date } from "@Christus-Veritas-Technologies/brand/format";
import { c } from "@Christus-Veritas-Technologies/brand/tokens";
import type { invoiceStatuses } from "@Christus-Veritas-Technologies/validators/admin";

import { Card, ConfirmButton, DataList, Empty, ErrorState, Loading, Page, PageHeader, StatusBadge } from "@/components/kit";
import { api, call } from "@/lib/api";

type Status = (typeof invoiceStatuses)[number];
const mono: React.CSSProperties = { font: "500 10.5px/1 var(--font-mono), monospace", letterSpacing: ".12em", textTransform: "uppercase", color: c.ash };

export default function Invoice() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const qc = useQueryClient();
  const { data, error, refetch, isPending } = useQuery({ queryKey: ["invoice", id], queryFn: () => call(api.invoices[":id"].$get({ param: { id } })) });
  const invalidate = () => Promise.all(["invoice", "invoices", "stats", "customer", "links"].map((k) => qc.invalidateQueries({ queryKey: [k] })));

  const setStatus = useMutation({
    mutationFn: (status: Status) => call(api.invoices[":id"].status.$post({ param: { id }, json: { status } })),
    onSuccess: (r) => { toast.success(r.status === "PAID" ? "Marked paid" : r.status === "SENT" ? "Marked sent" : r.status === "VOID" ? "Invoice voided" : "Back to draft"); invalidate(); },
    onError: (e) => toast.error(e.message),
  });
  const payLink = useMutation({
    mutationFn: () => call(api.invoices[":id"]["payment-link"].$post({ param: { id } })),
    onSuccess: async (r) => {
      await invalidate();
      try { await navigator.clipboard.writeText(r.link.url); toast.success(r.created ? "Pay link created and copied" : "Pay link copied"); }
      catch { toast.success(r.created ? "Pay link created" : "This invoice already has a pay link"); }
    },
    onError: (e) => toast.error(e.message),
  });
  const remove = useMutation({
    mutationFn: () => call(api.invoices[":id"].$delete({ param: { id } })),
    onSuccess: async () => { await invalidate(); toast.success("Draft deleted"); router.push("/invoices"); },
    onError: (e) => toast.error(e.message),
  });

  const back = { href: "/invoices" as const, label: "Invoices" };
  if (error) return <Page><PageHeader eyebrow="Invoice" title="Invoice" back={back} /><Card><ErrorState error={error} retry={refetch} /></Card></Page>;
  if (isPending) return <Page><Card><Loading rows={8} /></Card></Page>;
  const inv = data.invoice;
  const open = inv.status === "DRAFT" || inv.status === "SENT";
  const busy = setStatus.isPending;

  return (
    <Page>
      <PageHeader eyebrow={`Invoice · ${inv.customer.name}`} title={inv.number} back={back}>
        <Button variant="secondary" onClick={() => window.print()}><Printer size={15} /> Print / PDF</Button>
        {inv.status === "DRAFT" && <ConfirmButton label="Delete" title={`Delete ${inv.number}?`} body="Drafts can be deleted. Its number won't be reused unless it was the latest." confirm="Delete draft" onConfirm={() => remove.mutateAsync()} busy={remove.isPending} />}
        {open && <ConfirmButton label="Void" title={`Void ${inv.number}?`} body="It stays on record but can't be paid or edited. Open payment links for it are cancelled." confirm="Void invoice" onConfirm={() => setStatus.mutateAsync("VOID")} busy={busy} />}
        {open && <Button variant="secondary" href={`/invoices/${id}/edit`}>Edit</Button>}
        {inv.status === "SENT" && <Button variant="secondary" onClick={() => setStatus.mutate("DRAFT")} disabled={busy}>Back to draft</Button>}
        {inv.status === "DRAFT" && <Button variant="primary" onClick={() => setStatus.mutate("SENT")} disabled={busy}>Mark sent</Button>}
        {open && <Button variant="secondary" href={`/payment-links/new?invoice=${id}`}>Custom link</Button>}
        {open && <Button variant="primary" onClick={() => payLink.mutate()} disabled={payLink.isPending}>{inv.payLink ? "Copy pay link" : inv.ecocash ? "EcoCash pay link" : "Pay link"}</Button>}
        {open && <Button variant="neon" dot onClick={() => setStatus.mutate("PAID")} disabled={busy}>Mark paid</Button>}
      </PageHeader>

      {/* The invoice document itself; it is what prints. */}
      <Card delay={0.05} pad={false} style={{ overflow: "hidden" }}>
        <div style={{ height: 6, background: "linear-gradient(90deg,#1A2BFF,#0A7BFF 45%,#1CCBFF)" }} />
        <div className="px-5 py-7 sm:px-10 sm:py-10" style={{ display: "flex", flexDirection: "column", gap: 36 }}>
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-start", gap: 24 }}>
            <Lockup size={12} />
            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 10, marginLeft: "auto" }}>
              <span style={{ font: "800 clamp(26px, 3vw, 34px)/1 var(--font-sora), sans-serif", letterSpacing: "-0.04em" }}>Invoice</span>
              <span style={{ font: "600 14px/1 var(--font-sora), sans-serif", color: c.steel }}>{inv.number}</span>
              <StatusBadge status={inv.status} />
            </div>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)]">
            <div style={{ display: "flex", flexDirection: "column", gap: 8, minWidth: 0 }}>
              <span style={mono}>Bill to</span>
              <span style={{ font: "700 16px/1.3 var(--font-sora), sans-serif" }}>{inv.customer.name}</span>
              <span style={{ font: "400 14px/1.55 var(--font-sora), sans-serif", color: c.steel, whiteSpace: "pre-line", overflowWrap: "anywhere" }}>{[inv.customer.company, inv.customer.address, inv.customer.phone, inv.customer.email].filter(Boolean).join("\n")}</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}><span style={mono}>Issued</span><span style={{ font: "600 15px/1.3 var(--font-sora), sans-serif" }}>{date(inv.issueDate)}</span></div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}><span style={mono}>{inv.paidAt ? "Paid" : "Due"}</span><span style={{ font: "600 15px/1.3 var(--font-sora), sans-serif" }}>{date(inv.paidAt ?? inv.dueDate)}</span></div>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div className="hidden sm:grid" style={{ gridTemplateColumns: "minmax(0,1fr) 70px 130px 130px", gap: 16, paddingBottom: 12, borderBottom: `1.5px solid ${c.ink}` }}>
              {["Description", "Qty", "Unit price", "Amount"].map((h, i) => <span key={h} style={{ ...mono, color: c.steel, textAlign: i ? "right" : "left" }}>{h}</span>)}
            </div>
            {inv.items.map((it) => (
              <div key={it.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-1 sm:grid-cols-[minmax(0,1fr)_70px_130px_130px]" style={{ padding: "16px 0", borderBottom: `1px solid ${c.mist}`, font: "400 14.5px/1.45 var(--font-sora), sans-serif" }}>
                <span style={{ fontWeight: 600, overflowWrap: "anywhere" }}>{it.description}</span>
                <span className="sm:hidden" style={{ textAlign: "right", fontWeight: 700 }}>{money(it.quantity * it.unitPrice, inv.currency)}</span>
                <span className="sm:hidden" style={{ color: c.steel, fontSize: 13 }}>{it.quantity} × {money(it.unitPrice, inv.currency)}</span>
                <span className="hidden sm:block" style={{ textAlign: "right", color: c.steel }}>{it.quantity}</span>
                <span className="hidden sm:block" style={{ textAlign: "right", color: c.steel }}>{money(it.unitPrice, inv.currency)}</span>
                <span className="hidden sm:block" style={{ textAlign: "right", fontWeight: 600 }}>{money(it.quantity * it.unitPrice, inv.currency)}</span>
              </div>
            ))}
            <div style={{ display: "flex", justifyContent: "flex-end", alignItems: "baseline", gap: 18, paddingTop: 22 }}>
              <Eyebrow>Total due</Eyebrow>
              <span className="grad-text" style={{ font: "800 clamp(28px, 4vw, 40px)/1 var(--font-sora), sans-serif", letterSpacing: "-0.04em" }}>{money(inv.total, inv.currency)}</span>
            </div>
          </div>
          {open && inv.payLink && (
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 12, padding: "18px 20px", borderRadius: 18, border: `1.5px solid ${c.line}` }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 6, minWidth: 0 }}>
                <span style={mono}>{inv.ecocash ? "Pay online with EcoCash" : "Pay online"}</span>
                <a href={inv.payLink.url} target="_blank" rel="noopener noreferrer" style={{ font: "600 15px/1.3 var(--font-sora), sans-serif", color: c.blue, overflowWrap: "anywhere" }}>{inv.payLink.url.replace(/^https?:\/\//, "")}</a>
              </div>
              <span style={{ font: "400 13px/1.45 var(--font-sora), sans-serif", color: c.steel }}>Reference {inv.payLink.code}</span>
            </div>
          )}
          {inv.notes && <div style={{ padding: "18px 20px", borderRadius: 18, background: c.surface, font: "400 14px/1.6 var(--font-sora), sans-serif", whiteSpace: "pre-line", overflowWrap: "anywhere" }}>{inv.notes}</div>}
          <span style={{ font: "400 12.5px/1.5 var(--font-sora), sans-serif", color: c.ash }}>Christus Veritas Technologies · Mutare, Zimbabwe · christusveritastech.co.zw</span>
        </div>
      </Card>

      <Card title="Payment links" pad={false} delay={0.1} className="no-print">
        <DataList rows={inv.paymentLinks} href={(r) => `/payment-links/${r.id}`}
          columns={[{ header: "Code", cell: (r) => r.code }, { header: "Created", cell: (r) => date(r.createdAt) }, { header: "Amount", cell: (r) => money(r.amount, r.currency), align: "right" }, { header: "Status", cell: (r) => <StatusBadge status={r.status} />, align: "right" }]}
          mobile={(r) => ({ title: r.code, sub: date(r.createdAt), value: money(r.amount, r.currency), badge: <StatusBadge status={r.status} /> })}
          empty={<Empty title="No payment link yet" body={inv.ecocash ? "Create one to share a pay page where the client can pay this invoice with EcoCash." : "Create one to share a pay page for this invoice on WhatsApp."} action={open && <Button variant="neon" size="sm" dot onClick={() => payLink.mutate()} disabled={payLink.isPending}>Create pay link</Button>} />} />
      </Card>
    </Page>
  );
}
