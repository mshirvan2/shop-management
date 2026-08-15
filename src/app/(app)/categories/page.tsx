import type { Metadata } from "next";
import { listCategories } from "@/actions/categories";
import { PageHeader } from "@/components/shared/page-header";
import { SearchInput } from "@/components/shared/search-input";
import { CategoriesClient } from "./categories-client";
import type { ListParams } from "@/types";

export const metadata: Metadata = { title: "Categories" };
export const dynamic = "force-dynamic";

export default async function CategoriesPage({
  searchParams,
}: {
  searchParams: Promise<ListParams>;
}) {
  const params = await searchParams;
  const data = await listCategories(params);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Categories"
        description="Group your products for cleaner catalog management."
        breadcrumbs={[{ label: "Catalog" }, { label: "Categories" }]}
      />
      <div className="flex flex-wrap items-center gap-2">
        <SearchInput placeholder="Search categories…" />
      </div>
      <CategoriesClient data={data} />
    </div>
  );
}
