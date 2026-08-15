"use server";

import { connectDB } from "@/lib/mongoose";
import { requireShopId } from "@/lib/session";
import { Product, Customer, Supplier, Sale, Purchase } from "@/models";
import { escapeRegex } from "@/services/query";
import { serialize } from "@/lib/action-utils";

export interface SearchHit {
  id: string;
  label: string;
  sublabel: string;
  group: "Products" | "Customers" | "Suppliers" | "Sales" | "Purchases";
  href: string;
}

export async function globalSearch(term: string): Promise<SearchHit[]> {
  const shopId = await requireShopId();
  if (!term || term.trim().length < 1) return [];
  await connectDB();

  const rx = new RegExp(escapeRegex(term.trim()), "i");
  const [products, customers, suppliers, sales, purchases] = await Promise.all([
    Product.find({ shopId, $or: [{ name: rx }, { sku: rx }, { barcode: rx }] })
      .select("name sku stock")
      .limit(5)
      .lean(),
    Customer.find({ shopId, $or: [{ name: rx }, { phone: rx }] })
      .select("name phone")
      .limit(5)
      .lean(),
    Supplier.find({ shopId, $or: [{ name: rx }, { company: rx }, { phone: rx }] })
      .select("name company")
      .limit(5)
      .lean(),
    Sale.find({ shopId, invoiceNo: rx }).select("invoiceNo total").limit(5).lean(),
    Purchase.find({ shopId, invoiceNo: rx }).select("invoiceNo total").limit(5).lean(),
  ]);

  const hits: SearchHit[] = [
    ...products.map((p) => ({
      id: p._id.toString(),
      label: p.name,
      sublabel: `SKU ${p.sku || "—"} · Stock ${p.stock}`,
      group: "Products" as const,
      href: `/products/${p._id.toString()}`,
    })),
    ...customers.map((c) => ({
      id: c._id.toString(),
      label: c.name,
      sublabel: c.phone || "Customer",
      group: "Customers" as const,
      href: `/customers/${c._id.toString()}`,
    })),
    ...suppliers.map((s) => ({
      id: s._id.toString(),
      label: s.name,
      sublabel: s.company || "Supplier",
      group: "Suppliers" as const,
      href: `/suppliers/${s._id.toString()}`,
    })),
    ...sales.map((s) => ({
      id: s._id.toString(),
      label: s.invoiceNo,
      sublabel: "Sale Invoice",
      group: "Sales" as const,
      href: `/sales/${s._id.toString()}`,
    })),
    ...purchases.map((p) => ({
      id: p._id.toString(),
      label: p.invoiceNo,
      sublabel: "Purchase Invoice",
      group: "Purchases" as const,
      href: `/purchases/${p._id.toString()}`,
    })),
  ];

  return serialize(hits);
}
