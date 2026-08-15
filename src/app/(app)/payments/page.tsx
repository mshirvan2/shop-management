import type { Metadata } from "next";
import { listPayments } from "@/actions/payments";
import { getAllCustomers } from "@/actions/customers";
import { getAllSuppliers } from "@/actions/suppliers";
import { PageHeader } from "@/components/shared/page-header";
import { SearchInput } from "@/components/shared/search-input";
import { FilterSelect } from "@/components/shared/filter-select";
import { DateFilter } from "@/components/shared/date-filter";
import { PaymentsClient } from "./payments-client";
import type { ListParams } from "@/types";

export const metadata: Metadata = { title: "Payments" };
export const dynamic = "force-dynamic";

export default async function PaymentsPage({
  searchParams,
}: {
  searchParams: Promise<ListParams>;
}) {
  const params = await searchParams;
  const [data, customers, suppliers] = await Promise.all([
    listPayments(params),
    getAllCustomers(),
    getAllSuppliers(),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Payments"
        description="Customer receipts and supplier payments in one ledger."
        breadcrumbs={[{ label: "Operations" }, { label: "Payments" }]}
      />
      <div className="flex flex-wrap items-center gap-2">
        <SearchInput placeholder="Search by reference…" />
        <FilterSelect
          param="partyType"
          placeholder="All Parties"
          options={[
            { value: "customer", label: "Customers" },
            { value: "supplier", label: "Suppliers" },
          ]}
        />
        <DateFilter />
      </div>
      <PaymentsClient data={data} customers={customers} suppliers={suppliers} />
    </div>
  );
}
