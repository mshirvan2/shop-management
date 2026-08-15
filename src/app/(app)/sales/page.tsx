import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { listSales } from "@/actions/sales";
import { PageHeader } from "@/components/shared/page-header";
import { SearchInput } from "@/components/shared/search-input";
import { FilterSelect } from "@/components/shared/filter-select";
import { DateFilter } from "@/components/shared/date-filter";
import { Button } from "@/components/ui/button";
import { SalesClient } from "./sales-client";
import type { ListParams } from "@/types";

export const metadata: Metadata = { title: "Sales" };
export const dynamic = "force-dynamic";

export default async function SalesPage({
  searchParams,
}: {
  searchParams: Promise<ListParams>;
}) {
  const params = await searchParams;
  const data = await listSales(params);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Sales"
        description="Create invoices, track profit and receivables."
        breadcrumbs={[{ label: "Operations" }, { label: "Sales" }]}
        actions={
          <Button asChild>
            <Link href="/sales/new">
              <Plus className="h-4 w-4" /> New Sale
            </Link>
          </Button>
        }
      />
      <div className="flex flex-wrap items-center gap-2">
        <SearchInput placeholder="Search invoice no…" />
        <FilterSelect
          param="paymentStatus"
          placeholder="All Status"
          options={[
            { value: "paid", label: "Paid" },
            { value: "partial", label: "Partial" },
            { value: "unpaid", label: "Unpaid" },
          ]}
        />
        <DateFilter />
      </div>
      <SalesClient data={data} />
    </div>
  );
}
