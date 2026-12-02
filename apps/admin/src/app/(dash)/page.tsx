"use client";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@Christus-Veritas-Technologies/brand/components/Button";
import { money, ago } from "@Christus-Veritas-Technologies/brand/format";
import { c } from "@Christus-Veritas-Technologies/brand/tokens";

import { Card, Empty, ErrorState, Loading, Page, PageHeader, Stat, StatusBadge } from "@/components/kit";
import { api, call } from "@/lib/api";

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;
const greeting = () => { const h = new Date().getHours(); return h < 12 ? "Good morning." : h < 17 ? "Good afternoon." : "Good evening."; };

function Feed({ items }: { items: { key: string; href: string; title: string; sub: string; right: React.ReactNode }[] }) {
  return (
    <div style={{ display: "flex", flexDirection: "column" }}>
      {items.map((i, n) => (
        <Link key={i.key} href={i.href as never} style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 0", borderTop: n ? `1px solid ${c.mist}` : "none" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 6, minWidth: 0, flex: 1 }}>
            <span style={{ font: "600 14px/1.3 var(--font-sora), sans-serif", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{i.title}</span>
            <span style={{ font: "400 12.5px/1.3 var(--font-sora), sans-serif", color: c.steel, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{i.sub}</span>
          </div>
          <span style={{ flex: "none" }}>{i.right}</span>
        </Link>
      ))}
    </div>
  );
}

export default function Dashboard() {
  const { data, error, refetch, isPending } = useQuery({ queryKey: ["stats"], queryFn: () => call(api.stats.$get()) });
  return (
    <Page>
      <PageHeader eyebrow="Dashboard" title={greeting()} accent="Here's the studio.">
        <Button variant="secondary" href="/payment-links/new">New payment link</Button>
        <Button variant="neon" dot href="/invoices/new">New invoice</Button>
      </PageHeader>
      {error ? <Card><ErrorState error={error} retry={refetch} /></Card> : isPending ? <Card><Loading rows={6} /></Card> : (<>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          <Stat tone="blue" label="Paid this month" value={money(data.paidThisMonth)} hint="Invoices and payment links" delay={0} />
          <Stat tone="ink" label="Outstanding" value={money(data.outstanding)} hint={plural(data.outstandingCount, "sent invoice")} href="/invoices?status=SENT" delay={0.05} />
          <Stat label="New leads" value={data.counts.newClaims + data.counts.openEnquiries} hint={`${plural(data.counts.newClaims, "project request")} · ${data.counts.openEnquiries} ${data.counts.openEnquiries === 1 ? "enquiry" : "enquiries"}`} href="/leads" delay={0.1} />
          <Stat label="Customers" value={data.counts.customers} hint={plural(data.counts.activeLinks, "active payment link")} href="/customers" delay={0.15} />
        </div>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Card title="Latest project requests" delay={0.2} action={<Button variant="secondary" size="sm" href="/leads">All leads</Button>}>
            {data.recentClaims.length ? <Feed items={data.recentClaims.map((l) => ({ key: l.id, href: `/leads/applications/${l.id}`, title: l.name, sub: `${l.business ?? "No business name"} · ${ago(l.createdAt)}`, right: <StatusBadge status={l.status} /> }))} />
              : <Empty title="No project requests yet" body="Requests from the Start a project page land here." />}
          </Card>
          <Card title="Latest enquiries" delay={0.25} action={<Button variant="secondary" size="sm" href="/leads?tab=enquiries">All enquiries</Button>}>
            {data.recentEnquiries.length ? <Feed items={data.recentEnquiries.map((e) => ({ key: e.id, href: `/leads/enquiries/${e.id}`, title: e.name, sub: `${e.interest} · ${ago(e.createdAt)}`, right: <StatusBadge status={e.handledAt ? "HANDLED" : "OPEN"} /> }))} />
              : <Empty title="No enquiries yet" body="Messages from the services page drawer land here." />}
          </Card>
          <Card title="Recent invoices" delay={0.3} className="lg:col-span-2" action={<Button variant="secondary" size="sm" href="/invoices">All invoices</Button>}>
            {data.recentInvoices.length ? <Feed items={data.recentInvoices.map((i) => ({ key: i.id, href: `/invoices/${i.id}`, title: `${i.number} · ${i.customer.name}`, sub: ago(i.createdAt), right: <span style={{ display: "flex", alignItems: "center", gap: 12 }}><b style={{ font: "700 14px/1 var(--font-sora), sans-serif" }}>{money(i.total, i.currency)}</b><StatusBadge status={i.status} /></span> }))} />
              : <Empty title="No invoices yet" body="Bill your first customer in a minute." action={<Button variant="neon" size="sm" dot href="/invoices/new">New invoice</Button>} />}
          </Card>
        </div>
      </>)}
    </Page>
  );
}
