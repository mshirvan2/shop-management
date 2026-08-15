"use server";

import { revalidatePath } from "next/cache";
import { Types } from "mongoose";
import { connectDB } from "@/lib/mongoose";
import { requireShopId } from "@/lib/session";
import { Purchase, PurchaseItem, Product, InventoryHistory } from "@/models";
import { purchaseSchema } from "@/validators";
import { applyStockChange, reverseStock } from "@/services/inventory";
import { recalcSupplierBalance } from "@/services/balances";
import { paginate } from "@/services/query";
import { ok, fail, parseOr, serialize, type ActionResult } from "@/lib/action-utils";
import { round2, generateInvoiceNo } from "@/lib/utils";
import type { Purchase as PurchaseType, ListParams, Paginated } from "@/types";
import { resolveDatePreset } from "@/lib/dates";

interface PurchaseFilters extends ListParams {
  supplierId?: string;
  paymentStatus?: string; // paid | partial | unpaid
}

export async function listPurchases(params: PurchaseFilters): Promise<Paginated<PurchaseType>> {
  const shopId = await requireShopId();
  await connectDB();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const filter: any = { shopId: new Types.ObjectId(shopId) };
  if (params.supplierId) filter.supplierId = new Types.ObjectId(params.supplierId);
  if (params.preset) {
    const { from, to } = resolveDatePreset(params.preset, params.from, params.to);
    filter.purchaseDate = { $gte: from, $lte: to };
  }
  if (params.paymentStatus === "unpaid") filter.paidAmount = { $lte: 0 };
  else if (params.paymentStatus === "partial")
    filter.$expr = { $and: [{ $gt: ["$paidAmount", 0] }, { $lt: ["$paidAmount", "$total"] }] };
  else if (params.paymentStatus === "paid") filter.$expr = { $gte: ["$paidAmount", "$total"] };

  return paginate<PurchaseType>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    model: Purchase as any,
    filter,
    params,
    searchFields: ["invoiceNo", "notes"],
    defaultSort: { purchaseDate: -1 },
    populate: [{ path: "supplier", select: "name company" }],
  });
}

export async function getPurchase(id: string) {
  const shopId = await requireShopId();
  await connectDB();
  const purchase = await Purchase.findOne({ _id: id, shopId })
    .populate("supplier", "name company phone address")
    .lean();
  if (!purchase) return null;
  const items = await PurchaseItem.find({ shopId, purchaseId: id })
    .populate("product", "name unit")
    .lean();
  return serialize({ ...purchase, items });
}

export async function createPurchase(input: unknown): Promise<ActionResult<{ id: string }>> {
  const shopId = await requireShopId();
  const parsed = parseOr(purchaseSchema, input);
  if (!parsed.ok) return parsed.result;

  await connectDB();
  const sid = new Types.ObjectId(shopId);
  const data = parsed.data;

  const productIds = data.items.map((i) => new Types.ObjectId(i.productId));
  const products = await Product.find({ shopId: sid, _id: { $in: productIds } }).lean();
  const productMap = new Map(products.map((p) => [p._id.toString(), p]));
  if (products.length !== new Set(data.items.map((i) => i.productId)).size) {
    return fail("One or more products were not found");
  }

  let subtotal = 0;
  const lineItems = data.items.map((item) => {
    const total = round2(item.qty * item.purchasePrice);
    subtotal += total;
    return { ...item, total };
  });
  subtotal = round2(subtotal);
  const total = round2(subtotal - data.discount + data.extraCharges);
  const paidAmount = round2(Math.min(data.paidAmount, total));
  const remainingAmount = round2(total - paidAmount);

  const invoiceNo = data.invoiceNo?.trim() || generateInvoiceNo("PUR");

  const purchase = await Purchase.create({
    shopId: sid,
    supplierId: new Types.ObjectId(data.supplierId),
    invoiceNo,
    purchaseDate: data.purchaseDate,
    subtotal,
    discount: data.discount,
    extraCharges: data.extraCharges,
    total,
    paidAmount,
    remainingAmount,
    notes: data.notes,
  });

  for (const item of lineItems) {
    const pid = new Types.ObjectId(item.productId);
    await PurchaseItem.create({
      shopId: sid,
      purchaseId: purchase._id,
      productId: pid,
      qty: item.qty,
      purchasePrice: item.purchasePrice,
      total: item.total,
    });
    await applyStockChange({
      shopId: sid,
      productId: pid,
      type: "in",
      quantity: item.qty,
      referenceType: "purchase",
      referenceId: purchase._id,
      note: `Purchase ${invoiceNo}`,
    });
    // Keep product purchase price in sync with latest cost.
    await Product.updateOne({ _id: pid, shopId: sid }, { $set: { purchasePrice: item.purchasePrice } });
  }

  await recalcSupplierBalance(sid, new Types.ObjectId(data.supplierId));

  revalidatePath("/purchases");
  revalidatePath("/products");
  revalidatePath("/dashboard");
  return ok({ id: purchase._id.toString() }, "Purchase recorded");
}

export async function deletePurchase(id: string): Promise<ActionResult<null>> {
  const shopId = await requireShopId();
  await connectDB();
  const sid = new Types.ObjectId(shopId);

  const purchase = await Purchase.findOne({ _id: id, shopId: sid });
  if (!purchase) return fail("Purchase not found");

  const items = await PurchaseItem.find({ shopId: sid, purchaseId: purchase._id }).lean();
  for (const item of items) {
    await reverseStock(sid, item.productId, item.qty, "removeBack", "purchase", purchase._id);
  }

  await PurchaseItem.deleteMany({ shopId: sid, purchaseId: purchase._id });
  await InventoryHistory.deleteMany({ shopId: sid, referenceType: "purchase", referenceId: purchase._id });
  const supplierId = purchase.supplierId;
  await purchase.deleteOne();
  await recalcSupplierBalance(sid, supplierId as Types.ObjectId);

  revalidatePath("/purchases");
  revalidatePath("/products");
  revalidatePath("/dashboard");
  return ok(null, "Purchase deleted");
}
