"use server";

import { revalidatePath } from "next/cache";
import { Types } from "mongoose";
import { connectDB } from "@/lib/mongoose";
import { requireShopId } from "@/lib/session";
import { Supplier, Purchase, Payment } from "@/models";
import { supplierSchema } from "@/validators";
import { paginate } from "@/services/query";
import { recalcSupplierBalance } from "@/services/balances";
import { ok, fail, parseOr, serialize, type ActionResult } from "@/lib/action-utils";
import type { Supplier as SupplierType, ListParams, Paginated } from "@/types";
import { round2 } from "@/lib/utils";

export async function listSuppliers(params: ListParams): Promise<Paginated<SupplierType>> {
  const shopId = await requireShopId();
  await connectDB();
  return paginate<SupplierType>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    model: Supplier as any,
    filter: { shopId: new Types.ObjectId(shopId) },
    params,
    searchFields: ["name", "company", "phone", "email"],
  });
}

export async function getAllSuppliers(): Promise<SupplierType[]> {
  const shopId = await requireShopId();
  await connectDB();
  const docs = await Supplier.find({ shopId }).sort({ name: 1 }).lean();
  return serialize(docs) as SupplierType[];
}

export async function getSupplier(id: string): Promise<SupplierType | null> {
  const shopId = await requireShopId();
  await connectDB();
  const doc = await Supplier.findOne({ _id: id, shopId }).lean();
  return doc ? (serialize(doc) as SupplierType) : null;
}

export async function createSupplier(input: unknown): Promise<ActionResult<{ id: string }>> {
  const shopId = await requireShopId();
  const parsed = parseOr(supplierSchema, input);
  if (!parsed.ok) return parsed.result;

  await connectDB();
  const doc = await Supplier.create({
    ...parsed.data,
    shopId: new Types.ObjectId(shopId),
    currentBalance: round2(parsed.data.openingBalance),
  });

  revalidatePath("/suppliers");
  return ok({ id: doc._id.toString() }, "Supplier created");
}

export async function updateSupplier(id: string, input: unknown): Promise<ActionResult<null>> {
  const shopId = await requireShopId();
  const parsed = parseOr(supplierSchema, input);
  if (!parsed.ok) return parsed.result;

  await connectDB();
  const doc = await Supplier.findOne({ _id: id, shopId });
  if (!doc) return fail("Supplier not found");

  Object.assign(doc, parsed.data);
  await doc.save();
  await recalcSupplierBalance(new Types.ObjectId(shopId), doc._id);

  revalidatePath("/suppliers");
  revalidatePath(`/suppliers/${id}`);
  return ok(null, "Supplier updated");
}

export async function deleteSupplier(id: string): Promise<ActionResult<null>> {
  const shopId = await requireShopId();
  await connectDB();

  const purchaseCount = await Purchase.countDocuments({ shopId, supplierId: id });
  if (purchaseCount > 0) return fail("Cannot delete a supplier with purchase history");

  const res = await Supplier.deleteOne({ _id: id, shopId });
  if (res.deletedCount === 0) return fail("Supplier not found");

  await Payment.deleteMany({ shopId, partyType: "supplier", partyId: id });
  revalidatePath("/suppliers");
  return ok(null, "Supplier deleted");
}

export async function getSupplierLedger(id: string) {
  const shopId = await requireShopId();
  await connectDB();
  const sid = new Types.ObjectId(shopId);
  const supId = new Types.ObjectId(id);

  const [supplier, purchases, payments] = await Promise.all([
    Supplier.findOne({ _id: supId, shopId: sid }).lean(),
    Purchase.find({ shopId: sid, supplierId: supId }).sort({ purchaseDate: -1 }).lean(),
    Payment.find({ shopId: sid, partyType: "supplier", partyId: supId })
      .sort({ paymentDate: -1 })
      .lean(),
  ]);

  if (!supplier) return null;

  const totalPurchases = purchases.reduce((s, x) => s + x.total, 0);
  const totalPaid = payments.reduce((s, x) => s + x.amount, 0);

  return serialize({
    supplier,
    purchases,
    payments,
    totals: {
      totalPurchases: round2(totalPurchases),
      totalPaid: round2(totalPaid),
      outstanding: round2(supplier.currentBalance),
    },
  });
}
