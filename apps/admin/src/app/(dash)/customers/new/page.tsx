"use client";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { CustomerForm } from "@/components/forms/CustomerForm";
import { Page, PageHeader } from "@/components/kit";
import { api, call } from "@/lib/api";

export default function NewCustomer() {
  const router = useRouter();
  const qc = useQueryClient();
  return (
    <Page>
      <PageHeader eyebrow="Customers" title="New customer" back={{ href: "/customers", label: "Customers" }} />
      <CustomerForm submitLabel="Add customer" cancelHref="/customers" onSubmit={async (json) => {
        const r = await call(api.customers.$post({ json }));
        await qc.invalidateQueries({ queryKey: ["customers"] });
        qc.invalidateQueries({ queryKey: ["stats"] });
        toast.success("Customer added");
        router.push(`/customers/${r.customer.id}`);
      }} />
    </Page>
  );
}
