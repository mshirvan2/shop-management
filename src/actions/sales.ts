"use server";

import { revalidatePath } from "next/cache";
import { Types } from "mongoose";
import { connectDB } from "@/lib/mongoose";
import { requireShopId } from "@/lib/session";
import { Sale, SaleItem, Product, InventoryHistory } from "@/models";
import { saleSchema } from "@/validators";
import { applyStockChange, reverseStock } from "@/services/inventory";
import { recalcCustomerBalance } from "@/services/balances";
import { paginate } from "@/services/query";
import { ok, fail, parseOr, serialize, type ActionResult } from "@/lib/action-utils";
import { round2, generateInvoiceNo } from "@/lib/utils";
import type { Sale as SaleType, ListParams, Paginated } from "@/types";
import { resolveDatePreset } from "@/lib/dates";

interface SaleFilters extends ListParams {
  customerId?: string;
  paymentStatus?: string;
}

export async function listSales(params: SaleFilters): Promise<Paginated<SaleType>> {
  const shopId = await requireShopId();
  await connectDB();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const filter: any = { shopId: new Types.ObjectId(shopId) };
  if (params.customerId) filter.customerId = new Types.ObjectId(params.customerId);
  if (params.preset) {
    const { from, to } = resolveDatePreset(params.preset, params.from, params.to);
    filter.saleDate = { $gte: from, $lte: to };
  }
  if (params.paymentStatus === "unpaid") filter.receivedAmount = { $lte: 0 };
  else if (params.paymentStatus === "partial")
    filter.$expr = { $and: [{ $gt: ["$receivedAmount", 0] }, { $lt: ["$receivedAmount", "$total"] }] };
  else if (params.paymentStatus === "paid") filter.$expr = { $gte: ["$receivedAmount", "$total"] };

  return paginate<SaleType>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    model: Sale as any,
    filter,
    params,
    searchFields: ["invoiceNo", "notes"],
    defaultSort: { saleDate: -1 },
    populate: [{ path: "customer", select: "name phone" }],
  });
}

export async function getSale(id: string) {
  const shopId = await requireShopId();
  await connectDB();
  const sale = await Sale.findOne({ _id: id, shopId })
    .populate("customer", "name phone address")
    .lean();
  if (!sale) return null;
  const items = await SaleItem.find({ shopId, saleId: id }).populate("product", "name unit").lean();
  return serialize({ ...sale, items });
}

export async function createSale(input: unknown): Promise<ActionResult<{ id: string }>> {
  const shopId = await requireShopId();
  const parsed = parseOr(saleSchema, input);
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

  // Validate stock availability before mutating.
  for (const item of data.items) {
    const product = productMap.get(item.productId);
    if (!product) return fail("Product not found");
    if (product.stock < item.qty) {
      return fail(`Insufficient stock for "${product.name}" (available ${product.stock})`);
    }
  }

  let subtotal = 0;
  let profitTotal = 0;
  const lineItems = data.items.map((item) => {
    const product = productMap.get(item.productId)!;
    const purchasePrice = product.purchasePrice;
    const total = round2(item.qty * item.sellingPrice);
    const profit = round2((item.sellingPrice - purchasePrice) * item.qty);
    subtotal += total;
    profitTotal += profit;
    return { ...item, purchasePrice, total, profit };
  });

  subtotal = round2(subtotal);
  const total = round2(subtotal - data.discount + data.extraCharges);
  const invoiceProfit = round2(profitTotal - data.discount);
  const receivedAmount = round2(Math.min(data.receivedAmount, total));
  const remainingAmount = round2(total - receivedAmount);
  const invoiceNo = data.invoiceNo?.trim() || generateInvoiceNo("INV");

  const sale = await Sale.create({
    shopId: sid,
    customerId: data.customerId ? new Types.ObjectId(data.customerId) : null,
    invoiceNo,
    saleDate: data.saleDate,
    subtotal,
    discount: data.discount,
    extraCharges: data.extraCharges,
    total,
    profit: invoiceProfit,
    receivedAmount,
    remainingAmount,
    paymentMethod: data.paymentMethod,
    notes: data.notes,
  });

  for (const item of lineItems) {
    const pid = new Types.ObjectId(item.productId);
    await SaleItem.create({
      shopId: sid,
      saleId: sale._id,
      productId: pid,
      qty: item.qty,
      purchasePrice: item.purchasePrice,
      sellingPrice: item.sellingPrice,
      profit: item.profit,
      total: item.total,
    });
    await applyStockChange({
      shopId: sid,
      productId: pid,
      type: "out",
      quantity: item.qty,
      referenceType: "sale",
      referenceId: sale._id,
      note: `Sale ${invoiceNo}`,
    });
  }

  if (data.customerId) {
    await recalcCustomerBalance(sid, new Types.ObjectId(data.customerId));
  }

  revalidatePath("/sales");
  revalidatePath("/products");
  revalidatePath("/dashboard");
  return ok({ id: sale._id.toString() }, "Sale recorded");
}

export async function deleteSale(id: string): Promise<ActionResult<null>> {
  const shopId = await requireShopId();
  await connectDB();
  const sid = new Types.ObjectId(shopId);

  const sale = await Sale.findOne({ _id: id, shopId: sid });
  if (!sale) return fail("Sale not found");

  const items = await SaleItem.find({ shopId: sid, saleId: sale._id }).lean();
  for (const item of items) {
    await reverseStock(sid, item.productId, item.qty, "addBack", "sale", sale._id);
  }

  await SaleItem.deleteMany({ shopId: sid, saleId: sale._id });
  await InventoryHistory.deleteMany({ shopId: sid, referenceType: "sale", referenceId: sale._id });
  const customerId = sale.customerId;
  await sale.deleteOne();
  if (customerId) await recalcCustomerBalance(sid, customerId as Types.ObjectId);

  revalidatePath("/sales");
  revalidatePath("/products");
  revalidatePath("/dashboard");
  return ok(null, "Sale deleted");
}
