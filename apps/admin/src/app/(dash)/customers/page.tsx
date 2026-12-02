"use client";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@Christus-Veritas-Technologies/brand/components/Button";
import { date } from "@Christus-Veritas-Technologies/brand/format";

import { Card, DataList, Empty, ErrorState, Loading, Page, PageHeader, SearchBox, Toolbar } from "@/components/kit";
import { api, call } from "@/lib/api";
import { useSearch } from "@/lib/hooks";

export default function Customers() {
  const [text, setText] = useState("");
  const q = useSearch(text);
  const { data, error, refetch, isPending } = useQuery({ queryKey: ["customers", q], queryFn: () => call(api.customers.$get({ query: { q: q || undefined } })) });
  return (
    <Page>
      <PageHeader eyebrow="Customers" title="The people" accent="we build for.">
        <Button variant="neon" dot href="/customers/new">New customer</Button>
      </PageHeader>
      <Card pad={false}>
        <Toolbar>
          <SearchBox value={text} onChange={setText} placeholder="Search name, business, phone" />
          {data && <span style={{ font: "500 13px/1 var(--font-sora), sans-serif", color: "#4A4A4A" }}>{data.customers.length} customer{data.customers.length === 1 ? "" : "s"}</span>}
        </Toolbar>
        {error ? <ErrorState error={error} retry={refetch} /> : isPending ? <Loading /> : (
          <DataList rows={data.customers} href={(r) => `/customers/${r.id}`}
            columns={[
              { header: "Name", cell: (r) => r.name },
              { header: "Business", cell: (r) => r.company ?? "—" },
              { header: "Phone", cell: (r) => r.phone ?? "—" },
              { header: "Email", cell: (r) => r.email ?? "—", hideBelow: "xl" },
              { header: "Invoices", cell: (r) => r._count.invoices, hideBelow: "lg", align: "right" },
              { header: "Added", cell: (r) => date(r.createdAt), align: "right" },
            ]}
            mobile={(r) => ({ title: r.name, sub: [r.company, r.phone].filter(Boolean).join(" · ") || "No contact details", value: `${r._count.invoices} inv.` })}
            empty={<Empty title={q ? "No matching customers" : "No customers yet"} body={q ? "Try a different search." : "Add one by hand, or turn a project request into a customer."} action={!q && <Button variant="neon" size="sm" dot href="/customers/new">New customer</Button>} />} />
        )}
      </Card>
    </Page>
  );
}
