"use client";
import { useParams, useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@Christus-Veritas-Technologies/brand/components/Button";
import { date } from "@Christus-Veritas-Technologies/brand/format";

import { Card, ConfirmButton, ErrorState, Facts, Loading, Page, PageHeader, StatusBadge } from "@/components/kit";
import { api, call } from "@/lib/api";
import { waLink } from "@/lib/whatsapp";

export default function Enquiry() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const qc = useQueryClient();
  const { data, error, refetch, isPending } = useQuery({ queryKey: ["enquiry", id], queryFn: () => call(api.enquiries[":id"].$get({ param: { id } })) });
  const invalidate = () => Promise.all(["enquiry", "enquiries", "stats"].map((k) => qc.invalidateQueries({ queryKey: [k] })));

  const toggle = useMutation({
    mutationFn: (handled: boolean) => call(api.enquiries[":id"].$patch({ param: { id }, json: { handled } })),
    onSuccess: (r) => { toast.success(r.enquiry.handledAt ? "Marked handled" : "Reopened"); invalidate(); },
    onError: (e) => toast.error(e.message),
  });
  const remove = useMutation({
    mutationFn: () => call(api.enquiries[":id"].$delete({ param: { id } })),
    onSuccess: async () => { await invalidate(); toast.success("Enquiry deleted"); router.push("/leads?tab=enquiries"); },
    onError: (e) => toast.error(e.message),
  });

  const back = { href: "/leads?tab=enquiries" as "/leads", label: "Enquiries" };
  if (error) return <Page><PageHeader eyebrow="Enquiry" title="Enquiry" back={back} /><Card><ErrorState error={error} retry={refetch} /></Card></Page>;
  if (isPending) return <Page><Card><Loading rows={6} /></Card></Page>;
  const e = data.enquiry;
  const wa = waLink(e.phone, `Hi ${e.name.split(" ")[0]}, this is CVT. Thanks for asking about a ${e.interest.toLowerCase()}.`);

  return (
    <Page>
      <PageHeader eyebrow={`Enquiry · ${date(e.createdAt)}`} title={e.name} back={back}>
        <ConfirmButton label="Delete" title="Delete this enquiry?" body="It will be removed for good." confirm="Delete" onConfirm={() => remove.mutateAsync()} busy={remove.isPending} />
        {wa && <Button variant="secondary" href={wa}>WhatsApp</Button>}
        <Button variant={e.handledAt ? "secondary" : "neon"} dot={!e.handledAt} onClick={() => toggle.mutate(!e.handledAt)} disabled={toggle.isPending}>{e.handledAt ? "Reopen" : "Mark handled"}</Button>
      </PageHeader>
      <Card title="Message" action={<StatusBadge status={e.handledAt ? "HANDLED" : "OPEN"} />}>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <Facts items={[{ label: "Interested in", value: e.interest }, { label: "Phone", value: e.phone }, { label: "Received", value: date(e.createdAt) }, { label: "Handled", value: e.handledAt ? date(e.handledAt) : null }]} />
          <Facts items={[{ label: "What they said", value: e.message }]} />
        </div>
      </Card>
    </Page>
  );
}
