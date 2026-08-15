import type { Metadata } from "next";
import { listExpenses } from "@/actions/expenses";
import { PageHeader } from "@/components/shared/page-header";
import { SearchInput } from "@/components/shared/search-input";
import { FilterSelect } from "@/components/shared/filter-select";
import { DateFilter } from "@/components/shared/date-filter";
import { ExpensesClient } from "./expenses-client";
import { EXPENSE_CATEGORIES } from "@/lib/constants";
import type { ListParams } from "@/types";

export const metadata: Metadata = { title: "Expenses" };
export const dynamic = "force-dynamic";

export default async function ExpensesPage({
  searchParams,
}: {
  searchParams: Promise<ListParams>;
}) {
  const params = await searchParams;
  const data = await listExpenses(params);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Expenses"
        description="Record and categorize your operating costs."
        breadcrumbs={[{ label: "Operations" }, { label: "Expenses" }]}
      />
      <div className="flex flex-wrap items-center gap-2">
        <SearchInput placeholder="Search expenses…" />
        <FilterSelect
          param="category"
          placeholder="All Categories"
          options={EXPENSE_CATEGORIES.map((c) => ({ value: c, label: c }))}
        />
        <DateFilter />
      </div>
      <ExpensesClient data={data} />
    </div>
  );
}
