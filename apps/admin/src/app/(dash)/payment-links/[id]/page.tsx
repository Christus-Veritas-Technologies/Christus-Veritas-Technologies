"use client";
import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Check, Copy, ExternalLink, RefreshCw } from "lucide-react";
import { Button } from "@Christus-Veritas-Technologies/brand/components/Button";
import { NeonPanel, Eyebrow } from "@Christus-Veritas-Technologies/brand/components/Neon";
import { money, date } from "@Christus-Veritas-Technologies/brand/format";
import { c } from "@Christus-Veritas-Technologies/brand/tokens";
import type { paymentLinkStatuses } from "@Christus-Veritas-Technologies/validators/admin";

import { Card, ConfirmButton, Empty, ErrorState, Facts, Loading, Page, PageHeader, StatusBadge } from "@/components/kit";
import { api, call } from "@/lib/api";
import { waLink } from "@/lib/whatsapp";

type Status = (typeof paymentLinkStatuses)[number];

function CopyLink({ url }: { url: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { toast.error("Couldn't copy. Select the link and copy it."); }
  };
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, padding: 6, paddingLeft: 18, borderRadius: 999, background: "#FFF", color: c.ink, minWidth: 0 }}>
      <span style={{ flex: 1, minWidth: 0, font: "500 14px/1.2 var(--font-mono), monospace", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{url.replace(/^https?:\/\//, "")}</span>
      <motion.button type="button" onClick={copy} whileHover={{ y: -1 }} whileTap={{ scale: 0.94 }} aria-label="Copy link"
        style={{ flex: "none", display: "flex", alignItems: "center", gap: 7, height: 40, padding: "0 16px", borderRadius: 999, border: "none", cursor: "pointer", background: c.ink, color: "#FFF", font: "600 13px/1 var(--font-sora), sans-serif" }}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.span key={String(copied)} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.15 }} style={{ display: "flex", alignItems: "center", gap: 7 }}>
            {copied ? <><Check size={15} /> Copied</> : <><Copy size={15} /> Copy</>}
          </motion.span>
        </AnimatePresence>
      </motion.button>
    </div>
  );
}

export default function PaymentLink() {
  const { id } = useParams<{ id: string }>();
  const qc = useQueryClient();
  const { data, error, refetch, isPending } = useQuery({ queryKey: ["link", id], queryFn: () => call(api["payment-links"][":id"].$get({ param: { id } })) });
  const setStatus = useMutation({
    mutationFn: (status: Status) => call(api["payment-links"][":id"].status.$post({ param: { id }, json: { status } })),
    onSuccess: (r) => { toast.success(r.status === "PAID" ? "Marked paid" : r.status === "CANCELLED" ? "Link cancelled" : "Link reopened"); ["link", "links", "stats", "invoice", "invoices", "customer"].forEach((k) => qc.invalidateQueries({ queryKey: [k] })); },
    onError: (e) => toast.error(e.message),
  });
  const check = useMutation({
    mutationFn: (paymentId: string) => call(api["payment-links"][":id"].payments[":paymentId"].check.$post({ param: { id, paymentId } })),
    onSuccess: (r) => { toast.success(r.payment.status === "PAID" ? "Paid through EcoCash" : r.payment.status === "PENDING" ? "Still waiting for the payer" : "Not paid"); ["link", "links", "stats", "invoice", "invoices", "customer"].forEach((k) => qc.invalidateQueries({ queryKey: [k] })); },
    onError: (e) => toast.error(e.message),
  });

  const back = { href: "/payment-links" as const, label: "Payment links" };
  if (error) return <Page><PageHeader eyebrow="Payment link" title="Payment link" back={back} /><Card><ErrorState error={error} retry={refetch} /></Card></Page>;
  if (isPending) return <Page><Card><Loading rows={6} /></Card></Page>;
  const l = data.link;
  const expired = l.status === "ACTIVE" && !!l.expiresAt && new Date(l.expiresAt) < new Date();
  const message = `Hi${l.customer ? ` ${l.customer.name.split(" ")[0]}` : ""}, here's your payment link from CVT for ${money(l.amount, l.currency)}: ${l.url}`;
  const wa = l.customer?.phone ? waLink(l.customer.phone, message) : (`https://wa.me/?text=${encodeURIComponent(message)}` as const);

  return (
    <Page>
      <PageHeader eyebrow={`Payment link · ${l.code}`} title={l.title} back={back}>
        {l.status === "ACTIVE" && <ConfirmButton label="Cancel link" title="Cancel this link?" body="The pay page will say the link was cancelled. You can reopen it later." confirm="Cancel link" onConfirm={() => setStatus.mutateAsync("CANCELLED")} busy={setStatus.isPending} />}
        {l.status !== "ACTIVE" && <Button variant="secondary" onClick={() => setStatus.mutate("ACTIVE")} disabled={setStatus.isPending}>Reopen</Button>}
        {l.status === "ACTIVE" && <Button variant="neon" dot onClick={() => setStatus.mutate("PAID")} disabled={setStatus.isPending}>Mark paid</Button>}
      </PageHeader>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]" style={{ alignItems: "start" }}>
        <NeonPanel radius={28} scrim="linear-gradient(to bottom, rgba(26,43,255,.95) 0%, rgba(26,43,255,.82) 100%)">
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="px-7 py-9 sm:px-10 sm:py-11" style={{ display: "flex", flexDirection: "column", gap: 22 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}><Eyebrow color="#FFF">Share this link</Eyebrow><StatusBadge status={expired ? "EXPIRED" : l.status} /></div>
            <span style={{ font: "800 clamp(40px, 6vw, 60px)/0.95 var(--font-sora), sans-serif", letterSpacing: "-0.05em" }}>{money(l.amount, l.currency)}</span>
            <CopyLink url={l.url} />
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
              {wa && <Button variant="onBlue" dot href={wa}>Send on WhatsApp</Button>}
              <Button variant="ring" href={l.url}><ExternalLink size={15} /> Open pay page</Button>
            </div>
            {l.status === "ACTIVE" && !expired && (
              <span style={{ font: "500 13.5px/1.5 var(--font-sora), sans-serif", opacity: 0.9 }}>
                {l.ecocash ? "Clients can pay this with EcoCash on the pay page. It's marked paid by itself once Paynow confirms." : l.currency === "USD" || l.currency === "ZWG" ? "EcoCash isn't switched on yet: the pay page shows your written instructions only." : `EcoCash isn't offered for ${l.currency} links: the pay page shows your written instructions only.`}
              </span>
            )}
          </motion.div>
        </NeonPanel>
        <Card title="Details" delay={0.1}>
          <Facts items={[
            { label: "Customer", value: l.customer && <Link href={`/customers/${l.customer.id}`} style={{ color: c.blue }}>{l.customer.name}</Link> },
            { label: "Invoice", value: l.invoice && <Link href={`/invoices/${l.invoice.id}`} style={{ color: c.blue }}>{l.invoice.number}</Link> },
            { label: "Created", value: date(l.createdAt) },
            { label: l.paidAt ? "Paid" : "Expires", value: l.paidAt ? date(l.paidAt) : l.expiresAt ? date(l.expiresAt) : "Never" },
            { label: "Description", value: l.description },
            { label: "Payment instructions", value: l.instructions },
          ]} />
        </Card>
      </div>
      <Card title="EcoCash payments" pad={false} delay={0.15}>
        {l.payments.length === 0 ? (
          <Empty title="No EcoCash payments yet" body={l.ecocash ? "When a client pays with EcoCash on the pay page, it shows here." : "EcoCash shows on the pay page once Paynow is set up on the server."} />
        ) : (
          <div style={{ display: "flex", flexDirection: "column" }}>
            {l.payments.map((p) => (
              <div key={p.id} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "10px 18px", padding: "16px 22px", borderBottom: `1px solid ${c.mist}` }}>
                <div style={{ display: "flex", flexDirection: "column", gap: 5, flex: "1 1 220px", minWidth: 0 }}>
                  <span style={{ font: "600 14px/1.3 var(--font-sora), sans-serif" }}>{p.phone} · {money(p.amount, p.currency)}</span>
                  <span style={{ font: "400 13px/1.4 var(--font-sora), sans-serif", color: c.steel, overflowWrap: "anywhere" }}>
                    {[p.reference, p.paynowReference && `Paynow ${p.paynowReference}`, date(p.paidAt ?? p.createdAt), p.failureReason].filter(Boolean).join(" · ")}
                  </span>
                </div>
                <StatusBadge status={p.status} />
                {p.status !== "PAID" && <Button variant="secondary" size="sm" onClick={() => check.mutate(p.id)} disabled={check.isPending}><RefreshCw size={13} /> Check with Paynow</Button>}
              </div>
            ))}
          </div>
        )}
      </Card>
    </Page>
  );
}
