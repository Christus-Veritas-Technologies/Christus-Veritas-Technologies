"use client";
import { useParams, useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@Christus-Veritas-Technologies/brand/components/Button";
import { Chips } from "@Christus-Veritas-Technologies/brand/components/Fields";
import { date } from "@Christus-Veritas-Technologies/brand/format";
import { claimStatuses } from "@Christus-Veritas-Technologies/validators/admin";

import { Card, ErrorState, Facts, Loading, Page, PageHeader, StatusBadge } from "@/components/kit";
import { api, call } from "@/lib/api";
import { waLink } from "@/lib/whatsapp";

const labels: Record<(typeof claimStatuses)[number], string> = { NEW: "New", REVIEWING: "Reviewing", ACCEPTED: "Accepted", DECLINED: "Declined" };

export default function Application() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const qc = useQueryClient();
  const { data, error, refetch, isPending } = useQuery({ queryKey: ["claim", id], queryFn: () => call(api.claims[":id"].$get({ param: { id } })) });
  const invalidate = () => Promise.all(["claim", "claims", "stats", "customers"].map((k) => qc.invalidateQueries({ queryKey: [k] })));

  const setStatus = useMutation({
    mutationFn: (status: (typeof claimStatuses)[number]) => call(api.claims[":id"].$patch({ param: { id }, json: { status } })),
    onSuccess: (r) => { toast.success(`Marked ${labels[r.claim.status].toLowerCase()}`); invalidate(); },
    onError: (e) => toast.error(e.message),
  });
  const convert = useMutation({
    mutationFn: () => call(api.claims[":id"].customer.$post({ param: { id } })),
    onSuccess: async (r) => { await invalidate(); toast.success("Customer created"); router.push(`/customers/${r.customerId}`); },
    onError: (e) => toast.error(e.message),
  });

  if (error) return <Page><PageHeader eyebrow="Project request" title="Project request" back={{ href: "/leads", label: "Leads" }} /><Card><ErrorState error={error} retry={refetch} /></Card></Page>;
  if (isPending) return <Page><Card><Loading rows={8} /></Card></Page>;
  const a = data.claim;
  const wa = waLink(a.phone, `Hi ${a.name.split(" ")[0]}, this is CVT about the project you sent us.`);

  return (
    <Page>
      <PageHeader eyebrow={`Project request · ${date(a.createdAt)}`} title={a.name} back={{ href: "/leads", label: "Leads" }}>
        {wa && <Button variant="secondary" href={wa}>WhatsApp</Button>}
        {a.customer ? <Button variant="primary" href={`/customers/${a.customer.id}`}>View customer</Button>
          : <Button variant="neon" dot onClick={() => convert.mutate()} disabled={convert.isPending}>{convert.isPending ? "Creating…" : "Make customer"}</Button>}
      </PageHeader>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_340px]" style={{ alignItems: "start" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 16, minWidth: 0 }}>
          <Card title="About them" delay={0.05}><Facts items={[{ label: "Phone", value: a.phone }, { label: "Email", value: a.email }, { label: "Role", value: a.owner }]} /></Card>
          <Card title="The business" delay={0.1}><Facts items={[{ label: "Business", value: a.business }, { label: "What they do", value: a.description }, { label: "Years running", value: a.yearsRunning }, { label: "Staff", value: a.staffCount }]} /></Card>
          <Card title="The project" delay={0.15}><Facts items={[{ label: "Wants", value: a.projectType }, { label: "What it should do", value: a.idea }, { label: "Matters most", value: a.goal }, { label: "Has a brand", value: a.hasBrand }]} /></Card>
          <Card title="Budget and timing" delay={0.2}><Facts items={[{ label: "Budget", value: a.budget }, { label: "Start", value: a.startWhen }, ...(a.depositReady || a.paymentMethod ? [{ label: "Deposit ready ($100 offer)", value: a.depositReady }, { label: "Pays with ($100 offer)", value: a.paymentMethod }] : [])]} /></Card>
        </div>
        <Card title="Review" delay={0.1} className="lg:sticky lg:top-6" action={<StatusBadge status={a.status} />}>
          <Chips label="Status" options={claimStatuses.map((s) => labels[s])} value={labels[a.status]} onChange={(v) => { const s = claimStatuses.find((k) => labels[k] === v); if (s && s !== a.status) setStatus.mutate(s); }} />
        </Card>
      </div>
    </Page>
  );
}
