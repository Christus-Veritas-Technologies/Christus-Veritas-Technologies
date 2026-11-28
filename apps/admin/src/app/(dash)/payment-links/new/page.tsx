"use client";
import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { PaymentLinkForm, linkValues } from "@/components/forms/PaymentLinkForm";
import { Card, ErrorState, Loading, Page, PageHeader } from "@/components/kit";
import { api, call } from "@/lib/api";

function NewLink() {
  const router = useRouter();
  const qc = useQueryClient();
  const params = useSearchParams();
  const invoiceId = params.get("invoice");
  const customerId = params.get("customer");
  const draft = useQuery({ queryKey: ["link-draft", invoiceId], enabled: !!invoiceId, queryFn: () => call(api["payment-links"].draft[":invoiceId"].$get({ param: { invoiceId: invoiceId! } })) });

  const create = async (json: Parameters<typeof api["payment-links"]["$post"]>[0]["json"]) => {
    const r = await call(api["payment-links"].$post({ json }));
    await Promise.all(["links", "stats", "invoice", "customer"].map((k) => qc.invalidateQueries({ queryKey: [k] })));
    toast.success("Payment link created");
    router.push(`/payment-links/${r.link.id}`);
  };

  return (
    <Page>
      <PageHeader eyebrow="Payment links" title="New payment link" back={invoiceId ? { href: `/invoices/${invoiceId}` as "/invoices", label: "Invoice" } : { href: "/payment-links", label: "Payment links" }} />
      {invoiceId ? (
        draft.error ? <Card><ErrorState error={draft.error} retry={draft.refetch} /></Card> : draft.isPending ? <Card><Loading rows={5} /></Card> : (
          <PaymentLinkForm initial={linkValues(draft.data.draft)} invoiceNumber={draft.data.draft.title.replace(/^Invoice /, "")} cancelHref={`/invoices/${invoiceId}`} onSubmit={create} />
        )
      ) : (
        <PaymentLinkForm initial={linkValues({ customerId })} cancelHref="/payment-links" onSubmit={create} />
      )}
    </Page>
  );
}

export default function NewLinkPage() {
  return <Suspense><NewLink /></Suspense>;
}
