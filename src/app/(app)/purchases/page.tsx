import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { listPurchases } from "@/actions/purchases";
import { PageHeader } from "@/components/shared/page-header";
import { SearchInput } from "@/components/shared/search-input";
import { FilterSelect } from "@/components/shared/filter-select";
import { DateFilter } from "@/components/shared/date-filter";
import { Button } from "@/components/ui/button";
import { PurchasesClient } from "./purchases-client";
import type { ListParams } from "@/types";

export const metadata: Metadata = { title: "Purchases" };
export const dynamic = "force-dynamic";

export default async function PurchasesPage({
  searchParams,
}: {
  searchParams: Promise<ListParams>;
}) {
  const params = await searchParams;
  const data = await listPurchases(params);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Purchases"
        description="Record stock purchases and manage payables."
        breadcrumbs={[{ label: "Operations" }, { label: "Purchases" }]}
        actions={
          <Button asChild>
            <Link href="/purchases/new">
              <Plus className="h-4 w-4" /> New Purchase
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
      <PurchasesClient data={data} />
    </div>
  );
}
