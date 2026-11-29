"use client";
import { useParams, useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { CustomerForm, customerValues } from "@/components/forms/CustomerForm";
import { Card, ErrorState, Loading, Page, PageHeader } from "@/components/kit";
import { api, call } from "@/lib/api";

export default function EditCustomer() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const qc = useQueryClient();
  const { data, error, refetch, isPending } = useQuery({ queryKey: ["customer", id], queryFn: () => call(api.customers[":id"].$get({ param: { id } })) });
  const back = { href: `/customers/${id}` as "/customers", label: data?.customer.name ?? "Customer" };
  return (
    <Page>
      <PageHeader eyebrow="Edit customer" title={data?.customer.name ?? "Customer"} back={back} />
      {error ? <Card><ErrorState error={error} retry={refetch} /></Card> : isPending ? <Card><Loading rows={6} /></Card> : (
        <CustomerForm initial={customerValues(data.customer)} submitLabel="Save changes" cancelHref={`/customers/${id}`} onSubmit={async (json) => {
          await call(api.customers[":id"].$put({ param: { id }, json }));
          await Promise.all(["customer", "customers"].map((k) => qc.invalidateQueries({ queryKey: [k] })));
          toast.success("Changes saved");
          router.push(`/customers/${id}`);
        }} />
      )}
    </Page>
  );
}
