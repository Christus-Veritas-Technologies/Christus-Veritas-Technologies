"use client";
import { useParams, useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { InvoiceForm, invoiceValues } from "@/components/forms/InvoiceForm";
import { Card, Empty, ErrorState, Loading, Page, PageHeader } from "@/components/kit";
import { api, call } from "@/lib/api";

export default function EditInvoice() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const qc = useQueryClient();
  const { data, error, refetch, isPending } = useQuery({ queryKey: ["invoice", id], queryFn: () => call(api.invoices[":id"].$get({ param: { id } })) });
  const inv = data?.invoice;
  const locked = inv && (inv.status === "PAID" || inv.status === "VOID");
  return (
    <Page>
      <PageHeader eyebrow="Edit invoice" title={inv?.number ?? "Invoice"} back={{ href: `/invoices/${id}` as "/invoices", label: inv?.number ?? "Invoice" }} />
      {error ? <Card><ErrorState error={error} retry={refetch} /></Card> : isPending || !inv ? <Card><Loading rows={6} /></Card> : locked ? (
        <Card><Empty title="This invoice is closed" body="Paid and void invoices can't be edited." /></Card>
      ) : (
        <InvoiceForm initial={invoiceValues(inv)} submitLabel="Save changes" cancelHref={`/invoices/${id}`} onSubmit={async (json) => {
          await call(api.invoices[":id"].$put({ param: { id }, json }));
          await Promise.all(["invoice", "invoices", "stats", "customer"].map((k) => qc.invalidateQueries({ queryKey: [k] })));
          toast.success("Invoice updated");
          router.push(`/invoices/${id}`);
        }} />
      )}
    </Page>
  );
}
