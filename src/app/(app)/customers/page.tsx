import type { Metadata } from "next";
import { listCustomers } from "@/actions/customers";
import { PageHeader } from "@/components/shared/page-header";
import { SearchInput } from "@/components/shared/search-input";
import { CustomersClient } from "./customers-client";
import type { ListParams } from "@/types";

export const metadata: Metadata = { title: "Customers" };
export const dynamic = "force-dynamic";

export default async function CustomersPage({
  searchParams,
}: {
  searchParams: Promise<ListParams>;
}) {
  const params = await searchParams;
  const data = await listCustomers(params);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Customers"
        description="Manage customers, balances, and ledgers."
        breadcrumbs={[{ label: "Contacts" }, { label: "Customers" }]}
      />
      <div className="flex flex-wrap items-center gap-2">
        <SearchInput placeholder="Search by name, phone, email…" />
      </div>
      <CustomersClient data={data} />
    </div>
  );
}
