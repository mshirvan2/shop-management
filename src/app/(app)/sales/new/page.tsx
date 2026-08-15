import type { Metadata } from "next";
import { getAllProducts } from "@/actions/products";
import { getAllCustomers } from "@/actions/customers";
import { PageHeader } from "@/components/shared/page-header";
import { SaleForm } from "./sale-form";

export const metadata: Metadata = { title: "New Sale" };
export const dynamic = "force-dynamic";

export default async function NewSalePage() {
  const [products, customers] = await Promise.all([getAllProducts(), getAllCustomers()]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="New Sale"
        description="Build a sales invoice — stock and profit update automatically."
        breadcrumbs={[{ label: "Sales", href: "/sales" }, { label: "New" }]}
      />
      <SaleForm products={products} customers={customers} />
    </div>
  );
}
