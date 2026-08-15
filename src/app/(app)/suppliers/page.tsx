import type { Metadata } from "next";
import { listSuppliers } from "@/actions/suppliers";
import { PageHeader } from "@/components/shared/page-header";
import { SearchInput } from "@/components/shared/search-input";
import { SuppliersClient } from "./suppliers-client";
import type { ListParams } from "@/types";

export const metadata: Metadata = { title: "Suppliers" };
export const dynamic = "force-dynamic";

export default async function SuppliersPage({
  searchParams,
}: {
  searchParams: Promise<ListParams>;
}) {
  const params = await searchParams;
  const data = await listSuppliers(params);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Suppliers"
        description="Manage suppliers, payables, and ledgers."
        breadcrumbs={[{ label: "Contacts" }, { label: "Suppliers" }]}
      />
      <div className="flex flex-wrap items-center gap-2">
        <SearchInput placeholder="Search by name, company, phone…" />
      </div>
      <SuppliersClient data={data} />
    </div>
  );
}
