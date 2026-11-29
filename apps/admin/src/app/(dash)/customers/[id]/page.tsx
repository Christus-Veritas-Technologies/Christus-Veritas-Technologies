"use client";
import { useParams, useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@Christus-Veritas-Technologies/brand/components/Button";
import { money, date } from "@Christus-Veritas-Technologies/brand/format";
import { c } from "@Christus-Veritas-Technologies/brand/tokens";

import { Card, ConfirmButton, DataList, Empty, ErrorState, Facts, Loading, Page, PageHeader, Stat, StatusBadge } from "@/components/kit";
import { api, call } from "@/lib/api";
import { waLink } from "@/lib/whatsapp";

export default function Customer() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const qc = useQueryClient();
  const { data, error, refetch, isPending } = useQuery({ queryKey: ["customer", id], queryFn: () => call(api.customers[":id"].$get({ param: { id } })) });
  const remove = useMutation({
    mutationFn: () => call(api.customers[":id"].$delete({ param: { id } })),
    onSuccess: async () => { await qc.invalidateQueries({ queryKey: ["customers"] }); qc.invalidateQueries({ queryKey: ["stats"] }); toast.success("Customer deleted"); router.push("/customers"); },
    onError: (e) => toast.error(e.message),
  });

  const back = { href: "/customers" as const, label: "Customers" };
  if (error) return <Page><PageHeader eyebrow="Customer" title="Customer" back={back} /><Card><ErrorState error={error} retry={refetch} /></Card></Page>;
  if (isPending) return <Page><Card><Loading rows={8} /></Card></Page>;
  const cu = data.customer;
  const billed = cu.invoices.filter((i) => i.status !== "VOID" && i.status !== "DRAFT").reduce((s, i) => s + i.total, 0);
  const owed = cu.invoices.filter((i) => i.status === "SENT").reduce((s, i) => s + i.total, 0);
  const wa = waLink(cu.phone, `Hi ${cu.name.split(" ")[0]}, this is CVT.`);

  return (
    <Page>
      <PageHeader eyebrow={cu.company ?? "Customer"} title={cu.name} back={back}>
        {!cu.invoices.length && <ConfirmButton label="Delete" title={`Delete ${cu.name}?`} body="Their payment links stay, but are no longer tied to a customer." confirm="Delete customer" onConfirm={() => remove.mutateAsync()} busy={remove.isPending} />}
        {wa && <Button variant="secondary" href={wa}>WhatsApp</Button>}
        <Button variant="secondary" href={`/customers/${id}/edit`}>Edit</Button>
        <Button variant="neon" dot href={`/invoices/new?customer=${id}`}>New invoice</Button>
      </PageHeader>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
        <Stat tone="blue" label="Billed" value={money(billed)} hint="Sent and paid invoices" />
        <Stat tone="ink" label="Owed" value={money(owed)} hint="Sent, not yet paid" delay={0.05} />
        <Stat label="Invoices" value={cu.invoices.length} hint={`${cu.paymentLinks.length} payment link${cu.paymentLinks.length === 1 ? "" : "s"}`} delay={0.1} />
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]" style={{ alignItems: "start" }}>
        <Card title="Details" delay={0.1}>
          <Facts items={[{ label: "Phone", value: cu.phone }, { label: "Email", value: cu.email && <a href={`mailto:${cu.email}`} style={{ color: c.blue }}>{cu.email}</a> }, { label: "Address", value: cu.address }, { label: "Customer since", value: date(cu.createdAt) }, { label: "Notes", value: cu.notes }]} />
          {cu.claim && <div style={{ marginTop: 20 }}><Button variant="secondary" size="sm" href={`/leads/applications/${cu.claim.id}`}>View original application</Button></div>}
        </Card>
        <div style={{ display: "flex", flexDirection: "column", gap: 16, minWidth: 0 }}>
          <Card title="Invoices" pad={false} delay={0.15}>
            <DataList rows={cu.invoices} href={(r) => `/invoices/${r.id}`}
              columns={[{ header: "Number", cell: (r) => r.number }, { header: "Issued", cell: (r) => date(r.issueDate) }, { header: "Total", cell: (r) => money(r.total, r.currency), align: "right" }, { header: "Status", cell: (r) => <StatusBadge status={r.status} />, align: "right" }]}
              mobile={(r) => ({ title: r.number, sub: date(r.issueDate), value: money(r.total, r.currency), badge: <StatusBadge status={r.status} /> })}
              empty={<Empty title="No invoices yet" action={<Button variant="neon" size="sm" dot href={`/invoices/new?customer=${id}`}>New invoice</Button>} />} />
          </Card>
          <Card title="Payment links" pad={false} delay={0.2}>
            <DataList rows={cu.paymentLinks} href={(r) => `/payment-links/${r.id}`}
              columns={[{ header: "Title", cell: (r) => r.title }, { header: "Created", cell: (r) => date(r.createdAt) }, { header: "Amount", cell: (r) => money(r.amount, r.currency), align: "right" }, { header: "Status", cell: (r) => <StatusBadge status={r.status} />, align: "right" }]}
              mobile={(r) => ({ title: r.title, sub: r.code, value: money(r.amount, r.currency), badge: <StatusBadge status={r.status} /> })}
              empty={<Empty title="No payment links yet" action={<Button variant="secondary" size="sm" href={`/payment-links/new?customer=${id}`}>New payment link</Button>} />} />
          </Card>
        </div>
      </div>
    </Page>
  );
}
