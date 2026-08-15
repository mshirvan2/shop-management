import type { Metadata } from "next";
import { getAllProducts } from "@/actions/products";
import { getAllSuppliers } from "@/actions/suppliers";
import { PageHeader } from "@/components/shared/page-header";
import { PurchaseForm } from "./purchase-form";

export const metadata: Metadata = { title: "New Purchase" };
export const dynamic = "force-dynamic";

export default async function NewPurchasePage() {
  const [products, suppliers] = await Promise.all([getAllProducts(), getAllSuppliers()]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="New Purchase"
        description="Record a purchase — stock increases automatically."
        breadcrumbs={[{ label: "Purchases", href: "/purchases" }, { label: "New" }]}
      />
      <PurchaseForm products={products} suppliers={suppliers} />
    </div>
  );
}
