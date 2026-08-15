import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPurchase } from "@/actions/purchases";
import { getAccountSettings } from "@/actions/settings";
import { InvoiceView } from "@/components/shared/invoice-view";

export const metadata: Metadata = { title: "Purchase Invoice" };
export const dynamic = "force-dynamic";

export default async function PurchaseInvoicePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [purchase, account] = await Promise.all([getPurchase(id), getAccountSettings()]);
  if (!purchase || !account) notFound();

  return (
    <InvoiceView
      kind="purchase"
      shop={{ shopName: account.shopName, address: account.address, phone: account.phone }}
      invoiceNo={purchase.invoiceNo}
      date={purchase.purchaseDate}
      partyLabel="Supplier"
      party={{
        name: purchase.supplier?.name ?? "Supplier",
        phone: purchase.supplier?.phone,
        address: purchase.supplier?.address,
      }}
      lines={(purchase.items ?? []).map((it: any) => ({
        name: it.product?.name ?? "Product",
        qty: it.qty,
        unit: it.product?.unit,
        price: it.purchasePrice,
        total: it.total,
      }))}
      subtotal={purchase.subtotal}
      discount={purchase.discount}
      extraCharges={purchase.extraCharges}
      total={purchase.total}
      paid={purchase.paidAmount}
      remaining={purchase.remainingAmount}
      notes={purchase.notes}
      backHref="/purchases"
    />
  );
}
