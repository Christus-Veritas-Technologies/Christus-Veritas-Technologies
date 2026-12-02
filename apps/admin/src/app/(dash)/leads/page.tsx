"use client";
import { Suspense, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Tabs } from "@Christus-Veritas-Technologies/brand/components/Tabs";
import { date, ago } from "@Christus-Veritas-Technologies/brand/format";

import { Card, DataList, Empty, ErrorState, Filters, Loading, Page, PageHeader, SearchBox, StatusBadge, Toolbar } from "@/components/kit";
import { api, call } from "@/lib/api";
import { useParam, useSearch } from "@/lib/hooks";

type Tab = "applications" | "enquiries";

function Applications({ q }: { q: string }) {
  const [status, setStatus] = useParam("status", "");
  const query = useQuery({ queryKey: ["claims", q, status], queryFn: () => call(api.claims.$get({ query: { q: q || undefined, status: status || undefined } })) });
  return (
    <>
      <Toolbar>
        <Filters value={status} onChange={setStatus} options={[{ value: "", label: "All" }, { value: "NEW", label: "New" }, { value: "REVIEWING", label: "Reviewing" }, { value: "ACCEPTED", label: "Accepted" }, { value: "DECLINED", label: "Declined" }]} />
      </Toolbar>
      {query.error ? <ErrorState error={query.error} retry={query.refetch} /> : query.isPending ? <Loading /> : (
        <DataList rows={query.data.claims} href={(r) => `/leads/applications/${r.id}`}
          columns={[
            { header: "Name", cell: (r) => r.name },
            { header: "Business", cell: (r) => r.business ?? "—" },
            { header: "Phone", cell: (r) => r.phone, hideBelow: "xl" },
            { header: "Wants", cell: (r) => r.projectType ?? "—", hideBelow: "lg" },
            { header: "Budget", cell: (r) => r.budget ?? "—", hideBelow: "xl" },
            { header: "Received", cell: (r) => date(r.createdAt) },
            { header: "Status", cell: (r) => <StatusBadge status={r.status} />, align: "right" },
          ]}
          mobile={(r) => ({ title: r.name, sub: `${r.projectType ?? r.business ?? r.phone} · ${ago(r.createdAt)}`, badge: <StatusBadge status={r.status} /> })}
          empty={<Empty title={q || status ? "No matching requests" : "No project requests yet"} body="Requests from the Start a project page appear here." />} />
      )}
    </>
  );
}

function Enquiries({ q }: { q: string }) {
  const [status, setStatus] = useParam("state", "");
  const query = useQuery({ queryKey: ["enquiries", q, status], queryFn: () => call(api.enquiries.$get({ query: { q: q || undefined, status: status || undefined } })) });
  return (
    <>
      <Toolbar>
        <Filters value={status} onChange={setStatus} options={[{ value: "", label: "All" }, { value: "open", label: "Open" }, { value: "handled", label: "Handled" }]} />
      </Toolbar>
      {query.error ? <ErrorState error={query.error} retry={query.refetch} /> : query.isPending ? <Loading /> : (
        <DataList rows={query.data.enquiries} href={(r) => `/leads/enquiries/${r.id}`}
          columns={[
            { header: "Name", cell: (r) => r.name },
            { header: "Interested in", cell: (r) => r.interest },
            { header: "Phone", cell: (r) => r.phone, hideBelow: "lg" },
            { header: "Message", cell: (r) => <span style={{ display: "block", maxWidth: 280, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{r.message ?? "—"}</span>, hideBelow: "xl" },
            { header: "Received", cell: (r) => date(r.createdAt) },
            { header: "Status", cell: (r) => <StatusBadge status={r.handledAt ? "HANDLED" : "OPEN"} />, align: "right" },
          ]}
          mobile={(r) => ({ title: r.name, sub: `${r.interest} · ${ago(r.createdAt)}`, badge: <StatusBadge status={r.handledAt ? "HANDLED" : "OPEN"} /> })}
          empty={<Empty title={q || status ? "No matching enquiries" : "No enquiries yet"} body="Messages from the services page drawer appear here." />} />
      )}
    </>
  );
}

function Leads() {
  const [tab, setTab] = useParam("tab", "applications");
  const [text, setText] = useState("");
  const q = useSearch(text);
  const stats = useQuery({ queryKey: ["stats"], queryFn: () => call(api.stats.$get()) });
  return (
    <Page>
      <PageHeader eyebrow="Leads" title="Who wants to" accent="work with us." />
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
        <Tabs<Tab> id="leads" value={tab as Tab} onChange={(t) => setTab(t)} tabs={[{ key: "applications", label: "Project requests", count: stats.data?.counts.newClaims || undefined }, { key: "enquiries", label: "Enquiries", count: stats.data?.counts.openEnquiries || undefined }]} />
        <SearchBox value={text} onChange={setText} placeholder="Search name, phone, business" />
      </div>
      <Card pad={false} key={tab}>{tab === "enquiries" ? <Enquiries q={q} /> : <Applications q={q} />}</Card>
    </Page>
  );
}

export default function LeadsPage() {
  return <Suspense><Leads /></Suspense>;
}
