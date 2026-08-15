import type { Metadata } from "next";
import { listProducts } from "@/actions/products";
import { getAllCategories } from "@/actions/categories";
import { getAllSuppliers } from "@/actions/suppliers";
import { PageHeader } from "@/components/shared/page-header";
import { SearchInput } from "@/components/shared/search-input";
import { FilterSelect } from "@/components/shared/filter-select";
import { ProductsClient } from "./products-client";
import type { ListParams } from "@/types";

export const metadata: Metadata = { title: "Products" };
export const dynamic = "force-dynamic";

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<ListParams>;
}) {
  const params = await searchParams;
  const [data, categories, suppliers] = await Promise.all([
    listProducts(params),
    getAllCategories(),
    getAllSuppliers(),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Products"
        description="Manage inventory, pricing, and stock levels."
        breadcrumbs={[{ label: "Catalog" }, { label: "Products" }]}
      />
      <div className="flex flex-wrap items-center gap-2">
        <SearchInput placeholder="Search by name, SKU, barcode…" />
        <FilterSelect
          param="categoryId"
          placeholder="All Categories"
          options={categories.map((c) => ({ value: c._id, label: c.name }))}
        />
        <FilterSelect
          param="stockStatus"
          placeholder="All Stock"
          options={[
            { value: "low", label: "Low Stock" },
            { value: "out", label: "Out of Stock" },
          ]}
          width="w-[150px]"
        />
      </div>
      <ProductsClient data={data} categories={categories} suppliers={suppliers} />
    </div>
  );
}
