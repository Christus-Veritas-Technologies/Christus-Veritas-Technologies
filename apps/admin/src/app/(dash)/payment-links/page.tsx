"use client";
import { Suspense, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@Christus-Veritas-Technologies/brand/components/Button";
import { money, date } from "@Christus-Veritas-Technologies/brand/format";

import { Card, DataList, Empty, ErrorState, Filters, Loading, Page, PageHeader, SearchBox, StatusBadge, Toolbar } from "@/components/kit";
import { api, call } from "@/lib/api";
import { useParam, useSearch } from "@/lib/hooks";

function Links() {
  const [status, setStatus] = useParam("status", "");
  const [text, setText] = useState("");
  const q = useSearch(text);
  const { data, error, refetch, isPending } = useQuery({ queryKey: ["links", q, status], queryFn: () => call(api["payment-links"].$get({ query: { q: q || undefined, status: status || undefined } })) });
  return (
    <Page>
      <PageHeader eyebrow="Payment links" title="Share a link," accent="get paid.">
        <Button variant="neon" dot href="/payment-links/new">New payment link</Button>
      </PageHeader>
      <Card pad={false}>
        <Toolbar>
          <Filters value={status} onChange={setStatus} options={[{ value: "", label: "All" }, { value: "ACTIVE", label: "Active" }, { value: "PAID", label: "Paid" }, { value: "CANCELLED", label: "Cancelled" }]} />
          <SearchBox value={text} onChange={setText} placeholder="Search title, code, customer" />
        </Toolbar>
        {error ? <ErrorState error={error} retry={refetch} /> : isPending ? <Loading /> : (
          <DataList rows={data.links} href={(r) => `/payment-links/${r.id}`}
            columns={[
              { header: "Title", cell: (r) => r.title },
              { header: "Code", cell: (r) => <span style={{ fontFamily: "var(--font-mono), monospace", fontSize: 13 }}>{r.code}</span> },
              { header: "Customer", cell: (r) => r.customer?.name ?? "—", hideBelow: "lg" },
              { header: "Invoice", cell: (r) => r.invoice?.number ?? "—", hideBelow: "xl" },
              { header: "Created", cell: (r) => date(r.createdAt), hideBelow: "lg" },
              { header: "Amount", cell: (r) => <b style={{ color: "#0A0A0A" }}>{money(r.amount, r.currency)}</b>, align: "right" },
              { header: "Status", cell: (r) => <StatusBadge status={r.status} />, align: "right" },
            ]}
            mobile={(r) => ({ title: r.title, sub: [r.code, r.customer?.name].filter(Boolean).join(" · "), value: money(r.amount, r.currency), badge: <StatusBadge status={r.status} /> })}
            empty={<Empty title={q || status ? "No matching links" : "No payment links yet"} body={q || status ? "Try another filter." : "Create a link and send it on WhatsApp. Customers see the amount and how to pay."} action={!q && !status && <Button variant="neon" size="sm" dot href="/payment-links/new">New payment link</Button>} />} />
        )}
      </Card>
    </Page>
  );
}

export default function LinksPage() {
  return <Suspense><Links /></Suspense>;
}
