"use client";
import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { InvoiceForm, invoiceValues } from "@/components/forms/InvoiceForm";
import { Page, PageHeader } from "@/components/kit";
import { api, call } from "@/lib/api";

function NewInvoice() {
  const router = useRouter();
  const qc = useQueryClient();
  const customer = useSearchParams().get("customer") ?? "";
  return (
    <Page>
      <PageHeader eyebrow="Invoices" title="New invoice" back={{ href: "/invoices", label: "Invoices" }} />
      <InvoiceForm initial={invoiceValues(undefined, customer)} submitLabel="Save draft" cancelHref="/invoices" onSubmit={async (json) => {
        const r = await call(api.invoices.$post({ json }));
        await Promise.all(["invoices", "stats", "customer"].map((k) => qc.invalidateQueries({ queryKey: [k] })));
        toast.success(`Invoice ${r.invoice.number} saved as a draft`);
        router.push(`/invoices/${r.invoice.id}`);
      }} />
    </Page>
  );
}

export default function NewInvoicePage() {
  return <Suspense><NewInvoice /></Suspense>;
}
