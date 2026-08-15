import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getSale } from "@/actions/sales";
import { getAccountSettings } from "@/actions/settings";
import { InvoiceView } from "@/components/shared/invoice-view";

export const metadata: Metadata = { title: "Sales Invoice" };
export const dynamic = "force-dynamic";

export default async function SaleInvoicePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [sale, account] = await Promise.all([getSale(id), getAccountSettings()]);
  if (!sale || !account) notFound();

  return (
    <InvoiceView
      kind="sale"
      shop={{ shopName: account.shopName, address: account.address, phone: account.phone }}
      invoiceNo={sale.invoiceNo}
      date={sale.saleDate}
      partyLabel="Bill To"
      party={{
        name: sale.customer?.name ?? "Walk-in Customer",
        phone: sale.customer?.phone,
        address: sale.customer?.address,
      }}
      lines={(sale.items ?? []).map((it: any) => ({
        name: it.product?.name ?? "Product",
        qty: it.qty,
        unit: it.product?.unit,
        price: it.sellingPrice,
        total: it.total,
      }))}
      subtotal={sale.subtotal}
      discount={sale.discount}
      extraCharges={sale.extraCharges}
      total={sale.total}
      paid={sale.receivedAmount}
      remaining={sale.remainingAmount}
      profit={sale.profit}
      notes={sale.notes}
      backHref="/sales"
    />
  );
}
