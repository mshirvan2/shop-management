"use server";

import { revalidatePath } from "next/cache";
import { Types } from "mongoose";
import { connectDB } from "@/lib/mongoose";
import { requireShopId } from "@/lib/session";
import { Product, InventoryHistory, PurchaseItem, SaleItem } from "@/models";
import { productSchema, stockAdjustmentSchema } from "@/validators";
import { paginate } from "@/services/query";
import { applyStockChange } from "@/services/inventory";
import { ok, fail, parseOr, serialize, type ActionResult } from "@/lib/action-utils";
import type { Product as ProductType, ListParams, Paginated, InventoryEntry } from "@/types";

interface ProductFilters extends ListParams {
  categoryId?: string;
  stockStatus?: string; // low | out | in
}

export async function listProducts(params: ProductFilters): Promise<Paginated<ProductType>> {
  const shopId = await requireShopId();
  await connectDB();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const filter: any = { shopId: new Types.ObjectId(shopId) };
  if (params.categoryId) filter.categoryId = new Types.ObjectId(params.categoryId);
  if (params.stockStatus === "out") filter.stock = { $lte: 0 };
  else if (params.stockStatus === "low") filter.$expr = { $and: [{ $gt: ["$stock", 0] }, { $lte: ["$stock", "$minimumStock"] }] };

  return paginate<ProductType>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    model: Product as any,
    filter,
    params,
    searchFields: ["name", "sku", "barcode"],
    populate: [
      { path: "category", select: "name" },
      { path: "supplier", select: "name" },
    ],
  });
}

export async function getAllProducts(): Promise<ProductType[]> {
  const shopId = await requireShopId();
  await connectDB();
  const docs = await Product.find({ shopId }).sort({ name: 1 }).lean();
  return serialize(docs) as ProductType[];
}

export async function getProduct(id: string): Promise<ProductType | null> {
  const shopId = await requireShopId();
  await connectDB();
  const doc = await Product.findOne({ _id: id, shopId })
    .populate("category", "name")
    .populate("supplier", "name")
    .lean();
  return doc ? (serialize(doc) as ProductType) : null;
}

export async function createProduct(input: unknown): Promise<ActionResult<{ id: string }>> {
  const shopId = await requireShopId();
  const parsed = parseOr(productSchema, input);
  if (!parsed.ok) return parsed.result;

  await connectDB();
  const sid = new Types.ObjectId(shopId);
  const doc = await Product.create({ ...parsed.data, shopId: sid });

  if (parsed.data.stock !== 0) {
    await InventoryHistory.create({
      shopId: sid,
      productId: doc._id,
      type: "in",
      quantity: parsed.data.stock,
      previousStock: 0,
      newStock: parsed.data.stock,
      referenceType: "opening",
      note: "Opening stock",
    });
  }

  revalidatePath("/products");
  return ok({ id: doc._id.toString() }, "Product created");
}

export async function updateProduct(id: string, input: unknown): Promise<ActionResult<null>> {
  const shopId = await requireShopId();
  const parsed = parseOr(productSchema, input);
  if (!parsed.ok) return parsed.result;

  await connectDB();
  const doc = await Product.findOne({ _id: id, shopId });
  if (!doc) return fail("Product not found");

  const prevStock = doc.stock;
  const { stock, ...rest } = parsed.data;
  Object.assign(doc, rest);

  if (stock !== prevStock) {
    doc.stock = stock;
    await InventoryHistory.create({
      shopId: new Types.ObjectId(shopId),
      productId: doc._id,
      type: "adjustment",
      quantity: stock - prevStock,
      previousStock: prevStock,
      newStock: stock,
      referenceType: "adjustment",
      note: "Manual edit",
    });
  }
  await doc.save();

  revalidatePath("/products");
  revalidatePath(`/products/${id}`);
  return ok(null, "Product updated");
}

export async function adjustStock(input: unknown): Promise<ActionResult<null>> {
  const shopId = await requireShopId();
  const parsed = parseOr(stockAdjustmentSchema, input);
  if (!parsed.ok) return parsed.result;

  await connectDB();
  await applyStockChange({
    shopId: new Types.ObjectId(shopId),
    productId: new Types.ObjectId(parsed.data.productId),
    type: "adjustment",
    quantity: parsed.data.newStock,
    referenceType: "adjustment",
    note: parsed.data.note,
  });

  revalidatePath("/products");
  revalidatePath(`/products/${parsed.data.productId}`);
  return ok(null, "Stock adjusted");
}

export async function deleteProduct(id: string): Promise<ActionResult<null>> {
  const shopId = await requireShopId();
  await connectDB();

  const [inPurchase, inSale] = await Promise.all([
    PurchaseItem.countDocuments({ shopId, productId: id }),
    SaleItem.countDocuments({ shopId, productId: id }),
  ]);
  if (inPurchase > 0 || inSale > 0) return fail("Cannot delete a product used in invoices");

  const res = await Product.deleteOne({ _id: id, shopId });
  if (res.deletedCount === 0) return fail("Product not found");

  await InventoryHistory.deleteMany({ shopId, productId: id });
  revalidatePath("/products");
  return ok(null, "Product deleted");
}

export async function getInventoryHistory(productId: string): Promise<InventoryEntry[]> {
  const shopId = await requireShopId();
  await connectDB();
  const docs = await InventoryHistory.find({ shopId, productId })
    .sort({ createdAt: -1 })
    .limit(200)
    .lean();
  return serialize(docs) as InventoryEntry[];
}
