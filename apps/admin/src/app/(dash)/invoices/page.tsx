"use client";
import { Suspense, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@Christus-Veritas-Technologies/brand/components/Button";
import { money, date } from "@Christus-Veritas-Technologies/brand/format";
import { c } from "@Christus-Veritas-Technologies/brand/tokens";

import { Card, DataList, Empty, ErrorState, Filters, Loading, Page, PageHeader, SearchBox, StatusBadge, Toolbar } from "@/components/kit";
import { api, call } from "@/lib/api";
import { useParam, useSearch } from "@/lib/hooks";

const overdue = (i: { status: string; dueDate: string | null }) => i.status === "SENT" && !!i.dueDate && new Date(i.dueDate) < new Date();

function Invoices() {
  const [status, setStatus] = useParam("status", "");
  const [text, setText] = useState("");
  const q = useSearch(text);
  const { data, error, refetch, isPending } = useQuery({ queryKey: ["invoices", q, status], queryFn: () => call(api.invoices.$get({ query: { q: q || undefined, status: status || undefined } })) });
  return (
    <Page>
      <PageHeader eyebrow="Invoices" title="Bill it," accent="get paid.">
        <Button variant="neon" dot href="/invoices/new">New invoice</Button>
      </PageHeader>
      <Card pad={false}>
        <Toolbar>
          <Filters value={status} onChange={setStatus} options={[{ value: "", label: "All" }, { value: "DRAFT", label: "Drafts" }, { value: "SENT", label: "Sent" }, { value: "PAID", label: "Paid" }, { value: "VOID", label: "Void" }]} />
          <SearchBox value={text} onChange={setText} placeholder="Search number or customer" />
        </Toolbar>
        {error ? <ErrorState error={error} retry={refetch} /> : isPending ? <Loading /> : (
          <DataList rows={data.invoices} href={(r) => `/invoices/${r.id}`}
            columns={[
              { header: "Number", cell: (r) => r.number },
              { header: "Customer", cell: (r) => r.customer.name },
              { header: "Issued", cell: (r) => date(r.issueDate), hideBelow: "lg" },
              { header: "Due", cell: (r) => <span style={{ color: overdue(r) ? c.error : undefined, fontWeight: overdue(r) ? 600 : undefined }}>{date(r.dueDate)}</span> },
              { header: "Total", cell: (r) => <b style={{ color: c.ink }}>{money(r.total, r.currency)}</b>, align: "right" },
              { header: "Status", cell: (r) => <StatusBadge status={r.status} />, align: "right" },
            ]}
            mobile={(r) => ({ title: `${r.number} · ${r.customer.name}`, sub: overdue(r) ? `Overdue since ${date(r.dueDate)}` : `Due ${date(r.dueDate)}`, value: money(r.total, r.currency), badge: <StatusBadge status={r.status} /> })}
            empty={<Empty title={q || status ? "No matching invoices" : "No invoices yet"} body={q || status ? "Try another filter." : "Create one and share it with a payment link."} action={!q && !status && <Button variant="neon" size="sm" dot href="/invoices/new">New invoice</Button>} />} />
        )}
      </Card>
    </Page>
  );
}

export default function InvoicesPage() {
  return <Suspense><Invoices /></Suspense>;
}
